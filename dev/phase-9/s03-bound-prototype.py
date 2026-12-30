"""S03 design-only numerical experiment; not the production solver."""
import numpy as np
from scipy.linalg import qr, solve_triangular
from s03_numeric_preflight import NumericPreflightError, prepare, restored_sse

def fit(x,y,start,lower,upper,model='exp',budget=200):
    if type(budget) is not int or not 1 <= budget <= 200:
        return 'budget',0,None,None
    try:
        x,y,q,l,u,sx,sy=prepare(x,y,start,lower,upper,model)
    except NumericPreflightError as exc:
        return str(exc),0,None,None
    x,y,q,l,u=map(lambda v:np.array(v,float),(x,y,q,l,u));n=len(x)
    def evaluate(q):
        a,b=q
        if model=='exp':
            v=np.exp(b*x); J=np.column_stack((v,a*x*v))
        else:
            v=-np.expm1(-b*x);J=np.column_stack((v,a*x*np.exp(-b*x)))
        r=a*v-y
        return r,J
    def positive_critical_curvature(q, r, J, g):
        """Prototype sufficient test on the two-dimensional critical cone."""
        a, b = q
        exponent = np.exp(b*x) if model == 'exp' else np.exp(-b*x)
        mixed = x*exponent
        second_b = a*x*mixed if model == 'exp' else -a*x*mixed
        cross = r*mixed
        diagonal = r*second_b
        hessian = J.T@J/n
        hessian[0, 1] += np.sum(cross)/n
        hessian[1, 0] = hessian[0, 1]
        hessian[1, 1] += np.sum(diagonal)/n
        if not np.all(np.isfinite(hessian)):
            return False

        # A near-zero multiplier is treated as weakly active. This
        # deliberately enlarges the cone when its sign is uncertain.
        epsilon = 64*np.finfo(float).eps
        gradient_margin = epsilon*np.sum(abs(J*r[:, None]), axis=0)/n
        at_lower = q == l
        at_upper = q == u
        fixed = (at_lower & (g > gradient_margin)) | (at_upper & (g < -gradient_margin))
        free = np.flatnonzero(~fixed)
        if not len(free):
            return True

        curvature_margin = epsilon*(np.sum(J*J)+np.sum(abs(cross))+np.sum(abs(diagonal)))/n
        if len(free) == 1:
            i = free[0]
            return hessian[i, i] > curvature_margin
        sides = at_lower.astype(int)-at_upper.astype(int)
        if np.all(sides) and sides[0]*sides[1]*hessian[0, 1] >= 0:
            return np.min(np.diag(hessian)) > curvature_margin
        return np.linalg.eigvalsh(hessian)[0] > curvature_margin

    def cauchy(q,g,J,delta):
        lo=np.maximum(l-q,-delta);hi=np.minimum(u-q,delta);w=-g
        lim=np.array([hi[i] if w[i]>0 else lo[i] for i in range(2)])
        cuts=sorted(set([0.]+[lim[i]/w[i] for i in range(2) if w[i]!=0]))
        def step(t):return np.clip(t*w,lo,hi)
        def pred(d):return -g@d-(J@d)@(J@d)/(2*n)
        best=np.zeros(2)
        for left,right in zip(cuts,cuts[1:]):
            d=step(left)
            # At the starting box boundary inward slopes are still free.
            mid=(left+right)/2;s=np.where((mid*w<hi)&(mid*w>lo),w,0.)
            jd=J@d;js=J@s
            der=g@s+jd@js/n;curv=js@js/n
            ts=[left,right]
            if curv>0:ts.append(np.clip(left-der/curv,left,right))
            for t in ts:
                z=step(t)
                if pred(z)>pred(best):best=z
        return best,pred(best)
    delta=1.;lam=1e-3
    for k in range(budget):
        r,J=evaluate(q)
        if not (np.all(np.isfinite(r)) and np.all(np.isfinite(J))):return 'nonfinite',k,None,None
        with np.errstate(over='ignore',under='ignore',invalid='ignore'):
            g=J.T@r/n;f=r@r/(2*n)
        if not np.all(np.isfinite(g)) or not np.isfinite(f) or (np.any(r!=0) and f < np.finfo(float).tiny):
            return 'objective-range',k,None,None
        active=((q==l)&(g>0))|((q==u)&(g<0));pg=np.where(active,0,g)
        c,pc=cauchy(q,g,J,delta)
        free=np.where(~active)[0];d=np.zeros(2)
        if len(free):
            A=np.vstack((J[:,free]/np.sqrt(n),np.sqrt(lam)*np.eye(len(free))))
            rhs=np.concatenate((-r/np.sqrt(n),np.zeros(len(free))))
            Q,R,piv=qr(A,mode='economic',pivoting=True)
            z=solve_triangular(R,Q.T@rhs);d[free[piv]]=z
        # project to trust box; may introduce different active set, compare actual predicted reductions.
        d=np.clip(d,np.maximum(l-q,-delta),np.minimum(u-q,delta))
        def pred(d):return -g@d-(J@d)@(J@d)/(2*n)
        if pred(d)<pc:d=c
        nxt=np.clip(q+d,l,u);d=nxt-q;p=pred(d)
        rn,Jn=evaluate(nxt)
        act=(r-rn)@(r+rn)/(2*n)
        # convergence requires evaluated step, true stable objective and KKT; do not require actual improvement on tiny step.
        if np.max(abs(pg))<=1e-8 and np.max(abs(d))<=1e-8 and abs(act)<=1e-10*max(1,f):
            sv=np.linalg.svd(J,compute_uv=False)
            if not np.all(np.isfinite(sv)) or sv[0] <= 0 or sv[-1]/sv[0] <= 1e-8:
                return 'rank', k, None, None
            # Polish a still-improving feasible step before returning.
            if p>0 and act>0 and act/p>=.1 and np.any(d!=0):
                q=nxt;lam=max(1e-16,lam*.25);continue
            if not positive_critical_curvature(q, r, J, g):
                return 'curvature', k, None, None
            # Reject output-range failures even after scaled convergence.
            # This prototype has no subnormal-output error budget yet.
            with np.errstate(over='ignore', under='ignore', invalid='ignore', divide='ignore'):
                params = np.array([q[0]*sy, q[1]/sx])
            try:
                sse = restored_sse(r,sy)
            except NumericPreflightError as exc:
                return str(exc),k,None,None
            tiny = np.finfo(float).tiny
            if (not np.all(np.isfinite(params)) or not np.isfinite(sse)
                    or np.any((q != 0) & (abs(params) < tiny))
                    or (np.any(r != 0) and sse < tiny)):
                return 'output-range', k, None, None
            return 'ok',k,params,sse
        if np.isfinite(act) and p>0 and act>0 and act/p>=.1:
            q=nxt
            if act/p>=.75:
                delta=min(1e6, max(delta,2*max(abs(d))));lam=max(1e-16,lam*.25)
        else:
            delta*=.25;lam=min(1e16,lam*4)
    return 'budget',budget,None,None


def check_nist(x,y):
    ref=np.array([238.94212918,.00055015643181,.12455138894])
    for i,start in enumerate([[500,.0001],[250,.0005],ref[:2]]):
        status,k,q,sse=fit(x,y,start,[1,1e-8],[1000,.01],'sat')
        assert status=='ok' and np.all(abs((np.append(q,sse)-ref)/ref)<=1e-5)
        if i==2:assert sse<=ref[2]*(1+1e-10)
        print('nist',i,k,q,sse)
    assert fit(x,y,[500,.0001],[1,1e-8],[1000,.01],'sat',1)==('budget',1,None,None)


def check_synthetic():
    status,k,q,sse=fit([0,1,2,3],[3,6,12,24],[2,.5],[0,-2],[20,2])
    assert status=='ok'
    a,b=q
    actual=sum((a*np.exp(b*np.arange(4))-[3,6,12,24])**2)
    assert actual<=4*(8*np.spacing(24.))**2
    print('exact',k,q,actual)
    status,k,q,sse=fit([0,1,2],[3,6,12],[2,-1],[0,-2],[20,0])
    assert status=='ok' and q[1]==0 and abs(q[0]-7)<1e-10 and abs(sse-42)<1e-10
    print('bound',k,q,sse)
    status,k,q,sse=fit([0,1,2],[6,9,6],[7,0],[1,-1],[10,1])
    assert status=='ok' and max(abs(q-[7,0]))<1e-10 and abs(sse-6)<1e-10
    print('noisy',k,q,sse)
    fits=[fit([-1,0,1],[1,-1,1],[.4,sign*1.5],[0,-2],[2,2]) for sign in (-1,1)]
    assert all(v[0]=='ok' for v in fits)
    assert abs(fits[0][3]-fits[1][3])/6<=1e-10 and max(abs(fits[0][2]-fits[1][2]))>1e-6
    print('ambiguity detected',[(v[1],v[2],v[3]) for v in fits])
    status,k,q,sse=fit([0,.5,1],[0,1,1],[.5,0],[.5,-2],[2,2])
    assert status=='ok' and sse<.75
    print('clipping recovery',k,q,sse)
    assert fit([1,1,1],[6,6,6],[6,0],[1,-1],[10,1])==('rank',0,None,None)
    x=np.array([1,1+1e-12,1+2e-12])
    assert fit(x,np.exp(x),[1,1],[.5,.5],[2,2])==('rank',0,None,None)
    with np.errstate(over='ignore',invalid='ignore'):
        assert fit([0,1,2],[1,2,3],[1,400],[.5,399],[2,401])==('nonfinite',0,None,None)
    print('rank, near rank, overflow blocked')
    assert fit([1,2,3],[1,2,3],[0,0],[0,-1],[2,1],'sat') == ('rank',0,None,None)
    saddle_x = [-1., -.5, .5, 1.]
    saddle_y = [1., -.5, -.5, 1.]
    for lower_b in (-2, 0):
        assert fit(saddle_x, saddle_y, [.25,0], [0,lower_b], [2,2]) == ('curvature',0,None,None)
    print('zero rank, interior saddle and weakly active saddle blocked')
    # S03-R03: scaled stationary minimum, but SI SSE over/underflows.
    for scale in (1e200, 1e-200):
        status,k,q,sse=fit([0,1,2],[6*scale,9*scale,6*scale],
                           [7*scale,0],[scale,-1],[10*scale,1])
        assert (status,q,sse)==('output-range',None,None)
    for scale in (1e150, 1e-150):
        status,k,q,sse=fit([0,1,2],[6*scale,9*scale,6*scale],
                           [7*scale,0],[scale,-1],[10*scale,1])
        assert status=='ok' and abs(sse/(6*scale*scale)-1)<=1e-12
    print('output overflow/underflow blocked; representable scaled SSE retained')
    assert fit([1e-200,1,1e200],[1,2,3],[2,0],[1,-1],[3,1]) == ('representation',0,None,None)
    assert fit([0.10000000000000003,0.10000000000000005,3],[1,2,3],[2,0],[1,-1],[3,1]) == ('scaled-collision',0,None,None)
    assert fit([0,0,0],[1,2,3],[2,0],[1,-1],[3,1]) == ('scale',0,None,None)
    assert fit([0,1,2],[1,2,3],[4,0],[1,-1],[3,1]) == ('bounds',0,None,None)
    assert fit([0,1,1],[1e-200,.5,.5],[1,np.log(2)],[.5,0],[2,2],'sat') == ('objective-range',0,None,None)
    print('structural input and objective-range failures return diagnosis without fit')


if __name__=='__main__':
    import sys
    import hashlib
    from pathlib import Path
    check_synthetic()
    if len(sys.argv)==2:
        raw=Path(sys.argv[1]).read_bytes()
        assert hashlib.sha256(raw).hexdigest()=='9d3194d537d9a6bbf92eb819504070923a1885d0191f40b6b3aaeedd130b98e2'
        rows=np.array([list(map(float,line.split())) for line in raw.decode('ascii').splitlines()[60:74]])
        assert rows.shape==(14,2)
        check_nist(rows[:,1],rows[:,0])

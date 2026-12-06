"""Development-only exact-rational probes for T05-R01 and T06-R01.
Synthetic inputs only; no source-data, production method or tolerance change.
"""
from fractions import Fraction as F
import math


def mix_probe(text, enthalpy, percent=False):
    w = [F(v)/(100 if percent else 1) for v in text]
    h = list(map(F, enthalpy))
    total = sum(w)
    if total != 1:
        return 'outside-closure' if abs(total-1) > F('1e-12') else 'explicit-correction'
    # Compare original decimal inputs to the binary64 arithmetic separately.
    wb,hb = list(map(float,w)),list(map(float,h))
    wf,hf = list(map(F.from_float,wb)),list(map(F.from_float,hb))
    products = [a*b for a,b in zip(wb,hb)]
    if not all(map(math.isfinite,products)):
        return 'output-range'
    computed = F.from_float(math.fsum(products))
    exact = sum(a*b for a,b in zip(w,h))
    # Input representation, product rounding and summation terms are disjoint.
    input_error = sum(abs(a-c)*abs(b)+abs(c)*abs(b-d)
                      for a,b,c,d in zip(w,h,wf,hf))
    product_error = sum(abs(F.from_float(p)-a*b)
                        for p,a,b in zip(products,wf,hf))
    sum_error = abs(computed-sum(map(F.from_float,products)))
    budget = input_error+product_error+sum_error
    assert abs(computed-exact) <= budget
    return total, sum(wf), exact, computed, budget


def rr(beta,z,k):
    return sum(zi*(ki-1)/((1-beta)+beta*ki) for zi,ki in zip(z,k))


def interval_flash(z,low,high):
    """Reference oracle on exact fractions; not the production flash solver."""
    assert sum(z)==1 and len(z)==len(low)==len(high)
    assert 2<=len(z)<=10 and all(zi>=0 for zi in z)
    assert all(0<a<=b for a,b in zip(low,high))
    # For fixed beta in [0,1] and exact z, each term increases in K.
    f0l,f0h=rr(F(0),z,low),rr(F(0),z,high)
    f1l,f1h=rr(F(1),z,low),rr(F(1),z,high)
    if f0h<0:
        return 'liquid',None
    if f1l>0:
        return 'vapor',None
    if f0l==f0h==f1l==f1h==0:
        return 'degenerate',None
    if f0l==f0h==0 and f1h<0:
        return 'bubble',None
    if f1l==f1h==0 and f0l>0:
        return 'dew',None
    if not (f0l>0 and f1h<0):
        return 'phase-uncertain',None
    # The roots of the two extremal RR curves bound every admissible root.
    brackets=[[F(0),F(1)],[F(0),F(1)]]
    for _ in range(80):
        for k,b in zip((low,high),brackets):
            mid=(b[0]+b[1])/2
            value=rr(mid,z,k)
            if value>0:
                b[0]=mid
            elif value<0:
                b[1]=mid
            else:
                b[0]=b[1]=mid
    l,u=brackets[0][0],brackets[1][1]
    assert l<=u
    if u-l>F('1e-10'):
        return 'beta-uncertain',(l,u)
    beta=(l+u)/2
    residual=max(abs(rr(beta,z,k)) for k in (low,high))
    if residual>F('1e-10'):
        return 'residual-uncertain',(l,u)
    for k in (low,high):
        x=[zi/((1-beta)+beta*ki) for zi,ki in zip(z,k)]
        y=[ki*xi for ki,xi in zip(k,x)]
        # These identities hold at any beta; no artificial normalization.
        assert sum(x)==1-beta*rr(beta,z,k)
        assert sum(y)==1+(1-beta)*rr(beta,z,k)
        assert all((1-beta)*xi+beta*yi==zi for xi,yi,zi in zip(x,y,z))
    return 'two-phase',(l,u)


def main():
    mix=mix_probe(['0.1','0.2','0.7'],['3000000','2000000','-1000000'])
    assert mix[0]==1 and mix[1]!=1 and mix[2]==0
    assert mix_probe(['0.5','0.5000000000005'],['1000000','-1000000'])=='explicit-correction'
    assert mix_probe(['0.5','0.500000000002'],['1000000','-1000000'])=='outside-closure'
    assert mix_probe(['10','20','70'],['3000000','2000000','-1000000'],True)==mix
    print('T05 exact sum / binary64 sum / exact h / computed h / input-specific bound',
          mix[0],mix[1],mix[2],float(mix[3]),float(mix[4]))
    z=[F(1,2),F(1,2)]
    k=[F(2),F(1,2)]
    status,b=interval_flash(z,k,k)
    assert status=='two-phase' and b[0]<=F(1,2)<=b[1]
    tiny=F('1e-13')
    status,b=interval_flash(z,[v-tiny for v in k],[v+tiny for v in k])
    assert status=='two-phase' and b[0]<=F(1,2)<=b[1]
    print('T06 well-conditioned beta interval width',float(b[1]-b[0]))
    d=F('1e-6'); znear=[(1+d/4)/2,(1-d/4)/2]; knear=[1+d,1-d]
    status,b=interval_flash(znear,knear,knear)
    assert status=='two-phase' and b[0]<=F(1,4)<=b[1]
    status,b=interval_flash(znear,[v-tiny for v in knear],[v+tiny for v in knear])
    assert status=='beta-uncertain'
    print('T06 near-degenerate beta interval width',float(b[1]-b[0]))
    assert interval_flash(z,[F(2,5),F(3,5)],[F(2,5),F(3,5)])[0]=='liquid'
    assert interval_flash(z,[F(2),F(3)],[F(2),F(3)])[0]=='vapor'
    assert interval_flash(z,[F(3,2),F(1,2)],[F(3,2),F(1,2)])[0]=='bubble'
    assert interval_flash(z,[F(2),F(2,3)],[F(2),F(2,3)])[0]=='dew'
    assert interval_flash(z,[F(1),F(1)],[F(1),F(1)])[0]=='degenerate'
    assert interval_flash(z,[F(3,2)-tiny,F(1,2)-tiny],[F(3,2)+tiny,F(1,2)+tiny])[0]=='phase-uncertain'
    z10=z+[F(0)]*8; k10=k+[F(1,1000),F(1000)]*4
    assert interval_flash(z10,k10,k10)[0]=='two-phase'
    print('PASS: closure, cancellation, phase boundaries, zero components and root uncertainty probes')


if __name__=='__main__':
    main()

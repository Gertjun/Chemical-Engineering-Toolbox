import runpy,re
from pathlib import Path
b=runpy.run_path(str(Path(__file__).with_name('if97-boundary-proof.py')))
B=b['Bound'];c=B.constant
# independent exact source coefficient text already checked against screenshot
text=Path(__file__).with_name('if97-gibbs-reference.py').read_text()
rows=[(int(i),int(j),c(n)) for i,j,n in (s.split() for s in re.search("R1 = '''(.*?)'''",text,re.S).group(1).splitlines())]

def power(a,k):
    if k<0:return c('1')/power(a,-k)
    out=c('1')
    while k:
        if k%2:out=out*a
        k//=2
        if k:a=a*a
    return out

def term_sum(x,y,di,dj):
    res=c('0')
    for i,j,n in rows:
        factor=1
        for k in range(di):factor*=i-k
        for k in range(dj):factor*=j-k
        if factor==0:continue
        res=res+((n*c(str(factor)))*power(x,i-di))*power(y,j-dj)
    return res
T=c('273.16');p=b['saturation'](T);R=c('461.526');pi=p/c('16530000');tau=c('1386')/T;x=c('7.1')-pi;y=tau-c('1.222')
g=term_sum(x,y,0,0);gp=-term_sum(x,y,1,0);gt=term_sum(x,y,0,1);gtt=term_sum(x,y,0,2)
v=((R*T)/c('16530000'))*gp;h=(R*T)*(tau*gt);u=h-p*v;s=R*(tau*gt-g);cp=-(R*(tau*tau))*gtt
for name,val in [('v',v),('h',h),('u',u),('s',s),('cp',cp)]: print(name,val.lo,val.hi,val.err)

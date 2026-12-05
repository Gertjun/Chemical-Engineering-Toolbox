"""Generate immutable T08 reference fixtures before production implementation.
IAPWS R7-97(2012); attribution: International Association for the Properties
of Water and Steam. Independent high-precision dimensional Gibbs derivatives
and implicit saturation Eq.29; no production calculator used.
"""
import contextlib, io, json, runpy, hashlib, sys
from pathlib import Path
import mpmath as m
root=Path(__file__).parent
source=root/'if97-gibbs-reference.py'
with contextlib.redirect_stdout(io.StringIO()): ref=runpy.run_path(str(source))
m.mp.dps=60
D=m.mpf
n1,n2,n3,n4,n5,n6,n7,n8,n9,n10=map(D,ref['SAT'].split())

def solve(f,l,u):
    fl=f(l);fu=f(u);assert fl*fu<0
    for _ in range(185):
        mid=(l+u)/2;fm=f(mid)
        if fm==0:return mid
        if fm*fl>0:l=mid;fl=fm
        else:u=mid
    return (l+u)/2

def eq(T,beta):
    t=T+n9/(T-n10)
    return (t*t+n1*t+n2)*beta**2+(n3*t*t+n4*t+n5)*beta+n6*t*t+n7*t+n8

def pressure(T):return D(1000000)*solve(lambda b:eq(T,b),D(0),D(3))**4

def temperature(p):return solve(lambda T:eq(T,(p/1000000)**D('.25')),D('273.16'),D('623.15'))

def fmt(a):return m.nstr(a,32,strip_zeros=False)

def vals(reg,p,T):
    v,h,u,s,cp=ref['state'](reg,p,T)
    assert v>0 and cp>0
    return v,1/v,h,u,s,cp

published=[]
for reg,T,p,values in ref['cases']:
    published.append([reg,str(T),str(p),*values.split()])
# V9-01 official cells use half last printed digit + 1e-10*abs(reference).
extra=[]
for reg,T,p in [(2,'273.16','1'),(1,'623.15','100000000'),(2,'300','3536.58930'),(1,'300','3536.58953'),(2,'623.15','16529163.9'),(1,'623.15','16529164.6'),(2,'700','30477196.0'),(2,'863.15','99999990'),(2,'863.150001','100000000'),(2,'1073.15','100000000')]:
    extra.append([reg,T,p,*map(fmt,vals(reg,D(p),D(T)))])
quality=[]
for T in ['273.16','300','500','623.15']:
    t=D(T);p=pressure(t);l=vals(1,p,t);v=vals(2,p,t)
    assert v[2]>l[2] and v[0]>l[0]
    for X in ['0','0.25','1']:
        x=D(X);vol=(1-x)*l[0]+x*v[0]
        state=[vol,1/vol,*[(1-x)*l[i]+x*v[i] for i in [2,3,4]]]
        quality.append([T,fmt(p),X,*map(fmt,state)])
p=D('1000000');t=temperature(p);x=D('.5');l=vals(1,p,t);v=vals(2,p,t);vol=(l[0]+v[0])/2
quality_p=[str(p),fmt(t),'0.5',*map(fmt,[vol,1/vol,*[(l[i]+v[i])/2 for i in [2,3,4]]])]
# Pressure and temperature negatives use values unambiguously inside/outside guards.
negative=[['300','3536.58940','saturation_ambiguous'],['623.15','16529164.25','saturation_ambiguous'],['623.150001','100000000','region_unsupported'],['700','30477196.6','region_unsupported'],['700','30477197','region_unsupported'],['863.15','100000000','region_unsupported'],['273.159999','100000','domain'],['1073.150001','100000','domain'],['300','0.999999','domain'],['300','0','domain'],['300','-1','domain'],['300','100000001','domain']]
manifest={
 'source':{'edition':'IAPWS R7-97(2012)','url':'https://iapws.org/public/documents/UWTF-/IF97-Rev.pdf','sha256':'c92f887e989cbf074af1fa982083dc54195d57691eab4fbc950ef6098d4cf1f4','attribution':'International Association for the Properties of Water and Steam','tables':[1,2,5,10,11,15,34,35,36,44]},
 'generator':{'python':sys.version.split()[0],'mpmath':m.__version__,'decimalDigits':60,'gibbsReferenceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'generatorSha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest()},
 'publishedStateColumns':['region','T_K','p_Pa','v_m3_kg','h_J_kg','u_J_kg','s_J_kgK','cp_J_kgK'],'publishedStates':published,
 'publishedSaturationPressureColumns':['T_K','p_Pa'],'publishedSaturationPressure':[['300','3536.58941'],['500','2638897.76'],['600','12344314.6']],
 'publishedSaturationTemperatureColumns':['p_Pa','T_K'],'publishedSaturationTemperature':[['100000','372.755919'],['1000000','453.035632'],['10000000','584.149488']],
 'extraStateColumns':['region','T_K','p_Pa','v_m3_kg','rho_kg_m3','h_J_kg','u_J_kg','s_J_kgK','cp_J_kgK'],'extraStates':extra,
 'qualityColumns':['T_K','p_Pa','quality','v_m3_kg','rho_kg_m3','h_J_kg','u_J_kg','s_J_kgK'],'qualityByTemperature':quality,'qualityByPressureColumns':['p_Pa','T_K','quality','v_m3_kg','rho_kg_m3','h_J_kg','u_J_kg','s_J_kgK'],'qualityByPressure':[quality_p],
 'negativeStateColumns':['T_K','p_Pa','status'],'negativeStates':negative,
 'negativeQuality':[{'T_K':'273.159999','quality':'0.5'},{'T_K':'623.150001','quality':'0.5'},{'T_K':'500','quality':'-0.000001'},{'T_K':'500','quality':'1.000001'},{'p_Pa':'611.657','quality':'0.5'},{'p_Pa':'16529165','quality':'0.5'}],
 'tolerances':{'published':'0.5 last SI printed decimal + 1e-10*abs(ref); rho derived via reciprocal bounds of v','extraRtol':'1e-8','tripleLiquidAtol':{'h_J_kg':'1e-7','u_J_kg':'1e-7','s_J_kgK':'1e-9'},'status':'exact; all nonfinite, invalid, unsupported or ambiguous inputs must fail closed','quality':'x=0,1 exact endpoint classification; no cp/cv/w in quality mode; no mass-linear density'},
 'notes':'Decimal strings preserve published precision or 32 significant digits of independent high-precision reference. Additional digits are validation references, not UI precision. Boundary tests do not imply physical accuracy.'}
print(json.dumps(manifest,separators=(',',':'),ensure_ascii=False))

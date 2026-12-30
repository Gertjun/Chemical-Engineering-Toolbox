"""Development-only independent high-precision reference, IAPWS R7-97(2012).
Attribution: International Association for the Properties of Water and Steam.
Manual visual transcription of tables 1, 2, 10, 11, 34, NOT production arrays.
"""
import mpmath as m
m.mp.dps = 60
# Each row: I J n; printed source order, decimal strings.
R1 = '''0 -2 .14632971213167
0 -1 -.84548187169114
0 0 -3.7563603672040
0 1 3.3855169168385
0 2 -.95791963387872
0 3 .15772038513228
0 4 -.016616417199501
0 5 .00081214629983568
1 -9 .00028319080123804
1 -7 -.00060706301565874
1 -1 -.018990068218419
1 0 -.032529748770505
1 1 -.021841717175414
1 3 -.000052838357969930
2 -3 -.00047184321073267
2 0 -.00030001780793026
2 1 .000047661393906987
2 3 -.0000044141845330846
2 17 -.72694996297594e-15
3 -4 -.31679644845054e-4
3 0 -.28270797985312e-5
3 6 -.85205128120103e-9
4 -5 -.22425281908000e-5
4 -2 -.65171222895601e-6
4 10 -.14341729937924e-12
5 -8 -.40516996860117e-6
8 -11 -.12734301741641e-8
8 -6 -.17424871230634e-9
21 -29 -.68762131295531e-18
23 -31 .14478307828521e-19
29 -38 .26335781662795e-22
30 -39 -.11947622640071e-22
31 -40 .18228094581404e-23
32 -41 -.93537087292458e-25'''
R2O = '''0 -9.6927686500217
1 10.086655968018
-5 -.0056087911283020
-4 .071452738081455
-3 -.40710498223928
-2 1.4240819171444
-1 -4.3839511319450
2 -.28408632460772
3 .021268463753307'''
R2R = '''1 0 -.0017731742473213
1 1 -.017834862292358
1 2 -.045996013696365
1 3 -.057581259083432
1 6 -.050325278727930
2 1 -.000033032641670203
2 2 -.00018948987516315
2 4 -.0039392777243355
2 7 -.043797295650573
2 36 -.26674547914087e-4
3 0 .20481737692309e-7
3 1 .43870667284435e-6
3 3 -.32277677238570e-4
3 6 -.15033924542148e-2
3 35 -.40668253562649e-1
4 1 -.78847309559367e-9
4 2 .12790717852285e-7
4 3 .48225372718507e-6
5 7 .22922076337661e-5
6 3 -.16714766451061e-10
6 16 -.21171472321355e-2
6 35 -.23895741934104e2
7 0 -.59059564324270e-17
7 11 -.12621808899101e-5
7 25 -.38946842435739e-1
8 8 .11256211360459e-10
8 36 -.82311340897998e1
9 13 .19809712802088e-7
10 4 .10406965210174e-18
10 10 -.10234747095929e-12
10 14 -.10018179379511e-8
16 29 -.80882908646985e-10
16 50 .10693031879409
18 57 -.33662250574171
20 20 .89185845355421e-24
20 35 .30629316876232e-12
20 48 -.42002467698208e-5
21 21 -.59056029685639e-25
22 53 .37826947613457e-5
23 39 -.12768608934681e-14
24 26 .73087610595061e-28
24 40 .55414715350778e-16
24 58 -.94369707241210e-6'''

def rows(txt):
    return [(int(i),int(j),m.mpf(n)) for i,j,n in (s.split() for s in txt.splitlines())]
a1=rows(R1); a2=rows(R2R); a0=[(int(j),m.mpf(n)) for j,n in (s.split() for s in R2O.splitlines())]
assert (len(a1),len(a0),len(a2)) == (34,9,43)
R=m.mpf('461.526')

def gibbs(region,p,T):
    # Dimensional Gibbs function: take dimensional derivatives numerically, not the table derivative formulas.
    if region==1:
        pi=p/16530000; tau=1386/T
        gamma=m.fsum(n*(m.mpf('7.1')-pi)**i*(tau-m.mpf('1.222'))**j for i,j,n in a1)
    else:
        pi=p/1000000; tau=540/T
        gamma=m.log(pi)+m.fsum(n*tau**j for j,n in a0)+m.fsum(n*pi**i*(tau-m.mpf('.5'))**j for i,j,n in a2)
    return R*T*gamma

def state(region,p,T):
    g=gibbs(region,p,T)
    v=m.diff(lambda q:gibbs(region,q,T),p)
    s=-m.diff(lambda t:gibbs(region,p,t),T)
    h=g+T*s
    u=h-p*v
    cp=-T*m.diff(lambda t:gibbs(region,p,t),T,2)
    return v,h,u,s,cp

cases=[(1,300,3000000,'0.00100215168 115331.273 112324.818 392.294792 4173.01218'),(1,300,80000000,'0.000971180894 184142.828 106448.356 368.563852 4010.08987'),(1,500,3000000,'0.00120241800 975542.239 971934.985 2580.41912 4655.80682'),(2,300,3500,'39.4913866 2549911.45 2411691.60 8522.38967 1913.00162'),(2,700,3500,'92.3015898 3335683.75 3012628.19 10174.9996 2081.41274'),(2,700,30000000,'0.00542946619 2631494.74 2468610.76 5175.40298 10350.5092')]
from decimal import Decimal
for region,T,p,refs in cases:
    vals=state(region,m.mpf(p),m.mpf(T))
    ratios=[]
    for value,ref in zip(vals,refs.split()):
        expected=m.mpf(ref); tolerance=m.mpf(10)**Decimal(ref).as_tuple().exponent/2+abs(expected)*m.mpf('1e-10')
        ratio=abs(value-expected)/tolerance;ratios.append(ratio)
        assert ratio<=1,(region,T,p,ref,str(value),str(ratio))
    print(region,T,p,'max tolerance fraction',m.nstr(max(ratios),10))
# independent screenshot transcription of Table 34 in source order
SAT='1167.0521452767 -724213.16703206 -17.073846940092 12020.824702470 -3232555.0322333 14.915108613530 -4823.2657361591 405113.40542057 -.23855557567849 650.17534844798'
n1,n2,n3,n4,n5,n6,n7,n8,n9,n10=map(m.mpf,SAT.split())
def ps(t):
    t=m.mpf(t);theta=t+n9/(t-n10);A=theta**2+n1*theta+n2;B=n3*theta**2+n4*theta+n5;C=n6*theta**2+n7*theta+n8
    return 1000000*(2*C/(-B+m.sqrt(B*B-4*A*C)))**4
b1,b2,b3=map(m.mpf,['348.05185628969','-1.1671859879975','.0010192970039326'])
def b23(T):
    T=m.mpf(T); return 1000000*(b1+b2*T+b3*T*T)
for T in ['273.16','623.15']:
    print('ps',T,m.nstr(ps(T),30))
for T in ['623.15','700','863.15']:
    print('B23',T,m.nstr(b23(T),30))
print('junction p_B23-p_sat',m.nstr(b23('623.15')-ps('623.15'),30))
# Section 10.2/Table 44: compare R1/R2 Gibbs values on Eq. 30 line.
# Published Prague tolerance 0.2 kJ/kg = 200 J/kg; not force equality.
for T in ['273.16','300','500','600','623.15']:
    t=m.mpf(T);p=ps(t);l=state(1,p,t);v=state(2,p,t);dg=gibbs(1,p,t)-gibbs(2,p,t)
    assert abs(dg)<200 and v[1]>l[1] and v[0]>l[0]
    print(T,'delta g',m.nstr(dg,16),'latent h',m.nstr(v[1]-l[1],16),'v liquid,v vapor',m.nstr(l[0],14),m.nstr(v[0],14))
for region,T,p in [(2,'273.16','1'),(1,'623.15','100000000'),(2,'700','30477190'),(2,'863.15','99999990'),(2,'1073.15','100000000')]:
    print(region,T,p,' '.join(m.nstr(a,20) for a in state(region,m.mpf(p),m.mpf(T))))

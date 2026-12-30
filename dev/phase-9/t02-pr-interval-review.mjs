// T02-R02: bounded dev-only interval reference for PR76, no production method or substance data.
function review(){
 const S=1n<<192n,Z=[0n,0n],O=[S,S];
 const need=(c,m)=>{if(!c)throw Error(m)},abs=x=>x<0n?-x:x;
 const min=a=>a.reduce((x,y)=>x<y?x:y),max=a=>a.reduce((x,y)=>x>y?x:y);
 function floor(a,b){need(b>0n,'divisor');return a/b-(a<0n&&a%b!==0n?1n:0n)}
 const ceil=(a,b)=>-floor(-a,b),rat=(a,b=1n)=>[floor(BigInt(a)*S,BigInt(b)),ceil(BigInt(a)*S,BigInt(b))];
 function dec(s){const m=/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(String(s));need(m,'decimal');const f=m[3]||'',k=Number(m[4]||0)-f.length;need(Math.abs(k)<=100&&m[2].length+f.length<=100,'decimal cap');let a=BigInt(m[1]+m[2]+f);return k>=0?rat(a*10n**BigInt(k)):rat(a,10n**BigInt(-k))}
 const point=a=>[a,a],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]],sub=(a,b)=>add(a,neg(b));
 function mul(a,b){const p=a.flatMap(x=>b.map(y=>x*y));return[floor(min(p),S),ceil(max(p),S)]}
 function div(a,b){need(b[0]>0n,'positive divisor');const l=a.flatMap(x=>b.map(y=>floor(x*S,y))),h=a.flatMap(x=>b.map(y=>ceil(x*S,y)));return[min(l),max(h)]}
 function sq(a){const p=a.map(x=>x*x);return[a[0]<=0n&&a[1]>=0n?0n:floor(min(p),S),ceil(max(p),S)]}
 function isqrt(x){need(x>=0n,'sqrt');if(x===0n)return 0n;let a=1n<<BigInt(Math.ceil(x.toString(2).length/2));for(let i=0;i<256;i++){const b=(a+x/a)>>1n;if(b>=a){need(a*a<=x&&(a+1n)*(a+1n)>x,'sqrt invariant');return a}a=b}throw Error('sqrt budget')}
 function sqrt(a){need(a[0]>=0n,'sqrt domain');const l=isqrt(a[0]*S),u=isqrt(a[1]*S);return[l,u*u===a[1]*S?u:u+1n]}
 const contains=(a,b)=>a[0]<=b[0]&&a[1]>=b[1],number=a=>Number(a)/Number(S);
 const ca=dec('0.45724'),cb=dec('0.07780'),qcap=dec('5.4');
 function coefficients(tr,pr,omega){
  need(tr[0]>=dec('1.1')[1]&&tr[1]<=9n*S&&pr[0]>0n&&pr[1]<=2n*S,'reduced probe scope');
  need(omega[0]>=-S&&omega[1]<=S,'omega probe scope');
  const k=sub(add(dec('0.37464'),mul(dec('1.54226'),omega)),mul(dec('0.26992'),sq(omega)));
  const g=add(O,mul(k,sub(O,sqrt(tr))));
  need(k[0]>=0n&&g[0]>0n&&g[1]<=S,'alpha guard');
  const b=div(mul(cb,pr),tr),q=div(mul(ca,sq(g)),mul(cb,tr)),a=mul(q,b);
  need(b[0]>0n&&q[0]>0n&&q[1]<=qcap[0],'stability guard');
  return {a,b,q};
 }
 // Sign of the pressure equation in w=Z-B, using exact scaled integers.
 function wRoot(b,q){
  need(b>0n&&q>0n,'root scope');
  const sign=w=>(S-w)*(w*w+4n*b*w+2n*b*b)-q*b*w;
  let l=0n,h=S;
  need(sign(l)>0n&&sign(h)<0n,'w bracket');
  let steps=0;
  while(h-l>S>>96n&&steps<100){let m=(l+h)>>1n;const f=sign(m);steps++;if(f===0n){l=h=m;break}if(f>0n)l=m;else h=m}
  need(h-l<=S>>96n&&sign(l)>=0n&&sign(h)<=0n&&l>0n,'w convergence');
  return {w:[l,h],steps};
 }
 function root(c){
  // t=w/B decreases with both B and q. Bounding t then multiplying
  // by the common B is conservative even when q and B are correlated.
  const lo=wRoot(c.b[1],c.q[1]),hi=wRoot(c.b[0],c.q[0]);
  const t=[div(lo.w,point(c.b[1]))[0],div(hi.w,point(c.b[0]))[1]];
  const z=mul(c.b,add(O,t));
  need(z[0]>c.b[1],'physical gap unproved');
  need((z[1]-z[0])*10000000000n<=max([S,z[0]]),'root width unproved');
  return {z,steps:Math.max(lo.steps,hi.steps)};
 }
 function dyad(x){need(Number.isFinite(x),'finite output');const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);const u=v.getBigUint64(0),e=Number((u>>52n)&2047n),m=(u&((1n<<52n)-1n))+(e?1n<<52n:0n),n=u>>63n?-m:m,k=(e||1)-1023-52;return k>=0?rat(n<<BigInt(k)):rat(n,1n<<BigInt(-k))}
 function output(c,r,p,temperature,m){
  const z=(number(r.z[0])+number(r.z[1]))/2,v=dyad(z);
  need(v[0]>c.b[1],'rounded physical gap');
  const c2=sub(c.b,O),c1=sub(sub(c.a,mul(rat(2),c.b)),mul(rat(3),sq(c.b)));
  const c0=sub(add(mul(sq(c.b),c.b),sq(c.b)),mul(c.a,c.b));
  const f=add(mul(add(mul(add(v,c2),v),c1),v),c0);
  need(max(f.map(abs))*1000000000000n<=S,'absolute residual guard');
  const zerr=max([abs(v[0]-r.z[1]),abs(v[1]-r.z[0])]);
  need(zerr*100000000n<=r.z[0],'Z accuracy guard');
  const rho=div(mul(p,m),mul(mul(r.z,dec('8.31446261815324')),temperature));
  const rounded=(number(rho[0])+number(rho[1]))/2,rv=dyad(rounded);
  need(rv[0]>0n&&rounded>=2.2250738585072014e-308,'rho representation');
  const re=max([abs(rv[0]-rho[1]),abs(rv[1]-rho[0])]);
  need(re*100000000n<=rho[0],'rho probe accuracy');
  return {z,v,rho,rounded,residual:number(max(f.map(abs))),zerr:Number(zerr)/Number(r.z[0]),rhoerr:Number(re)/Number(rho[0])};
 }
 const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n};
 function q(n,d=1n){n=BigInt(n);d=BigInt(d);need(d!==0n,'q divisor');if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]}
 const qa=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),qn=a=>[-a[0],a[1]],qs=(a,b)=>qa(a,qn(b)),qm=(a,b)=>q(a[0]*b[0],a[1]*b[1]),qd=(a,b)=>q(a[0]*b[1],a[1]*b[0]);
 const qsq=a=>qm(a,a),qc=(a,b)=>{const x=a[0]*b[1]-b[0]*a[1];return x<0n?-1:x>0n?1:0};
 function exactCoefficients(rt,pr,omega){
  const tr=qsq(rt),k=qs(qa(q(37464,100000),qm(q(154226,100000),omega)),qm(q(26992,100000),qsq(omega)));
  const g=qa(q(1),qm(k,qs(q(1),rt)));
  if(qc(k,q(0))<0||qc(g,q(0))<=0||qc(g,q(1))>0)return null;
  const B=qd(qm(q(778,10000),pr),tr),A=qd(qm(qm(q(45724,100000),qsq(g)),pr),qsq(tr));
  return {A,B};
 }
 function cubicSign(z,c){
  const B=c.B,A=c.A;
  const c2=qs(B,q(1)),c1=qs(qs(A,qm(q(2),B)),qm(q(3),qsq(B))),c0=qs(qa(qm(qsq(B),B),qsq(B)),qm(A,B));
  return qc(qa(qm(qa(qm(qa(z,c2),z),c1),z),c0),q(0));
 }
 let valid=0,excluded=0,signChecks=0,maxSteps=0,maxZError=0,maxRhoError=0,maxResidual=0;
 for(const n of [105,110,120,150,200,300])for(const p of [q(1,10n**40n),q(1,10n**12n),q(1,100),q(1,10),q(1),q(2)])for(const w of [-10,0,10,30,50,100]){
  const rt=q(n,100),tr=qsq(rt),om=q(w,100),ex=exactCoefficients(rt,p,om);
  if(!ex){excluded++;continue}
  const toI=a=>rat(a[0],a[1]),c=coefficients(toI(tr),toI(p),toI(om)),r=root(c);
  need(contains(c.a,toI(ex.A))&&contains(c.b,toI(ex.B)),'coefficient enclosure');
  need(cubicSign(q(r.z[0],S),ex)<=0&&cubicSign(q(r.z[1],S),ex)>=0,'independent cubic signs');signChecks+=2;
  const out=output(c,r,mul(toI(p),dec('1000000')),mul(toI(tr),dec('300')),dec('0.04'));
  valid++;maxSteps=Math.max(maxSteps,r.steps);maxResidual=Math.max(maxResidual,out.residual);maxZError=Math.max(maxZError,out.zerr);maxRhoError=Math.max(maxRhoError,out.rhoerr);
 }
 const range=(l,h)=>[l[0],h[1]];
 const tr=range(sq(dec('1.199999999999')),sq(dec('1.200000000001'))),pr=range(dec('0.999999999999'),dec('1.000000000001')),om=range(dec('0.299999999999'),dec('0.300000000001'));
 const enc=root(coefficients(tr,pr,om));let corners=0;
 for(const n of [1199999999999n,1200000000001n])for(const p of [999999999999n,1000000000001n])for(const w of [299999999999n,300000000001n]){
  const ex=exactCoefficients(q(n,10n**12n),q(p,10n**12n),q(w,10n**12n));
  need(cubicSign(q(enc.z[0],S),ex)<=0&&cubicSign(q(enc.z[1],S),ex)>=0,'uncertain box corner signs');corners++;
 }
 // Use exact rational pressure-root signs at ideal-limit probes, separately
 // from the fixed-grid enclosure. At Pr=1e-40 the 2^-100 physical-limit
 // check is true for rational sqrt(Tr)=1.5, but not proven by this grid.
 const tiny=q(1,10n**40n),ex=exactCoefficients(q(3,2),tiny,q(3,10));
 const eps=q(1,1n<<100n);
 need(cubicSign(qs(q(1),eps),ex)<0&&cubicSign(qa(q(1),eps),ex)>0,'exact ideal limit');
 const ideal=root(coefficients(dec('2.25'),dec('1e-40'),dec('0.3')));
 const idealTight=ideal.z[0]>S-(S>>100n)&&ideal.z[1]<S+(S>>100n);
 const idealWidth=number(ideal.z[1]-ideal.z[0]);
 need(!idealTight,'expected fixed-grid resolution limitation');
 const negatives=[
  ()=>coefficients(dec('1.09'),O,Z),
  ()=>coefficients(dec('2'),dec('2.01'),Z),
  ()=>coefficients(dec('2'),Z,Z),
  ()=>coefficients(dec('9'),O,O),
  ()=>coefficients(dec('2'),dec('1e-100'),Z),
  ()=>root(coefficients(range(dec('1.2'),dec('1.5')),range(dec('0.5'),O),range(Z,dec('0.3'))))
 ];
 for(const fn of negatives){let blocked=false;try{fn()}catch{blocked=true}need(blocked,'negative fixture')}
 return {valid,excluded,independentCubicSigns:signChecks,uncertaintyCorners:corners,negativeCases:negatives.length,maxSteps,maxResidual,maxZError,maxRhoError,exactIdealLimit:true,gridTightIdealLimitProven:idealTight,idealWidth};
}
console.log(JSON.stringify(review(),null,2));

// Development-only IF97 property interval experiment; IAPWS R7-97(2012).
// Reads previously verified source transcription and frozen independent fixtures.
import {readFileSync} from 'node:fs';
function propertyReview(source, fixtures) {
  // Fixed-point outward rounding. This is a design experiment, not runtime.
  const S=10n**70n, zero=[0n,0n], one=[S,S];
  const min=a=>a.reduce((x,y)=>x<y?x:y), max=a=>a.reduce((x,y)=>x>y?x:y);
  const floor=(a,b)=>{if(b<0n){a=-a;b=-b}if(b===0n)throw Error("zero divisor");let q=a/b;return a<0n&&a%b!==0n?q-1n:q};
  const ceil=(a,b)=>-floor(-a,b);
  const rat=(a,b)=>[floor(a*S,b),ceil(a*S,b)];
  function dec(s){s=String(s);const m=/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);if(!m||!(m[2]||m[3]))throw Error("bad decimal "+s);const n=BigInt((m[2]||"0")+(m[3]||""))*(m[1]==="-"?-1n:1n);const e=Number(m[4]||0)-(m[3]||"").length;return e>=0?rat(n*10n**BigInt(e),1n):rat(n,10n**BigInt(-e))}
  function binary(x){if(!Number.isFinite(x))throw Error("nonfinite");const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);const bits=b.getBigUint64(0),exp=Number((bits>>52n)&2047n),mant=(bits&((1n<<52n)-1n))+(exp?1n<<52n:0n);const n=bits>>63n?-mant:mant,e=(exp||1)-1023-52;return e>=0?rat(n<<BigInt(e),1n):rat(n,1n<<BigInt(-e))}
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]],sub=(a,b)=>add(a,neg(b));
  const cross=(a,b,fn)=>[fn(a[0],b[0]),fn(a[0],b[1]),fn(a[1],b[0]),fn(a[1],b[1])];
  const mul=(a,b)=>[min(cross(a,b,(x,y)=>floor(x*y,S))),max(cross(a,b,(x,y)=>ceil(x*y,S)))];
  function div(a,b){if(b[0]<=0n&&b[1]>=0n)throw Error("zero in interval");return [min(cross(a,b,(x,y)=>floor(x*S,y))),max(cross(a,b,(x,y)=>ceil(x*S,y)))]}
  const sum=a=>a.reduce(add,zero);
  function pow(a,n){if(n<0)return div(one,pow(a,-n));let result=one;while(n){if(n%2)result=mul(result,a);n=Math.floor(n/2);if(n)a=mul(a,a)}return result}
  function isqrt(x){if(x<0n)throw Error("negative sqrt");if(x<2n)return x;let y=1n<<BigInt(Math.ceil(x.toString(2).length/2));for(let i=0;i<32;i++){const z=(y+x/y)/2n;if(z>=y)return y;y=z}throw Error("sqrt budget")}
  function sqrt(a){const l=isqrt(a[0]*S),u=isqrt(a[1]*S);return [l,u*u===a[1]*S?u:u+1n]}
  function logSeries(a){const z=div(sub(a,one),add(a,one));if(z[0]<0n||z[1]>dec("0.34")[0])throw Error("log series domain");let p=z,acc=zero,z2=mul(z,z);for(let k=1;k<=199;k+=2){acc=add(acc,div(p,dec(k)));p=mul(p,z2)}const b=mul(dec(2),acc);return [b[0],b[1]+1n]} // tail < 1e-94 for z<=0.34, scale 1e-70
  const ln2=logSeries(dec(2));
  function log(a){if(a[0]<=0n)throw Error("log domain");let k=0;while(a[1]>2n*S){a=div(a,dec(2));k++;if(k>200)throw Error("log budget")}while(a[0]<S){a=mul(a,dec(2));k--;if(k< -200)throw Error("log budget")}return add(logSeries(a),mul(dec(k),ln2))}
  const R=dec("461.526");
  const raw=name=>source.match(new RegExp(name+" = '''([\\s\\S]*?)'''"))[1].trim().split("\n").map(row=>row.trim().split(/\s+/));
  const r1=raw("R1").map(([i,j,n])=>[+i,+j,dec(n)]),r2=raw("R2R").map(([i,j,n])=>[+i,+j,dec(n)]),r0=raw("R2O").map(([j,n])=>[0,+j,dec(n)]);
  if(r1.length!==34||r2.length!==43||r0.length!==9)throw Error("coefficient counts");
  const sat=source.match(/^SAT='([^']+)'/m)[1].split(" ").map(dec);
  const [n1,n2,n3,n4,n5,n6,n7,n8,n9,n10]=sat;
  function ps(t){const th=add(t,div(n9,sub(t,n10))),th2=pow(th,2),A=sum([th2,mul(n1,th),n2]),B=sum([mul(n3,th2),mul(n4,th),n5]),C=sum([mul(n6,th2),mul(n7,th),n8]);return mul(dec(1000000),pow(div(mul(dec(2),C),add(neg(B),sqrt(sub(pow(B,2),mul(dec(4),mul(A,C)))))),4))}
  function direct(p){const beta=sqrt(sqrt(div(p,dec(1000000)))),b2=pow(beta,2),E=sum([b2,mul(n3,beta),n6]),F=sum([mul(n1,b2),mul(n4,beta),n7]),G=sum([mul(n2,b2),mul(n5,beta),n8]),D=div(mul(dec(2),G),sub(neg(F),sqrt(sub(pow(F,2),mul(dec(4),mul(E,G)))))),A=add(n10,D),Q=add(n9,mul(n10,D));return div(sub(A,sqrt(sub(pow(A,2),mul(dec(4),Q)))),dec(2))}
  const Tlo=dec("273.16"),Thi=dec("623.15");
  function bracket(p){let lo=Tlo[0],hi=Thi[1];for(let i=0;i<100;i++){const mid=(lo+hi)/2n,pm=ps([mid,mid]);if(pm[1]<p[0])lo=mid;else if(pm[0]>p[1])hi=mid;else break}return [lo,hi]}
  function state(region,p,t,cp=true){
    const pi=div(p,dec(region===1?16530000:1000000)),tau=div(dec(region===1?1386:540),t),a=region===1?sub(dec("7.1"),pi):pi,b=sub(tau,dec(region===1?"1.222":"0.5"));
    let g=zero,gp=zero,gt=zero,gtt=zero;
    const terms=(rows,A,B,sign)=>{for(const [i,j,n] of rows){g=add(g,mul(n,mul(pow(A,i),pow(B,j))));if(i)gp=add(gp,mul(mul(n,dec(sign*i)),mul(pow(A,i-1),pow(B,j))));if(j)gt=add(gt,mul(mul(n,dec(j)),mul(pow(A,i),pow(B,j-1))));if(cp&&j!==0&&j!==1)gtt=add(gtt,mul(mul(n,dec(j*(j-1))),mul(pow(A,i),pow(B,j-2))))}};
    if(region===1)terms(r1,a,b,-1);else{g=log(pi);gp=div(one,pi);terms(r0,one,tau,1);terms(r2,a,b,1)}
    const rt=mul(R,t),v=div(mul(rt,gp),dec(region===1?16530000:1000000)),h=mul(rt,mul(tau,gt)),u=sub(h,mul(p,v)),s=mul(R,sub(mul(tau,gt),g));
    if(v[0]<=0n)throw Error("nonpositive volume");
    return [v,div(one,v),h,u,s,...(cp?[neg(mul(R,mul(pow(tau,2),gtt)))]:[])];
  }
  function quality(p,t,x){const a=state(1,p,t,false),b=state(2,p,t,false);const mix=i=>add(mul(sub(one,x),a[i]),mul(x,b[i]));const v=mix(0);if(v[0]<=0n)throw Error("nonpositive mixture volume");return [v,div(one,v),mix(2),mix(3),mix(4)]}
  const mag=a=>max([a[0]<0n?-a[0]:a[0],a[1]<0n?-a[1]:a[1]]);
  const approx=x=>Number(x)/Number(S);
  let count=0,maxRatio=0;
  function test(a,ref,tol){const rr=dec(ref),d=mag(sub(a,rr));const budget=tol[0];if(d>budget)throw Error("fixture mismatch "+ref+" "+approx(d)+" > "+approx(budget));count++;maxRatio=Math.max(maxRatio,Number(d)/Number(budget))}
  function publishedTol(s){const parts=String(s).split("."),last=dec("1e-"+(parts[1]?.length||0));return add(div(last,dec(2)),mul(dec("1e-10"),[mag(dec(s)),mag(dec(s))]))}
  function extraTol(s,atol="0"){const m=mag(dec(s));return add(dec(atol),mul(dec("1e-8"),[m,m]))}
  for(const [region,t,p,...refs] of fixtures.publishedStates){const out=state(region,dec(p),dec(t));for(let i=0;i<5;i++)test(out[[0,2,3,4,5][i]],refs[i],publishedTol(refs[i]))}
  const publishedCount=count,publishedMaxRatio=maxRatio;count=0;maxRatio=0;
  for(const [region,t,p,...refs] of fixtures.extraStates){const out=state(region,dec(p),dec(t));for(let i=0;i<6;i++)test(out[i],refs[i],extraTol(refs[i]))}
  for(const [t,p,x,...refs] of fixtures.qualityByTemperature){const out=quality(ps(dec(t)),dec(t),dec(x));for(let i=0;i<5;i++){const atol=t==="273.16"&&x==="0"?(i===2||i===3?"1e-7":i===4?"1e-9":"0"):"0";test(out[i],refs[i],extraTol(refs[i],atol))}}
  for(const [p,t,x,...refs] of fixtures.qualityByPressure){const ti=direct(dec(p));test(ti,t,extraTol(t));const out=quality(dec(p),ti,dec(x));for(let i=0;i<5;i++)test(out[i],refs[i],extraTol(refs[i]))}
  const extraCount=count,extraMaxRatio=maxRatio;
  // Binary64 inputs, no new tolerance or comparison-to-rounded input claim.
  const probes=[{p:611.6570000106668,x:0}, {p:16529164.252604624,x:1}, ...[5.6428828555370884e-14,5.642882855537089e-14,5.6428828555370897e-14,6.729326292400834e-9,6.729326292400835e-9,6.729326292400836e-9].map(x=>({p:611.6570000106668,x}))];
  const results=probes.map(({p,x})=>{const P=binary(p),X=binary(x),d=direct(P),b=bracket(P);if(d[0]<b[0]||d[1]>b[1])throw Error("inconsistent inverse bracket");const a=quality(P,d,X),c=quality(P,b,X);for(let i=0;i<5;i++)if(a[i][0]<c[i][0]||a[i][1]>c[i][1])throw Error("inconsistent property bounds");const sign=z=>z[0]>0n?"+":z[1]<0n?"-":"undecidable";return {p,x,u:approx((a[3][0]+a[3][1])/2n),s:approx((a[4][0]+a[4][1])/2n),uDirectWidth:approx(a[3][1]-a[3][0]),uBracketWidth:approx(c[3][1]-c[3][0]),sDirectWidth:approx(a[4][1]-a[4][0]),sBracketWidth:approx(c[4][1]-c[4][0]),uSign:sign(a[3]),sSign:sign(a[4]),bracketUSign:sign(c[3]),bracketSSign:sign(c[4])}});
  return {publishedCount,publishedMaxRatio,extraCount,extraMaxRatio,results};
}
const src=readFileSync(new URL('./if97-gibbs-reference.py',import.meta.url),'utf8');
const fixtures=JSON.parse(readFileSync(new URL('./fixtures/if97-fixtures.json',import.meta.url),'utf8'));
console.log(JSON.stringify(propertyReview(src,fixtures),null,2));

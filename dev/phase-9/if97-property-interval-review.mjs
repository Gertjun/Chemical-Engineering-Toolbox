// Development-only IF97 property interval experiment; IAPWS R7-97(2012).
// Reads previously verified source transcription and frozen independent fixtures.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function propertyReview({source, fixtures}) {
  // Fixed-point outward rounding. This is a design experiment, not runtime.
  const S=10n**70n, zero=[0n,0n], one=[S,S];
  const min=a=>a.reduce((x,y)=>x<y?x:y), max=a=>a.reduce((x,y)=>x>y?x:y);
  // Exploratory deterministic resource bounds, not a platform time claim.
  const OPERAND_LIMIT=1n<<4096n, DIVISION_LIMIT=100000;
  let divisionCount=0,maxDivisions=0,largestOperandBits=0,depth=0,baseCount=0;
  function bounded(fn){
    const outer=depth===0;if(outer)baseCount=divisionCount;depth++;
    try{return fn()}finally{depth--;if(outer)maxDivisions=Math.max(maxDivisions,divisionCount-baseCount)}
  }
  function operand(v){
    if(v<=-OPERAND_LIMIT||v>=OPERAND_LIMIT)throw Error("operand budget");
    largestOperandBits=Math.max(largestOperandBits,(v<0n?-v:v).toString(2).length);
  }
  const floor=(a,b)=>{operand(a);operand(b);divisionCount++;if(depth&&divisionCount-baseCount>DIVISION_LIMIT)throw Error("division budget");if(b<0n){a=-a;b=-b}if(b===0n)throw Error("zero divisor");let q=a/b;return a<0n&&a%b!==0n?q-1n:q};
  const ceil=(a,b)=>-floor(-a,b);
  const rat=(a,b)=>[floor(a*S,b),ceil(a*S,b)];
  function dec(s){s=String(s);if(s.length>160)throw Error("decimal length budget");const m=/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);if(!m||!(m[2]||m[3]))throw Error("bad decimal "+s);const n=BigInt((m[2]||"0")+(m[3]||""))*(m[1]==="-"?-1n:1n);const e=Number(m[4]||0)-(m[3]||"").length;if(!Number.isSafeInteger(e)||Math.abs(e)>400)throw Error("decimal exponent budget");return e>=0?rat(n*10n**BigInt(e),1n):rat(n,10n**BigInt(-e))}
  function binary(x){if(!Number.isFinite(x))throw Error("nonfinite");const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);const bits=b.getBigUint64(0),exp=Number((bits>>52n)&2047n),mant=(bits&((1n<<52n)-1n))+(exp?1n<<52n:0n);const n=bits>>63n?-mant:mant,e=(exp||1)-1023-52;return e>=0?rat(n<<BigInt(e),1n):rat(n,1n<<BigInt(-e))}
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]],sub=(a,b)=>add(a,neg(b));
  const cross=(a,b,fn)=>[fn(a[0],b[0]),fn(a[0],b[1]),fn(a[1],b[0]),fn(a[1],b[1])];
  const mul=(a,b)=>[min(cross(a,b,(x,y)=>floor(x*y,S))),max(cross(a,b,(x,y)=>ceil(x*y,S)))];
  function div(a,b){if(b[0]<=0n&&b[1]>=0n)throw Error("zero in interval");return [min(cross(a,b,(x,y)=>floor(x*S,y))),max(cross(a,b,(x,y)=>ceil(x*S,y)))]}
  const sum=a=>a.reduce(add,zero);
  function pow(a,n){if(!Number.isInteger(n)||Math.abs(n)>64)throw Error("power budget");if(n<0)return div(one,pow(a,-n));let result=one;while(n){if(n%2)result=mul(result,a);n=Math.floor(n/2);if(n)a=mul(a,a)}return result}
  function isqrt(x){operand(x);if(x<0n)throw Error("negative sqrt");if(x<2n)return x;let y=1n<<BigInt(Math.ceil(x.toString(2).length/2));for(let i=0;i<32;i++){const z=(y+x/y)/2n;if(z>=y)return y;y=z}throw Error("sqrt budget")}
  function sqrt(a){const l=isqrt(a[0]*S),u=isqrt(a[1]*S);return [l,u*u===a[1]*S?u:u+1n]}
  function logSeries(a){const z=div(sub(a,one),add(a,one));if(z[0]<0n||z[1]>dec("0.34")[0])throw Error("log series domain");let p=z,acc=zero,z2=mul(z,z);for(let k=1;k<=199;k+=2){acc=add(acc,div(p,dec(k)));p=mul(p,z2)}const b=mul(dec(2),acc);return [b[0],b[1]+1n]} // tail < 1e-94 for z<=0.34, scale 1e-70
  const ln2=logSeries(dec(2));
  // Evaluate monotone log at each bound independently; do not normalize an
  // interval straddling a power of two as if it were one point.
  function log(a){
    if(a[0]<=0n)throw Error("log domain");
    function bound(v){
      let k=0;
      // Exact integer ratio; choose k using exact comparisons, then enclose
      // the normalized value in one interval operation.
      let n=v,d=S;
      while(n<d){n*=2n;k--;if(k< -200)throw Error("log budget")}
      while(n>2n*d){d*=2n;k++;if(k>200)throw Error("log budget")}
      const normalized=rat(n,d);
      return add(logSeries(normalized),mul(dec(k),ln2));
    }
    return [bound(a[0])[0],bound(a[1])[1]];
  }
  const R=dec("461.526");
  const raw=name=>source.match(new RegExp(name+" = '''([\\s\\S]*?)'''"))[1].trim().split("\n").map(row=>row.trim().split(/\s+/));
  const r1=raw("R1").map(([i,j,n])=>[+i,+j,dec(n)]),r2=raw("R2R").map(([i,j,n])=>[+i,+j,dec(n)]),r0=raw("R2O").map(([j,n])=>[0,+j,dec(n)]);
  if(r1.length!==34||r2.length!==43||r0.length!==9)throw Error("coefficient counts");
  const sat=source.match(/^SAT='([^']+)'/m)[1].split(" ").map(dec);
  const [n1,n2,n3,n4,n5,n6,n7,n8,n9,n10]=sat;
  function ps(t){const th=add(t,div(n9,sub(t,n10))),th2=pow(th,2),A=sum([th2,mul(n1,th),n2]),B=sum([mul(n3,th2),mul(n4,th),n5]),C=sum([mul(n6,th2),mul(n7,th),n8]);return mul(dec(1000000),pow(div(mul(dec(2),C),add(neg(B),sqrt(sub(pow(B,2),mul(dec(4),mul(A,C)))))),4))}
  function direct(p){const beta=sqrt(sqrt(div(p,dec(1000000)))),b2=pow(beta,2),E=sum([b2,mul(n3,beta),n6]),F=sum([mul(n1,b2),mul(n4,beta),n7]),G=sum([mul(n2,b2),mul(n5,beta),n8]),D=div(mul(dec(2),G),sub(neg(F),sqrt(sub(pow(F,2),mul(dec(4),mul(E,G)))))),A=add(n10,D),Q=add(n9,mul(n10,D));return div(sub(A,sqrt(sub(pow(A,2),mul(dec(4),Q)))),dec(2))}
  const Tlo=dec("273.16"),Thi=dec("623.15");
  const bits=x=>{const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);return b.getBigUint64(0)};
  const fromBits=x=>{const b=new DataView(new ArrayBuffer(8));b.setBigUint64(0,x);return b.getFloat64(0)};
  function neighbor(x,d){if(x===0)return d>0?Number.MIN_VALUE:-Number.MIN_VALUE;return fromBits(bits(x)+BigInt(x>0?d:-d))}
  function dyadic(x){
    if(!Number.isFinite(x))throw Error("nonfinite rounding neighbor");
    const b=bits(x),e=Number((b>>52n)&2047n),m=(b&((1n<<52n)-1n))+(e?1n<<52n:0n),n=b>>63n?-m:m,k=(e||1)-1023-52;
    return k>=0?[n<<BigInt(k),1n]:[n,1n<<BigInt(-k)];
  }
  function midpoint(x,y){const a=dyadic(x),b=dyadic(y);return [a[0]*b[1]+b[0]*a[1],2n*a[1]*b[1]]}
  // Decimal parse is only a candidate. Certify the rounding cell using
  // exact dyadic midpoint comparisons, including ties-to-even.
  function roundInterval(a){
    if(a[0]===0n&&a[1]===0n)return 0;
    if(a[0]<=0n&&a[1]>=0n)return null;
    const c=Number(a[0].toString()+"e-70"),d=Number(a[1].toString()+"e-70");
    if(!Number.isFinite(c)||c!==d||Math.abs(c)<2**-1022)return null;
    const prev=neighbor(c,-1),next=neighbor(c,1);
    if(!Number.isFinite(prev)||!Number.isFinite(next))return null;
    const lo=midpoint(prev,c),hi=midpoint(c,next),even=(bits(c)&1n)===0n;
    const lc=a[0]*lo[1]-lo[0]*S,hc=a[1]*hi[1]-hi[0]*S;
    if(lc<0n||hc>0n||(!even&&(lc===0n||hc===0n)))return null;
    return c;
  }
  function rounded(a){
    const c=roundInterval(a);
    if(c===null)throw Error("unresolved output rounding");
    return c;
  }
  function b23(t){return mul(dec(1000000),sum([dec("348.05185628969"),mul(dec("-1.1671859879975"),t),mul(dec(".0010192970039326"),pow(t,2))]))}
  // Candidate domain/status logic, not the existing application router.
  function canonicalT(t){
    if(t===273.16)return Tlo;if(t===623.15)return Thi;
    if(t===863.15)return dec("863.15");if(t===1073.15)return dec("1073.15");
    return binary(t);
  }
  const guard=b=>[max([dec("1e-6")[0],mul(dec("1e-8"),b)[0]]),max([dec("1e-6")[1],mul(dec("1e-8"),b)[1]])];
  function classify(p,t){return bounded(()=>classifyInternal(p,t))}
  function classifyInternal(p,t){
    if(!Number.isFinite(p)||!Number.isFinite(t)||p<1||p>1e8||t<273.16||t>1073.15)return "domain";
    const P=binary(p),T=canonicalT(t);
    if(t<=623.15){const b=ps(T),g=guard(b),d=sub(P,b);return d[0]>g[1]?1:d[1]<-g[1]?2:"saturation_ambiguous"}
    if(t<=863.15){const b=b23(T),g=guard(b),d=sub(P,b);return d[1]<-g[1]?2:"region_unsupported"}
    return 2;
  }
  const PLO=611.6570000106667,PHI=16529164.252604626;
  function verifiedInverse(p){return bounded(()=>verifiedInverseInternal(p))}
  function verifiedInverseInternal(p){
    const t=direct(p);
    if(t[0]<=Tlo[0]||t[1]>=Thi[1])throw Error("internal inverse domain");
    if(t[1]-t[0]>dec("1e-10")[0])throw Error("inverse width");
    const residual=mag(sub(ps(t),p));
    const tol=mul(dec("1e-10"),p)[0];
    if(residual>tol)throw Error("inverse pressure residual");
    // The returned rounded temperature is also subject to the residual
    // criterion; it is not reused as the high-precision property state.
    if(mag(sub(ps(canonicalT(rounded(t))),p))>tol)throw Error("rounded inverse pressure residual");
    return t;
  }
  // T08-B07-F01: mirror the unchanged massFraction input policy, not an
  // internal-arithmetic restriction. Keep this function self-contained for
  // isolated offline Chromium; the Node entry checks actual registry parity.
  const normalMin=2**-1022;
  const validQuality=x=>Number.isFinite(x)&&x>=0&&x<=1&&(x===0||x>=normalMin);
  function qualityState(mode,value,x){return bounded(()=>qualityStateInternal(mode,value,x))}
  function qualityStateInternal(mode,value,x){
    if(!Number.isFinite(value)||!validQuality(x))return {status:"domain"};
    let p,t;
    if(mode==="T"){
      if(value<273.16||value>623.15)return {status:"domain"};
      t=canonicalT(value);p=ps(t);
    }else if(mode==="p"){
      if(value<PLO||value>PHI)return {status:"domain"};
      p=binary(value);t=value===PLO?Tlo:value===PHI?Thi:verifiedInverse(p);
      if(value>PLO&&value<PHI&&(t[0]<=Tlo[0]||t[1]>=Thi[1]))return {status:"internal-domain"};
    }else return {status:"domain"};
    return {status:x===0?"liquid-endpoint":x===1?"vapor-endpoint":"two-phase",p,t,properties:quality(p,t,binary(x))};
  }
  function bracket(p){let lo=Tlo[0],hi=Thi[1];for(let i=0;i<100;i++){const mid=(lo+hi)/2n,pm=ps([mid,mid]);if(pm[1]<p[0])lo=mid;else if(pm[0]>p[1])hi=mid;else break}return [lo,hi]}
  function state(region,p,t,cp=true){return bounded(()=>stateInternal(region,p,t,cp))}
  function stateInternal(region,p,t,cp=true){
    const pi=div(p,dec(region===1?16530000:1000000)),tau=div(dec(region===1?1386:540),t),a=region===1?sub(dec("7.1"),pi):pi,b=sub(tau,dec(region===1?"1.222":"0.5"));
    let g=zero,gp=zero,gt=zero,gtt=zero;
    const terms=(rows,A,B,sign)=>{for(const [i,j,n] of rows){g=add(g,mul(n,mul(pow(A,i),pow(B,j))));if(i)gp=add(gp,mul(mul(n,dec(sign*i)),mul(pow(A,i-1),pow(B,j))));if(j)gt=add(gt,mul(mul(n,dec(j)),mul(pow(A,i),pow(B,j-1))));if(cp&&j!==0&&j!==1)gtt=add(gtt,mul(mul(n,dec(j*(j-1))),mul(pow(A,i),pow(B,j-2))))}};
    if(region===1)terms(r1,a,b,-1);else{g=log(pi);gp=div(one,pi);terms(r0,one,tau,1);terms(r2,a,b,1)}
    const rt=mul(R,t),v=div(mul(rt,gp),dec(region===1?16530000:1000000)),h=mul(rt,mul(tau,gt)),u=sub(h,mul(p,v)),s=mul(R,sub(mul(tau,gt),g));
    if(v[0]<=0n)throw Error("nonpositive volume");
    const rho=div(one,v);
    if(rho[0]<=0n)throw Error("nonpositive density");
    const heatCapacity=cp?neg(mul(R,mul(pow(tau,2),gtt))):null;
    if(cp&&heatCapacity[0]<=0n)throw Error("nonpositive heat capacity");
    return [v,rho,h,u,s,...(cp?[heatCapacity]:[])];
  }
  function quality(p,t,x){return bounded(()=>qualityInternal(p,t,x))}
  function qualityInternal(p,t,x){const a=state(1,p,t,false),b=state(2,p,t,false);const mix=i=>add(mul(sub(one,x),a[i]),mul(x,b[i]));const v=mix(0);if(v[0]<=0n)throw Error("nonpositive mixture volume");const rho=div(one,v);if(rho[0]<=0n)throw Error("nonpositive mixture density");return [v,rho,mix(2),mix(3),mix(4)]}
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
  // Verify exact-to-binary64 output conversion, true binary64 input and
  // domain/status separately. Frozen reference values and tolerances unchanged.
  let roundedCount=0,roundedMaxRatio=0,uniqueCancellation=0,negativeCount=0;
  function compareRounded(interval,ref,tol){
    const value=rounded(interval),d=mag(sub(binary(value),dec(ref)));
    if(d>tol[0])throw Error("rounded fixture mismatch "+ref+" "+approx(d));
    roundedCount++;roundedMaxRatio=Math.max(roundedMaxRatio,Number(d)/Number(tol[0]));
  }
  for(const [region,t,p,...refs] of fixtures.publishedStates){
    if(classify(Number(p),Number(t))!==region)throw Error("published region");
    const out=state(region,binary(Number(p)),canonicalT(Number(t)));
    if(out[5][0]<=0n)throw Error("nonpositive cp");
    for(let i=0;i<5;i++)compareRounded(out[[0,2,3,4,5][i]],refs[i],publishedTol(refs[i]));
  }
  for(const [region,t,p,...refs] of fixtures.extraStates){
    if(classify(Number(p),Number(t))!==region)throw Error("extra region "+t+" "+p);
    const out=state(region,binary(Number(p)),canonicalT(Number(t)));
    if(out[5][0]<=0n)throw Error("nonpositive cp");
    for(let i=0;i<6;i++)compareRounded(out[i],refs[i],extraTol(refs[i]));
  }
  for(const [t,p] of fixtures.publishedSaturationPressure)compareRounded(ps(canonicalT(Number(t))),p,publishedTol(p));
  for(const [p,t] of fixtures.publishedSaturationTemperature)compareRounded(direct(binary(Number(p))),t,publishedTol(t));
  for(const [t,p,x,...refs] of fixtures.qualityByTemperature){
    const q=qualityState("T",Number(t),Number(x));
    if(!q.properties)throw Error("quality T");
    compareRounded(q.p,p,extraTol(p));
    for(let i=0;i<5;i++){const atol=t==="273.16"&&x==="0"?(i===2||i===3?"1e-7":i===4?"1e-9":"0"):"0";compareRounded(q.properties[i],refs[i],extraTol(refs[i],atol))}
  }
  for(const [p,t,x,...refs] of fixtures.qualityByPressure){
    const q=qualityState("p",Number(p),Number(x));
    if(!q.properties)throw Error("quality p");
    compareRounded(q.t,t,extraTol(t));
    for(let i=0;i<5;i++)compareRounded(q.properties[i],refs[i],extraTol(refs[i]));
  }
  for(const [t,p,expected] of fixtures.negativeStates){if(classify(Number(p),Number(t))!==expected)throw Error("negative state "+t+" "+p);negativeCount++}
  for(const v of fixtures.negativeQuality){if(qualityState(v.T_K===undefined?"p":"T",Number(v.T_K??v.p_Pa),Number(v.quality)).status!=="domain")throw Error("negative quality");negativeCount++}
  for(const [p,x] of probes.map(v=>[v.p,v.x])){
    const q=qualityState("p",p,x);
    if(!q.properties)throw Error("missing p,x");
    for(const a of q.properties){rounded(a);uniqueCancellation++}
  }
  for(const [value,d] of [[PLO,1],[PHI,-1]]){
    const end=qualityState("p",value,0);
    if(end.status!=="liquid-endpoint")throw Error("canonical endpoint");
    for(const a of end.properties)rounded(a);
    if(!qualityState("p",neighbor(value,d),0.25).properties)throw Error("interior pressure neighbor");
    if(qualityState("p",neighbor(value,-d),0.25).status!=="domain")throw Error("exterior pressure neighbor");
  }
  // Regression for log enclosure spanning an exact binary power of two.
  for(const p of [dec("0.5"),dec("1"),dec("2")]){
    const around=[p[0]-1n,p[1]+1n],a=log(around),b=log(p);
    if(a[0]>b[0]||a[1]<b[1])throw Error("log enclosure");
  }
  // Rounding-cell test: exact midpoint of 1 and next float belongs to even 1;
  // an interval crossing the midpoint must not assert a unique value.
  const tie=add(one,rat(1n,1n<<53n));
  if(roundInterval(tie)!==1||roundInterval([tie[0]-1n,tie[1]+1n])!==null)throw Error("rounding cell");
  const negativeTie=neg(tie);
  if(roundInterval(negativeTie)!==-1||roundInterval(zero)!==0||roundInterval([-1n,1n])!==null)throw Error("rounding signs");
  // Independent published-v-derived density enclosure (V9-01).
  let densityCount=0;
  for(const [region,t,p,v] of fixtures.publishedStates){
    const V=dec(v),tol=publishedTol(v);
    const permitted=[div(one,[V[1]+tol[0],V[1]+tol[0]])[1],div(one,[V[0]-tol[0],V[0]-tol[0]])[0]];
    const rho=binary(rounded(state(region,binary(Number(p)),canonicalT(Number(t)))[1]));
    if(rho[0]<permitted[0]||rho[1]>permitted[1])throw Error("published density tolerance");
    densityCount++;
  }
  let boundaryCount=0, inverseCount=0, qualityCount=0, qualityRejectedBeforeArithmetic=0;
  const qualityInputStatuses=[];
  const check=(got,want,label)=>{if(got!==want)throw Error(label+": "+got+" != "+want);boundaryCount++};
  for(const [p,t,expected] of [
    [1,300,2],[neighbor(1,-1),300,"domain"],[neighbor(1,1),300,2],
    [1e8,300,1],[neighbor(1e8,1),300,"domain"],[neighbor(1e8,-1),300,1],
    [1,273.16,2],[1,neighbor(273.16,-1),"domain"],[1,neighbor(273.16,1),2],
    [1e8,623.15,1],[1e8,neighbor(623.15,-1),1],[1e8,neighbor(623.15,1),"region_unsupported"],
    [1e8,863.15,"region_unsupported"],[1e8,neighbor(863.15,-1),"region_unsupported"],[1e8,neighbor(863.15,1),2],
    [1e8,1073.15,2],[1e8,neighbor(1073.15,-1),2],[1e8,neighbor(1073.15,1),"domain"],
    ...[NaN,Infinity,-Infinity,null,"300",undefined].map(v=>[1,v,"domain"]),
    ...[NaN,Infinity,-Infinity,null,"100000",undefined].map(v=>[v,300,"domain"])
  ])check(classify(p,t),expected,"pT limit");
  // For guard edges use the independent high-precision frozen saturation
  // references and exact decimal B23 polynomial, not the classifier's ps.
  const oraclePs=fixtures.qualityByTemperature.filter(row=>row[2]==="0").map(row=>[Number(row[0]),dec(row[1])]);
  const oracleB23=[700,863.15].map(t=>[t, b23(canonicalT(t))]); // algebraic self-check, not independent source
  function sideInputs(edge){
    // Strict lower/upper binary64 neighbor of the narrow threshold interval.
    const center=rounded(edge);
    const low=binary(center)[1]<edge[0]?center:neighbor(center,-1);
    const high=binary(center)[0]>edge[1]?center:neighbor(center,1);
    if(!(binary(low)[1]<edge[0]&&binary(high)[0]>edge[1]))throw Error("guard oracle resolution");
    return [low,high];
  }
  for(const [t,b] of oraclePs){
    const g=guard(b),[lowL,highL]=sideInputs(sub(b,g)),[lowU,highU]=sideInputs(add(b,g));
    check(classify(lowL,t),2,"lower guard exterior");
    check(classify(highL,t),"saturation_ambiguous","lower guard interior");
    check(classify(lowU,t),"saturation_ambiguous","upper guard interior");
    check(classify(highU,t),1,"upper guard exterior");
    check(classify(rounded(b),t),"saturation_ambiguous","saturation center");
  }
  for(const [t,b] of oracleB23){
    const [lo,hi]=sideInputs(sub(b,guard(b)));
    check(classify(lo,t),2,"B23 lower guard");
    check(classify(hi,t),"region_unsupported","B23 upper guard");
  }
  for(const [mode,low,high] of [["p",PLO,PHI],["T",273.16,623.15]]){
    for(const [value,want] of [[neighbor(low,-1),"domain"],[low,"two-phase"],[neighbor(low,1),"two-phase"],[neighbor(high,-1),"two-phase"],[high,"two-phase"],[neighbor(high,1),"domain"]]){
      const q=qualityState(mode,value,.25);check(q.status,want,"quality bound");if(q.properties)for(const a of q.properties)rounded(a);
    }
    const value=mode==="p"?1e5:300;
    // Keep every original boundary input. The reviewed MIN_VALUE expectation
    // is corrected; add both sides of the normal/subnormal transition.
    const cases=[
      ["negative-min",neighbor(0,-1),"domain"],["zero",0,"liquid-endpoint"],
      ["positive-min",neighbor(0,1),"domain"],["below-one",neighbor(1,-1),"two-phase"],
      ["one",1,"vapor-endpoint"],["above-one",neighbor(1,1),"domain"],
      ["nan",NaN,"domain"],["null",null,"domain"],["string","0.5","domain"],
      ["negative-zero",-0,"liquid-endpoint"],["largest-subnormal",neighbor(normalMin,-1),"domain"],
      ["half-normal",normalMin/2,"domain"],["min-normal",normalMin,"two-phase"],
      ["next-normal",neighbor(normalMin,1),"two-phase"],["negative-normal",-normalMin,"domain"],
      ["positive-infinity",Infinity,"domain"],["negative-infinity",-Infinity,"domain"],["boolean",true,"domain"]
    ];
    for(const [label,x,want] of cases){
      const before=divisionCount,q=qualityState(mode,value,x);check(q.status,want,"quality x "+mode+" "+label);
      qualityInputStatuses.push([mode,label,q.status]);
      if(want==="domain"){
        if(Object.keys(q).length!==1||divisionCount!==before)throw Error("invalid quality reached calculation");
        qualityRejectedBeforeArithmetic++;
      }else{
        if(!q.properties||q.properties.length!==5)throw Error("quality output count");
        for(const a of q.properties)rounded(a);qualityCount++;
      }
    }
  }
  // Sample the complete bounded inverse range and verify the original pressure
  // residual and temperature width criteria on the internal interval.
  for(let i=1;i<257;i++){
    const p=PLO*(PHI/PLO)**(i/257),P=binary(p),t=verifiedInverse(P);
    rounded(t);inverseCount++;
  }
  let resourceNegativeCount=0;
  for(const [fn,message] of [[()=>dec("1e1000"),"decimal exponent budget"],[()=>dec("1".repeat(161)),"decimal length budget"],[()=>pow(one,65),"power budget"],[()=>floor(OPERAND_LIMIT,1n),"operand budget"]]){
    try{fn();throw Error("missing resource rejection")}catch(e){if(e.message!==message)throw e;resourceNegativeCount++}
  }
  if(maxDivisions>=DIVISION_LIMIT)throw Error("observed division limit");
  return {publishedCount,publishedMaxRatio,extraCount,extraMaxRatio,results,roundedCount,roundedMaxRatio,negativeCount,uniqueCancellation,roundingCellTests:5,logBoundaryTests:3,densityCount,boundaryCount,inverseCount,qualityCount,qualityInputStatuses,qualityRejectedBeforeArithmetic,resourceNegativeCount,maxDivisions,largestOperandBits};
}
if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href){
  const source=readFileSync(new URL('./if97-gibbs-reference.py',import.meta.url),'utf8');
  const fixtures=JSON.parse(readFileSync(new URL('./fixtures/if97-fixtures.json',import.meta.url),'utf8'));
  const result=propertyReview({source,fixtures});
  console.log(JSON.stringify(result,null,2));
  // Independent parity with the real local unit modules, only in Node.
  // Compute machine neighbors arithmetically rather than using the probe's
  // bit-neighbor helper. No registry changes or mock validation.
  const {validateValue,parseNumber,UnitError}=await import('../../js/engineering/units/quantities.js');
  const {toSI}=await import('../../js/engineering/units/registry.js');
  const n=2**-1022,d=Number.MIN_VALUE;
  const inputs=new Map([
    ["negative-min",-d],["zero",0],["positive-min",d],["below-one",1-2**-53],["one",1],["above-one",1+2**-52],
    ["nan",NaN],["null",null],["string","0.5"],["negative-zero",-0],
    ["largest-subnormal",n-d],["half-normal",n/2],["min-normal",n],["next-normal",n+d],["negative-normal",-n],
    ["positive-infinity",Infinity],["negative-infinity",-Infinity],["boolean",true]
  ]);
  let registryChecks=0,conversionChecks=0,lexicalChecks=0;
  function accepts(fn){try{fn();return true}catch(e){if(!(e instanceof UnitError))throw e;return false}}
  for(const [mode,label,status] of result.qualityInputStatuses){
    if(!inputs.has(label))throw Error("unknown quality parity label "+label);
    const x=inputs.get(label),want=status!=="domain";
    if(accepts(()=>validateValue("massFraction",x))!==want)throw Error("quality register parity "+mode+" "+label);
    registryChecks++;
    if(accepts(()=>toSI(x,"w"))!==want)throw Error("quality conversion parity "+mode+" "+label);
    conversionChecks++;
  }
  for(const [raw,decimal,unit,want] of [
    ["5e-324",".","w",false],["2.225073858507201e-308",".","w",false],
    ["2,2250738585072014e-308",",","w",true],["0",".","w",true],
    ["1e-400",".","w",false],["1e-307",".","pctw",false],
    ["1e-303",".","ppmw",false],["1e-304",".","pctw",true]
  ]){
    if(accepts(()=>toSI(parseNumber(raw,decimal),unit))!==want)throw Error("quality lexical/unit parity "+raw+" "+unit);
    lexicalChecks++;
  }
  if(registryChecks!==36||conversionChecks!==36||lexicalChecks!==8)throw Error("quality parity coverage");
  console.log(JSON.stringify({qualityRegistryChecks:registryChecks,qualityConversionChecks:conversionChecks,qualityLexicalChecks:lexicalChecks},null,2));
}

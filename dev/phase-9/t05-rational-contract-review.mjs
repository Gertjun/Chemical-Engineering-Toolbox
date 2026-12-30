// Development-only T05 exact-rational numerical contract; no source material data.
import {readFileSync} from 'node:fs';
function mixtureReview(fixtures){
 const LIMIT=1n<<8192n;
 const abs=n=>n<0n?-n:n;
 const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n};
 const rat=(a,b=1n)=>{if(!b)throw Error("zero divisor");if(abs(a)>=LIMIT||abs(b)>=LIMIT)throw Error("rational budget");if(b<0n){a=-a;b=-b}const g=gcd(a,b);return[a/g,b/g]};
 const dec=s=>{if(typeof s!=="string"||s.length>80)throw Error("token");const m=/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(s);if(!m)throw Error("token");const e=Number(m[4]||0)-(m[3]||"").length;if(!Number.isSafeInteger(e)||Math.abs(e)>400)throw Error("token");const a=BigInt(m[2]+(m[3]||""))*(m[1]?-1n:1n);return e>=0?rat(a*10n**BigInt(e)):rat(a,10n**BigInt(-e))};
 const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a,b)=>add(a,[-b[0],b[1]]),mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]),sum=a=>a.reduce(add,rat(0n));
 const cmp=(a,b)=>{let x=a[0]*b[1]-b[0]*a[1];return x<0n?-1:x>0n?1:0};
 const zero=rat(0n),one=rat(1n),R=dec(fixtures.R),tol=dec("1e-12");
 const magnitude=a=>[abs(a[0]),a[1]];
 const bits=x=>{let b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);return b.getBigUint64(0)};
 const fromBits=x=>{let b=new DataView(new ArrayBuffer(8));b.setBigUint64(0,x);return b.getFloat64(0)};
 function binary(x){if(!Number.isFinite(x))throw Error("nonfinite");const b=bits(x),e=Number((b>>52n)&2047n),m=(b&((1n<<52n)-1n))+(e?1n<<52n:0n),n=b>>63n?-m:m,k=(e||1)-1023-52;return k>=0?rat(n<<BigInt(k)):rat(n,1n<<BigInt(-k))}
 function round(a){
   if(a[0]===0n)return 0;
   let n=abs(a[0]),d=a[1],e=n.toString(2).length-d.toString(2).length;
   if(e>=0?(n<d<<BigInt(e)):(n<<BigInt(-e))<d)e--;
   if(e< -1022||e>1023)throw Error("output-range");
   const k=52-e;if(k>=0)n<<=BigInt(k);else d<<=BigInt(-k);
   let q=n/d,rem=n%d;
   if(2n*rem>d||(2n*rem===d&&q%2n))q++;
   if(q===1n<<53n){q>>=1n;e++}
   if(e>1023||q<1n<<52n||q>=1n<<53n)throw Error("output-range");
   const value=fromBits((a[0]<0n?1n<<63n:0n)|(BigInt(e+1023)<<52n)|(q-(1n<<52n)));
   // Verify nearest normal, independently via exact midpoint inequalities.
   const b=bits(value),prev=fromBits(b+(value>0?-1n:1n)),next=fromBits(b+(value>0?1n:-1n));
   if(!Number.isFinite(prev)||!Number.isFinite(next))throw Error("output-range");
   const center=binary(value),lo=div(add(binary(prev),center),rat(2n)),hi=div(add(binary(next),center),rat(2n));
   const lc=cmp(a,lo),hc=cmp(a,hi);
   if(lc<0||hc>0||((b&1n)!==0n&&(lc===0||hc===0)))throw Error("rounding proof");
   if(cmp(magnitude(sub(center,a)),mul(tol,magnitude(a)))>0)throw Error("V9-06");
   return value;
 }
 function inputDecimal(s){
   const q=dec(s);
   try{round(q)}catch(e){if(e.message==="output-range")throw Error("input-range");throw e}
   return q;
 }
 // Only numeric contract on canonical SI decimal strings. The actual
 // provenance, phase, unit conversion and snapshot guards remain separate.
 function calculate(input){
   const {basis,variant,percent=false}=input;
   if(!["mass","mole"].includes(basis)||!["gas","liquid"].includes(variant))throw Error("variant");
   if(!Array.isArray(input.fractions)||input.fractions.length<2||input.fractions.length>10)throw Error("fractions");
   const f=input.fractions.map(inputDecimal).map(x=>percent?div(x,rat(100n)):x),n=f.length;
   if(n<2||n>10||f.some(x=>cmp(x,zero)<0||cmp(x,one)>0))throw Error("fractions");
   const closure=magnitude(sub(sum(f),one));
   if(cmp(closure,tol)>0)throw Error("closure");
   if(cmp(closure,zero)!==0)throw Error("explicit-correction");
   const vector=(name,positive)=>{const a=input[name];if(!Array.isArray(a)||a.length!==n)throw Error("input");const v=a.map(inputDecimal);if(positive&&v.some(x=>cmp(x,zero)<=0))throw Error("positive");return v};
   const M=vector("molarMassKgMol",true),p=inputDecimal(input.pPa),T=inputDecimal(input.TK);
   if(cmp(p,zero)<=0||cmp(T,zero)<=0)throw Error("state");
   const mm=basis==="mole"?sum(f.map((x,i)=>mul(x,M[i]))):div(one,sum(f.map((x,i)=>div(x,M[i]))));
   const w=basis==="mass"?f:f.map((x,i)=>div(mul(x,M[i]),mm)),y=basis==="mole"?f:f.map((x,i)=>div(mul(x,mm),M[i]));
   const out={molarMassKgMol:mm,massFractions:w,moleFractions:y};
   if(variant==="gas"){
     out.densityKgM3Exact=div(mul(p,mm),mul(R,T));
     out.cpJkgK=sum(vector("cpJkgK",true).map((x,i)=>mul(w[i],x)));
     out.hJkg=sum(vector("hJkg",false).map((x,i)=>mul(w[i],x)));
   }else out.densityKgM3Exact=div(one,sum(vector("densityKgM3",true).map((x,i)=>div(w[i],x))));
   if(cmp(sum(w),one)||cmp(sum(y),one))throw Error("derived closure");
   const rounded=Object.fromEntries(Object.entries(out).map(([k,v])=>[k,k.endsWith("Fractions")?v.map(round):round(v)]));
   return {out,rounded};
 }
 const ref=s=>s.includes("/")?rat(...s.split("/").map(BigInt)):dec(s);
 let frozenCount=0,generatedCount=0,scalarCount=0;
 function equal(a,b){if(cmp(a,b))throw Error("reference mismatch");scalarCount++}
 for(const c of fixtures.cases){const {out}=calculate({...c,variant:c.densityKgM3?"liquid":"gas"});
   for(const [k,v] of Object.entries(c.reference)){if(!(k in out))continue;if(Array.isArray(v))v.forEach((s,i)=>equal(out[k][i],ref(s)));else equal(out[k],ref(v))}
   frozenCount++;
 }
 // Independent extensive balance using integer inventories: exact amount
 // or mass totals, not the weighted formulas under review.
 let seed=20261206;const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let trial=0;trial<1000;trial++){
   const n=2+next(9),basis=trial%2?"mass":"mole",variant=trial%3?"gas":"liquid",parts=Array(n).fill(0);
   let rem=10000;for(let i=0;i<n-1;i++){parts[i]=next(rem+1);rem-=parts[i]}parts[n-1]=rem;
   const M=parts.map(()=>String(1+next(200))+"e-3"),rho=parts.map(()=>String(100+next(1900))),cp=parts.map(()=>String(100+next(5000))),enthalpy=parts.map(()=>String(next(2000001)-1000000));
   const input={basis,variant,fractions:parts.map(x=>String(x)+"e-4"),molarMassKgMol:M,densityKgM3:rho,cpJkgK:cp,hJkg:enthalpy,pPa:String(1+next(10000000)),TK:String(200+next(1000))};
   const {out}=calculate(input),Mref=M.map(dec),inventory=parts.map(x=>rat(BigInt(x)));
   const mass=basis==="mole"?inventory.map((x,i)=>mul(x,Mref[i])):inventory;
   const amount=basis==="mole"?inventory:inventory.map((x,i)=>div(x,Mref[i]));
   const massTotal=sum(mass),amountTotal=sum(amount);
   equal(out.molarMassKgMol,div(massTotal,amountTotal));
   for(let i=0;i<n;i++){equal(out.massFractions[i],div(mass[i],massTotal));equal(out.moleFractions[i],div(amount[i],amountTotal))}
   const volume=variant==="gas"?div(mul(mul(amountTotal,R),dec(input.TK)),dec(input.pPa)):sum(mass.map((x,i)=>div(x,dec(rho[i]))));
   equal(out.densityKgM3Exact,div(massTotal,volume));
   if(variant==="gas"){equal(out.cpJkgK,div(sum(mass.map((x,i)=>mul(x,dec(cp[i])))),massTotal));equal(out.hJkg,div(sum(mass.map((x,i)=>mul(x,dec(enthalpy[i])))),massTotal))}
   const reverse={...input};for(const k of ["fractions","molarMassKgMol","densityKgM3","cpJkgK","hJkg"])reverse[k]=input[k].slice().reverse();
   const rev=calculate(reverse).out;
   for(const k of Object.keys(out)){if(k.endsWith("Fractions"))out[k].forEach((v,i)=>equal(v,rev[k][n-1-i]));else equal(out[k],rev[k])}
   generatedCount++;
 }
 const regular={basis:"mass",variant:"gas",fractions:["0.1","0.2","0.7"],molarMassKgMol:["0.02","0.03","0.04"],pPa:"100000",TK:"300",cpJkgK:["1000","1000","1000"],hJkg:["3000000","2000000","-1000000"]};
 if(calculate(regular).rounded.hJkg!==0)throw Error("exact cancellation");
 if(calculate({...regular,percent:true,fractions:["10","20","70"]}).rounded.hJkg!==0)throw Error("percent");
 const cancellation=calculate({...regular,hJkg:["3000000","2000000","-999999.99999999999999"]}).out.hJkg;
 equal(cancellation,dec("7e-15"));
 let negative=0;
 for(const [input,msg] of [[{...regular,fractions:["0.1","0.2","0.7000000000005"]},"explicit-correction"],[{...regular,fractions:["0.1","0.2","0.700000000002"]},"closure"],[{...regular,fractions:["-0.1","0.4","0.7"]},"fractions"],[{...regular,molarMassKgMol:["0","0.03","0.04"]},"positive"],[{...regular,TK:"0"},"state"],[{...regular,pPa:"Infinity"},"token"],[{...regular,variant:"other"},"variant"],[{...regular,cpJkgK:["1","2"]},"input"],[{...regular,hJkg:["1e309","1e309","1e309"]},"input-range"],[{...regular,hJkg:["1e-320","1e-320","1e-320"]},"input-range"],[{...regular,pPa:"1e308",molarMassKgMol:["1e308","1e308","1e308"],TK:"1"},"output-range"],[{...regular,fractions:["0.5","0.5","0"],hJkg:["1.00000000000000000001e-300","-1e-300","0"]},"output-range"],[{...regular,fractions:Array(11).fill("0.1")},"fractions"]]){
   try{calculate(input);throw Error("missing diagnosis")}catch(e){if(e.message!==msg)throw e;negative++}
 }
 return{frozenCount,generatedCount,permutationCount:generatedCount,scalarCount,negative,exactCancellation:0,nearCancellation:round(cancellation)};
}
const fixtures=JSON.parse(readFileSync(new URL('../../docs/phase-9/fixtures/t05-preflight.json',import.meta.url),'utf8'));
console.log(JSON.stringify(mixtureReview(fixtures),null,2));

// Development-only T04 interpolation preflight; synthetic data, no substance properties.
function t04Review(){
 const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a||1n};
 const rat=(a,b=1n)=>{if(!b)throw Error("zero divisor");if(b<0n){a=-a;b=-b}const g=gcd(a,b);return[a/g,b/g]};
 const dec=s=>{const m=/^(-?)(\d+)(?:\.(\d+))?(?:e(-?\d+))?$/i.exec(String(s));if(!m)throw Error("decimal");let a=BigInt(m[2]+(m[3]||""))*(m[1]?-1n:1n),e=+(m[4]||0)-(m[3]||"").length;if(Math.abs(e)>400)throw Error("probe exponent budget");return e>=0?rat(a*10n**BigInt(e)):rat(a,10n**BigInt(-e))};
 const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a,b)=>add(a,[-b[0],b[1]]),mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]),cmp=(a,b)=>{const d=a[0]*b[1]-b[0]*a[1];return d<0n?-1:d>0n?1:0};
 const abs=a=>[a[0]<0n?-a[0]:a[0],a[1]],zero=rat(0n),one=rat(1n);
 function exact(t,t0,t1,y0,y1){if(cmp(t0,t1)>=0||cmp(t,t0)<0||cmp(t,t1)>0)throw Error("domain");if(cmp(t,t0)===0)return y0;if(cmp(t,t1)===0)return y1;return div(add(mul(sub(t1,t),y0),mul(sub(t,t0),y1)),sub(t1,t0))}
 function binary(x){if(!Number.isFinite(x))throw Error("nonfinite");const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);const b=v.getBigUint64(0),e=Number((b>>52n)&2047n),m=(b&((1n<<52n)-1n))+(e?1n<<52n:0n),n=b>>63n?-m:m,k=(e||1)-1023-52;return k>=0?rat(n<<BigInt(k)):rat(n,1n<<BigInt(-k))}
 function convex(t,t0,t1,y0,y1){const w=(t-t0)/(t1-t0);return (1-w)*y0+w*y1}
 function exactError(value,ref){return abs(sub(binary(value),ref))}
 const relative=(value,ref)=>div(exactError(value,ref),abs(ref));
 const fail=(f)=>{let caught=false;try{f()}catch{caught=true}if(!caught)throw Error("expected rejection")};
 const must=(condition,msg)=>{if(!condition)throw Error(msg)};
 // Decimal order and represented order are separate invariants.
 const t0="300",t1="300.00000000000001",t2="300.000000000001";
 must(cmp(dec(t0),dec(t1))<0&&Number(t0)===Number(t1),"collapsed nodes");
 const near=exact(dec(t1),dec(t0),dec(t2),dec("100"),dec("200"));
 must(cmp(near,dec("101"))===0&&Number(t1)===Number(t0),"false exact node");
 const over=exact(dec("301"),dec("300"),dec("302"),dec("-1e308"),dec("1e308"));
 const naive=-1e308+0.5*(1e308-(-1e308));
 must(cmp(over,zero)===0&&!Number.isFinite(naive)&&convex(301,300,302,-1e308,1e308)===0,"overflow fixture");
 const cancel=exact(dec("301"),dec("300"),dec("302"),dec("-1000000000"),dec("1000000000.0000001"));
 must(cmp(cancel,dec("5e-8"))===0,"signed cancellation reference");
 const cv=convex(301,300,302,-1e9,Number("1000000000.0000001"));
 const relativeCancellation=relative(cv,cancel);
 must(cmp(relativeCancellation,dec("1e-12"))>0,"cancellation should fail relative tolerance");
 // Same exact value as stored at a node; no interpolation and no arithmetic.
 must(cmp(exact(dec("300"),dec("300"),dec("302"),dec("100"),dec("200")),dec("100"))===0,"lower node");
 must(cmp(exact(dec("302"),dec("300"),dec("302"),dec("100"),dec("200")),dec("200"))===0,"upper node");
 fail(()=>exact(dec("299.99999999999999"),dec("300"),dec("302"),dec("100"),dec("200")));
 fail(()=>exact(dec("302.00000000000001"),dec("300"),dec("302"),dec("100"),dec("200")));
 fail(()=>exact(dec("300"),dec("300"),dec("300"),dec("100"),dec("200")));
 fail(()=>exact(dec("300"),dec("302"),dec("300"),dec("100"),dec("200")));
 // An exact affine temperature conversion maps both nodes and query consistently.
 const toK=x=>add(dec(x),dec("273.15"));
 must(cmp(exact(toK("20.5"),toK("20"),toK("21"),dec("100"),dec("200")),dec("150"))===0,"Celsius conversion");
 let seed=20261206,passed=0,maxRatio=zero;
 const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let i=0;i<1000;i++){
   const l=250+next(500),span=1+next(100),j=1+next(999);
   const upper=l+span,t=add(rat(BigInt(l)),rat(BigInt(span*j),1000n));
   const a=1+next(100000),b=1+next(100000);
   const ref=exact(t,rat(BigInt(l)),rat(BigInt(upper)),rat(BigInt(a)),rat(BigInt(b)));
   const value=convex(l+span*j/1000,l,upper,a,b);
   const rel=relative(value,ref);
   must(cmp(rel,dec("1e-12"))<=0,"representative fixture tolerance");
   if(cmp(rel,maxRatio)>0)maxRatio=rel;
   passed++;
 }
 return{passed,maxRelativeError:Number(maxRatio[0])/Number(maxRatio[1]),collapsedNodes:true,falseExactNodeReference:101,naiveOverflow:String(naive),convexMidpoint:0,signedCancellationReference:5e-8,signedCancellationBinary64:cv,signedCancellationRelativeError:Number(relativeCancellation[0])/Number(relativeCancellation[1]),exactNodes:2,negativeOrderRange:4,affineUnitFixture:true};
}
console.log(JSON.stringify(t04Review(),null,2));

// Development-only synthetic PR EOS root comparison; no substance data.
// Independent rational pressure equation versus binary64 cubic.
function prReview(){
 const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n};
 const rat=(a,b=1n)=>{if(b<0n){a=-a;b=-b}const g=gcd(a,b);return[a/g,b/g]};
 const dec=s=>{const m=/^(-?)(\d+)(?:\.(\d+))?(?:e(-?\d+))?$/.exec(String(s));if(!m)throw Error("decimal");let a=BigInt(m[2]+(m[3]||""))*(m[1]?-1n:1n),e=+(m[4]||0)-(m[3]||"").length;return e>=0?rat(a*10n**BigInt(e)):rat(a,10n**BigInt(-e))};
 const plus=(x,y)=>rat(x[0]*y[1]+y[0]*x[1],x[1]*y[1]),neg=x=>[-x[0],x[1]],sub=(x,y)=>plus(x,neg(y)),mul=(x,y)=>rat(x[0]*y[0],x[1]*y[1]),div=(x,y)=>rat(x[0]*y[1],x[1]*y[0]),sq=x=>mul(x,x),num=x=>Number(x[0])/Number(x[1]);
 const one=dec(1),ca=dec("0.45724"),cb=dec("0.07780"),S=10n**40n;
 function inputs(rootTr,pr,omega){const w=dec(omega),rt=dec(rootTr),tr=sq(rt),p=dec(pr),k=plus(dec("0.37464"),sub(mul(dec("1.54226"),w),mul(dec("0.26992"),sq(w)))),g=plus(one,mul(k,sub(one,rt)));
   if(num(tr)<1.1||num(p)<=0||num(p)>2||num(k)<0||num(g)<=0||num(g)>1)return null;
   const B=div(mul(cb,p),tr),A=div(mul(mul(ca,sq(g)),p),sq(tr));return{A,B,q:div(A,B),tr,k,g}
 }
 function reference(A,B){
   // Independent EOS pressure sign in volume coordinates, exact rational numerator.
   const [an,ad]=A,[bn,bd]=B,D=S*bd,b=bn*S;
   const sign=z=>{const v=z*bd,gap=v-b,d=v*v+2n*v*b-b*b;if(gap<=0n||d<=0n)throw Error("invalid physical volume");return D*d*ad-an*D*D*gap-gap*d*ad};
   let l=bn*S/bd+1n,u=S+bn*S/bd+1n;
   if(sign(l)<=0n||sign(u)>=0n)throw Error("reference bracket");
   for(let i=0;i<140&&u-l>1n;i++){const m=(l+u)/2n;if(sign(m)>0n)l=m;else u=m}
   if(u-l>1n)throw Error("reference budget");return num([(l+u)/2n,S])
 }
 function prototype(A,B){
   // Binary64 cubic, not the independent reference route.
   const a=num(A),b=num(B),c2=b-1,c1=a-2*b-3*b*b,c0=b*b*b+b*b-a*b;
   const f=z=>((z+c2)*z+c1)*z+c0;
   let l=b,u=1+b;
   for(let i=0;i<100;i++){const z=l+(u-l)/2,scale=Math.max(1,Math.abs(z**3)+Math.abs(c2*z*z)+Math.abs(c1*z)+Math.abs(c0));if(u-l<=1e-14*Math.max(1,Math.abs(z))&&Math.abs(f(z))/scale<=1e-12)return {z,residual:Math.abs(f(z))/scale,steps:i+1};if(z===l||z===u)throw Error("stagnation");if(f(z)<0)l=z;else u=z}
   throw Error("prototype budget")
 }
 let total=0,maxError=0,maxResidual=0,maxSteps=0,minZ=Infinity,maxZ=-Infinity,maxQ=0,excluded=0;
 for(const t of ["1.05","1.1","1.2","1.5","2","3"])for(const p of ["1e-12","1e-6","0.01","0.1","1","2"])for(const w of ["-0.1","0","0.1","0.3","0.5","1"]){const q=inputs(t,p,w);if(!q){excluded++;continue}if(num(q.q)>5.4)throw Error("stability guard");const z=reference(q.A,q.B),out=prototype(q.A,q.B),err=Math.abs(out.z-z)/Math.abs(z);if(err>1e-8||!(out.z>num(q.B)))throw Error("root tolerance");total++;maxError=Math.max(maxError,err);maxResidual=Math.max(maxResidual,out.residual);maxSteps=Math.max(maxSteps,out.steps);minZ=Math.min(minZ,out.z);maxZ=Math.max(maxZ,out.z);maxQ=Math.max(maxQ,num(q.q))}
 // Exact algebraic identity for the conservative monotonicity bound q<=5.4.
 // For t=V/b-1>0, denominator square - 2q(t+2)t² >=
 // t^4-2.8t^3-1.6t²+16t+4. On 0<t<=4 this is
 // (t²-1.4t)²+t(16-3.56t)+4 >0; for t>=4 the first
 // three terms grouped as t²(t²-2.8t-1.6) are positive.
 const examples=["1.05","1.5","2"].map(t=>{const v=inputs(t,"2","0");return{sqrtTr:t,Tr:num(v.tr),Z:reference(v.A,v.B)}});
 return{total,excluded,maxError,maxResidual,maxSteps,minZ,maxZ,maxQ,examples};
}
console.log(JSON.stringify(prReview(),null,2));

// Additional bounded interval reference; retain R01 unchanged.
await import('./t02-pr-interval-review.mjs');

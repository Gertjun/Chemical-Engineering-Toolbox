// Development-only exact-integer enclosure of IAPWS SR6-08(2011), Eq.7.
// Attribution: International Association for the Properties of Water and Steam.
// No runtime data generation; source byte hash and independent review remain open.
function waterReview(){
 // IAPWS SR6-08(2011), Table 5, separately transcribed from visual PDF.
 // Eq.7; T in 0.01 K integers; all arithmetic below is exact integer enclosure.
 const S=10n**40n, SCALE=10n**18n, Q=S/SCALE;
 const terms=[[28068n,100n,19],[51145n,100n,77],[61131n,1000n,196],[45903n,100000n,400]];
 const floor=(a,b)=>a/b, ceil=(a,b)=>(a+b-1n)/b;
 const mul=(a,b)=>[floor(a[0]*b[0],S),ceil(a[1]*b[1],S)];
 function power(a,n){let out=[S,S];while(n>0){if(n%2)out=mul(out,a);n=Math.floor(n/2);if(n)a=mul(a,a)}return out}
 function root(t){
   // r=(300K/T)^(1/10). Certify r in [lo,hi]/S by exact inequalities.
   const rhs=30000n*S**10n;let lo=0n,hi=2n*S,k=0;
   if(hi**10n*t<=rhs)throw Error("root domain");
   while(hi-lo>1n&&k++<150){const m=(lo+hi)/2n;if(m**10n*t<=rhs)lo=m;else hi=m}
   if(hi-lo!==1n||lo**10n*t>rhs||hi**10n*t<=rhs)throw Error("root bound");
   return [lo,hi];
 }
 function mu(t){let l=0n,u=0n;const x=root(t);for(const [a,d,n] of terms){const p=power(x,n);l+=floor(a*p[0],d*1000000n);u+=ceil(a*p[1],d*1000000n)}return[l,u]}
 const references=[[26000n,305836075n,100000n],[29815n,889996774n,1000000n],[37500n,276207245n,1000000n]];
 for(const [t,num,den] of references){const m=mu(t);const low=(2n*num-1n)*S,high=(2n*num+1n)*S,d=2n*den*1000000n;if(m[0]*d<low||m[1]*d>high)throw Error("source verification")}
 function rounding(m){
   // Candidate 18 decimal places, strict containment in its rounding cell.
   const c=(2n*m[0]+Q)/(2n*Q);
   if(2n*m[0]<=(2n*c-1n)*Q||2n*m[1]>=(2n*c+1n)*Q)throw Error("unresolved node rounding");
   return c;
 }
 let count=0,last=null,maxWidth=0n,maxRel=0, minNode=null, maxNode=null,midpoints=0,maxMidpointError=0;
 const nodes=[];
 for(let t=27815n;t<=36815n;t+=50n){
   const m=mu(t),q=rounding(m);if(last!==null&&q>=last)throw Error("node monotonicity");
   last=q;nodes.push({t,m,q});count++;maxWidth=maxWidth>m[1]-m[0]?maxWidth:m[1]-m[0];
   const err=[q*Q-m[0],m[1]-q*Q].map(x=>x<0n?-x:x).reduce((a,b)=>a>b?a:b);
   const ratio=Number(err)/Number(m[0]);maxRel=Math.max(maxRel,ratio);
   if(err*10n**12n>m[0])throw Error("node relative quantization error");
   minNode=q;maxNode??=q;
 }
 for(let i=0;i<nodes.length-1;i++){
   const a=nodes[i],b=nodes[i+1],m=mu((a.t+b.t)/2n);
   // Upper bound of error of exact linear interpolation of candidate rounded nodes at midpoint.
   const deltaLow=(a.q+b.q)*Q-2n*m[1],deltaHigh=(a.q+b.q)*Q-2n*m[0];
   if(deltaLow<=0n)throw Error("midpoint convexity");
   maxMidpointError=Math.max(maxMidpointError,Number(deltaHigh)/Number(2n*m[0]));midpoints++;
 }
 return {sourceVerification:references.length,nodes:count,midpoints,maxWidthPaS:Number(maxWidth)/Number(S),maxNodeQuantizationRelative:maxRel,minNodePaS:Number(minNode)/Number(SCALE),maxNodePaS:Number(maxNode)/Number(SCALE),maxMidpointRelativeUpper:maxMidpointError};
}
console.log(JSON.stringify(waterReview(),null,2));

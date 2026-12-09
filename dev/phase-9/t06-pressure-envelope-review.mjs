// Development-only T06 exact pressure/phase and component interval oracle; synthetic, not a production solver.
function pressureReview(){
 const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n};
 const q=(n,d=1n)=>{n=BigInt(n);d=BigInt(d);if(!d)throw Error('zero divisor');if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]};
 const add=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a,b)=>add(a,[-b[0],b[1]]),mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>q(a[0]*b[1],a[1]*b[0]),sum=a=>a.reduce(add,q(0));
 const cmp=(a,b)=>{const d=a[0]*b[1]-b[0]*a[1];return d<0n?-1:d>0n?1:0};
 const min=a=>a.reduce((x,y)=>cmp(x,y)<0?x:y),max=a=>a.reduce((x,y)=>cmp(x,y)>0?x:y),magnitude=a=>[abs(a[0]),a[1]];
 const need=(x,msg)=>{if(!x)throw Error(msg)};
 const zero=q(0),one=q(1),tol=q(1,10000000000n);
 const bracket=(a,l,u)=>cmp(l,a)<=0&&cmp(a,u)<=0;
 const point=a=>[a,a];
 function pressures(z,ps){
  need(z.length>=2&&z.length<=10&&ps.length===z.length&&cmp(sum(z),one)===0&&z.every(x=>cmp(x,zero)>=0),'composition');
  need(ps.every(([l,h])=>cmp(l,zero)>0&&cmp(l,h)<=0),'pressure');
  const bound=i=>[sum(z.map((v,j)=>mul(v,ps[j][i]))),div(one,sum(z.map((v,j)=>div(v,ps[j][i]))))];
  const [bl,dl]=bound(0),[bh,dh]=bound(1);
  need(cmp(dl,bl)<=0&&cmp(dh,bh)<=0,'AM-HM');
  return {bubble:[bl,bh],dew:[dl,dh]};
 }
 const rr=(b,z,k)=>sum(z.map((v,j)=>div(mul(v,sub(k[j],one)),add(sub(one,b),mul(b,k[j])))));
 function analyse(z,ps,p){
  need(cmp(p[0],zero)>0&&cmp(p[0],p[1])<=0,'pressure');
  const {bubble,dew}=pressures(z,ps);
  const low=ps.map(x=>div(x[0],p[1])),high=ps.map(x=>div(x[1],p[0]));
  const f0=[rr(zero,z,low),rr(zero,z,high)],f1=[rr(one,z,low),rr(one,z,high)];
  // Exact equivalence; pressure bounds preserve the common pressure endpoint.
  for(let i=0;i<2;i++){
   const pr=p[1-i];
   need(cmp(f0[i],sub(div(bubble[i],pr),one))===0,'F0 identity');
   need(cmp(f1[i],sub(one,div(pr,dew[i])))===0,'F1 identity');
  }
  if(cmp(f0[1],zero)<0)return {status:'liquid'};
  if(cmp(f1[0],zero)>0)return {status:'vapor'};
  const exactZero=a=>a.every(x=>cmp(x,zero)===0);
  if(exactZero(f0)&&exactZero(f1))return {status:'degenerate'};
  if(exactZero(f0)&&cmp(f1[1],zero)<0)return {status:'bubble'};
  if(exactZero(f1)&&cmp(f0[0],zero)>0)return {status:'dew'};
  if(!(cmp(f0[0],zero)>0&&cmp(f1[1],zero)<0))return {status:'phase-uncertain'};
  function root(k){
   let a=zero,b=one;
   for(let i=0;i<60;i++){
    const m=div(add(a,b),q(2)),c=cmp(rr(m,z,k),zero);
    if(!c)return[m,m];if(c>0)a=m;else b=m;
   }
   return[a,b];
  }
  const bl=root(low)[0],bh=root(high)[1],mid=div(add(bl,bh),q(2));
  need(cmp(bl,bh)<=0,'root order');
  if(cmp(sub(bh,bl),tol)>0)return {status:'beta-uncertain',beta:[bl,bh]};
  if(cmp(max([magnitude(rr(mid,z,low)),magnitude(rr(mid,z,high))]),tol)>0)return {status:'residual-uncertain',beta:[bl,bh]};
  // Rectangular beta/K enclosure: x denominator bilinear; y is monotone
  // in K for fixed beta and in beta for fixed K, so extrema at corners.
  const x=[],y=[];
  for(let i=0;i<z.length;i++){
   const xs=[],ys=[];
   for(const beta of [bl,bh])for(const k of [low[i],high[i]]){
    const den=add(sub(one,beta),mul(beta,k));
    const xi=div(z[i],den),yi=mul(k,xi);
    xs.push(xi);ys.push(yi);
   }
   x.push([min(xs),max(xs)]);y.push([min(ys),max(ys)]);
  }
  return {status:'two-phase',beta:[bl,bh],x,y};
 }
 let generated=0,intervalCases=0,bounds=0,states=0;
 const check=(z,ps,p,s)=>{const r=analyse(z,ps,p);need(r.status===s,`expected ${s}, got ${r.status}`);states++;return r};
 const z=[q(1,2),q(1,2)],ps=[point(q(200000)),point(q(50000))];
 check(z,ps,point(q(130000)),'liquid');
 check(z,ps,point(q(70000)),'vapor');
 check(z,ps,point(q(125000)),'bubble');
 check(z,ps,point(q(80000)),'dew');
 check(z,[point(q(100000)),point(q(100000))],point(q(100000)),'degenerate');
 check([one,zero],[point(q(100000)),[q(1),q(9999999)]],point(q(100000)),'degenerate');
 check(z,ps,[q(124999),q(125001)],'phase-uncertain');
 check(z,ps,[q(79999),q(80001)],'phase-uncertain');
 const near=[point(q(1000001,10)),point(q(999999,10))];
 check(z,near,[q(100000),q(10000000000001n,100000000n)],'phase-uncertain');
 const tiny=q(1,1000000000000000n);
 const nz=[q(8000001,16000000),q(7999999,16000000)],np=[q(1000001),q(999999)];
 // Known weakly conditioned root; widened saturation pressure bounds.
 check(nz,np.map(v=>[sub(v,q(1,10000000)),add(v,q(1,10000000))]),point(q(1000000)),'beta-uncertain');
 let seed=20261208;
 const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let trial=0;trial<100;trial++){
  const n=2+next(9),parts=Array.from({length:n},()=>1+next(50)),total=parts.reduce((a,b)=>a+b,0);
  const x=parts.map(v=>q(v,total)),pstar=parts.map((_,i)=>q(10000+20000*i+next(1000)));
  const p=sum(x.map((v,i)=>mul(v,pstar[i]))),y=x.map((v,i)=>div(mul(v,pstar[i]),p)),b=q(1+trial%4,5);
  need(cmp(sum(x),one)===0&&cmp(sum(y),one)===0,'fixture phases');
  const feed=x.map((v,i)=>add(mul(sub(one,b),v),mul(b,y[i])));
  const exact=analyse(feed,pstar.map(point),point(p));
  need(exact.status==='two-phase'&&bracket(b,...exact.beta),'exact root');
  const widened=analyse(feed,pstar.map(v=>[sub(v,tiny),add(v,tiny)]),[sub(p,tiny),add(p,tiny)]);
  need(widened.status==='two-phase'&&bracket(b,...widened.beta),'uncertain root');
  for(let i=0;i<n;i++)for(const r of [exact,widened]){
   need(bracket(x[i],...r.x[i])&&bracket(y[i],...r.y[i]),'component enclosure');bounds+=2;
  }
  // Common pressure and saturation interval corners are exact synthetic
  // possibilities, independently enclosed by the calculated rectangles.
  for(const pCorner of [sub(p,tiny),add(p,tiny)]){
   const psCorner=pstar.map((v,i)=>i%2?sub(v,tiny):add(v,tiny));
   const corner=analyse(feed,psCorner.map(point),point(pCorner));
   need(corner.status==='two-phase'&&cmp(widened.beta[0],corner.beta[0])<=0&&cmp(corner.beta[1],widened.beta[1])<=0,'corner beta enclosure');
   // The independent 60-step corner brackets need not be strictly narrower
   // in all cases; overlapping outer endpoint intervals retain coverage.
   for(let i=0;i<n;i++){
    need(cmp(widened.x[i][0],corner.x[i][1])<=0&&cmp(corner.x[i][0],widened.x[i][1])<=0,'corner x overlap');
    need(cmp(widened.y[i][0],corner.y[i][1])<=0&&cmp(corner.y[i][0],widened.y[i][1])<=0,'corner y overlap');
   }
   intervalCases++;
  }
  generated++;
 }
 return {states,generated,intervalCases,componentEnclosureChecks:bounds,referenceIterations:60};
}
console.log(JSON.stringify(pressureReview(),null,2));

// Additional dev-only reference; retain all R02 checks above.
await import('./t06-rounded-output-review.mjs');

// Additional isolated T06 Antoine reference with actual T03 comparison; retain R02/R03.
await import('./t06-antoine-envelope-review.mjs');

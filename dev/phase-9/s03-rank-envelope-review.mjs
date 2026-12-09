// Development-only S03 exact two-column rank and interval reference; no solver or production domain claim.
function rankReview(){
 const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n};
 const q=(n,d=1n)=>{n=BigInt(n);d=BigInt(d);if(!d)throw Error('zero');if(d<0n){n=-n;d=-d}let g=gcd(n,d);return[n/g,d/g]};
 const add=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a,b)=>add(a,[-b[0],b[1]]),mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]),sq=a=>mul(a,a);
 const cmp=(a,b)=>{const x=a[0]*b[1]-b[0]*a[1];return x<0n?-1:x>0n?1:0};
 const min=a=>a.reduce((x,y)=>cmp(x,y)<0?x:y),max=a=>a.reduce((x,y)=>cmp(x,y)>0?x:y);
 const zero=q(0),one=q(1),tol=q(1,100000000),t2=sq(tol),factor=sq(add(one,t2));
 const point=x=>[x,x],sum=a=>a.reduce(add,zero);
 const need=(x,msg)=>{if(!x)throw Error(msg)};
 function dyad(x){
  if(!Number.isFinite(x))throw Error('nonfinite');
  const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);
  const u=v.getBigUint64(0),e=Number((u>>52n)&2047n),m=(u&((1n<<52n)-1n))+(e?1n<<52n:0n),n=(u>>63n)?-m:m,k=(e||1)-1023-52;
  return k>=0?q(n<<BigInt(k)):q(n,1n<<BigInt(-k));
 }
 const pointRows=rows=>rows.map(row=>row.map(point));
 const fromNumbers=rows=>rows.map(row=>row.map(dyad));
 const iadd=(a,b)=>[add(a[0],b[0]),add(a[1],b[1])];
 function imul(a,b){const x=a.flatMap(v=>b.map(w=>mul(v,w)));return[min(x),max(x)]}
 function isq(a){const ends=a.map(sq);return[cmp(a[0],zero)<=0&&cmp(zero,a[1])<=0?zero:min(ends),max(ends)]}
 function rank(rows){
  need(rows.length>=2&&rows.length<=2000&&rows.every(r=>r.length===2&&r.every(v=>v.length===2&&cmp(v[0],v[1])<=0)),'domain');
  let A=point(zero),B=point(zero),C=point(zero);
  for(const [u,v] of rows){A=iadd(A,isq(u));B=iadd(B,imul(u,v));C=iadd(C,isq(v))}
  const T=iadd(A,C),ac=imul(A,C),b2=isq(B),D=[max([zero,sub(ac[0],b2[1])]),sub(ac[1],b2[0])];
  need(cmp(D[0],D[1])<=0,'bad gram bound');
  if(cmp(T[1],zero)===0)return {status:'rank-loss',T,D};
  if(cmp(mul(D[0],factor),mul(t2,sq(T[1])))>0)return {status:'full-rank',T,D};
  if(cmp(mul(D[1],factor),mul(t2,sq(T[0])))<=0)return {status:'rank-loss',T,D};
  return {status:'rank-uncertain',T,D};
 }
 function independent(rows){
  // Cauchy-Binet: det(J^T J) equals sum of squared 2x2 row minors.
  let d=zero;
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++)d=add(d,sq(sub(mul(rows[i][0],rows[j][1]),mul(rows[j][0],rows[i][1]))));
  return {d,t:sum(rows.flatMap(r=>r.map(sq)))};
 }
 function checkExact(rows){
  const r=rank(pointRows(rows)),ref=independent(rows);
  need(cmp(r.D[0],ref.d)===0&&cmp(r.D[1],ref.d)===0&&cmp(r.T[0],ref.t)===0&&cmp(r.T[1],ref.t)===0,'exact Gram/minor mismatch');
  const wanted=cmp(ref.t,zero)>0&&cmp(mul(ref.d,factor),mul(t2,sq(ref.t)))>0?'full-rank':'rank-loss';
  need(r.status===wanted,'classification mismatch');return r;
 }
 const orth=d=>[[one,zero],[zero,d],[zero,zero]];
 const fixture=[
  [orth(q(1,1000000000)),'rank-loss'],
  [orth(tol),'rank-loss'],
  [orth(q(100000001,10000000000000000n)),'full-rank'],
  [orth(one),'full-rank'],
  [[[zero,zero],[zero,zero],[zero,zero]],'rank-loss'],
  [fromNumbers([[1,1],[1,1],[1,1]]),'rank-loss'],
  [fromNumbers([[1,1],[1,1+1e-7],[0,0]]),'full-rank'],
  [fromNumbers([[1,1],[1,1+1e-9],[0,0]]),'rank-loss'],
  [fromNumbers([[1e300,0],[0,1e292],[0,0]]),null],
  [fromNumbers([[1e-300,0],[0,1e-300],[0,0]]),'full-rank']
 ];
 for(const [rows,want] of fixture){const r=checkExact(rows);if(want)need(r.status===want,'analytic fixture')}
 const dLo=q(99999,10000000000000n),dHi=q(100001,10000000000000n);
 const uncertain=pointRows(orth(tol));uncertain[1][1]=[dLo,dHi];
 need(rank(uncertain).status==='rank-uncertain','threshold uncertainty');
 const safe=pointRows(orth(q(1,10000000)));safe[1][1]=[q(9,100000000),q(11,100000000)];
 need(rank(safe).status==='full-rank','safe interval');
 const bad=pointRows(orth(q(1,1000000000)));bad[1][1]=[zero,q(1,1000000000)];
 need(rank(bad).status==='rank-loss','bad interval');
 let seed=20261208;
 const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 let full=0,loss=0,unc=0,corners=0,naiveMismatch=0;
 for(let j=0;j<1000;j++){
  const n=3+next(8),a=Array.from({length:n},()=>next(21)-10),b=a.map(v=>j%4===0?v:next(21)-10);
  const scale=j%3===0?1e-8:1;
  const rows=fromNumbers(a.map((v,i)=>[v,b[i]*scale]));
  const r=checkExact(rows);if(r.status==='full-rank')full++;else loss++;
  // Perturbation bound on every entry independently, exact rational endpoints.
  const eps=q(1,100000000000n),box=rows.map(row=>row.map(v=>[sub(v,eps),add(v,eps)])),envelope=rank(box);
  if(envelope.status==='rank-uncertain')unc++;
  for(let k=0;k<4;k++){
   const corner=box.map(row=>row.map((v,i)=>v[k<2?k:((k-2)^i)])),ref=independent(corner);
   need(cmp(envelope.D[0],ref.d)<=0&&cmp(ref.d,envelope.D[1])<=0&&cmp(envelope.T[0],ref.t)<=0&&cmp(ref.t,envelope.T[1])<=0,'interval enclosure');
   const actual=checkExact(corner).status;
   if(envelope.status!=='rank-uncertain')need(actual===envelope.status,'unsafe decision');
   corners++;
  }
 }
 for(let j=1;j<=200;j++){
  const a=1,b=1+j*1e-9;
  const rows=[[1,a],[1,b],[0,0]],exact=checkExact(fromNumbers(rows)).status;
  const A=2,B=a+b,C=a*a+b*b,D=A*C-B*B,T=A+C;
  const naive=D*(1+1e-16)**2>1e-16*T*T?'full-rank':'rank-loss';
  if(naive!==exact)naiveMismatch++;
 }
 need(naiveMismatch>0,'missing cancellation counterexample');
 const stress=Array.from({length:2000},(_,i)=>[dyad(i%2?1:0),dyad(i%2?0:1)]);
 need(rank(pointRows(stress)).status==='full-rank','2000 row rank probe');
 return {analyticFixtures:fixture.length,intervalFixtures:3,generated:1000,full,loss,intervalUncertain:unc,cornerChecks:corners,naiveGramCases:200,naiveMismatch,stressRows:stress.length};
}
console.log(JSON.stringify(rankReview(),null,2));

// Additional dev-only reference; retain all R05 checks above.
await import('./s03-derivative-envelope-review.mjs');

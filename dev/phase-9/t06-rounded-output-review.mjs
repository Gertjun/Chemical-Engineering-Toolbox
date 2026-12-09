// T06-R03: exact checks of rounded synthetic two-phase outputs; no production method.
function review(){
  // Development-only exact acceptance reference for displayed binary64 flash outputs.
  const abs=a=>a<0n?-a:a,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n};
  function q(n,d=1n){n=BigInt(n);d=BigInt(d);if(!d)throw Error('division');if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]}
  const add=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a,b)=>add(a,[-b[0],b[1]]),mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>q(a[0]*b[1],a[1]*b[0]);
  const cmp=(a,b)=>{const v=a[0]*b[1]-b[0]*a[1];return v<0n?-1:v>0n?1:0};
  const Z=q(0),O=q(1),tol=q(1,10000000000n),sum=a=>a.reduce(add,Z),nearZero=a=>cmp([abs(a[0]),a[1]],tol)<=0;
  const need=(c,m)=>{if(!c)throw Error(m)};
  function dyad(x){need(Number.isFinite(x),'finite');const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);const u=v.getBigUint64(0),e=Number((u>>52n)&2047n),m=(u&((1n<<52n)-1n))+(e?1n<<52n:0n),n=u>>63n?-m:m,k=(e||1)-1023-52;return k>=0?q(n<<BigInt(k)):q(n,1n<<BigInt(-k))}
  // Test fixtures only. Verify each ordinary conversion by the exact nearest
  // binary64 rounding cell; do not assume division is correctly rounded.
  function nearestCell(r,x){
    if(x===0)return cmp(r,Z)>=0&&cmp(r,q(1n,1n<<1075n))<=0;
    need(Number.isFinite(x)&&x>0,'positive finite cell');
    const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);const u=v.getBigUint64(0);
    v.setBigUint64(0,u-1n);const lo=div(add(dyad(v.getFloat64(0)),dyad(x)),q(2));
    v.setBigUint64(0,u+1n);const hi=div(add(dyad(v.getFloat64(0)),dyad(x)),q(2));
    const a=cmp(r,lo),b=cmp(r,hi);return (a>0||a===0&&!(u&1n))&&(b<0||b===0&&!(u&1n));
  }
  let cellChecks=0;
  function candidate(r){
    let x=Number(r[0])/Number(r[1]);
    // A quotient of separately rounded integers is not a trusted oracle.
    // For fixture construction, search only the two adjacent doubles.
    if(!nearestCell(r,x)){
      need(x>0&&Number.isFinite(x),'conversion range');
      const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);const u=v.getBigUint64(0);
      for(const d of [-1n,1n]){v.setBigUint64(0,u+d);const a=v.getFloat64(0);if(nearestCell(r,a)){x=a;break}}
    }
    need(nearestCell(r,x),'fixture nearest cell');cellChecks++;return x;
  }
  function rr(b,z,k){return sum(z.map((v,i)=>div(mul(v,sub(k[i],O)),add(sub(O,b),mul(b,k[i])))))}
  function check(z,k,beta,liquid,vapor){
    if(![beta,...liquid,...vapor].every(v=>Number.isFinite(v)&&v>=0&&v<=1)||liquid.length!==z.length||vapor.length!==z.length)return 'invalid-output';
    if(!(beta>0&&beta<1))return 'phase-output-range';
    if(z.some((v,i)=>cmp(v,Z)>0&&(liquid[i]===0||vapor[i]===0)))return 'component-output-range';
    const b=dyad(beta),x=liquid.map(dyad),y=vapor.map(dyad);
    if(!nearZero(rr(b,z,k)))return 'residual';
    if(!nearZero(sub(sum(x),O))||!nearZero(sub(sum(y),O)))return 'phase-closure';
    for(let i=0;i<z.length;i++){
      if(!nearZero(sub(add(mul(sub(O,b),x[i]),mul(b,y[i])),z[i])))return 'component-closure';
    }
    // Equilibrium is separately reported, not assigned a new acceptance tolerance.
    const maxEquilibrium=y.map((v,i)=>sub(v,mul(k[i],x[i]))).map(v=>q(abs(v[0]),v[1])).reduce((a,b)=>cmp(a,b)>0?a:b,Z);
    return {status:'closure-and-residual-within-existing-limits',maxEquilibrium};
  }
  function fixture(parts,ps,b){
    const total=parts.reduce((a,v)=>a+v,0),x=parts.map(v=>q(v,total)),p=sum(x.map((v,i)=>mul(v,ps[i]))),k=ps.map(v=>div(v,p)),y=x.map((v,i)=>mul(v,k[i])),z=x.map((v,i)=>add(mul(sub(O,b),v),mul(b,y[i])));
    need(cmp(sum(x),O)===0&&cmp(sum(y),O)===0&&cmp(sum(z),O)===0&&cmp(rr(b,z,k),Z)===0,'analytic identity');return {z,k,x,y,b};
  }
  let seed=12092026;
  const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
  let checked=0,componentChecks=0,worst=Z;
  for(let j=0;j<300;j++){
    const n=2+rng(9),parts=Array.from({length:n},(_,i)=>i===0?1+rng(100):j%5===0&&i===n-1?0:1+rng(100));
    const ps=parts.map((_,i)=>q(1000+i*50000+rng(1000))),b=q(1+rng(999),1000);
    const f=fixture(parts,ps,b),out=check(f.z,f.k,candidate(b),f.x.map(candidate),f.y.map(candidate));
    need(out.status==='closure-and-residual-within-existing-limits','rounded fixture');
    if(cmp(out.maxEquilibrium,worst)>0)worst=out.maxEquilibrium;
    checked++;componentChecks+=n;
  }
  const f=fixture([1,1],[q(200000),q(50000)],q(1,2)),b=candidate(f.b),x=f.x.map(candidate),y=f.y.map(candidate);
  const badX=x.slice();badX[0]+=1e-7;
  need(check(f.z,f.k,b,badX,y)==='phase-closure','sum counterexample');
  const moved=x.slice();moved[0]+=1e-6;moved[1]-=1e-6;
  need(check(f.z,f.k,b,moved,y)==='component-closure','balanced wrong component');
  need(check(f.z,f.k,b+1e-4,x,y)==='residual','residual counterexample');
  need(check(f.z,f.k,b,[0,1],y)==='component-output-range','lost active component');
  need(check(f.z,f.k,b,[NaN,1],y)==='invalid-output','invalid number');
  const end=fixture([1,1],[q(200000),q(50000)],sub(O,q(1n,1n<<60n)));
  const roundedEnd=candidate(end.b);need(roundedEnd===1,'endpoint rounded to one');
  need(check(end.z,end.k,roundedEnd,end.x.map(candidate),end.y.map(candidate))==='phase-output-range','lost two-phase status');
  // A true positive component can round to zero even with good absolute closure.
  const tiny=q(1n,1n<<1076n);need(nearestCell(tiny,0),'underflow nearest cell');
  const zTiny=[tiny,sub(O,tiny)],kTiny=[O,O];
  need(check(zTiny,kTiny,0.5,[0,1],[0,1])==='component-output-range','underflow guard');
  // Input at the beta endpoint is deliberately not treated as an interior flash.
  need(check(f.z,f.k,0,x,y)==='phase-output-range','endpoint zero');
  return {analyticFixtures:checked,componentClosureChecks:componentChecks,nearestCellChecks:cellChecks,negativeCases:8,maxObservedEquilibriumResidual:Number(worst[0])/Number(worst[1])};
}
console.log(JSON.stringify(review(),null,2));

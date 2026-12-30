// S03-R07: exact two-dimensional conditional critical-cone reference; development only.
function review(){
  // Exact integer endpoint Hessians, common positive scale; isolated cone reference.
  const need=(c,m)=>{if(!c)throw Error(m)};
  const exact=x=>[BigInt(x),BigInt(x)],zero=exact(0),abs=x=>x<0n?-x:x;
  const min=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;
  const mul=(a,b)=>{const v=a.flatMap(x=>b.map(y=>x*y));return[v.reduce(min),v.reduce(max)]};
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]];
  const isZero=g=>g[0]===0n&&g[1]===0n;
  const evalQ=(h,d)=>add(add(mul(h[0],exact(d[0]*d[0])),mul(h[1],exact(2n*d[0]*d[1]))),mul(h[2],exact(d[1]*d[1])));
  function classify(h,g,loc){
    need(h.length===3&&g.length===2&&loc.length===2&&[...h,...g].every(v=>v.length===2&&v[0]<=v[1])&&loc.every(l=>['free','lower','upper'].includes(l)),'shape');
    // Conditional on exact stationarity, not a replacement for numerical KKT.
    if(loc.some((l,i)=>l==='free'?(g[i][0]>0n||g[i][1]<0n):l==='lower'?g[i][1]<0n:g[i][0]>0n))return{status:'stationarity-excluded'};
    const fixed=loc.map((l,i)=>l==='lower'?g[i][0]>0n:l==='upper'?g[i][1]<0n:false);
    const outer=loc.map((l,i)=>fixed[i]?[0n]:l==='lower'?[0n,1n]:l==='upper'?[0n,-1n]:[-1n,0n,1n]);
    const inner=outer.map((s,i)=>isZero(g[i])?s:[0n]);
    if(fixed.every(Boolean))return{status:'no-free-direction'};
    const axes=[0,1].filter(i=>outer[i].some(s=>s!==0n));
    let positive=axes.every(i=>h[2*i][0]>0n);
    if(axes.length===2){
      for(const s of outer[0].filter(x=>x))for(const t of outer[1].filter(x=>x)){
        const cross=s*t===1n?h[1]:neg(h[1]),a=h[0][0],b=cross[0],c=h[2][0];
        if(!(a>0n&&c>0n&&(b>=0n||a*c>b*b)))positive=false;
      }
    }
    if(positive)return{status:'positive-on-outer-cone'};
    function witness(d){
      need(d.some(x=>x!==0n)&&d.every((v,i)=>inner[i].includes(v<0n?-1n:v>0n?1n:0n)),'witness feasibility');
      return evalQ(h,d)[1]<0n?{status:'negative-on-proven-cone',witness:d.map(String)}:null;
    }
    for(const i of [0,1])for(const s of inner[i].filter(x=>x)){
      const d=[0n,0n];d[i]=s;const r=witness(d);if(r)return r;
    }
    for(const s of inner[0].filter(x=>x))for(const t of inner[1].filter(x=>x)){
      const cross=s*t===1n?h[1]:neg(h[1]),a=h[0][1],b=cross[1],c=h[2][1];
      if(b>=0n)continue;
      if(a>0n&&a*c<b*b){const r=witness([-b*s,a*t]);if(r)return r}
      if(a===0n){const r=witness([(abs(c)+abs(b)+1n)*s,t]);if(r)return r}
    }
    return {status:'uncertain'};
  }
  const pointH=(a,b,c)=>[exact(a),exact(b),exact(c)];
  const cases=[
    [pointH(1,2,1),[zero,zero],['lower','lower'],'positive-on-outer-cone'],
    [pointH(1,2,1),[zero,zero],['lower','upper'],'negative-on-proven-cone'],
    [pointH(1,2,1),[zero,zero],['free','lower'],'negative-on-proven-cone'],
    [pointH(1,-1,1),[zero,zero],['lower','lower'],'uncertain'],
    [pointH(1,1,1),[zero,zero],['free','free'],'uncertain'],
    [pointH(0,-1,2),[zero,zero],['lower','lower'],'negative-on-proven-cone'],
    [pointH(-2,10,1),[exact(1),zero],['lower','free'],'positive-on-outer-cone'],
    [pointH(-2,10,-1),[exact(1),exact(-1)],['lower','upper'],'no-free-direction'],
    [pointH(1,2,1),[[-1n,1n],zero],['lower','upper'],'uncertain'],
    [pointH(1,2,1),[[-1n,1n],zero],['lower','lower'],'positive-on-outer-cone'],
    [pointH(1,0,1),[exact(-1),zero],['lower','free'],'stationarity-excluded'],
    [pointH(1,0,1),[exact(1),zero],['free','free'],'stationarity-excluded'],
    [[[1n,2n],[-3n,3n],[1n,2n]],[zero,zero],['free','free'],'uncertain'],
    [[[2n,3n],[-1n,1n],[2n,3n]],[zero,zero],['free','free'],'positive-on-outer-cone'],
    [[[1n,2n],[-5n,-4n],[1n,2n]],[zero,zero],['lower','lower'],'negative-on-proven-cone']
  ];
  for(const [h,g,l,w] of cases)need(classify(h,g,l).status===w,'analytic '+w);
  // Independent reference: exact directional enumeration for small integer
  // matrices and all 25 location/multiplier patterns. For this bounded
  // fixture range, negative/zero witnesses occur in the [-8,8]^2 grid.
  const states=[['free',0],['lower',0],['upper',0],['lower',1],['upper',-1]];
  let exactCases=0,positive=0,negative=0,uncertain=0,none=0;
  const feasible=(x,state)=>state[1]!==0?x===0:state[0]==='lower'?x>=0:state[0]==='upper'?x<=0:true;
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=-3;c<=3;c++)for(const p of states)for(const q of states){
    let hasDirection=false,hasZero=false,hasNegative=false;
    for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++){
      if((!x&&!y)||!feasible(x,p)||!feasible(y,q))continue;
      hasDirection=true;
      const v=a*x*x+2*b*x*y+c*y*y;
      if(v<0)hasNegative=true;else if(v===0)hasZero=true;
    }
    const expected=!hasDirection?'no-free-direction':hasNegative?'negative-on-proven-cone':hasZero?'uncertain':'positive-on-outer-cone';
    const result=classify(pointH(a,b,c),[exact(p[1]),exact(q[1])],[p[0],q[0]]);
    need(result.status===expected,'exact enumeration disagreement '+[a,b,c,p,q,expected,result.status].join('|'));
    if(result.witness){const d=result.witness.map(BigInt);need(evalQ(pointH(a,b,c),d)[1]<0n,'negative witness')}
    exactCases++;if(expected==='positive-on-outer-cone')positive++;else if(expected==='negative-on-proven-cone')negative++;else if(expected==='uncertain')uncertain++;else none++;
  }
  let seed=20261209,intervalBoxes=0,cornerChecks=0,decisive=0;
  const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
  for(let j=0;j<1000;j++){
    const h=Array.from({length:3},()=>{const l=BigInt(rng(15)-7);return[l,l+BigInt(rng(5))]});
    const p=states[rng(5)],q=states[rng(5)],g=[exact(p[1]),exact(q[1])],l=[p[0],q[0]],r=classify(h,g,l);
    if(r.status!=='uncertain')decisive++;
    for(let k=0;k<8;k++){
      const corner=h.map((v,i)=>exact(v[(k>>i)&1]));
      if(r.status==='positive-on-outer-cone')need(classify(corner,g,l).status===r.status,'unsafe positive');
      if(r.witness)need(evalQ(corner,r.witness.map(BigInt))[1]<0n,'unsafe negative witness');
      cornerChecks++;
    }
    intervalBoxes++;
  }
  return {analyticCases:cases.length,exactCases,positive,negative,uncertain,noFreeDirection:none,intervalBoxes,cornerChecks,decisiveBoxes:decisive};
}
console.log(JSON.stringify(review(),null,2));

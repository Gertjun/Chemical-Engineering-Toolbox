// T08 domain certificate, development only. Attribution: International Association for the Properties of Water and Steam, IAPWS R7-97(2012).
import {readFileSync} from 'node:fs';
function review(source,fixtures){
 const need=(c,m)=>{if(!c)throw Error(m)};
 const C=Array.from({length:66},(_,n)=>{let r=[1n];for(let i=1;i<=n;i++)r.push(r[i-1]*BigInt(n-i+1)/BigInt(i));return r});
 const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a},lcm=(a,b)=>a/gcd(a,b)*b;
 const S=10n**60n,D=1000000n;
 const min=a=>a.reduce((x,y)=>x<y?x:y),max=a=>a.reduce((x,y)=>x>y?x:y),abs=x=>x<0n?-x:x;
 function floor(a,b){need(b>0n,'denominator');return a/b-(a<0n&&a%b!==0n?1n:0n)}
 const ceil=(a,b)=>-floor(-a,b);
 function decimal(s){const m=/^(-?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);need(m,'decimal');const k=60+Number(m[4]||0)-(m[3]||'').length;need(k>=0,'coefficient grid');return BigInt(m[1]+(m[2]||'0')+(m[3]||''))*10n**BigInt(k)}
 const raw=name=>source.match(new RegExp(name+" = '''([\\s\\S]*?)'''"))[1].trim().split('\n').map(l=>l.trim().split(/\s+/));
 const r1=raw('R1').map(([i,j,n])=>[+i,+j,decimal(n)]),r2=raw('R2R').map(([i,j,n])=>[+i,+j,decimal(n)]),r0=raw('R2O').map(([j,n])=>[+j,decimal(n)]);
 need(r1.length===34&&r2.length===43&&r0.length===9,'source counts');
 // R1 x=7.1-p/16.53MPa, y=1/(1386/T-1.222).
 // pv=y^17 gamma_pi; pc=-y^15 gamma_tautau.
 const pv=r1.filter(([i])=>i).map(([i,j,n])=>[i-1,17-j,-BigInt(i)*n]);
 const pc=r1.filter(([,j])=>j!==0&&j!==1).map(([i,j,n])=>[i,17-j,-BigInt(j*(j-1))*n]);
 // R2 x=pi, y=tau-.5. v2=pi gamma_pi, c2=-256 tau^7 gamma_tautau.
 const v2=[[0,0,S],...r2.map(([i,j,n])=>[i,j,BigInt(i)*n])];
 const c2=[];
 for(const [j,n] of r0){if(j===0||j===1)continue;const e=j+5;for(let k=0;k<=e;k++)c2.push([0,k,-BigInt(j*(j-1))*n*C[e][k]*(2n**BigInt(8-e+k))]);}
 for(const [i,j,n] of r2){if(j<2)continue;for(let k=0;k<=7;k++)c2.push([i,j-2+k,-BigInt(j*(j-1))*n*C[7][k]*2n**BigInt(k+1)]);}
 const dcp2=Array.from({length:6},(_,k)=>[0,k,S*C[5][k]*2n**BigInt(3+k)]);
 let cornerChecks=0,splitChecks=0;
 function bern(terms,box,degree){
  const [m,n]=degree||[Math.max(...terms.map(t=>t[0])),Math.max(...terms.map(t=>t[1]))];
  const [x0,x1,y0,y1,d]=box.map(BigInt),dx=x1-x0,dy=y1-y0;
  let a=Array.from({length:m+1},()=>Array(n+1).fill(0n));
  for(const [i,j,c] of terms){
   const z=c*d**BigInt(m+n-i-j);
   const p=Array.from({length:i+1},(_,k)=>C[i][k]*x0**BigInt(i-k)*dx**BigInt(k));
   const q=Array.from({length:j+1},(_,k)=>C[j][k]*y0**BigInt(j-k)*dy**BigInt(k));
   for(let k=0;k<=i;k++)for(let l=0;l<=j;l++)a[k][l]+=z*p[k]*q[l];
  }
  const lm=C[m].reduce(lcm,1n),ln=C[n].reduce(lcm,1n);
  const x=Array.from({length:m+1},(_,k)=>Array.from({length:m+1},(_,i)=>i<=k?C[k][i]*(lm/C[m][i]):0n));
  const y=Array.from({length:n+1},(_,k)=>Array.from({length:n+1},(_,i)=>i<=k?C[k][i]*(ln/C[n][i]):0n));
  const b=Array.from({length:m+1},(_,k)=>Array.from({length:n+1},(_,l)=>{let s=0n;for(let i=0;i<=k;i++)s+=x[k][i]*a[i][l];return s}));
  const result=b.map(row=>Array.from({length:n+1},(_,l)=>{let s=0n;for(let j=0;j<=l;j++)s+=y[l][j]*row[j];return s}));
  for(const [k,x] of [[0,x0],[m,x1]])for(const [l,y] of [[0,y0],[n,y1]]){
   const exact=terms.reduce((s,[i,j,c])=>s+c*x**BigInt(i)*y**BigInt(j)*d**BigInt(m+n-i-j),0n);
   need(result[k][l]===exact*lm*ln,'monomial corner');cornerChecks++;
  }
  return {a:result,scale:S*d**BigInt(m+n)*lm*ln,degree:[m,n]};
 }
 const tr=a=>a[0].map((_,i)=>a.map(r=>r[i]));
 function split(b,axis){
  let a=axis?b.a:tr(b.a),n=a[0].length-1;
  const left=[],right=[];
  for(const row of a){
   let z=row.slice(),l=[z[0]<<BigInt(n)],r=[z[n]<<BigInt(n)];
   for(let k=1;k<=n;k++){z=z.slice(0,-1).map((v,i)=>v+z[i+1]);l.push(z[0]<<BigInt(n-k));r.push(z[z.length-1]<<BigInt(n-k))}
   r.reverse();
   const middle=row.reduce((s,v,i)=>s+v*C[n][i],0n);
   need(l[n]===middle&&r[0]===middle&&l[0]===row[0]<<BigInt(n)&&r[n]===row[n]<<BigInt(n),'subdivision');splitChecks++;
   left.push(l);right.push(r);
  }
  const scale=b.scale<<BigInt(n);return [{a:axis?left:tr(left),scale},{a:axis?right:tr(right),scale}];
 }
 function limits(b){let l=b.a[0][0],h=l;for(const row of b.a)for(const v of row){if(v<l)l=v;if(v>h)h=v}return [l,h]}
 const merge=(a,b,fn)=>a===null?b:fn([a,b]);
 function prove(terms,box,denom,maxDepth=8){
  const b=bern(terms,box),q=denom?bern(denom,box,b.degree):null;
  const stack=[[b,q,0]],stats={pass:0,negative:0,unresolved:0,splits:0,depth:0};let lo=null,hi=null;
  while(stack.length){const [b,q,d]=stack.pop(),[l,h]=limits(b);stats.depth=Math.max(stats.depth,d);
   if(l>0n){
    stats.pass++;
    let low=floor(l*S,b.scale),high=ceil(h*S,b.scale);
    if(q){
     need(q.scale===b.scale&&limits(q)[0]>0n,'positive Bernstein denominator');
     const lows=[],highs=[];
     for(let i=0;i<b.a.length;i++)for(let j=0;j<b.a[i].length;j++){lows.push(floor(b.a[i][j]*S,q.a[i][j]));highs.push(ceil(b.a[i][j]*S,q.a[i][j]))}
     low=min(lows);high=max(highs);
    }
    lo=merge(lo,low,min);hi=merge(hi,high,max);continue
   }
   if(h<=0n){stats.negative++;continue}
   if(d===maxDepth){stats.unresolved++;continue}
   stats.splits++;const bs=split(b,d%2),qs=q?split(q,d%2):[null,null];
   for(let i=0;i<2;i++)stack.push([bs[i],qs[i],d+1]);
  }
  return {...stats,lo,hi};
 }
 // Fixed-point saturation pressure at rational strip endpoints.
 const pt=x=>[x,x],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]],sub=(a,b)=>add(a,neg(b));
 function mul(a,b){const p=a.flatMap(x=>b.map(y=>x*y));return[floor(min(p),S),ceil(max(p),S)]}
 function div(a,b){if(b[1]<0n)return div(neg(a),neg(b));need(b[0]>0n,'positive divisor');const p=a.flatMap(x=>b.map(y=>floor(x*S,y))),q=a.flatMap(x=>b.map(y=>ceil(x*S,y)));return[min(p),max(q)]}
 function isqrt(x){need(x>=0n,'sqrt');if(x===0n)return 0n;let a=1n<<BigInt(Math.ceil(x.toString(2).length/2));for(let i=0;i<32;i++){const b=(a+x/a)>>1n;if(b>=a){need(a*a<=x&&(a+1n)*(a+1n)>x,'sqrt invariant');return a}a=b}throw Error('sqrt budget')}
 function sqrt(a){const l=isqrt(a[0]*S),u=isqrt(a[1]*S);return[l,u*u===a[1]*S?u:u+1n]}
 const sat=source.match(/^SAT='([^']+)'/m)[1].split(' ').map(s=>pt(decimal(s)));
 const [n1,n2,n3,n4,n5,n6,n7,n8,n9,n10]=sat;
 const rat=(a,b)=>[floor(a*S,b),ceil(a*S,b)];
 const sq=a=>mul(a,a);
 function ps(t){const th=add(t,div(n9,sub(t,n10))),th2=sq(th),A=add(add(th2,mul(n1,th)),n2),B=add(add(mul(n3,th2),mul(n4,th)),n5),E=add(add(mul(n6,th2),mul(n7,th)),n8);return sq(sq(div(mul(pt(2n*S),E),add(neg(B),sqrt(sub(sq(B),mul(pt(4n*S),mul(A,E))))))))}
 function b23(t){return add(add(pt(decimal('348.05185628969')),mul(pt(decimal('-1.1671859879975')),t)),mul(pt(decimal('.0010192970039326')),sq(t)))}
 const stats={strips:0,splits:0,pass:0,negative:0,unresolved:0,depth:0,lowerV:null,upperV:null,lowerCp:null,upperCp:null};
 const bounds={r1:null,r2:null};
 function pow(a,n){if(n<0)return div(pt(S),pow(a,-n));let z=pt(S);while(n){if(n%2)z=mul(z,a);n=Math.floor(n/2);if(n)a=mul(a,a)}return z}
 const mag=a=>max(a.map(abs)),R=pt(decimal('461.526'));
 // Signed output upper bounds from triangle inequalities, not sampled extrema.
 function signed(region,x,y,tmax,vmax,zmax){
  let G=0n,Gt=0n;
  const term=(i,j,n,a,b)=>{G+=mag(mul(pt(n),mul(pow(a,i),pow(b,j))));if(j)Gt+=mag(mul(pt(BigInt(j)*n),mul(pow(a,i),pow(b,j-1))))};
  if(region===1){const b=div(pt(S),y);for(const [i,j,n] of r1)term(i,j,n,x,b)}
  else{const tau=add(y,pt(S/2n));G=14n*S;for(const [j,n] of r0)term(0,j,n,pt(S),tau);for(const [i,j,n] of r2)term(i,j,n,x,y)}
  const tauMax=region===1?decimal('6'):decimal('2'),Tstar=region===1?1386n:540n;
  const h=mul(mul(R,pt(Tstar*S)),pt(Gt))[1],s=mul(R,add(mul(pt(tauMax),pt(Gt)),pt(G)))[1],u=h+(region===1?mul(pt(100000000n*S),pt(vmax))[1]:mul(mul(R,pt(tmax)),pt(zmax))[1]);
  return {h,u,s};
 }
 function record(region,v,c,x,y,tlo,thi){
  const vv=region===1?div(mul(mul(R,[tlo,thi]),[v.lo,v.hi]),pt(16530000n*S)):div(mul(mul(R,[tlo,thi]),[v.lo,v.hi]),[S,100000000n*S]);
  const cc=region===1?mul(mul(R,sq(add(div(pt(S),y),pt(decimal('1.222'))))),[c.lo,c.hi]):mul(R,[c.lo,c.hi]);
  need(vv[0]>0n&&cc[0]>0n,'positive SI bound');
  const rr=div(pt(S),vv),s=signed(region,x,y,thi,vv[1],v.hi);
  const newBounds={v:vv,rho:rr,cp:cc,h:[-s.h,s.h],u:[-s.u,s.u],s:[-s.s,s.s]};
  const k='r'+region;
  if(!bounds[k])bounds[k]=newBounds;
  else for(const key of Object.keys(newBounds)){bounds[k][key]=[min([bounds[k][key][0],newBounds[key][0]]),max([bounds[k][key][1],newBounds[key][1]])]}
 }
 function strip(lo,hi,kind,depth=0){
  // centikelvin endpoints; y=540/T-0.5 exact rational bounds.
  const y0=floor((108000n-hi)*D,2n*hi),y1=ceil((108000n-lo)*D,2n*lo);
  const T=rat(hi,100n),upper=kind==='sat'?ps(T)[1]:kind==='b23'?b23(T)[1]:100n*S;
  // R4 inverse-residual padding 1e-8 relative, also covers endpoint rounding.
  const padded=kind==='sat'?ceil(upper*100000001n,100000000n):upper;
  const pmax=min([100n*D,ceil(padded*D,S)+1n]);
  const box=[0n,pmax,y0,y1,D];
  const v=prove(v2,box,null,2),c=prove(c2,box,dcp2,2);
  if(v.negative||v.unresolved||c.negative||c.unresolved){
   if(depth<6&&hi-lo>1n){stats.splits++;let m=(lo+hi)/2n;strip(lo,m,kind,depth+1);strip(m,hi,kind,depth+1);return}
   stats.negative+=v.negative+c.negative;stats.unresolved+=v.unresolved+c.unresolved;return
  }
  stats.strips++;stats.pass+=v.pass+c.pass;stats.depth=Math.max(stats.depth,depth);
  stats.lowerV=merge(stats.lowerV,v.lo,min);stats.upperV=merge(stats.upperV,v.hi,max);stats.lowerCp=merge(stats.lowerCp,c.lo,min);stats.upperCp=merge(stats.upperCp,c.hi,max);
  record(2,v,c,[0n,rat(pmax,D)[1]],[rat(y0,D)[0],rat(y1,D)[1]],rat(lo,100n)[0],T[1]);
 }
 for(const [lo,hi,kind] of [[27316n,62315n,'sat'],[62315n,86315n,'b23'],[86315n,107315n,'hot']]){
  for(let a=lo;a<hi;){let b=min([a+2000n,hi]);strip(a,b,kind);a=b}
 }
 const v=prove(pv,[100,710,25,100,100],[[0,17,S]]),c=prove(pc,[100,710,25,100,100],[[0,15,S]]);
 need(!v.negative&&!v.unresolved&&!c.negative&&!c.unresolved&&!stats.negative&&!stats.unresolved,'domain not covered');
 // Tighten R1 SI bounds over actual phase strips, preserving the broad
 // independent positivity certificate above. R4 monotonicity is checked by
 // the companion script. Allow inverse residual and canonical endpoint padding.
 let r1Strips=0,r1Leaves=0;
 for(let a=27316n;a<62315n;){
  const b=min([a+2000n,62315n]),Tlo=rat(a,100n),Thi=rat(b,100n);
  const pmin=max([0n,floor(ps(Tlo)[0]*99999999n*D,S*100000000n)-1n]);
  const x1=ceil(71n*D,10n)-floor(pmin*100n,1653n);
  const y0=floor(1000n*a*D,138600000n-1222n*a),y1=ceil(1000n*b*D,138600000n-1222n*b);
  const box=[D,x1,y0,y1,D],v=prove(pv,box,[[0,17,S]]),c=prove(pc,box,[[0,15,S]]);
  need(!v.negative&&!v.unresolved&&!c.negative&&!c.unresolved,'R1 strip not covered');
  record(1,v,c,[S,rat(x1,D)[1]],[rat(y0,D)[0],rat(y1,D)[1]],Tlo[0],Thi[1]);
  r1Strips++;r1Leaves+=v.pass+c.pass;a=b;
 }
 const all={};for(const k of Object.keys(bounds.r1))all[k]=[min([bounds.r1[k][0],bounds.r2[k][0]]),max([bounds.r1[k][1],bounds.r2[k][1]])];
 // Quality is convex in v,h,u,s; rho is reciprocal, no cp.
 const quality={};for(const k of ['v','rho','h','u','s'])quality[k]=k==='rho'?div(pt(S),all.v):all[k];
 // Frozen reference inclusion; not new acceptance criteria or a fixture change.
 let frozenChecks=0;
 function fixtureCheck(b,keys,values){keys.forEach((key,i)=>{const a=decimal(values[i]);need(a>=b[key][0]&&a<=b[key][1],'frozen output outside envelope: '+key);frozenChecks++})}
 for(const [region,t,p,...values] of fixtures.publishedStates)fixtureCheck(bounds['r'+region],['v','h','u','s','cp'],values);
 for(const [region,t,p,...values] of fixtures.extraStates)fixtureCheck(bounds['r'+region],['v','rho','h','u','s','cp'],values);
 for(const rows of [fixtures.qualityByTemperature,fixtures.qualityByPressure])for(const [a,b,x,...values] of rows)fixtureCheck(quality,['v','rho','h','u','s'],values);
 // One independent polynomial test with exact negative interior and two positive corners.
 const negative=prove([[0,0,S],[1,0,-6n*S],[2,0,6n*S]],[0,1,0,1,1],null,6);
 need(negative.negative>0,'negative interior not detected');
 // Encode directed SI endpoints as decimal strings, not nearest binary64.
 function fmt(v){const sign=v<0n?'-':'',s=abs(v).toString().padStart(61,'0');return sign+s.slice(0,-60)+'.'+s.slice(-60)}
 const report=o=>Object.fromEntries(Object.entries(o).map(([k,a])=>[k,a.map(fmt)]));
 const small=o=>Object.fromEntries(Object.entries(o).map(([k,a])=>[k,typeof a==='bigint'?fmt(a):a]));
 return {r1v:small(v),r1cp:small(c),r1Strips,r1Leaves,r2:small(stats),cornerChecks,splitChecks,frozenChecks,negativeInterior:negative.negative,siBounds:{r1:report(bounds.r1),r2:report(bounds.r2),quality:report(quality)}};
}
console.log(JSON.stringify(review(readFileSync(new URL('./if97-gibbs-reference.py',import.meta.url),'utf8'),JSON.parse(readFileSync(new URL('./fixtures/if97-fixtures.json',import.meta.url),'utf8'))),null,2));

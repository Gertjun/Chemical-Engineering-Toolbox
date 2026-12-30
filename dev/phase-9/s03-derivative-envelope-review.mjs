// S03-R06: isolated numerical reference, not a production solver.
function review(){
  // Development-only reference on a deliberately small scaled-coordinate domain.
  // Directed integer arithmetic at 2^-128; no Math.exp or binary64 solver.
  const S=1n<<128n,Z=[0n,0n],O=[S,S];
  const need=(c,m)=>{if(!c)throw Error(m)};
  const floor=(a,b)=>{need(b>0n,'denominator');return a/b-(a<0n&&a%b!==0n?1n:0n)};
  const ceil=(a,b)=>-floor(-a,b);
  const min=a=>a.reduce((x,y)=>x<y?x:y),max=a=>a.reduce((x,y)=>x>y?x:y);
  const rat=(a,b=1n)=>[floor(BigInt(a)*S,BigInt(b)),ceil(BigInt(a)*S,BigInt(b))];
  function dec(s){const m=/^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(s);need(m,'decimal');const f=m[3]||'',k=Number(m[4]||0)-f.length;need(Math.abs(k)<=100,'decimal cap');const a=BigInt(m[1]+m[2]+f);return k>=0?rat(a*10n**BigInt(k)):rat(a,10n**BigInt(-k))}
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]],sub=(a,b)=>add(a,neg(b));
  const mul=(a,b)=>{const p=a.flatMap(x=>b.map(y=>x*y));return[floor(min(p),S),ceil(max(p),S)]};
  const divN=(a,n)=>[floor(a[0],BigInt(n)),ceil(a[1],BigInt(n))];
  const square=a=>{const p=a.map(x=>x*x);return[a[0]<=0n&&a[1]>=0n?0n:floor(min(p),S),ceil(max(p),S)]};
  const contains=(a,b)=>a[0]<=b[0]&&a[1]>=b[1],overlaps=(a,b)=>a[0]<=b[1]&&b[0]<=a[1];
  function expPositive(t){
    need(t>=0n&&t<=8n*S,'exp range');
    const u=divN([t,t],16);let term=O,sum=O;
    for(let k=1;k<=28;k++){term=divN(mul(term,u),k);sum=add(sum,term)}
    const next=divN(mul(term,u),29);
    // u <= 1/2, consecutive omitted terms have ratio <= 1/60.
    // 2*next is a conservative upper tail bound.
    sum=[sum[0],sum[1]+2n*next[1]];
    for(let j=0;j<4;j++)sum=square(sum);
    return sum;
  }
  function expPoint(t){if(t>=0n)return expPositive(t);const p=expPositive(-t);return[floor(S*S,p[1]),ceil(S*S,p[0])]}
  const expI=a=>[expPoint(a[0])[0],expPoint(a[1])[1]];
  function row(model,a,b,x,y){
    need(model==='exp'||model==='sat','model');
    need(model!=='sat'||x[0]>=0n,'negative saturation x');
    need([a,b,x,y].every(v=>v[0]<=v[1]&&v[0]>=-8n*S&&v[1]<=8n*S),'probe envelope');
    const t=mul(b,x),e=expI(model==='exp'?t:neg(t)),ja=model==='exp'?e:sub(O,e),jb=mul(mul(a,x),e);
    const r=sub(mul(a,ja),y),ab=mul(x,e),bb=mul(a,mul(square(x),e)),hbb=model==='exp'?bb:neg(bb);
    return [r,ja,jb,mul(r,ja),mul(r,jb),square(ja),add(mul(ja,jb),mul(r,ab)),add(square(jb),mul(r,hbb))];
  }
  function aggregate(model,a,b,data){
    need(data.length>=3&&data.length<=2000,'row cap');
    let sums=Array.from({length:5},()=>Z);
    for(const [x,y] of data){const v=row(model,a,b,x,y);sums=sums.map((s,i)=>add(s,v[i+3]))}
    return sums.map(s=>divN(s,data.length));
  }
  function violation(g,location){
    if(location==='lower')return[max([0n,-g[1]]),max([0n,-g[0]])];
    if(location==='upper')return[max([0n,g[0]]),max([0n,g[1]])];
    need(location==='free','location');
    return [g[0]<=0n&&g[1]>=0n?0n:min([g[0]<0n?-g[0]:g[0],g[1]<0n?-g[1]:g[1]]),max([g[0]<0n?-g[0]:g[0],g[1]<0n?-g[1]:g[1]])];
  }
  function kkt(gs,locations){
    const v=gs.map((g,i)=>violation(g,locations[i])),lo=max(v.map(x=>x[0])),hi=max(v.map(x=>x[1]));
    return hi*100000000n<=S?'within':lo*100000000n>S?'outside':'uncertain';
  }
  function curvature(h,locations,gs){
    // Strict multiplier: only then remove the corresponding coordinate.
    // Weak/uncertain signs retain all possible directions. Full PD is sufficient.
    const free=locations.map((l,i)=>l==='free'||!(l==='lower'?gs[i][0]>0n:gs[i][1]<0n));
    if(!free[0]&&!free[1])return 'no-free-direction';
    if(free[0]&&!free[1])return h[0][0]>0n?'positive':h[0][1]<0n?'negative':'uncertain';
    if(free[1]&&!free[0])return h[2][0]>0n?'positive':h[2][1]<0n?'negative':'uncertain';
    // Negative along a coordinate axis proves a feasible negative direction
    // only when that coordinate's multiplier is exactly zero or it is interior.
    if(h[0][1]<0n&&(locations[0]==='free'||contains(Z,gs[0])))return 'negative';
    if(h[2][1]<0n&&(locations[1]==='free'||contains(Z,gs[1])))return 'negative';
    const det=sub(mul(h[0],h[2]),square(h[1]));
    return h[0][0]>0n&&det[0]>0n?'positive':'uncertain';
  }
  // Frozen CPython Decimal(80 digits) comparison values, generated separately
  // before this reference implementation; strings are rounded to 55 sig. digits.
  const refs=[
    ['exp',['0.7','-0.8','0.625','0.3'],['0.1245714617988433965226596744938263174093426948410308690','0.6065306597126334236037995349911804534419181354871869557','0.2653571636242771228266622965586414483808391842756442931','0.07555641090621959803572677861566847117949235107608139745','0.03305592977147107414063046564435495614102790359578561138','0.3678794411714423215955237701614608674458111310317678345','0.2081700123288932644703708860804319239947250892489493010','0.09107438039389080320578726266018896674769222654641531919']],
    ['exp',['-0.3','2.1','-0.5','-1.2'],['1.095018675266653393598460337926955307860809848612966819','0.3499377491111553546717988735768156404639671712901106049','0.05249066236667330320076983103652234606959507569351659074','0.3831883704574918525405644354703908823686547818426085931','0.05747825556862377788108466532055863235529821727639128896','0.1224564282529819102186473760726262872936860790184137761','-0.1732257209907986397374851113243014980902744790685422301','-0.02598385814861979596062276669864522471354117186028133452']],
    ['sat',['1.2','0.9','0.75','0.4'],['0.1890122952709410119554812257104530184121894344400058590','0.4908435793924508432962343547587108486768245287000048825','0.4582407785467942410333890807171602361908579241699956057','0.09277547155997149567854784237127740737364098047572295368','0.08661314133987256464924004500525804993469360856785461480','0.2409274194307931941642013202289681223703089932964374222','0.2971021617487190214265297685811501619547753223364228932','0.1450247551182676976461733809224090668124743416502154412']],
    ['sat',['0.8','-0.4','0.9','-0.2'],['-0.1466635316482722062205524409964914861311670756932265873','-0.4333294145603402577756905512456143576639588446165332342','1.031997178483444985598497196896842337518050368123903929','0.06355362230649773036412514136473746017088315907665264382','-0.1513563508474343543409678593000848413374761690343130464','0.1877743815232072273990790645173254146295936599999491133','-0.6363901717394471322520439474744226877232030146167585982','1.201238892160482324852389623947310818173702435573277019']],
    ['sat',['1','1e-18','1','0'],['9.999999999999999995000000000000000001666666666666666666e-19','9.999999999999999995000000000000000001666666666666666666e-19','0.9999999999999999990000000000000000004999999999999999998','9.999999999999999990000000000000000005833333333333333331e-37','9.999999999999999985000000000000000011666666666666666660e-19','9.999999999999999990000000000000000005833333333333333331e-37','1.999999999999999997000000000000000002333333333333333332e-18','0.9999999999999999970000000000000000034999999999999999975']],
    ['exp',['0.5','8','1','0.9'],['1489.578993520864137371796049726444336877983969566417851','2980.957987041728274743592099452888673755967939132835702','1490.478993520864137371796049726444336877983969566417851','4440372.398065598762934242637501217575594979539783099868','2220186.199032799381467121318750608787797489769891549934','8886110.520507872636763023740781450350802719821856638840','8883427.658319535081315754507891942750996339450711419288','4441713.829159767540657877253945971375498169725355709644']]
  ];
  let referenceChecks=0;
  for(const [m,input,want] of refs){const got=row(m,...input.map(dec));for(let i=0;i<8;i++){need(contains(got[i],dec(want[i])),'Decimal comparison '+m+' '+i);referenceChecks++}}
  const xs=['0','0.5','1'].map(dec);
  const interior=aggregate('exp',rat(7,9),Z,xs.map((x,i)=>[x,rat([6,9,6][i],9)]));
  need(kkt(interior.slice(0,2),['free','free'])==='within'&&curvature(interior.slice(2),['free','free'],interior)==='positive','interior');
  const bound=aggregate('exp',rat(7,12),Z,xs.map((x,i)=>[x,rat([3,6,12][i],12)]));
  need(kkt(bound.slice(0,2),['free','upper'])==='within'&&bound[1][1]<0n&&curvature(bound.slice(2),['free','upper'],bound)==='positive','active upper');
  need(kkt(bound.slice(0,2),['free','lower'])==='outside','wrong active side');
  const saddle=aggregate('exp',rat(1,4),Z,[-1,-0.5,0.5,1].map((x,i)=>[dec(String(x)),dec(String([1,-0.5,-0.5,1][i]))]));
  need(contains(saddle[0],Z)&&contains(saddle[1],Z)&&contains(saddle[4],rat(-1,32)),'saddle analytic');
  need(curvature(saddle.slice(2),['free','free'],saddle)==='negative'&&curvature(saddle.slice(2),['free','lower'],saddle)==='negative','saddle curvature');
  const tol=rat(1,100000000);
  need(kkt([tol,Z],['free','free'])==='uncertain','rounding at exact threshold');
  need(kkt([rat(9,1000000000),Z],['free','free'])==='within','below threshold');
  need(kkt([rat(11,1000000000),Z],['free','free'])==='outside','above threshold');
  need(kkt([neg(tol),Z],['lower','free'])==='uncertain','active uncertain');
  need(curvature([O, Z, Z],['free','free'],[Z,Z])==='uncertain','flat curvature');
  let seed=9102026,cornerChecks=0;
  const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  for(let j=0;j<240;j++){
    const m=j%2?'exp':'sat';
    const p=[rat(rng(33)-16,16),rat(rng(65)-32,16),rat(m==='sat'?1+rng(15):rng(33)-16,16),rat(rng(33)-16,16)];
    const eps=S>>16n,box=p.map(v=>[v[0]-eps,v[1]+eps]),envelope=row(m,...box);
    for(let k=0;k<16;k++){
      const corner=box.map((v,i)=>[v[(k>>i)&1],v[(k>>i)&1]]),actual=row(m,...corner);
      for(let i=0;i<8;i++){need(contains(envelope[i],actual[i]),'corner '+j+' '+k+' '+i);cornerChecks++}
    }
  }
  let negative=0;
  for(const fn of [()=>row('bad',O,O,O,O),()=>row('sat',O,O,neg(O),O),()=>row('exp',O,rat(8),rat(2),O),()=>aggregate('exp',O,O,[])]){
    let rejected=false;try{fn()}catch{rejected=true}need(rejected,'negative');negative++;
  }
  const stress=aggregate('exp',rat(1,2),Z,Array.from({length:2000},(_,i)=>[i%2?O:Z,rat(1,2)]));
  need(kkt(stress.slice(0,2),['free','free'])==='within'&&curvature(stress.slice(2),['free','free'],stress)==='positive','stress');
  const small=row('sat',O,dec('1e-18'),O,Z);
  need(1-Math.exp(-1e-18)===0&&small[0][0]>0n,'cancellation counterexample');
  return {decimalReferenceCases:refs.length,decimalScalarChecks:referenceChecks,analyticKktCurvatureChecks:10,intervalBoxes:240,cornerScalarChecks:cornerChecks,negativeCases:negative,stressRows:2000,cancellationCounterexample:true};
}
console.log(JSON.stringify(review(),null,2));

// Conditional critical-cone reference; retain all R06 checks.
await import('./s03-critical-cone-review.mjs');

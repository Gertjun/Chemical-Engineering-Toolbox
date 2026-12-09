// T06-R04: isolated Antoine pressure and phase envelope, not production code.
function review(antoine){
  // Development-only fixed-point interval reference, with explicit probe bounds.
  const S=1n<<128n,Z=[0n,0n],O=[S,S];
  const need=(c,m)=>{if(!c)throw Error(m)};
  const floor=(a,b)=>{need(b>0n,'denominator');return a/b-(a<0n&&a%b!==0n?1n:0n)};
  const ceil=(a,b)=>-floor(-a,b);
  const min=a=>a.reduce((x,y)=>x<y?x:y),max=a=>a.reduce((x,y)=>x>y?x:y),abs=x=>x<0n?-x:x;
  const rat=(a,b=1n)=>[floor(BigInt(a)*S,BigInt(b)),ceil(BigInt(a)*S,BigInt(b))];
  function dec(s){const m=/^(-?)(\d+)(?:\.(\d+))?$/.exec(String(s));need(m,'decimal');const f=m[3]||'';need(f.length<=80&&m[2].length<=12,'decimal budget');return rat(BigInt(m[1]+m[2]+f),10n**BigInt(f.length))}
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]],sub=(a,b)=>add(a,neg(b));
  const mul=(a,b)=>{const p=a.flatMap(x=>b.map(y=>x*y));return[floor(min(p),S),ceil(max(p),S)]};
  function div(a,b){need(b[0]>0n,'positive divisor');const lo=a.flatMap(x=>b.map(y=>floor(x*S,y))),hi=a.flatMap(x=>b.map(y=>ceil(x*S,y)));return[min(lo),max(hi)]}
  const divN=(a,n)=>[floor(a[0],BigInt(n)),ceil(a[1],BigInt(n))];
  const contains=(a,b)=>a[0]<=b[0]&&a[1]>=b[1];
  const point=x=>[x,x],exact=(a,b)=>a[0]===a[1]&&b[0]===b[1]&&a[0]===b[0];
  const box=(lo,hi)=>[dec(lo)[0],dec(hi)[1]];
  function logSeries(v){
    // ln((1+v)/(1-v)) = 2*sum(v^(2k+1)/(2k+1)).
    // For v<=1/3, remaining term ratios <=1/9. Twice first
    // omitted term is a conservative upper tail, then factor 2.
    let term=v,sum=Z;const v2=mul(v,v);
    for(let k=0;k<48;k++){sum=add(sum,divN(term,2*k+1));term=mul(term,v2)}
    const tail=divN(term,97);
    return mul([sum[0],sum[1]+2n*tail[1]],rat(2));
  }
  const ln10=add(mul(rat(3),logSeries(rat(1,3))),logSeries(rat(1,9)));
  need(contains(ln10,dec('2.3025850929940456840179914546843642076011014886287729760333279')),'ln10 reference');
  function expPos(t){
    need(t>=0n&&t<=32n*S,'exponent probe range');
    const u=divN(point(t),64);let term=O,sum=O;
    for(let k=1;k<=30;k++){term=divN(mul(term,u),k);sum=add(sum,term)}
    const next=divN(mul(term,u),31);
    // u<=1/2; positive omitted series ratios <=1/64.
    sum=[sum[0],sum[1]+2n*next[1]];
    for(let k=0;k<6;k++)sum=mul(sum,sum);
    return sum;
  }
  function expPoint(t){return t>=0n?expPos(t):div(O,expPos(-t))}
  const expI=a=>[expPoint(a[0])[0],expPoint(a[1])[1]];
  const factors={Paa:'1',kPaa:'1000',bara:'100000',mbara:'100',mmHg:'133.322387415'};
  function pressure(a,b,c,t,source){
    need([a,b,c,t].every(v=>v[0]<=v[1]&&v[0]>=-1000000n*S&&v[1]<=1000000n*S),'probe range');
    need(b[0]>0n&&t[0]>0n,'positive B and T');
    need(Object.hasOwn(factors,source.pressureBasis)&&['K','C'].includes(source.tempBasis)&&['ln','log10'].includes(source.logBasis),'basis');
    const lo=dec(source.minT),hi=dec(source.maxT);
    need(lo[0]>0n&&lo[1]<hi[0]&&t[0]>=lo[1]&&t[1]<=hi[0],'temperature range');
    const offset=source.tempBasis==='C'?dec('273.15'):Z;
    // Prove positive denominator over the whole source interval, not just at T.
    need(add(sub(lo,offset),c)[0]>0n,'source denominator');
    const d=add(sub(t,offset),c),e=sub(a,div(b,d));
    const u=source.logBasis==='log10'?mul(e,ln10):e;
    const p=mul(expI(u),dec(factors[source.pressureBasis]));
    need(p[0]>0n,'positive pressure envelope');
    return p;
  }
  function dyad(x){need(Number.isFinite(x),'nonfinite output');const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);const bits=v.getBigUint64(0),e=Number((bits>>52n)&2047n),m=(bits&((1n<<52n)-1n))+(e?1n<<52n:0n),n=bits>>63n?-m:m,k=(e||1)-1023-52;return k>=0?rat(n<<BigInt(k)):rat(n,1n<<BigInt(-k))}
  let runtimeChecks=0,maxObserved=0;
  function check(a,b,c,t,source){
    const p=pressure(dec(a),dec(b),dec(c),dec(t),source);
    if(antoine){
      const out=antoine({confirmed:true,substance:'reference probe',source:'development only',solve:'pressure',a:Number(a),b:Number(b),c:Number(c),temperature:Number(t),minT:Number(source.minT),maxT:Number(source.maxT),pressureBasis:source.pressureBasis,tempBasis:source.tempBasis,logBasis:source.logBasis});
      const v=dyad(out.values.pressure),worst=max([abs(v[0]-p[1]),abs(v[1]-p[0])]);
      need(worst*1000000000000n<=p[0],'T03 nominal pressure discrepancy');
      maxObserved=Math.max(maxObserved,Number(worst)/Number(p[0]));runtimeChecks++;
    }
    return p;
  }
  const water={minT:'273',maxT:'303',tempBasis:'K',pressureBasis:'bara',logBasis:'log10'};
  const refs=[
    ['273','604.18493229044043923927714325916175784023545443372004340078481233'],
    ['288','1687.5510691645962222663758918958948090173266746037806154293524431'],
    ['298.15','3166.7487400629158474521165281052817347869543998538388409350107475'],
    ['303','4207.3583966380718151100173703020666461927316564216761008712818881']
  ];
  for(const [t,p] of refs)need(contains(check('5.40221','1838.675','-31.737',t,water),dec(p)),'independent Decimal reference');
  let last=null;
  for(let i=0;i<=300;i++){const t=String((2730+i)/10),p=check('5.40221','1838.675','-31.737',t,water);if(last)need(p[0]>last[1],'monotone source grid');last=p}
  let basisChecks=0;
  for(const tempBasis of ['K','C'])for(const logBasis of ['ln','log10'])for(const pressureBasis of Object.keys(factors)){
    const c=tempBasis==='C',s={tempBasis,logBasis,pressureBasis,minT:c?'299.15':'299',maxT:c?'301.15':'301'};
    need(contains(check('1',c?'27':'300','0',c?'300.15':'300',s),dec(factors[pressureBasis])),'basis zero exponent');basisChecks++;
  }
  const base={minT:'299',maxT:'301',tempBasis:'K',pressureBasis:'Paa',logBasis:'ln'};
  for(const [a,want] of [['2','2.7182818284590452353602874713526624977572470936999595749669676277'],['3','7.3890560989306502272304274605750078131803155705518473240871278225'],['0','0.36787944117144232159552377016146086744581113103176783450783680170']]){
    need(contains(check(a,'300','0','300',base),dec(want)),'exp reference');
  }
  const z=rat(1,2);
  function phase(s1,s2,p){
    const bubble=mul(z,add(s1,s2)),dew=div(O,mul(z,add(div(O,s1),div(O,s2))));
    if(p[0]>bubble[1])return 'liquid';
    if(p[1]<dew[0])return 'vapor';
    if(exact(s1,s2)&&exact(s1,p))return 'degenerate';
    if(exact(p,bubble)&&p[0]>dew[1])return 'bubble';
    if(exact(p,dew)&&p[1]<bubble[0])return 'dew';
    if(p[0]>dew[1]&&p[1]<bubble[0])return 'two-phase';
    return 'phase-uncertain';
  }
  const sat=(unit,t=dec('300'),a=O)=>pressure(a,rat(300),Z,t,{...base,pressureBasis:unit});
  const l=sat('kPaa'),h=sat('bara');
  const phaseCases=[
    [l,h,dec('50501'),'liquid'],[l,h,dec('1980'),'vapor'],[l,h,dec('1981'),'two-phase'],
    [l,h,dec('50500'),'bubble'],[l,l,dec('1000'),'degenerate'],
    [l,h,dec('50500.00000001'),'liquid'],[l,h,dec('50499.99999999'),'two-phase'],
    [sat('kPaa',box('299.999999','300.000001')),sat('bara',box('299.999999','300.000001')),dec('50500'),'phase-uncertain'],
    [sat('kPaa',dec('300'),box('0.9999999','1.0000001')),h,dec('50500'),'phase-uncertain']
  ];
  for(const [l,h,p,want] of phaseCases)need(phase(l,h,p)===want,'phase '+want);
  // All coefficient/temperature rectangle corners on an independent synthetic grid.
  let cornerChecks=0;
  const ranges=[box('0.9999','1.0001'),box('299.99','300.01'),box('-0.01','0.01'),box('299.9','300.1')];
  const envelope=pressure(...ranges,base);
  for(let k=0;k<16;k++){const v=ranges.map((a,i)=>point(a[(k>>i)&1]));need(contains(envelope,pressure(...v,base)),'coefficient interval corner');cornerChecks++}
  const negative=[
    ()=>pressure(O,rat(300),Z,dec('298.99'),base),
    ()=>pressure(O,rat(300),rat(-299),dec('300'),base),
    ()=>pressure(O,Z,Z,dec('300'),base),
    ()=>pressure(rat(100),rat(300),Z,dec('300'),base),
    ()=>pressure(O,rat(300),Z,dec('300'),{...base,pressureBasis:'torr'}),
    ()=>pressure(O,rat(300),Z,dec('300'),{...base,tempBasis:'F'})
  ];
  for(const fn of negative){let rejected=false;try{fn()}catch{rejected=true}need(rejected,'negative probe')}
  return {decimalReferenceChecks:refs.length+3,monotoneGridPoints:301,basisChecks,phaseCases:phaseCases.length,cornerChecks,negativeCases:negative.length,actualT03Checks:runtimeChecks,maxObservedRelativeError:antoine?maxObserved:null};
}
import {antoine} from '../../js/engineering/modules/thermo/calculations.js';
console.log(JSON.stringify(review(antoine),null,2));

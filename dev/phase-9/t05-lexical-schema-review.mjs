// Development-only T05 lexical/SI and schema-2 compatibility probes. Not production code.
import {getUnit} from '../../js/engineering/units/registry.js';
import {parseNumber} from '../../js/engineering/units/quantities.js';
import {validatePayload,initialData,bytes,LIMITS,equal,merge} from '../../js/domain/workspace.js';
import {exportJSON,exportCSV,availability} from '../../js/domain/snapshots.js';
function review(api){
 const need=(x,msg)=>{if(!x)throw Error(msg)};
 const expect=(fn,code)=>{try{fn()}catch(e){need(e.message===code,`wanted ${code}, got ${e.message}`);return}throw Error(`missing ${code}`)};
 const specs={
  w:['massFraction','1'],pctw:['massFraction','0.01'],ppmw:['massFraction','0.000001'],
  x:['moleFraction','1'],pctx:['moleFraction','0.01'],ppmx:['moleFraction','0.000001'],
  kgmol:['molarMass','1'],gmol:['molarMass','0.001'],kgkmol:['molarMass','0.001'],
  Paa:['pressureAbsolute','1'],kPaa:['pressureAbsolute','1000'],bara:['pressureAbsolute','100000'],mbara:['pressureAbsolute','100'],atma:['pressureAbsolute','101325'],
  K:['temperatureAbsolute','1'],C:['temperatureAbsolute','1','273.15'],
  Jkg:['specificEnergy','1'],kJkg:['specificEnergy','1000'],
  JkgK:['specificHeat','1'],kJkgK:['specificHeat','1000'],
  kgm3:['density','1'],kgL:['density','1000'],gcm3:['density','1000']
 };
 const normalize=(n,e)=>{if(n===0n)return[0n,0];while(n%10n===0n){n/=10n;e++}if(Math.abs(e)>400||n.toString().length>1000)throw Error('budget');return[n,e]};
 const parse=(raw,locale)=>{
  if(typeof raw!=='string'||raw.length>80||!['.',','].includes(locale))throw Error('token');
  const s=raw.trim(),sep=locale==='.'?'\\.':',';
  if(!new RegExp('^[+-]?(?:[0-9]+(?:'+sep+'[0-9]*)?|'+sep+'[0-9]+)(?:[eE][+-]?[0-9]+)?$').test(s))throw Error('token');
  const m=/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s.replace(',','.'));
  const e=Number(m[4]??0)-(m[3]??'').length;
  if(!Number.isSafeInteger(e)||Math.abs(e)>400)throw Error('budget');
  const q=normalize(BigInt((m[2]||'0')+(m[3]||''))*(m[1]==='-'?-1n:1n),e);
  return q;
 };
 const add=(a,b)=>{let e=Math.min(a[1],b[1]);return normalize(a[0]*10n**BigInt(a[1]-e)+b[0]*10n**BigInt(b[1]-e),e)};
 const mul=(a,b)=>normalize(a[0]*b[0],a[1]+b[1]);
 const neg=a=>[-a[0],a[1]],abs=a=>[a[0]<0n?-a[0]:a[0],a[1]],cmp=(a,b)=>{let n=add(a,neg(b))[0];return n<0n?-1:n>0n?1:0};
 const canon=a=>`${a[0]}e${a[1]}`;
 const q=s=>parse(s,'.'),zero=q('0'),one=q('1'),tol=q('1e-12');
 const normal=a=>{let v=Number(canon(a));if(!Number.isFinite(v)||(a[0]!==0n&&Math.abs(v)<2.2250738585072014e-308))throw Error('representation');return v===0?0:v};
 function input(raw,locale,unit,kind){
  if(!Object.hasOwn(specs,unit)||specs[unit][0]!==kind)throw Error('unit-kind');
  const [,factor,offset='0']=specs[unit],v=parse(raw,locale);
  normal(v);
  const si=add(mul(v,q(factor)),q(offset));
  if(kind.endsWith('Fraction')&&(cmp(si,zero)<0||cmp(si,one)>0))throw Error('domain');
  if(!kind.endsWith('Fraction')&&kind!=='specificEnergy'&&cmp(si,zero)<=0)throw Error('domain');
  const rounded=normal(si);
  return {raw,locale,unit,kind,canonical:canon(v),exactSI:canon(si),roundedSI:rounded};
 }
 function closure(items,kind){
  if(!['massFraction','moleFraction'].includes(kind)||items.length<2||items.length>10||items.some(x=>x.kind!==kind))throw Error('composition');
  const delta=add(items.map(x=>q(x.exactSI)).reduce(add,zero),neg(one));
  if(cmp(abs(delta),tol)>0)return 'outside-tolerance';
  return delta[0]===0n?'exact':'explicit-correction';
 }
 const f=(s,u='w',loc='.')=>input(s,loc,u,'massFraction');
 const conversions=[
  ['  +25,00 ',' ,'.trim(),'pctw','massFraction','25e-2'],
  ['4E5','.','ppmx','moleFraction','4e-1'],
  ['20','.','gmol','molarMass','2e-2'],
  ['20','.','kgkmol','molarMass','2e-2'],
  ['1','.','bara','pressureAbsolute','1e5'],
  ['1','.','atma','pressureAbsolute','101325e0'],
  ['26,85',',','C','temperatureAbsolute','3e2'],
  ['-200','.','kJkg','specificEnergy','-2e5'],
  ['1.5','.','kJkgK','specificHeat','15e2'],
  ['0.8','.','kgL','density','8e2'],
  ['-0','.','Jkg','specificEnergy','0e0'],
  ['.5','.','w','massFraction','5e-1']
 ];
 // Canonical integer significand contains no trailing zero; 1500 -> 15e2.
 for(const [s,l,u,k,want] of conversions)need(input(s,l,u,k).exactSI===want,`conversion ${s}/${u}`);
 const compositions=[
  [[f('0.1'),f('0.2'),f('0.7')],'exact'],
  [[f('10','pctw'),f('20','pctw'),f('70','pctw')],'exact'],
  [[f('100000','ppmw'),f('20','pctw'),f('0.7')],'exact'],
  [[f('0.5'),f('0.50000000000000001')],'explicit-correction'],
  [[f('50','pctw'),f('50.000000000000001','pctw')],'explicit-correction'],
  [[f('0.5'),f('0.500000000001')],'explicit-correction'],
  [[f('0.5'),f('0.499999999999')],'explicit-correction'],
  [[f('0.5'),f('0.50000000000100000001')],'outside-tolerance'],
  [[f('0.5'),f('0.49999999999899999999')],'outside-tolerance'],
  [[f('0.5'),f('0.49999999999999999')],'explicit-correction'],
  [[f('1'),...Array.from({length:9},()=>f('0'))],'exact']
 ];
 for(const [v,w] of compositions)need(closure(v,'massFraction')===w,`closure ${v.map(x=>x.raw)}`);
 const mole=[input('40', '.','pctx','moleFraction'),input('0.6','.','x','moleFraction')];
 need(closure(mole,'moleFraction')==='exact','mole closure');
 need(compositions[3][0][0].roundedSI===compositions[3][0][1].roundedSI,'binary collision');
 const negatives=[
  [()=>f('1.00000000000000001'),'domain'],[()=>f('-0.00000000000000001'),'domain'],
  [()=>f('1,2.3'),'token'],[()=>f('1e999'),'budget'],[()=>f('1e-320'),'representation'],
  [()=>f('Infinity'),'token'],[()=>f('0'.repeat(81)),'token'],[()=>f('0.2','pctx'),'unit-kind'],
  [()=>input('1','.','barg','pressureAbsolute'),'unit-kind'],[()=>input('1','.','dK','temperatureAbsolute'),'unit-kind'],
  [()=>input('-273.15','.','C','temperatureAbsolute'),'domain'],
  [()=>input('1e308','.','kJkg','specificEnergy'),'representation'],
  [()=>input('1e-307','.','gmol','molarMass'),'representation'],
  [()=>closure([f('1')],'massFraction'),'composition'],[()=>closure([f('1'),mole[0]],'massFraction'),'composition']
 ];
 for(const [fn,c] of negatives)expect(fn,c);
 let generated=0;
 // Independently constructed integer inventories in millionths; explicit unit
 // representations are converted without the usual binary64 factor.
 let seed=246813579;
 const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let j=0;j<1000;j++){
  const n=2+next(9),v=[];let rem=1000000;
  for(let i=0;i<n;i++){let p=i===n-1?rem:next(rem+1);rem-=p;
   let mode=i%3,raw=mode===0?`${p}e-6`:mode===1?`${p}e-4`:`${p}`,u=['w','pctw','ppmw'][mode];
   let entry=f(raw,u);need(cmp(q(entry.exactSI),q(`${p}e-6`))===0,'inventory conversion');v.push(entry);
  }
  need(closure(v,'massFraction')==='exact'&&closure(v.slice().reverse(),'massFraction')==='exact','inventory closure');generated++;
 }
 const report={conversions:conversions.length,compositions:compositions.length+1,negative:negatives.length,generated,permutations:generated,unitDefinitions:Object.keys(specs).length};
 if(!api)return report;
 // The actual application modules are imported only in the repository Node
 // run. No fake registry, no registered method, no call to capture().
 const {getUnit,parseNumber,validatePayload,initialData,bytes,LIMITS,equal,merge,exportJSON,exportCSV,availability}=api;
 for(const [id,[kind,scale,offset='0']] of Object.entries(specs)){
  const u=getUnit(id);need(u.kind===kind&&u.scaleToSI===Number(scale)&&u.offsetToSI===Number(offset),`registry mismatch ${id}`);
 }
 for(const [s,l,u,k] of conversions){const x=input(s,l,u,k);need(parseNumber(s,l)===Number(x.canonical),`parser parity ${s}`)}
 const tokens=[f('0,25','w',','),f('75','pctw')];
 const rec={id:'11111111-1111-4111-8111-111111111111',createdAt:1,updatedAt:1,label:'Synthetic T05 schema probe',notes:'Not an available method or material source',projectId:null,revisionParentId:null,snapshot:{
  methodId:'T05-dev-schema-probe',methodTitle:'Synthetic probe only',methodVersion:'0.0.0',engineVersion:'0.0.0',unitRegistryVersion:'1.0.0',methodCommit:'807b92d1ea3d8f1353994945480b55e8f9fa7d18',
  propertyDataset:null,originalInputs:{components:tokens.map((t,i)=>({componentKey:`synthetic-${i}`,fraction:{raw:t.raw,locale:t.locale,unit:t.unit,canonical:t.canonical},propertySource:{title:'Synthetic inventory, no substance data',reference:'fixture-only',state:'synthetic'}}))},
  normalizedInputsSI:{composition:tokens.map(t=>({exactSI:t.exactSI,roundedSI:t.roundedSI}))},outputsSI:{syntheticMarker:1},
  formulaSnapshot:'Synthetic schema probe only',assumptions:'No scientific result',sourceRefs:[{title:'Synthetic test reference only',url:'https://example.invalid/synthetic'}],status:'warning',diagnostics:[{code:'synthetic',message:'Not an accepted method'}],display:{rendered:'Synthetic schema probe'}
 }};
 const payload=initialData();payload.calculations.push(rec);
 need(validatePayload(payload),'schema 2 rejects synthetic record');
 const restored=JSON.parse(JSON.stringify(payload));need(validatePayload(restored)&&equal(restored,payload),'JSON round trip');
 const exported=JSON.parse(exportJSON(rec));need(equal(exported.record,rec),'export JSON provenance');
 const csv=exportCSV(rec);need(csv.includes('"0,25"')&&csv.includes('"75"')&&csv.includes('"25e-2"')&&csv.includes('"synthetic-0"'),'CSV provenance');
 need(!availability(rec.snapshot),'unregistered method marked available');
 need(equal(merge(payload,restored),payload),'identical merge');
 const changed=structuredClone(payload);changed.calculations[0].snapshot.originalInputs.components[0].fraction.raw='0,25000000000000001';
 let conflict=false;try{merge(payload,changed)}catch{conflict=true}need(conflict,'same ID changed token not blocked');
 need(!validatePayload({...payload,calculations:[{...rec,snapshot:{...rec.snapshot,outputsSI:{bad:Infinity}}}]}),'nonfinite accepted');
 const edge=structuredClone(payload);const s=edge.calculations[0].snapshot;s.padding='';s.padding='a'.repeat(LIMITS.snapshotBytes-bytes(s));
 need(bytes(s)===LIMITS.snapshotBytes&&validatePayload(edge),'snapshot exact limit');
 s.padding+='a';need(!validatePayload(edge),'snapshot over limit');
 const large=initialData();for(let i=1;i<=4;i++){const r=structuredClone(rec);r.id=`${String(i).padStart(8,'0')}-1111-4111-8111-111111111111`;r.snapshot.padding='';r.snapshot.padding='a'.repeat(188000-bytes(r.snapshot));large.calculations.push(r)}
 need(bytes(large)>LIMITS.payloadBytes&&!validatePayload(large),'payload over limit');
 const big=structuredClone(payload);big.calculations[0].snapshot.normalizedInputsSI.bad=1n;need(!validatePayload(big),'BigInt accepted in persisted JSON');
 return {...report,actualRegistryChecks:Object.keys(specs).length,actualParserChecks:conversions.length,schemaChecks:12,snapshotBytes:bytes(rec.snapshot),payloadBytes:bytes(payload)};
}
console.log(JSON.stringify(review({getUnit,parseNumber,validatePayload,initialData,bytes,LIMITS,equal,merge,exportJSON,exportCSV,availability}),null,2));

// Additional isolated T05 metadata and explicit-edit experiment; retain R02.
await import('./t05-metadata-correction-review.mjs');

// T05-R04 exact state/provenance and capture contract probes; retain R02/R03.
await import('./t05-state-capture-review.mjs');

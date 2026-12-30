// T05-R04 development-only exact state/provenance and capture contract probes; not production policy.
import {getUnit} from '../../js/engineering/units/registry.js';
import {executeThermo} from '../../js/engineering/modules/thermo/methods.js';
import {capture,availability,compareSnapshots,exportJSON,exportCSV} from '../../js/domain/snapshots.js';
import {validatePayload,initialData,equal,merge,bytes} from '../../js/domain/workspace.js';
function review(api){
 const need=(c,m)=>{if(!c)throw Error(m)};
 const clone=o=>JSON.parse(JSON.stringify(o));
 const canonical=o=>Array.isArray(o)?'['+o.map(canonical).join(',')+']':o!==null&&typeof o==='object'?'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canonical(o[k])).join(',')+'}':JSON.stringify(o);
 const same=(a,b)=>canonical(a)===canonical(b);
 const S=10n**18n;
 const units={K:['temperatureAbsolute',1n,0n],C:['temperatureAbsolute',1n,27315n*S/100n],Paa:['pressureAbsolute',1n,0n],kPaa:['pressureAbsolute',1000n,0n],bara:['pressureAbsolute',100000n,0n],mbara:['pressureAbsolute',100n,0n],atma:['pressureAbsolute',101325n,0n]};
 function exact(t,kind){
  if(!t||typeof t.raw!=='string'||t.raw.length>80||!['.',','].includes(t.locale)||!Object.hasOwn(units,t.unit)||units[t.unit][0]!==kind)throw Error('state-unit');
  const raw=t.raw.trim();if(t.locale===','?raw.includes('.'):raw.includes(','))throw Error('state-token');
  const m=/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(raw.replace(',','.'));
  if(!m||!(m[2]||m[3]))throw Error('state-token');
  const e=18+Number(m[4]||0)-(m[3]||'').length;
  if(!Number.isSafeInteger(e)||e<0||e>48)throw Error('state-probe-budget');
  const [k,f,o]=units[t.unit];
  const n=BigInt((m[2]||'0')+(m[3]||''))*(m[1]==='-'?-1n:1n)*10n**BigInt(e)*f+o;
  if(n<=0n)throw Error('state-domain');
  return n.toString();
 }
 const token=(raw,unit,locale='.')=>({raw,unit,locale});
 const state=(t=token('300','K'),p=token('1','bara'),phase='gas')=>({T:t,p,phase});
 function stateKey(s){if(!s||!['gas','liquid'].includes(s.phase))throw Error('state-phase');return {T18:exact(s.T,'temperatureAbsolute'),p18:exact(s.p,'pressureAbsolute'),phase:s.phase}}
 const src=(rev='r1')=>({id:'synthetic-source',revision:rev,citation:'Synthetic fixture; no material data',reference:'fixture'});
 const prop=(si,ref,st)=>({si,state:clone(st),source:src(),...(ref?{referenceId:ref}:{})});
 const base=state();
 const comp=(id,frac,st)=>({id,fraction:token(frac,'w'),state:clone(st),properties:{molarMass:prop(.02,null,st),cp:prop(1000,null,st),h:prop(-10000,'ref-A',st)}});
 const fixture={variant:'ideal-gas',basis:'mass',referenceId:'ref-A',state:base,components:[comp('A','0.25',base),comp('B','0.75',state(token('26,85','C',','),token('100','kPaa')))]};
 const ident=s=>typeof s==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,99}$/.test(s);
 function context(d){
  if(!d||!['ideal-gas','additive-liquid-volume'].includes(d.variant)||!['mass','mole'].includes(d.basis)||!Array.isArray(d.components)||d.components.length<2||d.components.length>10)throw Error('scope');
  const common=stateKey(d.state);if(common.phase!==(d.variant==='ideal-gas'?'gas':'liquid'))throw Error('state-phase');
  if(d.variant==='ideal-gas'&&!ident(d.referenceId))throw Error('reference');
  const ids=new Set(),properties=d.variant==='ideal-gas'?['molarMass','cp','h']:['molarMass','density'];
  const components=d.components.map(c=>{
   if(!ident(c.id)||ids.has(c.id))throw Error('component');ids.add(c.id);
   if(!same(stateKey(c.state),common))throw Error('component-state');
   const entries=properties.map(k=>{
    const p=c.properties?.[k];
    if(!p||!p.source||!ident(p.source.id)||!ident(p.source.revision)||typeof p.source.citation!=='string'||!p.source.citation.trim()||typeof p.source.reference!=='string'||!p.source.reference.trim())throw Error('source');
    if(!same(stateKey(p.state),common))throw Error('property-state');
    if(typeof p.si!=='number'||!Number.isFinite(p.si)||p.si!==0&&Math.abs(p.si)<2.2250738585072014e-308||k!=='h'&&p.si<=0)throw Error('property-value');
    if(k==='h'&&p.referenceId!==d.referenceId)throw Error('reference');
    return [k,{si:p.si===0?0:p.si,source:clone(p.source),referenceId:p.referenceId??null}];
   });
   return {id:c.id,properties:Object.fromEntries(entries)};
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  // Only for the proposed fixed-property composition comparison. Original
  // inputs, including lexical units and component order, remain separately.
  return {variant:d.variant,basis:d.basis,referenceId:d.referenceId??null,state:common,components};
 }
 const ctx=context(fixture);
 need(ctx.state.T18===(300n*S).toString()&&ctx.state.p18===(100000n*S).toString(),'base SI');
 const a=clone(fixture);a.components.reverse();need(same(context(a),ctx),'permutation');
 const b=clone(fixture);b.components[0].fraction.raw='0.5';b.components[1].fraction.raw='0.5';need(same(context(b),ctx),'composition-only');
 const c=clone(fixture);c.components[0].properties.h.si=-10001;need(!same(context(c),ctx),'property magnitude must be semantic');
 const d=clone(fixture);d.components[0].properties.h.source.revision='r2';need(!same(context(d),ctx),'revision semantic');
 const e=clone(fixture);e.state=state(token('301','K'));for(const q of e.components){q.state=clone(e.state);for(const p of Object.values(q.properties))p.state=clone(e.state)}need(!same(context(e),ctx),'state semantic');
 const negatives=[
  [x=>x.components[1].state.T=token('300.000000000000000001','K'),'component-state'],
  [x=>x.components[0].properties.cp.state.p=token('100000.000000000000000001','Paa'),'property-state'],
  [x=>x.components[0].state.p=token('0','barg'),'state-unit'],
  [x=>x.components[0].state.T=token('300','dK'),'state-unit'],
  [x=>x.components[0].state.T=token('0','K'),'state-domain'],
  [x=>x.components[0].state.T=token('-273.15','C'),'state-domain'],
  [x=>x.components[0].state.p=token('0','Paa'),'state-domain'],
  [x=>x.components[0].state.T=token('300,0','K'),'state-token'],
  [x=>x.components[0].state.T=token('3e999','K'),'state-probe-budget'],
  [x=>x.components[0].state.T=token('300.0000000000000000001','K'),'state-probe-budget'],
  [x=>x.components[0].properties.cp.state.phase='liquid','property-state'],
  [x=>delete x.components[0].properties.h.state,'state-phase'],
  [x=>x.components[0].properties.h.source.revision=1,'source'],
  [x=>x.components[0].properties.cp.source.citation='','source'],
  [x=>x.components[0].properties.h.referenceId='ref-B','reference'],
  [x=>x.components[0].properties.cp.si=-1,'property-value'],
  [x=>x.components[0].properties.cp.si=NaN,'property-value'],
  [x=>x.components[1].id='A','component']
 ];
 for(const [mut,want] of negatives){const x=clone(fixture);mut(x);let got;try{context(x)}catch(err){got=err.message}need(got===want,`wanted ${want}, got ${got}`)}
 need(Number('300.000000000000000001')===300&&Number('100000.000000000000000001')===100000,'binary64 collisions');
 const liq=clone(fixture);liq.variant='additive-liquid-volume';liq.referenceId=null;liq.state.phase='liquid';liq.components.forEach(x=>{x.state.phase='liquid';x.properties={molarMass:prop(.02,null,x.state),density:prop(800,null,x.state)}});need(context(liq).state.phase==='liquid','liquid');
 let generated=0;for(let i=1;i<=1000;i++){
  // exact integer centikelvin and Pa; independent C offset arithmetic.
  const centi=27316+i*13,pa=100000+i*137;
  const u=state(token(centi+'e-2','K'),token(String(pa),'Paa'));
  const v=state(token((centi-27315)+'e-2','C'),token(pa+'e-3','kPaa'));
  need(same(stateKey(u),stateKey(v)),'generated equivalent state');
  const w=clone(v);w.p.raw=(pa+1)+'e-3';need(!same(stateKey(u),stateKey(w)),'generated unequal pressure');generated++;
 }
 const report={stateNegatives:negatives.length,variants:2,semanticChecks:5,binary64Collisions:2,generatedEquivalentStates:generated,generatedDifferentStates:generated};
 if(!api)return report;
 const {getUnit,executeThermo,capture,availability,compareSnapshots,validatePayload,initialData,equal,exportJSON,exportCSV,merge,bytes}=api;
 for(const [id,[kind,scale,offset]] of Object.entries(units)){const u=getUnit(id);need(u.kind===kind&&u.scaleToSI===Number(scale)&&u.offsetToSI===Number(offset)/Number(S),'registry parity '+id)}
 // Actual existing accepted phase-6 T04 state method, not the advanced
 // T04 table interpolation or unimplemented T05. Synthetic values only.
 const raw={substance:'synthetic state A',source:'synthetic source r1',reference:'fixture-reference',phase:'gas',temperature:{value:300,unit:'K'},pressure:{value:100,unit:'kPaa'},density:{value:1,unit:'kgm3'},viscosity:{value:.01,unit:'mPas'},cp:{value:1,unit:'kJkgK'},enthalpy:{value:-10,unit:'kJkg'},confirmed:true};
 const result=executeThermo('T04',raw);need(['valid','warning'].includes(result.status),'actual existing T04 result');
 const snap=capture(result,raw,{rendered:'synthetic'},'0.0.0');need(availability(snap),'existing T04 available');
 need(snap.normalizedInputsSI.temperature===300&&snap.normalizedInputsSI.pressure===100000&&snap.originalInputs.source==='synthetic source r1'&&snap.outputsSI.enthalpy===-10000,'actual capture SI/provenance');
 const saved=clone(snap);raw.temperature.value=301;result.valuesSI.enthalpy=-9;need(equal(snap,saved),'capture isolated clone');
 let rejected=0;for(const r of [{...result,methodId:'T05'},{...result,status:'invalid'},{...result,methodVersion:'0.0.0'}]){try{capture(r,raw,{},'0.0.0')}catch{rejected++}}need(rejected===3,'capture rejection');
 // Shape-only synthetic probe, explicitly not a registered or saved method.
 const rec={id:'11111111-1111-4111-8111-111111111111',createdAt:1,updatedAt:1,label:'Synthetic T05 context probe',notes:'Not a scientific result',projectId:null,revisionParentId:null,snapshot:{...saved,methodId:'T05-dev-state-probe',methodTitle:'Synthetic schema probe only',methodVersion:'0.0.0',propertyDataset:null,originalInputs:clone(fixture),normalizedInputsSI:{context:ctx},outputsSI:{syntheticMarker:1},status:'warning',diagnostics:[{code:'synthetic',message:'Not an available method'}]}};
 const payload=initialData();payload.calculations.push(rec);
 need(validatePayload(payload)&&!availability(rec.snapshot),'shape only; unavailable');
 const rt=JSON.parse(exportJSON(rec)).record;need(equal(rt,rec)&&validatePayload({...payload,calculations:[rt]}),'JSON preserves context');
 const csv=exportCSV(rec);need(csv.includes('\"26,85\"')&&csv.includes('\"r1\"')&&csv.includes('\"'+ctx.state.T18+'\"'),'CSV preserves lexical and canonical context');
 const changed=clone(rec);changed.snapshot.originalInputs.components[0].properties.h.si=-10001;changed.snapshot.normalizedInputsSI.context=context(changed.snapshot.originalInputs);
 const prior=compareSnapshots(rec,changed);need(prior.some(r=>r.key==='syntheticMarker'),'existing comparator numeric-context counterexample');
 need(!same(rec.snapshot.normalizedInputsSI.context,changed.snapshot.normalizedInputsSI.context),'proposed semantic guard rejects');
 let conflict=false;try{merge(payload,{...payload,calculations:[changed]})}catch{conflict=true}need(conflict,'same ID conflict');
 need(equal(rec,rt),'original unchanged');
 return {...report,actualRegistryChecks:Object.keys(units).length,actualExistingT04CaptureChecks:4,captureRejections:rejected,syntheticSchemaExportContextChecks:7,existingComparatorCounterexample:true,snapshotBytes:bytes(rec.snapshot)};
}
console.log(JSON.stringify(review({getUnit,executeThermo,capture,availability,compareSnapshots,validatePayload,initialData,equal,exportJSON,exportCSV,merge,bytes}),null,2));

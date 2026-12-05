import {findAvailableMethod} from '../engineering/registry.js';
import {SOURCES,getUnit,toSI,UNITS} from '../engineering/units/registry.js';
import {VERSION as unitVersion} from '../engineering/units/quantities.js';
import {LIMITS,bytes,equal} from './workspace.js';
const archiveCommit=m=>m.candidateAcceptance?.commit??m.acceptedCommit;
function normalizeJSON(v){
 if(typeof v==='number')return Object.is(v,-0)?0:v;
 if(Array.isArray(v))return v.map(normalizeJSON);
 if(v!==null&&typeof v==='object')return Object.fromEntries(Object.entries(v).filter(([,x])=>x!==undefined).map(([k,x])=>[k,normalizeJSON(x)]));
 return v;
}
// Capture at calculation time, not by rereading potentially changed inputs.
export function capture(result,raw,display,engineVersion){
 const m=findAvailableMethod(result.methodId);
 if(!m||m.version!==result.methodVersion||!['valid','warning'].includes(result.status))throw Error('Alleen geldige resultaten van beschikbare methoden kunnen worden bewaard.');
 const refs=m.sourceRefs.map(s=>typeof s==='string'?{id:s,title:s,url:SOURCES[s]}:s);
 const ids=new Set();const scan=v=>{if(typeof v==='string'&&UNITS.some(u=>u.id===v))ids.add(v);else if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==='object')Object.values(v).forEach(scan);};scan(raw);scan(m.outputs??[]);scan(result.inputsSI?.inputUnits??[]);if(raw.context)ids.add('bara');if(raw.originalConditions){ids.add('bara');ids.add('C');}
 const unitDefinitions=UNITS.filter(u=>ids.has(u.id));
 const snap=normalizeJSON(structuredClone({methodId:m.id,methodTitle:m.title,methodVersion:m.version,methodCommit:archiveCommit(m),...(m.candidateAcceptance?{methodStatus:m.status,candidateAcceptance:m.candidateAcceptance}:{}),engineVersion,unitRegistryVersion:result.unitRegistryVersion??unitVersion,propertyDataset:null,validationReportId:m.validationReportId,methodArchive:'https://github.com/Gertjun/Chemical-Engineering-Toolbox/tree/'+archiveCommit(m),unitDefinitions,inputDefinitions:m.fields??null,
  originalInputs:raw,normalizedInputsSI:result.inputsSI,outputsSI:result.valuesSI,formulaSnapshot:m.formula,assumptions:m.assumptions,sourceRefs:refs,status:result.status,diagnostics:result.diagnostics??[],
  display:{...display,units:result.units??null,outputDefinitions:m.outputs??null}}));
 if(bytes(snap)>LIMITS.snapshotBytes)throw Error('Deze berekening is groter dan 200 kB; verklein de dataset voor opslag.');
 return snap;
}
export function unitResult(methodId,raw,value){
 const m=findAvailableMethod(methodId),context=raw.context??undefined;
 let inputSI=toSI(raw.value,raw.from,context),outputSI=toSI(value,raw.to,context);
 // Gauge SI remains relative Pa; also record absolute pressure separately.
 const fromGauge=getUnit(raw.from).kind==='pressureGauge',toGauge=getUnit(raw.to).kind==='pressureGauge';
 return {methodId,methodVersion:m.version,unitRegistryVersion:unitVersion,status:'valid',inputsSI:{value:inputSI,fromKind:getUnit(raw.from).kind,...(fromGauge?{absolutePressurePa:inputSI+context.referencePressurePa}:{}),...(raw.context?{context:raw.context}:{}),...(raw.parameter!==undefined?{parameter:raw.parameter,parameterKind:raw.parameterKind}:{}),...(raw.source?{source:raw.source,target:raw.target,confirmed:raw.confirmed}:{} )},valuesSI:{value:outputSI,...(toGauge?{absolutePressurePa:outputSI+context.referencePressurePa}:{})},diagnostics:[],units:{outputKind:getUnit(raw.to).kind,originalOutputUnit:raw.to}};
}
export function availability(s){
 const m=findAvailableMethod(s.methodId);
 return !!m&&m.version===s.methodVersion&&archiveCommit(m)===s.methodCommit&&(m.candidateAcceptance?s.methodStatus===m.status&&equal(s.candidateAcceptance,m.candidateAcceptance):s.methodStatus===undefined)&&s.unitRegistryVersion===unitVersion&&s.propertyDataset===null;
}
// Strict comparability: no vector, property/context, unit semantics, or definition assumptions.
export function compareSnapshots(a,b){
 const x=a.snapshot,y=b.snapshot;
 if(x.methodId!==y.methodId||x.methodStatus!==y.methodStatus||!equal(x.candidateAcceptance??null,y.candidateAcceptance??null)||x.methodVersion!==y.methodVersion||x.methodCommit!==y.methodCommit||x.unitRegistryVersion!==y.unitRegistryVersion||!equal(x.propertyDataset,y.propertyDataset)||!equal(x.unitDefinitions,y.unitDefinitions)||!equal(x.display.units,y.display.units)||!equal(x.display.outputDefinitions,y.display.outputDefinitions)||!equal(x.formulaSnapshot,y.formulaSnapshot)||!equal(x.assumptions,y.assumptions)||!equal(x.sourceRefs,y.sourceRefs))throw Error('Andere methodeversie, bron of uitvoerbasis; alleen afzonderlijk raadplegen.');
 // General results can depend on semantic choices or different component/stream sets.
 // Compare only scalar outputs when nonnumeric input context is identical.
 const context=v=>Array.isArray(v)?v.map(context):v!==null&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,val])=>[k,context(val)])):typeof v==='number'?'#number':v;
 if(!equal(context(x.originalInputs),context(y.originalInputs)))throw Error('Andere invoerstructuur of semantische context; vergelijking geblokkeerd.');
 const rows=[];
 for(const k of Object.keys(x.outputsSI)){
  const v=x.outputsSI[k],w=y.outputsSI[k];if(typeof v==='number'&&typeof w==='number'){
   const difference=w-v;if(!Number.isFinite(difference))throw Error('Verschil buiten numeriek bereik.');
   rows.push({key:k,a:v,b:w,difference});
  }
 }
 if(!rows.length)throw Error('Geen vergelijkbare scalaire uitkomsten.');
 return rows;
}
export function exportJSON(record){return JSON.stringify({format:'chemical-engineering-toolbox-snapshot',version:1,record},null,2);}
function cell(v){
 let s=String(v??'');
 // Prefix spreadsheet formula/control prefixes even after whitespace. Text cells only;
 // numbers are passed separately so genuine negative numeric results remain numeric.
 if(typeof v!=='number'&&(/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/.test(s)||/^[\s]*[\u0000-\u001f]/.test(s)))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
export function exportCSV(record){
 const rows=[['veld','waarde'],['snapshot ID',record.id],['label',record.label],['project ID',record.projectId??''],['notities',record.notes],['revisieouder',record.revisionParentId??''],['createdAt epoch ms',record.createdAt]];
 function visit(v,path){if(v!==null&&typeof v==='object'){for(const [k,val] of Object.entries(v))visit(val,path+'.'+k);}else rows.push([path,v]);}
 visit(record.snapshot,'snapshot');
 return rows.map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';
}

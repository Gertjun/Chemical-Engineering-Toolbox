import * as c from './calculations.js';
import {parseCSV,column,normalizeNumber} from './csv.js';
import {getUnit,UNITS} from '../../units/registry.js';
import {VERSION as unitVersion,UnitError,fail,parseNumber,finite} from '../../units/quantities.js';
const source={
 DESC:{title:'NIST StRD, Univariate Summary Statistics',url:'https://www.itl.nist.gov/div898/strd/univ/backgroundinfo.html'},
 INT:{title:'NIST DLMF §3.3(i) two-point Lagrange interpolation',url:'https://dlmf.nist.gov/3.3'},
 OLS:{title:'NIST StRD, Linear Regression',url:'https://www.nist.gov/itl/sed/statistical-reference-datasets/strd-background-information/linear-regression'},
 GUM:{title:'JCGM 100:2008 §§5–6, equations 10, 13, 16',url:'https://doi.org/10.59161/JCGM100-2008E'},
 TN:{title:'NIST TN1297 Appendix A, Eq A-3',url:'https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-appendix-law-propagation-uncertainty'},
 CAP:{title:'NIST e-Handbook 6.1.6 capability',url:'https://www.itl.nist.gov/div898/handbook/pmc/section1/pmc16.htm'},
 STABLE:{title:'NIST e-Handbook 3.4.5 assessing stability',url:'https://itl.nist.gov/div898/handbook/ppc/section4/ppc45.htm'},
 IMR:{title:'NIST e-Handbook 6.3.2.2 individuals',url:'https://itl.nist.gov/div898/handbook/pmc/section3/pmc322.htm'},
 XBAR:{title:'NIST e-Handbook 6.3.2.1 Xbar/R factors',url:'https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc321.htm'},
 D2:{title:'Minitab Normal Capability Analysis, d2 expected range',url:'https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/capability-analysis/how-to/capability-analysis/normal-capability-analysis/methods-and-formulas/methods/'},
 CSV:{title:'RFC 4180 §2, CSV format',url:'https://www.rfc-editor.org/rfc/rfc4180.html'}
};
const def=(id,title,refs,formula,assumptions)=>Object.freeze({id,title,category:'statistics',version:c.VERSION,status:'accepted',acceptedCommit:'ee825afc159038fc1b7152e00c6b9cf308aced27',sourceRefs:Object.freeze(refs.map(id=>Object.freeze({id,...source[id]}))),formula,assumptions,validationReportId:'phase-7-statistics'});
export const STATISTICS_METHODS=Object.freeze([
 def('S07','CSV / handmatige gegevensinvoer',['CSV'],'Expliciete kolomselectie → SI','UTF-8; scheidingsteken, decimaalnotatie, kopregel en eenheden expliciet; geen automatische ontbrekende-waardevervanging. Alleen tijdelijk geheugen.'),
 def('S01','Beschrijvende statistiek',['DESC'],'Gemiddelde, mediaan, kwartielen, s² of σ²','Steekproef of populatie expliciet. Kwartielen: lineaire interpolatie (type 7). Geen verdelingsaanname.'),
 def('S02-linear','Lineaire regressie',['OLS'],'y = b0 + b1 x; gecentreerde QR','Ongewogen, intercept, ten minste drie paren; voorspellen uitsluitend binnen meetbereik. Residuele standaardafwijking en standaardfouten veronderstellen passend model.'),
 def('S02-interpolate','Lineaire interpolatie',['INT'],'y = y1 + (y2−y1)(x−x1)/(x2−x1)','X strikt stijgend, geen dubbele waarden, niet extrapoleren.'),
 def('S04','Gecombineerde meetonzekerheid',['GUM','TN'],'u_c² = cᵀ Cov c; U = k u_c','Eerste orde, maximaal tien invoergrootheden, coherente SI-standaardonzekerheden (geen absolute temperatuur), gevoeligheden in SI-uitvoer/SI-invoer. Expliciete onafhankelijkheid of volledige correlatiematrix.'),
 def('S06-imr','Regelkaart I-MR',['IMR','XBAR'],'MR_i=|x_i−x_(i−1)|; σ=MR̄/1,128','Chronologische data, eerste baselinepunten vast, geen verwijdering of herberekening op monitoringdata. Alleen strikt buiten grenzen als signaal.'),
 def('S06-xbar','Regelkaart X̄-R',['XBAR','D2'],'X̄-grenzen = X̄̄ ± A2 R̄; R-grenzen = D3/4 R̄','Rationele opeenvolgende subgroepen 2–10 gelijke omvang, baseline vast, normale onafhankelijke variatie aangenomen. Alleen buiten-grensregel.'),
 def('S05','Procescapabiliteit Cp/Cpk',['CAP','STABLE','IMR','XBAR','D2'],'Cp=(USL−LSL)/(6σ); Cpk=min(Cpu,Cpl)','Within-sigma uit I-MR of X̄-R-baseline. >100 waarnemingen én ≥25 baselinepunten/subgroepen; geen signalen; onafhankelijke beoordeling stabiliteit, normaliteit en onafhankelijkheid expliciet vereist.')
]);
export const DATA_UNITS=Object.freeze([['1','Dimensieloos / 1'],...UNITS.filter(u=>u.kind!=='pressureGauge').map(u=>[u.id,u.symbol])]);
export const UNCERTAINTY_UNITS=Object.freeze(DATA_UNITS.filter(([id])=>id==='1'||(getUnit(id).scaleToSI===1&&getUnit(id).offsetToSI===0&&!['temperatureAbsolute','pressureAbsolute','pressureGauge'].includes(getUnit(id).kind))));
export function siLabel(id){
 if(id==='1')return '1';
 const u=getUnit(id),base=UNITS.find(v=>v.kind===u.kind&&v.scaleToSI===1&&v.offsetToSI===0);
 if(!base)fail('unit','Geen coherente SI-eenheid voor '+u.kind);
 return base.symbol;
}
function siUnit(id){
 if(id==='1')return;
 const u=getUnit(id);
 if(u.scaleToSI!==1||u.offsetToSI!==0||['temperatureAbsolute','pressureAbsolute','pressureGauge'].includes(u.kind))fail('unit','Onzekerheid vereist coherente SI-verschileenheid (bij temperatuur ΔK), geen offset of schaalfactor.');
}
function checkAll(v){if(typeof v==='number')finite(v);else if(Array.isArray(v))v.forEach(checkAll);else if(v&&typeof v==='object')Object.values(v).forEach(checkAll);}
const number=(raw,id)=>parseNumber(raw[id],raw.decimal);
export function executeStatistics(id,raw){
 const method=STATISTICS_METHODS.find(m=>m.id===id);
 if(!method)return {status:'unavailable',diagnostics:[{code:'method',message:'Onbekende methode.'}]};
 try{
  if(!raw||!['.',','].includes(raw.decimal)||raw.delimiter===raw.decimal)fail('csv','Scheidingsteken en decimaalteken moeten verschillen.');
  const dataset=parseCSV(raw.csv,{delimiter:raw.delimiter,header:raw.header});
  let inputsSI,r,units;
  if(id==='S04'){
   if(dataset.names.length!==3||dataset.rows.length>10)fail('rows','S04: precies drie kolommen (SI-unit-ID, u, c), 1–10 rijen.');
   siUnit(raw.outputUnit);const output=siLabel(raw.outputUnit);
   const inputUnits=dataset.rows.map(row=>{const unit=row[0].trim();siUnit(unit);return unit;});
   const u=dataset.rows.map(row=>parseNumber(row[1],raw.decimal));
   const sensitivity=dataset.rows.map(row=>parseNumber(row[2],raw.decimal));
   inputsSI={u,sensitivity,inputUnits,outputUnit:raw.outputUnit,mode:raw.correlationMode,coverage:number(raw,'coverage'),confirmed:raw.confirmed,source:raw.evidence};
   if(raw.correlationMode==='correlated'){
    const matrix=parseCSV(raw.matrix,{delimiter:raw.delimiter,header:false});
    inputsSI.correlation=matrix.rows.map(row=>row.map(v=>parseNumber(v,raw.decimal)));
   }
   units={output,inputUnits:inputUnits.map(siLabel)};
   r=c.uncertainty(inputsSI);
  }else{
   const values=column(dataset,raw.xColumn,raw.xUnit,raw.decimal);
   units={x:siLabel(raw.xUnit)};
   inputsSI={values,unit:raw.xUnit,selectedColumn:raw.xColumn,columnName:dataset.names[raw.xColumn]};
   if(id==='S07')r={status:'valid',values:{n:values.length,columns:dataset.names.length,selectedColumn:dataset.names[raw.xColumn],preview:values.slice(0,10)},warnings:[]};
   if(id==='S01'){inputsSI.basis=raw.basis;r=c.describe(inputsSI);}
   if(id.startsWith('S02')){
    if(raw.xColumn===raw.yColumn)fail('column','Kies twee verschillende kolommen.');
    const y=column(dataset,raw.yColumn,raw.yUnit,raw.decimal);
    units.y=siLabel(raw.yUnit);
    const target=normalizeNumber(raw.target,raw.xUnit,raw.decimal);
    inputsSI={x:values,y,target,xUnit:raw.xUnit,yUnit:raw.yUnit,xColumn:raw.xColumn,yColumn:raw.yColumn};
    r=id==='S02-linear'?c.regression(inputsSI):c.interpolate(inputsSI);
   }
   if(id.startsWith('S06')||id==='S05'){
    const mode=id==='S06-imr'?'imr':id==='S06-xbar'?'xbar':raw.chartMode;
    Object.assign(inputsSI,{mode,baseline:number(raw,'baseline'),subgroupSize:mode==='xbar'?number(raw,'subgroupSize'):1,confirmed:raw.confirmed});
    if(id==='S05'){
     Object.assign(inputsSI,{lsl:normalizeNumber(raw.lsl,raw.xUnit,raw.decimal),usl:normalizeNumber(raw.usl,raw.xUnit,raw.decimal),stable:raw.stable,evidence:raw.evidence});
     r=c.capability(inputsSI);
    }else r=c.controlChart(inputsSI);
   }
  }
  checkAll(r.values);return {status:r.status,methodId:id,methodVersion:method.version,unitRegistryVersion:unitVersion,inputsSI,valuesSI:r.values,units,diagnostics:r.warnings.map(message=>({code:'statistics-warning',message})),references:method.sourceRefs};
 }catch(e){if(!(e instanceof UnitError))throw e;return {status:'invalid',methodId:id,methodVersion:method.version,diagnostics:[{code:e.code,message:e.message}]};}
}

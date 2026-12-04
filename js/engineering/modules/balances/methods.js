import * as calc from './calculations.js';
import {toSI,fromSI,getUnit} from '../../units/registry.js';
import {fail,UnitError,finite} from '../../units/quantities.js';
const n=(id,label,kind,units)=>({id,label,type:'number',kind,units});
const raw=(id,label)=>({id,label,type:'number'});
const txt=(id,label)=>({id,label,type:'text'});
const choice=(id,label,options)=>({id,label,type:'choice',options});
const check=(id,label)=>({id,label,type:'check'});
const table=(id,label,fields,min=2)=>({id,label,type:'rows',fields,min,max:20});
const mass=['kg','g','t','lbm'],flow=['kgs','kgh','th','lbh'],amount=['mol','kmol','mmol'],molarFlow=['mols','kmolh'],frac=['pctw','w','ppmw'],mf=['pctx','x','ppmx'];
const src={
 MBD:['LearnChemE Component Balances','https://learncheme.com/quiz-yourself/interactive-self-study-modules/isothermal-cstr/isothermal-cstr-summary/'],
 PURGE:['LearnChemE Purge Stream','https://learncheme.com/quiz-yourself/interactive-self-study-modules/purge-stream-in-a-system-with-recycle/purge-stream-in-a-system-with-recycle-summary/'],
 ELEMENTS:['IUPAC Periodic Table','https://iupac.org/what-we-do/periodic-table-of-elements/'],
 MB:['CSU Material Balances','https://www.engr.colostate.edu/CBE101/topics/material_balances.html'],
 MIX:['LearnChemE Mass/Energy Balances','https://learncheme.com/screencasts/mass-energy-balances/'],
 MOIST:['FAO Moisture Content','https://www.fao.org/4/s1250e/S1250E0u.htm'],
 COMP:['CSU Process Variables','https://www.engr.colostate.edu/CBE101/topics/process_variables.html'],
 RXN:['IUPAC extent of reaction','https://goldbook.iupac.org/terms/view/E02283'],
 PERF:['LearnChemE Chemical Reactions','https://learncheme.com/quiz-yourself/interactive-self-study-modules/chemical-reactions/chemical-reactions-summary/'],
 REC:['LearnChemE Reactor with Recycle','https://learncheme.com/simulations/mass-energy-balances/reactor-with-recycle/'],
 HEAT:['Engineering LibreTexts §4.2','https://eng.libretexts.org/Bookshelves/Chemical_Engineering/Foundations_of_Chemical_and_Biological_Engineering_I_(Verret_Qiao_Barghout)/04%3A_Energy_Balances/4.02%3A_Phase_Change_and_Heat_Capacity'],
 EFF:['US DOE FEMP Energy Efficiency','https://www.energy.gov/cmei/femp/articles/take-five-what-energy-efficiency']
};
const out=(id,label,unit)=>({id,label,unit});
const group=(id,label,columns)=>({id,label,columns});
const def=(id,title,sourceRefs,formula,assumptions,fields,outputs,calculate)=>({id,title,category:'balances',version:calc.VERSION,status:'implemented',sourceRefs:sourceRefs.map(key=>({id:key,title:src[key][0],url:src[key][1]})),formula,assumptions,fields,outputs,calculate,validationReportId:'phase-3-balances'});
const entries=[
def('B01','Massa- en componentbalans',['MB','MBD','MIX'],'r = in − uit + generatie − consumptie − accumulatie','Alle componenten in kg/s; stationair of gemeten accumulatiesnelheid. Controleer gemeten stromen of bereken per component de onbekende uitstroom/accumulatie. Geen algemene stelseloplosser.',[
 choice('mode','Balansmodus',[['steady','Stationair'],['transient','Niet-stationair']]),
 choice('solve','Balansdoel',[['check','Controleer gemeten balans'],['outlet','Bereken uitstroom'],['accumulation','Bereken accumulatie (niet-stationair)']]),
 table('components','Componenten',[txt('name','Component'),n('input','In','massFlow',flow),{...n('output','Uit','massFlow',flow),unless:['solve','outlet']},n('generation','Generatie','massFlow',flow),n('consumption','Consumptie','massFlow',flow),{...n('accumulation','Accumulatie','massFlow',flow),when:['mode','transient'],unless:['solve','accumulation']}],1)
],[out('massResidual','Totale massarest','kgs'),out('reactionResidual','Reactiemassarest','kgs'),group('total','Totale stromen',[out('input','In','kgs'),out('output','Uit','kgs'),out('generation','Generatie','kgs'),out('consumption','Consumptie','kgs'),out('accumulation','Accumulatie','kgs'),out('residual','Componentrest','kgs')]),group('components','Componentbalansen',[out('name','Component'),out('output','Uit','kgs'),out('accumulation','Accumulatie','kgs'),out('residual','Rest','kgs'),out('closed','Sluit')])],calc.componentBalance),
...['mass','massFlow'].flatMap(basis=>{
 const u=basis==='mass'?mass:flow,si=basis==='mass'?'kg':'kgs',label=basis==='mass'?'batch':'massastroom';
 return [
 def('B02-mix-'+basis,'Mengen ('+label+')',['MB','MIX'],'w = Σ(mᵢwᵢ) / Σmᵢ','Eén gekozen component plus overige stoffen; geen volumeadditiviteit.',[table('streams','Ingaande stromen',[n('mass','Hoeveelheid',basis,u),n('fraction','Massafractie','massFraction',frac)])],[out('total','Totaal',si),out('solute','Component',si),out('solvent','Overig',si),out('fraction','Massafractie','pctw')],calc.mix),
 def('B02-dilute-'+basis,'Verdunnen ('+label+')',['MB','MIX'],'m_add = m w₁/w₂ − m','Toevoegen van zuiver oplosmiddel; geen volumeadditiviteit.',[n('mass','Beginhoeveelheid',basis,u),n('initial','Beginmassafractie','massFraction',frac),n('target','Doelmassafractie','massFraction',frac)],[out('added','Oplosmiddel toevoegen',si),out('total','Totaal',si),out('solute','Component',si),out('fraction','Doelmassafractie','pctw')],calc.dilute)
 ];
}),
def('B03','Vochtgehalte en droge stof',['MOIST'],'d = w/(1−w); w = d/(1+d)','Water en droge stof, geen andere vluchtige componenten; droge basis mag boven 100% liggen.',[n('mass','Natte massa','mass',mass),choice('basis','Vochtbasis',[['wet','Nat (water/natte massa)'],['dry','Droog (water/droge massa)']]),{...raw('content','Vochtgehalte (%)'),factor:0.01}],[out('wet','Vocht op natte basis','pctw'),{...out('dry','Vocht op droge basis'),factor:100,suffix:'% db'},out('water','Water','kg'),out('solids','Droge stof','kg')],calc.moisture),
def('B04','Massa- en molaire samenstelling',['COMP'],'xᵢ = (wᵢ/Mᵢ)/Σ(w/M); wᵢ = xᵢMᵢ/Σ(xM)','Alle componenten bekend; som fracties = 100%; molmassa per component zelf invoeren.',[choice('basis','Invoerbasis',[['mass','Massafractie'],['mole','Molfractie']]),table('components','Componenten',[txt('name','Component'),{...raw('fraction','Fractie (%)'),factor:0.01},n('molarMass','Molmassa','molarMass',['gmol','kgmol','kgkmol'])])],[out('molarMass','Mengselmolmassa','gmol'),out('inputClosure','Invoerrest'),group('components','Samenstelling',[out('name','Component'),out('massFraction','Massa-%','pctw'),out('moleFraction','Mol-%','pctx')])],calc.composition),
def('B05','Reactiestoichiometrie',['RXN','MIX','ELEMENTS'],'nᵢ = nᵢ₀ + νᵢ ξ; ξmax = min(nᵢ₀/−νᵢ)','Eén voorwaartse neutrale reactie; simpele molecuulformules zonder haakjes, lading of hydraten. Elementbehoud ≠ chemische haalbaarheid.',[{...raw('fractionOfMaximum','Fractie maximale reactieomzetting (%)'),factor:0.01},table('species','Reactanten, producten en inert',[txt('name','Naam'),txt('formula','Formule'),raw('coefficient','Stoichiometrie (− reactant, + product, 0 inert)'),n('feed','Beginhoeveelheid','amount',amount)])],[out('maximum','Maximale reactievoortgang','mol'),out('extent','Reactievoortgang','mol'),out('limiting','Limiterende component(en)'),group('species','Stoffen',[out('name','Naam'),out('formula','Formule'),out('feed','In','mol'),out('change','Verandering','mol'),out('outlet','Uit','mol')])],calc.stoichiometry),
...['amount','mass'].map(basis=>{
 const u=basis==='amount'?amount:mass,si=basis==='amount'?'mol':'kg';
 return def('B06-'+basis,'Conversie, selectiviteit en opbrengst ('+(basis==='amount'?'molbasis':'massabasis')+')',['RXN','PERF'],'X = reacted/feed; S = D/reacted; Y = D/feed','Netto producten, één reactant als basis. Factor = hoeveelheid reactant-equivalent per eenheid product op dezelfde basis. Selectiviteit is fractie van gereageerde reactant-equivalenten, niet productratio.',[
 n('feed','Reactant in',basis,u),n('outlet','Reactant uit',basis,u),n('desired','Gewenst product netto',basis,u),n('undesired','Nevenproduct netto',basis,u),raw('desiredFactor','Equivalentfactor gewenst'),raw('undesiredFactor','Equivalentfactor nevenproduct')
 ],[out('reacted','Gereageerde reactant',si),{...out('conversion','Conversie'),factor:100,suffix:'%'},{...out('selectivity','Selectiviteit (equivalentbasis)'),factor:100,suffix:'%'},{...out('yieldFraction','Opbrengst (feedbasis)'),factor:100,suffix:'%'},out('desiredUndesiredRatio','Gewenst/nevenproduct equivalentratio'),out('unaccounted','Niet-toegekende reactant-equivalenten',si)],calc.performance);
}),
def('B07','Recirculatie, purge en bypass',['REC','MIX','PURGE'],'I = F(1−b) / [X+(1−X)((1−r)+rp)]','Stationair, één gevolgde component. r = fractie ongereageerd naar recycle/purge-splitter; p = purge van die stroom; bypass van verse feed komt bij uitgaande stroom. Geen totale productmassastroom.',[
 n('fresh','Verse componentstroom','molarFlow',molarFlow),{...raw('bypass','Bypassfractie verse feed (%)'),factor:0.01},{...raw('conversion','Reactieconversie per passage (%)'),factor:0.01},{...raw('recovery','Terugwinning ongereageerde component (%)'),factor:0.01},{...raw('purge','Purgefractie teruggewonnen component (%)'),factor:0.01}
],[out('inlet','Reactorinlaat','mols'),out('reacted','Gereageerde component','mols'),out('unreacted','Ongereageerd na reactor','mols'),out('returned','Recirculatie','mols'),out('purged','Purge','mols'),out('bypassFlow','Bypass','mols'),out('productFlow','Ongereageerde component uit systeem (incl. bypass)','mols'),out('residual','Externe balansrest','mols'),out('internalResidual','Interne balansrest','mols'),out('loss','Netto afvoerfractie')],calc.recycle),
def('B08-sensible','Sensibele warmte',['HEAT'],'Q = m cₚ ΔT','Constante druk, constante/gemiddelde geldige cp, geen faseovergang, asarbeid of andere effecten. Positief naar proces, negatief eruit.',[
 n('mass','Massa','mass',mass),n('cp','Soortelijke warmte cp','specificHeat',['JkgK','kJkgK']),n('deltaT','Temperatuurverschil (eind − begin)','temperatureDifference',['dK','dC','dF']),check('confirmed','Bevestig toepasselijke cp, constante druk en geen faseovergang of overige effecten.')
],[out('heat','Warmte','kJ'),out('specificHeatChange','Specifieke enthalpieverandering','kJkg')],calc.sensible),
def('B08-latent','Latente warmte',['HEAT'],'Q = m Δh_fase','Gegeven faseovergangsenthalpie bij passende druk/temperatuur; signed (negatief bij warmteafvoer). Geen andere effecten.',[
 n('mass','Massa die fase verandert','mass',mass),n('enthalpy','Faseovergangsenthalpie (signed)','specificEnergy',['kJkg','Jkg']),check('confirmed','Bevestig geldige faseovergangsenthalpie en toepasselijke druk/temperatuur.')
],[out('heat','Warmte','kJ'),out('specificHeatChange','Specifieke enthalpieverandering','kJkg')],calc.latent),
def('B09-batch','Verwarmings-/koelvermogen (batch)',['HEAT','EFF'],'P = Q/t; capaciteit = |P|/η','Gemiddeld thermisch vermogen; η is overdrachtsfractie, geen COP. Geen elektrisch koelvermogen.',[
 n('heat','Proceswarmte (signed)','energy',['kJ','J','MJ','kWh']),n('time','Tijdsduur','time',['min','s','h']),{...raw('efficiency','Thermische overdrachtsfractie (%)'),factor:0.01}
],[out('duty','Netto procesvermogen','kW'),out('thermalCapacity','Benodigde thermische capaciteit','kW')],calc.batchPower),
def('B09-flow','Verwarmings-/koelvermogen (continu)',['HEAT','EFF'],'P = ṁ Δh; capaciteit = |P|/η','Stationaire massastroom; η overdrachtsfractie, geen COP. Geen elektrisch koelvermogen.',[
 n('massFlow','Massastroom','massFlow',flow),n('enthalpy','Specifieke enthalpieverandering (signed)','specificEnergy',['kJkg','Jkg']),{...raw('efficiency','Thermische overdrachtsfractie (%)'),factor:0.01}
],[out('duty','Netto procesvermogen','kW'),out('thermalCapacity','Benodigde thermische capaciteit','kW')],calc.flowPower)
];
function freeze(value){if(value&&typeof value==='object'){for(const v of Object.values(value))freeze(v);Object.freeze(value);}return value;}
export const BALANCE_METHODS=freeze(entries);
function normalize(fields,raw,root=raw){
 if(!raw||typeof raw!=='object')fail('input','Invoer ontbreekt.');
 const result={};
 for(const f of fields){
  if(f.when&&root[f.when[0]]!==f.when[1]||f.unless&&root[f.unless[0]]===f.unless[1])continue;
  const v=raw[f.id];
  if(f.type==='rows'){
   if(!Array.isArray(v)||v.length<f.min||v.length>f.max)fail('rows','Ongeldig aantal rijen.');
   result[f.id]=Array.from(v,r=>normalize(f.fields,r,root));
  }else if(f.type==='number'){
   if(f.units){
    if(!v||!f.units.includes(v.unit)||getUnit(v.unit).kind!==f.kind)fail('unit','Ongeldige eenheid: '+f.label);
    result[f.id]=toSI(v.value,v.unit);
   }else{finite(v);result[f.id]=finite(v*(f.factor??1));if(v!==0&&result[f.id]===0)fail('underflow','Getal buiten numeriek bereik.');}
  }else if(f.type==='choice'){
   if(!f.options.some(([key])=>key===v))fail('input','Kies '+f.label);
   result[f.id]=v;
  }else if(f.type==='text'){
   if(typeof v!=='string'||!v.trim())fail('input','Vul '+f.label+' in.');
   result[f.id]=v.trim();
  }else if(f.type==='check'){if(typeof v!=='boolean')fail('input','Bevestiging ontbreekt.');result[f.id]=v;}
 }
 return result;
}
function verify(v){if(typeof v==='number')finite(v);else if(Array.isArray(v))v.forEach(verify);else if(v&&typeof v==='object')Object.values(v).forEach(verify);}
export function executeBalance(id,raw){
 const method=BALANCE_METHODS.find(m=>m.id===id);
 if(!method)return {status:'unavailable',diagnostics:[{code:'method',message:'Onbekende methode.'}]};
 try{const inputsSI=normalize(method.fields,raw);const r=method.calculate(inputsSI);verify(r.values);
 return {status:r.status,methodId:id,methodVersion:method.version,unitRegistryVersion:'1.0.0',inputsSI,valuesSI:r.values,diagnostics:r.warnings.map(message=>({code:'balance-warning',message})),references:method.sourceRefs};
 }catch(e){if(!(e instanceof UnitError))throw e;return {status:'invalid',methodId:id,methodVersion:method.version,diagnostics:[{code:e.code,message:e.message}]};}
}
export function displayValue(value,output){
 if(value===null)return {value:'Niet gedefinieerd',symbol:''};
 if(typeof value==='boolean')return {value:value?'Ja':'Nee',symbol:''};
 if(Array.isArray(value))return {value:value.join(', '),symbol:''};
 if(typeof value!=='number')return {value:String(value),symbol:''};
 // Signed component changes/accumulation and residuals have physical signed semantics.
 const u=output.unit?getUnit(output.unit):null;
 if(u&&['mass','amount'].includes(u.kind)&&value<0)return {value:value/u.scaleToSI,symbol:u.symbol};
 return {value:u?fromSI(value,u.id):value*(output.factor??1),symbol:u?.symbol??output.suffix??''};
}

import {savePanel,favoriteButton,templatePicker} from './workspace.js';
import {unitResult} from '../domain/snapshots.js';
import {h} from '../core/dom.js';
import {KINDS,parseNumber,UnitError,VERSION} from '../engineering/units/quantities.js';
import {unitsFor,getUnit,convert,toSI,SOURCES} from '../engineering/units/registry.js';
import {CONTEXT_PAIRS,convertContext,convertGas} from '../engineering/units/context.js';
const field=(label,control)=>{control.setAttribute('aria-label',label);return h('label',{class:'field'},h('span',{},label),control);};
const option=(id,label)=>h('option',{value:id},label);
const select=(options)=>h('select',{},options.map(([id,label])=>option(id,label)));
const num=()=>h('input',{type:'text',inputmode:'decimal',autocomplete:'off',spellcheck:'false'});
const unitOptions=k=>unitsFor(k).map(u=>[u.id,u.symbol]);
function options(el,rows){el.replaceChildren(...rows.map(([id,label])=>option(id,label)));}
function format(v,decimal,digits){return new Intl.NumberFormat(decimal===','?'nl-NL':'en-US',{useGrouping:false,maximumSignificantDigits:digits,notation: v!==0&&(Math.abs(v)<1e-4||Math.abs(v)>=1e7)?'scientific':'standard'}).format(v);}
export function renderUnits(root,ctx,methodId){
 const mode=select([['direct','Directe eenheden'],['context','Met stofgegevens'],['gas','Gasvolume / gasvolumestroom']]);
 mode.dataset.uxMethodSelect='true';mode.value=({'unit-conversion':'direct','context-conversion':'context','gas-volume-conversion':'gas'})[methodId]??'direct';
 const decimal=select([[',','Komma (NL)'],['.','Punt (EN)']]);
 const digits=select([['3','3'],['4','4'],['6','6'],['9','9']]);digits.value='4';
 const body=h('div',{class:'stack'}),result=h('div',{class:'toolbox-panel','aria-live':'polite'});
 const shell=h('section',{class:'toolbox-panel stack ux-calculator','aria-label':'Eenhedencalculator'},h('h2',{},'Eenhedencalculator'),
  field('Conversietype',mode),h('div',{class:'field-row'},field('Decimaalnotatie',decimal),field('Max. significante cijfers',digits)),h('div',{class:'ux-calculator-columns'},body,result),
  h('details',{},h('summary',{},'Bronnen en beperkingen'),
   h('p',{},'Register '+VERSION+'. SI als interne basis. Afronding is alleen presentatie, geen opgave van meetonzekerheid. Geen automatische opslag.'),
   h('p',{},'Bronnen: BIPM SI Brochure; NIST SP 811; NIST gasflow en compressibiliteit; IUPAC definities.'),
   ...Object.entries(SOURCES).map(([id,url])=>h('p',{},h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},id))),
   h('p',{},'Niet gebruiken voor definitieve veiligheidskritische dimensionering.')));
 root.append(shell);
 const read=el=>parseNumber(el.value,decimal.value);
 let recalc=()=>{},captureRaw=()=>{},loadRaw=()=>{},templateOrigin=null,lastDisplay=null;
 function display(fn,formula,unit,contextText){
  try{
   const y=fn(),shown=format(y,decimal.value,Number(digits.value))+' '+unit(),methodId=mode.value==='direct'?'unit-conversion':mode.value==='context'?'context-conversion':'gas-volume-conversion';
   let raw=null,saveError=null;try{if(ctx)raw=captureRaw();}catch(e){saveError=e.message;}
   // The input and subsequent blur/change event can describe exactly the same calculation.
   // Preserve the expanded save panel and its edited metadata in that case.
   const signature=JSON.stringify([mode.value,raw,shown,y,decimal.value,digits.value,formula(),contextText(),templateOrigin,saveError]);
   if(signature===lastDisplay&&result.childElementCount)return;
   lastDisplay=signature;
   result.replaceChildren(h('h3',{},'Resultaat'),h('output',{class:'unit-result','data-unit-result':'true'},shown),h('p',{},formula()),h('p',{},contextText()));
   if(ctx)try{if(saveError)throw Error(saveError);result.append(savePanel(ctx,unitResult(methodId,raw,y),raw,{digits:Number(digits.value),decimal:decimal.value,outputText:shown,outputValue:y,outputUnit:raw.to,rendered:[{label:'Uitkomst',value:shown}]},templateOrigin));}catch(e){result.append(h('p',{},'Dit resultaat kan niet worden bewaard: '+e.message));}
  }catch(e){lastDisplay=null;result.replaceChildren(h('h3',{},'Geen resultaat'),h('p',{role:'status',class:'form-error','data-unit-error':'true'},e instanceof UnitError?e.message:'Berekening niet beschikbaar.'));}
 }
 function setup(){
  lastDisplay=null;
  body.replaceChildren();result.replaceChildren();
  const value=num(),from=select([]),to=select([]),extra=h('div',{class:'stack'});
  let kind,parameter,source,target,confirmed,gasBasis,pressure;
  const unitRows=(a,b)=>{options(from,unitOptions(a));options(to,unitOptions(b));if(a===b&&to.options.length>1)to.selectedIndex=1;};
  if(mode.value==='direct'){
   kind=select(Object.entries(KINDS).filter(([id])=>unitsFor(id).length&&id!=='pressureGauge').map(([id,k])=>[id,k.label]));
   function update(){
    const k=kind.value;
    if(k==='pressureAbsolute'){
      const all=[...unitOptions('pressureAbsolute'),...unitOptions('pressureGauge')];options(from,all);options(to,all);to.selectedIndex=2;
    }else unitRows(k,k);
    updatePressure();
   }
   pressure=num();
   const pressureField=field('Absolute referentiedruk (bar)',pressure);
   function updatePressure(){pressureField.hidden=!(getUnit(from.value).kind==='pressureGauge'||getUnit(to.value).kind==='pressureGauge');recalc();}
   kind.addEventListener('change',update);from.addEventListener('change',updatePressure);to.addEventListener('change',updatePressure);
   extra.append(pressureField);body.append(field('Grootheid',kind));
   captureRaw=()=>({value:read(value),from:from.value,to:to.value,kind:kind.value,...(pressureField.hidden?{}:{context:{referencePressurePa:toSI(read(pressure),'bara')},referencePressureBar:read(pressure)})});
   loadRaw=r=>{kind.value=r.kind;update();from.value=r.from;to.value=r.to;updatePressure();value.value=String(r.value).replace('.',decimal.value);pressure.value=r.referencePressureBar===undefined?'':String(r.referencePressureBar).replace('.',decimal.value);};
   recalc=()=>display(()=>convert(read(value),from.value,to.value,pressureField.hidden?undefined:{referencePressurePa:toSI(read(pressure),'bara')}),
     ()=> 'SI-normalisatie, vervolgens uitvoereenheid.',()=>getUnit(to.value).symbol,()=>pressureField.hidden?'Zelfde grootheidstype.':'Referentiedruk expliciet ingevoerd.');
   update();
  }else if(mode.value==='context'){
   const choices=CONTEXT_PAIRS.flatMap((p,i)=>[[i+':f',KINDS[p.from].label+' → '+KINDS[p.to].label],[i+':r',KINDS[p.to].label+' → '+KINDS[p.from].label]]);
   kind=select(choices);parameter=num();
   const parameterLabel=h('span',{});extra.append(h('label',{class:'field'},parameterLabel,parameter),h('p',{},'Gebruik stofgegevens voor dezelfde toestand en samenstelling. Geen ingebouwde stofdata.'));
   const pair=()=>CONTEXT_PAIRS[Number(kind.value.split(':')[0])];
   function update(){const p=pair(),rev=kind.value.endsWith(':r');unitRows(rev?p.to:p.from,rev?p.from:p.to);parameterLabel.textContent=p.label;parameter.setAttribute('aria-label',p.label);parameter.value='';recalc();}
   kind.addEventListener('change',update);
   body.append(field('Omzetting',kind));
   captureRaw=()=>({value:read(value),from:from.value,to:to.value,kind:kind.value,parameter:read(parameter),parameterKind:pair().parameter});
   loadRaw=r=>{kind.value=r.kind;update();from.value=r.from;to.value=r.to;value.value=String(r.value).replace('.',decimal.value);parameter.value=String(r.parameter).replace('.',decimal.value);};
   recalc=()=>display(()=>convertContext(read(value),from.value,to.value,read(parameter)),()=>pair().formula,()=>getUnit(to.value).symbol,()=>pair().label+' door gebruiker ingevoerd.');
   update();
  }else{
   kind=select([['volume','Gasvolume'],['volumeFlow','Gasvolumestroom']]);unitRows(kind.value,kind.value);
   kind.addEventListener('change',()=>{unitRows(kind.value,kind.value);recalc();});
   body.append(field('Grootheid',kind));
   gasBasis=select([['','Kies vochtbasis'],['dry','Droog'],['wet','Nat (ongewijzigd)']]);
   const state=(title)=>{const p=num(),t=num(),z=num();const node=h('fieldset',{},h('legend',{},title),field('Absolute druk (bar)',p),field('Temperatuur (°C)',t),field('Compressibiliteitsfactor Z',z));return {p,t,z,node};};
   source=state('Broncondities');target=state('Doelcondities');confirmed=h('input',{type:'checkbox'});
   extra.append(field('Vochtbasis voor beide toestanden',gasBasis),source.node,target.node,
     h('label',{class:'check'},confirmed,'Zelfde gassamenstelling, vochtbasis en hoeveelheid/molstroom; geen condensatie of reactie.'));
   const readState=s=>({pressurePa:toSI(read(s.p),'bara'),temperatureK:toSI(read(s.t),'C'),compressibility:read(s.z),moistureBasis:gasBasis.value});
   captureRaw=()=>({value:read(value),from:from.value,to:to.value,kind:kind.value,source:readState(source),target:readState(target),originalConditions:{source:{pressureBar:read(source.p),temperatureC:read(source.t),z:read(source.z)},target:{pressureBar:read(target.p),temperatureC:read(target.t),z:read(target.z)}},confirmed:confirmed.checked});
   loadRaw=r=>{kind.value=r.kind;unitRows(kind.value,kind.value);from.value=r.from;to.value=r.to;value.value=String(r.value).replace('.',decimal.value);gasBasis.value=r.source.moistureBasis;for(const [s,k] of [[source,'source'],[target,'target']]){s.p.value=String(r.originalConditions[k].pressureBar).replace('.',decimal.value);s.t.value=String(r.originalConditions[k].temperatureC).replace('.',decimal.value);s.z.value=String(r.originalConditions[k].z).replace('.',decimal.value);}confirmed.checked=false;};
   recalc=()=>display(()=>convertGas(read(value),from.value,to.value,readState(source),readState(target),confirmed.checked),
      ()=> 'V₂ = V₁ × p₁/p₂ × T₂/T₁ × Z₂/Z₁ (ook voor volumestroom).',()=>getUnit(to.value).symbol,()=> 'Z is gebruikersinvoer; Z = 1 betekent een expliciete ideaal-gasaanname. Geen universele Nm³-definitie.');
  }
  body.append(field('Invoerwaarde',value),h('div',{class:'field-row'},field('Van',from),field('Naar',to)),extra);
  if(ctx){const id=mode.value==='direct'?'unit-conversion':mode.value==='context'?'context-conversion':'gas-volume-conversion';body.append(favoriteButton(ctx,id),templatePicker(ctx,id,r=>{templateOrigin=r.id;loadRaw(r.snapshot.originalInputs);recalc();}));}
  recalc();
 }
 body.addEventListener('input',()=>recalc());body.addEventListener('change',()=>recalc());
 mode.addEventListener('change',()=>{templateOrigin=null;setup();});decimal.addEventListener('change',()=>recalc());digits.addEventListener('change',()=>recalc());setup();
}

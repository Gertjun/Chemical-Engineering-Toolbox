import {CANDIDATE_STATUS_LABEL} from '../engineering/registry.js';
import {savePanel,templatePicker,favoriteButton} from './workspace.js';
import {h} from '../core/dom.js';
import {displayValue} from '../engineering/method-adapter.js';
import {getUnit} from '../engineering/units/registry.js';
import {parseNumber,UnitError} from '../engineering/units/quantities.js';
const select=items=>h('select',{},items.map(([id,label])=>h('option',{value:id},label)));
const field=(label,control)=>{control.setAttribute('aria-label',label);return h('label',{class:'field'},h('span',{},label),control);};
const format=(v,digits)=>typeof v==='number'?new Intl.NumberFormat('nl-NL',{useGrouping:false,maximumSignificantDigits:digits,notation:v!==0&&(Math.abs(v)<1e-4||Math.abs(v)>=1e7)?'scientific':'standard'}).format(v):v;
export function renderMethodForm(root,{methods,execute,prefix,title,group,button,ctx,methodId}){
 const pick=select(methods.map(m=>[m.id,m.title]));
 pick.dataset.uxMethodSelect='true';if(methods.some(m=>m.id===methodId))pick.value=methodId;
 const digits=select([['3','3'],['4','4'],['6','6'],['9','9']]);digits.value='4';
 const decimal=select([[',','Komma (NL)'],['.','Punt (EN)']]);
 const details=h('div',{class:'stack'}),result=h('div',{class:'toolbox-panel','aria-live':'polite'});
 const shell=h('section',{class:'toolbox-panel stack ux-calculator','aria-label':title},h('h2',{},title),
 field(group+'methode',pick),h('div',{class:'field-row'},field(group+' decimaalnotatie',decimal),field(group+' significante cijfers',digits)),h('div',{class:'ux-calculator-columns'},details,result));
 root.append(shell);
 let method,read,setters;
 let templateOrigin=null;
 const clear=()=>result.replaceChildren(h('h3',{},'Resultaat'),h('p',{class:'muted'},'Vul de invoer in en bereken.'));
 function setup(){
  method=methods.find(m=>m.id===pick.value);
  const dependent=[];
  setters=new Map();
  const controls=new Map();
  let hxFigure=null;
  function make(f,parent,suffix='',top=false){
   const label=f.label+suffix;
   if(f.type==='rows'){
    const box=h('fieldset',{class:'stack'},h('legend',{},f.label));const list=h('div',{class:'stack'}),items=[];
    const add=h('button',{type:'button',class:'btn',onClick:()=>append()},'Rij toevoegen');
    function append(){
     if(items.length>=f.max)return;
     const item=h('fieldset',{class:'stack'}),legend=h('legend',{}),row= {item,legend,getters:[]};items.push(row);
     // Keep row identity stable when preceding rows are removed.
     const number=(append.next=(append.next??0)+1);
     item.append(legend);
     for(const child of f.fields)row.getters.push([child.id,make(child,item,' rij '+number)]);
     const remove=h('button',{type:'button',class:'btn btn-ghost',onClick:()=>{if(items.length>f.min){items.splice(items.indexOf(row),1);item.remove();update();clear();}}},'Verwijder rij '+number);
     row.remove=remove;item.append(remove);list.append(item);row.legend.textContent='Rij '+number;update();refresh();clear();
    }
    function update(){add.disabled=items.length>=f.max;items.forEach(r=>r.remove.disabled=items.length<=f.min);}
    box.append(list,add);parent.append(box);for(let i=0;i<f.min;i++)append();
    const getter=()=>items.map(r=>Object.fromEntries(r.getters.filter(([id,g])=>g.visible()).map(([id,g])=>[id,g()])));
    getter.set=rows=>{if(!Array.isArray(rows)||rows.length<f.min||rows.length>f.max)throw Error('Ongeldig template.');while(items.length>f.min){items.pop().item.remove();}while(items.length<rows.length)append();items.forEach((row,i)=>row.getters.forEach(([id,g])=>{if(Object.hasOwn(rows[i],id))g.set(rows[i][id]);}));update();};if(top)setters.set(f.id,getter.set);return getter;
   }
   let control,unit,wrap;
   if(f.type==='choice')control=select(f.options);
   else if(f.type==='check')control=h('input',{type:'checkbox'});
   else control=h('input',{type:'text',inputmode:f.type==='number'?'decimal':'text',autocomplete:'off',spellcheck:'false'});
   if(f.type==='check'){control.setAttribute('aria-label',label);wrap=h('label',{class:'check'},control,label);}
   else if(f.units){unit=select(f.units.map(id=>[id,getUnit(id).symbol]));wrap=h('div',{class:'field-row'},field(label,control),field('Eenheid '+label,unit));}
   else wrap=field(label,control);
   parent.append(wrap);if(top)controls.set(f.id,control);
   if(f.when||f.unless)dependent.push({wrap,when:f.when,unless:f.unless});
   const getter=()=>{if(f.type==='check')return control.checked;if(f.type==='number'){const v=parseNumber(control.value,decimal.value);return unit?{value:v,unit:unit.value}:v;}return control.value;};
   getter.set=v=>{if(f.type==='check')control.checked=false;else if(f.type==='number'){if(unit){unit.value=v.unit;control.value=String(v.value).replace('.',decimal.value);}else control.value=String(v).replace('.',decimal.value);}else control.value=v;};
   if(top)setters.set(f.id,getter.set);getter.visible=()=>!wrap.hidden;return getter;
  }
  function refresh(){for(const d of dependent)d.wrap.hidden=!!(d.when&&controls.get(d.when[0])?.value!==d.when[1]||d.unless&&controls.get(d.unless[0])?.value===d.unless[1]);if(hxFigure){const parallel=controls.get('configuration')?.value==='parallel';const src=parallel?'assets/diagrams/h02-parallel.svg':'assets/diagrams/h02-counterflow.svg';if(hxFigure.img.getAttribute('src')!==src)hxFigure.img.setAttribute('src',src);hxFigure.img.alt=parallel?'Gelijkstroom: links warme inlaat minus koude inlaat, rechts warme uitlaat minus koude uitlaat.':'Tegenstroom: links warme inlaat minus koude uitlaat, rechts warme uitlaat minus koude inlaat.';hxFigure.caption.textContent=parallel?'Gelijkstroombasis: beide stromen in dezelfde richting.':'Tegenstroombasis; ook gebruikt als referentie voor een ingevoerde correctiefactor.';}}
  const fields=h('div',{class:'stack'});details.replaceChildren(h('p',{},method.assumptions),fields);
  if(method.candidateAcceptance)details.prepend(h('p',{},CANDIDATE_STATUS_LABEL+'; begrensde rekenmethode en geïsoleerde integratie aanvaard voor kandidaatvalidatie.'));
  if(method.id==='B07')details.insertBefore(h('figure',{class:'balance-diagram'},h('img',{src:'assets/diagrams/b07-recycle.svg',alt:'Verse feed splitst in bypass en reactorfeed. Ongereageerde component gaat na de reactor naar scheider; teruggewonnen deel splitst in purge en recycle naar de reactorinlaat. De rest verlaat samen met bypass het systeem.'}),h('figcaption',{},'Schema voor één gevolgde component. Pijlen tonen stroomrichting, niet de grootte.')),fields);
  if(method.id==='F06-tank')details.insertBefore(h('figure',{class:'balance-diagram'},h('img',{src:'assets/diagrams/f06-npsh.svg',alt:'Tank met absolute druk boven de vloeistof. Hoogte z is niveau minus pomp-NPSH-datum. De zuigleiding heeft een verlieshoogte; dampdruk hoort bij de vloeistoftemperatuur.'}),h('figcaption',{},'Schematische hoogte- en drukreferenties. Geen beoordeling van de vereiste NPSH.')),fields);
  if(method.id.startsWith('H02-')){
    const img=h('img',{alt:''}),caption=h('figcaption',{});hxFigure={img,caption};
    details.insertBefore(h('figure',{class:'balance-diagram'},img,caption),fields);
  }
  if(method.id==='E01-horizontal')details.insertBefore(h('figure',{class:'balance-diagram'},h('img',{src:'assets/diagrams/e01-tank-level.svg',alt:'Horizontale cilinder met vloeistofsegment: h vanaf de bodem, D interne diameter, L rechte lengte.'}),h('figcaption',{},'Vlakke uiteinden; niveau vanaf de bodem. Geen gekalibreerde tanktabel.')),fields);
  const getters=method.fields.map(f=>[f.id,make(f,fields,'',true)]);
  refresh();read=()=>Object.fromEntries(getters.filter(([id,g])=>!g.visible||g.visible()).map(([id,g])=>[id,g()]));
  if(ctx){details.append(favoriteButton(ctx,method.id));details.append(templatePicker(ctx,method.id,(record)=>{templateOrigin=record.id;for(const [id,value] of Object.entries(record.snapshot.originalInputs))setters.get(id)?.(value);refresh();clear();}));}
  details.append(h('button',{type:'button',class:'btn btn-primary',onClick:calculate},button),
    h('details',{},h('summary',{},'Formule, bronnen en geldigheidsgrenzen'),h('p',{},method.formula),h('p',{},method.assumptions),h('p',{},'Methodeversie '+method.version+'; SI intern. Geen automatische opslag. Afronding is geen meetonzekerheid.'),...method.sourceRefs.map(s=>h('p',{},h('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},s.title)))));
  fields.addEventListener('change',()=>{refresh();clear();});fields.addEventListener('input',clear);clear();
 }
 function calculate(){
  let r,raw;
  try{raw=read();r=execute(method.id,raw);}catch(e){r={status:'invalid',diagnostics:[{message:e instanceof UnitError?e.message:'Berekening niet beschikbaar.'}]};}
  if(!['valid','warning'].includes(r.status)){result.replaceChildren(h('h3',{},'Geen resultaat'),...r.diagnostics.map(d=>h('p',{class:'form-error',['data-'+prefix+'-error']:'true'},d.message)));return;}
  try{
   const value=(v,o)=>{const a=displayValue(v,o);return format(a.value,Number(digits.value))+(a.symbol?' '+a.symbol:'');};
   const nodes=method.outputs.map(o=>{
    const v=r.valuesSI[o.id];
    if(o.columns){const rows=Array.isArray(v)?v:[v];return h('div',{class:'stack'},h('h4',{},o.label),...rows.map(row=>h('section',{class:'toolbox-panel'},...o.columns.map(c=>h('p',{},h('strong',{},c.label+': '),value(row[c.id],c))))));}
    return h('div',{class:'setting-line'},h('span',{},o.label),h('output',{['data-'+prefix+'-output']:o.id},value(v,o)));
   });
   result.replaceChildren(h('h3',{},method.candidateAcceptance?'Kandidaatresultaat met waarschuwing':r.status==='warning'?'Resultaat met waarschuwing':'Resultaat'),...r.diagnostics.map(d=>h('p',{class:'form-error',role:'status'},d.message)),...nodes);
   if(ctx){const rendered=method.outputs.map(o=>o.columns?{label:o.label,rows:(Array.isArray(r.valuesSI[o.id])?r.valuesSI[o.id]:[r.valuesSI[o.id]]).map(row=>o.columns.map(c=>({label:c.label,value:value(row[c.id],c)})))}:{label:o.label,value:value(r.valuesSI[o.id],o)});
    result.append(savePanel(ctx,r,raw,{digits:Number(digits.value),decimal:decimal.value,rendered},templateOrigin));}
  }catch{result.replaceChildren(h('h3',{},'Geen resultaat'),h('p',{class:'form-error',['data-'+prefix+'-error']:'true'},'Uitvoer buiten numeriek bereik.'));}
 }
 pick.addEventListener('change',()=>{templateOrigin=null;setup();});decimal.addEventListener('change',clear);digits.addEventListener('change',clear);setup();
}

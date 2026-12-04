import {savePanel,templatePicker,favoriteButton} from './workspace.js';
import {h} from '../core/dom.js';
import {STATISTICS_METHODS,DATA_UNITS,UNCERTAINTY_UNITS,executeStatistics} from '../engineering/modules/statistics/methods.js';
import {parseCSV,decodeCSV,LIMITS} from '../engineering/modules/statistics/csv.js';
const sel=options=>h('select',{},options.map(([id,label])=>h('option',{value:id},label)));
const field=(label,control)=>{control.setAttribute('aria-label',label);return h('label',{class:'field'},h('span',{},label),control);};
const input=(mode='decimal')=>h('input',{type:'text',inputmode:mode,autocomplete:'off',spellcheck:'false'});
const check=label=>{const c=h('input',{type:'checkbox','aria-label':label});return [c,h('label',{class:'check'},c,label)];};
const fmt=v=>typeof v==='number'?new Intl.NumberFormat('nl-NL',{useGrouping:false,maximumSignificantDigits:6,notation:v!==0&&(Math.abs(v)<1e-4||Math.abs(v)>=1e7)?'scientific':'standard'}).format(v):v===null?'Niet gedefinieerd':String(v);
const svg=(tag,attrs={})=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;};
function plot(series,unit,title,baseline=null,scatter=false){
 const points=series.points,lo=Math.min(...points.map(p=>Math.min(p.value,p.fitted??p.value)),series.lower??Infinity),hi=Math.max(...points.map(p=>Math.max(p.value,p.fitted??p.value)),series.upper??-Infinity);
 const minX=Math.min(...points.map(p=>p.index)),maxX=Math.max(...points.map(p=>p.index)),spanX=maxX-minX||1,spanY=hi-lo||1;
 if(!Number.isFinite(spanX)||!Number.isFinite(spanY))return h('p',{},'Grafiekbereik niet representabel; numerieke resultaten blijven zichtbaar.');
 const X=x=>50+(x-minX)/spanX*278,Y=y=>145-(y-lo)/spanY*118;
 const node=svg('svg',{viewBox:'0 0 340 172',role:'img','aria-label':title+'; verticale eenheid '+unit,class:'statistics-chart'});
 const text=(x,y,s,anchor='start')=>{const e=svg('text',{x,y,fill:'currentColor','font-size':9,'text-anchor':anchor});e.textContent=s;node.append(e);};
 node.append(svg('path',{d:'M50 20V145H328',fill:'none',stroke:'currentColor','stroke-opacity':.4}));
 text(5,13,unit);text(47,30,fmt(hi),'end');text(47,145,fmt(lo),'end');text(50,162,fmt(minX));text(328,162,fmt(maxX),'end');
 if(baseline!==null&&baseline>=minX&&baseline<maxX){const px=X(baseline+.5);node.append(svg('line',{x1:px,x2:px,y1:20,y2:145,stroke:'currentColor','stroke-dasharray':'4 3','stroke-opacity':.5}));text(px,18,'baseline','middle');}
 for(const [key,dash] of [['lower','4 3'],['center','2 3'],['upper','4 3']])if(Number.isFinite(series[key]))node.append(svg('line',{x1:50,x2:328,y1:Y(series[key]),y2:Y(series[key]),stroke:key==='center'?'currentColor':'#b45309','stroke-width':1.4,'stroke-dasharray':dash}));
 const line=points.map(p=>X(p.index).toFixed(2)+','+Y(p.value).toFixed(2)).join(' ');
 if(!scatter)node.append(svg('polyline',{points:line,fill:'none',stroke:'#4488b5','stroke-width':1.2}));
 else {const d=points.map(p=>'M'+X(p.index).toFixed(2)+' '+Y(p.value).toFixed(2)+'h.5').join(' ');node.append(svg('path',{d,stroke:'#4488b5','stroke-width':2.5,'stroke-linecap':'round'}));
  if(points.every(p=>Number.isFinite(p.fitted))){const a=points.reduce((a,b)=>a.index<b.index?a:b),b=points.reduce((a,b)=>a.index>b.index?a:b);node.append(svg('line',{x1:X(a.index),x2:X(b.index),y1:Y(a.fitted),y2:Y(b.fitted),stroke:'#b45309','stroke-width':1.5}));}}
 const signals=points.filter(p=>p.signal);if(signals.length){const d=signals.map(p=>'M'+(X(p.index)-2).toFixed(2)+' '+(Y(p.value)-2).toFixed(2)+'l4 4m0 -4l-4 4').join(' ');node.append(svg('path',{d,stroke:'#c24135','stroke-width':1.6}));}
 return h('figure',{class:'statistics-figure'},node,h('figcaption',{},title+' · '+points.length+' punten'+(scatter?' · oranje: regressielijn':' · stippellijnen: CL/LCL/UCL, kruisen: signalen')));
}
function resultNodes(id,r){
 const v=r.valuesSI,u=r.units,rows=[];
 const x=u.x??'1',y=u.y??'1',dx=x==='K'?'ΔK':x,dy=y==='K'?'ΔK':y;
 const metric=(key,label,unit='')=>{if(Object.hasOwn(v,key))rows.push(h('div',{class:'setting-line'},h('span',{},label),h('output',{'data-stat-output':key},fmt(v[key])+(unit&&v[key]!==null?' '+unit:''))));};
 if(id==='S07'){metric('n','Gevalideerde waarden');metric('columns','Kolommen');metric('selectedColumn','Geselecteerde kolom');rows.push(h('p',{},'Eerste waarden (SI '+x+'): '+v.preview.map(fmt).join('; ')));}
 if(id==='S01'){metric('n','Aantal');for(const [k,label] of [['mean','Gemiddelde'],['min','Minimum'],['max','Maximum'],['median','Mediaan'],['q1','Q1'],['q3','Q3']])metric(k,label,x);metric('range','Bereik',dx);metric('sd','Standaardafwijking',dx);metric('variance','Variantie','('+dx+')²');}
 if(id.startsWith('S02')){
  metric('prediction','Voorspelde / geïnterpoleerde y',y);
  if(id==='S02-linear'){metric('n','Paren');metric('slope','Helling',dy+'/'+dx);metric('intercept','Intercept bij x=0 SI',y);metric('r2','R²');metric('residualSD','Residuele standaardafwijking',dy);metric('slopeSE','Standaardfout helling',dy+'/'+dx);metric('interceptSE','Standaardfout intercept',dy);metric('sse','Residuele kwadratensom','('+dy+')²');metric('xMin','X minimum',x);metric('xMax','X maximum',x);rows.push(plot({points:v.points.map(p=>({index:p.x,value:p.y,fitted:p.fitted}))},y,'Regressie · x in '+x,null,true));}
  else {metric('xLow','X links',x);metric('xHigh','X rechts',x);metric('weight','Interpolatiefractie');}
 }
 if(id==='S04'){metric('uc','Gecombineerde standaardonzekerheid',u.output);metric('expanded','Uitgebreide onzekerheid',u.output);metric('variance','Gecombineerde variantie','('+u.output+')²');metric('coverage','Dekkingsfactor k');rows.push(h('details',{},h('summary',{},'Covariantiematrix in SI (rij × kolomeenheid)'),h('p',{},u.inputUnits.join(' | ')),...v.covariance.map((row,i)=>h('p',{},'Rij '+(i+1)+': '+row.map(fmt).join('; ')))));}
 if(id.startsWith('S06')||id==='S05'){
  metric('baseline','Vaste baselinepunten/subgroepen');metric('observations','Baselinewaarnemingen');metric('center','Centrum',x);metric('rbar','Gemiddelde range',dx);metric('sigma','Within-sigma',dx);metric('signals','Aantal signalen (beide kaarten)');
  if(id==='S05'){for(const k of ['cp','cpk','cpu','cpl'])metric(k,k.toUpperCase());metric('lsl','LSL',x);metric('usl','USL',x);}
  for(const [s,label,unit] of [[v.main,v.mode==='imr'?'Individuals':'X̄',x],[v.range,v.mode==='imr'?'Moving range':'R',dx]]){
   rows.push(h('h4',{},label),h('p',{},'LCL '+fmt(s.lower)+' · CL '+fmt(s.center)+' · UCL '+fmt(s.upper)+' '+unit),plot(s,unit,label,v.baseline));
   const indices=s.points.filter(p=>p.signal).map(p=>p.index);
   rows.push(h('p',{},indices.length?'Signaalindices (eerste 50): '+indices.slice(0,50).join(', ')+(indices.length>50?' · '+indices.length+' totaal':''):'Geen punten strikt buiten grenzen.'));
  }
 }
 return rows;
}
export function renderStatistics(root,ctx,methodId){
 const pick=sel(STATISTICS_METHODS.map(m=>[m.id,m.title])),delimiter=sel([[';','Puntkomma'],[',','Komma'],['\t','Tab']]),decimal=sel([[',','Komma (NL)'],['.','Punt (EN)']]);
 pick.dataset.uxMethodSelect='true';if(STATISTICS_METHODS.some(m=>m.id===methodId))pick.value=methodId;
 const [header,headerField]=check('Eerste rij is kopregel'),[confirmed,confirmField]=check('Bevestig eenheden, volgorde en vermelde modelaannames.'),[stable,stableField]=check('Onafhankelijke stabiliteits-, normaliteits- en onafhankelijkheidsbeoordeling uitgevoerd.');
 const csv=h('textarea',{rows:7,spellcheck:'false',autocomplete:'off'}),matrix=h('textarea',{rows:4,spellcheck:'false',autocomplete:'off'});
 const file=h('input',{type:'file',accept:'.csv,.tsv,.txt,text/csv,text/plain,text/tab-separated-values'});
 const xCol=sel([]),yCol=sel([]),xUnit=sel(DATA_UNITS),yUnit=sel(DATA_UNITS),outUnit=sel(UNCERTAINTY_UNITS);
 const basis=sel([['sample','Steekproef (n−1)'],['population','Populatie (n)']]),chartMode=sel([['imr','I-MR'],['xbar','X̄-R']]),correlationMode=sel([['independent','Expliciet ongecorreleerd'],['correlated','Gecorreleerd: volledige matrix']]);
 const target=input(),baseline=input('numeric'),subgroup=input('numeric'),lsl=input(),usl=input(),coverage=input(),evidence=input('text');coverage.value='2';subgroup.value='5';
 const preview=h('div',{class:'stack','aria-live':'polite'}),result=h('div',{class:'toolbox-panel','aria-live':'polite'}),options=h('div',{class:'stack'}),desc=h('div',{class:'stack'});
 const shell=h('section',{class:'toolbox-panel stack ux-calculator','aria-label':'Statistiekcalculator'},h('h2',{},'Procesdata en statistiek'),field('Statistiekmethode',pick),h('div',{class:'ux-calculator-columns'},h('div',{class:'stack'},desc,
 h('p',{},'Gegevens blijven tijdelijk op dit apparaat; geen automatische opslag, synchronisatie of upload. Maximaal 10.000 rijen, 32 kolommen en 5 MB UTF-8.'),
 field('CSV-bestand (lokaal)',file),field('Gegevens plakken of handmatig invoeren',csv),h('div',{class:'field-row'},field('CSV-scheidingsteken',delimiter),field('CSV-decimaalteken',decimal)),headerField,
 h('button',{type:'button',class:'btn',onClick:inspect},'Controleer gegevensvoorbeeld'),preview,options,confirmField,h('button',{type:'button',class:'btn btn-primary',onClick:calculate},'Analyseer procesdata')),result));
 root.append(shell);
 let checkedInput=null,readToken=0,templateOrigin=null;
 function error(message){result.replaceChildren(h('h3',{},'Geen resultaat'),h('p',{class:'form-error','data-stat-error':'true'},message));}
 function invalidate(){checkedInput=null;preview.replaceChildren();result.replaceChildren();confirmed.checked=false;stable.checked=false;}
 function config(){return {csv:csv.value,delimiter:delimiter.value,decimal:decimal.value,header:header.checked};}
 function inspect(){
  invalidate();
  try{
   const cfg=config();if(cfg.delimiter===cfg.decimal)throw Error('Scheidingsteken en decimaalteken moeten verschillen.');
   const d=parseCSV(cfg.csv,cfg),opts=d.names.map((n,i)=>h('option',{value:String(i)},(i+1)+': '+n.slice(0,120)));
   xCol.replaceChildren(...opts);yCol.replaceChildren(...opts.map(o=>o.cloneNode(true)));if(d.names.length>1)yCol.value='1';
   checkedInput=cfg;preview.replaceChildren(h('p',{'data-stat-preview':'true'},d.rows.length+' gegevensrijen · '+d.names.length+' kolommen · eerste maximaal 10 rijen'),
   h('div',{class:'statistics-table'},h('table',{},h('thead',{},h('tr',{},...d.names.map(n=>h('th',{scope:'col'},n.slice(0,120))))),h('tbody',{},...d.rows.slice(0,10).map(row=>h('tr',{},...row.map(v=>h('td',{},v.slice(0,120)))))))));
  }catch(e){error(e.message);}
 }
 function setup(){
  const m=STATISTICS_METHODS.find(m=>m.id===pick.value);
  desc.replaceChildren(h('p',{},m.assumptions),h('details',{},h('summary',{},'Formule, bronnen en geldigheidsgrenzen'),h('p',{},m.formula),h('p',{},'Methodeversie '+m.version),...m.sourceRefs.map(s=>h('p',{},h('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},s.title)))));
  options.replaceChildren();result.replaceChildren();confirmed.checked=false;stable.checked=false;
  if(m.id==='S04'){
   options.append(h('p',{},'Drie kolommen per rij: SI-unit-ID; standaardonzekerheid u; gevoeligheid c in uitvoer-SI per invoer-SI. Voorbeeld: kg;0,2;1. Gebruik dK voor temperatuurverschillen. Coherente SI-ID’s: 1, kg, m, m2, m3, s, Pad, dK, W, J, mol, kgm3, Pas, enz.'),
    field('SI-uitvoereenheid onzekerheid',outUnit),field('Correlatiemodel',correlationMode),field('Dekkingsfactor k',coverage),field('Bron en modelbeschrijving',evidence));
   if(correlationMode.value==='correlated')options.append(field('Volledige correlatiematrix zonder kopregel',matrix));
  }else{
   options.append(field('Gegevenskolom X',xCol),field('Eenheid X',xUnit));
   if(m.id==='S01')options.append(field('Statistische basis',basis));
   if(m.id.startsWith('S02'))options.append(field('Gegevenskolom Y',yCol),field('Eenheid Y',yUnit),field('Doelwaarde X (gekozen X-eenheid)',target));
   if(m.id.startsWith('S06')||m.id==='S05'){
    if(m.id==='S05')options.append(field('Regelkaarttype',chartMode));
    options.append(field('Aantal eerste baselinepunten/subgroepen',baseline));
    if(m.id==='S06-xbar'||m.id==='S05'&&chartMode.value==='xbar')options.append(field('Opeenvolgende waarden per subgroep',subgroup));
    if(m.id==='S05')options.append(field('LSL (gekozen X-eenheid)',lsl),field('USL (gekozen X-eenheid)',usl),field('Referentie onafhankelijke stabiliteitsbeoordeling',evidence),stableField);
   }
  }
  if(ctx)options.append(favoriteButton(ctx,m.id),templatePicker(ctx,m.id,loadTemplate));
 }
 function loadTemplate(record){const raw={xColumn:0,yColumn:1,xUnit:'1',yUnit:'1',outputUnit:'1',basis:'sample',target:'',baseline:'',subgroupSize:'5',chartMode:'imr',correlationMode:'independent',matrix:'',coverage:'2',evidence:'',lsl:'',usl:'',...record.snapshot.originalInputs};readToken++;templateOrigin=record.id;csv.value=raw.csv;delimiter.value=raw.delimiter;decimal.value=raw.decimal;header.checked=raw.header;inspect();xCol.value=String(raw.xColumn);yCol.value=String(raw.yColumn);xUnit.value=raw.xUnit;yUnit.value=raw.yUnit;outUnit.value=raw.outputUnit;basis.value=raw.basis;target.value=raw.target;baseline.value=raw.baseline;subgroup.value=raw.subgroupSize;chartMode.value=raw.chartMode;correlationMode.value=raw.correlationMode;matrix.value=raw.matrix;coverage.value=raw.coverage;evidence.value=raw.evidence;lsl.value=raw.lsl;usl.value=raw.usl;setup();confirmed.checked=false;stable.checked=false;}
 function calculate(){
  const cfg=config();
  if(!checkedInput||Object.keys(cfg).some(k=>cfg[k]!==checkedInput[k])){error('Controleer eerst het gegevensvoorbeeld.');return;}
  if(!confirmed.checked){error('Bevestig de vermelde aannames.');return;}
  const raw={...cfg,xColumn:xCol.value===''?-1:Number(xCol.value),yColumn:yCol.value===''?-1:Number(yCol.value),xUnit:xUnit.value,yUnit:yUnit.value,outputUnit:outUnit.value,basis:basis.value,target:target.value,baseline:baseline.value,subgroupSize:subgroup.value,chartMode:chartMode.value,correlationMode:correlationMode.value,matrix:matrix.value,coverage:coverage.value,evidence:evidence.value,confirmed:confirmed.checked,stable:stable.checked,lsl:lsl.value,usl:usl.value};
  try{
   const r=executeStatistics(pick.value,raw);if(!['valid','warning'].includes(r.status)){error(r.diagnostics.map(d=>d.message).join(' '));return;}
   result.replaceChildren(h('h3',{},r.status==='warning'?'Resultaat met waarschuwing':'Resultaat'),...r.diagnostics.map(d=>h('p',{class:'form-error'},d.message)),...resultNodes(pick.value,r));if(ctx){const keys=['csv','delimiter','decimal','header','confirmed'];const method=pick.value;
   if(method==='S04')keys.push('outputUnit','correlationMode','coverage','evidence',...(raw.correlationMode==='correlated'?['matrix']:[]));
   else{keys.push('xColumn','xUnit');if(method==='S01')keys.push('basis');if(method.startsWith('S02'))keys.push('yColumn','yUnit','target');if(method.startsWith('S06')||method==='S05'){keys.push('baseline');if(method==='S06-xbar'||method==='S05'&&raw.chartMode==='xbar')keys.push('subgroupSize');if(method==='S05')keys.push('chartMode','lsl','usl','stable','evidence');}}
   const rendered=Array.from(result.querySelectorAll('output'),o=>({label:o.previousElementSibling?.textContent??'',value:o.textContent}));result.append(savePanel(ctx,r,Object.fromEntries(keys.map(k=>[k,raw[k]])),{digits:6,decimal:',',rendered},templateOrigin));}
  }catch{error('Analyse buiten numeriek bereik of niet beschikbaar.');}
 }
 for(const ctrl of [csv,delimiter,decimal,header])ctrl.addEventListener('input',()=>{readToken++;invalidate();});
 file.addEventListener('change',async()=>{const token=++readToken;invalidate();csv.value='';const f=file.files?.[0];if(!f)return;
  try{if(f.size>LIMITS.bytes)throw Error('Maximaal 5 MB UTF-8 CSV.');const text=decodeCSV(new Uint8Array(await f.arrayBuffer()));if(shell.isConnected&&token===readToken)csv.value=text;}
  catch(e){if(shell.isConnected&&token===readToken)error(e.message);}
  finally{if(shell.isConnected&&token===readToken)file.value='';}
 });
 pick.addEventListener('change',()=>{templateOrigin=null;setup();});for(const c of [chartMode,correlationMode])c.addEventListener('change',setup);
 options.addEventListener('input',e=>{result.replaceChildren();if(e.target!==stable){confirmed.checked=false;stable.checked=false;}});
 confirmed.addEventListener('change',()=>result.replaceChildren());stable.addEventListener('change',()=>result.replaceChildren());setup();
}

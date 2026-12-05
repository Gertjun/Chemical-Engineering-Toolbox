import {h} from '../core/dom.js';
import {CATEGORIES,listAvailableMethods,findAvailableMethod,CANDIDATE_STATUS_LABEL} from '../engineering/registry.js';
import {alive} from '../domain/workspace.js';
const aliases={
 'unit-conversion':'units conversion kg bar °c kelvin druk temperatuur massa',
 'context-conversion':'density molar mass concentration dichtheid molmassa',
 'gas-volume-conversion':'gasvolume gasflow normal volume gasstroom',
 'B07':'recycle purge recirculatie bypass',
 'F01':'reynolds snelheid velocity','F02':'colebrook darcy friction',
 'F03':'drukval drukverlies pressure drop rechte leiding',
 'F04-series':'drukval drukverlies pressure drop serie leidingtraject',
 'F04-loss':'drukval drukverlies pressure drop diameter',
 'F05-power':'pompvermogen pump power','F05-head':'pump head opvoerhoogte',
 'F08-nozzle':'mondstuk nozzle samendrukbaar isentroop verstikte gasstroming choking',
 'F06-tank':'npsh cavitatie suction','F06-flange':'npsh cavitatie suction',
 'H02-duty':'lmtd warmtewisselaar heat exchanger duty','H02-area':'lmtd warmtewisselaar heat exchanger area',
 'T03':'antoine vapor pressure dampdruk','T01':'ideal gas law gaswet',
 'E01-horizontal':'tankniveau level tank volume horizontaal',
 'S02-linear':'regressie regression least squares','S05':'cp cpk cp/cpk capability',
 'S06-imr':'spc control chart regelkaart','S06-xbar':'spc control chart regelkaart'
};
const norm=s=>String(s??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('nl-NL').trim();
export const categories=()=>CATEGORIES.filter(c=>listAvailableMethods().some(m=>m.category===c.id));
export function searchMethods(query='',category=null){
 const tokens=norm(query).split(/\s+/).filter(Boolean);
 return listAvailableMethods().filter(m=>{
  if(category!==null&&m.category!==category)return false;
  const c=CATEGORIES.find(c=>c.id===m.category);
  const text=norm([m.id,m.title,c?.title,c?.description,aliases[m.id]??'',m.id.startsWith('E01-')?'tankniveau tank level volume':''].join(' '));
  return tokens.every(t=>text.includes(t));
 });
}
export const recentCalculations=d=>alive(d.calculations).slice().sort((a,b)=>b.createdAt-a.createdAt||a.id.localeCompare(b.id)).slice(0,5);
export const favoriteMethods=d=>[...new Set(alive(d.favorites).map(r=>r.methodId))].map(findAvailableMethod).filter(Boolean);
const ns='http://www.w3.org/2000/svg';
const glyphs={
 units:['M25 67h94M72 20v47M41 32h62M43 32l-16 28h32zM101 32L85 60h32zM54 76h36'],
 balances:['M52 23h50v50H52zM12 35h40m-10-6 10 6-10 6M12 61h40m-10-6 10 6-10 6m60-13h34m-10-6 10 6-10 6M66 38l22 21m0-21L66 59'],
 flow:['M12 38h39l12-12h25l12 12h36M12 62h39l12 12h25l12-12h36M23 50h99m-10-6 10 6-10 6','M32 11a10 10 0 1 0 0 20a10 10 0 1 0 0-20M32 21l5-5m-5 15v7M114 11a10 10 0 1 0 0 20a10 10 0 1 0 0-20M114 21l-4 3m4 7v7'],
 heat:['M24 24h100v51H24z','M8 36h128m-10-6 10 6-10 6','M136 63H8m10-6-10 6 10 6','M41 49h66'],
 thermo:['M47 20h62v59H47zM47 42h62M78 8v34M66 8h24','M63 54a2 2 0 1 0 0 4a2 2 0 1 0 0-4M87 58a2 2 0 1 0 0 4a2 2 0 1 0 0-4M76 70a2 2 0 1 0 0 4a2 2 0 1 0 0-4'],
 equipment:['M37 20q35-16 70 0v53q-35 16-70 0zM37 20q35 16 70 0M37 51h70M27 27v45m-5-41 5-4 5 4m-10 36 5 5 5-5M72 87v7','M45 61h54M45 69h54'],
 statistics:['M22 14v65h114M34 66l90-45','M41 60v4M55 49v4M72 53v4M92 31v4M111 28v4M126 18v4']
};
export function glyph(category){
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 148 96');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','module-glyph');svg.setAttribute('focusable','false');
 for(const [i,d] of (glyphs[category]??[]).entries()){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);if(category==='heat'&&i===3||category==='statistics'&&i===0)p.setAttribute('stroke-dasharray','none');svg.append(p);}
 return svg;
}
const button=(label,action,cls='btn')=>h('button',{type:'button',class:cls,onClick:action},label);
const methodButton=(m,open)=>h('button',{type:'button',class:'ux-method','data-method-id':m.id,onClick:()=>open(m.id)},h('span',{},m.title),h('small',{},m.id+(m.candidateAcceptance?' · '+CANDIDATE_STATUS_LABEL:'')),h('span',{'aria-hidden':'true'},'›'));
export function renderCatalogue(root,{category=null,openCategory,openMethod,start=false}){
 const search=h('input',{type:'search',placeholder:'Bijv. NPSH, LMTD of tankniveau',autocomplete:'off'});
 const reset=button('Wis zoekopdracht',()=>{search.value='';show();search.focus();});reset.hidden=true;
 const results=h('div',{class:'stack','data-ux-results':'true'}),status=h('p',{role:'status',class:'muted'});
 root.append(h('label',{class:'field'},h('span',{},'Zoek een berekening'),search),reset,status,results);
 function show(){
  const q=search.value.trim();reset.hidden=!q;results.replaceChildren();
  if(!q&&!category){
   status.textContent='';results.append(h('h2',{},'Rekenmodules'),h('div',{class:'toolbox-grid ux-module-grid'},...categories().map(c=>h('button',{type:'button',class:'ux-module','data-category-id':c.id,onClick:()=>openCategory(c.id)},glyph(c.id),h('strong',{},c.title),h('span',{},c.description),h('small',{},searchMethods('',c.id).length+' berekeningen · Open module ›')))));return;
  }
  const matches=searchMethods(q,category);status.textContent=matches.length+' berekeningen gevonden.';
  if(!matches.length){results.append(h('p',{},'Geen berekeningen gevonden.'));return;}
  results.append(h('div',{class:'ux-method-list'},...matches.map(m=>methodButton(m,openMethod))));
 }
 search.addEventListener('input',show);show();
}
export function renderStart(root,ctx,actions){
 root.append(h('h1',{},'Wat wil je berekenen?'),h('div',{class:'ux-actions'},button('Nieuwe berekening',actions.catalogue,'btn btn-primary'),button('Werkruimte',actions.workspace)));
 renderCatalogue(root,{openCategory:actions.category,openMethod:actions.method,start:true});
 const fav=favoriteMethods(ctx.data),recent=recentCalculations(ctx.data);
 root.append(h('div',{class:'ux-start-extra'},
 h('section',{class:'toolbox-panel stack'},h('h2',{},'Favorieten'),...(fav.length?fav.map(m=>methodButton(m,actions.method)):[h('p',{},'Nog geen favorieten. Voeg een berekening toe vanuit de calculator.')])),
 h('section',{class:'toolbox-panel stack'},h('h2',{},'Recent bewaard'),...(recent.length?recent.map(r=>h('button',{type:'button',class:'ux-method',onClick:()=>actions.record(r.id)},h('span',{},r.label),h('small',{},r.snapshot.methodTitle+' · '+new Date(r.createdAt).toLocaleDateString('nl-NL')),h('span',{'aria-hidden':'true'},'›'))):[h('p',{},'Nog geen bewaarde berekeningen.')])),
 ));
}

// Static explanatory figures: never data plots or unvalidated method outputs.
// All geometry is conceptual and labeled not to scale.
const illustrations={
 'unit-conversion':{title:'Omzetting via SI',caption:'Dezelfde fysische grootheid wordt eerst naar SI omgerekend en daarna naar de gekozen uitvoereenheid. Drukreferenties blijven expliciet.',paths:['M13 25h75v45H13zM113 25h74v45h-74zM212 25h75v45h-75zM88 47h25m-7-5 7 5-7 5M187 47h25m-7-5 7 5-7 5'],labels:[[50,45,'Invoer'],[50,60,'x, eenheid'],[150,45,'SI'],[150,60,'basis'],[249,45,'Uitvoer'],[249,60,'y, eenheid']]},
 'B02-mix':{title:'Mengen van ingaande stromen',caption:'De hoeveelheid en gekozen componentfractie van iedere ingaande stroom bepalen de mengfractie. De tekening geeft geen volumeadditiviteit of stromingsverhouding aan.',paths:['M112 20h76v68h-76zM18 37h94m-10-6 10 6-10 6M18 72h94m-10-6 10 6-10 6M188 54h94m-10-6 10 6-10 6M130 38l40 32m0-32-40 32'],labels:[[57,28,'Stroom 1'],[57,62,'Stroom 2'],[150,105,'Mengsel'],[245,45,'Uit']]},
 'F03':{title:'Drukverlies over een recht leidingdeel',caption:'Pijl: stroomrichting. L is de leidinglengte en D de binnendiameter. Het getoonde drukverschil duidt uitsluitend op het rechte leidingdeel; lokale verliezen en opvoerhoogte horen bij de toepasselijke afzonderlijke methoden.',paths:['M20 44h260v26H20zM29 57h243m-10-5 10 5-10 5M40 44V29M260 44V29M40 8a10 10 0 1 0 0 20a10 10 0 1 0 0-20M260 8a10 10 0 1 0 0 20a10 10 0 1 0 0-20M40 18l4-4M260 18l-3 3M20 82v12M280 82v12M20 88h260M20 88l7-4m-7 4 7 4m253-4-7-4m7 4-7 4M288 44v26m-3-21 3-5 3 5m-6 16 3 5 3-5'],labels:[[60,21,'p₁'],[240,21,'p₂'],[150,40,'Q'],[150,104,'L'],[295,60,'D']]},
 'T01':{title:'Ideale gaswet: één homogene gasfase',caption:'p is absolute druk, V volume, n hoeveelheid stof en T absolute temperatuur. Alleen één homogene gasfase met expliciete ideaal-gasaanname; geen fasegrenscontrole.',paths:['M92 16h116v78H92zM92 16q58 18 116 0M112 37h76M112 48h76M112 59h76M112 70h76'],labels:[[150,12,'Gasfase'],[150,91,'V, n'],[63,55,'p abs'],[237,55,'T abs']]},
 'S01':{title:'Ligging en spreiding van waarnemingen',caption:'Schematisch idee van ligging en spreiding, zonder meetwaarden, schaal of werkelijke verdeling. De numerieke uitkomsten en eventuele datagrafiek komen uitsluitend uit jouw geldige invoer.',paths:['M22 80h256M150 14v66M52 48v10M82 34v10M113 55v10M142 32v10M172 52v10M207 34v10M250 48v10M52 90h198m-7-5 7 5-7 5M52 90l7-5m-7 5 7 5'],labels:[[150,12,'Ligging'],[150,105,'Spreiding']]}
};
export function methodIllustration(methodId){
 const key=methodId?.startsWith('B02-mix-')?'B02-mix':methodId;
 const d=illustrations[key];if(!d)return null;
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 300 110');svg.setAttribute('role','img');svg.setAttribute('aria-label',d.title+'; schematisch, niet op schaal');svg.setAttribute('class','ux-method-diagram');
 for(const path of d.paths){const p=document.createElementNS(ns,'path');p.setAttribute('d',path);svg.append(p);}
 for(const [x,y,label] of d.labels){const t=document.createElementNS(ns,'text');t.setAttribute('x',x);t.setAttribute('y',y);t.setAttribute('text-anchor','middle');t.textContent=label;svg.append(t);}
 return h('figure',{class:'ux-method-figure'},svg,h('figcaption',{},d.caption+' Schematisch, niet op schaal.'));
}

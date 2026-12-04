import {h} from '../core/dom.js';
import {CATEGORIES,listAvailableMethods,findAvailableMethod} from '../engineering/registry.js';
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
const methodButton=(m,open)=>h('button',{type:'button',class:'ux-method','data-method-id':m.id,onClick:()=>open(m.id)},h('span',{},m.title),h('small',{},m.id),h('span',{'aria-hidden':'true'},'›'));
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

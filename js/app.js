import { h } from './core/dom.js';
import { initialData, migrate, merge, SCHEMA, getMutationTimestamp } from './domain/workspace.js';
import { CATEGORIES, findAvailableMethod, listAvailableMethods, CANDIDATE_STATUS_LABEL } from './engineering/registry.js';
import { renderCatalogue, renderStart, glyph, methodIllustration } from './ui/catalogue.js';
import { SOURCES } from './engineering/units/registry.js';
import { APP } from './config.js';
import { renderUnits } from './ui/units.js';
import { renderBalances } from './ui/balances.js';
import { renderFlow } from './ui/flow.js';
import { renderHeat } from './ui/heat.js';
import { renderThermo } from './ui/thermo.js';
import { renderEquipment } from './ui/equipment.js';
import { renderWorkspace } from './ui/workspace.js';
import { renderStatistics } from './ui/statistics.js';
const themes = Object.freeze([['','Systeem'],['light','Licht'],['dark','Donker'],['black','Zwart'],['navy','Nachtblauw'],['soft','Zacht'],['contrast','Hoog contrast']]);
const themeKey = APP.storagePrefix + ':theme';
let theme = '';
try { const stored = localStorage.getItem(themeKey); if (themes.some(([id])=>id===stored)) theme=stored; } catch { /* systeemvoorkeur blijft actief */ }
function applyTheme() {
  if(theme) document.documentElement.dataset.pwaTheme=theme;
  else delete document.documentElement.dataset.pwaTheme;
}
applyTheme();
const screens = [
  {id:'start',label:'Start',icon:'overview'},
  {id:'calculate',label:'Rekenen',icon:'swap'},
  {id:'workspace',label:'Werkruimte',icon:'list'},
  {id:'references',label:'Referenties',icon:'check'},
];
const section = (title, ...children) => h('section',{class:'toolbox-panel'},h('h2',{},title),...children);
const text = value => h('p',{},value);
const renderers={units:renderUnits,balances:renderBalances,flow:renderFlow,heat:renderHeat,thermo:renderThermo,equipment:renderEquipment,statistics:renderStatistics};
const unitModes={direct:'unit-conversion',context:'context-conversion',gas:'gas-volume-conversion'};
// One-shot intent contains only public registry identifiers. Cleared synchronously.
let pending=null;
const button=(label,action,cls='btn')=>h('button',{type:'button',class:cls,onClick:action},label);
function focusHeading(root){const el=root.querySelector('h1');if(el){el.tabIndex=-1;el.focus();}}
function route(root,ctx,category=null,method=null){
 pending={category,method};
 try{if(ctx.screen==='calculate')app.render(root,ctx);else ctx.go('calculate');}
 finally{pending=null;}
 focusHeading(root);
}
function confirmLeave(ctx,marker){return marker?.dataset.dirty!=='true'||ctx.confirm('Niet-bewaarde invoer wissen en een andere berekening openen?');}
function renderCalculate(root,ctx,previous){
 const intent=pending??previous??{},m=findAvailableMethod(intent.method),c=CATEGORIES.find(c=>c.id===(m?.category??intent.category));
 const marker=h('div',{hidden:true,'data-ux-route':'calculate',dataset:{category:c?.id??'',method:m?.id??'',dirty:'false'}});
 root.append(marker);
 const go=(category,method)=>{if(confirmLeave(ctx,marker))route(root,ctx,category,method);};
 if(!m){
  root.append(h('h1',{},c?.title??'Rekenen'));
  if(c)root.append(button('‹ Alle rekenmodules',()=>go(null,null),'btn btn-ghost'));
  renderCatalogue(root,{category:c?.id??null,openCategory:id=>go(id,null),openMethod:id=>go(null,id)});
  return;
 }
 root.append(h('h1',{},c.title),h('div',{class:'ux-actions'},button('‹ '+c.title,()=>go(c.id,null),'btn btn-ghost'),button('Alle rekenmodules',()=>go(null,null),'btn btn-ghost')),
 h('div',{class:'ux-calculator-intro'},glyph(c.id),h('p',{},c.description+'. Schematische herkenningsillustratie, niet op schaal. Niet-bewaarde invoer kan bij navigatie, synchronisatie of opslaan verdwijnen.')));
 const illustration=h('div',{class:'ux-method-illustration'});const updateIllustration=id=>{const figure=methodIllustration(id);illustration.replaceChildren(...(figure?[figure]:[]));illustration.hidden=!figure;};updateIllustration(m.id);root.append(illustration);
 const host=h('div',{class:'ux-active-calculator'});root.append(host);
 renderers[c.id](host,ctx,m.id);
 host.addEventListener('input',e=>{if(!e.target.matches('[data-ux-method-select]'))marker.dataset.dirty='true';});
 host.addEventListener('click',e=>{if(e.target.closest('button')?.textContent==='Laad invoer uit template')marker.dataset.dirty='true';});
 host.addEventListener('change',e=>{
  if(!e.target.matches('[data-ux-method-select]')){marker.dataset.dirty='true';return;}
  const next=c.id==='units'?unitModes[e.target.value]:e.target.value;
  const selected=findAvailableMethod(next);
  if(!selected||selected.category!==c.id||!confirmLeave(ctx,marker)){
   e.target.value=c.id==='units'?Object.keys(unitModes).find(k=>unitModes[k]===marker.dataset.method):marker.dataset.method;
   e.stopImmediatePropagation();return;
  }
  marker.dataset.method=next;marker.dataset.dirty='false';updateIllustration(next);
 },true);
}
export const app = {
  screens, schemaVersion:SCHEMA, initialData,migrate,merge,getMutationTimestamp,
  renderSettings(page,root) {
    if(page!=='appearance')return;
    const select=h('select',{onChange:e=>{
      const chosen=e.target.value;
      if(!themes.some(([id])=>id===chosen))return;
      theme=chosen;applyTheme();
      try{localStorage.setItem(themeKey,theme)}catch{/* sessiekeuze blijft gelden */}
    }},themes.map(([id,label])=>h('option',{value:id},label)));
    select.value=theme;
    root.replaceChildren(h('label',{class:'field'},h('span',{},'Thema'),select),
      text('Deze weergavevoorkeur wordt alleen op dit apparaat bewaard.'));
  },
  render(root,ctx) {
    // Core clears root on lock. Keep only a public route on a live DOM child,
    // never user input or record IDs in global state or browser storage.
    const old=root.querySelector('[data-ux-route="calculate"]');
    const previous=old?{category:old.dataset.category,method:old.dataset.method}:null;
    root.replaceChildren();
    if(ctx.screen==='calculate')renderCalculate(root,ctx,previous);
    else if(ctx.screen==='workspace'){
      renderWorkspace(root,ctx,{openMethod:id=>route(root,ctx,null,id)});
    }else if(ctx.screen==='references'){
      root.append(h('h1',{},'Referenties'),section('Wetenschappelijke vrijgave',
        text('Er zijn '+listAvailableMethods().filter(m=>m.status==='accepted').length+' vrijgegeven methoden.')),
        section('Beperkingen',text('Niet gecertificeerd voor veiligheidskritische dimensionering, wettelijke compliance of installatievrijgave.')));
      for(const c of CATEGORIES){
       const methods=listAvailableMethods().filter(m=>m.category===c.id);
       root.append(section(c.title,...methods.map(m=>h('details',{},h('summary',{},m.title+' · '+m.id),text((m.candidateAcceptance?CANDIDATE_STATUS_LABEL:'Technisch geaccepteerd')+' · versie '+m.version),text(m.assumptions),text(m.formula),...m.sourceRefs.map(s=>typeof s==='string'?h('p',{},h('a',{href:SOURCES[s],target:'_blank',rel:'noopener noreferrer'},s)):h('p',{},h('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},s.title))),button('Open berekening',()=>route(root,ctx,null,m.id))))));
      }
    }else{
      renderStart(root,ctx,{catalogue:()=>route(root,ctx),category:id=>route(root,ctx,id),method:id=>route(root,ctx,null,id),workspace:()=>{ctx.go('workspace');focusHeading(root);},record:id=>{ctx.go('workspace');const target=Array.from(root.querySelectorAll('[data-record-id]')).find(el=>el.dataset.recordId===id);if(target){target.querySelector('details[data-snapshot-detail]').open=true;const heading=target.querySelector('h3');heading.tabIndex=-1;heading.focus();}else ctx.toast('Berekening niet meer beschikbaar.','error');}});
    }
  }
};

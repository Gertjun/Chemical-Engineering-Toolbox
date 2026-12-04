import { h } from './core/dom.js';
import { initialData, migrate, merge, SCHEMA, getMutationTimestamp } from './domain/workspace.js';
import { searchCategories, listAvailableMethods } from './engineering/registry.js';
import { APP } from './config.js';
import { renderUnits } from './ui/units.js';
import { renderBalances } from './ui/balances.js';
import { renderFlow } from './ui/flow.js';
import { renderHeat } from './ui/heat.js';
import { renderThermo } from './ui/thermo.js';
import { renderEquipment } from './ui/equipment.js';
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
function catalogue(root,withSearch) {
  const list=h('div',{class:'toolbox-grid','aria-live':'polite'});
  const render=query=>{
    const rows=searchCategories(query);
    list.replaceChildren(...(rows.length?rows.map(c=>section(c.title,text(c.description),
      h('p',{class:'toolbox-status'},c.status==='accepted'?'Technisch geaccepteerd':c.status==='implemented'?'Technische kandidaat · nog niet vrijgegeven':'Gepland · nog niet vrijgegeven'))):[text('Geen categorieën gevonden.')]));
  };
  if(withSearch){
    const search=h('input',{type:'search',placeholder:'Zoek op categorie of term',onInput:e=>render(e.target.value)});
    root.append(h('label',{class:'field'},h('span',{},'Zoek rekenmodules'),search));
  }
  render('');
  root.append(list);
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
    root.replaceChildren();
    if(ctx.screen==='calculate'){
      root.append(h('h1',{},'Rekenen'),text('Eenheden, balansen, stroming, warmteoverdracht, thermodynamica en apparatuur technisch geaccepteerd; procesdata en statistiek zijn technische kandidaten.'));
      renderUnits(root);
      renderBalances(root);
      renderFlow(root);
      renderHeat(root);
      renderThermo(root);
      renderEquipment(root);
      renderStatistics(root);
      catalogue(root,true);
    }else if(ctx.screen==='workspace'){
      root.append(h('h1',{},'Werkruimte'),section('Opgeslagen berekeningen',
        text('Nog geen berekeningen. Projecten, scenario’s en historie volgen in fase 8.')),
        section('Privacy',text('Tijdelijke berekeningen worden niet automatisch opgeslagen.')));
    }else if(ctx.screen==='references'){
      root.append(h('h1',{},'Referenties'),section('Wetenschappelijke vrijgave',
        text('Elke methode krijgt een bron, geldigheidsgebied, onafhankelijke referentietests en versie.'),
        text('Er zijn '+listAvailableMethods().length+' vrijgegeven methoden.')),
        section('Beperkingen',text('Niet gecertificeerd voor veiligheidskritische dimensionering, wettelijke compliance of installatievrijgave.')));
    }else{
      root.append(h('h1',{},'Chemical Engineering Toolbox'),
        section('Technisch fundament',text('Fase 7 · procesdata en statistiek. De statistiekcalculator is beschikbaar als technische kandidaat.'),
          h('button',{class:'btn btn-primary',type:'button',onClick:()=>ctx.go('calculate')},'Bekijk rekenmodules')),
        h('h2',{},'Categorieën'));
      catalogue(root,false);
    }
  }
};

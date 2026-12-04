import { h } from './core/dom.js';
import { initialData, migrate, merge, SCHEMA, getMutationTimestamp } from './domain/workspace.js';
import { CATEGORIES, searchCategories, listAvailableMethods } from './engineering/registry.js';
const screens = [
  {id:'start',label:'Start',icon:'overview'},
  {id:'calculate',label:'Rekenen',icon:'swap'},
  {id:'workspace',label:'Werkruimte',icon:'list'},
  {id:'references',label:'Referenties',icon:'check'},
];
const section = (title, ...children) => h('section',{class:'toolbox-panel'},h('h2',{},title),...children);
const text = value => h('p',{},value);
function catalogue(root,ctx,withSearch) {
  const list=h('div',{class:'toolbox-grid','aria-live':'polite'});
  const render=query=>{
    const rows=searchCategories(query);
    list.replaceChildren(...(rows.length?rows.map(c=>section(c.title,text(c.description),
      h('p',{class:'toolbox-status'},'Gepland · nog niet vrijgegeven'))):[text('Geen categorieën gevonden.')]));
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
  render(root,ctx) {
    root.replaceChildren();
    if(ctx.screen==='calculate'){
      root.append(h('h1',{},'Rekenen'),text('Kies straks een gevalideerde rekenmethode. Er zijn nog geen vrijgegeven methoden.'));
      catalogue(root,ctx,true);
    }else if(ctx.screen==='workspace'){
      root.append(h('h1',{},'Werkruimte'),section('Opgeslagen berekeningen',
        text('Nog geen berekeningen. Projecten, scenario’s en historie volgen in fase 8.')),
        section('Privacy',text('Tijdelijke berekeningen worden later niet automatisch opgeslagen.')));
    }else if(ctx.screen==='references'){
      root.append(h('h1',{},'Referenties'),section('Wetenschappelijke vrijgave',
        text('Elke methode krijgt een bron, geldigheidsgebied, onafhankelijke referentietests en versie.'),
        text('Er zijn '+listAvailableMethods().length+' vrijgegeven methoden.')),
        section('Beperkingen',text('Niet gecertificeerd voor veiligheidskritische dimensionering, wettelijke compliance of installatievrijgave.')));
    }else{
      root.append(h('h1',{},'Chemical Engineering Toolbox'),
        section('Technisch fundament',text('Fase 1 · ontwikkelkandidaat. Er zijn nog geen vrijgegeven berekeningen.'),
          h('button',{class:'btn btn-primary',type:'button',onClick:()=>ctx.go('calculate')},'Bekijk rekenmodules')),
        h('h2',{},'Categorieën'));
      catalogue(root,ctx,false);
    }
  }
};

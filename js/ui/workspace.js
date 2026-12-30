import {h,saveFile} from '../core/dom.js';
import {alive,insert,remove,LIMITS,bytes} from '../domain/workspace.js';
import {capture,availability,compareSnapshots,exportJSON,exportCSV} from '../domain/snapshots.js';
import {APP} from '../config.js';
import {findAvailableMethod,CANDIDATE_STATUS_LABEL} from '../engineering/registry.js';
const field=(label,control)=>{control.setAttribute('aria-label',label);return h('label',{class:'field'},h('span',{},label),control);};
const input=(max)=>h('input',{type:'text',maxlength:max,autocomplete:'off'});
const textarea=()=>h('textarea',{rows:3,maxlength:LIMITS.notes,autocomplete:'off'});
const sel=rows=>h('select',{},rows.map(([v,l])=>h('option',{value:v},l)));
const btn=(label,action)=>h('button',{type:'button',class:'btn',onClick:action},label);
const idtime=()=>({id:crypto.randomUUID(),now:Date.now()});
const projectName=(d,id)=>id===null?'Geen project':alive(d.projects).find(p=>p.id===id)?.label??'Project verwijderd of niet beschikbaar';
const note=(s)=>h('p',{},s);
const detail=(title,value)=>h('details',{},h('summary',{},title),h('pre',{class:'snapshot-data'},JSON.stringify(value,null,2)));
async function mutate(ctx,anchor,fn,status){
 try{await ctx.update(d=>{if(!anchor.isConnected)throw Error('Scherm of sessie gewijzigd; opslag afgebroken.');return fn(d);});ctx.toast('Lokaal versleuteld bewaard.','ok');}
 catch(e){if(anchor.isConnected&&status)status.textContent=e.message;}
}
export function favoriteButton(ctx,methodId){
 const existing=alive(ctx.data.favorites).filter(r=>r.methodId===methodId);
 const b=btn(existing.length?'Verwijder favoriet':'Voeg toe aan favorieten',async()=>{const marker=b.closest('.ux-active-calculator')?.parentElement?.querySelector('[data-ux-route=calculate]');if(marker?.dataset.dirty==='true'&&!ctx.confirm('De favoriet wijzigen? Niet-bewaarde invoer kan daarbij verdwijnen.'))return;b.disabled=true;await mutate(ctx,b,d=>{if(existing.length){let n=d;for(const r of alive(d.favorites).filter(v=>v.methodId===methodId))n=remove(n,'favorites',r.id,Date.now());return n;}if(alive(d.favorites).some(r=>r.methodId===methodId))return d;return insert(d,'favorites',{methodId},idtime());});if(b.isConnected)b.disabled=false;});
 return b;
}
export function templatePicker(ctx,methodId,load){
 const choices=alive(ctx.data.templates).map(t=>({t,record:alive(ctx.data.calculations).find(r=>r.id===t.snapshotId)})).filter(({record})=>record&&record.snapshot.methodId===methodId&&availability(record.snapshot));
 const pick=sel([['','Kies template'],...choices.map(({t})=>[t.id,t.label])]);
 const status=h('p',{role:'status'});
 const b=btn('Laad invoer uit template',()=>{const row=choices.find(v=>v.t.id===pick.value);if(!row)return;try{load(row.record);status.textContent='Invoer geladen. Controleer en bevestig aannames opnieuw; bestaand resultaat blijft ongewijzigd.';}catch{status.textContent='Template-invoer niet beschikbaar voor dit formulier.';}});
 b.disabled=!choices.length;
 return h('div',{class:'stack'},field('Template voor '+methodId,pick),b,status);
}
export function savePanel(ctx,result,raw,display,origin=null){
 let snap;
 try{snap=capture(result,raw,display,APP.version);}catch(e){return note('Niet bewaarbaar: '+e.message);}
 const label=input(LIMITS.label);label.value=snap.methodTitle;const notes=textarea();
 const projects=alive(ctx.data.projects),source=origin?alive(ctx.data.calculations).find(r=>r.id===origin):null;
 const project=sel([['','Geen project'],...projects.map(p=>[p.id,p.label])]);if(source&&source.projectId)project.value=source.projectId;
 const parent=sel([['','Nieuwe zelfstandige berekening'],...alive(ctx.data.calculations).filter(r=>r.snapshot.methodId===snap.methodId).map(r=>[r.id,r.label+' · '+projectName(ctx.data,r.projectId)])]);if(source)parent.value=source.id;
 const status=h('p',{role:'status'});const box=h('details',{},h('summary',{},'Bewaar berekening (versleuteld)'),note('Alle invoer, ook de volledige ingevoerde CSV inclusief niet-geselecteerde kolommen, wordt bij expliciet bewaren opgenomen in de versleutelde kluis en kan worden gesynchroniseerd. Geen automatische opslag.'),field('Naam berekening',label),field('Project berekening',project),field('Revisieouder',parent),field('Notities berekening',notes));
 const b=btn('Bewaar snapshot',async()=>{b.disabled=true;const values={label:label.value.trim(),notes:notes.value,projectId:project.value||null,revisionParentId:parent.value||null,snapshot:snap};const meta=idtime();await mutate(ctx,box,d=>insert(d,'calculations',values,meta),status);if(box.isConnected)b.disabled=false;});
 box.append(b,status);return box;
}
export function renderWorkspace(root,ctx,{openMethod}={}){
 const d=ctx.data,projects=alive(d.projects),calculations=alive(d.calculations),templates=alive(d.templates);
 root.append(h('h1',{},'Werkruimte'),note('Historische resultaten blijven ongewijzigd. Bewerking gebeurt als nieuwe snapshot. Verwijderingen zijn blijvend in de synchronisatiegeschiedenis; oudere back-ups herstellen deze records niet.'),note('Domeinopslag: '+bytes(Object.fromEntries(Object.entries(d).filter(([k])=>k!=='__pwaSync')))+' / '+LIMITS.payloadBytes+' bytes (voorlopig budget).'));
 const nav=h('div',{class:'ux-actions','aria-label':'Onderdelen werkruimte'},...[["Projecten","workspace-projects"],["Berekeningen","workspace-calculations"],["Templates en favorieten","workspace-templates"],["Vergelijken","workspace-compare"]].map(([label,id])=>btn(label,()=>{const el=root.querySelector('#'+id);if(el){el.scrollIntoView({block:'start'});const heading=el.querySelector('h2');heading.tabIndex=-1;heading.focus();}})));if(projects.length||calculations.length||templates.length||alive(d.favorites).length)root.append(nav);
 const name=input(LIMITS.label),notes=textarea(),status=h('p',{role:'status'});
 const projectPanel=h('section',{class:'toolbox-panel stack'},h('h2',{},'Projecten'),field('Nieuw project',name),field('Projectomschrijving',notes));
 projectPanel.append(btn('Maak project',()=>mutate(ctx,projectPanel,x=>insert(x,'projects',{label:name.value.trim(),notes:notes.value},idtime()),status)),status);
 for(const p of projects){
  const n=textarea(),ps=h('p',{role:'status'});
  const row=h('section',{class:'toolbox-panel stack'},h('h3',{},p.label),note(p.notes),note(calculations.filter(r=>r.projectId===p.id).length+' berekeningen'),...alive(d.projectNotes).filter(r=>r.projectId===p.id).sort((a,b)=>a.createdAt-b.createdAt).map(r=>note(new Date(r.createdAt).toLocaleString('nl-NL')+' · '+r.notes)),field('Nieuwe notitie '+p.label,n));
  row.append(btn('Voeg projectnotitie toe',()=>mutate(ctx,row,x=>insert(x,'projectNotes',{projectId:p.id,notes:n.value},idtime()),ps)),btn('Verwijder project',async()=>{if(await ctx.confirm('Project verwijderen? Berekeningen en notities blijven behouden, zonder actief project.'))await mutate(ctx,row,x=>remove(x,'projects',p.id,Date.now()),ps);}),ps);projectPanel.append(row);
 }
 projectPanel.id='workspace-projects';root.append(projectPanel);
 const list=h('section',{class:'toolbox-panel stack'},h('h2',{},'Opgeslagen berekeningen'));
 const filter=sel([['all','Alle projecten'],['','Zonder project'],...projects.map(p=>[p.id,p.label])]),query=input(120),items=h('div',{class:'stack'});
 function show(){
  items.replaceChildren();
  const q=query.value.toLocaleLowerCase('nl-NL');
  for(const r of [...calculations].sort((a,b)=>b.createdAt-a.createdAt||a.id.localeCompare(b.id))){
   if(filter.value!=='all'&&(r.projectId??'')!==filter.value||q&&!((r.label+' '+r.snapshot.methodTitle+' '+r.notes).toLocaleLowerCase('nl-NL').includes(q)))continue;
   const s=r.snapshot,st=h('p',{role:'status'}),tn=input(LIMITS.label);tn.value=r.label;
   const row=h('article',{class:'toolbox-panel stack','data-record-id':r.id},h('h3',{},r.label),note(s.methodTitle+' · '+s.methodVersion+' · '+projectName(d,r.projectId)),note(new Date(r.createdAt).toLocaleString('nl-NL')+(r.revisionParentId?' · revisie van '+(calculations.find(v=>v.id===r.revisionParentId)?.label??r.revisionParentId):'')),note(s.status==='warning'?'Resultaat met waarschuwing':'Geldig resultaat'));
   const expanded=h('details',{'data-snapshot-detail':'true'},h('summary',{},'Bekijk berekening'));
   const populate=()=>{if(!expanded.isConnected||expanded.childElementCount>1)return;expanded.append(note(r.notes),note(availability(s)?'Dezelfde methodeversie beschikbaar. Gebruik template voor expliciete nieuwe berekening.':'Historisch resultaat; exacte methodeversie niet beschikbaar. Geen herberekening.'),...(s.methodStatus==='candidate'?[note(CANDIDATE_STATUS_LABEL)]:[]),...s.diagnostics.map(v=>note(v.message)),h('div',{class:'stack'},h('h4',{},'Opgeslagen resultaat'),...(Array.isArray(s.display.rendered)?s.display.rendered.flatMap(v=>typeof v.value==='string'?[note(v.label+': '+v.value)]:[detail(v.label,v.rows??v)]):[detail('Weergave zoals bij berekening',s.display)])),detail('Resultaat en eenheden (historisch)',{outputsSI:s.outputsSI,display:s.display,unitDefinitions:s.unitDefinitions??[]}),detail('Oorspronkelijke invoer',s.originalInputs),detail('Genormaliseerde invoer SI',s.normalizedInputsSI),detail('Methode, versies en bronnen',{formula:s.formulaSnapshot,assumptions:s.assumptions,methodCommit:s.methodCommit,engineVersion:s.engineVersion,unitRegistryVersion:s.unitRegistryVersion,propertyDataset:s.propertyDataset,archive:s.methodArchive??null,...(s.candidateAcceptance?{candidateAcceptance:s.candidateAcceptance}:{}),validationReportId:s.validationReportId??null,inputDefinitions:s.inputDefinitions??null,sources:s.sourceRefs}),field('Templatenaam '+r.label,tn));
   expanded.append(btn('Maak template',()=>mutate(ctx,row,x=>insert(x,'templates',{label:tn.value.trim(),snapshotId:r.id},idtime()),st)),
    btn('Exporteer JSON',async()=>{if(await ctx.confirm('Onversleuteld bestand exporteren? Bevat invoer, resultaten en notities. Bewaar dit alleen op een veilige locatie.')&&row.isConnected)try{await saveFile('toolbox-'+r.id+'.json',exportJSON(r),'application/json');}catch{st.textContent='Export mislukt.';}}),
    btn('Exporteer CSV',async()=>{if(await ctx.confirm('Onversleuteld CSV exporteren? Bevat invoer, resultaten en notities; JSON is het volledige machineleesbare archief.')&&row.isConnected)try{await saveFile('toolbox-'+r.id+'.csv','\ufeff'+exportCSV(r),'text/csv');}catch{st.textContent='Export mislukt.';}}),
    btn('Verwijder snapshot',async()=>{if(await ctx.confirm('Deze snapshot blijvend verwijderen? Afgeleide revisies blijven behouden; gekoppelde templates kunnen niet meer geladen worden.'))await mutate(ctx,row,x=>remove(x,'calculations',r.id,Date.now()),st);}),st);};
   expanded.addEventListener('toggle',()=>{if(expanded.open)populate();});row.append(expanded);items.append(row);
  }
  if(!items.children.length)items.append(note('Geen berekeningen gevonden.'));
 }
 if(calculations.length){list.append(field('Filter project',filter),field('Zoek opgeslagen berekeningen',query),items);filter.addEventListener('change',show);query.addEventListener('input',show);show();}else list.append(note('Nog geen berekeningen bewaard. Open een calculator om een snapshot te bewaren.'));list.id='workspace-calculations';root.append(list);
 const templatePanel=h('section',{class:'toolbox-panel stack'},h('h2',{},'Templates en favorieten'));if(templates.length)templatePanel.append(note('Laad een template in de bijbehorende calculator. Aannames moeten opnieuw worden bevestigd.'));
 for(const t of templates){const s=calculations.find(r=>r.id===t.snapshotId),row=h('div',{class:'stack'},note(t.label+' · '+(s?.snapshot.methodTitle??'Bron verwijderd')));row.append(btn('Verwijder template',()=>mutate(ctx,row,x=>remove(x,'templates',t.id,Date.now()))));templatePanel.append(row);}
 const favs=[...new Set(alive(d.favorites).map(r=>r.methodId))];for(const id of favs){const row=h('div',{class:'stack'},note(findAvailableMethod(id)?.title??id));if(openMethod&&findAvailableMethod(id))row.append(btn('Open berekening',()=>openMethod(id)));row.append(favoriteButton(ctx,id));templatePanel.append(row);}
 if(!templates.length&&!favs.length)templatePanel.append(note('Nog geen templates of favorieten.'));templatePanel.id='workspace-templates';root.append(templatePanel);
 if(calculations.length<2){root.append(h('section',{id:'workspace-compare',class:'toolbox-panel stack'},h('h2',{},'Scenariovergelijking'),note('Bewaar minimaal twee vergelijkbare berekeningen om scenario’s te vergelijken.')));return;}
 const rows=calculations.map(r=>[r.id,r.label+' · '+r.snapshot.methodTitle]),a=sel([['','Kies A'],...rows]),b=sel([['','Kies B'],...rows]),res=h('div',{class:'stack','aria-live':'polite'}),panel=h('section',{class:'toolbox-panel stack'},h('h2',{},'Scenariovergelijking'),note('Vergelijk alleen dezelfde methode, uitvoerbasis en invoerstructuur. Resultaten worden niet herberekend.'),field('Scenario A',a),field('Scenario B',b));
 const svg=(tag,attrs)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
 function compare(){
  res.replaceChildren();
  try{const x=calculations.find(r=>r.id===a.value),y=calculations.find(r=>r.id===b.value);if(!x||!y||x===y)throw Error('Kies twee verschillende berekeningen.');const result=compareSnapshots(x,y);
   res.append(detail('Verschillende invoer (historisch)',{A:x.snapshot.originalInputs,B:y.snapshot.originalInputs}),note('Numerieke uitkomsten op dezelfde opgeslagen SI-basis; eenheden en semantiek staan in beide snapshots.'));
   for(const r of result){const v=h('p',{},r.key+': A '+r.a+' · B '+r.b+' · Δ '+r.difference);const g=svg('svg',{viewBox:'0 0 320 44',class:'workspace-comparison',role:'img','aria-label':r.key+' A '+r.a+' B '+r.b});const scale=Math.max(Math.abs(r.a),Math.abs(r.b))||1;g.append(svg('line',{x1:160,x2:160,y1:0,y2:44,stroke:'currentColor'}));for(const [val,yy,color] of [[r.a,3,'#4488b5'],[r.b,23,'#b45309']]){const w=150*Math.abs(val/scale);g.append(svg('rect',{x:val<0?160-w:160,y:yy,width:w,height:15,fill:color}));}res.append(v,g);}
  }catch(e){res.append(h('p',{class:'form-error'},e.message));}
 }
 a.addEventListener('change',()=>res.replaceChildren());b.addEventListener('change',()=>res.replaceChildren());panel.append(btn('Vergelijk scenario’s',compare),res);panel.id='workspace-compare';root.append(panel);
}

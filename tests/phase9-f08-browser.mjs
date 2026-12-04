// Disposable browser fixture only: inject a candidate into a synthetic copy of the
// approved flow registry at serve time. No source tree mutation, no distribution,
// no real acceptance or production data. Actual app UI, vault and snapshot code.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {extname} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const manifest=JSON.parse(await readFile('release/runtime-0.9.2.json','utf8'));
const paths=new Set([...manifest.files.map(f=>f.path),'dev/phase-9/f08.mjs','dev/phase-9/f08-method.mjs']);
const fixtureCommit='3a721807151ce6bbb0792f69cb217ba60abb684b';
const prefix='/f08-fixture/';
const mime={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const original=await readFile('js/engineering/modules/flow/methods.js','utf8');
const needle='export const FLOW_METHODS=freeze(entries);';
assert.equal(original.split(needle).length,2);
const staged="import {F08_METHOD} from '../../../../dev/phase-9/f08-method.mjs';\n"+original.replace(needle,"export const FLOW_METHODS=freeze([...entries,{...F08_METHOD,status:'accepted',acceptedCommit:'"+fixtureCommit+"',validationReportId:'TEST-ONLY-F08'}]);");
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
 const path=url.pathname.slice(prefix.length)||'index.html';
 if(!paths.has(path)){res.writeHead(404).end();return;}
 try{const body=path==='js/engineering/modules/flow/methods.js'?staged:await readFile(path);res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store'}).end(body);}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{channel:'chrome'});
 const origin='http://127.0.0.1:'+server.address().port;
 const context=await browser.newContext({viewport:{width:320,height:640},serviceWorkers:'block'});
 const page=await context.newPage(),errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));
 context.on('request',r=>{if(!r.url().startsWith(origin+'/'))external.push(r.url());});
 await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 page.setDefaultTimeout(20000);
 await page.goto(origin+prefix);
 const pw='Synthetic-F08-fixture-password-42';
 await page.locator('#form-setup-new [name=password]').fill(pw);await page.locator('#form-setup-new [name=confirm]').fill(pw);
 await page.locator('#form-setup-new [type=submit]').click();await page.getByRole('button',{name:'Nieuwe berekening'}).waitFor();
 const old=await page.evaluate(async()=>{
  const v=await import('./js/core/vault.js'),w=await import('./js/domain/workspace.js'),s=await import('./js/domain/snapshots.js');
  const raw={value:2,from:'kg',to:'g',kind:'mass'};
  const snapshot=s.capture(s.unitResult('unit-conversion',raw,2000),raw,{digits:4,decimal:',',rendered:[{label:'Uitkomst',value:'2000 g'}]},'0.9.2');
  await v.setData(w.insert(v.getData(),'calculations',{label:'Synthetic old record',notes:'Fixture',projectId:null,revisionParentId:null,snapshot},{id:'91000000-0000-4000-8000-000000000001',now:1001}));await v.flush();
  return v.getData().calculations[0];
 });
 const data=()=>page.evaluate(async()=>{const v=await import('./js/core/vault.js');return v.getData();});
 const search=page.getByRole('searchbox',{name:'Zoek een berekening'});
 await search.fill('F08-nozzle');await page.locator('[data-ux-results] [data-method-id=F08-nozzle]').click();
 const form=page.getByRole('region',{name:'Stromingscalculator'});
 assert.equal(await form.getByLabel('Stromingsmethode',{exact:true}).inputValue(),'F08-nozzle');
 for(const [label,value] of [['Absolute stagnatiedruk','200'],['Absolute tegendruk','180'],['Absolute stagnatietemperatuur','300'],['Specifieke gasconstante R (J/(kg·K))','287'],['Verhouding warmtecapaciteiten γ','1,4'],['Uitstroomdoorsnede','0,001'],['Herkomst en geldigheid R en γ','Synthetic gas constants for fixture']])await form.getByLabel(label,{exact:true}).fill(value);
 const calc=form.getByRole('button',{name:'Bereken stroming',exact:true});
 await calc.click();await form.locator('[data-flow-error]').waitFor();assert.equal(await form.locator('[data-flow-output]').count(),0);
 await form.getByRole('checkbox',{name:'Bevestig de vermelde isentrope modelaannames.'}).check();await calc.click();
 await form.locator('[data-flow-output=massFlow]').filter({hasText:'0,288 kg/s'}).waitFor();
 await form.locator('[data-flow-output=regime]').filter({hasText:'Subsonisch'}).waitFor();
 assert.equal((await data()).calculations.length,1);
 for(const width of [320,390,820,1280]){
  await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'F08 overflow '+width);
 }
 await form.getByLabel('Absolute tegendruk',{exact:true}).fill('300');assert.equal(await form.locator('[data-flow-output]').count(),0);await calc.click();await form.locator('[data-flow-error]').waitFor();assert.equal(await form.getByRole('button',{name:'Bewaar snapshot'}).count(),0);
 await form.getByLabel('Absolute tegendruk',{exact:true}).fill('100');await calc.click();await form.locator('[data-flow-output=regime]').filter({hasText:'Verstikt (M = 1)'}).waitFor();
 await form.getByText('Bewaar berekening (versleuteld)',{exact:true}).click();
 await form.getByLabel('Naam berekening').fill('Synthetic F08 result');
 await form.getByRole('button',{name:'Bewaar snapshot',exact:true}).click();
 await page.waitForFunction(async()=>{const v=await import('./js/core/vault.js');return v.getPersistedRevision()===v.getRevision()&&v.getData().calculations.some(r=>r.label==='Synthetic F08 result');});
 const saved=(await data()).calculations.find(r=>r.label==='Synthetic F08 result'),s=saved.snapshot;
 assert.equal(s.methodId,'F08-nozzle');assert.equal(s.methodCommit,fixtureCommit);assert.equal(s.validationReportId,'TEST-ONLY-F08');
 assert.equal(s.normalizedInputsSI.p0,200000);assert.equal(s.normalizedInputsSI.pb,100000);assert.equal(s.originalInputs.p0.unit,'kPaa');
 assert.equal(s.status,'warning');assert.equal(s.outputsSI.mach,1);assert.equal(s.outputsSI.regime,'Verstikt (M = 1)');
 assert.ok(s.diagnostics.length);assert.equal(s.sourceRefs[0].sourceVersion,'NASA-Glenn-2021+access-2026-12-04');
 assert.ok(s.unitDefinitions.some(u=>u.id==='kPaa'&&u.kind==='pressureAbsolute'));
 assert.deepEqual((await data()).calculations.find(r=>r.id===old.id),old);
 const exports=await page.evaluate(async saved=>{const s=await import('./js/domain/snapshots.js');return {json:s.exportJSON(saved),csv:s.exportCSV(saved)}},saved);
 assert.deepEqual(JSON.parse(exports.json).record,saved);assert.ok(exports.csv.includes('snapshot.outputsSI.massFlow'));assert.ok(exports.csv.includes('TEST-ONLY-F08'));
 await page.reload();await page.locator('#form-unlock [name=password]').fill(pw);await page.locator('#form-unlock [type=submit]').click();await page.getByRole('button',{name:'Nieuwe berekening'}).waitFor();
 assert.deepEqual((await data()).calculations.find(r=>r.id===saved.id),saved);assert.deepEqual((await data()).calculations.find(r=>r.id===old.id),old);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS: isolated F08 test-only registry, real form, invalid clearing, explicit encrypted save, source/units/JSON/CSV, old snapshot preservation, password reopen, four widths; no runtime release');
 await context.close();
}finally{await browser?.close();await new Promise(r=>server.close(r));}

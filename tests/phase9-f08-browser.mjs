// Exact allowlisted v0.9.3 to candidate upgrade at one local origin.
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,extname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {collect} from '../tools/package-pages.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const prefix='/f08-upgrade/';
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const published=JSON.parse(await readFile('release/runtime-0.9.3.json','utf8'));
const candidate=JSON.parse(await readFile('release/runtime-0.10.0-dev.2.json','utf8'));
const oldRoot=await mkdtemp(join(tmpdir(),'toolbox-f08-old-'));
let runtime,nextRuntime;
try{
 const archive=execFileSync('git',['archive','cd83692bdaa84f0999a8d7e8ba3945e0fcacd507',...published.files.map(f=>f.path)],{maxBuffer:20_000_000});
 execFileSync('tar',['-xf','-','-C',oldRoot],{input:archive});
 runtime=await collect(oldRoot,published);
 nextRuntime=await collect(process.cwd(),candidate,{candidate:true});
}finally{await rm(oldRoot,{recursive:true,force:true});}
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
 const path=url.pathname.slice(prefix.length)||'index.html';
 const body=runtime.get(path);
 if(!body){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store'}).end(body);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{channel:'chrome'});
 const origin='http://127.0.0.1:'+server.address().port;
 const context=await browser.newContext({viewport:{width:320,height:640}});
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
  const snapshot=s.capture(s.unitResult('unit-conversion',raw,2000),raw,{digits:4,decimal:',',rendered:[{label:'Uitkomst',value:'2000 g'}]},'0.9.3');
  const id=n=>'91000000-0000-4000-8000-'+String(n).padStart(12,'0');
  const calculation={label:'Synthetic old record',notes:'Fixture',projectId:null,revisionParentId:null,snapshot};
  let domain=w.insert(v.getData(),'calculations',calculation,{id:id(1),now:1001});
  domain=w.insert(domain,'calculations',{...calculation,revisionParentId:id(1)},{id:id(2),now:1002});
  domain=w.insert(domain,'calculations',calculation,{id:id(3),now:1003});
  domain=w.remove(domain,'calculations',id(3),1004);
  await v.setData(domain);await v.flush();
  return v.getData().calculations;
 });
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.equal(await page.evaluate(async()=>(await import('./js/config.js')).APP.version),'0.9.3');
 const before=await page.evaluate(async()=>{
  const v=await import('./js/core/vault.js');
  return {wrappedKey:v.getEnvelope().wrappedKey,settings:v.getDeviceSettings()};
 });
 runtime=nextRuntime;
 await page.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration.update();});
 await page.locator('#update-btn').waitFor();
 await page.locator('#update-btn').click();
 await page.locator('#form-unlock [name=password]').fill(pw);
 await page.locator('#form-unlock [type=submit]').click();
 await page.getByRole('button',{name:'Nieuwe berekening',exact:true}).waitFor();
 assert.deepEqual(await page.evaluate(async()=>{
  const v=await import('./js/core/vault.js');
  return {wrappedKey:v.getEnvelope().wrappedKey,settings:v.getDeviceSettings()};
 }),before);
 assert.equal(await page.evaluate(async()=>(await import('./js/config.js')).APP.version),candidate.version);
 assert.deepEqual((await page.evaluate(()=>caches.keys())).filter(k=>k.startsWith('shell:')),['shell:'+prefix+':'+candidate.version]);
 await context.setOffline(true);
 await page.reload();
 await page.locator('#form-unlock [name=password]').fill(pw);
 await page.locator('#form-unlock [type=submit]').click();
 await page.getByRole('button',{name:'Nieuwe berekening',exact:true}).waitFor();
 const data=()=>page.evaluate(async()=>{const v=await import('./js/core/vault.js');return v.getData();});
 const search=page.getByRole('searchbox',{name:'Zoek een berekening'});
 await search.fill('F08-nozzle');await page.locator('[data-ux-results] [data-method-id=F08-nozzle]').click();
 const form=page.getByRole('region',{name:'Stromingscalculator'});
 await form.getByText('Ontwikkelkandidaat · onafhankelijke wetenschappelijke beoordeling open',{exact:false}).first().waitFor();
 assert.equal(await form.getByLabel('Stromingsmethode',{exact:true}).inputValue(),'F08-nozzle');
 for(const [label,value] of [['Absolute stagnatiedruk','200'],['Absolute tegendruk','180'],['Absolute stagnatietemperatuur','300'],['Specifieke gasconstante R (J/(kg·K))','287'],['Verhouding warmtecapaciteiten γ','1,4'],['Uitstroomdoorsnede','0,001'],['Herkomst en geldigheid R en γ','Synthetic gas constants for fixture']])await form.getByLabel(label,{exact:true}).fill(value);
 const calc=form.getByRole('button',{name:'Bereken stroming',exact:true});
 await calc.click();await form.locator('[data-flow-error]').waitFor();assert.equal(await form.locator('[data-flow-output]').count(),0);
 await form.getByRole('checkbox',{name:'Bevestig de vermelde isentrope modelaannames.'}).check();await calc.click();
 await form.locator('[data-flow-output=massFlow]').filter({hasText:'0,288 kg/s'}).waitFor();
 await form.locator('[data-flow-output=regime]').filter({hasText:'Subsonisch'}).waitFor();
 assert.deepEqual((await data()).calculations,old);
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
 assert.equal(s.methodId,'F08-nozzle');assert.equal(s.methodCommit,'ecb40f4a6769b0f7ee2e6b83d706d79935c71055');assert.equal(s.methodStatus,'candidate');
 assert.equal(s.candidateAcceptance.scientificReview,'pending');assert.equal(s.candidateAcceptance.workflowRunId,47403733256);
 assert.equal(s.normalizedInputsSI.p0,200000);assert.equal(s.normalizedInputsSI.pb,100000);assert.equal(s.originalInputs.p0.unit,'kPaa');
 assert.equal(s.status,'warning');assert.equal(s.outputsSI.mach,1);assert.equal(s.outputsSI.regime,'Verstikt (M = 1)');
 assert.ok(s.diagnostics.length);assert.equal(s.sourceRefs[0].sourceVersion,'NASA-Glenn-2021+access-2026-12-04');
 assert.ok(s.unitDefinitions.some(u=>u.id==='kPaa'&&u.kind==='pressureAbsolute'));
 assert.deepEqual((await data()).calculations.filter(r=>r.id!==saved.id),old);
 const exports=await page.evaluate(async saved=>{const s=await import('./js/domain/snapshots.js');return {json:s.exportJSON(saved),csv:s.exportCSV(saved)}},saved);
 assert.deepEqual(JSON.parse(exports.json).record,saved);assert.ok(exports.csv.includes('snapshot.outputsSI.massFlow'));assert.ok(exports.csv.includes('snapshot.candidateAcceptance.scientificReview'));
 await page.reload();await page.locator('#form-unlock [name=password]').fill(pw);await page.locator('#form-unlock [type=submit]').click();await page.getByRole('button',{name:'Nieuwe berekening'}).waitFor();
 assert.deepEqual((await data()).calculations.find(r=>r.id===saved.id),saved);assert.deepEqual((await data()).calculations.filter(r=>r.id!==saved.id),old);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS: exact v0.9.3 upgrade, offline F08 calculation and encrypted reopen, real limited acceptance in JSON/CSV, old snapshot preservation and four widths');
 await context.close();
}finally{await browser?.close();await new Promise(r=>server.close(r));}

// Independent same-runner comparison and real service-worker update, synthetic data only.
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,extname,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const baseline='9688264ba21b0af82a8d0689fb88a1050bbd0c79',candidateVersion='0.10.0-dev.2';
// Published version that installed apps upgrade from.
const published='cd83692bdaa84f0999a8d7e8ba3945e0fcacd507',publishedVersion='0.9.3';
const tmp=await mkdtemp(join(tmpdir(),'toolbox-ux-')),publishedTmp=await mkdtemp(join(tmpdir(),'toolbox-published-'));
const baselineManifest=JSON.parse(await readFile('release/runtime-0.8.2.json','utf8'));
const candidateManifest=JSON.parse(await readFile('release/runtime-0.10.0-dev.2.json','utf8'));
const publishedManifest=JSON.parse(await readFile('release/runtime-0.9.3.json','utf8'));
const publishedPaths=new Set(publishedManifest.files.map(f=>f.path));
const basePaths=new Set(baselineManifest.files.map(f=>f.path)),candidatePaths=new Set(candidateManifest.files.map(f=>f.path));
const archive=execFileSync('git',['archive',baseline,...basePaths],{maxBuffer:20_000_000});
execFileSync('tar',['-xf','-','-C',tmp],{input:archive});
execFileSync('tar',['-xf','-','-C',publishedTmp],{input:execFileSync('git',['archive',published,...publishedPaths],{maxBuffer:20_000_000})});
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const upgraded=new Set();
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),[,scope,...parts]=url.pathname.split('/'),path=parts.join('/')||'index.html';
 const old=scope==='base'||scope==='upgrade'&&!upgraded.has(scope)?{dir:tmp,paths:basePaths}:scope==='update'&&!upgraded.has(scope)?{dir:publishedTmp,paths:publishedPaths}:null;
 const source=old??{dir:process.cwd(),paths:candidatePaths};
 if(!['base','candidate','upgrade','update'].includes(scope)||!source.paths.has(path)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store'}).end(await readFile(join(source.dir,path)));}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,pw='Synthetic-UX-test-password-42';
let browser;
const errors=[],external=[];
async function setup(scope){
 const context=await browser.newContext({viewport:{width:1280,height:844},colorScheme:'light'}),page=await context.newPage();
 page.setDefaultTimeout(20000);
 page.on('pageerror',e=>errors.push(e.message));
 context.on('request',r=>{if(!r.url().startsWith(origin+'/'))external.push(r.url())});
 await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await page.goto(origin+'/'+scope+'/');await page.locator('#screen-setup').waitFor();
 await page.locator('#form-setup-new [name=password]').fill(pw);await page.locator('#form-setup-new [name=confirm]').fill(pw);
 await page.locator('#form-setup-new [type=submit]').click();await page.locator('#screen-app').waitFor();
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 return {page,context};
}
const goStart=p=>p.locator('.app-nav-btn[data-screen=start]').click();
async function seed(page){
 // Persist deterministic old-version snapshots using the same domain contract in both variants.
 return page.evaluate(async()=>{
  const v=await import('./js/core/vault.js'),w=await import('./js/domain/workspace.js'),s=await import('./js/domain/snapshots.js');
  const id=n=>'90000000-0000-4000-8000-'+String(n).padStart(12,'0'),meta=n=>({id:id(n),now:1000+n});
  let d=v.getData();d=w.insert(d,'projects',{label:'Synthetic UX project',notes:'Fixture'},meta(1));
  for(let i=2;i<=21;i++){
   const raw={value:i,from:'kg',to:'g',kind:'mass'};
   const snapshot=s.capture(s.unitResult('unit-conversion',raw,i*1000),raw,{digits:4,decimal:',',outputUnit:'g',rendered:[{label:'Uitkomst',value:(i*1000)+' g'}]},'0.8.2');
   d=w.insert(d,'calculations',{label:'Synthetic UX '+i,notes:'Fixture',projectId:id(1),revisionParentId:null,snapshot},meta(i));
  }
  d=w.insert(d,'favorites',{methodId:'F03'},meta(22));
  d=w.insert(d,'templates',{label:'Synthetic template',snapshotId:id(2)},meta(23));
  d=w.remove(d,'calculations',id(3),2000);
  await v.setData(d);await v.flush();
  const current=v.getData(),{__pwaSync,...domain}=current;
  return {domain,wrappedKey:v.getEnvelope().wrappedKey,settings:v.getDeviceSettings(),ledger:__pwaSync?.deletions??{}};
 });
}
async function reloadUnlocked(page,password=pw){
 await page.reload();await page.locator('#form-unlock [name=password]').fill(password);await page.locator('#form-unlock [type=submit]').click();await page.locator('#screen-app').waitFor();
}
const median=a=>{const b=a.slice().sort((x,y)=>x-y),n=b.length;return (b[Math.floor((n-1)/2)]+b[Math.ceil((n-1)/2)])/2};
const summary=a=>({median:median(a),min:Math.min(...a),max:Math.max(...a),n:a.length});
async function measure(page,isCandidate,task){
 await goStart(page);
 return page.evaluate(({isCandidate,task})=>{
  const root=document.querySelector('#app-root'),now=performance.now();
  if(task==='method'){
   if(isCandidate){const search=root.querySelector('input[type=search]');search.value='S02-linear';search.dispatchEvent(new Event('input',{bubbles:true}));root.querySelector('[data-method-id=S02-linear]').click();}
   else{root.querySelector('button').click();const select=root.querySelector('select[aria-label=Statistiekmethode]');select.value='S02-linear';select.dispatchEvent(new Event('change',{bubbles:true}));}
   const select=root.querySelector('select[aria-label=Statistiekmethode]');if(!select||select.value!=='S02-linear')throw Error('Comparable method not reached');
  }else{
   if(isCandidate){Array.from(root.querySelectorAll('button')).find(b=>b.textContent==='Werkruimte').click();}
   else document.querySelector('.app-nav-btn[data-screen=workspace]').click();
   if(!Array.from(root.querySelectorAll('h2')).some(h=>h.textContent==='Opgeslagen berekeningen'))throw Error('Comparable workspace not reached');
  }
  // Synchronous layout flush: no simulated sleep or Playwright RPC time included.
  const rect=root.getBoundingClientRect();
  if(!rect.height)throw Error('No layout');
  const ms=performance.now()-now,nodes=root.querySelectorAll('*').length;
  return {ms,nodes};
 },{isCandidate,task});
}
async function assessThemes(page){
 const themes=['','light','dark','black','navy','soft','contrast'];
 const findings=[];
 for(const theme of themes){
  for(const scheme of theme===''?['light','dark']:['light']){
   await page.emulateMedia({colorScheme:scheme});
   await goStart(page);await page.locator('.app-nav-btn[data-screen=settings]').click();await page.locator('[data-page=appearance]').click();await page.getByRole('combobox',{name:'Thema'}).selectOption(theme);await goStart(page);
   const v=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
    function rgb(c){ctx.clearRect(0,0,1,1);ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3);}
    function lum(c){return rgb(c).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);}
    const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
    const card=document.querySelector('.ux-module'),style=getComputedStyle(card),bg=style.backgroundColor,small=getComputedStyle(card.querySelector('small')),glyph=getComputedStyle(card.querySelector('path')),primary=getComputedStyle(document.querySelector('.ux-actions .btn-primary')),focus=style.getPropertyValue('--accent').trim(),rect=card.getBoundingClientRect();
    // computed SVG stroke resolves light-dark() and CSS variables
    return {text:ratio(style.color,bg),muted:ratio(small.color,bg),outline:ratio(style.borderTopColor,bg),glyph:ratio(glyph.stroke,bg),primary:ratio(primary.color,primary.backgroundColor),height:rect.height,width:rect.width,focus:ratio(glyph.stroke,bg)};
   });
   findings.push({theme:theme||'system',scheme,...v});
   assert.ok(v.text>=4.5&&v.muted>=4.5&&v.primary>=4.5&&v.outline>=3&&v.glyph>=3&&v.focus>=3,JSON.stringify({theme,scheme,...v}));
   assert.ok(v.height>=44&&v.width>=44);
  }
 }
 console.log('UX THEME CONTRAST '+JSON.stringify(findings));
 // Keyboard route and focus, real DOM at phone and desktop CSS widths.
 await goStart(page);
 const card=page.locator('[data-category-id=flow]');await card.focus();await page.keyboard.press('Enter');
 await page.locator('[data-method-id=F03]').focus();await page.keyboard.press('Enter');
 assert.equal(await page.locator('[data-ux-method-select]').inputValue(),'F03');
 assert.ok(await page.evaluate(()=>document.activeElement===document.querySelector('#app-root h1')));
 for(const width of [320,390,820,1280]){
  await page.setViewportSize({width,height:844});
  const dims=await page.evaluate(()=>{const e=document.querySelector('.ux-calculator-columns');return {columns:getComputedStyle(e).gridTemplateColumns.split(' ').length,available:document.querySelector('.ux-active-calculator').clientWidth,overflow:document.documentElement.scrollWidth>innerWidth};});
  assert.equal(dims.overflow,false,JSON.stringify({width,...dims}));assert.equal(dims.columns,dims.available>=960?2:1,JSON.stringify({width,...dims}));
 }
 await goStart(page);await page.setViewportSize({width:320,height:640});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'320px CSS / zoom-equivalent layout');
 console.log('PASS: app-owned contrast in seven themes including system light/dark, keyboard route, calculator column and 320px layout');
}
try{
 browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{channel:'chrome'});
 const b=await setup('base'),c=await setup('candidate');
 const rows=[],regressions=[];
 for(const state of ['empty','populated']){
  if(state==='populated'){const bd=await seed(b.page),cd=await seed(c.page);assert.deepEqual(cd.domain,bd.domain);await reloadUnlocked(b.page);await reloadUnlocked(c.page);}
  for(const width of [320,390,820,1280]){
   await b.page.setViewportSize({width,height:844});await c.page.setViewportSize({width,height:844});
   for(const task of ['method','workspace']){
    const B=[],C=[],BN=[],CN=[];let requestsB=0,requestsC=0;
    const rb=()=>requestsB++,rc=()=>requestsC++;b.page.on('request',rb);c.page.on('request',rc);
    for(let i=0;i<13;i++){
     let x,y;if(i%2===0){x=await measure(b.page,false,task);y=await measure(c.page,true,task);}else{y=await measure(c.page,true,task);x=await measure(b.page,false,task);}
     if(i>=3){B.push(x.ms);C.push(y.ms);BN.push(x.nodes);CN.push(y.nodes);}
    }
    b.page.off('request',rb);c.page.off('request',rc);
    const baselineMs=summary(B),candidateMs=summary(C),delta=baselineMs.median===0?(candidateMs.median===0?0:Infinity):100*(candidateMs.median/baselineMs.median-1);
    const row={state,width,task,baselineMs,candidateMs,deltaPct:Number.isFinite(delta)?delta:'baseline below resolution',baselineNodes:median(BN),candidateNodes:median(CN),requestsB,requestsC};
    rows.push(row);if(delta>10)regressions.push(row);console.log('UX PERF '+JSON.stringify(row));
   }
  }
 }
 // Report >10% signals without pretending that CI success is owner approval of them.
 // The technical acceptance gate remains open if any row is flagged.
 console.log('UX PERFORMANCE REVIEW '+JSON.stringify({scenarios:rows.length,pairsPerScenario:10,regressions}));
 await assessThemes(c.page);
 await b.context.close();await c.context.close();
 // Real upgrade: old SW installed at identical scope; server changes only after old history is persisted.
 for(const [scope,oldVersion] of [['upgrade','0.8.2'],['update',publishedVersion]]){
 const u=await setup(scope),before=await seed(u.page);assert.equal(before.domain.calculations.length,20);
 await reloadUnlocked(u.page);upgraded.add(scope);
 await u.page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update();});
 await u.page.locator('#update-btn').waitFor();await u.page.locator('#update-btn').click();
 await u.page.locator('#form-unlock [name=password]').waitFor();await u.page.locator('#form-unlock [name=password]').fill(pw);await u.page.locator('#form-unlock [type=submit]').click();
 await u.page.getByRole('button',{name:'Nieuwe berekening',exact:true}).waitFor();
 const after=await u.page.evaluate(async()=>{const v=await import('./js/core/vault.js'),{APP}=await import('./js/config.js'),{__pwaSync,...domain}=v.getData();return {version:APP.version,domain,wrappedKey:v.getEnvelope().wrappedKey,settings:v.getDeviceSettings(),ledger:__pwaSync?.deletions??{},caches:await caches.keys()};});
 assert.equal(after.version,candidateVersion);assert.deepEqual(after.domain,before.domain);assert.deepEqual(after.wrappedKey,before.wrappedKey);assert.deepEqual(after.settings,before.settings);
 for(const [k,v] of Object.entries(before.ledger))assert.deepEqual(after.ledger[k],v);
 assert.ok(after.caches.includes('shell:/'+scope+'/:'+candidateVersion));assert.ok(!after.caches.includes('shell:/'+scope+'/:'+oldVersion));
 await u.context.setOffline(true);await reloadUnlocked(u.page);await u.page.getByRole('button',{name:'Nieuwe berekening',exact:true}).waitFor();
 const offlineDomain=await u.page.evaluate(async()=>{const v=await import('./js/core/vault.js'),{__pwaSync,...domain}=v.getData();return domain;});
 assert.deepEqual(offlineDomain,before.domain);
 // Change the password through the settings form directly after an edit, then reopen offline.
 const next='Synthetic-UX-changed-password-43';
 await u.page.locator('.app-nav-btn[data-screen=settings]').click();await u.page.locator('[data-page=security]').click();
 await u.page.getByText('Wachtwoord wijzigen',{exact:true}).first().click();
 const form=u.page.locator('#form-password');
 await form.locator('[name=current]').fill(pw);await form.locator('[name=next]').fill(next);await form.locator('[name=confirm]').fill(next);
 const edited=await u.page.evaluate(async()=>{
  const v=await import('./js/core/vault.js'),w=await import('./js/domain/workspace.js');
  const saving=v.setData(w.insert(v.getData(),'projects',{label:'Saved during password change',notes:'Fixture'},{id:'90000000-0000-4000-8000-000000000099',now:3000}));
  const {__pwaSync,...domain}=v.getData();
  document.querySelector('#form-password').requestSubmit();
  await saving;return domain;
 });
 await u.page.waitForFunction(()=>!document.querySelector('#form-password [name=next]').value);
 assert.equal(await u.page.locator('#password-error').isVisible(),false);
 await u.page.evaluate(async()=>{const v=await import('./js/core/vault.js');await v.flush();});
 await reloadUnlocked(u.page,next);
 assert.deepEqual(await u.page.evaluate(async()=>{const v=await import('./js/core/vault.js'),{__pwaSync,...domain}=v.getData();return domain;}),edited);
 await u.context.close();assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS: genuine service-worker upgrade '+oldVersion+' to '+candidateVersion+', old snapshots/tombstones, password wrapping, settings, password change during an edit and offline reopen');
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));await rm(tmp,{recursive:true,force:true});await rm(publishedTmp,{recursive:true,force:true});}

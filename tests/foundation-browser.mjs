import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const prefix='/toolbox/';
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return}
  const path=url.pathname.slice(prefix.length)||'index.html';
  const type=mime[extname(path)];
  if(!type||!/^[-a-zA-Z0-9._/]+$/.test(path)||path.split('/').includes('..')){res.writeHead(404).end();return}
  try{res.writeHead(200,{'Content-Type':type}).end(await readFile(path))}catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{channel:'chrome'});
  const origin='http://127.0.0.1:'+server.address().port;
  const context=await browser.newContext({viewport:{width:320,height:640}});
  const page=await context.newPage(),errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));context.on('request',r=>{if(!r.url().startsWith(origin+'/'))external.push(r.url())});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await page.goto(origin+prefix);page.setDefaultTimeout(15000);
  await page.locator('#screen-setup').waitFor();
  const pw='Synthetic-toolbox-password-42';
  await page.locator('#form-setup-new [name=password]').fill(pw);
  await page.locator('#form-setup-new [name=confirm]').fill(pw);
  await page.locator('#form-setup-new [type=submit]').click();
  await page.getByRole('button',{name:'Bekijk rekenmodules'}).waitFor();
  await page.getByRole('button',{name:'Bekijk rekenmodules'}).click();
  await page.getByText('Eenheden en conversies',{exact:true}).waitFor();
  const search=page.getByRole('searchbox',{name:'Zoek rekenmodules'});
  await search.fill('statistiek');await page.getByText('Procesdata en statistiek',{exact:true}).waitFor();
  assert.equal(await page.getByText('Eenheden en conversies',{exact:true}).count(),0);
  await search.fill('onbekende zoekterm');await page.getByText('Geen categorieën gevonden.').waitFor();
  await page.locator('[data-screen=workspace]').click();await page.getByText('Opgeslagen berekeningen',{exact:true}).waitFor();
  await page.locator('[data-screen=references]').click();await page.getByText('Er zijn 0 vrijgegeven methoden.').waitFor();
  for(const width of [320,390,820,1280]){
    await page.setViewportSize({width,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'overflow '+width);
  }
  assert.equal(await page.evaluate(async()=>{const v=await import('./js/core/vault.js');const before=v.getData();try{await v.setData({schema:1,items:[]});return false}catch{return v.getData().appId===before.appId}}),true);
  await page.locator('[data-screen=settings]').click();
  await page.locator('[data-page=appearance]').click();
  await page.getByRole('combobox',{name:'Thema'}).selectOption('black');
  assert.equal(await page.locator('html').getAttribute('data-pwa-theme'),'black');
  await page.locator('[data-screen=start]').click();
  await page.getByRole('button',{name:'Bekijk rekenmodules'}).waitFor();
  const images=await page.evaluate(async()=>{
    const sources=[['icons/icon-192.png',192],['icons/icon-512.png',512],['icons/icon-maskable-512.png',512],['icons/apple-touch-icon.png',180],['icons/favicon-32.png',32]];
    return Promise.all(sources.map(async([src,size])=>{
      const img=new Image();img.src=src;await img.decode();
      return img.naturalWidth===size&&img.naturalHeight===size;
    }));
  });
  assert.ok(images.every(Boolean),'all installation icons decode at declared dimensions');
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  assert.equal(await page.evaluate(async()=>{const keys=await caches.keys();return keys.includes('shell:/toolbox/:0.1.1')}),true);
  await context.setOffline(true);
  await page.reload();await page.locator('#form-unlock [name=password]').fill(pw);
  await page.locator('#form-unlock [type=submit]').click();await page.getByRole('button',{name:'Bekijk rekenmodules'}).waitFor();
  assert.equal(await page.locator('html').getAttribute('data-pwa-theme'),'black');
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  await context.close();
  console.log('PASS: toolbox shell, category search, app identity, encrypted vault and offline reopen');
}finally{await browser?.close();await new Promise(r=>server.close(r))}

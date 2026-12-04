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
  await page.getByLabel('Grootheid',{exact:true}).selectOption('temperatureAbsolute');
  await page.getByLabel('Van',{exact:true}).selectOption('C');
  await page.getByLabel('Naar',{exact:true}).selectOption('K');
  await page.getByLabel('Invoerwaarde').fill('0');
  await page.getByLabel('Max. significante cijfers').selectOption('6');
  await page.locator('[data-unit-result]').filter({hasText:'273,15 K'}).waitFor();
  await page.getByLabel('Invoerwaarde').fill('-274');
  await page.locator('[data-unit-error]').waitFor();assert.equal(await page.locator('[data-unit-result]').count(),0);
  await page.getByLabel('Grootheid',{exact:true}).selectOption('pressureAbsolute');
  await page.getByLabel('Van',{exact:true}).selectOption('barg');
  await page.getByLabel('Naar',{exact:true}).selectOption('bara');
  await page.getByLabel('Invoerwaarde').fill('0');
  await page.getByLabel('Absolute referentiedruk (bar)',{exact:true}).fill('0,98');
  await page.locator('[data-unit-result]').filter({hasText:'0,98 bar (abs)'}).waitFor();
  await page.getByLabel('Conversietype').selectOption('context');
  await page.getByLabel('Van',{exact:true}).selectOption('kg');
  await page.getByLabel('Naar',{exact:true}).selectOption('m3');
  await page.getByLabel('Invoerwaarde').fill('1000');
  await page.getByLabel('ρ (kg/m³)',{exact:true}).fill('800');
  await page.locator('[data-unit-result]').filter({hasText:'1,25 m³'}).waitFor();
  await page.getByLabel('Conversietype').selectOption('gas');
  await page.getByLabel('Van',{exact:true}).selectOption('m3');
  await page.getByLabel('Naar',{exact:true}).selectOption('m3');
  await page.getByLabel('Invoerwaarde').fill('10');
  await page.getByLabel('Vochtbasis voor beide toestanden').selectOption('dry');
  const source=page.getByRole('group',{name:'Broncondities'}),target=page.getByRole('group',{name:'Doelcondities'});
  for(const [group,p,z] of [[source,'2','1'],[target,'1','0,9']]){
    await group.getByLabel('Absolute druk (bar)').fill(p);
    await group.getByLabel('Temperatuur (°C)').fill('26,85');
    await group.getByLabel('Compressibiliteitsfactor Z').fill(z);
  }
  await page.locator('[data-unit-error]').waitFor();assert.equal(await page.locator('[data-unit-result]').count(),0);
  await page.getByRole('checkbox',{name:/Zelfde gassamenstelling/}).check();
  await page.locator('[data-unit-result]').filter({hasText:'18 m³'}).waitFor();
  for(const width of [320,390,820,1280]){
    await page.setViewportSize({width,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'gas calculator overflow '+width);
  }
  await page.getByLabel('Conversietype').selectOption('direct');
  await page.setViewportSize({width:320,height:640});
  const method=page.getByLabel('Balansmethode',{exact:true}),calculate=page.getByRole('button',{name:'Bereken balans',exact:true});
  await method.selectOption('B02-mix-mass');
  await page.getByLabel('Hoeveelheid rij 1',{exact:true}).fill('100');
  await page.getByLabel('Hoeveelheid rij 2',{exact:true}).fill('100');
  await page.getByLabel('Massafractie rij 1',{exact:true}).fill('10');
  await page.getByLabel('Massafractie rij 2',{exact:true}).fill('30');
  await calculate.click();
  await page.locator('[data-balance-output=fraction]').filter({hasText:'20 % (m/m)'}).waitFor();
  await page.getByRole('button',{name:'Rij toevoegen',exact:true}).click();
  assert.equal(await page.locator('[data-balance-output]').count(),0);
  await calculate.click();await page.locator('[data-balance-error]').waitFor();
  await page.getByRole('button',{name:'Verwijder rij 3',exact:true}).click();
  await calculate.click();await page.locator('[data-balance-output=total]').filter({hasText:'200 kg'}).waitFor();
  for(const width of [320,390,820,1280]){
    await page.setViewportSize({width,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'balance overflow '+width);
  }
  await method.selectOption('B01');
  await page.getByLabel('Balansmodus').selectOption('transient');
  await page.getByLabel('Accumulatie rij 1',{exact:true}).waitFor();
  await page.getByLabel('Balansmodus').selectOption('steady');
  await page.getByLabel('Accumulatie rij 1',{exact:true}).waitFor({state:'hidden'});
  await page.getByLabel('Balansdoel').selectOption('outlet');
  await page.getByLabel('Uit rij 1',{exact:true}).waitFor({state:'hidden'});
  await page.getByLabel('Component rij 1',{exact:true}).fill('A');
  for(const [label,v] of [['In rij 1','10'],['Generatie rij 1','0'],['Consumptie rij 1','0']])await page.getByLabel(label,{exact:true}).fill(v);
  await calculate.click();const outletRows=page.getByText('Uit: 10 kg/s',{exact:true});assert.equal(await outletRows.count(),2);for(const node of await outletRows.all())assert.ok(await node.isVisible());
  await method.selectOption('B05');
  await page.getByRole('button',{name:'Rij toevoegen',exact:true}).click();
  await page.getByLabel('Fractie maximale reactieomzetting (%)',{exact:true}).fill('50');
  for(const [i,name,formula,coefficient,feed] of [[1,'A','H2','-2','6'],[2,'B','O2','-1','2'],[3,'C','H2O','2','0']]){
    await page.getByLabel('Naam rij '+i,{exact:true}).fill(name);
    await page.getByLabel('Formule rij '+i,{exact:true}).fill(formula);
    await page.getByLabel('Stoichiometrie (− reactant, + product, 0 inert) rij '+i,{exact:true}).fill(coefficient);
    await page.getByLabel('Beginhoeveelheid rij '+i,{exact:true}).fill(feed);
  }
  await calculate.click();await page.locator('[data-balance-output=extent]').filter({hasText:'1 mol'}).waitFor();
  await page.getByLabel('Stoichiometrie (− reactant, + product, 0 inert) rij 3',{exact:true}).fill('1');
  await calculate.click();await page.locator('[data-balance-error]').waitFor();assert.equal(await page.locator('[data-balance-output]').count(),0);
  await method.selectOption('B07');
  assert.equal(await page.locator('.balance-diagram img').evaluate(async img=>{await img.decode();return img.naturalWidth}),800);
  for(const [label,v] of [['Verse componentstroom','100'],['Bypassfractie verse feed (%)','0'],['Reactieconversie per passage (%)','50'],['Terugwinning ongereageerde component (%)','100'],['Purgefractie teruggewonnen component (%)','0']])await page.getByLabel(label,{exact:true}).fill(v);
  await calculate.click();await page.locator('[data-balance-output=inlet]').filter({hasText:'200 mol/s'}).waitFor();
  await page.getByLabel('Reactieconversie per passage (%)',{exact:true}).fill('0');await calculate.click();await page.locator('[data-balance-error]').waitFor();assert.equal(await page.locator('[data-balance-output]').count(),0);
  await page.setViewportSize({width:320,height:640});
  const search=page.getByRole('searchbox',{name:'Zoek rekenmodules'});
  await search.fill('statistiek');await page.getByText('Procesdata en statistiek',{exact:true}).waitFor();
  assert.equal(await page.getByText('Eenheden en conversies',{exact:true}).count(),0);
  await search.fill('onbekende zoekterm');await page.getByText('Geen categorieën gevonden.').waitFor();
  await page.locator('[data-screen=workspace]').click();await page.getByText('Opgeslagen berekeningen',{exact:true}).waitFor();
  await page.locator('[data-screen=references]').click();await page.getByText('Er zijn 3 vrijgegeven methoden.').waitFor();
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
  assert.equal(await page.evaluate(async()=>{const keys=await caches.keys();return keys.includes('shell:/toolbox/:0.3.1')}),true);
  await context.setOffline(true);
  await page.reload();await page.locator('#form-unlock [name=password]').fill(pw);
  await page.locator('#form-unlock [type=submit]').click();await page.getByRole('button',{name:'Bekijk rekenmodules'}).waitFor();
  assert.equal(await page.locator('html').getAttribute('data-pwa-theme'),'black');
  await page.getByRole('button',{name:'Bekijk rekenmodules'}).click();
  await page.getByLabel('Grootheid',{exact:true}).selectOption('mass');
  await page.getByLabel('Van',{exact:true}).selectOption('kg');
  await page.getByLabel('Naar',{exact:true}).selectOption('g');
  await page.getByLabel('Invoerwaarde').fill('2');
  await page.locator('[data-unit-result]').filter({hasText:'2000 g'}).waitFor();
  await page.getByLabel('Balansmethode').selectOption('B08-sensible');
  await page.getByLabel('Massa',{exact:true}).fill('2');
  await page.getByLabel('Soortelijke warmte cp',{exact:true}).fill('4');
  await page.getByLabel('Eenheid Soortelijke warmte cp',{exact:true}).selectOption('kJkgK');
  await page.getByLabel('Temperatuurverschil (eind − begin)',{exact:true}).fill('-10');
  await calculate.click();await page.locator('[data-balance-error]').waitFor();
  await page.getByRole('checkbox',{name:/Bevestig toepasselijke cp/}).check();
  await calculate.click();await page.locator('[data-balance-output=heat]').filter({hasText:'-80 kJ'}).waitFor();
  await page.getByLabel('Balansmethode').selectOption('B09-batch');
  await page.getByLabel('Proceswarmte (signed)',{exact:true}).fill('-3600');
  await page.getByLabel('Tijdsduur',{exact:true}).fill('60');
  await page.getByLabel('Thermische overdrachtsfractie (%)',{exact:true}).fill('80');
  await calculate.click();await page.locator('[data-balance-output=duty]').filter({hasText:'-1 kW'}).waitFor();
  await page.locator('[data-balance-output=thermalCapacity]').filter({hasText:'1,25 kW'}).waitFor();
  await page.locator('#btn-lock').click();
  await page.locator('#form-unlock [name=password]').fill(pw);
  await page.locator('#form-unlock [type=submit]').click();
  await page.locator('#screen-app').waitFor();
  if(await page.getByRole('button',{name:'Bekijk rekenmodules'}).count())await page.getByRole('button',{name:'Bekijk rekenmodules'}).click();
  await page.getByLabel('Invoerwaarde').waitFor();
  assert.equal(await page.getByLabel('Invoerwaarde').inputValue(),'');
  assert.equal(await page.locator('[data-unit-result]').count(),0);
  assert.equal(await page.locator('[data-balance-output]').count(),0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  await context.close();
  console.log('PASS: toolbox shell, category search, app identity, encrypted vault and offline reopen');
}finally{await browser?.close();await new Promise(r=>server.close(r))}

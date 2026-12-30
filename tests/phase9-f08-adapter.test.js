import test from 'node:test';
import assert from 'node:assert/strict';
import {F08_METHOD,executeF08} from '../js/engineering/modules/flow/f08-method.js';
import {F08_METHOD as isolated,executeF08 as isolatedExecute} from '../dev/phase-9/f08-method.mjs';
import {displayValue} from '../js/engineering/method-adapter.js';
import {findAvailableMethod,listAvailableMethods} from '../js/engineering/registry.js';
import {searchMethods} from '../js/ui/catalogue.js';
import {capture} from '../js/domain/snapshots.js';
import {readFile} from 'node:fs/promises';
const rows=JSON.parse(await readFile(new URL('../docs/phase-9/fixtures/f08.json',import.meta.url),'utf8')).rows;
const u=(value,unit)=>({value,unit});
const raw={p0:u(2,'bara'),pb:u(180,'kPaa'),t0:u(26.85,'C'),r:287,gamma:1.4,area:u(10,'cm2'),gasSource:'Synthetic reference, not plant data',confirmed:true};
const near=(a,b)=>assert.ok(Math.abs(a-b)<=1e-10*Math.abs(b),`${a} != ${b}`);
test('F08 adapter uses explicit absolute pressures and temperature, central SI and source version',()=>{
 const r=executeF08(F08_METHOD.id,raw);
 assert.equal(r.status,'warning');assert.equal(r.methodVersion,F08_METHOD.version);assert.equal(r.inputsSI.p0,200000);assert.equal(r.inputsSI.pb,180000);near(r.inputsSI.t0,300);near(r.inputsSI.area,.001);assert.equal(r.inputsSI.gasSource,raw.gasSource);
 near(r.valuesSI.massFlow,rows[0][7]);near(r.valuesSI.mach,rows[0][8]);near(r.valuesSI.criticalRatio,rows[0][6]);assert.equal(r.valuesSI.regime,'Subsonisch');
 assert.equal(displayValue(r.valuesSI.massFlow,F08_METHOD.outputs[0]).symbol,'kg/s');
 assert.equal(r.references[0].sourceVersion,'NASA-Glenn-2021+access-2026-12-04');
 assert.ok(Object.isFrozen(F08_METHOD.fields[0]));
});
test('F08 adapter rejects relative pressure, difference temperature, missing provenance and invalid physical input',()=>{
 for(const patch of [{p0:u(2,'barg')},{pb:u(180,'kPad')},{t0:u(300,'dK')},{area:u(1,'m3')},{gasSource:' '},{confirmed:false},{pb:u(3,'bara')},{gamma:NaN}]){
  const r=executeF08(F08_METHOD.id,{...raw,...patch});
  assert.equal(r.status,'invalid');assert.ok(!Object.hasOwn(r,'valuesSI'));
 }
 assert.equal(executeF08('unknown',raw).status,'unavailable');
});
test('F08 is available as a candidate and the snapshot records limited acceptance',()=>{
 assert.equal(F08_METHOD.status,'candidate');
 assert.equal(F08_METHOD.acceptedCommit,null);
 assert.equal(findAvailableMethod(F08_METHOD.id),F08_METHOD);
 assert.equal(listAvailableMethods().filter(m=>m.status==='accepted').length,69);
 assert.deepEqual(searchMethods('nozzle choking').map(m=>m.id),[F08_METHOD.id]);
 const snapshot=capture(executeF08(F08_METHOD.id,raw),raw,{digits:4,decimal:',',rendered:[]},'0.10.0-dev.1');
 assert.equal(snapshot.methodStatus,'candidate');
 assert.equal(snapshot.methodCommit,'ecb40f4a6769b0f7ee2e6b83d706d79935c71055');
 assert.equal(snapshot.candidateAcceptance.scientificReview,'pending');
 assert.deepEqual(snapshot.candidateAcceptance,F08_METHOD.candidateAcceptance);
});

test('Runtime adapter preserves isolated calculation and scientific metadata',()=>{
 for(const key of ['id','version','sourceRefs','formula','assumptions','fields','outputs']){
  assert.deepEqual(F08_METHOD[key],isolated[key]);
 }
 for(const pb of [200,180,100,1])assert.deepEqual(executeF08(F08_METHOD.id,{...raw,pb:u(pb,'kPaa')}),isolatedExecute(isolated.id,{...raw,pb:u(pb,'kPaa')}));
});

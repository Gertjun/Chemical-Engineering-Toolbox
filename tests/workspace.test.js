import test from 'node:test';
import assert from 'node:assert/strict';
import {APP_ID,SCHEMA,initialData,validatePayload,migrate,merge,reconcilePayload} from '../js/domain/workspace.js';
import {APP} from '../js/config.js';
test('identity and empty schema; no legacy demo or cross-app payload',()=>{
  const data=initialData();
  assert.equal(APP.storagePrefix,APP_ID);assert.equal(APP.defaultDataPath,'workspaces/'+APP_ID+'/pwa-core-v1/vault.json');
  assert.equal(APP.restoreMode,'merge');assert.equal(APP.reconcilePayload,reconcilePayload);
  assert.equal(data.schema,SCHEMA);assert.ok(validatePayload(data));
  for(const bad of [{},{schema:1,items:[]},{...data,appId:'films-series-backlog'},{...data,schema:2},{...data,calculations:[{id:'x'}]},{...data,__pwaSync:[]},{...data,extra:NaN},JSON.parse('{"appId":"chemical-engineering-toolbox","schema":1,"projects":[],"calculations":[],"templates":[],"favorites":[],"__proto__":{}}')]){
    assert.equal(validatePayload(bad),false);assert.throws(()=>migrate(bad));
  }
});
test('migration and reconcile preserve unknown compatible fields and isolate inputs',()=>{
  const a={...initialData(),futureA:{b:2,a:1},__pwaSync:{version:1,devices:{},deletions:{}}};
  const b={...initialData(),futureA:{a:1,b:2},futureB:['synthetic']};
  const result=merge(a,b);
  assert.deepEqual(result.futureB,b.futureB);assert.deepEqual(result.futureA,a.futureA);
  assert.deepEqual(reconcilePayload(a,b),result);assert.deepEqual(migrate(a),a);
  result.futureA.b=3;assert.equal(a.futureA.b,2);
  assert.throws(()=>merge(a,{...b,futureA:{a:2,b:2}}),/conflict/);
  assert.throws(()=>merge(a,{...b,schema:2}));
});

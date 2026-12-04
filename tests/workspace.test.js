import test from 'node:test';
import assert from 'node:assert/strict';
import {APP_ID,SCHEMA,initialData,validatePayload,migrate,merge,reconcilePayload} from '../js/domain/workspace.js';
import {APP} from '../js/config.js';
test('identity and empty schema; no legacy demo or cross-app payload',()=>{
  const data=initialData();
  assert.equal(APP.storagePrefix,APP_ID);assert.equal(APP.defaultDataPath,'workspaces/'+APP_ID+'/pwa-core-v1/vault.json');
  assert.equal(APP.restoreMode,'merge');assert.equal(APP.reconcilePayload,reconcilePayload);
  assert.equal(data.schema,SCHEMA);assert.ok(validatePayload(data));
  for(const bad of [{},{schema:1,items:[]},{...data,appId:'films-series-backlog'},{...data,schema:SCHEMA+1},{...data,calculations:[{id:'x'}]},{...data,__pwaSync:[]},{...data,extra:NaN},JSON.parse('{"appId":"chemical-engineering-toolbox","schema":1,"projects":[],"calculations":[],"templates":[],"favorites":[],"__proto__":{}}')]){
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
  assert.throws(()=>merge(a,{...b,schema:SCHEMA+1}));
});

import {insert,remove,alive,getMutationTimestamp,LIMITS,canonical} from '../js/domain/workspace.js';
import {capture,unitResult,compareSnapshots,availability,exportJSON,exportCSV} from '../js/domain/snapshots.js';
import {reconcileData,emptySyncState} from '../js/core/deletions.js';
const uid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const meta=(n,now=n+100)=>({id:uid(n),now});
const snap=(v=2)=>{const raw={value:v,from:'kg',to:'g',kind:'mass'};return capture(unitResult('unit-conversion',raw,v*1000),raw,{digits:4,decimal:',',outputUnit:'g'},'0.8.0');};
const calc=(d,n,v=2,extra={})=>insert(d,'calculations',{label:'Synthetic calculation '+n,notes:'Fixture',projectId:null,revisionParentId:null,snapshot:snap(v),...extra},meta(n));
const old=()=>({appId:APP_ID,schema:1,projects:[],calculations:[],templates:[],favorites:[],future:{preserved:true}});
test('schema-1 empty migration retains unknown fields and accepts old restore source',()=>{
 const a=old();assert.ok(validatePayload(a));const b=migrate(a);assert.equal(b.schema,2);assert.deepEqual(b.projectNotes,[]);assert.deepEqual(b.future,a.future);assert.equal(a.schema,1);
 assert.deepEqual(merge(a,initialData()).future,a.future);
 assert.equal(validatePayload({...a,calculations:[{id:uid(1)}]}),false);
});
test('immutable snapshot capture, exact version, original unit, normalized SI and revision parent',()=>{
 let d=insert(initialData(),'projects',{label:'Synthetic project',notes:'Description'},meta(1));
 d=insert(d,'projectNotes',{projectId:uid(1),notes:'Append-only note'},meta(2));
 const a=calc(d,3,2,{projectId:uid(1)}),b=calc(a,4,3,{projectId:uid(1),revisionParentId:uid(3)});
 assert.deepEqual(a.calculations[0],b.calculations[0]);assert.equal(a.calculations.length,1);assert.equal(b.calculations[1].revisionParentId,uid(3));
 const s=b.calculations[0].snapshot;assert.equal(s.originalInputs.value,2);assert.equal(s.originalInputs.to,'g');assert.equal(s.outputsSI.value,2);assert.equal(s.methodCommit,'4521f55eabe023c8c089599e9e0bd6c7557cac96');assert.ok(availability(s));assert.ok(!availability({...s,methodVersion:'99.0.0'}));
 assert.throws(()=>calc(b,3,4));assert.throws(()=>calc(b,5,4,{revisionParentId:uid(3)}));
 assert.equal(getMutationTimestamp(b),104);
 const raw={value:0,from:'barg',to:'bara',context:{referencePressurePa:98000}};
 const gauge=capture(unitResult('unit-conversion',raw,.98),raw,{digits:4},'0.8.0');assert.equal(gauge.normalizedInputsSI.value,0);assert.equal(gauge.normalizedInputsSI.absolutePressurePa,98000);assert.equal(gauge.outputsSI.value,98000);
});
test('two-device union, immutable divergent ID conflict, tombstone and permanent ledger dominate clocks',()=>{
 const a=calc(initialData(),1),b=calc(initialData(),2,3);
 const ab=merge(a,b);assert.equal(ab.calculations.length,2);assert.deepEqual(merge(b,a),ab);assert.deepEqual(merge(ab,ab),ab);
 assert.throws(()=>merge(a,calc(initialData(),1,4)),/conflict/);
 const tomb=remove(a,'calculations',uid(1),200);const late=structuredClone(a);late.calculations[0].createdAt=300;late.calculations[0].updatedAt=300;
 assert.equal(alive(merge(tomb,late).calculations).length,0);
 const pruned={...initialData(),__pwaSync:{...emptySyncState(),deletions:{['calculations:'+uid(1)]:200}}};
 const restored=reconcileData(pruned,late,merge);assert.equal(alive(restored.calculations).length,0);assert.ok(Object.hasOwn(restored.__pwaSync.deletions,'calculations:'+uid(1)));
 assert.throws(()=>calc(pruned,1),/hergebruikt/);
 const other=remove(ab,'calculations',uid(1),400);assert.equal(alive(other.calculations).length,1);assert.equal(other.calculations.find(r=>r.id===uid(1)).deleted,true);
});
test('payload rejects invalid snapshots, duplicate IDs, revision cycle, oversized records and non-JSON data',()=>{
 const a=calc(initialData(),1);
 for(const change of [r=>r.snapshot.outputsSI.value=NaN,r=>r.snapshot.status='invalid',r=>r.snapshot.sourceRefs=[],r=>r.snapshot.originalInputs={deleted:true,id:uid(9)},r=>r.snapshot.originalInputs.csv='x'.repeat(LIMITS.snapshotBytes),r=>r.revisionParentId=uid(1)]){
  const b=structuredClone(a);change(b.calculations[0]);assert.equal(validatePayload(b),false);
 }
 const dup=structuredClone(a);dup.calculations.push(dup.calculations[0]);assert.equal(validatePayload(dup),false);
 assert.equal(validatePayload({...a,extra:'x'.repeat(LIMITS.payloadBytes)}),false);
 assert.equal(validatePayload({...a,extra:undefined}),false);
});
test('scenario same semantic basis, historical version blocking, self-contained JSON and formula-safe CSV',()=>{
 const a=calc(initialData(),1,2),b=calc(initialData(),2,3,{label:'=1+1',notes:'\t@SUM(1;2)'});
 const x=a.calculations[0],y=b.calculations[0];
 assert.deepEqual(compareSnapshots(x,y),[{key:'value',a:2,b:3,difference:1}]);
 assert.throws(()=>compareSnapshots(x,{...y,snapshot:{...y.snapshot,methodVersion:'2.0.0'}}));
 assert.throws(()=>compareSnapshots(x,{...y,snapshot:{...y.snapshot,unitDefinitions:[{id:'g',scaleToSI:1}]}}));
 assert.throws(()=>compareSnapshots(x,{...y,snapshot:{...y.snapshot,originalInputs:{...y.snapshot.originalInputs,to:'mg'}}}));
 const json=JSON.parse(exportJSON(y));assert.deepEqual(json.record,y);assert.ok(json.record.snapshot.formulaSnapshot);assert.ok(json.record.snapshot.sourceRefs.length);assert.equal(json.record.snapshot.unitDefinitions.find(u=>u.id==='g').scaleToSI,.001);assert.ok(json.record.snapshot.methodArchive.endsWith(json.record.snapshot.methodCommit));
 const csv=exportCSV(y);assert.ok(csv.includes("\"'=1+1\""));assert.ok(csv.includes("\"'\t@SUM(1;2)\""));assert.ok(csv.includes('snapshot.outputsSI.value'));
});

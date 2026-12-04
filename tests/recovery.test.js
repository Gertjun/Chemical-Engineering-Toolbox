import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,migrate,merge,validatePayload,reconcilePayload,SCHEMA} from '../js/domain/workspace.js';
import {createVault,PayloadValidationError} from '../js/core/vault-factory.js';
import {createSync} from '../js/core/sync-factory.js';
import {encryptJSON} from '../js/core/crypto.js';
const pw='synthetic toolbox fixture password';
const memory=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),snapshot:()=>JSON.stringify([...m])}};
const make=(storage,storagePrefix,strict=true)=>createVault({storage,storagePrefix,kdfIterations:100000,...(strict?{validatePayload,reconcilePayload,restoreMode:'merge'}:{})});
const foreign=()=>({schema:1,items:[]});
test('foreign encrypted local vault remains locked and export preserves bytes',async()=>{
  const storage=memory(),old=make(storage,'toolbox-foreign',false);
  let envelope;
  try{await old.create(pw,foreign());await old.flush();envelope=old.getEnvelope()}finally{await old.dispose()}
  const v=make(storage,'toolbox-foreign');
  try{const before=storage.snapshot(),rev=v.getRevision();
    await assert.rejects(v.unlockWithPassword(pw),PayloadValidationError);
    assert.equal(v.isUnlocked(),false);
    await assert.rejects(v.exportInvalidLocalEnvelope('wrong'));
    assert.deepEqual(await v.exportInvalidLocalEnvelope(pw),envelope);
    assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);
  }finally{await v.dispose()}
});
test('foreign write, restore and remote refused; valid vault survives re-open',async()=>{
  const storage=memory(),v=make(storage,'toolbox-active'),wrong=make(memory(),'toolbox-wrong',false);
  const nativeFetch=globalThis.fetch;
  try{await v.create(pw,initialData());await v.flush();await wrong.create(pw,foreign());await wrong.flush();
    const env=v.getEnvelope(),before=storage.snapshot(),rev=v.getRevision();
    await assert.rejects(v.setData(foreign()),PayloadValidationError);
    await assert.rejects(v.restoreBackup(wrong.getEnvelope(),pw),PayloadValidationError);
    assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);
    let remote={...env,payload:await encryptJSON(foreign(),v.getDataKey())},puts=0;
    globalThis.fetch=async(_url,opts)=>{
      if(opts.method==='PUT'){puts++;return Response.json({content:{sha:'new-sha'}})}
      return Response.json({sha:'remote-sha',encoding:'base64',content:Buffer.from(JSON.stringify(remote)).toString('base64')});
    };
    const sync=createSync({vault:v,appName:'Synthetic toolbox'});
    const opts={settings:{owner:'fixture',repo:'fixture',branch:'main',path:'toolbox.json',token:'synthetic'},merge,migrate,schemaVersion:SCHEMA};
    await assert.rejects(sync.syncNow(opts),PayloadValidationError);
    assert.equal(puts,0);assert.equal(storage.snapshot(),before);assert.equal(v.getRevision(),rev);
    remote=env;await sync.syncNow(opts);assert.ok(puts>0);
    await v.flush();v.lock();await v.unlockWithPassword(pw);
    assert.equal(v.getData().appId,initialData().appId);
    assert.deepEqual(v.getData().calculations,[]);
  }finally{globalThis.fetch=nativeFetch;await wrong.dispose();await v.dispose()}
});
test('merge restore from other backup key preserves active wrapping and union',async()=>{
  const v=make(memory(),'toolbox-restore'),old=make(memory(),'toolbox-backup');
  const backupPw='synthetic different backup password';
  try{await v.create(pw,{...initialData(),futureA:'active'});await v.flush();
    await old.create(backupPw,{...initialData(),futureB:'backup'});await old.flush();
    const env=v.getEnvelope();const result=await v.restoreBackup(old.getEnvelope(),backupPw);await v.flush();
    assert.equal(result.mode,'merge');assert.equal(result.activeKeyChanged,false);
    assert.deepEqual(v.getEnvelope().wrappedKey,env.wrappedKey);
    assert.deepEqual(v.getEnvelope().kdf,env.kdf);
    assert.equal(v.getData().futureA,'active');assert.equal(v.getData().futureB,'backup');
    v.lock();await assert.rejects(v.unlockWithPassword(backupPw));await v.unlockWithPassword(pw);
    assert.equal(v.getData().futureB,'backup');
  }finally{await old.dispose();await v.dispose()}
});

import {insert,remove,alive,APP_ID} from '../js/domain/workspace.js';
import {capture,unitResult} from '../js/domain/snapshots.js';
const uid=n=>'10000000-0000-4000-8000-'+String(n).padStart(12,'0');
function addCalc(d,n,v=2){
 const raw={value:v,from:'kg',to:'g',kind:'mass'};
 const snapshot=capture(unitResult('unit-conversion',raw,v*1000),raw,{digits:4},'0.8.0');
 return insert(d,'calculations',{label:'Synthetic '+n,notes:'Fixture',projectId:null,revisionParentId:null,snapshot},{id:uid(n),now:100+n});
}
test('real encrypted merge restore preserves records, active wrapping, and tombstones from schema 2; v1 backup accepted',async()=>{
 const v=make(memory(),'toolbox-history'),old=make(memory(),'toolbox-history-old'),empty=make(memory(),'toolbox-schema1');const backupPw='synthetic backup other password';
 try{
  const a=addCalc(addCalc(initialData(),1),2),del=remove(a,'calculations',uid(1),500),b=addCalc(addCalc(initialData(),1),3);
  await v.create(pw,del);await v.flush();await old.create(backupPw,b);await old.flush();
  const env=v.getEnvelope();const r=await v.restoreBackup(old.getEnvelope(),backupPw);await v.flush();
  assert.equal(r.mode,'merge');assert.equal(r.activeKeyChanged,false);assert.deepEqual(v.getEnvelope().wrappedKey,env.wrappedKey);
  assert.deepEqual(alive(v.getData().calculations).map(x=>x.id).sort(),[uid(2),uid(3)]);
  await empty.create(backupPw,{appId:APP_ID,schema:1,projects:[],calculations:[],templates:[],favorites:[]});await empty.flush();await v.restoreBackup(empty.getEnvelope(),backupPw);await v.flush();
  v.lock();await assert.rejects(v.unlockWithPassword(backupPw));await v.unlockWithPassword(pw);
  assert.deepEqual(alive(v.getData().calculations).map(x=>x.id).sort(),[uid(2),uid(3)]);
 }finally{await v.dispose();await old.dispose();await empty.dispose();}
});
test('different immutable content on restore fails before vault revision or storage changes',async()=>{
 const store=memory(),v=make(store,'toolbox-conflict'),other=make(memory(),'toolbox-conflicting');
 try{await v.create(pw,addCalc(initialData(),1,2));await v.flush();await other.create(pw,addCalc(initialData(),1,3));await other.flush();
  const before=store.snapshot(),rev=v.getRevision();await assert.rejects(v.restoreBackup(other.getEnvelope(),pw),PayloadValidationError);assert.equal(store.snapshot(),before);assert.equal(v.getRevision(),rev);
 }finally{await v.dispose();await other.dispose();}
});

test('two actual encrypted vault clients reconcile via mocked GitHub, then deletion survives stale restore',async()=>{
 const a=make(memory(),'toolbox-sync-a'),b=make(memory(),'toolbox-sync-b');const originalFetch=globalThis.fetch;
 try{
  await a.create(pw,initialData());await a.flush();await b.importEnvelope(a.getEnvelope(),pw);
  let remote=null,sha=null,puts=0;
  globalThis.fetch=async(_url,opts)=>{
   if(opts.method==='PUT'){const body=JSON.parse(opts.body);if(sha&&body.sha!==sha)return Response.json({message:'conflict'},{status:409});remote=JSON.parse(Buffer.from(body.content,'base64').toString('utf8'));sha='fixture-'+(++puts);return Response.json({content:{sha}});}
   if(!remote)return Response.json({message:'Not found'},{status:404});
   return Response.json({sha,encoding:'base64',content:Buffer.from(JSON.stringify(remote)).toString('base64')});
  };
  const opts={settings:{owner:'fixture',repo:'fixture',branch:'main',path:'toolbox.json',token:'synthetic'},merge,migrate,schemaVersion:SCHEMA};
  const sa=createSync({vault:a,appName:'Synthetic toolbox A'}),sb=createSync({vault:b,appName:'Synthetic toolbox B'});
  await a.setData(addCalc(a.getData(),10));await b.setData(addCalc(b.getData(),11,3));
  await sa.syncNow(opts);await sb.syncNow(opts);await sa.syncNow(opts);
  assert.deepEqual(alive(a.getData().calculations).map(x=>x.id).sort(),[uid(10),uid(11)]);assert.deepEqual(alive(b.getData().calculations).map(x=>x.id).sort(),[uid(10),uid(11)]);
  const backup=b.getEnvelope();await a.setData(remove(a.getData(),'calculations',uid(10),500));await sa.syncNow(opts);await sb.syncNow(opts);
  assert.deepEqual(alive(b.getData().calculations).map(x=>x.id),[uid(11)]);
  await b.restoreBackup(backup,pw);await b.flush();assert.deepEqual(alive(b.getData().calculations).map(x=>x.id),[uid(11)]);
  assert.ok(puts>0);assert.ok(!JSON.stringify(remote).includes('Synthetic 11'));
 }finally{globalThis.fetch=originalFetch;await a.dispose();await b.dispose();}
});

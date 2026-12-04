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

// The Toolbox contract against the Core v1.8.1 password repair. Synthetic data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,validatePayload,reconcilePayload,insert} from '../js/domain/workspace.js';
import {createVault} from '../js/core/vault-factory.js';

const OLD='synthetic old password',NEW='synthetic new password';
let counter=0;
const memory=()=>{const m=new Map();return {failVault:false,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,removeItem:k=>m.delete(k),
  setItem(k,v){if(this.failVault&&k.endsWith(':vault'))throw Object.assign(new Error('full'),{name:'QuotaExceededError'});m.set(k,String(v));}}};
const make=storage=>createVault({storage,storagePrefix:'toolbox-password-'+ ++counter,kdfIterations:100000,validatePayload,reconcilePayload,restoreMode:'merge'});
const project=(data,n,label)=>insert(data,'projects',{label,notes:'Synthetic'},{id:'90000000-0000-4000-8000-'+String(n).padStart(12,'0'),now:1000+n});
const labels=data=>data.projects.map(p=>p.label);

// Reopens the stored bytes in a fresh vault, as after an app restart.
async function reopen(raw,password){
  const storage=memory(),v=make(storage);
  storage.setItem(v.KEYS.vault,raw);
  try{await v.unlockWithPassword(password);return labels(v.getData());}finally{await v.dispose();}
}

test('password change while a project is being saved keeps that project',async t=>{
  const storage=memory(),v=make(storage),encrypt=crypto.subtle.encrypt;
  t.after(()=>{crypto.subtle.encrypt=encrypt;});
  try{
    await v.create(OLD,initialData());await v.flush();
    let release;const gate=new Promise(r=>{release=r;});
    crypto.subtle.encrypt=async function(...args){const out=await encrypt.apply(crypto.subtle,args);await gate;return out;};
    const saving=v.setData(project(v.getData(),1,'Nieuw project'));
    const changing=v.changePassword(OLD,NEW);
    while(!v.getSyncMeta().keyDirty)await new Promise(r=>setTimeout(r,1));
    crypto.subtle.encrypt=encrypt;release();
    await Promise.all([saving,changing]);await v.flush();
    const raw=storage.getItem(v.KEYS.vault);
    assert.deepEqual(await reopen(raw,NEW),['Nieuw project']);
    await assert.rejects(reopen(raw,OLD),{name:'WrongPasswordError'});
  }finally{await v.dispose();}
});

test('password change after a failed save stores the unsaved project',async t=>{
  t.mock.method(console,'error',()=>{});
  const storage=memory(),v=make(storage);
  try{
    await v.create(OLD,initialData());await v.flush();
    storage.failVault=true;
    await assert.rejects(v.setData(project(v.getData(),1,'Niet opgeslagen')));
    storage.failVault=false;
    await v.changePassword(OLD,NEW);await v.flush();
    assert.equal(v.getStorageStatus().pending,false);
    assert.deepEqual(await reopen(storage.getItem(v.KEYS.vault),NEW),['Niet opgeslagen']);
  }finally{await v.dispose();}
});

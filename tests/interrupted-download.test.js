// The Toolbox contract against the Core v1.8.2 repair for full device storage:
// a download that was not stored must never lead to older data on GitHub. Synthetic data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {SCHEMA,initialData,validatePayload,reconcilePayload,migrate,merge,insert} from '../js/domain/workspace.js';
import {createVault} from '../js/core/vault-factory.js';
import {createSync} from '../js/core/sync-factory.js';
import {decryptJSON} from '../js/core/crypto.js';

const PW='synthetic password',settings={owner:'fixture',repo:'fixture',branch:'main',path:'vault.json',token:'synthetic'};
let counter=0;
// Like localStorage: a write beyond the limit fails and keeps the old value.
const memory=entries=>{const m=new Map(entries),size=()=>[...m].reduce((n,[k,v])=>n+k.length+v.length,0);return {limit:Infinity,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,removeItem:k=>m.delete(k),entries:()=>[...m],
  fill(){this.limit=size()+200;},
  setItem(k,v){const old=m.has(k)?k.length+m.get(k).length:0;if(size()-old+k.length+String(v).length>this.limit)throw Object.assign(new Error('full'),{name:'QuotaExceededError'});m.set(k,String(v));}};};
function device(t,storage=memory(),prefix='toolbox-download-'+ ++counter){
  const v=createVault({storage,storagePrefix:prefix,kdfIterations:100000,validatePayload,reconcilePayload,restoreMode:'merge'}),engine=createSync({vault:v,appName:'Synthetic fixture'});
  t.after(()=>v.dispose().catch(()=>{}));
  return {v,storage,prefix,sync:()=>engine.syncNow({settings,schemaVersion:SCHEMA,migrate,merge})};
}
// Opens the stored bytes as the app does after a restart.
async function restart(t,d){
  const prefix='toolbox-download-'+ ++counter,next=device(t,memory(d.storage.entries().map(([k,x])=>[prefix+k.slice(d.prefix.length),x])),prefix);
  await next.v.unlockWithPassword(PW);return next;
}
const add=(d,from,to)=>{let data=d.v.getData();for(let n=from;n<=to;n++)data=insert(data,'projects',{label:'Project '+n,notes:'Synthetic'},{id:'90000000-0000-4000-8000-'+String(n).padStart(12,'0'),now:1000+n});return d.v.setData(data);};
const labels=data=>data.projects.map(p=>p.label).sort();
const expected=n=>Array.from({length:n},(_,i)=>'Project '+(i+1)).sort();

// Device A has stored 40 projects on GitHub; device B still holds 2 and its storage is full.
async function fullDevice(t){
  t.mock.method(console,'error',()=>{});
  const remote={file:null,sha:null,puts:0};
  t.mock.method(globalThis,'fetch',async(_url,init={})=>{
    if(init.method==='PUT'){const body=JSON.parse(init.body);if((body.sha??null)!==remote.sha)return new Response('{}',{status:409});
      remote.sha='sha-'+ ++remote.puts;remote.file=JSON.parse(Buffer.from(body.content,'base64').toString());return Response.json({content:{sha:remote.sha}});}
    return remote.file?Response.json({sha:remote.sha,encoding:'base64',content:Buffer.from(JSON.stringify(remote.file)).toString('base64')}):new Response('{}',{status:404});
  });
  const a=device(t),b=device(t);
  await a.v.create(PW,initialData());await add(a,1,2);await a.sync();
  await b.v.importEnvelope(remote.file,PW);b.v.setSyncMeta({sha:remote.sha,dirty:false});
  for(let i=0;i<3;i++){await b.sync();await a.sync();}
  await add(a,3,40);await a.sync();
  b.storage.fill();await assert.rejects(b.sync());
  return {remote,a,b,onGitHub:async()=>labels(await decryptJSON(remote.file.payload,a.v.getDataKey()))};
}

test('full storage, reopen and synchronise keeps the newer projects',async t=>{
  const {a,b,onGitHub}=await fullDevice(t),again=await restart(t,b);
  assert.deepEqual(labels(again.v.getData()),expected(2));
  await again.sync();
  assert.deepEqual(await onGitHub(),expected(40));
  assert.deepEqual(labels(again.v.getData()),expected(40));
  await a.sync();assert.deepEqual(labels(a.v.getData()),expected(40));
});

test('a project added after reopening is merged with the newer projects',async t=>{
  const {b,onGitHub}=await fullDevice(t),again=await restart(t,b);
  await add(again,41,41);await again.sync();
  assert.deepEqual(await onGitHub(),expected(41));
});

test('storage that stays full never changes GitHub',async t=>{
  const {remote,b,onGitHub}=await fullDevice(t),{puts}=remote,again=await restart(t,b);
  again.storage.fill();await assert.rejects(again.sync());await assert.rejects(again.sync());
  assert.equal(remote.puts,puts);assert.deepEqual(await onGitHub(),expected(40));
});

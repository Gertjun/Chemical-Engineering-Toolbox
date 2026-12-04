// App domain only. Core owns encrypted persistence, device/deletion metadata.
export const APP_ID='chemical-engineering-toolbox';
export const SCHEMA=2;
export const LIMITS=Object.freeze({payloadBytes:750000,snapshotBytes:200000,records:2000,label:120,notes:4000});
const oldCollections=['projects','calculations','templates','favorites'];
const collections=[...oldCollections,'projectNotes'];
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const unsafe=k=>['__proto__','prototype','constructor'].includes(k);
const str=(v,max=LIMITS.label)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const note=v=>typeof v==='string'&&v.length<=LIMITS.notes;
const id=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const time=v=>Number.isSafeInteger(v)&&v>0;
const ver=v=>typeof v==='string'&&/^\d+\.\d+\.\d+(?:[-+][a-zA-Z0-9.-]+)?$/.test(v);
function jsonSafe(v,seen=new Set(),depth=0){
 if(depth>40)return false;
 if(v===null||typeof v==='string'||typeof v==='boolean')return true;
 if(typeof v==='number')return Number.isFinite(v)&&!Object.is(v,-0);
 if(!v||typeof v!=='object'||seen.has(v))return false;
 seen.add(v);
 const keys=Reflect.ownKeys(v);
 let valid;
 if(Array.isArray(v))valid=keys.length===v.length+1&&Array.from(v.keys()).every(i=>Object.hasOwn(v,i)&&jsonSafe(v[i],seen,depth+1));
 else valid=obj(v)&&keys.every(k=>typeof k==='string'&&!unsafe(k)&&Object.getOwnPropertyDescriptor(v,k)?.enumerable&&Object.hasOwn(Object.getOwnPropertyDescriptor(v,k),'value')&&jsonSafe(v[k],seen,depth+1));
 seen.delete(v);return valid;
}
export const bytes=v=>new TextEncoder().encode(JSON.stringify(v)).length;
export function canonical(v){
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 if(obj(v))return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 return JSON.stringify(v);
}
export const equal=(a,b)=>canonical(a)===canonical(b);
export function initialData(){return {appId:APP_ID,schema:SCHEMA,projects:[],calculations:[],templates:[],favorites:[],projectNotes:[]};}
const isRef=v=>obj(v)&&str(v.title,500)&&typeof v.url==='string'&&/^https:\/\/[^ ]+$/.test(v.url);
function noNestedRecords(v){if(v===null||typeof v!=='object')return true;if(Array.isArray(v))return v.every(noNestedRecords);return !Object.hasOwn(v,'deleted')&&!(id(v.id)&&Object.hasOwn(v,'updatedAt'))&&Object.values(v).every(noNestedRecords);}
function snapshot(v){
 return obj(v)&&noNestedRecords(v)&&str(v.methodId)&&str(v.methodTitle,500)&&ver(v.methodVersion)&&ver(v.engineVersion)&&ver(v.unitRegistryVersion)&&/^[a-f0-9]{40}$/.test(v.methodCommit)&&
 (v.propertyDataset===null||obj(v.propertyDataset))&&obj(v.originalInputs)&&obj(v.normalizedInputsSI)&&obj(v.outputsSI)&&
 str(v.formulaSnapshot,10000)&&str(v.assumptions,10000)&&Array.isArray(v.sourceRefs)&&v.sourceRefs.length>0&&v.sourceRefs.every(isRef)&&
 ['valid','warning'].includes(v.status)&&Array.isArray(v.diagnostics)&&v.diagnostics.every(d=>obj(d)&&str(d.code)&&str(d.message,10000))&&obj(v.display)&&bytes(v)<=LIMITS.snapshotBytes;
}
function record(kind,r){
 if(!obj(r)||!id(r.id)||!time(r.updatedAt))return false;
 if(r.deleted===true)return Object.keys(r).every(k=>['id','updatedAt','deleted'].includes(k));
 if(Object.hasOwn(r,'deleted')&&r.deleted!==false)return false;
 if(!time(r.createdAt)||r.createdAt!==r.updatedAt)return false; // immutable records, never reuse ID
 if(kind==='projects')return str(r.label)&&note(r.notes);
 if(kind==='projectNotes')return id(r.projectId)&&note(r.notes)&&r.notes.trim().length>0;
 if(kind==='calculations')return str(r.label)&&note(r.notes)&&(r.projectId===null||id(r.projectId))&&(r.revisionParentId===null||id(r.revisionParentId)&&r.revisionParentId!==r.id)&&snapshot(r.snapshot);
 if(kind==='templates')return str(r.label)&&id(r.snapshotId);
 if(kind==='favorites')return str(r.methodId);
 return false;
}
export function validatePayload(d){
 try{
  if(!obj(d)||d.appId!==APP_ID||![1,SCHEMA].includes(d.schema)||!jsonSafe(d)||Object.hasOwn(d,'__pwaSync')&&!obj(d.__pwaSync))return false;
  if(d.schema===1)return oldCollections.every(k=>Array.isArray(d[k])&&d[k].length===0)&&!Object.hasOwn(d,'projectNotes');
  if(!collections.every(k=>Array.isArray(d[k])&&d[k].length<=LIMITS.records&&d[k].every(r=>record(k,r))&&new Set(d[k].map(r=>r.id)).size===d[k].length))return false;
  // Do not require references to be live: historical parents/projects may have been deleted.
  const live=new Map(d.calculations.filter(r=>!r.deleted).map(r=>[r.id,r]));
  for(const r of live.values()){
   const seen=new Set([r.id]);let parent=r.revisionParentId;
   while(parent&&live.has(parent)){if(seen.has(parent))return false;const p=live.get(parent);if(p.projectId!==r.projectId||p.snapshot.methodId!==r.snapshot.methodId)return false;seen.add(parent);parent=p.revisionParentId;}
  }
  // Budget excludes Core metadata, whose permanent deletion ledger must not be discarded.
  const {__pwaSync,...domain}=d;
  return bytes(domain)<=LIMITS.payloadBytes;
 }catch{return false;}
}
function requireValid(d){if(!validatePayload(d))throw Error('Ongeldige of te grote Toolbox-kluis; wijzigingen niet samengevoegd.');}
export function migrate(d){requireValid(d);const out=structuredClone(d);if(out.schema===1){out.schema=SCHEMA;out.projectNotes=[];}requireValid(out);return out;}
function ledgerHas(d,k,r){return Object.hasOwn(d.__pwaSync?.deletions??{},k+':'+r.id);}
function mergeRecords(a,b,k){
 const map=new Map();
 for(const r of [...a[k],...b[k]]){
  // Immutable IDs never revive, even if a stale device has a later clock.
  if(ledgerHas(a,k,r)||ledgerHas(b,k,r)){if(!r.deleted)continue;}
  const old=map.get(r.id);
  if(!old){map.set(r.id,r);continue;}
  if(r.deleted||old.deleted){
   const tomb=r.deleted?r:old;const other=r.deleted?old:r;
   map.set(r.id,{id:r.id,deleted:true,updatedAt:Math.max(tomb.updatedAt,other.updatedAt)});continue;
  }
  if(!equal(old,r))throw Error('Onopgelost Toolbox-gegevensconflict: afwijkende inhoud onder hetzelfde record-ID; samenvoeging geblokkeerd.');
 }
 return [...map.values()].sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0).map(r=>structuredClone(r));
}
export function merge(local,remote){
 const a=migrate(local),b=migrate(remote),out={};
 for(const k of [...new Set([...Object.keys(a),...Object.keys(b)])].sort()){
  if(k==='__pwaSync'){out[k]=structuredClone(a[k]??b[k]);continue;}
  if(collections.includes(k)){out[k]=mergeRecords(a,b,k);continue;}
  if(Object.hasOwn(a,k)&&Object.hasOwn(b,k)&&!equal(a[k],b[k]))throw Error('Onopgelost Toolbox-gegevensconflict.');
  out[k]=structuredClone(Object.hasOwn(a,k)?a[k]:b[k]);
 }
 // The Core reconciler subsequently merges deletion ledgers. Domain-level merge
 // already suppresses every live ID named by either ledger.
 requireValid(out);return out;
}
export const reconcilePayload=(current,incoming)=>merge(current,incoming);
export const alive=list=>list.filter(r=>!r.deleted);
export function getMutationTimestamp(d){let latest=0;for(const k of collections)for(const r of d?.[k]??[])if(time(r.updatedAt))latest=Math.max(latest,r.updatedAt);for(const t of Object.values(d?.__pwaSync?.deletions??{}))if(time(t))latest=Math.max(latest,t);return latest||null;}
export function insert(d,kind,fields,{id:recordId,now}){
 requireValid(d);if(d.schema!==SCHEMA||!collections.includes(kind))throw Error('Onbekende collectie.');
 if(!id(recordId)||!time(now)||d[kind].some(r=>r.id===recordId)||Object.hasOwn(d.__pwaSync?.deletions??{},kind+':'+recordId))throw Error('Record-ID mag niet worden hergebruikt.');
 const rec={...structuredClone(fields),id:recordId,createdAt:now,updatedAt:now};
 if(!record(kind,rec))throw Error('Ongeldig of te groot record.');
 if(kind==='calculations'){
  if(rec.projectId!==null&&!alive(d.projects).some(r=>r.id===rec.projectId))throw Error('Project niet meer beschikbaar.');
  if(rec.revisionParentId!==null&&!alive(d.calculations).some(r=>r.id===rec.revisionParentId&&r.snapshot.methodId===rec.snapshot.methodId&&r.projectId===rec.projectId))throw Error('Revisieouder niet beschikbaar of andere methode/project.');
 }
 if(kind==='projectNotes'&&!alive(d.projects).some(r=>r.id===rec.projectId))throw Error('Project niet meer beschikbaar.');
 if(kind==='templates'&&!alive(d.calculations).some(r=>r.id===rec.snapshotId))throw Error('Snapshot niet meer beschikbaar.');
 const next=structuredClone(d);next[kind].push(rec);requireValid(next);return next;
}
export function remove(d,kind,recordId,now){
 requireValid(d);if(!collections.includes(kind)||!time(now))throw Error('Ongeldige verwijderopdracht.');
 const next=structuredClone(d),i=next[kind].findIndex(r=>r.id===recordId&&!r.deleted);
 if(i<0)throw Error('Record niet meer beschikbaar.');
 next[kind][i]={id:recordId,deleted:true,updatedAt:Math.max(now,next[kind][i].updatedAt)};
 requireValid(next);return next;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm,readdir,writeFile,symlink,cp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {collect,packagePages,validateManifest,gitBlob} from '../tools/package-pages.mjs';
const m=JSON.parse(await readFile(new URL('../release/runtime-0.9.4.json',import.meta.url),'utf8'));
async function walk(dir,prefix=''){const found=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=prefix+e.name;if(e.isDirectory())found.push(...await walk(join(dir,e.name),p+'/'));else {assert.ok(e.isFile());found.push(p);}}return found;}
test('release artifact contains only the 72 candidate runtime blobs',async()=>{
 const tmp=await mkdtemp(join(tmpdir(),'toolbox-release-'));try{
 const dest=join(tmp,'site'),hashes=await packagePages(process.cwd(),dest,m);
 assert.equal(hashes.length,72);assert.deepEqual((await walk(dest)).sort(),m.files.map(f=>f.path).sort());
 for(const f of m.files)assert.equal(gitBlob(await readFile(join(dest,f.path))),f.blob);
 await assert.rejects(packagePages(process.cwd(),dest,m));
 }finally{await rm(tmp,{recursive:true,force:true});}
});
test('release manifest refuses extra, duplicate, unsafe and tampered files',async()=>{
 for(const bad of [{...m,files:m.files.concat(m.files[0])},{...m,files:[...m.files.slice(1),m.files[1]]},{...m,files:[{...m.files[0],path:'docs/private.md'},...m.files.slice(1)]},{...m,files:[{...m.files[0],path:'js/../README.md'},...m.files.slice(1)]}])assert.throws(()=>validateManifest(bad));
 await assert.rejects(collect(process.cwd(),{...m,files:[{...m.files[0],blob:'0'.repeat(40)},...m.files.slice(1)]}),/verschilt/);
 const tmp=await mkdtemp(join(tmpdir(),'toolbox-release-negative-'));try{
  const dest=join(tmp,'site');await packagePages(process.cwd(),dest,m);
  const p=join(dest,'sw.js');await writeFile(p,'tampered');
  await assert.rejects(collect(dest,m),/verschilt/);
  await rm(p);await symlink(join(process.cwd(),'sw.js'),p);await assert.rejects(collect(dest,m),/regulier/);
 }finally{await rm(tmp,{recursive:true,force:true});}
});

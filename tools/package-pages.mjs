import {readFile,lstat,mkdir,writeFile,realpath} from 'node:fs/promises';
import {resolve,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {parsePrecache} from './precache.mjs';
export const gitBlob=buffer=>createHash('sha1').update('blob '+buffer.length+'\0').update(buffer).digest('hex');
const releaseCommit='02bc98cd0dca5d09646a90c740ebc94b914d5bd3';
const candidateVersion='0.10.0-dev.1';
export function validateManifest(m,{candidate=false}={}){
 const validVersion=candidate
  ? m.version===candidateVersion&&/^[a-f0-9]{40}$/.test(m.runtimeCommit)
  : m.version==='0.9.2'&&m.runtimeCommit===releaseCommit;
 if(!validVersion||!Array.isArray(m.files)||m.files.length!==(candidate?74:72))throw Error('Onverwachte runtimekandidaat.');
 const paths=m.files.map(f=>{
  if(!/^(?:index\.html|sw\.js|manifest\.webmanifest|core-manifest\.json|pwa-core\.lock\.json|(?:css|js|icons|assets\/diagrams)\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.(?:js|css|svg|png))$/.test(f.path)||!(/^[a-f0-9]{40}$/).test(f.blob))throw Error('Onveilig runtimepad of blob-ID: '+f.path);
  return f.path;
 });
 if(new Set(paths).size!==paths.length)throw Error('Dubbele paden.');
 return paths;
}
export async function collect(root,m,options){
 const paths=validateManifest(m,options),base=await realpath(root),data=new Map();
 for(const {path,blob} of m.files){
  const filename=resolve(base,path);
  if(!filename.startsWith(base+sep)||await realpath(filename)!==filename||!(await lstat(filename)).isFile())throw Error('Geen regulier runtimebestand: '+path);
  const bytes=await readFile(filename);
  if(gitBlob(bytes)!==blob)throw Error('Runtime verschilt van geaccepteerde kandidaat: '+path);
  data.set(path,bytes);
 }
 const precache=parsePrecache(data.get('sw.js').toString('utf8')).map(p=>p.replace(/^\.\//,''));
 if(precache.length!==paths.length-1||[...precache,'sw.js'].sort().join('\n')!==[...paths].sort().join('\n'))throw Error('Precache en release-allowlist verschillen.');
 return data;
}
export async function packagePages(root,out,manifest,options){
 const data=await collect(root,manifest,options),target=resolve(out),base=await realpath(root);
 if(target===base||target.startsWith(base+sep))throw Error('Uitvoermap moet buiten de checkout liggen.');
 // Exclusive directory creation; never overwrite an existing artifact.
 await mkdir(target);
 const hashes=[];
 for(const [path,bytes] of data){
  const dest=resolve(target,path);
  await mkdir(dirname(dest),{recursive:true});
  await writeFile(dest,bytes,{flag:'wx'});
  hashes.push(createHash('sha256').update(bytes).digest('hex')+'  '+path);
 }
 return hashes.sort((a,b)=>a.slice(66).localeCompare(b.slice(66)));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  if(process.argv.length!==3)throw Error('Gebruik: node tools/package-pages.mjs <nieuwe-map-buiten-checkout>');
  const m=JSON.parse(await readFile(new URL('../release/runtime-0.9.2.json',import.meta.url),'utf8'));
  const hashes=await packagePages(process.cwd(),process.argv[2],m);
  console.log('PAGES PACKAGE OK: '+hashes.length+'/72 exacte runtimebestanden; '+m.runtimeCommit);
  console.log(hashes.join('\n'));
 }catch(e){console.error('PAGES PACKAGE FOUT: '+e.message);process.exitCode=1;}
}

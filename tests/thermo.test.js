import {capture} from '../js/domain/snapshots.js';
import {insert,initialData,validatePayload} from '../js/domain/workspace.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as t from '../js/engineering/modules/thermo/calculations.js';
import {THERMO_METHODS,executeThermo} from '../js/engineering/modules/thermo/methods.js';
import {UnitError} from '../js/engineering/units/quantities.js';
const close=(a,e,rtol=1e-12,scale=Math.abs(e))=>assert.ok(Math.abs(a-e)<=rtol*scale,a+' != '+e);
const bad=fn=>assert.throws(fn,UnitError);
const u=(value,unit)=>({value,unit});
const confirmed=true;
const gas={pressure:2494.338785445972,volume:1,amount:1,temperature:300,confirmed};
test('T01 all four inverses and standard-state ideal volume',()=>{
 for(const key of ['pressure','volume','amount','temperature']){
  const input={...gas,solve:key};delete input[key];const r=t.idealGas(input);close(r.values[key],gas[key]);assert.equal(r.status,'warning');
 }
 close(t.idealGas({solve:'volume',pressure:101325,amount:1,temperature:273.15,confirmed}).values.volume,.02241396954501414);
 bad(()=>t.idealGas({solve:'pressure',volume:0,amount:1,temperature:300,confirmed}));
 bad(()=>t.idealGas({solve:'pressure',volume:1,amount:1,temperature:0,confirmed}));
 bad(()=>t.idealGas({...gas,solve:'volume',confirmed:false}));
});
const ant={substance:'Water CAS 7732-18-5',source:'NIST SRD69 Bridgeman Aldrich 1964',tempBasis:'K',pressureBasis:'bara',logBasis:'log10',a:5.40221,b:1838.675,c:-31.737,minT:273,maxT:303,confirmed};
// independently evaluated with mpmath 60 digits from NIST public single reference coefficient set
test('T03 independent Antoine grid, endpoints and inverses; no extrapolation',()=>{
 for(const [temperature,pressure] of [[273,604.1849322904404392],[293.15,2336.727117682818886],[298.15,3166.748740062915847],[303,4207.358396638071815]]){
  const r=t.antoine({...ant,solve:'pressure',temperature});close(r.values.pressure,pressure);
  // exact computed endpoints only: external round-off outside limits is intentionally rejected
  close(t.antoine({...ant,solve:'temperature',pressure:r.values.pressure}).values.temperature,temperature);
  if(temperature>273&&temperature<303)close(t.antoine({...ant,solve:'temperature',pressure}).values.temperature,temperature);
 }
 bad(()=>t.antoine({...ant,solve:'pressure',temperature:303.0001}));
 bad(()=>t.antoine({...ant,solve:'temperature',pressure:500}));
 bad(()=>t.antoine({...ant,solve:'pressure',temperature:293.15,c:-280}));
 bad(()=>t.antoine({...ant,solve:'pressure',temperature:293.15,source:''}));
 // synthetic log-e and Celsius coefficient basis; A=3 B=100 C=100; T=0C => exp(2)
 close(t.antoine({...ant,tempBasis:'C',pressureBasis:'Paa',logBasis:'ln',a:3,b:100,c:100,minT:273.15,maxT:303.15,solve:'pressure',temperature:273.15}).values.pressure,7.3890560989306502);
});
test('T04 sourced values normalized at same state, signed enthalpy and kinematic viscosity',()=>{
 const x={substance:'synthetic liquid',source:'synthetic fixture',reference:'T=273.15K, h=0',phase:'liquid',temperature:300,pressure:100000,density:800,viscosity:.002,cp:2000,enthalpy:-10000,confirmed};
 const r=t.propertyState(x);close(r.values.kinematicViscosity,2.5e-6);assert.equal(r.values.enthalpy,-10000);assert.equal(r.values.source,x.source);
 bad(()=>t.propertyState({...x,reference:''}));bad(()=>t.propertyState({...x,density:0}));bad(()=>t.propertyState({...x,phase:'solid'}));
});
test('T07 perfect-gas psychrometric reference independently evaluated, dry/saturated limits',()=>{
 const x={temperature:293.15,pressure:101325,saturation:2338.8,rh:.5,source:'synthetic saturation input',confirmed};
 const r=t.humidAir(x).values;close(r.pv,1169.4);close(r.humidity,.007261725584989756);close(r.specificVolume,.84015633973537176);close(r.density,1.1988979645172374);
 assert.equal(t.humidAir({...x,rh:0}).values.humidity,0);
 close(t.humidAir({...x,rh:1}).values.pv,2338.8);
 for(const y of [{rh:1.01},{temperature:273},{temperature:323.1501},{pressure:79999},{saturation:101325},{source:''}])bad(()=>t.humidAir({...x,...y}));
});
test('all T variants via SI adapter, provenance, no gauge pressure or delta temperature',()=>{
 const cases=[
 ['T01',{solve:'pressure',volume:u(1000,'L'),amount:u(1,'mol'),temperature:u(26.85,'C'),confirmed},'pressure',2494.338785445972],
 ['T03',{...ant,solve:'pressure',minT:u(273,'K'),maxT:u(303,'K'),temperature:u(20,'C')},'pressure',2336.727117682819],
 ['T04',{substance:'synthetic',source:'synthetic source',reference:'specified reference',phase:'liquid',temperature:u(300,'K'),pressure:u(1,'bara'),density:u(.8,'kgL'),viscosity:u(2,'cP'),cp:u(2,'kJkgK'),enthalpy:u(-10,'kJkg'),confirmed},'kinematicViscosity',2.5e-6],
 ['T07',{temperature:u(20,'C'),pressure:u(101.325,'kPaa'),saturation:u(2.3388,'kPaa'),rh:50,source:'fixture',confirmed},'humidity',.007261725584989756]
 ];
 assert.deepEqual(cases.map(c=>c[0]).sort(),THERMO_METHODS.map(m=>m.id).sort());
 for(const [id,raw,key,expected] of cases){
  const r=executeThermo(id,raw);assert.equal(r.status,'warning',id+JSON.stringify(r.diagnostics));close(r.valuesSI[key],expected);
  assert.equal(r.methodVersion,'1.0.0');assert.ok(r.references.length);
 const saved=capture(r,raw,{digits:4,decimal:','},'0.8.0');
 const persisted=insert(initialData(),'calculations',{label:'Synthetic reference',notes:'',projectId:null,revisionParentId:null,snapshot:saved},{id:'20000000-0000-4000-8000-000000000001',now:1});
 assert.ok(validatePayload(persisted));assert.equal(JSON.stringify(persisted.calculations[0].snapshot.outputsSI),JSON.stringify(r.valuesSI));assert.equal(saved.methodId,id);const invalid=executeThermo(id,{});assert.equal(invalid.status,'invalid');assert.ok(!Object.hasOwn(invalid,'valuesSI'));
 }
 assert.equal(executeThermo('T01',{solve:'volume',pressure:u(1,'barg'),amount:u(1,'mol'),temperature:u(300,'K'),confirmed}).status,'invalid');
 assert.equal(executeThermo('T01',{solve:'pressure',volume:u(1,'m3'),amount:u(1,'mol'),temperature:u(300,'dK'),confirmed}).status,'invalid');
});

test('T03 pressure coefficient units, rounded NIST mmHg reference and inverse',()=>{
 // Synthetic Antoine at T+C=B and A=1 gives exactly one source pressure unit.
 const x={...ant,a:1,b:300,c:0,minT:290,maxT:310,temperature:300,solve:'pressure'};
 for(const [pressureBasis,expected] of [['Paa',1],['kPaa',1000],['bara',100000],['mbara',100],['mmHg',133.322387415]]){
  const r=t.antoine({...x,pressureBasis}).values;close(r.pressure,expected);
  close(t.antoine({...x,pressureBasis,solve:'temperature',pressure:r.pressure}).values.temperature,300);
  if(pressureBasis==='mmHg')assert.ok(Math.abs(r.pressure-133.3224)<=.00005); // NIST SP811 B.9 last digit
 }
 bad(()=>t.antoine({...x,pressureBasis:'barg'}));bad(()=>t.antoine({...x,logBasis:'log2'}));
});

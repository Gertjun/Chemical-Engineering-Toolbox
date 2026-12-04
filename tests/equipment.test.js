import {capture} from '../js/domain/snapshots.js';
import {insert,initialData,validatePayload} from '../js/domain/workspace.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../js/engineering/modules/equipment/calculations.js';
import {EQUIPMENT_METHODS,executeEquipment} from '../js/engineering/modules/equipment/methods.js';
import {UnitError} from '../js/engineering/units/quantities.js';
const close=(a,b,rtol=1e-12,scale=Math.abs(b))=>assert.ok(Math.abs(a-b)<=rtol*scale,a+' != '+b);
const bad=fn=>assert.throws(fn,UnitError);
const u=(value,unit)=>({value,unit});
const confirmed=true;
const shapes=[['rectangle',{length:2,width:3,height:4},24,4],['vertical',{diameter:2,height:4},12.566370614359173,4],['horizontal',{diameter:2,length:4},12.566370614359173,2],['sphere',{diameter:2},4.188790204786391,2]];
test('E01 four independent geometric capacities, empty/half/full and inverse',()=>{
 for(const [shape,g,cap,height] of shapes){
  const base={shape,...g,confirmed};
  for(const z of [0,.5,1]){
   const r=e.tank({...base,solve:'volume',level:z*height}).values;close(r.capacity,cap);close(r.volume,z*cap);
   // use returned volume to avoid external floating-point at full endpoint
   close(e.tank({...base,solve:'level',volume:r.volume}).values.level,z*height);
  }
  bad(()=>e.tank({...base,solve:'volume',level:height+.001}));
  bad(()=>e.tank({...base,solve:'level',volume:cap*1.001}));
 }
});
test('E01 independent mpmath 60-digit horizontal segment fractions, sphere polynomial and monotone inverse',()=>{
 const grid=[[.000001,1.697652217017641408e-9],[.01,.001692550638016731649],[.1,.05204401933091392931],[.25,.195501109477885321],[.5,.5],[.75,.804498890522114679],[.9,.9479559806690860707],[.99,.9983074493619832684]];
 const base={shape:'horizontal',diameter:2,length:4,confirmed};
 let last=0;
 for(const [z,fraction] of grid){
  const r=e.tank({...base,solve:'volume',level:z*2}).values;close(r.fraction,fraction);assert.ok(r.volume>last);last=r.volume;
  const inv=e.tank({...base,solve:'level',volume:r.volume}).values;close(inv.level,z*2,1e-11);assert.ok(inv.iterations<=100);
 }
 const s={shape:'sphere',diameter:2,confirmed};for(const [z,f] of [[.1,.028],[.25,.15625],[.75,.84375],[.9,.972]]){const r=e.tank({...s,solve:'volume',level:2*z}).values;close(r.fraction,f);close(e.tank({...s,solve:'level',volume:r.volume}).values.level,2*z,1e-11);}
 bad(()=>e.tank({...base,solve:'level',volume:1e-100})); // finite iteration budget, no false solution
 console.log('Tank geometry independent fractions: 12/12');
});
test('E02 residence/batch rate and E06 work volume',()=>{
 close(e.residence({volume:10,q:.005,confirmed}).values.time,2000);
 const b=e.batch({volume:2,rho:800,cycle:3600,uptime:.75,confirmed}).values;close(b.mass,1600);close(b.rate,1/3);close(b.cyclesPerDay,18);
 close(e.sizeVolume({q:.005,time:2000,confirmed}).values.volume,10);
 bad(()=>e.residence({volume:10,q:0,confirmed}));bad(()=>e.batch({volume:2,rho:800,cycle:3600,uptime:1.01,confirmed}));
});
test('E03 mixing power independent dimensions, speed scaling and source',()=>{
 const x={rho:1000,mu:.01,diameter:.5,speedRpm:120,np:5,source:'synthetic fixture',confirmed};
 const r=e.mixing(x).values;close(r.power,1250);close(r.re,50000);close(r.tipSpeed,Math.PI);
 close(e.mixing({...x,speedRpm:240}).values.power,10000);
 bad(()=>e.mixing({...x,source:''}));bad(()=>e.mixing({...x,speedRpm:0}));
});
const filter={mu:.001,dp:100000,alpha:1e10,solids:10,rm:1e10,area:2,volume:2,source:'synthetic parameters',confirmed};
test('E04 constant pressure analytic resistance, E06 area inverse and zero-cake/medium limits',()=>{
 const r=e.filtration(filter).values;close(r.time,600);close(r.resistance,1.1e11);close(r.finalFlow,.0018181818181818182);
 close(e.filterArea({...filter,time:600}).values.area,2);
 close(e.filtration({...filter,alpha:0}).values.time,100);
 close(e.filterArea({...filter,alpha:0,time:100}).values.area,2);
 close(e.filtration({...filter,rm:0}).values.time,500);
 close(e.filterArea({...filter,rm:0,time:500}).values.area,2);
 assert.equal(e.filtration({...filter,rm:0,volume:0}).values.finalFlow,null);
 bad(()=>e.filtration({...filter,rm:0,alpha:0}));bad(()=>e.filtration({...filter,dp:0}));bad(()=>e.filterArea({...filter,time:0}));
});
test('E05 Stokes conservative Reynolds bound, independent force balance',()=>{
 const x={rho:1000,particleDensity:2500,mu:.001,diameter:.00004,height:1,confirmed};
 const r=e.settling(x).values;close(r.velocity,.0013075533333333333);close(r.re,.05230213333333333);
 close(r.time,1/.0013075533333333333);
 bad(()=>e.settling({...x,diameter:.00005}));bad(()=>e.settling({...x,particleDensity:900}));
});
test('X01 hydrostatics and actual energy cost; X02 dimensionless identities',()=>{
 const h=e.hydrostatic({rho:1000,height:10,surfacePressure:101325,confirmed}).values;close(h.dp,98066.5);close(h.pressure,199391.5);
 const c=e.energyCost({power:2000,time:10800,tariff:.25,confirmed}).values;close(c.energy,21600000);close(c.cost,1.5);
 const r=e.dimensionless({rho:1000,mu:.001,length:.1,velocity:2,cp:4000,k:.5,h:100,diffusivity:1e-9,km:1e-5,confirmed}).values;
 close(r.re,200000);close(r.pr,8);close(r.nu,20);close(r.peHeat,1600000);close(r.sc,1000);close(r.sh,1000);close(r.peMass,200000000);
 bad(()=>e.dimensionless({rho:1000,mu:.001,length:.1,velocity:2,cp:4000,k:.5,h:100,diffusivity:0,km:1e-5,confirmed}));
 bad(()=>e.energyCost({power:-1,time:1,tariff:1,confirmed}));
});
test('all 14 equipment variants through SI adapter, invalid input has no values',()=>{
 const rho=u(1000,'kgm3'),mu=u(1,'cP'),diameter=u(2,'m'),length=u(4,'m'),height=u(4,'m'),level=u(1,'m');
 const f={mu,dp:u(100,'kPad'),alpha:1e10,solids:10,rm:1e10,volume:u(2,'m3'),source:'fixture',confirmed};
 const cases=[
 ['E01-rectangle',{solve:'volume',length:u(2,'m'),width:u(3,'m'),height,level,confirmed},'volume',6],
 ['E01-vertical',{solve:'volume',diameter,height,level,confirmed},'volume',3.141592653589793],
 ['E01-horizontal',{solve:'volume',diameter,length,level,confirmed},'volume',6.283185307179586],
 ['E01-sphere',{solve:'volume',diameter,level,confirmed},'volume',2.0943951023931953],
 ['E02-residence',{volume:u(10,'m3'),q:u(18,'m3h'),confirmed},'time',2000],
 ['E02-batch',{volume:u(2,'m3'),rho:u(.8,'kgL'),cycle:u(1,'h'),uptime:75,confirmed},'rate',1/3],
 ['E03',{rho,mu:u(10,'cP'),diameter:u(500,'mm'),speedRpm:120,np:5,source:'fixture',confirmed},'power',1250],
 ['E04',{...f,area:u(2,'m2')},'time',600],
 ['E05',{rho,mu,particleDensity:u(2500,'kgm3'),diameter:u(.04,'mm'),height:u(1,'m'),confirmed},'velocity',.0013075533333333333],
 ['E06-volume',{q:u(18,'m3h'),time:u(2000,'s'),confirmed},'volume',10],
 ['E06-filter',{...f,time:u(10,'min')},'area',2],
 ['X01-hydro',{rho,height:u(10,'m'),surfacePressure:u(101.325,'kPaa'),confirmed},'pressure',199391.5],
 ['X01-energy',{power:u(2,'kW'),time:u(3,'h'),tariff:.25,confirmed},'cost',1.5],
 ['X02',{rho,mu,length:u(100,'mm'),velocity:2,cp:u(4,'kJkgK'),k:.5,h:u(100,'Wm2K'),diffusivity:1e-9,km:1e-5,confirmed},'peMass',200000000]
 ];
 assert.deepEqual(cases.map(c=>c[0]).sort(),EQUIPMENT_METHODS.map(m=>m.id).sort());
 for(const [id,raw,key,expected] of cases){const r=executeEquipment(id,raw);assert.ok(['valid','warning'].includes(r.status),id+JSON.stringify(r.diagnostics));close(r.valuesSI[key],expected);
 assert.equal(r.methodVersion,'1.0.0');assert.ok(r.references.length);
 const saved=capture(r,raw,{digits:4,decimal:','},'0.8.0');
 const persisted=insert(initialData(),'calculations',{label:'Synthetic reference',notes:'',projectId:null,revisionParentId:null,snapshot:saved},{id:'20000000-0000-4000-8000-000000000001',now:1});
 assert.ok(validatePayload(persisted));assert.equal(JSON.stringify(persisted.calculations[0].snapshot.outputsSI),JSON.stringify(r.valuesSI));assert.equal(saved.methodId,id);const invalid=executeEquipment(id,{});assert.equal(invalid.status,'invalid');assert.ok(!Object.hasOwn(invalid,'valuesSI'));}
});

test('E01 small segment precision and direct near-full free-volume symmetry',()=>{
 const base={shape:'horizontal',diameter:2,length:4,solve:'volume',confirmed};
 for(const [z,expected] of [[.000025,.000002666646666577380084314],[.0001,.00002133269332190431743759],[.001,.0006744168122446256063729]]){
  close(e.tank({...base,level:2*z}).values.volume,expected);
 }
 const z=2**-20,expected=1.986820924078735421452e-8;
 const low=e.tank({...base,level:2*z}).values,high=e.tank({...base,level:2*(1-z)}).values;
 close(low.volume,expected);close(high.freeVolume,expected);close(low.volume,high.freeVolume);
 close(high.volume+high.freeVolume,high.capacity);
 const r=e.tank({shape:'rectangle',length:2,width:3,height:4,level:4*(1-z),solve:'volume',confirmed}).values;
 close(r.freeVolume,24*z);
});

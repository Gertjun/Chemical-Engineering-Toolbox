import {capture} from '../js/domain/snapshots.js';
import {insert,initialData,validatePayload} from '../js/domain/workspace.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as h from '../js/engineering/modules/heat/calculations.js';
import {HEAT_METHODS,executeHeat} from '../js/engineering/modules/heat/methods.js';
import {UnitError} from '../js/engineering/units/quantities.js';
const close=(a,e,rtol=1e-12,scale=Math.abs(e))=>assert.ok(Math.abs(a-e)<=rtol*scale,a+' != '+e);
const bad=fn=>assert.throws(fn,UnitError);
const u=(value,unit)=>({value,unit});
const confirmed=true;
const planar={area:2,hi:100,ho:50,rfi:.001,rfo:.002,layers:[{thickness:.1,k:2}],t1:400,t2:300,confirmed};
const radial={ri:.05,length:2,hi:100,ho:50,rfi:0,rfo:0,layers:[{thickness:.05,k:10}],t1:400,t2:300,confirmed};
const terminal={hotIn:353.15,hotOut:333.15,coldIn:313.15,coldOut:333.15,configuration:'counter',u:100,area:2,confirmed};
const lump={mass:2,cp:4000,area:2,h:10,volume:.002,k:2,initial:353.15,ambient:293.15,target:323.15,confirmed};
test('H01 independent Fourier, cylinder, Newton and gray radiation references',()=>{
 const r=h.conduction({area:2,thickness:.1,k:2,t1:400,t2:300,confirmed}).values;
 close(r.duty,4000);close(r.resistance,.025);close(r.flux,2000);
 close(h.conductionCylinder({ri:.05,ro:.1,length:2,k:10,t1:400,t2:300,confirmed}).values.duty,18129.440567308775);
 close(h.convection({area:2,h:10,t1:300,t2:400,confirmed}).values.duty,-2000);
 close(h.radiation({area:2,emissivity:.8,t1:400,t2:300,confirmed}).values.duty,1587.70483732);
 assert.equal(h.radiation({area:2,emissivity:0,t1:400,t2:300,confirmed}).values.duty,0);
 assert.equal(h.radiation({area:2,emissivity:1,t1:400,t2:400,confirmed}).values.duty,0);
 bad(()=>h.radiation({area:2,emissivity:1.01,t1:400,t2:300,confirmed}));
 bad(()=>h.radiation({area:2,emissivity:1,t1:0,t2:300,confirmed}));
 bad(()=>h.conductionCylinder({ri:.05,ro:.05,length:2,k:10,t1:400,t2:300,confirmed}));
 bad(()=>h.conduction({area:2,thickness:0,k:2,t1:400,t2:300,confirmed}));
 bad(()=>h.convection({area:2,h:10,t1:400,t2:300,confirmed:false}));
});
test('H01 published DOE conduction example, rounded 694 delta F; independent unit factors',()=>{
 const area=.09290304,thickness=.0254,k=.12*1055.05585262/(3600*.3048*(5/9));
 const r=h.conduction({area,thickness,k,t1:685.8024691358025,t2:300,confirmed}).values;
 close(r.duty,293.0710701722222);
 const dt=293.0710701722222*r.resistance*9/5;
 assert.ok(Math.abs(dt-694)<=.5);
});
test('H02 phase-0 equal LMTD, near equality, terminal order and explicit F',()=>{
 const r=h.lmtdDuty(terminal).values;close(r.lmtd,20);close(r.duty,4000);
 close(h.lmtdArea({...terminal,duty:4000}).values.area,2);
 close(h.logarithmicMean(40,10),21.64042561333445);
 close(h.logarithmicMean(20,20+1e-10),20.00000000005);
 close(h.logarithmicMean(10,40),h.logarithmicMean(40,10));
 bad(()=>h.lmtdDuty({...terminal,configuration:'parallel'})); // zero terminal pinch
 const cross=h.lmtdDuty({...terminal,hotOut:323.15,coldOut:343.15}).values;close(cross.lmtd,10);
 bad(()=>h.lmtdDuty({...terminal,coldOut:353.15}));
 bad(()=>h.lmtdDuty({...terminal,hotOut:363.15}));
 bad(()=>h.lmtdDuty({...terminal,configuration:'corrected',factor:.8}));
 close(h.lmtdDuty({...terminal,configuration:'corrected',factor:.8,factorSource:'Synthetic independently supplied F'}).values.duty,3200);
 bad(()=>h.lmtdDuty({...terminal,configuration:'corrected',factor:1.1,factorSource:'fixture'}));
});
test('H03 series thermal resistance and area-basis invariance',()=>{
 const a=h.overallFlat(planar).values;close(a.ua,24.096385542168676);close(a.duty,2409.6385542168673);close(a.ui,12.048192771084338);close(a.uo,a.ui);
 close(a.drops.reduce((sum,x)=>sum+x.deltaT,0),100);
 const b=h.overallCylinder(radial).values;close(b.ua,26.775999411251924);close(b.ui,42.61532662526423);close(b.uo,21.307663312632116);
 close(b.ui*b.innerArea,b.uo*b.outerArea);close(b.drops.reduce((sum,x)=>sum+x.deltaT,0),100);
 close(h.overallFlat({...planar,layers:[{thickness:.05,k:2},{thickness:.05,k:2}]}).values.ua,a.ua);
 bad(()=>h.overallFlat({...planar,rfi:-.001}));bad(()=>h.overallCylinder({...radial,layers:[]}));bad(()=>h.overallCylinder({...radial,layers:[{thickness:1e-30,k:1}]}));
});
// Static 60-digit mpmath references calculated separately from production JS;
// columns NTU, Cr, parallel, counter; exact limiting cases included.
const grid=[
[0,0,0,0],[1e-8,0,9.9999999499999994e-9,9.9999999499999994e-9],[.1,0,.095162581964040427,.095162581964040427],[1,0,.63212055882855767,.63212055882855767],[10,0,.99995460007023751,.99995460007023751],[100,0,1,1],
[0,1e-12,0,0],[1e-8,1e-12,9.9999999499999994e-9,9.9999999499999994e-9],[.1,1e-12,.09516258196403575,.095162581964036055],[1,1e-12,.63212055882829343,.63212055882842233],[10,1e-12,.99995460006923798,.99995460007023707],[100,1e-12,.99999999999900002,1],
[0,.2,0,0],[1e-8,.2,9.9999999399999995e-9,9.9999999399999995e-9],[.1,.2,.094232969402368735,.094292185092431827],[1,.2,.58233815673983158,.60504377435838375],[10,.2,.83332821315637218,.99973161189084192],[100,.2,.83333333333333337,1],
[0,.8,0,0],[1e-8,.8,9.99999991e-9,9.99999991e-9],[.1,.8,.091516549215959989,.091740313770575704],[1,.8,.46372283987689639,.52539465837102439],[10,.8,.55555554709445565,.96964663876022272],[100,.8,.55555555555555558,.99999999958776931],
[0,.999999999999,0,0],[1e-8,.999999999999,9.9999999000000002e-9,9.9999999000000002e-9],[.1,.999999999999,.090634623461013447,.090909090909095047],[1,.999999999999,.43233235838184214,.50000000000012501],[10,.999999999999,.49999999896967318,.90909090909132229],[100,.999999999999,.50000000000025002,.99009900990148025],
[0,1,0,0],[1e-8,1,9.9999999000000002e-9,9.9999999000000002e-9],[.1,1,.090634623461009076,.090909090909090912],[1,1,.43233235838169365,.5],[10,1,.49999999896942321,.90909090909090906],[100,1,.5,.99009900990099009]];
test('H04 independent high precision 72 effectiveness cases; limits and monotonicity',()=>{
 for(const [ntu,cr,parallel,counter] of grid){
  const a=h.effectiveness({ntu,cr,configuration:'parallel',confirmed}).values;
  const b=h.effectiveness({ntu,cr,configuration:'counter',confirmed}).values;
  close(a.effectiveness,parallel);close(b.effectiveness,counter);
  assert.ok(a.effectiveness<=b.effectiveness+1e-15);assert.ok(a.effectiveness<=a.limit);
 }
 for(const cr of [0,.2,1])for(const configuration of ['parallel','counter']){let last=-1;for(const ntu of [0,.001,.1,1,10,100]){const e=h.effectiveness({ntu,cr,configuration,confirmed}).values.effectiveness;assert.ok(e>=last);last=e;}}
 assert.equal(grid.length*2,72);console.log('NTU independent decimal grid: 72/72');
 bad(()=>h.effectiveness({ntu:-1,cr:.5,configuration:'counter',confirmed}));
 bad(()=>h.effectiveness({ntu:1,cr:1.01,configuration:'counter',confirmed}));
 bad(()=>h.effectiveness({ntu:1,cr:.5,configuration:'crossflow',confirmed}));
});
test('H04 rating energy closure and zero UA; equal capacity counterflow analytic',()=>{
 const x={u:500,area:2,hotFlow:1,hotCp:1000,coldFlow:1,coldCp:1000,hotIn:400,coldIn:300,configuration:'counter',confirmed};
 const r=h.ntuRating(x).values;close(r.ntu,1);close(r.duty,50000);close(r.hotOut,350);close(r.coldOut,350);assert.equal(r.residualHot,0);assert.equal(r.residualCold,0);
 const b=h.ntuRating({...x,configuration:'parallel'}).values;close(b.duty,43233.235838169365);
 assert.equal(h.ntuRating({...x,u:0}).values.duty,0);
 bad(()=>h.ntuRating({...x,hotFlow:0}));bad(()=>h.ntuRating({...x,hotIn:300}));bad(()=>h.ntuRating({...x,u:1e-30}));
});
test('H05 insulation plane and critical radius increase for cylinder',()=>{
 const a=h.insulationFlat({...planar,wallThickness:.1,wallK:2,insulationThickness:.1,insulationK:.05}).values;
 close(a.bareDuty,2409.6385542168673);close(a.insulatedDuty,96.01536245799328);
 const x={ri:.001,length:1,hi:1000,ho:10,rfi:0,rfo:0,wallThickness:.001,wallK:100,insulationThickness:.001,insulationK:.1,t1:400,t2:300,confirmed};
 const r=h.insulationCylinder(x);assert.equal(r.status,'warning');close(r.values.bareDuty,12.318296995875269);close(r.values.insulatedDuty,16.364628394548816);close(r.values.criticalRadius,.01);
 assert.equal(h.insulationCylinder({...x,rfo:.01}).values.criticalRadius,null);
 assert.equal(h.insulationFlat({...planar,t1:300,t2:300,wallThickness:.1,wallK:2,insulationThickness:.1,insulationK:.05}).values.relative,null);
});
test('H06 signed net power, lumped time and temperature inverse, Bi and asymptote',()=>{
 close(h.constantPowerTime({mass:2,cp:4000,initial:300,target:310,power:1000,confirmed}).values.time,80);
 close(h.constantPowerTime({mass:2,cp:4000,initial:310,target:300,power:-1000,confirmed}).values.heat,-80000);
 bad(()=>h.constantPowerTime({mass:2,cp:4000,initial:310,target:300,power:1000,confirmed}));
 const r=h.lumpedTime(lump).values;close(r.biot,.005);close(r.tau,400);close(r.time,277.25887222397813);close(r.heat,-240000);
 close(h.lumpedTemperature({...lump,time:r.time}).values.temperature,323.15);
 close(h.lumpedTemperature({...lump,time:0}).values.temperature,lump.initial);
 assert.equal(h.lumpedTime({...lump,target:lump.initial}).values.time,0);
 bad(()=>h.lumpedTime({...lump,target:lump.ambient}));
 bad(()=>h.lumpedTime({...lump,target:280}));
 bad(()=>h.lumpedTime({...lump,k:.01}));
 close(h.lumpedTime({...lump,k:.1}).values.biot,.1);
 assert.equal(h.lumpedTemperature({...lump,time:1e6}).status,'warning');
});
test('all 15 heat variants through SI adapter, typed units and invalid result absent',()=>{
 const a=u(2,'m2'),t1=u(400,'K'),t2=u(300,'K'),wall=u(100,'mm'),ri=u(50,'mm'),length=u(2,'m');
 const pf={area:a,hi:u(100,'Wm2K'),ho:u(50,'Wm2K'),rfi:.001,rfo:.002,layers:[{thickness:wall,k:2}],t1,t2,confirmed};
 const rf={ri,length,hi:u(100,'Wm2K'),ho:u(50,'Wm2K'),rfi:0,rfo:0,layers:[{thickness:u(50,'mm'),k:10}],t1,t2,confirmed};
 const hx={configuration:'counter',hotIn:u(80,'C'),hotOut:u(60,'C'),coldIn:u(40,'C'),coldOut:u(60,'C'),u:u(100,'Wm2K'),confirmed};
 const lp={mass:u(2,'kg'),cp:u(4,'kJkgK'),area:a,h:u(10,'Wm2K'),volume:u(2,'L'),k:2,initial:u(80,'C'),ambient:u(20,'C'),target:u(50,'C'),confirmed};
 const cases=[
 ['H01-flat',{area:a,thickness:wall,k:2,t1,t2,confirmed},'duty',4000],
 ['H01-cylinder',{ri,ro:u(100,'mm'),length,k:10,t1,t2,confirmed},'duty',18129.440567308775],
 ['H01-convection',{area:a,h:u(10,'Wm2K'),t1,t2,confirmed},'duty',2000],
 ['H01-radiation',{area:a,emissivity:.8,t1,t2,confirmed},'duty',1587.70483732],
 ['H02-duty',{...hx,area:a},'duty',4000],
 ['H02-area',{...hx,duty:u(4,'kW')},'area',2],
 ['H03-flat',pf,'ui',12.048192771084338],
 ['H03-cylinder',rf,'ua',26.775999411251924],
 ['H04-effectiveness',{configuration:'counter',ntu:1,cr:1,confirmed},'effectiveness',.5],
 ['H04-rating',{configuration:'counter',u:u(500,'Wm2K'),area:a,hotFlow:u(1,'kgs'),hotCp:u(1,'kJkgK'),coldFlow:u(3600,'kgh'),coldCp:u(1000,'JkgK'),hotIn:u(400,'K'),coldIn:u(300,'K'),confirmed},'duty',50000],
 ['H05-flat',{...pf,wallThickness:wall,wallK:2,insulationThickness:wall,insulationK:.05},'insulatedDuty',96.01536245799328],
 ['H05-cylinder',{ri:u(1,'mm'),length:u(1,'m'),hi:u(1000,'Wm2K'),ho:u(10,'Wm2K'),rfi:0,rfo:0,wallThickness:u(1,'mm'),wallK:100,insulationThickness:u(1,'mm'),insulationK:.1,t1,t2,confirmed},'insulatedDuty',16.364628394548816],
 ['H06-power',{mass:u(2,'kg'),cp:u(4,'kJkgK'),initial:u(20,'C'),target:u(30,'C'),power:u(1,'kW'),confirmed},'time',80],
 ['H06-time',lp,'time',277.25887222397813],
 ['H06-temperature',{...lp,time:u(277.25887222397813,'s')},'temperature',323.15]
 ];
 assert.deepEqual(cases.map(c=>c[0]).sort(),HEAT_METHODS.map(m=>m.id).sort());
 for(const [id,raw,key,expected] of cases){
  const r=executeHeat(id,raw);assert.ok(['valid','warning'].includes(r.status),id+JSON.stringify(r.diagnostics));close(r.valuesSI[key],expected);
  assert.equal(r.methodVersion,'1.0.0');assert.ok(r.references.length);
 const saved=capture(r,raw,{digits:4,decimal:','},'0.8.0');
 const persisted=insert(initialData(),'calculations',{label:'Synthetic reference',notes:'',projectId:null,revisionParentId:null,snapshot:saved},{id:'20000000-0000-4000-8000-000000000001',now:1});
 assert.ok(validatePayload(persisted));assert.equal(JSON.stringify(persisted.calculations[0].snapshot.outputsSI),JSON.stringify(r.valuesSI));assert.equal(saved.methodId,id);const invalid=executeHeat(id,{});assert.equal(invalid.status,'invalid');assert.ok(!Object.hasOwn(invalid,'valuesSI'));
 }
 const invalid=executeHeat('H01-radiation',{area:a,emissivity:1,t1:u(100,'dK'),t2,confirmed});assert.equal(invalid.status,'invalid');
});

test('H04 unequal capacities: independent decimal duty and outlet values, then LMTD closure',()=>{
 const x={u:500,area:2,hotFlow:1,hotCp:1000,coldFlow:1,coldCp:2000,hotIn:400,coldIn:300,confirmed};
 for(const [configuration,duty,hotOut,coldOut] of [['parallel',51791.32265677134,348.20867734322865,325.89566132838567],['counter',56473.340160641616,343.52665983935838,328.23667008032081]]){
  const r=h.ntuRating({...x,configuration}).values;
  close(r.duty,duty);close(r.hotOut,hotOut);close(r.coldOut,coldOut);
  const a=h.lmtdArea({...x,configuration,hotOut:r.hotOut,coldOut:r.coldOut,duty:r.duty}).values;
  close(a.area,2);
  close(h.lmtdDuty({...x,configuration,hotOut:r.hotOut,coldOut:r.coldOut}).values.duty,duty);
 }
});
test('heat direction symmetry, no extrapolated or unrepresentable result',()=>{
 const a=h.radiation({area:2,emissivity:.8,t1:400,t2:300,confirmed}).values;
 close(h.radiation({area:2,emissivity:.8,t1:300,t2:400,confirmed}).values.duty,-a.duty);
 const hot=h.lumpedTime({...lump,initial:293.15,ambient:353.15,target:323.15}).values;
 close(hot.time,277.25887222397813);close(hot.heat,240000);
 close(h.lumpedTemperature({...lump,initial:293.15,ambient:353.15,time:hot.time}).values.temperature,323.15);
 bad(()=>h.conduction({area:1e308,thickness:.1,k:2,t1:400,t2:300,confirmed}));
 bad(()=>h.lumpedTemperature({...lump,time:-1}));
});

import {capture} from '../js/domain/snapshots.js';
import {insert,initialData,validatePayload} from '../js/domain/workspace.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as b from '../js/engineering/modules/balances/calculations.js';
import {BALANCE_METHODS,executeBalance,displayValue} from '../js/engineering/modules/balances/methods.js';
import {UnitError} from '../js/engineering/units/quantities.js';
// Hand-derived reference values, not calculated from production coefficients.
const close=(a,e,scale=Math.abs(e))=>assert.ok(Math.abs(a-e)<=1e-12*scale, a+' != '+e);
const bad=fn=>assert.throws(fn,UnitError);
const u=(value,unit)=>({value,unit});
const row=(name,input,output,generation,consumption,accumulation)=>({name,input,output,generation,consumption,accumulation});
test('B01 steady and transient closure, reaction mass and measured mismatch',()=>{
 const s=b.componentBalance({mode:'steady',components:[row('A',10,6,0,4),row('B',0,4,4,0)]});
 assert.equal(s.status,'valid');assert.equal(s.values.massResidual,0);assert.equal(s.values.reactionResidual,0);
 const t=b.componentBalance({mode:'transient',components:[row('A',10,3,0,2,5),row('B',0,1,2,0,1)]});
 assert.equal(t.status,'valid');assert.equal(t.values.total.accumulation,6);
 const warn=b.componentBalance({mode:'steady',components:[row('A',10,6,0,3)]});
 assert.equal(warn.status,'warning');assert.equal(warn.values.components[0].residual,1);
 bad(()=>b.componentBalance({mode:'steady',components:[row('A',1,1,0,0,1)]}));
 bad(()=>b.componentBalance({mode:'transient',components:[row('A',1,1,0,0)]}));
 bad(()=>b.componentBalance({mode:'steady',components:[row('A',1,1,0,0),row('A',1,1,0,0)]}));
});
test('B02 mixing phase-0 fixture, dilution, boundaries and scaling',()=>{
 const r=b.mix({streams:[{mass:100,fraction:.1},{mass:100,fraction:.3}]}).values;
 assert.equal(r.total,200);assert.equal(r.solute,40);assert.equal(r.solvent,160);close(r.fraction,.2);
 const d=b.dilute({mass:100,initial:.3,target:.1}).values;close(d.added,200);close(d.total,300);close(d.solute,30);
 assert.equal(b.dilute({mass:100,initial:.3,target:.3}).values.added,0);
 bad(()=>b.dilute({mass:1,initial:.2,target:0}));bad(()=>b.dilute({mass:1,initial:.2,target:.3}));bad(()=>b.mix({streams:[{mass:0,fraction:0},{mass:0,fraction:1}]}));
 for(const k of [.001,2,1e5]){const x=b.mix({streams:[{mass:100*k,fraction:.1},{mass:100*k,fraction:.3}]}).values;close(x.total,200*k);close(x.fraction,.2);}
});
test('B03 published FAO ch.9 100 kg wet sample and 20 kg water; dry basis >100%',()=>{
 const a=b.moisture({mass:100,basis:'wet',content:.2}).values;
 close(a.wet,.2);close(a.dry,.25);close(a.water,20);close(a.solids,80);
 const d=b.moisture({mass:100,basis:'dry',content:.25}).values;close(d.water,20);close(d.solids,80);
 const wet=b.moisture({mass:30,basis:'dry',content:2}).values;close(wet.water,20);close(wet.solids,10);
 assert.equal(b.moisture({mass:10,basis:'wet',content:0}).values.water,0);
 bad(()=>b.moisture({mass:10,basis:'wet',content:1}));bad(()=>b.moisture({mass:10,basis:'dry',content:-1}));bad(()=>b.moisture({mass:0,basis:'wet',content:.2}));
});
test('B04 synthetic 1:3 molar masses, equal mass gives 3:1 moles; inverse',()=>{
 const r=b.composition({basis:'mass',components:[{name:'A',fraction:.5,molarMass:.01},{name:'B',fraction:.5,molarMass:.03}]}).values;
 close(r.components[0].moleFraction,.75);close(r.components[1].moleFraction,.25);close(r.molarMass,.015);
 const inv=b.composition({basis:'mole',components:[{name:'A',fraction:.75,molarMass:.01},{name:'B',fraction:.25,molarMass:.03}]}).values;
 close(inv.components[0].massFraction,.5);close(inv.molarMass,.015);
 bad(()=>b.composition({basis:'mass',components:[{name:'A',fraction:.5,molarMass:.01},{name:'B',fraction:.4,molarMass:.03}]}));
 bad(()=>b.composition({basis:'mass',components:[{name:'A',fraction:.5,molarMass:0},{name:'B',fraction:.5,molarMass:.03}]}));
});
const rxn=[{name:'A',formula:'H2',coefficient:-2,feed:6},{name:'B',formula:'O2',coefficient:-1,feed:2},{name:'C',formula:'H2O',coefficient:2,feed:1},{name:'inert',formula:'Ar',coefficient:0,feed:1}];
test('B05 one balanced reaction, limiting feed, initial product and inert preserved',()=>{
 const r=b.stoichiometry({fractionOfMaximum:.5,species:rxn}).values;
 assert.equal(r.maximum,2);assert.equal(r.extent,1);assert.deepEqual(r.limiting,['B']);assert.deepEqual(r.species.map(s=>s.outlet),[4,1,3,1]);
 assert.deepEqual(b.stoichiometry({fractionOfMaximum:1,species:rxn}).values.species.map(s=>s.outlet),[2,0,5,1]);
 const zero=b.stoichiometry({fractionOfMaximum:1,species:rxn.map((s,i)=>i===1?{...s,feed:0}:s)}).values;assert.equal(zero.extent,0);
 bad(()=>b.stoichiometry({fractionOfMaximum:1,species:rxn.map((s,i)=>i===2?{...s,coefficient:1}:s)}));
 bad(()=>b.stoichiometry({fractionOfMaximum:1,species:rxn.map((s,i)=>i===2?{...s,formula:'H2(O)'}:s)}));
 bad(()=>b.stoichiometry({fractionOfMaximum:1.1,species:rxn}));bad(()=>b.stoichiometry({fractionOfMaximum:1,species:rxn.map((s,i)=>i===0?{...s,coefficient:-.5}:s)}));
});
test('B06 equivalent-based X, S, Y, distinct ratio, incomplete and impossible data',()=>{
 const p={feed:100,outlet:40,desired:20,undesired:10,desiredFactor:2,undesiredFactor:2};
 const r=b.performance(p);assert.equal(r.status,'valid');close(r.values.conversion,.6);close(r.values.selectivity,2/3);close(r.values.yieldFraction,.4);close(r.values.desiredUndesiredRatio,2);
 const w=b.performance({...p,undesired:5});assert.equal(w.status,'warning');close(w.values.unaccounted,10);
 assert.equal(b.performance({...p,desired:30,undesired:0}).values.desiredUndesiredRatio,null);
 bad(()=>b.performance({...p,outlet:100}));bad(()=>b.performance({...p,desired:100}));bad(()=>b.performance({...p,desiredFactor:0}));
});
test('B07 independent loop balance with bypass and purge; singular, near-singular, once-through',()=>{
 // F=100, b=.1, X=.5, recovery=.8, purge=.25: I=90/(1-.5*.8*.75)=900/7
 const r=b.recycle({fresh:100,bypass:.1,conversion:.5,recovery:.8,purge:.25}).values;
 close(r.inlet,900/7);close(r.reacted,450/7);close(r.returned,270/7);close(r.purged,90/7);close(r.productFlow,160/7);close(r.residual,0,100);close(r.internalResidual,0,900/7);
 const inert=b.recycle({fresh:10,bypass:0,conversion:0,recovery:1,purge:.1}).values;close(inert.inlet,100);close(inert.purged,10);
 close(b.recycle({fresh:100,bypass:0,conversion:.5,recovery:0,purge:0}).values.inlet,100);
 bad(()=>b.recycle({fresh:10,bypass:0,conversion:0,recovery:1,purge:0}));
 bad(()=>b.recycle({fresh:10,bypass:0,conversion:1e-12,recovery:1,purge:0}));
 assert.equal(b.recycle({fresh:10,bypass:0,conversion:1e-6,recovery:1,purge:0}).status,'warning');
});
test('B08 phase-0 fixture, cooling sign, latent enthalpy, assumptions and overflow',()=>{
 close(b.sensible({mass:2,cp:4000,deltaT:10,confirmed:true}).values.heat,80000);
 close(b.sensible({mass:2,cp:4000,deltaT:-10,confirmed:true}).values.heat,-80000);
 close(b.latent({mass:3,enthalpy:-200000,confirmed:true}).values.heat,-600000);
 bad(()=>b.sensible({mass:2,cp:4000,deltaT:10,confirmed:false}));
 bad(()=>b.sensible({mass:2,cp:0,deltaT:10,confirmed:true}));bad(()=>b.latent({mass:3,enthalpy:0,confirmed:true}));
 bad(()=>b.sensible({mass:1e308,cp:4000,deltaT:10,confirmed:true}));
});
test('B09 batch and flow: signed thermal duty, efficiency not COP',()=>{
 const r=b.batchPower({heat:-3600000,time:3600,efficiency:.8}).values;close(r.duty,-1000);close(r.thermalCapacity,1250);
 const f=b.flowPower({massFlow:2,enthalpy:50000,efficiency:.5}).values;close(f.duty,100000);close(f.thermalCapacity,200000);
 bad(()=>b.batchPower({heat:1,time:0,efficiency:1}));bad(()=>b.flowPower({massFlow:1,enthalpy:1,efficiency:0}));bad(()=>b.flowPower({massFlow:1,enthalpy:1,efficiency:1.2}));
});
test('method descriptor coverage and SI adapter: every variant, invalid no normal result',()=>{
 const base={mass:u(100,'kg'),initial:u(30,'pctw'),target:u(10,'pctw')};
 const perf={feed:u(100,'mol'),outlet:u(40,'mol'),desired:u(20,'mol'),undesired:u(10,'mol'),desiredFactor:2,undesiredFactor:2};
 const cases=[
 ['B01',{mode:'steady',solve:'check',components:[{name:'A',input:u(3600,'kgh'),output:u(1,'kgs'),generation:u(0,'kgs'),consumption:u(0,'kgs')}]},'massResidual',0],
 ['B02-mix-mass',{streams:[{mass:u(100,'kg'),fraction:u(10,'pctw')},{mass:u(.1,'t'),fraction:u(.3,'w')}]},'fraction',.2],
 ['B02-mix-massFlow',{streams:[{mass:u(3600,'kgh'),fraction:u(10,'pctw')},{mass:u(1,'kgs'),fraction:u(30,'pctw')}]},'total',2],
 ['B02-dilute-mass',base,'added',200],
 ['B02-dilute-massFlow',{...base,mass:u(3600,'kgh')},'added',2],
 ['B03',{mass:u(100,'kg'),basis:'wet',content:20},'dry',.25],
 ['B04',{basis:'mass',components:[{name:'A',fraction:50,molarMass:u(10,'gmol')},{name:'B',fraction:50,molarMass:u(30,'gmol')}]},'molarMass',.015],
 ['B05',{fractionOfMaximum:50,species:rxn.map(s=>({...s,feed:u(s.feed,'mol')}))},'extent',1],
 ['B06-amount',perf,'yieldFraction',.4],
 ['B06-mass',{...perf,feed:u(100,'kg'),outlet:u(40,'kg'),desired:u(20,'kg'),undesired:u(10,'kg')},'conversion',.6],
 ['B07',{fresh:u(360,'kmolh'),bypass:0,conversion:50,recovery:100,purge:0},'inlet',200],
 ['B08-sensible',{mass:u(2,'kg'),cp:u(4,'kJkgK'),deltaT:u(18,'dF'),confirmed:true},'heat',80000],
 ['B08-latent',{mass:u(3,'kg'),enthalpy:u(-200,'kJkg'),confirmed:true},'heat',-600000],
 ['B09-batch',{heat:u(-1,'kWh'),time:u(1,'h'),efficiency:80},'duty',-1000],
 ['B09-flow',{massFlow:u(7200,'kgh'),enthalpy:u(50,'kJkg'),efficiency:50},'duty',100000]
 ];
 assert.deepEqual(cases.map(c=>c[0]).sort(),BALANCE_METHODS.map(m=>m.id).sort());
 for(const [id,raw,key,expected] of cases){
  const r=executeBalance(id,raw);assert.equal(r.status,'valid',id+': '+JSON.stringify(r.diagnostics));close(r.valuesSI[key],expected);
  assert.equal(r.methodVersion,'1.0.0');assert.ok(r.references.length);
 const saved=capture(r,raw,{digits:4,decimal:','},'0.8.0');
 const persisted=insert(initialData(),'calculations',{label:'Synthetic reference',notes:'',projectId:null,revisionParentId:null,snapshot:saved},{id:'20000000-0000-4000-8000-000000000001',now:1});
 assert.ok(validatePayload(persisted));assert.equal(JSON.stringify(persisted.calculations[0].snapshot.outputsSI),JSON.stringify(r.valuesSI));assert.equal(saved.methodId,id);assert.equal(executeBalance(id,{}).status,'invalid');
 }
 assert.equal(executeBalance('B08-sensible',{mass:u(2,'kg'),cp:u(4,'kJkgK'),deltaT:u(18,'F'),confirmed:true}).status,'invalid');
 assert.equal(executeBalance('unknown',{}).status,'unavailable');
 assert.deepEqual(displayValue(-4,{unit:'mol'}),{value:-4,symbol:'mol'});
});

test('B01 solve one unknown per component, no hidden input accepted',()=>{
 const a=b.componentBalance({mode:'steady',solve:'outlet',components:[{name:'A',input:10,generation:0,consumption:3},{name:'B',input:0,generation:3,consumption:0}]});
 assert.equal(a.status,'valid');assert.deepEqual(a.values.components.map(x=>x.output),[7,3]);assert.equal(a.values.massResidual,0);
 const t=b.componentBalance({mode:'transient',solve:'accumulation',components:[{name:'A',input:3,output:5,generation:0,consumption:0}]});
 assert.equal(t.values.components[0].accumulation,-2);assert.equal(t.status,'valid');
 bad(()=>b.componentBalance({mode:'steady',solve:'accumulation',components:[row('A',1,1,0,0)]}));
 bad(()=>b.componentBalance({mode:'steady',solve:'outlet',components:[{name:'A',input:1,generation:0,consumption:2}]}));
 bad(()=>b.componentBalance({mode:'steady',solve:'outlet',components:[row('A',1,1,0,0)]}));
 const api=executeBalance('B01',{mode:'steady',solve:'outlet',components:[{name:'A',input:u(3600,'kgh'),generation:u(0,'kgs'),consumption:u(0,'kgs')}]});
 assert.equal(api.status,'valid');assert.equal(api.valuesSI.components[0].output,1);
});

import {capture} from '../js/domain/snapshots.js';
import {insert,initialData,validatePayload} from '../js/domain/workspace.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as f from '../js/engineering/modules/flow/calculations.js';
import {FLOW_METHODS,executeFlow} from '../js/engineering/modules/flow/methods.js';
import {UnitError} from '../js/engineering/units/quantities.js';
const close=(a,e,rtol=1e-12,scale=Math.abs(e))=>assert.ok(Math.abs(a-e)<=rtol*scale,a+' != '+e);
const bad=fn=>assert.throws(fn,UnitError);
const u=(value,unit)=>({value,unit});
const base={q:0.00007853981633974483,d:.1,rho:1000,mu:.01,length:10,roughness:0,k:0,confirmed:true};
test('F01 phase-0 analytic area, velocity, Re and zero flow',()=>{
 const r=f.velocity(base).values;close(r.area,.007853981633974483);close(r.v,.01);close(r.re,100);close(r.massFlow,.07853981633974483);
 assert.equal(f.velocity({...base,q:0}).values.regime,'Stilstand');
 bad(()=>f.velocity({...base,d:0}));bad(()=>f.velocity({...base,mu:0}));bad(()=>f.velocity({...base,q:-1}));bad(()=>f.velocity({...base,confirmed:false}));
});
test('F02 published Colebrook examples Praks & Brkic 2018 section 1',()=>{
 for(const [re,rr,expected] of [[5e6,2.5e-5,.010279663295529],[3e4,.009,.038630738574792]]){
  const r=f.friction({re,rr}).values;close(r.f,expected,1e-8);assert.ok(Math.abs(r.residual)<=1e-10);assert.ok(r.iterations<=100);
 }
});
test('F02 independent fixed point across full 8x7 domain grid; monotonicity and failure',()=>{
 // Alternate solver iterates f directly, starting at f=.02; not bisection and no imported production factors.
 const independent=(re,rr)=>{let x=.02;for(let i=0;i<200;i++){const y=1/(-2*Math.log10(rr/3.7+2.51/(re*Math.sqrt(x))))**2;if(Math.abs(y-x)<=1e-14*Math.abs(y))return y;x=y;}throw Error('reference failed');};
 let n=0;for(const re of [4000.0001,5000,1e4,3e4,1e5,1e6,1e7,1e8]){let last=0;for(const rr of [0,1e-6,1e-5,1e-4,.001,.01,.05]){const r=f.colebrook(re,rr);close(r.f,independent(re,rr),1e-8);assert.ok(Math.abs(r.residual)<=1e-10);assert.ok(r.f>last);last=r.f;n++;}}
 assert.equal(n,56);console.log('Colebrook independent grid: '+n+'/56');
 close(f.friction({re:100,rr:0}).values.f,.64);
 for(const re of [0,2000,2300,3000,4000,1e8+1])bad(()=>f.friction({re,rr:0}));
 close(f.friction({re:1999.999,rr:0}).values.f,64/1999.999);
 bad(()=>f.friction({re:10000,rr:.0500001}));bad(()=>f.colebrook(1e5,0,0));bad(()=>f.colebrook(1e5,0,Infinity));
 assert.ok(f.colebrook(1e4,.001).f>f.colebrook(1e5,.001).f);
});
test('F03 Hagen-Poiseuille phase-0 fixture, local loss and invalid range',()=>{
 const r=f.pipeLoss(base).values;close(r.straight,3.2);close(r.loss,3.2);close(r.f,.64);
 const k=f.pipeLoss({...base,k:2,kSource:'Synthetic K at local velocity'});assert.equal(k.status,'warning');close(k.values.local,.1);close(k.values.loss,3.3);
 bad(()=>f.pipeLoss({...base,k:2}));bad(()=>f.pipeLoss({...base,q:base.q*30}));bad(()=>f.pipeLoss({...base,roughness:.006}));
 const zero=f.pipeLoss({...base,q:0}).values;assert.equal(zero.loss,0);assert.equal(zero.f,null);
 bad(()=>f.pipeLoss({...base,d:1e-200}));
});
test('F04 series signed hydrostatic and velocity terms; split invariance',()=>{
 const s={d:.1,length:5,roughness:0,k:0,elevation:1};
 const r=f.trajectory({...base,segments:[s,{...s,elevation:2}]}).values;
 close(r.loss,3.2);close(r.staticPressure,29419.95);close(r.pressureDifference,29423.15);assert.equal(r.velocityPressure,0);
 const d=f.trajectory({...base,segments:[{...s,elevation:-2},{...s,d:.2,elevation:0}]}).values;
 close(d.loss,1.7);close(d.velocityPressure,-.046875);close(d.pressureDifference,-19611.646875);
 bad(()=>f.trajectory({...base,segments:[]}));
});
test('F04 diameter geometric and inverse pressure, independent D^-4 laminar, bracket restrictions',()=>{
 close(f.diameter({q:base.q,targetVelocity:.01,confirmed:true}).values.d,.1);
 const r=f.diameterLoss({...base,targetLoss:3.2,minD:.05,maxD:.2}).values;
 close(r.d,.1,1e-9);assert.ok(Math.abs(r.residual)<=3.2e-10);assert.ok(r.iterations<=100);
 const dp=f.pipeLoss({...base,d:.2}).values.loss;close(dp,.2);
 bad(()=>f.diameterLoss({...base,targetLoss:3.2,minD:.11,maxD:.2}));
 bad(()=>f.diameterLoss({...base,q:base.q*50,targetLoss:3.2,minD:.05,maxD:.4}));
 // Synthetic turbulent diameter inverse from published friction factor, fixed absolute roughness.
 const q=.002356194490192345; // D=.1, v=.3, rho=1000, mu=.001 -> Re=30000
 // actually Q chosen v=.3 => Re=30000 for mu=.001; dp=f*100*45
 const t=f.diameterLoss({q,rho:1000,mu:.001,length:10,roughness:.0009,targetLoss:173.838323586564,minD:.08,maxD:.12,confirmed:true}).values;
 close(t.d,.1,1e-8);
});
test('F05 pump power, signed head, efficiency and zero hydraulic duty',()=>{
 const r=f.pump({q:.01,rho:1000,head:10,efficiency:.8,confirmed:true}).values;close(r.hydraulic,980.665);close(r.shaft,1225.83125);close(r.pressureEquivalent,98066.5);
 const h=f.pumpHead({q:.01,rho:1000,dp:9806.65,elevation:2,velocityIn:0,velocityOut:0,lossHead:3,efficiency:.8,confirmed:true}).values;
 close(h.head,6);close(h.hydraulic,588.399);
 assert.equal(f.pump({q:0,rho:1000,head:10,efficiency:.8,confirmed:true}).values.shaft,null);
 bad(()=>f.pump({q:.01,rho:1000,head:10,efficiency:0,confirmed:true}));
 bad(()=>f.pumpHead({q:.01,rho:1000,dp:-98066.5,elevation:0,velocityIn:0,velocityOut:0,lossHead:0,efficiency:.8,confirmed:true}));
});
test('F06 Bernoulli tank/flange equivalent, absolute pressure and no valid cavitation claim',()=>{
 const t=f.npshTank({rho:1000,p:118066.5,pv:20000,elevation:2,lossHead:3,confirmed:true});
 close(t.values.npsha,9);assert.equal(t.status,'warning');
 const p=f.npshFlange({rho:1000,p:106259.85,pv:20000,v:2,elevation:0,confirmed:true});close(p.values.npsha,9);
 bad(()=>f.npshTank({rho:1000,p:20000,pv:20000,elevation:2,lossHead:0,confirmed:true}));
 bad(()=>f.npshTank({rho:1000,p:118066.5,pv:20000,elevation:-10,lossHead:0,confirmed:true}));
 bad(()=>f.npshFlange({rho:1000,p:1,pv:20000,v:2,elevation:0,confirmed:true}));
});
test('every accepted flow method SI adapter and invalid results, no gauge pressure in NPSH',()=>{
 const q=u(.2827433388230814,'m3h'),d=u(100,'mm'),rho=u(1000,'kgm3'),mu=u(10,'mPas'),length=u(10,'m'),roughness=u(0,'mm'),confirmed=true;
 const pipe={q,d,rho,mu,length,roughness,k:0,kSource:'n.v.t.',confirmed};
 const pump={q:u(36,'m3h'),rho,efficiency:80,confirmed};
 const cases=[
 ['F01',pipe,'re',100],
 ['F02',{re:3e4,rr:.009,confirmed},'f',.038630738574792],
 ['F03',pipe,'loss',3.2],
 ['F04-series',{q,rho,mu,segments:[{d,length,roughness,k:0,kSource:'n.v.t.',elevation:0}],confirmed},'pressureDifference',3.2],
 ['F04-velocity',{q,targetVelocity:.01,confirmed},'d',.1],
 ['F04-loss',{q,rho,mu,length,roughness,targetLoss:u(.0032,'kPad'),minD:u(50,'mm'),maxD:u(200,'mm'),confirmed},'d',.1],
 ['F05-power',{...pump,head:10},'hydraulic',980.665],
 ['F05-head',{...pump,dp:u(9.80665,'kPad'),elevation:2,velocityIn:0,velocityOut:0,lossHead:3},'head',6],
 ['F06-tank',{rho,p:u(118.0665,'kPaa'),pv:u(20,'kPaa'),elevation:2,lossHead:3,confirmed},'npsha',9],
 ['F06-flange',{rho,p:u(106.25985,'kPaa'),pv:u(20,'kPaa'),v:2,elevation:0,confirmed},'npsha',9]
 ];
 assert.deepEqual(cases.map(c=>c[0]).sort(),FLOW_METHODS.filter(m=>m.status==='accepted').map(m=>m.id).sort());
 for(const [id,raw,key,expected] of cases){
  const r=executeFlow(id,raw);assert.ok(['valid','warning'].includes(r.status),id+JSON.stringify(r.diagnostics));close(r.valuesSI[key],expected,1e-8);
  assert.equal(r.methodVersion,'1.0.0');assert.ok(r.references.length);
 const saved=capture(r,raw,{digits:4,decimal:','},'0.8.0');
 const persisted=insert(initialData(),'calculations',{label:'Synthetic reference',notes:'',projectId:null,revisionParentId:null,snapshot:saved},{id:'20000000-0000-4000-8000-000000000001',now:1});
 assert.ok(validatePayload(persisted));assert.equal(JSON.stringify(persisted.calculations[0].snapshot.outputsSI),JSON.stringify(r.valuesSI));assert.equal(saved.methodId,id);assert.equal(executeFlow(id,{}).status,'invalid');
 }
 const badPressure=executeFlow('F06-tank',{rho,p:u(1,'barg'),pv:u(20,'kPaa'),elevation:2,lossHead:3,confirmed});assert.equal(badPressure.status,'invalid');assert.ok(!Object.hasOwn(badPressure,'valuesSI'));
});

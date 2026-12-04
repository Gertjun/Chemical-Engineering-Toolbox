import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {idealNozzle} from '../dev/phase-9/f08.mjs';
import {UnitError,combineDimensions,dimension,dimensionEqual,rootDimension,KINDS} from '../js/engineering/units/quantities.js';
const fixtures=JSON.parse(await readFile(new URL('../docs/phase-9/fixtures/f08.json',import.meta.url),'utf8'));
const base={p0:200000,pb:180000,t0:300,r:287,gamma:1.4,area:.001,confirmed:true,gasSource:'Synthetic constant R/gamma for analytic reference only'};
const run=input=>idealNozzle({...base,...input});
const near=(actual,expected)=>assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<=1e-10*Math.abs(expected),`${actual} != ${expected}`);
const bad=input=>assert.throws(()=>run(input),UnitError);

test('F08 pre-implementation high precision energy/continuity fixtures: 6/6',()=>{
  for(const [p0,t0,r,gamma,area,pb,criticalRatio,massFlow,mach,regime] of fixtures.rows){
    const result=run({p0,t0,r,gamma,area,pb});
    assert.equal(result.status,'warning');
    assert.equal(result.values.regime,regime);
    near(result.values.criticalRatio,criticalRatio);
    near(result.values.massFlow,massFlow);
    near(result.values.mach,mach);
    assert.deepEqual(Object.keys(result.values).sort(),['criticalRatio','mach','massFlow','regime']);
  }
});
test('F08 analytic sonic boundary, zero flow and choked plateau',()=>{
  // Analytic gamma=1.4: (5/6)^(7/2).
  const c=Math.sqrt((5/6)**7), p=base.p0*c;
  const below=run({pb:p*(1-1e-8)}).values;
  const at=run({pb:p}).values;
  const above=run({pb:p*(1+1e-8)}).values;
  near(at.criticalRatio,c);
  assert.equal(below.regime,'choked');
  assert.equal(at.regime,'critical');
  assert.equal(above.regime,'subsonic');
  assert.equal(at.mach,1);
  assert.equal(below.massFlow,at.massFlow);
  assert.equal(run({pb:1}).values.massFlow,at.massFlow);
  near(above.massFlow,at.massFlow);
  const zero=run({pb:base.p0}).values;
  assert.equal(zero.regime,'zero');
  assert.equal(zero.massFlow,0);
  assert.equal(zero.mach,0);
});
test('F08 independent energy/continuity grid, monotonicity and scaling',()=>{
  let count=0;
  for(const gamma of [1.1,1.2,1.4,1.67]){
    let last=Infinity;
    for(const ratio of [.1,.3,.45,.6,.7,.85,.95,.99]){
      const pb=base.p0*ratio;
      const critical=(2/(gamma+1))**(gamma/(gamma-1));
      const exit=Math.max(pb,base.p0*critical);
      const temperature=base.t0*(exit/base.p0)**((gamma-1)/gamma);
      const cp=gamma*base.r/(gamma-1);
      const velocity=Math.sqrt(2*cp*(base.t0-temperature));
      const rho=exit/(base.r*temperature);
      const v=run({gamma,pb}).values;
      near(v.massFlow,base.area*rho*velocity);
      near(v.mach,velocity/Math.sqrt(gamma*base.r*temperature));
      assert.ok(v.massFlow<=last*(1+1e-12));
      near(run({gamma,pb,area:2*base.area}).values.massFlow,2*v.massFlow);
      last=v.massFlow;count++;
    }
  }
  assert.equal(count,32);
});
test('F08 numerical scope and physical context fail closed',()=>{
  for(const input of [{p0:999},{p0:1e7+1},{pb:0},{pb:-1},{pb:200001},{pb:Number.MIN_VALUE},{t0:149},{t0:1501},{r:99},{r:10001},{gamma:1.099},{gamma:1.671},{area:0},{area:1e-13},{area:11},{confirmed:false},{confirmed:1},{gasSource:''},{gasSource:'   '},{gasSource:null},{p0:NaN},{pb:Infinity},{gamma:'1.4'}])bad(input);
  assert.throws(()=>idealNozzle(null),UnitError);
  // p0/t0/r/gamma/area exact minimum and maximum admitted, synthetic.
  for(const input of [{p0:1000,pb:1000,t0:150,r:100,gamma:1.1,area:1e-12},{p0:1e7,pb:1e7,t0:1500,r:10000,gamma:1.67,area:10}])assert.equal(run(input).values.massFlow,0);
});
test('F08 dimension check with central quantity definitions',()=>{
  // A*p / sqrt(T*R): R has dimension L² t^-2 Theta^-1.
  const numerator=combineDimensions(KINDS.area.dimension,KINDS.pressureAbsolute.dimension);
  const denominator=rootDimension(combineDimensions(KINDS.temperatureAbsolute.dimension,KINDS.specificHeat.dimension),2);
  assert.ok(dimensionEqual(combineDimensions(numerator,denominator,true),KINDS.massFlow.dimension));
  assert.ok(dimensionEqual(denominator,dimension([0,1,-1,0,0,0,0])));
});

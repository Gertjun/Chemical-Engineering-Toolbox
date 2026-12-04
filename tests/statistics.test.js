import {capture} from '../js/domain/snapshots.js';
import {insert,initialData,validatePayload} from '../js/domain/workspace.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as s from '../js/engineering/modules/statistics/calculations.js';
import {parseCSV,column,decodeCSV,LIMITS} from '../js/engineering/modules/statistics/csv.js';
import {executeStatistics,STATISTICS_METHODS} from '../js/engineering/modules/statistics/methods.js';
import {UnitError} from '../js/engineering/units/quantities.js';
const close=(a,e,rtol=1e-12,scale=Math.abs(e))=>assert.ok(Math.abs(a-e)<=rtol*scale,a+' != '+e);
const bad=fn=>assert.throws(fn,UnitError);
const confirmed=true;
const base={delimiter:';',decimal:',',header:false,xColumn:0,xUnit:'1',yColumn:1,yUnit:'1',confirmed};
test('S01 NIST StRD NumAcc1 exact and phase-0 fixture, sample/population and quantiles',()=>{
 // NIST StRD NumAcc1, generated values, https://itl.nist.gov/div898/strd/univ/data/NumAcc1.dat
 const n=s.describe({values:[10000001,10000003,10000002],basis:'sample'}).values;
 assert.equal(n.mean,10000002);assert.equal(n.sd,1);assert.equal(n.variance,1);
 const r=s.describe({values:[1,2,3],basis:'sample'}).values;
 assert.equal(r.mean,2);assert.equal(r.variance,1);assert.equal(r.median,2);assert.equal(r.q1,1.5);assert.equal(r.q3,2.5);
 close(s.describe({values:[1,2,3],basis:'population'}).values.variance,2/3);
 assert.equal(s.describe({values:[9,9,9],basis:'sample'}).status,'warning');
 assert.equal(s.describe({values:[7],basis:'population'}).values.sd,0);
 bad(()=>s.describe({values:[1],basis:'sample'}));bad(()=>s.describe({values:[1,NaN],basis:'sample'}));
 bad(()=>s.describe({values:[1e308,-1e308],basis:'sample'}));
});
test('S02 NIST StRD Norris certified parameters, uncertainties and residuals',()=>{
 // Public non-confidential NIST scientific benchmark (not a user/process fixture).
 // NIST/ITL StRD Norris.dat, observed y,x, reference: Norris J., NIST, calibration of ozone monitors.
 // https://www.itl.nist.gov/div898/strd/lls/data/LINKS/DATA/Norris.dat
 // https://www.itl.nist.gov/div898/strd/lls/data/LINKS/v-Norris.shtml
 // NIST data as-is; no warranty or endorsement. See docs/phase-7/STATISTICS.md.
 const pairs=[[.1,.2],[338.8,337.4],[118.1,118.2],[888,884.6],[9.2,10.1],[228.1,226.5],[668.5,666.3],[998.5,996.3],[449.1,448.6],[778.9,777],[559.2,558.2],[.3,.4],[.1,.6],[778.1,775.5],[668.8,666.9],[339.3,338],[448.9,447.5],[10.8,11.6],[557.7,556],[228.3,228.1],[998,995.8],[888.8,887.6],[119.6,120.2],[.3,.3],[.6,.3],[557.6,556.8],[339.3,339.1],[888,887.2],[998.5,999],[778.9,779],[10.2,11.1],[117.6,118.3],[228.9,229.2],[668.4,669.1],[449.2,448.9],[.2,.5]];
 const r=s.regression({x:pairs.map(p=>p[1]),y:pairs.map(p=>p[0]),target:500}).values;
 assert.equal(r.n,36);
 for(const [key,expected] of Object.entries({intercept:-.262323073774029,slope:1.00211681802045,interceptSE:.232818234301152,slopeSE:.000429796848199937,residualSD:.884796396144373,r2:.999993745883712,sse:26.6173985294224}))close(r[key],expected);
 console.log('NIST StRD certified statistics: NumAcc1 2/2; Norris 7/7');
});
test('S02 independent rational regression, order and conditioning gates',()=>{
 // x=[0,1,2], y=[1,4,5]: slope 2, intercept 4/3, SSE 2/3, R² 12/13.
 const r=s.regression({x:[0,1,2],y:[1,4,5],target:1.5}).values;
 close(r.slope,2);close(r.intercept,4/3);close(r.sse,2/3);close(r.r2,12/13);close(r.prediction,13/3);
 const exact=s.regression({x:[0,1,2],y:[1,3,5],target:1.5}).values;close(exact.prediction,4);assert.ok(exact.residualSD<=5e-12);
 const cy=s.regression({x:[0,1,2],y:[7,7,7],target:1}).values;assert.equal(cy.r2,null);assert.equal(cy.slope,0);assert.equal(cy.prediction,7);
 bad(()=>s.regression({x:[1,1,1],y:[1,2,3],target:1}));
 bad(()=>s.regression({x:[0,1,2],y:[1,2,3],target:3}));
 bad(()=>s.regression({x:[1e10,1e10+1,1e10+2],y:[1,2,3],target:1e10}));
 close(s.interpolate({x:[0,2,4],y:[1,5,4],target:1}).values.prediction,3);
 assert.equal(s.interpolate({x:[0,2,4],y:[1,5,4],target:4}).values.prediction,4);
 bad(()=>s.interpolate({x:[0,0,4],y:[1,5,4],target:1}));
 bad(()=>s.interpolate({x:[4,2,0],y:[1,5,4],target:1}));
 bad(()=>s.interpolate({x:[0,2],y:[1,5],target:-1}));
});
test('S04 GUM analytic independent/correlated, signed sensitivity, PSD and full covariance',()=>{
 const x={u:[3,4],sensitivity:[1,1],mode:'independent',coverage:2,source:'synthetic',confirmed};
 const r=s.uncertainty(x).values;close(r.uc,5);close(r.expanded,10);close(r.variance,25);
 const c=s.uncertainty({...x,mode:'correlated',correlation:[[1,.5],[.5,1]]}).values;close(c.uc,Math.sqrt(37));assert.deepEqual(c.covariance,[[9,6],[6,16]]);
 close(s.uncertainty({...x,mode:'correlated',correlation:[[1,-.5],[-.5,1]]}).values.uc,Math.sqrt(13));
 close(s.uncertainty({...x,mode:'correlated',correlation:[[1,1],[1,1]],sensitivity:[1,-1]}).values.uc,1);
 assert.equal(s.uncertainty({...x,u:[3,3],mode:'correlated',correlation:[[1,1],[1,1]],sensitivity:[1,-1]}).values.uc,0);
 // JCGM 100:2008 p.22, ten fully correlated 0.1 standard uncertainties, c_i=1, output 1.
 close(s.uncertainty({...x,u:Array(10).fill(.1),sensitivity:Array(10).fill(1),mode:'correlated',correlation:Array.from({length:10},()=>Array(10).fill(1))}).values.uc,1);
 bad(()=>s.uncertainty({...x,mode:'correlated'}));
 bad(()=>s.uncertainty({...x,mode:'correlated',correlation:[[1,.5],[.4,1]]}));
 bad(()=>s.uncertainty({...x,u:[1,1,1],sensitivity:[1,1,1],mode:'correlated',correlation:[[1,.9,.9],[.9,1,-.9],[.9,-.9,1]]}));
 bad(()=>s.uncertainty({...x,coverage:0}));bad(()=>s.uncertainty({...x,u:[-1,4]}));bad(()=>s.uncertainty({...x,correlation:[[1,0],[0,1]]}));
});
test('S06 I-MR fixed baseline, signals on both charts, cross-boundary MR',()=>{
 const x={values:[0,1,0,-1,0],mode:'imr',baseline:5,confirmed};
 const r=s.controlChart(x).values;close(r.center,0);close(r.rbar,1);close(r.sigma,.8865248226950355);close(r.main.upper,2.6595744680851063);close(r.range.upper,3.267);
 assert.equal(r.signals,0);assert.equal(r.range.points[0].index,2);
 const mon=s.controlChart({...x,values:[...x.values,10]}).values;
 assert.equal(mon.main.upper,r.main.upper);assert.equal(mon.range.upper,r.range.upper);assert.equal(mon.signals,2);
 assert.equal(mon.range.points.at(-1).value,10);assert.equal(mon.range.points.at(-1).baseline,false);
 bad(()=>s.controlChart({...x,values:[1,1,1,1,1]}));bad(()=>s.controlChart({...x,baseline:6}));
});
test('S06 Xbar-R independent rounded NIST factors, full rational subgroups',()=>{
 const values=[1,2,3,4,5,2,3,4,5,6,3,4,5,6,7];
 const r=s.controlChart({values,mode:'xbar',subgroupSize:5,baseline:3,confirmed}).values;
 close(r.center,4);close(r.rbar,4);close(r.main.lower,1.692);close(r.main.upper,6.308);close(r.range.upper,8.46);
 close(r.sigma,1.7196904557179707);assert.equal(r.signals,0);
 bad(()=>s.controlChart({values:values.slice(1),mode:'xbar',subgroupSize:5,baseline:2,confirmed}));
 bad(()=>s.controlChart({values,mode:'xbar',subgroupSize:11,baseline:2,confirmed}));
});
test('S05 stability gates, within estimator and signed index',()=>{
 const values=Array.from({length:104},(_,i)=>[-1,0,1,0][i%4]);
 const x={values,mode:'imr',baseline:104,lsl:-3,usl:3,confirmed,stable:true,evidence:'Synthetic gate fixture, no process claim'};
 const r=s.capability(x).values;close(r.cp,1.128);close(r.cpk,1.128);
 close(s.capability({...x,lsl:1,usl:3}).values.cpk,-.376);
 bad(()=>s.capability({...x,stable:false}));bad(()=>s.capability({...x,evidence:''}));
 bad(()=>s.capability({...x,baseline:100}));bad(()=>s.capability({...x,values:[...values,10]}));bad(()=>s.capability({...x,usl:-3}));
 bad(()=>s.capability({...x,values:Array(104).fill(1)}));
});
test('S07 CSV strict quotes, UTF8, BOM, explicit locale and missing policy',()=>{
 const d=parseCSV('\ufeff"name;label";"value"\r\n"a""b\nline";"1,5"\r\nz;2',{delimiter:';',header:true});
 assert.deepEqual(d.names,['name;label','value']);assert.equal(d.rows[0][0],'a"b\nline');
 assert.deepEqual(column(d,1,'kg',','),[1.5,2]);
 assert.deepEqual(column(parseCSV('0\n100'),0,'C',','),[273.15,373.15]);
 for(const x of ['1;2\n3','"unfinished','"1"junk','1"2','a\0b'])bad(()=>parseCSV(x));
 for(const x of ['1\n\n3','1.000,25','1,000.25','NaN','Infinity','1e-999','=1+1'])bad(()=>column(parseCSV(x),0,'1',','));
 bad(()=>column(parseCSV('1'),0,'barg',','));bad(()=>decodeCSV(new Uint8Array([0xff])));
 assert.equal(decodeCSV(new TextEncoder().encode('1,5')),'1,5');
});
test('S07 exact row/column/byte boundaries and bounded large synthetic dataset',()=>{
 const csv=Array.from({length:10000},(_,i)=>String(i)).join('\n'),d=parseCSV(csv);
 assert.equal(d.rows.length,LIMITS.rows);const r=s.describe({values:column(d,0,'1',','),basis:'population'}).values;
 close(r.mean,4999.5);close(r.variance,8333333.25);
 bad(()=>parseCSV(csv+'\n10000'));bad(()=>parseCSV(Array(33).fill('1').join(';')));bad(()=>parseCSV('1'.repeat(4097)));bad(()=>parseCSV('x'.repeat(5000001)));
 assert.equal(parseCSV(Array(32).fill('1').join(';')).names.length,32);
});
test('all eight method adapters, explicit SI basis, metadata and invalid results absent',()=>{
 const values=Array.from({length:104},(_,i)=>[-1,0,1,0][i%4]).join('\n');
 const cases=[
 ['S07',{csv:'1000\n2000',xUnit:'g'},'n',2],
 ['S01',{csv:'1\n2\n3',basis:'sample'},'mean',2],
 ['S02-linear',{csv:'0;1\n1;3\n2;5',target:'1,5'},'prediction',4],
 ['S02-interpolate',{csv:'0;1000\n1;3000',yUnit:'g',target:'0,5'},'prediction',2],
 ['S04',{csv:'kg;3;1\nkg;4;1',outputUnit:'kg',correlationMode:'independent',coverage:'2',evidence:'fixture'},'uc',5],
 ['S06-imr',{csv:'0\n1\n0\n-1\n0\n10',baseline:'5'},'signals',2],
 ['S06-xbar',{csv:'1\n2\n3\n4\n5\n2\n3\n4\n5\n6',baseline:'2',subgroupSize:'5'},'rbar',4],
 ['S05',{csv:values,baseline:'104',chartMode:'imr',lsl:'-3',usl:'3',stable:true,evidence:'synthetic gate fixture'},'cp',1.128]
 ];
 assert.deepEqual(cases.map(c=>c[0]).sort(),STATISTICS_METHODS.map(m=>m.id).sort());
 for(const [id,raw,key,expected] of cases){
  const r=executeStatistics(id,{...base,...raw});assert.ok(['valid','warning'].includes(r.status),id+JSON.stringify(r.diagnostics));close(r.valuesSI[key],expected);
  assert.equal(r.methodVersion,'1.0.0');assert.ok(r.references.length);
 const saved=capture(r,{...base,...raw},{digits:4,decimal:','},'0.8.0');
 const persisted=insert(initialData(),'calculations',{label:'Synthetic reference',notes:'',projectId:null,revisionParentId:null,snapshot:saved},{id:'20000000-0000-4000-8000-000000000001',now:1});
 assert.ok(validatePayload(persisted));assert.equal(JSON.stringify(persisted.calculations[0].snapshot.outputsSI),JSON.stringify(r.valuesSI));assert.equal(saved.methodId,id);const invalid=executeStatistics(id,{});assert.equal(invalid.status,'invalid');assert.ok(!Object.hasOwn(invalid,'valuesSI'));
 }
 const a=executeStatistics('S01',{...base,csv:'0\n100',xUnit:'C',basis:'population'});close(a.valuesSI.mean,323.15);close(a.valuesSI.sd,50);assert.equal(a.units.x,'K');
 assert.equal(executeStatistics('S04',{...base,csv:'C;1;1',outputUnit:'dK',correlationMode:'independent',coverage:'2',evidence:'fixture'}).status,'invalid');
 assert.equal(executeStatistics('S01',{...base,delimiter:',',csv:'1,2',basis:'sample'}).status,'invalid');
});

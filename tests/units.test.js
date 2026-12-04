import test from 'node:test';
import assert from 'node:assert/strict';
import {KINDS,quantity,addQuantities,combineDimensions,rootDimension,parseNumber,UnitError} from '../js/engineering/units/quantities.js';
import {UNITS,getUnit,convert,toSI,fromSI} from '../js/engineering/units/registry.js';
import {CONTEXT_PAIRS,convertContext,convertGas} from '../js/engineering/units/context.js';
const close=(actual,expected,rtol=1e-12,atol=0)=>assert.ok(Math.abs(actual-expected)<=atol+rtol*Math.abs(expected),actual+' != '+expected);
const rejects=fn=>assert.throws(fn,UnitError);
test('dimension vectors and semantically typed arithmetic',()=>{
 assert.deepEqual(combineDimensions(KINDS.mass.dimension,KINDS.volume.dimension,true),[1,-3,0,0,0,0,0]);
 assert.deepEqual(combineDimensions(KINDS.power.dimension,combineDimensions(KINDS.area.dimension,KINDS.temperatureDifference.dimension),true),KINDS.heatTransfer.dimension);
 assert.deepEqual(rootDimension(KINDS.area.dimension,2),KINDS.length.dimension);
 rejects(()=>rootDimension(KINDS.volume.dimension,2));
 rejects(()=>addQuantities(quantity('energy',1),quantity('torque',1)));
 rejects(()=>addQuantities(quantity('density',1),quantity('massConcentration',1)));
 rejects(()=>addQuantities(quantity('massFraction',0.2),quantity('moleFraction',0.2)));
 rejects(()=>addQuantities(quantity('temperatureAbsolute',300),quantity('temperatureAbsolute',20)));
 assert.deepEqual(addQuantities(quantity('temperatureAbsolute',300),quantity('temperatureAbsolute',290),true),quantity('temperatureDifference',10));
 assert.equal(addQuantities(quantity('temperatureDifference',10),quantity('temperatureAbsolute',300)).valueSI,310);
 rejects(()=>addQuantities(quantity('pressureGauge',10),quantity('pressureGauge',2),true));
});
test('locale parser explicit, missing and malformed rejected',()=>{
 for(const [s,d,v] of [['1,25',',',1.25],['1.25','.',1.25],['-2e3',',',-2000],['0',',',0],['1,234',',',1.234]])assert.equal(parseNumber(s,d),v);
 for(const s of ['', ' ', '1.234,56','1.2','Infinity','NaN','0x10','1e999','1e-999','1,2,3','2 kg'])rejects(()=>parseNumber(s,','));
});
test('independent exact/analytical unit examples',()=>{
 const refs=[[1,'t','kg',1000],[1,'L','m3',0.001],[1,'kgL','kgm3',1000],[1,'bara','Paa',100000],[1,'atma','Paa',101325],
 [1,'kWh','J',3600000],[3600,'kgh','kgs',1],[60,'Lmin','Ls',1],[1,'cP','Pas',0.001],[1,'cSt','m2s',0.000001],[1,'mgL','kgm3c',0.001],[1,'molL','molm3',1000],
 [20,'pctw','ppmw',200000],[1,'kmol','mol',1000],[1,'gmol','kgmol',0.001],[1,'m3kmol','Lmol',1],[1,'kJmol','Jmol',1000],
 [1,'lbm','kg',0.45359237],[1,'in','m',0.0254],[1,'ft','m',0.3048],[1,'galUS','L',3.785411784],[1,'galUK','L',4.54609],[1,'lbf','N',4.4482216152605]];
 for(const [x,a,b,y] of refs)close(convert(x,a,b),y);
});
test('NIST SP811 rounded published references, tolerance half last digit',()=>{
 for(const [a,b,y,atol] of [['psia','Paa',6894.757,0.0005],['BTUit','J',1055.056,0.0005],['BTUth','J',1054.350,0.0005],['BTUithft2F','Wm2K',5.678263,0.0000005],['lbft3','kgm3',16.01846,0.000005],['gpmUS','m3s',0.00006309020,0.000000000005]])close(convert(1,a,b),y,0,atol);
});
test('temperature absolute versus difference and physical limits',()=>{
 close(convert(0,'C','K'),273.15);close(convert(32,'F','C'),0,0,1e-12);close(convert(212,'F','C'),100);
 close(convert(18,'dF','dK'),10);assert.equal(convert(-273.15,'C','K'),0);assert.equal(convert(-459.67,'F','K'),0);
 rejects(()=>convert(-273.15001,'C','K'));rejects(()=>convert(-459.67001,'F','K'));rejects(()=>convert(1,'C','dK'));
});
test('pressure requires explicit reference, gauge can be negative, differences independent',()=>{
 close(convert(0,'barg','Paa',{referencePressurePa:98000}),98000);
 close(convert(1,'bara','barg',{referencePressurePa:98000}),0.02);
 close(convert(-0.5,'barg','bara',{referencePressurePa:100000}),0.5);
 assert.equal(convert(-1,'barg','bara',{referencePressurePa:100000}),0);
 rejects(()=>convert(-1.00001,'barg','bara',{referencePressurePa:100000}));rejects(()=>convert(0,'barg','bara'));rejects(()=>convert(0,'barg','kPag'));rejects(()=>convert(1,'bard','bara'));
 close(convert(-1,'bard','kPad'),-100);
});
test('all unit ids unique, factors positive, same-unit inverses and cross-kind blocked',()=>{
 assert.equal(new Set(UNITS.map(u=>u.id)).size,UNITS.length);
 for(const u of UNITS){assert.ok(u.scaleToSI>0&&Number.isFinite(u.scaleToSI));assert.ok(Object.isFrozen(u));assert.equal(u.dimension,KINDS[u.kind].dimension);
  const x=KINDS[u.kind].domain==='fraction'?0.000001:1.234;const c={referencePressurePa:101325};close(fromSI(toSI(x,u.id,c),u.id,c),x,1e-12,1e-12);
 }
 rejects(()=>convert(1,'mgL','ppmw'));rejects(()=>convert(1,'ppmx','ppmv'));rejects(()=>convert(1,'kgm3','kgm3c'));rejects(()=>convert(1,'J','Nm'));
 rejects(()=>convert(NaN,'kg','g'));rejects(()=>convert(Number.MAX_VALUE,'t','kg'));rejects(()=>convert(Number.MIN_VALUE,'mg','kg'));rejects(()=>getUnit('toString'));
});
test('independent context cases and inverse',()=>{
 const rows=[[1000,'kg','m3',800,1.25],[3600,'kgh','m3h',900,4],[1,'cP','cSt',1000,1],[18,'g','mol',0.018,1],[18,'kgh','kmolh',0.018,1],[18,'gL','molL',0.018,1],[20,'mgL','ppmw',800,25],[10,'pctw','pctx',2,20]];
 for(const [x,a,b,p,y] of rows){close(convertContext(x,a,b,p),y);close(convertContext(y,b,a,p),x);}
 assert.equal(CONTEXT_PAIRS.length,8);rejects(()=>convertContext(1,'kg','m3',0));rejects(()=>convertContext(1,'kg','m3',undefined));rejects(()=>convertContext(1100,'gL','pctw',1000));rejects(()=>convertContext(90,'pctw','pctx',2));
});
test('gas reference conditions, real Z ratio, mass invariance and invalid states',()=>{
 const a={pressurePa:200000,temperatureK:300,compressibility:1,moistureBasis:'dry'},b={pressurePa:100000,temperatureK:600,compressibility:0.9,moistureBasis:'dry'};
 close(convertGas(10,'m3','m3',a,b,true),36);
 close(convertGas(36,'m3','m3',b,a,true),10);
 close(convertGas(10,'m3h','m3h',a,b,true),36);
 const standard={pressurePa:101325,temperatureK:273.15,compressibility:1,moistureBasis:'dry'};
 const work={pressurePa:202650,temperatureK:546.3,compressibility:1,moistureBasis:'dry'};
 close(convertGas(1,'m3','L',standard,work,true),1000);
 for(const bad of [{...a,pressurePa:0},{...a,temperatureK:0},{...a,compressibility:0},{...a,compressibility:undefined},{...a,moistureBasis:'wet'}])rejects(()=>convertGas(1,'m3','m3',bad,b,true));
 rejects(()=>convertGas(1,'m3','m3h',a,b,true));rejects(()=>convertGas(1,'m3','m3',a,b,false));rejects(()=>convertGas(1,'m3','m3',null,b,true));
});

test('extreme magnitudes fail closed; sparse dimension vectors refused',()=>{
 rejects(()=>parseNumber('1e-310',','));rejects(()=>convert(1e-307,'mg','kg'));rejects(()=>convert(1e308,'MJ','J'));rejects(()=>combineDimensions(Array(7),KINDS.mass.dimension));
 close(convert(1e-200,'kg','g'),1e-197);
 close(convert(1e200,'g','kg'),1e197);
});


// Independent static expected values for input 1 in every registered unit.
// SI prefixes and definitions: BIPM SI Brochure 9th ed. v4.01; customary
// definitions and rounded checks: NIST SP811 B.8/B.9. Derived customary
// values independently calculated using decimal arithmetic and fixed definitions.
// This table deliberately does not import any production factors or metadata.
const expectedSI={
 kg:1,g:0.001,mg:0.000001,t:1000,lbm:0.45359237,
 m3:1,L:0.001,mL:0.000001,ft3:0.028316846592,galUS:0.003785411784,galUK:0.00454609,
 kgm3:1,kgL:1000,gcm3:1000,lbft3:16.01846337396014,
 m:1,cm:0.01,mm:0.001,ft:0.3048,in:0.0254,m2:1,cm2:0.0001,ft2:0.09290304,
 s:1,min:60,h:3600,d:86400,N:1,lbf:4.4482216152605,Nm:1,
 Paa:1,kPaa:1000,bara:100000,mbara:100,psia:6894.757293168361,atma:101325,
 Pag:1,kPag:1000,barg:100000,mbarg:100,psig:6894.757293168361,
 Pad:1,kPad:1000,bard:100000,mbard:100,psid:6894.757293168361,
 K:1,C:274.15,F:255.92777777777778,R:0.5555555555555556,
 dK:1,dC:1,dF:0.5555555555555556,
 J:1,kJ:1000,MJ:1000000,kWh:3600000,BTUit:1055.05585262,BTUth:1054.350264488889,
 W:1,kW:1000,MW:1000000,BTUith:0.2930710701722222,
 kgs:1,kgh:0.0002777777777777778,th:0.2777777777777778,lbh:0.00012599788055555556,
 m3s:1,m3h:0.0002777777777777778,Lmin:0.000016666666666666667,Ls:0.001,
 gpmUS:0.0000630901964,gpmUK:0.00007576816666666667,
 Pas:1,mPas:0.001,cP:0.001,P:0.1,m2s:1,mm2s:0.000001,cSt:0.000001,
 kgm3c:1,gL:1,mgL:0.001,ugL:0.000001,molm3:1,molL:1000,mmolL:1,
 w:1,pctw:0.01,ppmw:0.000001,x:1,pctx:0.01,ppmx:0.000001,v:1,pctv:0.01,ppmv:0.000001,
 mol:1,kmol:1000,mmol:0.001,lbmol:453.59237,kgmol:1,gmol:0.001,kgkmol:0.001,
 m3mol:1,Lmol:0.001,m3kmol:0.001,mols:1,kmolh:0.2777777777777778,
 Jmol:1,kJmol:1000,kJkmol:1,Jkg:1,kJkg:1000,JkgK:1,kJkgK:1000,
 Wm2K:1,kWm2K:1000,BTUithft2F:5.678263341113485
};
test('every unit has an independent static reference value, no missing or orphan entries',()=>{
 assert.deepEqual(UNITS.map(u=>u.id).sort(),Object.keys(expectedSI).sort());
 for(const [id,expected] of Object.entries(expectedSI)){
  close(toSI(1,id,{referencePressurePa:101325}),expected);
  close(fromSI(expected,id,{referencePressurePa:101325}),1,1e-12,1e-12);
 }
 console.log('Independent static unit references: '+Object.keys(expectedSI).length+'/'+UNITS.length);
});
test('composition endpoints must describe the same physical mixture',()=>{
 rejects(()=>convertContext(100,'pctw','pctx',0.5));
 rejects(()=>convertContext(50,'pctw','pctx',2));
 rejects(()=>convertContext(100,'pctx','pctw',2));
 close(convertContext(100,'pctw','pctx',1),100);
 close(convertContext(0,'pctw','pctx',2),0);
});

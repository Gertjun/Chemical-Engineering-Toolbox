// SI dimensions in order M,L,t,I,Theta,N,J. No implicit semantic coercions.
export const VERSION='1.0.0';
const kind=(label,dim,domain='nonnegative')=>Object.freeze({label,dimension:Object.freeze([...dim, ...Array(7-dim.length).fill(0)]),domain});
export const KINDS=Object.freeze({
 mass:kind('Massa',[1]), volume:kind('Volume',[0,3]), density:kind('Dichtheid',[1,-3],'positive'),
 length:kind('Lengte',[0,1]), area:kind('Oppervlakte',[0,2]), time:kind('Tijd',[0,0,1]),
 force:kind('Kracht',[1,1,-2],'signed'), torque:kind('Koppel',[1,2,-2],'signed'),
 pressureAbsolute:kind('Absolute druk',[1,-1,-2]), pressureGauge:kind('Relatieve druk',[1,-1,-2],'signed'),
 pressureDifference:kind('Drukverschil',[1,-1,-2],'signed'),
 temperatureAbsolute:kind('Absolute temperatuur',[0,0,0,0,1]), temperatureDifference:kind('Temperatuurverschil',[0,0,0,0,1],'signed'),
 energy:kind('Energie',[1,2,-2],'signed'), power:kind('Vermogen',[1,2,-3],'signed'),
 massFlow:kind('Massastroom',[1,0,-1],'signed'), volumeFlow:kind('Volumestroom',[0,3,-1],'signed'),
 dynamicViscosity:kind('Dynamische viscositeit',[1,-1,-1],'positive'), kinematicViscosity:kind('Kinematische viscositeit',[0,2,-1],'positive'),
 massConcentration:kind('Massaconcentratie',[1,-3]), amountConcentration:kind('Molconcentratie',[0,-3,0,0,0,1]),
 massFraction:kind('Massafractie',[],'fraction'), moleFraction:kind('Molfractie',[],'fraction'), volumeFraction:kind('Volumefractie',[],'fraction'),
 efficiency:kind('Rendement',[],'fraction'), reynolds:kind('Reynoldsgetal',[]), angle:kind('Hoek',[],'signed'),
 amount:kind('Stofhoeveelheid',[0,0,0,0,0,1]), molarMass:kind('Molmassa',[1,0,0,0,0,-1],'positive'),
 molarVolume:kind('Molair volume',[0,3,0,0,0,-1],'positive'), molarFlow:kind('Molstroom',[0,0,-1,0,0,1],'signed'),
 molarEnergy:kind('Molaire energie',[1,2,-2,0,0,-1],'signed'),
 specificEnergy:kind('Specifieke energie',[0,2,-2],'signed'),
 specificHeat:kind('Soortelijke warmte',[0,2,-2,0,-1],'positive'),
 heatTransfer:kind('Warmteoverdrachtscoëfficiënt',[1,0,-3,0,-1]),
});
export class UnitError extends Error {constructor(code,message){super(message);this.name='UnitError';this.code=code;}}
export function fail(code,message){throw new UnitError(code,message);}
export function finite(value){if(typeof value!=='number'||!Number.isFinite(value))fail('nonfinite','Vul een eindig getal in.');if(value!==0&&Math.abs(value)<2.2250738585072014e-308)fail('underflow','Getal buiten betrouwbaar numeriek bereik.');return value;}
export function checked(value,nonzero=false){finite(value);if(nonzero&&value===0)fail('underflow','Getal buiten numeriek bereik.');return value===0?0:value;}
export function validateValue(kindId,value){const k=Object.hasOwn(KINDS,kindId)?KINDS[kindId]:null;if(!k)fail('kind','Onbekend grootheidstype.');finite(value);
 if((k.domain==='positive'&&value<=0)||(k.domain==='nonnegative'&&value<0)||(k.domain==='fraction'&&(value<0||value>1)))fail('domain','Waarde buiten het geldigheidsgebied van '+k.label+'.');return value;}
export function dimension(v){if(!Array.isArray(v)||v.length!==7||!Array.from(v).every(Number.isSafeInteger))fail('dimension','Ongeldige dimensievector.');return Object.freeze([...v]);}
export function dimensionEqual(a,b){a=dimension(a);b=dimension(b);return a.every((v,i)=>v===b[i]);}
export function combineDimensions(a,b,divide=false){a=dimension(a);b=dimension(b);return dimension(a.map((x,i)=>x+(divide?-b[i]:b[i])));}
export function rootDimension(a,n){a=dimension(a);if(!Number.isSafeInteger(n)||n<1||a.some(x=>x%n))fail('dimension','Wortel geeft geen gehele dimensie-exponenten.');return dimension(a.map(x=>x/n));}
export function quantity(kindId,valueSI){validateValue(kindId,valueSI);return Object.freeze({kind:kindId,valueSI,dimension:KINDS[kindId].dimension});}
function qcheck(q){if(!q||!Object.hasOwn(KINDS,q.kind)||!dimensionEqual(q.dimension,KINDS[q.kind].dimension))fail('dimension','Ongeldige grootheid.');return quantity(q.kind,q.valueSI);}
const affine={temperatureAbsolute:'temperatureDifference',pressureAbsolute:'pressureDifference'};
export function addQuantities(a,b,subtract=false){a=qcheck(a);b=qcheck(b);let resultKind=a.kind;
 if(a.kind===b.kind){if(Object.hasOwn(affine,a.kind)){if(!subtract)fail('semantic','Absolute grootheden niet optellen.');resultKind=affine[a.kind];}
 else if(a.kind==='pressureGauge')fail('semantic','Relatieve druk vereist expliciete referentie.');
 }else if(affine[a.kind]===b.kind)resultKind=a.kind;
 else if(!subtract&&affine[b.kind]===a.kind)resultKind=b.kind;
 else fail('semantic','Grootheidstypen niet compatibel.');
 return quantity(resultKind,checked(a.valueSI+(subtract?-b.valueSI:b.valueSI)));}
export function parseNumber(text,decimal=','){
 if(typeof text!=='string'||!['.',','].includes(decimal))fail('parse','Ongeldige getalnotatie.');
 const s=text.trim(),sep=decimal==='.'?'\\.':',';
 if(!new RegExp('^[+-]?(?:[0-9]+(?:'+sep+'[0-9]*)?|'+sep+'[0-9]+)(?:[eE][+-]?[0-9]+)?$').test(s))fail('parse','Gebruik de gekozen decimaalnotatie, zonder duizendtalscheiding.');
 const n=Number(s.replace(',','.'));finite(n);
 if(n===0&&/[1-9]/.test(s.split(/[eE]/)[0]))fail('underflow','Getal buiten numeriek bereik.');
 return n;
}

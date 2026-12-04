import {KINDS,VERSION,fail,finite,checked,validateValue} from './quantities.js';
export const SOURCES=Object.freeze({
 SI:'https://www.bipm.org/en/si-brochure-9',
 NIST:'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9',
 GAS:'https://www.nist.gov/pml/owm/metric-si/unit-conversion/pressure-and-gas-flow-unit-conversions',
 Z:'https://trc.nist.gov/database/Table/tblprp.htm',
 IUPAC:'https://goldbook.iupac.org/terms/view/M03713.html'
});
const lb=0.45359237,ft=0.3048,inch=0.0254,usgal=231*inch**3,ukgal=0.00454609,lbf=lb*9.80665,psi=lbf/inch**2;
const btuIT=4.1868*lb*1000*(5/9),btuTH=4.184*lb*1000*(5/9);
const rows=[];
function units(kind,entries){for(const [id,symbol,scale,offset=0,source='SI'] of entries){if(rows.some(r=>r.id===id))throw Error('Duplicate unit '+id);rows.push(Object.freeze({id,symbol,kind,dimension:KINDS[kind].dimension,scaleToSI:scale,offsetToSI:offset,sourceId:source,version:VERSION,contextRequirements:Object.freeze(kind==='pressureGauge'?['referencePressurePa']:[])}));}}
units('mass',[['kg','kg',1],['g','g',1e-3],['mg','mg',1e-6],['t','t',1000],['lbm','lb (massa)',lb,0,'NIST']]);
units('volume',[['m3','m³',1],['L','L',1e-3],['mL','mL',1e-6],['ft3','ft³',ft**3,0,'NIST'],['galUS','gal (US)',usgal,0,'NIST'],['galUK','gal (UK)',ukgal,0,'NIST']]);
units('density',[['kgm3','kg/m³',1],['kgL','kg/L',1000],['gcm3','g/cm³',1000],['lbft3','lb/ft³',lb/ft**3,0,'NIST']]);
units('length',[['m','m',1],['cm','cm',1e-2],['mm','mm',1e-3],['ft','ft',ft,0,'NIST'],['in','in',inch,0,'NIST']]);
units('area',[['m2','m²',1],['cm2','cm²',1e-4],['ft2','ft²',ft**2,0,'NIST']]);
units('time',[['s','s',1],['min','min',60],['h','h',3600],['d','d',86400]]);
units('force',[['N','N',1],['lbf','lbf',lbf,0,'NIST']]);
units('torque',[['Nm','N·m',1]]);
for(const [kind,suffix,label] of [['pressureAbsolute','a','abs'],['pressureGauge','g','rel'],['pressureDifference','d','verschil']]){
 units(kind,[['Pa'+suffix,'Pa ('+label+')',1],['kPa'+suffix,'kPa ('+label+')',1000],['bar'+suffix,'bar ('+label+')',1e5],['mbar'+suffix,'mbar ('+label+')',100],['psi'+suffix,'psi ('+label+')',psi,0,'NIST']]);}
units('pressureAbsolute',[['atma','atm (abs)',101325,0,'NIST']]);
units('temperatureAbsolute',[['K','K',1],['C','°C',1,273.15],['F','°F',5/9,273.15-32*5/9,'NIST'],['R','°R',5/9,0,'NIST']]);
units('temperatureDifference',[['dK','ΔK',1],['dC','Δ°C',1],['dF','Δ°F',5/9,0,'NIST']]);
units('energy',[['J','J',1],['kJ','kJ',1000],['MJ','MJ',1e6],['kWh','kWh',3.6e6],['BTUit','BTU (IT)',btuIT,0,'NIST'],['BTUth','BTU (th)',btuTH,0,'NIST']]);
units('power',[['W','W',1],['kW','kW',1000],['MW','MW',1e6],['BTUith','BTU (IT)/h',btuIT/3600,0,'NIST']]);
units('massFlow',[['kgs','kg/s',1],['kgh','kg/h',1/3600],['th','t/h',1000/3600],['lbh','lb/h',lb/3600,0,'NIST']]);
units('volumeFlow',[['m3s','m³/s',1],['m3h','m³/h',1/3600],['Lmin','L/min',1e-3/60],['Ls','L/s',1e-3],['gpmUS','gal (US)/min',usgal/60,0,'NIST'],['gpmUK','gal (UK)/min',ukgal/60,0,'NIST']]);
units('dynamicViscosity',[['Pas','Pa·s',1],['mPas','mPa·s',1e-3],['cP','cP',1e-3,0,'NIST'],['P','P',0.1,0,'NIST']]);
units('kinematicViscosity',[['m2s','m²/s',1],['mm2s','mm²/s',1e-6],['cSt','cSt',1e-6,0,'NIST']]);
units('massConcentration',[['kgm3c','kg/m³ (stof)',1],['gL','g/L',1],['mgL','mg/L',1e-3],['ugL','µg/L',1e-6]]);
units('amountConcentration',[['molm3','mol/m³',1],['molL','mol/L',1000],['mmolL','mmol/L',1]]);
for(const [kind,suffix,label] of [['massFraction','w','m/m'],['moleFraction','x','mol/mol'],['volumeFraction','v','v/v']])units(kind,[[suffix,label,1],['pct'+suffix,'% ('+label+')',0.01],['ppm'+suffix,'ppm ('+label+')',1e-6]]);
units('amount',[['mol','mol',1],['kmol','kmol',1000],['mmol','mmol',1e-3],['lbmol','lbmol',1000*lb,0,'NIST']]);
units('molarMass',[['kgmol','kg/mol',1],['gmol','g/mol',1e-3],['kgkmol','kg/kmol',1e-3]]);
units('molarVolume',[['m3mol','m³/mol',1],['Lmol','L/mol',1e-3],['m3kmol','m³/kmol',1e-3]]);
units('molarFlow',[['mols','mol/s',1],['kmolh','kmol/h',1000/3600]]);
units('molarEnergy',[['Jmol','J/mol',1],['kJmol','kJ/mol',1000],['kJkmol','kJ/kmol',1]]);
units('specificEnergy',[['Jkg','J/kg',1],['kJkg','kJ/kg',1000]]);
units('specificHeat',[['JkgK','J/(kg·K)',1],['kJkgK','kJ/(kg·K)',1000]]);
units('heatTransfer',[['Wm2K','W/(m²·K)',1],['kWm2K','kW/(m²·K)',1000],['BTUithft2F','BTU (IT)/(h·ft²·°F)',btuIT/(3600*ft**2*(5/9)),0,'NIST']]);
export const UNITS=Object.freeze(rows);
const map=new Map(rows.map(r=>[r.id,r]));
export function getUnit(id){const u=map.get(id);if(!u)fail('unit','Onbekende eenheid.');return u;}
export const unitsFor=kind=>UNITS.filter(u=>u.kind===kind);
function absoluteGauge(value,context){const p=context?.referencePressurePa;if(typeof p!=='number'||!Number.isFinite(p)||p<=0)fail('context','Positieve absolute referentiedruk vereist.');return validateValue('pressureAbsolute',checked(value+p));}
export function toSI(value,id,context){const u=getUnit(id);finite(value);let si=checked(value*u.scaleToSI+u.offsetToSI,u.offsetToSI===0&&value!==0);
 // Avoid cancellation at the exact absolute zero of the Fahrenheit scale.
 if(id==='F')si=checked((value+459.67)*(5/9));
 validateValue(u.kind,si);if(u.kind==='pressureGauge')absoluteGauge(si,context);
 return si;}
export function fromSI(si,id,context){const u=getUnit(id);validateValue(u.kind,si);if(u.kind==='pressureGauge')absoluteGauge(si,context);
 if(id==='F')return checked(si*9/5-459.67);
 return checked((si-u.offsetToSI)/u.scaleToSI,si!==u.offsetToSI);}
export function convert(value,from,to,context){
 const a=getUnit(from),b=getUnit(to);let si=toSI(value,from,context);
 if(a.kind!==b.kind){
  if(a.kind==='pressureGauge'&&b.kind==='pressureAbsolute')si=absoluteGauge(si,context);
  else if(a.kind==='pressureAbsolute'&&b.kind==='pressureGauge'){absoluteGauge(0,context);si=checked(si-context.referencePressurePa);}
  else fail('semantic','Geen directe omzetting tussen verschillende grootheidstypen.');
 }
 return fromSI(si,to,context);
}

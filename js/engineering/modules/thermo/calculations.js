import {finite,checked,fail} from '../../units/quantities.js';
import {fromSI,toSI} from '../../units/registry.js';
export const VERSION='1.0.0';
export const R=8.31446261815324; // exact SI k_B * N_A
const pos=(x,label='Waarde')=>{finite(x);if(x<=0)fail('domain',label+' moet positief zijn.');return x;};
const nonneg=x=>{finite(x);if(x<0)fail('domain','Negatieve waarde niet toegestaan.');return x;};
const frac=x=>{nonneg(x);if(x>1)fail('domain','Fractie moet maximaal 1 zijn.');return x;};
const mul=(a,b)=>checked(a*b,a!==0&&b!==0);
const div=(a,b)=>checked(a/pos(b),a!==0);
const confirm=x=>{if(x!==true)fail('context','Bevestig de vermelde modelaannames.');};
const text=x=>{if(typeof x!=='string'||!x.trim()||x.length>500)fail('source','Vul een herleidbare bron, stof of referentie in (max. 500 tekens).');return x.trim();};
const ok=(values,warnings=[])=>({status:warnings.length?'warning':'valid',values,warnings});
export function idealGas(x){
 confirm(x.confirmed);
 const keys=['pressure','volume','amount','temperature'];
 if(!keys.includes(x.solve))fail('basis','Kies de onbekende.');
 const y={};
 for(const k of keys)if(k!==x.solve)y[k]=pos(x[k],k);
 if(x.solve==='pressure')y.pressure=div(mul(y.amount,mul(R,y.temperature)),y.volume);
 if(x.solve==='volume')y.volume=div(mul(y.amount,mul(R,y.temperature)),y.pressure);
 if(x.solve==='amount')y.amount=div(mul(y.pressure,y.volume),mul(R,y.temperature));
 if(x.solve==='temperature')y.temperature=div(mul(y.pressure,y.volume),mul(R,y.amount));
 const pv=mul(y.pressure,y.volume),nrt=mul(y.amount,mul(R,y.temperature));
 if(Math.abs(pv-nrt)>1e-12*Math.max(pv,nrt))fail('residual','Gaswet sluit niet numeriek.');
 return ok({...y,molarVolume:div(y.volume,y.amount)},['Ideaal gas aangenomen; geen fasegrens- of reëlegascontrole.']);
}
function antoineContext(x){
 confirm(x.confirmed);const substance=text(x.substance),source=text(x.source);
 if(!['K','C'].includes(x.tempBasis)||!['Paa','kPaa','bara','mbara'].includes(x.pressureBasis)&&x.pressureBasis!=='mmHg')fail('basis','Ongeldige Antoine-eenheidsbasis.');
 if(!['log10','ln'].includes(x.logBasis))fail('basis','Kies logbasis.');
 finite(x.a);pos(x.b,'B');finite(x.c);
 pos(x.minT);pos(x.maxT);if(x.maxT<=x.minT)fail('range','Temperatuurbereik ongeldig.');
 const lo=fromSI(x.minT,x.tempBasis),hi=fromSI(x.maxT,x.tempBasis);
 if(checked(lo+x.c)<=0||checked(hi+x.c)<=0)fail('range','Antoine-noemer niet positief over opgegeven bereik.');
 // conventional mmHg (133.322387415 Pa), explicitly not torr.
 const scale=x.pressureBasis==='mmHg'?133.322387415:toSI(1,x.pressureBasis);
 return {substance,source,lo,hi,scale};
}
function atPressure(x,t,ctx){
 pos(t,'Absolute temperatuur');if(t<x.minT||t>x.maxT)fail('range','Temperatuur buiten opgegeven correlatiebereik.');
 const rawT=fromSI(t,x.tempBasis),e=checked(x.a-div(x.b,checked(rawT+x.c)));
 const rawP=checked(x.logBasis==='log10'?10**e:Math.exp(e),true);
 return mul(rawP,ctx.scale);
}
export function antoine(x){
 const ctx=antoineContext(x);
 let temperature,pressure;
 if(x.solve==='pressure'){temperature=x.temperature;pressure=atPressure(x,temperature,ctx);}
 else if(x.solve==='temperature'){
  pressure=pos(x.pressure,'Absolute dampdruk');
  const pLo=atPressure(x,x.minT,ctx),pHi=atPressure(x,x.maxT,ctx);
  if(pHi<=pLo)fail('range','Correlatiebereik niet numeriek onderscheidbaar.');
  if(pressure<pLo||pressure>pHi)fail('range','Dampdruk buiten opgegeven correlatiebereik.');
  if(pressure===pLo)temperature=x.minT;else if(pressure===pHi)temperature=x.maxT;
  else{
   const log=x.logBasis==='log10'?Math.log10(div(pressure,ctx.scale)):Math.log(div(pressure,ctx.scale));
   const rawT=checked(div(x.b,checked(x.a-log))-x.c);
   temperature=toSI(rawT,x.tempBasis);
  }
  const recovered=atPressure(x,temperature,ctx);
  if(Math.abs(recovered-pressure)>1e-12*pressure)fail('residual','Inverse Antoine niet numeriek betrouwbaar.');
 }else fail('basis','Kies onbekende.');
 return ok({temperature,pressure,substance:ctx.substance,source:ctx.source},['Gebruikerscorrelatie voor een zuivere stof; geen onafhankelijke verificatie van stof, fase of broncoëfficiënten.']);
}
export function propertyState(x){
 confirm(x.confirmed);const substance=text(x.substance),source=text(x.source),reference=text(x.reference);
 if(!['liquid','gas','solid'].includes(x.phase))fail('basis','Kies één fase.');
 pos(x.temperature,'Absolute temperatuur');pos(x.pressure,'Absolute druk');
 pos(x.density,'Dichtheid');pos(x.viscosity,'Dynamische viscositeit');pos(x.cp,'cp');finite(x.enthalpy);
 if(x.phase==='solid')fail('scope','Deze combinatie met dynamische viscositeit is alleen voor vloeistof of gas.');
 return ok({substance,source,reference,phase:x.phase==='liquid'?'Vloeistof':'Gas',temperature:x.temperature,pressure:x.pressure,density:x.density,viscosity:x.viscosity,cp:x.cp,enthalpy:x.enthalpy,kinematicViscosity:div(x.viscosity,x.density)},['Alle stofwaarden zijn gebruikersinvoer voor dezelfde toestand; geen voorspelling of opslag. Enthalpie alleen vergelijkbaar bij gelijke referentietoestand.']);
}
export function humidAir(x){
 confirm(x.confirmed);const source=text(x.source);
 pos(x.temperature,'Absolute temperatuur');pos(x.pressure,'Absolute druk');pos(x.saturation,'Verzadigingsdruk');
 // Restricted low-pressure liquid-water equilibrium; saturation pressure supplied at exact dry-bulb temperature.
 if(x.temperature<273.15||x.temperature>323.15||x.pressure<80000||x.pressure>120000)fail('range','Basismodel: 0–50 °C, 80–120 kPa absolute druk.');
 if(x.saturation>=x.pressure)fail('phase','Verzadigingsdruk moet onder totale druk liggen.');
 const rh=frac(x.rh),pv=mul(rh,x.saturation),pd=checked(x.pressure-pv);
 const humidity=mul(.621945,div(pv,pd));
 const specificVolume=div(mul(287.042,x.temperature),pd);
 return ok({rh,pv,pd,humidity,specificVolume,density:div(1+humidity,specificVolume),source},['Ideaal mengsel droge standaardlucht/waterdamp; verzadigingsdruk bij deze temperatuur door gebruiker ingevoerd; enhancement factor verwaarloosd. Geen ijs-, condensatie- of dauwpuntmodel.']);
}

// Isolated candidate: not a runtime import, not an accepted method.
// NASA Glenn isentropic relations, equations 2–8, and Mass Flow Choking eq 10.
// Source/fixture gate: docs/phase-9/F08-SPEC.md. All quantities SI.
import {finite,checked,fail} from '../../js/engineering/units/quantities.js';

export const VERSION='0.1.0-candidate';
export const SOURCE_VERSION='NASA-Glenn-2021+access-2026-12-04';
const bounded=(value,lo,hi,label)=>{
  finite(value);
  if(value<lo||value>hi)fail('range',label+' buiten het geldigheidsgebied.');
  return value;
};
export function idealNozzle(input){
  if(!input||typeof input!=='object')fail('context','Invoer ontbreekt.');
  const {p0,pb,t0,r,gamma,area,confirmed,gasSource}=input;
  if(confirmed!==true)fail('context','Bevestig de vermelde isentrope modelaannames.');
  if(typeof gasSource!=='string'||!gasSource.trim())fail('context','Vermeld de herkomst van R en gamma.');
  bounded(p0,1e3,1e7,'Absolute stagnatiedruk');
  bounded(t0,150,1500,'Absolute stagnatietemperatuur');
  bounded(r,100,10000,'Specifieke gasconstante');
  bounded(gamma,1.1,1.67,'Verhouding warmtecapaciteiten');
  bounded(area,1e-12,10,'Doorstroomoppervlak');
  finite(pb);
  if(pb<=0||pb>p0)fail('range','Absolute tegendruk moet positief en niet groter dan de stagnatiedruk zijn.');
  const ratio=checked(pb/p0,true);
  const delta=gamma-1;
  const criticalRatio=checked(Math.exp(-gamma/delta*Math.log1p(delta/2)),true);
  const band=8*Number.EPSILON*criticalRatio;
  let mach,regime;
  if(pb===p0){mach=0;regime='zero';}
  else if(Math.abs(ratio-criticalRatio)<=band){mach=1;regime='critical';}
  else if(ratio<criticalRatio){mach=1;regime='choked';}
  else{
    // Use the difference of the original binary64 pressures before division.
    const logRatio=Math.log1p((pb-p0)/p0);
    mach=checked(Math.sqrt(2/delta*Math.expm1(-delta/gamma*logRatio)),true);
    if(!(mach>0&&mach<1))fail('range','Subsonische toestand numeriek niet onderscheidbaar.');
    regime='subsonic';
  }
  const massFlow=mach===0?0:checked(area*p0/Math.sqrt(t0)*Math.sqrt(gamma/r)*mach*
    Math.exp(-(gamma+1)/(2*delta)*Math.log1p(delta*mach*mach/2)),true);
  return {status:'warning',values:{massFlow,mach,criticalRatio,regime},
    warnings:['Ideaal, calorisch perfect gas; geen werkelijke klep-, leiding- of veiligheidsdimensionering. Geen voorspelling van de toestand stroomafwaarts.']};
}

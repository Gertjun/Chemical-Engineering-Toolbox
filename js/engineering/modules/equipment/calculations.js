import {finite,checked,fail} from '../../units/quantities.js';
import {G} from '../flow/calculations.js';
export const VERSION='1.0.0';
const p=(x,label='Waarde')=>{finite(x);if(x<=0)fail('domain',label+' moet positief zijn.');return x;};
const n=(x,label='Waarde')=>{finite(x);if(x<0)fail('domain',label+' mag niet negatief zijn.');return x;};
const frac=x=>{n(x);if(x>1)fail('domain','Fractie maximaal 1.');return x;};
const mul=(a,b)=>checked(a*b,a!==0&&b!==0);
const div=(a,b)=>checked(a/p(b),a!==0);
const add=(a,b)=>checked(a+b);
const sq=x=>mul(x,x);
const cube=x=>mul(sq(x),x);
const confirm=x=>{if(x!==true)fail('context','Bevestig de vermelde modelaannames.');};
const source=x=>{if(typeof x!=='string'||!x.trim()||x.length>500)fail('source','Herleidbare bron en geldigheid vereist.');};
const ok=(values,warnings=[])=>({status:warnings.length?'warning':'valid',values,warnings});
function geometry(x){
 if(x.shape==='rectangle')return {height:p(x.height),capacity:mul(mul(p(x.length),p(x.width)),x.height)};
 const r=div(p(x.diameter),2);
 if(x.shape==='vertical')return {height:p(x.height),capacity:mul(mul(Math.PI,sq(r)),x.height)};
 if(x.shape==='horizontal')return {height:x.diameter,capacity:mul(mul(Math.PI,sq(r)),p(x.length))};
 if(x.shape==='sphere')return {height:x.diameter,capacity:mul(4*Math.PI/3,cube(r))};
 fail('geometry','Onbekende geometrie.');
}
// Dimensionless filled fraction, symmetry around half height; stable small-angle series.
function lowerFraction(shape,z){
 if(shape==='rectangle'||shape==='vertical')return z;
 if(shape==='sphere')return mul(sq(z),3-2*z);
 if(z===0)return 0;
 const theta=2*Math.asin(Math.sqrt(z)); // acos(1-2z)
 // theta - sin(theta)cos(theta); series through theta^11
 const s=sq(theta);
 return checked((theta<.1?theta*s*(2/3+s*(-2/15+s*(4/315+s*(-2/2835+s*4/155925)))):theta-Math.sin(theta)*Math.cos(theta))/Math.PI,true);
}
function fractions(shape,level,height){const z=div(Math.min(level,height-level),height);const small=lowerFraction(shape,z);return level<=height/2?{filled:small,free:1-small}:{filled:1-small,free:small};}
export function tank(x){
 confirm(x.confirmed);const g=geometry(x);
 let level,volume,fraction,freeVolume,iterations=0,residual=0;
 if(x.solve==='volume'){
  level=n(x.level,'Niveau');if(level>g.height)fail('range','Niveau boven geometrische hoogte.');
  const state=fractions(x.shape,level,g.height);fraction=state.filled;
  if(level>0&&level<g.height&&(fraction===0||fraction===1))fail('range','Vulfractie niet numeriek onderscheidbaar.');
  volume=mul(fraction,g.capacity);freeVolume=mul(state.free,g.capacity);
 }else if(x.solve==='level'){
  volume=n(x.volume,'Volume');if(volume>g.capacity)fail('range','Volume boven geometrische inhoud.');
  fraction=div(volume,g.capacity);
  if(volume>0&&volume<g.capacity&&(fraction===0||fraction===1))fail('range','Vulfractie niet numeriek onderscheidbaar.');
  let z=fraction;
  if(['horizontal','sphere'].includes(x.shape)&&fraction!==0&&fraction!==1&&fraction!==.5){
   const reflect=fraction>.5,target=reflect?div(g.capacity-volume,g.capacity):fraction;
   let lo=0,hi=.5,converged=false;
   for(let i=1;i<=100;i++){
    const mid=(lo+hi)/2,actual=lowerFraction(x.shape,mid);
    if(Math.abs(actual-target)<=1e-12*target&&hi-lo<=1e-12*mid){z=reflect?1-mid:mid;iterations=i;converged=true;break;}
    if(actual>target)hi=mid;else lo=mid;
   }
   if(!converged)fail('nonconverged','Niveau-inversie convergeert niet binnen 100 iteraties.');
  }
  level=mul(z,g.height);
  const state=fractions(x.shape,level,g.height);freeVolume=mul(state.free,g.capacity);
  residual=fraction<=.5?checked(mul(state.filled,g.capacity)-volume):checked((g.capacity-volume)-freeVolume);
  const scale=Math.min(volume,g.capacity-volume);
  if(Math.abs(residual)>1e-12*scale)fail('range','Niveau niet betrouwbaar representabel bij deze vulling.');
 }else fail('basis','Kies volume of niveau.');
 if(Math.abs(add(volume,freeVolume)-g.capacity)>1e-12*g.capacity)fail('residual','Geometrische inhoud sluit niet numeriek.');
 return ok({level,volume,capacity:g.capacity,fraction,freeVolume,iterations,residual},['Geometrische inhoud, geen veilige vulgrens of gekalibreerde tanktabel.']);
}
export function residence(x){
 confirm(x.confirmed);const volume=p(x.volume,'Werkvolume'),q=p(x.q,'Volumestroom');
 return ok({time:div(volume,q)});
}
export function batch(x){
 confirm(x.confirmed);const volume=p(x.volume,'Werkvolume'),rho=p(x.rho,'Productdichtheid'),cycle=p(x.cycle,'Volledige cyclustijd'),uptime=frac(x.uptime);
 const mass=mul(volume,rho),rate=mul(div(mass,cycle),uptime);
 return ok({mass,rate,cyclesPerDay:mul(div(86400,cycle),uptime)},['Gemiddelde theoretische capaciteit, geen discrete planning; cyclustijd omvat alle batchstappen.']);
}
export function mixing(x){
 confirm(x.confirmed);source(x.source);
 const rho=p(x.rho),mu=p(x.mu),d=p(x.diameter),speed=div(p(x.speedRpm),60),np=p(x.np);
 const re=div(mul(mul(rho,speed),sq(d)),mu),power=mul(mul(np,rho),mul(cube(speed),mul(cube(d),sq(d))));
 return ok({re,power,tipSpeed:mul(Math.PI,mul(d,speed))},['Np geldt alleen voor opgegeven roerdergeometrie, baffling en Reynoldsgebied; geen motor- of schaalvergrotingsselectie.']);
}
function filterTerms(x){
 confirm(x.confirmed);source(x.source);
 const mu=p(x.mu),dp=p(x.dp),alpha=n(x.alpha),c=n(x.solids),rm=n(x.rm);
 const a=div(mul(mu,mul(alpha,c)),mul(2,dp)),b=div(mul(mu,rm),dp);
 if(a===0&&b===0)fail('domain','Totale filtratieweerstand mag niet nul zijn.');
 return {a,b};
}
export function filtration(x){
 const {a,b}=filterTerms(x),area=p(x.area),volume=n(x.volume),s=div(volume,area);
 const time=add(mul(a,sq(s)),mul(b,s));
 const resistance=add(x.rm,mul(mul(x.alpha,x.solids),s));
 const finalFlow=resistance===0?null:div(mul(area,x.dp),mul(x.mu,resistance));
 return ok({time,finalFlow,resistance},resistance===0?['Beginweerstand nul; instantaan debiet niet gedefinieerd.']:[]);
}
export function filterArea(x){
 const {a,b}=filterTerms(x),time=p(x.time),volume=p(x.volume);
 // positive root via rationalized quadratic; no cancellation when b dominates.
 const s=a===0?div(time,b):div(mul(2,time),add(b,Math.hypot(b,mul(2,Math.sqrt(mul(a,time))))));
 const area=div(volume,s),r=filtration({...x,area});
 if(Math.abs(r.values.time-time)>1e-12*time)fail('residual','Inverse filteroppervlak sluit niet numeriek.');
 return ok({area,time:r.values.time,residual:checked(r.values.time-time)});
}
export function settling(x){
 confirm(x.confirmed);const rho=p(x.rho),particle=p(x.particleDensity),mu=p(x.mu),d=p(x.diameter),height=n(x.height);
 const delta=checked(particle-rho);
 if(delta<=0)fail('domain','Alleen zwaardere deeltjes die bezinken.');
 const v=div(mul(mul(G,delta),sq(d)),mul(18,mu)),re=div(mul(mul(rho,v),d),mu);
 if(re>0.1)fail('range','Deeltjes-Re > 0,1: buiten conservatieve Stokes-scope.');
 return ok({velocity:v,re,time:div(height,v)},['Geïsoleerde bol in rustige Newtoniaanse vloeistof; geen hindered settling, wand-, turbulentie- of opstarteffecten.']);
}
export function sizeVolume(x){confirm(x.confirmed);return ok({volume:mul(p(x.q),p(x.time))},['Benodigd werkvolume, geen nominale of constructieve tankdimensionering.']);}
export function hydrostatic(x){
 confirm(x.confirmed);const dp=mul(mul(p(x.rho),G),n(x.height)),pressure=add(p(x.surfacePressure),dp);
 return ok({dp,pressure},['Statische vloeistof, constante dichtheid; geen drukvatberekening.']);
}
export function energyCost(x){
 confirm(x.confirmed);const energy=mul(n(x.power),n(x.time)),kwh=div(energy,3600000);
 return ok({energy,cost:mul(kwh,n(x.tariff)),kwh},['Constante werkelijk afgenomen energie en enkelvoudig opgegeven tarief; geen belastingen, piektarieven of COP-afleiding.']);
}
export function dimensionless(x){
 confirm(x.confirmed);const rho=p(x.rho),mu=p(x.mu),length=p(x.length),velocity=n(x.velocity),cp=p(x.cp),k=p(x.k),diff=p(x.diffusivity);
 const re=div(mul(mul(rho,velocity),length),mu),pr=div(mul(mu,cp),k),sc=div(mu,mul(rho,diff)),nu=div(mul(n(x.h),length),k),sh=div(mul(n(x.km),length),diff);
 return ok({re,pr,nu,peHeat:mul(re,pr),sc,sh,peMass:mul(re,sc)},['Definities, geen correlatie voor h of k_m. Gebruik dezelfde karakteristieke lengte en toepasselijke stofeigenschappen.']);
}

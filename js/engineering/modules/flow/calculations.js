// SI; steady, full circular pipes, single-phase incompressible Newtonian fluid.
import {finite,checked,fail} from '../../units/quantities.js';
export const VERSION='1.0.0';
export const G=9.80665;
const pos=(x,label)=>{finite(x);if(x<=0)fail('domain',label+' moet positief zijn.');return x;};
const nonneg=(x,label)=>{finite(x);if(x<0)fail('domain',label+' mag niet negatief zijn.');return x;};
const mul=(a,b)=>checked(a*b,a!==0&&b!==0);
const div=(a,b)=>checked(a/pos(b,'Noemer'),a!==0);
const add=(a,b)=>checked(a+b);
const square=x=>mul(x,x);
const ok=(values,warnings=[])=>({status:warnings.length?'warning':'valid',values,warnings});
const requireConfirm=v=>{if(v!==true)fail('context','Bevestig de vermelde modelaannames.');};
export function regime(re){nonneg(re,'Reynolds');return re===0?'Stilstand':re<2000?'Laminair':re<=4000?'Overgang (onbepaald)': 'Turbulent';}
export function velocity({q,d,rho,mu,confirmed}){
 requireConfirm(confirmed);nonneg(q,'Debiet');pos(d,'Diameter');pos(rho,'Dichtheid');pos(mu,'Viscositeit');
 const area=mul(Math.PI/4,square(d)),v=div(q,area),re=div(mul(mul(rho,v),d),mu);
 return ok({area,v,re,regime:regime(re),massFlow:mul(q,rho)},re>=2000&&re<=4000?['Overgangsgebied; wrijvingsfactor niet bepaald.']:[]);
}
export function colebrook(re,rr,maxIterations=100){
 finite(re);finite(rr);if(!Number.isInteger(maxIterations)||maxIterations<0||maxIterations>100)fail('range','Ongeldige iteratielimiet.');
 if(!(re>4000&&re<=1e8&&rr>=0&&rr<=0.05))fail('range','Colebrook: 4000 < Re ≤ 10⁸, 0 ≤ ε/D ≤ 0,05.');
 // x=1/sqrt(f), strictly increasing residual. Fixed verified bracket.
 const residual=x=>x+2*Math.log10(rr/3.7+2.51*x/re);
 let lo=1,hi=20;
 if(!(residual(lo)<0&&residual(hi)>0))fail('nonconverged','Colebrook-wortel niet ingesloten.');
 for(let i=1;i<=maxIterations;i++){
  const x=(lo+hi)/2,r=residual(x);
  if(Math.abs(r)<=1e-10&&(hi-lo)<=1e-10*Math.abs(x))return {f:1/(x*x),residual:r,iterations:i};
  if(r>0)hi=x;else lo=x;
 }
 fail('nonconverged','Colebrook convergeert niet binnen iteratielimiet.');
}
export function friction({re,rr}){
 nonneg(re,'Reynolds');nonneg(rr,'Relatieve ruwheid');if(rr>0.05)fail('range','Relatieve ruwheid > 0,05 buiten scope.');
 if(re===0)fail('singular','Bij stilstand is f niet gedefinieerd.');
 if(re<2000)return ok({f:div(64,re),regime:regime(re),residual:null,iterations:0});
 if(re<=4000)fail('transition','Overgangsgebied 2000 ≤ Re ≤ 4000: geen betrouwbare unieke wrijvingsfactor.');
 return ok({...colebrook(re,rr),regime:regime(re)});
}
export function pipeLoss({q,d,rho,mu,length,roughness,k,kSource,confirmed}){
 const state=velocity({q,d,rho,mu,confirmed}).values;
 nonneg(length,'Lengte');nonneg(roughness,'Ruwheid');nonneg(k,'K');
 if(k>0&&(typeof kSource!=='string'||!kSource.trim()))fail('context','Vermeld herkomst en geldigheid van K.');
 const rr=div(roughness,d);if(rr>0.05)fail('range','ε/D > 0,05 buiten scope.');
 if(q===0)return ok({...state,f:null,rr,straight:0,local:0,loss:0,headLoss:0,residual:null,iterations:0});
 const factor=friction({re:state.re,rr}).values;
 // Laminar expression avoids v² cancellation and reproduces Hagen-Poiseuille.
 const dynamic=mul(mul(rho/2,state.v),state.v);
 const straight=state.re<2000?div(mul(mul(32,mu),mul(length,state.v)),square(d)):mul(mul(factor.f,div(length,d)),dynamic);
 const local=mul(k,dynamic),loss=add(straight,local);
 return ok({...state,...factor,rr,straight,local,loss,headLoss:div(loss,mul(rho,G))},k>0?['K is gebruikersinvoer; controleer de referentiesnelheid en geldigheid bij dit Reynoldsgetal.']:[]);
}
export function trajectory({q,rho,mu,segments,confirmed}){
 requireConfirm(confirmed);if(!Array.isArray(segments)||segments.length<1||segments.length>20)fail('rows','Vul 1–20 leidingsegmenten in.');
 let loss=0,z=0;const warnings=new Set();
 const details=Array.from(segments,(s,i)=>{
  if(!s||typeof s!=='object')fail('rows','Segment ontbreekt.');
  finite(s.elevation);z=add(z,s.elevation);
  const r=pipeLoss({...s,q,rho,mu,confirmed});loss=add(loss,r.values.loss);r.warnings.forEach(w=>warnings.add(w));return {segment:i+1,...r.values};
 });
 const staticPressure=mul(mul(rho,G),z);
 const velocityPressure=mul(rho/2,checked(square(details.at(-1).v)-square(details[0].v)));
 const pressureDifference=add(add(loss,staticPressure),velocityPressure);
 return ok({loss,elevation:z,staticPressure,velocityPressure,pressureDifference,segments:details},[...warnings]);
}
export function diameter({q,targetVelocity,confirmed}){
 requireConfirm(confirmed);pos(q,'Debiet');pos(targetVelocity,'Doelsnelheid');
 const d=checked(Math.sqrt(div(div(q,targetVelocity),Math.PI/4)),true);
 return ok({d,area:mul(Math.PI/4,square(d)),v:targetVelocity});
}
// Inverse straight uniform pipe: explicit user bracket in ONE supported regime,
// no K (may be diameter dependent), no transition crossing or extrapolation.
export function diameterLoss({q,rho,mu,length,roughness,targetLoss,minD,maxD,confirmed}){
 requireConfirm(confirmed);pos(q,'Debiet');pos(length,'Lengte');pos(targetLoss,'Doeldrukverlies');pos(minD,'Minimumdiameter');pos(maxD,'Maximumdiameter');
 if(minD>=maxD)fail('range','Minimumdiameter moet kleiner zijn dan maximumdiameter.');
 const evalAt=d=>pipeLoss({q,rho,mu,length,roughness,d,k:0,confirmed}).values;
 let lo=minD,hi=maxD;const a=evalAt(lo),b=evalAt(hi);
 if(a.regime!==b.regime)fail('transition','Diameterinterval mag niet van stromingsregime wisselen.');
 if(a.loss<targetLoss||b.loss>targetLoss)fail('range','Doeldrukverlies niet ingesloten in opgegeven diameterinterval.');
 for(let i=1;i<=100;i++){
  const d=lo+(hi-lo)/2,r=evalAt(d),residual=checked(r.loss-targetLoss);
  if(Math.abs(residual)<=1e-10*targetLoss&&hi-lo<=1e-10*d)return ok({d,loss:r.loss,re:r.re,residual,iterations:i});
  if(residual>0)lo=d;else hi=d;
 }
 fail('nonconverged','Diameter convergeert niet binnen iteratielimiet.');
}
export function pump({q,rho,head,efficiency,confirmed}){
 requireConfirm(confirmed);nonneg(q,'Debiet');pos(rho,'Dichtheid');nonneg(head,'Opvoerhoogte');pos(efficiency,'Rendement');if(efficiency>1)fail('domain','Rendement maximaal 1.');
 const hydraulic=mul(mul(mul(rho,G),q),head);
 return ok({head,hydraulic,shaft:hydraulic===0?null:div(hydraulic,efficiency),pressureEquivalent:mul(mul(rho,G),head)},q===0||head===0?['Nul hydraulische overdracht: werkelijk asvermogen bij nuldebiet of nulhoogte niet voorspeld.']:[]);
}
export function pumpHead({q,rho,dp,elevation,velocityIn,velocityOut,lossHead,efficiency,confirmed}){
 finite(dp);finite(elevation);nonneg(velocityIn,'Inlaatsnelheid');nonneg(velocityOut,'Uitlaatsnelheid');nonneg(lossHead,'Verlieshoogte');pos(rho,'Dichtheid');
 const velocityHead=div(checked(square(velocityOut)-square(velocityIn)),2*G);
 const head=add(add(div(dp,mul(rho,G)),elevation),add(velocityHead,lossHead));
 if(head<0)fail('domain','Negatieve vereiste opvoerhoogte: geen positieve pompopgave in dit model.');
 return pump({q,rho,head,efficiency,confirmed});
}
function npshCommon(rho,p,pv){pos(rho,'Dichtheid');pos(p,'Absolute druk');nonneg(pv,'Absolute dampdruk');if(p<=pv)fail('phase','Absolute statische druk moet boven dampdruk liggen voor eenfasige vloeistof.');return div(checked(p-pv),mul(rho,G));}
function npshResult(npsha,parts){if(npsha<=0)fail('phase','NPSHa ≤ 0; geen geldige eenfasige zuigconditie volgens model.');return ok({npsha,...parts},['Geen pompselectie of cavitatievrijgave: controleer fabrikant-NPSHr/NPSH3, marge, lokale minima en bedrijfspunt.']);}
export function npshTank({rho,p,pv,elevation,lossHead,confirmed}){
 requireConfirm(confirmed);finite(elevation);nonneg(lossHead,'Zuigverlieshoogte');
 const pressureHead=npshCommon(rho,p,pv);return npshResult(add(add(pressureHead,elevation),-lossHead),{pressureHead,elevation,lossHead});
}
export function npshFlange({rho,p,pv,v,elevation,confirmed}){
 requireConfirm(confirmed);nonneg(v,'Snelheid');finite(elevation);
 const pressureHead=npshCommon(rho,p,pv),velocityHead=div(square(v),2*G);
 return npshResult(add(add(pressureHead,velocityHead),elevation),{pressureHead,velocityHead,elevation});
}

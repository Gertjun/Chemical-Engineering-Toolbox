// SI, constant properties, no phase change or property database.
import {finite,checked,fail} from '../../units/quantities.js';
export const VERSION='1.0.0';
export const SIGMA=5.670374419e-8; // CODATA 2022 rounded
const p=(x,label='Waarde')=>{finite(x);if(x<=0)fail('domain',label+' moet positief zijn.');return x;};
const n=(x,label='Waarde')=>{finite(x);if(x<0)fail('domain',label+' mag niet negatief zijn.');return x;};
const frac=x=>{n(x);if(x>1)fail('domain','Fractie moet tussen 0 en 1 liggen.');return x;};
const mul=(a,b)=>checked(a*b,a!==0&&b!==0);
const div=(a,b)=>checked(a/p(b,'Noemer'),a!==0);
const add=(a,b)=>checked(a+b);
const sub=(a,b)=>checked(a-b);
const sq=x=>mul(x,x);
const requireConfirm=v=>{if(v!==true)fail('context','Bevestig de vermelde modelaannames.');};
const ok=(values,warnings=[])=>({status:warnings.length?'warning':'valid',values,warnings});
const temp=x=>p(x,'Absolute temperatuur');
function delta(a,b){temp(a);temp(b);return sub(a,b);}
function thermal(r,ta,tb){p(r,'Thermische weerstand');const ua=div(1,r);return {resistance:r,ua,duty:mul(ua,delta(ta,tb))};}
function cylinderArea(radius,length){return mul(mul(2*Math.PI,p(radius,'Straal')),p(length,'Lengte'));}
function wallCylinder(ri,ro,k,length){
 p(ri,'Binnenstraal');p(ro,'Buitenstraal');if(ro<=ri)fail('geometry','Buitenstraal moet groter zijn dan binnenstraal.');
 // log1p for thin walls; fallback for large radius ratio.
 const r=(ro-ri)/ri,log=Number.isFinite(r)?Math.log1p(r):Math.log(ro)-Math.log(ri);
 return div(p(log),mul(mul(2*Math.PI,p(k,'Warmtegeleiding')),p(length,'Lengte')));
}
export function conduction({area,thickness,k,t1,t2,confirmed}){
 requireConfirm(confirmed);p(area,'Oppervlakte');p(thickness,'Wanddikte');p(k,'Warmtegeleiding');
 const r=div(thickness,mul(k,area));const values=thermal(r,t1,t2);
 return ok({...values,flux:div(values.duty,area)});
}
export function conductionCylinder({ri,ro,length,k,t1,t2,confirmed}){
 requireConfirm(confirmed);const values=thermal(wallCylinder(ri,ro,k,length),t1,t2);
 return ok({...values,innerArea:cylinderArea(ri,length),outerArea:cylinderArea(ro,length)});
}
export function convection({area,h,t1,t2,confirmed}){
 requireConfirm(confirmed);const values=thermal(div(1,mul(p(h,'Filmcoëfficiënt'),p(area,'Oppervlakte'))),t1,t2);
 return ok({...values,flux:div(values.duty,area)});
}
export function radiation({area,emissivity,t1,t2,confirmed}){
 requireConfirm(confirmed);p(area,'Oppervlakte');frac(emissivity);
 // Gray diffuse surface entirely enclosed by a large isothermal black enclosure, F=1.
 const dt=delta(t1,t2);
 const flux=dt===0||emissivity===0?0:mul(mul(mul(SIGMA,emissivity),dt),mul(add(t1,t2),add(sq(t1),sq(t2))));
 return ok({duty:mul(flux,area),flux,viewFactor:1});
}
export function logarithmicMean(a,b){
 p(a,'Terminaal temperatuurverschil');p(b,'Terminaal temperatuurverschil');
 if(a===b)return a;
 const hi=Math.max(a,b),lo=Math.min(a,b),d=sub(hi,lo),r=d/lo;
 const log=Number.isFinite(r)?Math.log1p(r):Math.log(hi)-Math.log(lo);
 return div(d,p(log));
}
function exchangerTerminal({hotIn,hotOut,coldIn,coldOut,configuration,factor,factorSource,confirmed}){
 requireConfirm(confirmed);[hotIn,hotOut,coldIn,coldOut].forEach(temp);
 if(hotIn<=hotOut||coldOut<=coldIn)fail('domain','Warme stroom moet afkoelen en koude stroom opwarmen (positieve warmtestroom).');
 if(!['parallel','counter','corrected'].includes(configuration))fail('basis','Onbekende stromingsconfiguratie.');
 let a,b,F=1;
 if(configuration==='parallel'){a=delta(hotIn,coldIn);b=delta(hotOut,coldOut);}
 else {a=delta(hotIn,coldOut);b=delta(hotOut,coldIn);}
 if(a<=0||b<=0)fail('pinch','Lokaal terminaal temperatuurverschil ≤ 0: pinch of temperatuurkruis.');
 if(configuration==='corrected'){
  F=p(frac(factor),'Correctiefactor F');
  if(typeof factorSource!=='string'||!factorSource.trim())fail('context','Vermeld herkomst en geldigheid van F.');
 }
 const lmtd=logarithmicMean(a,b);
 return {dt1:a,dt2:b,lmtd,factor:F,correctedLmtd:mul(lmtd,F)};
}
export function lmtdDuty(x){
 const t=exchangerTerminal(x);p(x.u,'U');p(x.area,'Oppervlakte');
 return ok({...t,duty:mul(mul(x.u,x.area),t.correctedLmtd)},['Controleer onafhankelijk de energiebalans van beide stromen; terminale temperaturen alleen bewijzen geen haalbaar bedrijfspunt.']);
}
export function lmtdArea(x){
 const t=exchangerTerminal(x);p(x.u,'U');p(x.duty,'Warmtevermogen');
 return ok({...t,area:div(x.duty,mul(x.u,t.correctedLmtd))},['U en oppervlak moeten dezelfde referentiebasis gebruiken. Controleer energiebalans en haalbaarheid onafhankelijk.']);
}
function layers(data){if(!Array.isArray(data)||data.length<1||data.length>20)fail('rows','Vul 1–20 lagen in.');return Array.from(data,x=>{if(!x||typeof x!=='object')fail('rows','Laag ontbreekt.');return {thickness:p(x.thickness,'Laagdikte'),k:p(x.k,'Warmtegeleiding')};});}
function flatNetwork({area,hi,ho,rfi,rfo,layers:data,t1,t2,confirmed}){
 requireConfirm(confirmed);p(area,'Oppervlakte');p(hi,'Binnenfilm');p(ho,'Buitenfilm');n(rfi,'Vervuilingsweerstand binnen');n(rfo,'Vervuilingsweerstand buiten');
 const walls=layers(data).map(x=>div(x.thickness,x.k));
 const resistances=[div(1,hi),rfi,...walls,rfo,div(1,ho)].map(x=>div(x,area));
 return network(resistances,area,area,t1,t2);
}
function radialNetwork({ri,length,hi,ho,rfi,rfo,layers:data,t1,t2,confirmed}){
 requireConfirm(confirmed);p(ri,'Binnenstraal');p(length,'Lengte');p(hi,'Binnenfilm');p(ho,'Buitenfilm');n(rfi,'Vervuilingsweerstand binnen');n(rfo,'Vervuilingsweerstand buiten');
 const ai=cylinderArea(ri,length);let ro=ri;
 const walls=layers(data).map(x=>{const next=add(ro,x.thickness);if(next<=ro)fail('geometry','Laag niet numeriek onderscheidbaar.');const r=wallCylinder(ro,next,x.k,length);ro=next;return r;});
 const ao=cylinderArea(ro,length);
 return {...network([div(1,mul(hi,ai)),div(rfi,ai),...walls,div(rfo,ao),div(1,mul(ho,ao))],ai,ao,t1,t2),outerRadius:ro};
}
function network(resistances,ai,ao,t1,t2){
 const r=resistances.reduce(add,0),v=thermal(r,t1,t2);
 // Each temperature drop is computed from the corresponding resistance. No hidden area basis.
 const drops=resistances.map((resistance,i)=>({part:i+1,resistance,deltaT:mul(v.duty,resistance)}));
 return {...v,innerArea:ai,outerArea:ao,ui:div(v.ua,ai),uo:div(v.ua,ao),drops};
}
export function overallFlat(x){return ok(flatNetwork(x));}
export function overallCylinder(x){return ok(radialNetwork(x));}
export function insulationFlat(x){
 const bare=flatNetwork({...x,layers:[{thickness:x.wallThickness,k:x.wallK}]});
 const insulated=flatNetwork({...x,layers:[{thickness:x.wallThickness,k:x.wallK},{thickness:x.insulationThickness,k:x.insulationK}]});
 return comparison(bare,insulated);
}
export function insulationCylinder(x){
 const bare=radialNetwork({...x,layers:[{thickness:x.wallThickness,k:x.wallK}]});
 const insulated=radialNetwork({...x,layers:[{thickness:x.wallThickness,k:x.wallK},{thickness:x.insulationThickness,k:x.insulationK}]});
 const r=comparison(bare,insulated),criticalRadius=x.rfo===0?div(p(x.insulationK),p(x.ho)):null;
 return ok({...r.values,criticalRadius,outerRadiusBare:bare.outerRadius,outerRadius:insulated.outerRadius},r.warnings);
}
function comparison(bare,insulated){
 const reduction=sub(Math.abs(bare.duty),Math.abs(insulated.duty)),relative=bare.duty===0?null:div(reduction,Math.abs(bare.duty));
 return ok({bareDuty:bare.duty,insulatedDuty:insulated.duty,reduction,relative,uaBare:bare.ua,uaInsulated:insulated.ua},reduction<0?['Isolatie verhoogt in dit model de warmteoverdracht; controleer de kritische straal en constante buitenfilm-aanname.']:[]);
}
export function effectiveness({ntu,cr,configuration,confirmed}){
 requireConfirm(confirmed);n(ntu,'NTU');frac(cr);
 if(!['parallel','counter'].includes(configuration))fail('basis','Alleen gelijkstroom en tegenstroom.');
 let e;
 if(ntu===0)e=0;
 else if(configuration==='parallel'){const s=1+cr,z=mul(ntu,s);e=-Math.expm1(-z)/s;}
 else if(cr===1){e=ntu/(1+ntu);}
 else{
  // 1-exp(-x) via expm1; denominator rearranged to avoid cancellation near Cr=1.
  const a=1-cr,z=mul(ntu,a),w=-Math.expm1(-z);e=w/(a+cr*w);
 }
 frac(e);if(ntu>0&&e===0)fail('underflow','Effectiviteit buiten numeriek bereik.');
 const limit=configuration==='parallel'?1/(1+cr):1;
 return ok({effectiveness:e,ntu,cr,limit},ntu>0&&e===limit?['Asymptotische grens bereikt binnen floating-point precisie; eindig NTU niet als exact grenspunt interpreteren.']:[]);
}
export function ntuRating({u,area,hotFlow,hotCp,coldFlow,coldCp,hotIn,coldIn,configuration,confirmed}){
 requireConfirm(confirmed);const ch=mul(p(hotFlow,'Warme massastroom'),p(hotCp,'Warme cp')),cc=mul(p(coldFlow,'Koude massastroom'),p(coldCp,'Koude cp'));
 const dt=delta(hotIn,coldIn);p(dt,'Inlaattemperatuurverschil');
 const cmin=Math.min(ch,cc),cmax=Math.max(ch,cc),ua=mul(n(u,'U'),n(area,'Oppervlakte')),ntu=div(ua,cmin),cr=div(cmin,cmax);
 const e=effectiveness({ntu,cr,configuration,confirmed});
 const duty=mul(e.values.effectiveness,mul(cmin,dt));
 const hotOut=sub(hotIn,div(duty,ch)),coldOut=add(coldIn,div(duty,cc));
 temp(hotOut);temp(coldOut);
 const tol=1e-12*Math.max(hotIn,coldIn);
 if(hotOut<coldIn-tol||coldOut>hotIn+tol||configuration==='parallel'&&hotOut<coldOut-tol)fail('closure','Uitlaattemperaturen buiten fysieke grenzen.');
 // Reject unresolvable output temperature increments (not just arithmetic energy balance).
 const residualHot=sub(mul(ch,sub(hotIn,hotOut)),duty),residualCold=sub(mul(cc,sub(coldOut,coldIn)),duty);
 if(Math.abs(residualHot)>1e-12*Math.abs(duty)||Math.abs(residualCold)>1e-12*Math.abs(duty))fail('range','Temperatuurverandering niet betrouwbaar representabel bij deze schaal.');
 return ok({...e.values,ch,cc,ua,duty,hotOut,coldOut,residualHot,residualCold},e.warnings);
}
export function constantPowerTime({mass,cp,initial,target,power,confirmed}){
 requireConfirm(confirmed);const capacity=mul(p(mass,'Massa'),p(cp,'cp'));finite(power);
 const heat=mul(capacity,delta(target,initial));
 if(heat===0)return ok({heat,time:0});
 if(power===0||Math.sign(heat)!==Math.sign(power))fail('unreachable','Doeltemperatuur niet bereikbaar met dit netto vermogen.');
 return ok({heat,time:div(Math.abs(heat),Math.abs(power))});
}
function lumped({mass,cp,area,h,volume,k,initial,ambient,confirmed}){
 requireConfirm(confirmed);const capacity=mul(p(mass,'Massa'),p(cp,'cp')),ua=mul(p(area,'Oppervlakte'),p(h,'h'));
 const lc=div(p(volume,'Volume'),area),biot=div(mul(h,lc),p(k,'Warmtegeleiding'));
 if(biot>0.1)fail('range','Biot > 0,1: lumped-capacitance-model niet geldig.');
 temp(initial);temp(ambient);return {capacity,ua,biot,lc,tau:div(capacity,ua)};
}
export function lumpedTime(x){
 const b=lumped(x),di=delta(x.initial,x.ambient),df=delta(x.target,x.ambient);
 if(x.target===x.initial)return ok({...b,time:0,heat:0});
 if(di===0||df===0||Math.sign(df)!==Math.sign(di)||Math.abs(df)>=Math.abs(di))fail('unreachable','Doel moet tussen begin- en omgevingstemperatuur liggen; omgeving wordt slechts asymptotisch bereikt.');
 const change=(Math.abs(di)-Math.abs(df))/Math.abs(df);
 const log=Number.isFinite(change)?Math.log1p(change):Math.log(Math.abs(di))-Math.log(Math.abs(df));
 return ok({...b,time:mul(b.tau,p(log)),heat:mul(b.capacity,delta(x.target,x.initial))});
}
export function lumpedTemperature(x){
 const b=lumped(x);n(x.time,'Tijd');
 const dt=delta(x.ambient,x.initial),f=-Math.expm1(-div(x.time,b.tau));
 const change=mul(dt,f),temperature=f<=0.5?add(x.initial,change):add(x.ambient,mul(-dt,Math.exp(-div(x.time,b.tau))));temp(temperature);
 if(change!==0&&temperature===x.initial)fail('range','Temperatuurverandering niet betrouwbaar representabel.');
 const heat=mul(b.capacity,sub(temperature,x.initial));
 return ok({...b,temperature,heat},x.time>0&&dt!==0&&temperature===x.ambient?['Omgevingstemperatuur bereikt binnen numerieke precisie; analytisch asymptotisch.']:[]);
}

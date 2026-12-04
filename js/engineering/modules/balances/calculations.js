// Pure SI material and energy balances. No DOM, storage, network or property database.
import {finite,checked,fail,validateValue} from '../../units/quantities.js';
export const VERSION='1.0.0';
export const TOL=1e-12;
const maxRows=20;
const nonneg=x=>{finite(x);if(x<0)fail('domain','Negatieve hoeveelheid niet toegestaan.');return x;};
const positive=x=>{nonneg(x);if(x===0)fail('domain','Positieve waarde vereist.');return x;};
const fraction=x=>validateValue('massFraction',x);
const product=(a,b)=>checked(a*b,a!==0&&b!==0);
const ratio=(a,b)=>checked(a/positive(b),a!==0);
const difference=(a,b)=>checked(a-b);
const sum=xs=>{let s=0,c=0;for(const x of xs){finite(x);const t=checked(s+x);c=checked(c+(Math.abs(s)>=Math.abs(x)?(s-t)+x:(x-t)+s));s=t;}return checked(s+c);};
const near=(a,b,scale)=>Math.abs(a-b)<=TOL*scale;
function rows(data,min=1){if(!Array.isArray(data)||data.length<min||data.length>maxRows||Array.from(data).some(r=>!r||typeof r!=='object'))fail('rows','Vul '+min+'–'+maxRows+' volledige rijen in.');return data;}
function named(data,min=1){rows(data,min);const ids=new Set();for(const r of data){if(typeof r.name!=='string'||!r.name.trim()||r.name.length>60||ids.has(r.name.trim()))fail('rows','Gebruik unieke, niet-lege componentnamen.');ids.add(r.name.trim());}return data;}
const result=(values,warnings=[])=>({status:warnings.length?'warning':'valid',values,warnings});
function ensureResidual(residual,scale){if(!near(residual,0,scale))fail('residual','Numerieke balans sluit niet binnen tolerantie.');}
export function componentBalance({mode,components,solve='check'}){
 if(!['steady','transient'].includes(mode))fail('basis','Kies stationair of niet-stationair.');
 if(!['check','outlet','accumulation'].includes(solve)||mode==='steady'&&solve==='accumulation')fail('basis','Ongeldige balansoplossing; accumulatie berekenen vereist niet-stationaire modus.');
 const items=named(components).map(r=>{
  const input=nonneg(r.input),generation=nonneg(r.generation),consumption=nonneg(r.consumption);
  let output=solve==='outlet'?null:nonneg(r.output);
  let accumulation=mode==='steady'?0:solve==='accumulation'?null:finite(r.accumulation);
  if(solve==='outlet'){if(r.output!==undefined)fail('basis','Uitstroom is de onbekende; geen gemeten waarde invoeren.');output=nonneg(sum([input,generation,-consumption,-accumulation]));}
  if(solve==='accumulation'){if(r.accumulation!==undefined)fail('basis','Accumulatie is de onbekende; geen gemeten waarde invoeren.');accumulation=sum([input,-output,generation,-consumption]);}
  if(mode==='steady'&&r.accumulation!==undefined&&r.accumulation!==0)fail('basis','Stationair: accumulatie moet nul zijn.');
  const residual=sum([input,-output,generation,-consumption,-accumulation]);
  const scale=Math.max(input,output,generation,consumption,Math.abs(accumulation));
  return {name:r.name.trim(),input,output,generation,consumption,accumulation,residual,closed:near(residual,0,scale)};
 });
 const total={};for(const key of ['input','output','generation','consumption','accumulation','residual'])total[key]=sum(items.map(r=>r[key]));
 const scale=Math.max(total.input,total.output,Math.abs(total.accumulation),total.generation,total.consumption);
 const reactionResidual=difference(total.generation,total.consumption);
 const massResidual=sum([total.input,-total.output,-total.accumulation]);
 const warnings=[];
 if(!near(reactionResidual,0,Math.max(total.generation,total.consumption)))warnings.push('Totale reactiemassa sluit niet: generatie en consumptie verschillen. Controleer alle componenten.');
 if(!near(massResidual,0,scale)||items.some(r=>!r.closed))warnings.push('Balans sluit niet binnen numerieke tolerantie; controleer invoer en meetonzekerheid.');
 return result({components:items,total,reactionResidual,massResidual},warnings);
}
export function mix({streams}){
 const data=rows(streams,2).map(r=>({mass:nonneg(r.mass),fraction:fraction(r.fraction)}));
 const total=positive(sum(data.map(r=>r.mass))),solute=sum(data.map(r=>product(r.mass,r.fraction)));
 const w=fraction(ratio(solute,total)),solvent=sum(data.map(r=>product(r.mass,1-r.fraction)));
 ensureResidual(sum([solute,solvent,-total]),total);
 return result({total,solute,solvent,fraction:w});
}
export function dilute({mass,initial,target}){
 positive(mass);fraction(initial);fraction(target);
 if(target>initial)fail('domain','Verdunnen met zuiver oplosmiddel kan de concentratie niet verhogen.');
 if(target===0){if(initial===0)fail('singular','Doel is al nul; hoeveelheid oplosmiddel niet uniek.');fail('singular','Nulconcentratie is niet haalbaar met eindige verdunning.');}
 const solute=product(mass,initial),added=product(mass,ratio(initial-target,target)),total=sum([mass,added]);
 nonneg(added);ensureResidual(difference(product(total,target),solute),solute);
 return result({added,total,solute,fraction:target});
}
export function moisture({mass,basis,content}){
 positive(mass);nonneg(content);
 let wet,dry;
 if(basis==='wet'){wet=fraction(content);if(wet===1)fail('singular','100% op natte basis: geen droge stof; droge basis niet gedefinieerd.');dry=ratio(wet,1-wet);}
 else if(basis==='dry'){dry=content;wet=ratio(dry,checked(1+dry));if(wet===1)fail('range','Droge-stofgehalte niet betrouwbaar representabel.');}
 else fail('basis','Kies natte of droge basis.');
 const solids=basis==='wet'?product(mass,1-wet):ratio(mass,checked(1+dry));
 const water=product(solids,dry);ensureResidual(sum([solids,water,-mass]),mass);
 return result({wet,dry,solids,water});
}
export function composition({basis,components}){
 if(!['mass','mole'].includes(basis))fail('basis','Kies massa- of molbasis.');
 const data=named(components,2).map(r=>({name:r.name.trim(),fraction:fraction(r.fraction),molarMass:positive(r.molarMass)}));
 const total=sum(data.map(r=>r.fraction));
 if(!near(total,1,1))fail('closure','Ingevoerde fracties moeten optellen tot 1 (numerieke tolerantie 1e-12).');
 const terms=data.map(r=>basis==='mass'?ratio(r.fraction,r.molarMass):product(r.fraction,r.molarMass));
 const norm=positive(sum(terms)),molarMass=basis==='mass'?ratio(total,norm):ratio(norm,total);
 const converted=data.map((r,i)=>({name:r.name,massFraction:basis==='mass'?ratio(r.fraction,total):ratio(terms[i],norm),moleFraction:basis==='mole'?ratio(r.fraction,total):ratio(terms[i],norm)}));
 ensureResidual(difference(sum(converted.map(r=>r.massFraction)),1),1);ensureResidual(difference(sum(converted.map(r=>r.moleFraction)),1),1);
 return result({components:converted,molarMass,inputClosure:difference(total,1)});
}
// Neutral, unparenthesized molecular formulas only; no formula database or kinetic model.
const elements=new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '));
function atoms(formula){
 if(typeof formula!=='string'||formula.length>60||!/^([A-Z][a-z]?[0-9]*)+$/.test(formula))fail('formula','Gebruik een eenvoudige neutrale molecuulformule zonder haakjes, lading of hydraatnotatie.');
 const out=new Map();for(const match of formula.matchAll(/([A-Z][a-z]?)([0-9]*)/g)){
  const el=match[1],n=match[2]?Number(match[2]):1;
  if(!elements.has(el)||!Number.isSafeInteger(n)||n<1||n>10000||out.has(el))fail('formula','Onbekend, herhaald of ongeldig element in formule.');
  out.set(el,n);
 }return out;
}
export function stoichiometry({fractionOfMaximum,species}){
 fraction(fractionOfMaximum);
 const data=named(species,2).map(r=>{
  if(!Number.isSafeInteger(r.coefficient)||Math.abs(r.coefficient)>1000000)fail('stoichiometry','Gehele stoichiometrische coëfficiënten vereist (maximaal 1e6).');
  return {name:r.name.trim(),formula:r.formula,atoms:atoms(r.formula),coefficient:r.coefficient,feed:nonneg(r.feed)};
 });
 if(!data.some(r=>r.coefficient<0)||!data.some(r=>r.coefficient>0))fail('stoichiometry','Minstens één reactant en één product vereist.');
 const atomBalance=new Map();
 for(const r of data)for(const [el,n] of r.atoms)atomBalance.set(el,(atomBalance.get(el)??0)+n*r.coefficient);
 if([...atomBalance.values()].some(n=>n!==0))fail('stoichiometry','Reactievergelijking is niet elementair gebalanceerd.');
 const reactants=data.filter(r=>r.coefficient<0),limits=reactants.map(r=>ratio(r.feed,-r.coefficient));
 const maximum=Math.min(...limits),extent=product(maximum,fractionOfMaximum);
 const limiting=reactants.filter((r,i)=>near(limits[i],maximum,Math.max(limits[i],maximum))).map(r=>r.name);
 const products=data.map(r=>{
  const change=product(r.coefficient,extent);let outlet=sum([r.feed,change]);
  if(outlet<0&&near(outlet,0,r.feed))outlet=0;
  nonneg(outlet);ensureResidual(sum([outlet,-r.feed,-change]),Math.max(outlet,r.feed,Math.abs(change)));
  return {name:r.name,formula:r.formula,feed:r.feed,change,outlet};
 });
 // Check element conservation in calculated feed/outlet; signed cancellation is bounded by inlet+outlet scale.
 for(const el of atomBalance.keys()){
  const before=sum(data.map(r=>product(r.feed,r.atoms.get(el)??0)));
  const after=sum(products.map((r,i)=>product(r.outlet,data[i].atoms.get(el)??0)));
  ensureResidual(difference(after,before),Math.max(before,after));
 }
 return result({maximum,extent,limiting,species:products});
}
export function performance({feed,outlet,desired,undesired,desiredFactor,undesiredFactor}){
 positive(feed);nonneg(outlet);nonneg(desired);nonneg(undesired);positive(desiredFactor);positive(undesiredFactor);
 const reacted=difference(feed,outlet);positive(reacted);
 const good=product(desired,desiredFactor),bad=product(undesired,undesiredFactor),accounted=sum([good,bad]);
 if(accounted>reacted&&!near(accounted,reacted,reacted))fail('closure','Producten vragen meer reactant-equivalenten dan gereageerd.');
 const unaccounted=Math.max(0,difference(reacted,accounted));
 const conversion=fraction(ratio(reacted,feed)),selectivity=fraction(ratio(Math.min(good,reacted),reacted)),yieldFraction=fraction(ratio(Math.min(good,reacted),feed));
 return result({reacted,good,bad,unaccounted,conversion,selectivity,yieldFraction,desiredUndesiredRatio:bad===0?null:ratio(good,bad)},near(unaccounted,0,reacted)?[]:['Niet alle gereageerde hoeveelheid is aan de opgegeven producten toegekend.']);
}
export function recycle({fresh,bypass,conversion,recovery,purge}){
 nonneg(fresh);[bypass,conversion,recovery,purge].forEach(fraction);
 // Unreacted tracked component after reactor: recovery to splitter, purge fraction of recovered stream.
 const loss=sum([conversion,product(1-conversion,sum([1-recovery,product(recovery,purge)]))]);
 if(loss<1e-10)fail('singular','Kringloop singulier of te slecht geconditioneerd (netto afvoerfractie < 1e-10).');
 const bypassFlow=product(fresh,bypass),processed=product(fresh,1-bypass),inlet=ratio(processed,loss);
 const reacted=product(inlet,conversion),unreacted=product(inlet,1-conversion);
 const recovered=product(unreacted,recovery),purged=product(recovered,purge),returned=product(recovered,1-purge);
 const productFlow=sum([product(unreacted,1-recovery),bypassFlow]);
 const residual=sum([fresh,-reacted,-purged,-productFlow]),internalResidual=sum([processed,returned,-inlet]);
 ensureResidual(residual,fresh);ensureResidual(internalResidual,inlet);
 return result({inlet,reacted,unreacted,recovered,purged,returned,bypassFlow,productFlow,residual,internalResidual,loss},loss<1e-4?['Hoge recirculatieversterking; kleine invoerafwijkingen hebben grote invloed.']:[]);
}
export function sensible({mass,cp,deltaT,confirmed}){
 if(confirmed!==true)fail('context','Bevestig geldige constante/gemiddelde cp en geen faseovergang.');
 nonneg(mass);positive(cp);finite(deltaT);
 return result({heat:product(product(mass,cp),deltaT),specificHeatChange:product(cp,deltaT)});
}
export function latent({mass,enthalpy,confirmed}){
 if(confirmed!==true)fail('context','Bevestig faseovergangsenthalpie voor de gekozen druk en temperatuur.');
 nonneg(mass);finite(enthalpy);if(enthalpy===0)fail('domain','Faseovergangsenthalpie mag niet nul zijn.');
 return result({heat:product(mass,enthalpy),specificHeatChange:enthalpy});
}
export function batchPower({heat,time,efficiency}){
 finite(heat);positive(time);positive(fraction(efficiency));
 const duty=ratio(heat,time);return result({duty,thermalCapacity:ratio(Math.abs(duty),efficiency)});
}
export function flowPower({massFlow,enthalpy,efficiency}){
 nonneg(massFlow);finite(enthalpy);positive(fraction(efficiency));
 const duty=product(massFlow,enthalpy);return result({duty,thermalCapacity:ratio(Math.abs(duty),efficiency)});
}

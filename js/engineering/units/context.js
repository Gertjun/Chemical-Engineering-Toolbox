import {finite,checked,fail,validateValue} from './quantities.js';
import {getUnit,toSI,fromSI} from './registry.js';
const positive=(x,label)=>{finite(x);if(x<=0)fail('context',label+' moet positief zijn.');return x;};
const mul=(a,b)=>checked(a*b,a!==0&&b!==0);
const div=(a,b)=>checked(a/b,a!==0);
const pairs=[
 ['mass','volume','density','ρ (kg/m³)','m = ρ V',(x,p)=>div(x,p),(x,p)=>mul(x,p)],
 ['massFlow','volumeFlow','density','ρ (kg/m³)','ṁ = ρ Q',(x,p)=>div(x,p),(x,p)=>mul(x,p)],
 ['dynamicViscosity','kinematicViscosity','density','ρ (kg/m³)','μ = ρ ν',(x,p)=>div(x,p),(x,p)=>mul(x,p)],
 ['mass','amount','molarMass','M (kg/mol)','m = n M',(x,p)=>div(x,p),(x,p)=>mul(x,p)],
 ['massFlow','molarFlow','molarMass','M (kg/mol)','ṁ = ṅ M',(x,p)=>div(x,p),(x,p)=>mul(x,p)],
 ['massConcentration','amountConcentration','molarMass','M (kg/mol)','cₘ = c M',(x,p)=>div(x,p),(x,p)=>mul(x,p)],
 ['massConcentration','massFraction','density','ρ mengsel (kg/m³)','cₘ = w ρ',(x,p)=>div(x,p),(x,p)=>mul(x,p)],
 ['massFraction','moleFraction','molarMassRatio','M mengsel / M component','x = w M mengsel / M component',(x,p)=>mul(x,p),(x,p)=>div(x,p)],
];
export const CONTEXT_PAIRS=Object.freeze(pairs.map(([from,to,parameter,label,formula])=>Object.freeze({from,to,parameter,label,formula})));
export function convertContext(value,from,to,parameter){
 const a=getUnit(from),b=getUnit(to),row=pairs.find(r=>r[0]===a.kind&&r[1]===b.kind||r[1]===a.kind&&r[0]===b.kind);
 if(!row)fail('semantic','Geen ondersteunde contextuele omzetting.');
 positive(parameter,row[3]);const si=toSI(value,from);
 const result=(row[0]===a.kind?row[5]:row[6])(si,parameter);
 validateValue(b.kind,result);
 if(row[2]==='molarMassRatio'&&((si===1)!==(result===1)))fail('domain','Een zuivere component moet op beide fractiebases 1 zijn. Controleer de molmassa’s.');
 return fromSI(result,to);
}
function state(s){if(!s||typeof s!=='object')fail('context','Gascondities ontbreken.');
 positive(s.pressurePa,'Absolute druk');positive(s.temperatureK,'Absolute temperatuur');positive(s.compressibility,'Z');
 if(!['dry','wet'].includes(s.moistureBasis))fail('context','Vochtbasis vereist.');return s;}
export function convertGas(value,from,to,source,target,confirmed){
 const a=getUnit(from),b=getUnit(to);
 if(a.kind!==b.kind||!['volume','volumeFlow'].includes(a.kind))fail('semantic','Gasvolume en gasvolumestroom niet mengen.');
 source=state(source);target=state(target);
 if(confirmed!==true||source.moistureBasis!==target.moistureBasis)fail('context','Bevestig gelijke gassamenstelling, vochtbasis en hoeveelheid/molstroom; geen condensatie of reactie.');
 let v=toSI(value,from);
 v=mul(v,div(source.pressurePa,target.pressurePa));
 v=mul(v,div(target.temperatureK,source.temperatureK));
 v=mul(v,div(target.compressibility,source.compressibility));
 return fromSI(v,to);
}

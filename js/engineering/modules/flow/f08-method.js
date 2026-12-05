// F08 is available in the development candidate under limited owner acceptance.
import {idealNozzle,VERSION,SOURCE_VERSION} from './f08.js';
import {executeMethod} from '../../method-adapter.js';
const n=(id,label,kind,units)=>({id,label,type:'number',kind,units});
const raw=(id,label)=>({id,label,type:'number'});
const out=(id,label,unit,suffix)=>({id,label,unit,suffix});
const deepFreeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(deepFreeze);Object.freeze(x);}return x;};
const nl={zero:'Stilstand',critical:'Kritieke grens (M = 1)',choked:'Verstikt (M = 1)',subsonic:'Subsonisch'};
export const F08_METHOD=deepFreeze({
 id:'F08-nozzle',title:'Ideale samendrukbare gasstroming door mondstuk',category:'flow',version:VERSION,status:'candidate',
 acceptedCommit:null,validationReportId:'phase-9-F08-candidate',
 candidateAcceptance:{
  commit:'ecb40f4a6769b0f7ee2e6b83d706d79935c71055',
  tree:'2896e5c88171907b20142ccb3323c1badbd59b14',
  workflowRunId:47403733256,
  decisionUrl:'https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7434707006',
  scope:'bounded-model-and-isolated-integration',
  scientificReview:'pending'
 },
 sourceRefs:[{id:'ADV-GAS',title:'NASA Glenn – Isentropic Flow Equations, vergelijkingen 2–8 (2021)',url:'https://www.grc.nasa.gov/www/BGH/isentrop.html',sourceVersion:SOURCE_VERSION},{id:'ADV-GAS-CHOKE',title:'NASA Glenn – Mass Flow Choking, vergelijking 10',url:'https://www.grc.nasa.gov/www/k-12/airplane/mflchk.html',sourceVersion:SOURCE_VERSION}],
 formula:'r = p_b/p₀; r* = (2/(γ+1))^(γ/(γ−1)); M = 1 voor r ≤ r*; anders M² = 2/(γ−1)[r^(-(γ−1)/γ)−1]; ṁ = A p₀ √(γ/(R T₀)) M [1+(γ−1)M²/2]^(-(γ+1)/(2(γ−1))).',
 assumptions:'Stationair, eendimensionaal, adiabatisch en reversibel convergerend mondstuk. Eénfase calorisch perfect ideaal gas; constante R en γ met opgegeven herkomst. p₀ en T₀ zijn stagnatiegrootheden; p_b is absolute tegendruk. Geldigheidsgrenzen: p₀ 1–10.000 kPa abs; 0 < p_b ≤ p₀; T₀ 150–1500 K; R 100–10.000 J/(kg·K); γ 1,1–1,67; A 10⁻¹²–10 m². Geen werkelijke klep-, leiding- of veiligheidsdimensionering; geen toestand stroomafwaarts.',
 fields:[n('p0','Absolute stagnatiedruk','pressureAbsolute',['kPaa','bara','Paa','psia']),n('pb','Absolute tegendruk','pressureAbsolute',['kPaa','bara','Paa','psia']),n('t0','Absolute stagnatietemperatuur','temperatureAbsolute',['K','C','F']),raw('r','Specifieke gasconstante R (J/(kg·K))'),raw('gamma','Verhouding warmtecapaciteiten γ'),n('area','Uitstroomdoorsnede','area',['m2','cm2','ft2']),{id:'gasSource',label:'Herkomst en geldigheid R en γ',type:'text'},{id:'confirmed',label:'Bevestig de vermelde isentrope modelaannames.',type:'check'}],
 outputs:[out('massFlow','Ideale massastroom','kgs'),out('mach','Machgetal aan uitstroomdoorsnede'),out('criticalRatio','Kritische absolute drukverhouding'),out('regime','Stromingsregime')],
 calculate:input=>{const result=idealNozzle(input);return {...result,values:{...result.values,regime:nl[result.values.regime]}};}
});
export const executeF08=(id,raw)=>executeMethod([F08_METHOD],id,raw,'flow-warning');

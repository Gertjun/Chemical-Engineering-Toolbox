import * as c from './calculations.js';
import {executeMethod} from '../../method-adapter.js';
const n=(id,label,kind,units)=>({id,label,type:'number',kind,units});
const raw=(id,label)=>({id,label,type:'number'});
const txt=(id,label)=>({id,label,type:'text'});
const choice=(id,label,options)=>({id,label,type:'choice',options});
const check={id:'confirmed',label:'Bevestig de vermelde thermodynamische aannames.',type:'check'};
const out=(id,label,unit=null,suffix='')=>({id,label,unit,suffix});
const src={
 GAS:{title:'NASA Glenn, Equation of State',url:'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/equation-of-state/'},
 SI:{title:'BIPM SI Brochure',url:'https://www.bipm.org/en/si-brochure-9'},
 MMHG:{title:'NIST SP811 B.9, conventionele mmHg',url:'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9'},
 ANT:{title:'NIST WebBook SRD 69, Antoine parameters',url:'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4'},
 PROP:{title:'NIST WebBook Guide',url:'https://webbook.nist.gov/chemistry/guide/'},
 AIR:{title:'ASHRAE Fundamentals 2025 SI ch.1 §5–6',url:'https://handbook.ashrae.org/handbooks/F25/SI/F25_Ch01/F25_Ch01_si.aspx'}
};
const def=(id,title,refs,formula,assumptions,fields,outputs,calculate)=>({id,title,category:'thermo',version:c.VERSION,status:'accepted',acceptedCommit:'b31298cf9e7670d7b37da4d44ff4cbe08f87645c',sourceRefs:refs.map(id=>({id,...src[id]})),formula,assumptions,fields:[...fields,check],outputs,calculate,validationReportId:'phase-6-methods'});
const t=(id,label)=>n(id,label,'temperatureAbsolute',['C','K','F']);
const p=(id,label)=>n(id,label,'pressureAbsolute',['kPaa','bara','Paa','atma']);
const v=n('volume','Gasvolume','volume',['m3','L','mL','ft3']);
const amount=n('amount','Stofhoeveelheid','amount',['mol','kmol','mmol']);
const substance=txt('substance','Stofidentiteit (naam/CAS)');
const source=txt('source','Bron, versie en geldigheid');
const pressure=p('pressure','Absolute druk'),temperature=t('temperature','Temperatuur');
const entries=[
def('T01','Ideale gaswet en inverse',['GAS','SI'],'pV = nRT','Eén homogene gasfase; expliciete ideaal-gasaanname, geen reëlegas- of fasegrenscontrole.',[
 choice('solve','Bereken',[['pressure','Druk'],['volume','Volume'],['amount','Mol'],['temperature','Temperatuur']]),
 ...[pressure,v,amount,temperature].map(f=>({...f,unless:['solve',f.id]}))
],[out('pressure','Absolute druk','kPaa'),out('volume','Volume','m3'),out('amount','Stofhoeveelheid','mol'),out('temperature','Temperatuur','C'),out('molarVolume','Molair volume','Lmol')],c.idealGas),
def('T03','Dampdruk / inverse Antoine',['ANT','MMHG'],'log(p) = A − B/(T+C)','Zuivere stof, geldige vloeistof-dampcorrelatie. Vul broncoëfficiënten en hun eigen eenheden/logbasis in; geen extrapolatie.',[
 choice('solve','Bereken',[['pressure','Dampdruk'],['temperature','Temperatuur']]),substance,source,
 choice('tempBasis','Temperatuureenheid broncoëfficiënten',[['K','K'],['C','°C']]),
 choice('pressureBasis','Drukeenheid broncoëfficiënten',[['bara','bar abs'],['kPaa','kPa abs'],['Paa','Pa abs'],['mbara','mbar abs'],['mmHg','mmHg conventioneel']]),
 choice('logBasis','Logbasis',[['log10','log10'],['ln','ln']]),raw('a','Antoine A'),raw('b','Antoine B'),raw('c','Antoine C'),
 t('minT','Minimumtemperatuur bronbereik'),t('maxT','Maximumtemperatuur bronbereik'),
 {...t('temperature','Temperatuur'),when:['solve','pressure']},{...p('pressure','Absolute dampdruk'),when:['solve','temperature']}
],[out('pressure','Dampdruk','kPaa'),out('temperature','Temperatuur','C'),out('substance','Stof'),out('source','Bron')],c.antoine),
def('T04','Stofeigenschappen bij bekende toestand',['PROP'],'ν = μ/ρ','Handmatig aangeleverde stofwaarden voor dezelfde gas- of vloeistoffase, temperatuur en druk. Geen eigenschapsvoorspelling; enthalpiereferentie expliciet.',[
 substance,source,txt('reference','Enthalpiereferentie (toestand/nulpunt)'),choice('phase','Fase',[['liquid','Vloeistof'],['gas','Gas']]),temperature,pressure,
 n('density','Dichtheid','density',['kgm3','kgL']),n('viscosity','Dynamische viscositeit','dynamicViscosity',['mPas','Pas','cP']),n('cp','Soortelijke warmte cp','specificHeat',['kJkgK','JkgK']),n('enthalpy','Specifieke enthalpie','specificEnergy',['kJkg','Jkg'])
],[out('substance','Stof'),out('source','Bron'),out('reference','Enthalpiereferentie'),out('phase','Fase'),out('temperature','Temperatuur','C'),out('pressure','Absolute druk','kPaa'),out('density','Dichtheid','kgm3'),out('viscosity','Dynamische viscositeit','mPas'),out('cp','Soortelijke warmte','kJkgK'),out('enthalpy','Specifieke enthalpie','kJkg'),out('kinematicViscosity','Kinematische viscositeit','cSt')],c.propertyState),
def('T07','Vochtige lucht (ideaal basismodel)',['AIR'],'p_w = RH p_sat; W = 0,621945 p_w/(p−p_w)','0–50 °C, 80–120 kPa abs; ideaal mengsel standaard droge lucht/waterdamp, verzadigingsdruk boven vloeibaar water bij dezelfde temperatuur zelf invoeren. Geen ijs of dauwpunt.',[
 temperature,pressure,p('saturation','Verzadigingsdruk water bij temperatuur'),{...raw('rh','Relatieve vochtigheid (%)'),factor:.01},source
],[{...out('rh','Relatieve vochtigheid'),factor:100,suffix:'%'},out('pv','Partiële waterdampdruk','kPaa'),out('pd','Partiële drogeluchtdruk','kPaa'),{...out('humidity','Vochtverhouding'),factor:1000,suffix:'g water/kg droge lucht'},out('specificVolume','Specifiek volume',null,'m³/kg droge lucht'),out('density','Dichtheid vochtige lucht','kgm3'),out('source','Bron verzadigingsdruk')],c.humidAir)
];
function freeze(value){if(value&&typeof value==='object'){for(const v of Object.values(value))freeze(v);Object.freeze(value);}return value;}
export const THERMO_METHODS=freeze(entries);
export const executeThermo=(id,raw)=>executeMethod(THERMO_METHODS,id,raw,'thermo-warning');

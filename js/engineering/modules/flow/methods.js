import {F08_METHOD} from './f08-method.js';
import * as c from './calculations.js';
import {executeMethod} from '../../method-adapter.js';
import {fail} from '../../units/quantities.js';
const n=(id,label,kind,units)=>({id,label,type:'number',kind,units});
const raw=(id,label)=>({id,label,type:'number'});
const txt=(id,label)=>({id,label,type:'text'});
const check=(id,label)=>({id,label,type:'check'});
const out=(id,label,unit,suffix)=>({id,label,unit,suffix});
const group=(id,label,columns)=>({id,label,columns});
const fluid=[n('rho','Vloeistofdichtheid','density',['kgm3','kgL','gcm3']),n('mu','Dynamische viscositeit','dynamicViscosity',['mPas','Pas','cP'])];
const q=n('q','Volumestroom','volumeFlow',['m3h','m3s','Lmin','Ls','gpmUS','gpmUK']);
const d=n('d','Binnendiameter','length',['mm','m','cm','in']);
const length=n('length','Leidinglengte','length',['m','ft','mm']);
const roughness=n('roughness','Absolute ruwheid','length',['mm','m']);
const k=raw('k','Lokale verliescoëfficiënt K (Darcy dynamische druk)');
const kSource=txt('kSource','K-bron en geldigheid (bij K=0: n.v.t.)');
const general='Stationair, éénfasige onsamendrukbare Newtoniaanse vloeistof, volle ronde leiding, ontwikkelde stroming, geldige stofgegevens.';
const confirm=check('confirmed','Bevestig de vermelde modelaannames.');
const src={
 DOE:{title:'DOE-HDBK-1012/3-92, Head Loss',url:'https://engineeringlibrary.org/reference/head-loss-fluid-flow-doe-handbook'},
 EPA:{title:'EPA EPANET 2.2, §3.2 en Appendix D',url:'https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P10113EM.TXT'},
 CW:{title:'Praks & Brkić 2018, Colebrook §1',url:'https://onlinelibrary.wiley.com/doi/10.1155/2018/5451034'},
 BER:{title:'DOE-HDBK-1012/3-92, Bernoulli',url:'https://engineeringlibrary.org/reference/bernoullis-equation-fluid-flow-doe-handbook'},
 CONT:{title:'DOE-HDBK-1012/3-92, Continuity Equation',url:'https://engineeringlibrary.org/reference/continuity-equation-fluid-flow-doe-handbook'},
 POWER:{title:'Hydraulic Institute, Pump Curves, Eq. 1.B.3–5',url:'https://datatool.pumps.org/pump-fundamentals/pump-curves.html'},
 GN:{title:'NIST SP811 B.9, standaardzwaartekracht',url:'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9'},
 HI:{title:'Hydraulic Institute, Pump Principles',url:'https://datatool.pumps.org/pump-fundamentals/pump-principles.html'},
 SI:{title:'BIPM SI Brochure',url:'https://www.bipm.org/en/si-brochure-9'}
};
const def=(id,title,refs,formula,assumptions,fields,outputs,calculate)=>({id,title,category:'flow',version:c.VERSION,status:'accepted',acceptedCommit:'2a5a27cac7ef70796612497bbce9bcad8317ba6d',sourceRefs:refs.map(id=>({id,...src[id]})),formula,assumptions,fields,outputs,calculate,validationReportId:'phase-4-flow'});
const vout=[out('area','Doorsnede','m2'),out('v','Gemiddelde snelheid',null,'m/s'),out('re','Reynoldsgetal'),out('regime','Stromingsregime'),out('massFlow','Massastroom','kgs')];
const fout=[out('f','Darcy-wrijvingsfactor'),out('regime','Stromingsregime'),out('residual','Colebrook-rest'),out('iterations','Iteraties')];
const lossout=[...vout,out('f','Darcy-wrijvingsfactor'),out('rr','Relatieve ruwheid'),out('straight','Recht leidingverlies','kPad'),out('local','Lokaal verlies','kPad'),out('loss','Totaal verlies','kPad'),out('headLoss','Verlieshoogte',null,'m'),out('residual','Colebrook-rest'),out('iterations','Iteraties')];
const efficiency={...raw('efficiency','Pomprendement (%)'),factor:.01};
const density=fluid[0];
const pumpOut=[out('head','Opvoerhoogte',null,'m'),out('hydraulic','Hydraulisch vermogen','kW'),out('shaft','Benodigd asvermogen','kW'),out('pressureEquivalent','Drukequivalent totale hoogte','kPad')];
const abs=(id,label)=>n(id,label,'pressureAbsolute',['bara','kPaa','Paa','atma']);
const elevation=raw('elevation','Hoogteverschil (m, signed)');
const lossHead=raw('lossHead','Verlieshoogte (m)');
const entries=[
def('F01','Snelheid en Reynolds',['CONT','EPA','DOE'],'v = Q/A; Re = ρvD/μ',general,[q,d,...fluid,confirm],vout,c.velocity),
def('F02','Darcy-wrijvingsfactor',['EPA','CW'],'f = 64/Re of 1/√f = −2 log₁₀(ε/(3,7D)+2,51/(Re√f))',general+' Overgang 2000–4000 inclusief onbepaald. Darcy, niet Fanning.',[raw('re','Reynoldsgetal'),raw('rr','Relatieve ruwheid ε/D'),confirm],fout,x=>{if(!x.confirmed)fail('context','Bevestig modelaannames.');return c.friction(x);}),
def('F03','Drukverlies in één leiding',['DOE','EPA','CW'],'Δp = (fL/D + K)ρv²/2',general+' K gebaseerd op lokale gemiddelde snelheid, toepasselijk voor dit regime.',[q,d,...fluid,length,roughness,k,kSource,confirm],lossout,c.pipeLoss),
def('F04-series','Leidingtraject in serie',['BER','DOE','EPA','CW','GN'],'p₁−p₂ = ΣΔp_verlies + ρgΣΔz + ρ(v₂²−v₁²)/2',general+' Alle segmenten hetzelfde debiet; K omvat overgangen op expliciet gekozen referentiesnelheid. Eindprofielterm verwaarloosbaar of α=1 geldig.',[q,...fluid,{id:'segments',label:'Segmenten in stroomrichting',type:'rows',min:1,max:20,fields:[d,length,roughness,k,kSource,elevation]},confirm],[out('loss','Onomkeerbare verliezen','kPad'),out('elevation','Totale stijging',null,'m'),out('staticPressure','Statische hoogtebijdrage','kPad'),out('velocityPressure','Snelheidsbijdrage','kPad'),out('pressureDifference','p in − p uit (signed)','kPad'),group('segments','Segmentresultaten',[out('segment','Segment'),out('v','Snelheid',null,'m/s'),out('re','Re'),out('f','Darcy f'),out('loss','Verlies','kPad')])],c.trajectory),
def('F04-velocity','Diameter bij gewenste snelheid',['CONT'],'D = √(4Q/(πv))','Volle ronde leiding; uitsluitend geometrische diameter, geen drukverlies- of normselectie.',[q,raw('targetVelocity','Gewenste snelheid (m/s)'),confirm],[out('d','Berekende binnendiameter','mm'),out('area','Doorsnede','m2'),out('v','Snelheid',null,'m/s')],c.diameter),
def('F04-loss','Diameter bij gewenst recht leidingverlies',['DOE','EPA','CW'],'Los Δp(D) = Δp_doel op binnen bracket.',general+' Alleen rechte uniforme leiding, K=0, ε vast, interval geheel in één regime.',[q,...fluid,length,roughness,n('targetLoss','Gewenst recht leidingverlies','pressureDifference',['kPad','Pad','bard']),n('minD','Minimum binnendiameter','length',['mm','m']),n('maxD','Maximum binnendiameter','length',['mm','m']),confirm],[out('d','Berekende binnendiameter','mm'),out('loss','Berekend verlies','kPad'),out('re','Re'),out('residual','Drukrest','Pad'),out('iterations','Iteraties')],c.diameterLoss),
def('F05-power','Pompvermogen bij bekende opvoerhoogte',['POWER','GN'],'P_h = ρgQH; P_as = P_h/η','Stationaire éénfasige onsamendrukbare vloeistof; H totale opvoerhoogte; η pomprendement, geen motor- of selectieadvies.',[q,density,raw('head','Totale opvoerhoogte (m)'),efficiency,confirm],pumpOut,c.pump),
def('F05-head','Opvoerhoogte uit energiebalans',['BER','POWER','GN'],'H = Δp/(ρg) + Δz + Δ(v²)/(2g) + h_loss','Stationair éénfasig; Δp = uit − in; α=1 geldig of profielterm verwaarloosbaar; verliezen niet dubbel tellen.',[q,density,n('dp','Statische druk uit − in','pressureDifference',['kPad','Pad','bard']),elevation,raw('velocityIn','Inlaatsnelheid (m/s)'),raw('velocityOut','Uitlaatsnelheid (m/s)'),lossHead,efficiency,confirm],pumpOut,c.pumpHead),
def('F06-tank','NPSHa vanaf tankoppervlak',['HI','BER','GN'],'NPSHa = (p_abs−p_v)/(ρg)+z−h_loss','Tankoppervlaksnelheid verwaarloosbaar; z = oppervlak minus NPSH-datum; totale zuigverliezen bij bedrijfspunt; dampdruk bij vloeistoftemperatuur. Geen NPSHr of vrijgave.',[density,abs('p','Absolute tankoppervlakdruk'),abs('pv','Absolute dampdruk'),elevation,lossHead,confirm],[out('npsha','Beschikbare NPSH',null,'m'),out('pressureHead','Druk boven dampdruk',null,'m'),out('elevation','Hoogtebijdrage',null,'m'),out('lossHead','Zuigverlies',null,'m')],c.npshTank),
def('F06-flange','NPSHa op zuigflens',['HI','GN'],'NPSHa = (p_abs−p_v)/(ρg)+v²/(2g)+z','Absolute statische flensdruk bij bedrijfspunt; z = flens minus NPSH-datum; geen extra verlies tussen meetpunt en flens. α=1 geldig. Geen NPSHr of vrijgave.',[density,abs('p','Absolute statische flensdruk'),abs('pv','Absolute dampdruk'),raw('v','Zuigsnelheid (m/s)'),elevation,confirm],[out('npsha','Beschikbare NPSH',null,'m'),out('pressureHead','Druk boven dampdruk',null,'m'),out('velocityHead','Snelheidshoogte',null,'m'),out('elevation','Hoogtebijdrage',null,'m')],c.npshFlange)
];
function freeze(value){if(value&&typeof value==='object'){for(const v of Object.values(value))freeze(v);Object.freeze(value);}return value;}
export const FLOW_METHODS=freeze([...entries,F08_METHOD]);
export const executeFlow=(id,raw)=>executeMethod(FLOW_METHODS,id,raw,'flow-warning');

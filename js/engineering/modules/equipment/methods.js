import * as c from './calculations.js';
import {executeMethod} from '../../method-adapter.js';
const n=(id,label,kind,units)=>({id,label,type:'number',kind,units});
const raw=(id,label)=>({id,label,type:'number'});
const txt=(id,label)=>({id,label,type:'text'});
const choice=(id,label,options)=>({id,label,type:'choice',options});
const check={id:'confirmed',label:'Bevestig de vermelde apparatuuraannames.',type:'check'};
const out=(id,label,unit=null,suffix='')=>({id,label,unit,suffix});
const src={
 CYL:{title:'MathWorld, Horizontal Cylindrical Segment',url:'https://mathworld.wolfram.com/HorizontalCylindricalSegment.html'},
 SPH:{title:'MathWorld, Spherical Cap',url:'https://mathworld.wolfram.com/SphericalCap.html'},
 RES:{title:'NYU Chemistry LibreTexts, CSTR residence time',url:'https://chem.libretexts.org/Courses/New_York_University/CHEM-UA_652%3A_Thermodynamics_and_Kinetics/01%3A_Lectures/1.23%3A_Continuously_stirred_tank_reactors'},
 MIX:{title:'BCcampus Hydrometallurgy, ch.7 Agitation',url:'https://pressbooks.bccampus.ca/hydrometallurgy/chapter/agitation/'},
 FIL:{title:'Laboratory cake filtration testing using constant rate (2013)',url:'https://www.sciencedirect.com/science/article/abs/pii/S0263876212004601'},
 CAKE:{title:'Parameter Estimation for Incompressible Cake Filtration (2019)',url:'https://onlinelibrary.wiley.com/doi/full/10.1002/ceat.201900511'},
 STOKES:{title:'Particle settling, Stokes relation (2025)',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11802780/'},
 STAT:{title:'Engineering Statics §7.9',url:'https://engineeringstatics.org/Chapter_07-fluid-statics.html'},
 SI:{title:'BIPM SI Brochure',url:'https://www.bipm.org/en/si-brochure-9'},
 DIM:{title:'DSPE Dimensionless numbers',url:'https://www.dspe.nl/knowledge/thermomechanics/chapter-2-in-depth/conduction-in-gasses/dimensionless-numbers/'},
 SH:{title:'Sherwood number review (2024)',url:'https://www.mdpi.com/1996-1073/17/17/4342'}
};
const def=(id,title,refs,formula,assumptions,fields,outputs,calculate)=>({id,title,category:'equipment',version:c.VERSION,status:'accepted',acceptedCommit:'b31298cf9e7670d7b37da4d44ff4cbe08f87645c',sourceRefs:refs.map(id=>({id,...src[id]})),formula,assumptions,fields:[...fields,check],outputs,calculate,validationReportId:'phase-6-methods'});
const l=(id,label)=>n(id,label,'length',['m','mm','cm','ft']);
const v=(id,label)=>n(id,label,'volume',['m3','L','mL']);
const time=(id,label)=>n(id,label,'time',['h','min','s','d']);
const q=n('q','Volumestroom','volumeFlow',['m3h','m3s','Lmin','Ls']);
const rho=n('rho','Dichtheid vloeistof/product','density',['kgm3','kgL']);
const mu=n('mu','Dynamische viscositeit','dynamicViscosity',['mPas','Pas','cP']);
const source=txt('source','Bron en geldigheid parameters');
const tankOut=[out('level','Vloeistofniveau','m'),out('volume','Vloeistofvolume','m3'),out('capacity','Geometrische inhoud','m3'),out('freeVolume','Geometrische vrije ruimte','m3'),{...out('fraction','Vulfractie'),factor:100,suffix:'%'},out('iterations','Iteraties'),out('residual','Volume-rest',null,'m³')];
const tankDefs=[
 ['rectangle','Rechthoekige tank',[l('length','Binnenlengte'),l('width','Binnenbreedte'),l('height','Binnenhoogte')]],
 ['vertical','Verticale cilindertank',[l('diameter','Binnendiameter'),l('height','Binnenhoogte')]],
 ['horizontal','Horizontale cilindertank',[l('diameter','Binnendiameter'),l('length','Cilinderlengte')]],
 ['sphere','Bolvormige tank',[l('diameter','Binnendiameter')]]
].map(([shape,title,fields])=>def('E01-'+shape,title,['CYL','SPH'],'V = V_geometrisch × vulfractie(h/H)','Interne exacte geometrie, vlakke koppen waar van toepassing, waterpas, niveau vanaf bodem. Geen gekalibreerde of veilige vulgrens.',[
 choice('solve','Bereken',[['volume','Volume bij niveau'],['level','Niveau bij volume']]),...fields,
 {...l('level','Vloeistofniveau'),when:['solve','volume']},{...v('volume','Vloeistofvolume'),when:['solve','level']}
],tankOut,x=>c.tank({...x,shape})));
const filter=[mu,n('dp','Positief drukverschil','pressureDifference',['kPad','Pad','bard']),raw('alpha','Specifieke koekweerstand (m/kg)'),raw('solids','Droge koekmassa per filtraatvolume (kg/m³)'),raw('rm','Mediumweerstand (1/m)'),source,v('volume','Filtraatvolume')];
const filterAssume='Constante druk, Newtoniaans filtraat, onsamendrukbare koek en constante parameters. c = droge koekmassa per filtraatvolume; bronwaarden geldig voor deze omstandigheden.';
const entries=[
 ...tankDefs,
 def('E02-residence','Gemiddelde verblijftijd',['RES'],'τ = V/Q','Stationair constant werkvolume en volumestroom; geen RTD- of kinetiekmodel.',[v('volume','Werkvolume'),q],[out('time','Gemiddelde verblijftijd','s')],c.residence),
 def('E02-batch','Gemiddelde batchcapaciteit',['RES','SI'],'m = ρV; ṁ = m η/t_cycle','Werkvolume is netto productvolume per batch; cyclustijd inclusief reinigen en overige stappen; beschikbaarheidsfractie buiten deze cyclus, geen dubbele correctie.',[v('volume','Netto productvolume'),rho,time('cycle','Volledige cyclustijd'),{...raw('uptime','Beschikbaarheid (%)'),factor:.01}],[out('mass','Productmassa per batch','kg'),out('rate','Gemiddelde productcapaciteit','kgh'),out('cyclesPerDay','Gemiddelde cycli per dag')],c.batch),
 def('E03','Roerdervermogen',['MIX'],'P = Np ρ N³ D⁵','Vloeistof, Np geldig voor exacte impeller, tank, baffling en Reynoldsgebied; geen motor- of schaalvergrotingsselectie.',[rho,mu,l('diameter','Roerderdiameter'),raw('speedRpm','Toerental (rpm)'),raw('np','Vermogensgetal Np'),source],[out('re','Roerder-Reynolds'),out('power','Roerdervermogen','kW'),out('tipSpeed','Tipsnelheid',null,'m/s')],c.mixing),
 def('E04','Constante-drukfiltratie',['FIL','CAKE'],'t = μ/Δp [αc(V/A)²/2 + Rm V/A]',filterAssume,[...filter,n('area','Filteroppervlak','area',['m2','cm2','ft2'])],[out('time','Filtratietijd','s'),out('finalFlow','Einddebiet','Lmin'),out('resistance','Eindweerstand',null,'1/m')],c.filtration),
 def('E05','Bezinksnelheid Stokes',['STOKES'],'v = g(ρp−ρ)d²/(18μ)','Geïsoleerde zwaardere bol in rustige Newtoniaanse vloeistof; geen wandeffect of hindered settling; alleen deeltjes-Re ≤ 0,1. Tijd vanaf terminale snelheid.',[rho,mu,n('particleDensity','Deeltjesdichtheid','density',['kgm3','kgL']),n('diameter','Deeltjesdiameter','length',['mm','m','cm']),l('height','Bezinkafstand')],[out('velocity','Terminale bezinksnelheid',null,'m/s'),out('re','Deeltjes-Reynolds'),out('time','Bezinktijd','s')],c.settling),
 def('E06-volume','Benodigd werkvolume',['RES'],'V = Q τ','Stationaire volumestroom en gewenste gemiddelde verblijftijd. Geen nominale, veilige of constructieve tankdimensionering.',[q,time('time','Gewenste verblijftijd')],[out('volume','Benodigd werkvolume','m3')],c.sizeVolume),
 def('E06-filter','Benodigd filteroppervlak',['FIL','CAKE'],'Inverse constante-drukfiltratie',filterAssume+' Alleen filtratietijd, geen cyclustijd of veiligheidsfactor.',[...filter,time('time','Beschikbare filtratietijd')],[out('area','Benodigd filteroppervlak','m2'),out('time','Berekende filtratietijd','s'),out('residual','Tijdrest',null,'s')],c.filterArea),
 def('X01-hydro','Hydrostatische druk',['STAT'],'Δp = ρgh; p = p_oppervlak + Δp','Statische vloeistof met constante dichtheid, diepte vanaf oppervlak; standaard g, geen drukvatberekening.',[rho,l('height','Diepte onder oppervlak'),n('surfacePressure','Absolute oppervlaktedruk','pressureAbsolute',['kPaa','bara','Paa'])],[out('dp','Hydrostatisch drukverschil','kPad'),out('pressure','Absolute druk op diepte','kPaa')],c.hydrostatic),
 def('X01-energy','Energieverbruik en kosten',['SI'],'E = P t; kosten = E(kWh) × tarief','Werkelijk afgenomen constant vermogen, niet hydraulisch/thermisch vermogen tenzij dit de afgenomen energie is. Tarief expliciet EUR/kWh; geen toeslagen of piektarieven.',[n('power','Afgenomen vermogen','power',['kW','W','MW']),time('time','Bedrijfsduur'),raw('tariff','Energietarief (EUR/kWh)')],[out('energy','Energieverbruik','kWh'),out('cost','Variabele energiekosten',null,'EUR')],c.energyCost),
 def('X02','Dimensieloze transportgetallen',['DIM','SH'],'Re, Pr, Nu, Pe_h, Sc, Sh, Pe_m','Dezelfde karakteristieke lengte en snelheid; toepasselijke stofeigenschappen en filmcoëfficiënten zelf opgeven. Definities, geen correlatie.',[rho,mu,l('length','Karakteristieke lengte'),raw('velocity','Snelheid (m/s)'),n('cp','Soortelijke warmte','specificHeat',['kJkgK','JkgK']),raw('k','Warmtegeleiding (W/(m·K))'),n('h','Warmtefilmcoëfficiënt','heatTransfer',['Wm2K','kWm2K']),raw('diffusivity','Massadiffusiviteit (m²/s)'),raw('km','Massafilmcoëfficiënt (m/s)')],[out('re','Reynolds'),out('pr','Prandtl'),out('nu','Nusselt'),out('peHeat','Péclet warmte'),out('sc','Schmidt'),out('sh','Sherwood'),out('peMass','Péclet massa')],c.dimensionless)
];
function freeze(value){if(value&&typeof value==='object'){for(const v of Object.values(value))freeze(v);Object.freeze(value);}return value;}
export const EQUIPMENT_METHODS=freeze(entries);
export const executeEquipment=(id,raw)=>executeMethod(EQUIPMENT_METHODS,id,raw,'equipment-warning');

import * as c from './calculations.js';
import {executeMethod} from '../../method-adapter.js';
const n=(id,label,kind,units)=>({id,label,type:'number',kind,units});
const raw=(id,label)=>({id,label,type:'number'});
const txt=(id,label)=>({id,label,type:'text'});
const choice=(id,label,options)=>({id,label,type:'choice',options});
const check={id:'confirmed',label:'Bevestig de vermelde warmteoverdrachtsaannames.',type:'check'};
const out=(id,label,unit=null,suffix='')=>({id,label,unit,suffix});
const group=(id,label,columns)=>({id,label,columns});
const src={
 COND:{title:'DOE-HDBK-1012/2-92, conduction Eq. 2-4/2-5',url:'https://engineeringlibrary.org/reference/conduction-heat-transfer-doe-handbook'},
 CONV:{title:'DOE-HDBK-1012/2-92, convection',url:'https://engineeringlibrary.org/reference/convection-heat-transfer-doe-handbook'},
 RAD:{title:'DOE-HDBK-1012/2-92, radiation',url:'https://engineeringlibrary.org/reference/radiant-heat-transfer-doe-handbook'},
 SIGMA:{title:'NIST CODATA 2022, Stefan-Boltzmann',url:'https://physics.nist.gov/cgi-bin/cuu/Value?sigma%7Csearch_for=stefan+boltzmann'},
 HX:{title:'DOE-HDBK-1012/2-92, heat exchangers',url:'https://engineeringlibrary.org/reference/heat-exchangers-heat-transfer-doe-handbook'},
 ASH:{title:'ASHRAE Fundamentals 2025 SI ch.4, thermal resistance; Eq.12–13, 44–50, Table 10',url:'https://handbook.ashrae.org/handbooks/F25/SI/f25_ch04/f25_ch04_si.aspx'}
};
const def=(id,title,refs,formula,assumptions,fields,outputs,calculate)=>({id,title,category:'heat',version:c.VERSION,status:'accepted',acceptedCommit:'87882186c9c424587da51a274ad45cdf8d2ab258',sourceRefs:refs.map(id=>({id,...src[id]})),formula,assumptions,fields:[...fields,check],outputs,calculate,validationReportId:'phase-5-heat'});
const t=(id,label)=>n(id,label,'temperatureAbsolute',['C','K','F']);
const temps=[t('t1','Temperatuur zijde 1'),t('t2','Temperatuur zijde 2')];
const area=n('area','Warmteoverdrachtsoppervlak','area',['m2','cm2','ft2']);
const len=(id,label)=>n(id,label,'length',['mm','m','cm','in']);
const length=n('length','Cilinderlengte','length',['m','mm','ft']);
const k=raw('k','Warmtegeleidingscoëfficiënt k (W/(m·K))');
const h=(id,label)=>n(id,label,'heatTransfer',['Wm2K','kWm2K','BTUithft2F']);
const ui=h('u','Overall U');
const duty=out('duty','Warmtevermogen (1 → 2)','kW');
const transfer=[duty,out('resistance','Thermische weerstand',null,'K/W'),out('ua','Thermische conductantie UA',null,'W/K')];
const flux=out('flux','Warmtestroomdichtheid',null,'W/m²');
const common='Stationair, constante eigenschappen, alleen opgegeven warmtetransport; positief van zijde 1 naar zijde 2.';
const config=choice('configuration','Stromingsconfiguratie',[['counter','Tegenstroom'],['parallel','Gelijkstroom']]);
const terminal=[choice('configuration','Stromingsconfiguratie',[...config.options,['corrected','Gecorrigeerde tegenstroombasis']]),t('hotIn','Warme inlaat'),t('hotOut','Warme uitlaat'),t('coldIn','Koude inlaat'),t('coldOut','Koude uitlaat'),{...raw('factor','Correctiefactor F (0–1)'),when:['configuration','corrected']},{...txt('factorSource','Bron en geldigheid correctiefactor'),when:['configuration','corrected']},ui];
const lout=[out('dt1','Terminaal verschil 1','dK'),out('dt2','Terminaal verschil 2','dK'),out('lmtd','LMTD','dK'),out('factor','Correctiefactor F'),out('correctedLmtd','Gecorrigeerde LMTD','dK')];
const hx='Stationair, constante U, geen warmteverlies; warme stroom koelt af, koude warmt op; positieve lokale terminale verschillen. U en A op dezelfde basis. Controleer energiebalans en haalbaarheid apart; bij gecorrigeerde basis F uit toepasselijke bron.';
const films=[h('hi','Binnenfilm h'),h('ho','Buitenfilm h'),raw('rfi','Vervuilingsweerstand binnen (m²·K/W)'),raw('rfo','Vervuilingsweerstand buiten (m²·K/W)')];
const layers={id:'layers',type:'rows',label:'Lagen van zijde 1 naar 2',min:1,max:20,fields:[len('thickness','Laagdikte'),k]};
const networkOut=[...transfer,out('innerArea','Binnen-/zijde 1 oppervlak','m2'),out('outerArea','Buiten-/zijde 2 oppervlak','m2'),out('ui','U op binnenbasis','Wm2K'),out('uo','U op buitenbasis','Wm2K'),group('drops','Weerstanden in volgorde (film, fouling, lagen, fouling, film)',[out('part','Volgnummer'),out('resistance','Weerstand',null,'K/W'),out('deltaT','Temperatuurval','dK')])];
const networkAssume=common+' 1D, geen eind- of contactverliezen behalve expliciete fouling; films en fouling op eigen oppervlaktebasis.';
const ri=len('ri','Binnenstraal'),ro=len('ro','Buitenstraal');
const insulation=[len('wallThickness','Wanddikte'),raw('wallK','Wand k (W/(m·K))'),len('insulationThickness','Isolatiedikte'),raw('insulationK','Isolatie k (W/(m·K))')];
const insout=[out('bareDuty','Warmtevermogen zonder isolatie','kW'),out('insulatedDuty','Warmtevermogen met isolatie','kW'),out('reduction','Afname absolute warmtestroom','kW'),{...out('relative','Relatieve afname'),factor:100,suffix:'%'},out('uaBare','UA zonder isolatie',null,'W/K'),out('uaInsulated','UA met isolatie',null,'W/K')];
const insAssume=networkAssume+' Zelfde temperaturen, constante k en h vóór/na isolatie. Straling alleen via geldige effectieve h; geen afzonderlijk stralingsmodel.';
const ntuOut=[out('ntu','NTU'),out('cr','Capaciteitsverhouding Cr'),{...out('effectiveness','Effectiviteit'),factor:100,suffix:'%'},{...out('limit','Asymptotische effectiviteitsgrens'),factor:100,suffix:'%'}];
const ntuAssume='Twee enkelpassige stromen, constante U en warmtecapaciteitsstromen, geen warmteverlies. Alleen gelijkstroom/tegenstroom.';
const cp=(id,label)=>n(id,label,'specificHeat',['kJkgK','JkgK']);
const flow=(id,label)=>n(id,label,'massFlow',['kgs','kgh','th','lbh']);
const mass=n('mass','Massa lichaam','mass',['kg','g','t','lbm']);
const initial=t('initial','Begintemperatuur'),target=t('target','Doeltemperatuur'),ambient=t('ambient','Omgevingstemperatuur');
const lumpedFields=[mass,cp('cp','Soortelijke warmte'),area,h('h','Oppervlaktefilm h'),n('volume','Lichaamsvolume','volume',['m3','L','mL']),k,initial,ambient];
const lumpedOut=[out('biot','Biotgetal'),out('lc','Karakteristieke lengte V/A','m'),out('tau','Tijdconstante','s'),out('ua','UA',null,'W/K'),out('capacity','Warmtecapaciteit',null,'J/K'),out('heat','Netto warmte naar lichaam','kJ')];
const lumpedAssume='Uniforme begintemperatuur; vaste omgeving, h, k en cp, volume en massa consistent, geen warmtegeneratie of faseovergang. Alleen homogeen lumped model bij Bi ≤ 0,1.';
const entries=[
def('H01-flat','Warmtegeleiding vlakke wand',['COND'],'Q = kA(T₁−T₂)/L',common+' Vlakke wand, één richting.',[area,len('thickness','Wanddikte'),k,...temps],[...transfer,flux],c.conduction),
def('H01-cylinder','Radiale warmtegeleiding',['COND'],'R = ln(rₒ/rᵢ)/(2πkL)',common+' Holle cilinder, radiaal, zonder eindverliezen.',[ri,ro,length,k,...temps],[...transfer,out('innerArea','Binnenoppervlak','m2'),out('outerArea','Buitenoppervlak','m2')],c.conductionCylinder),
def('H01-convection','Convectieve warmteoverdracht',['CONV'],'Q = hA(T₁−T₂)',common+' T₁ oppervlak, T₂ bulk; h toepasselijk door gebruiker.',[area,h('h','Filmcoëfficiënt h'),...temps],[...transfer,flux],c.convection),
def('H01-radiation','Straling naar grote zwarte omgeving',['RAD','SIGMA'],'Q = εσA(T₁⁴−T₂⁴)',common+' Grijs diffuus oppervlak volledig omsloten door grote isotherme zwarte omgeving (zichtfactor 1), niet-deelnemend medium, absolute temperatuur.',[area,{...raw('emissivity','Emissiviteit (0–1)')},...temps],[duty,flux,out('viewFactor','Zichtfactor')],c.radiation),
def('H02-duty','LMTD en warmtevermogen',['HX','ASH'],'Q = U A F ΔTlm',hx,[...terminal,area],[...lout,duty],c.lmtdDuty),
def('H02-area','LMTD en benodigd oppervlak',['HX','ASH'],'A = Q/(U F ΔTlm)',hx,[...terminal,n('duty','Gewenst positief warmtevermogen','power',['kW','W','MW'])],[...lout,out('area','Benodigd oppervlak','m2')],c.lmtdArea),
def('H03-flat','Overall U vlakke wand',['COND','ASH'],'R = ΣRᵢ; UA = 1/R; U = UA/A',networkAssume,[area,...films,layers,...temps],networkOut,c.overallFlat),
def('H03-cylinder','Overall U concentrische cilinder',['COND','ASH'],'R = ΣRᵢ; UᵢAᵢ = UₒAₒ = 1/R',networkAssume,[ri,length,...films,layers,...temps],[...networkOut,out('outerRadius','Buitenstraal','mm')],c.overallCylinder),
def('H04-effectiveness','NTU-effectiviteit',['ASH'],'ε = f(NTU, Cr)',ntuAssume+' Cr=0 is uitsluitend wiskundige limiet, geen faseovergangsmodel.',[config,raw('ntu','NTU'),raw('cr','Cr (0–1)')],ntuOut,c.effectiveness),
def('H04-rating','NTU warmtewisselaarprestatie',['ASH'],'NTU = UA/Cmin; Q = εCmin(Tᵢ,h−Tᵢ,c)',ntuAssume+' Beide massastromen en cp positief en eindig; geen faseovergang.',[config,ui,area,flow('hotFlow','Warme massastroom'),cp('hotCp','Warme cp'),flow('coldFlow','Koude massastroom'),cp('coldCp','Koude cp'),t('hotIn','Warme inlaat'),t('coldIn','Koude inlaat')],[...ntuOut,out('ch','Warme warmtecapaciteitsstroom',null,'W/K'),out('cc','Koude warmtecapaciteitsstroom',null,'W/K'),out('ua','UA',null,'W/K'),out('duty','Warmtevermogen','kW'),out('hotOut','Warme uitlaat','C'),out('coldOut','Koude uitlaat','C'),out('residualHot','Energierest warm','W'),out('residualCold','Energierest koud','W')],c.ntuRating),
def('H05-flat','Isolatie vlakke wand',['COND','ASH'],'Vergelijk R zonder/met isolatielaag',insAssume,[area,...films,...insulation,...temps],insout,c.insulationFlat),
def('H05-cylinder','Isolatie cilindrische wand',['COND','ASH'],'R radiaal; rcrit = kins/hₒ',insAssume+' Kritische straal alleen voor constante buitenfilm, zonder radiusafhankelijke fouling.',[ri,length,...films,...insulation,...temps],[...insout,out('criticalRadius','Kritische straal (ideaal zonder buitenfouling)','mm'),out('outerRadiusBare','Buitenstraal kaal','mm'),out('outerRadius','Buitenstraal geïsoleerd','mm')],c.insulationCylinder),
def('H06-power','Opwarm-/afkoeltijd bij netto vermogen',['ASH'],'t = m cp (Tf−T0)/Pnet','Uniforme batch, constant werkelijk netto vermogen (signed), constante cp, geen andere effecten of faseovergang.',[mass,cp('cp','Soortelijke warmte'),initial,target,n('power','Netto vermogen naar lichaam','power',['kW','W','MW'])],[out('heat','Netto warmte naar lichaam','kJ'),out('time','Benodigde tijd','s')],c.constantPowerTime),
def('H06-time','Lumped opwarm-/afkoeltijd',['ASH'],'t = τ ln(|T0−T∞|/|Tf−T∞|)',lumpedAssume+' Omgevingstemperatuur alleen asymptotisch bereikbaar.',[...lumpedFields,target],[...lumpedOut,out('time','Benodigde tijd','s')],c.lumpedTime),
def('H06-temperature','Lumped temperatuur na tijd',['ASH'],'T = T∞ + (T0−T∞) exp(−t/τ)',lumpedAssume,[...lumpedFields,n('time','Verstreken tijd','time',['s','min','h'])],[...lumpedOut,out('temperature','Temperatuur na tijd','C')],c.lumpedTemperature)
];
function freeze(value){if(value&&typeof value==='object'){for(const v of Object.values(value))freeze(v);Object.freeze(value);}return value;}
export const HEAT_METHODS=freeze(entries);
export const executeHeat=(id,raw)=>executeMethod(HEAT_METHODS,id,raw,'heat-warning');

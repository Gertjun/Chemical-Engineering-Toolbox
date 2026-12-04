# Modulecatalogus en prioriteit
Voorstel, geen vrijgegeven methoden. Scores 1 (laag)–5 (hoog): V dagelijkse praktische waarde; C ontwikkelcomplexiteit; R validatierisico (incl. gevolg van verkeerde interpretatie). A = eerste bruikbare tranche, B = vervolg basis, C = afzonderlijke geavanceerde poort. Prioriteit op afhankelijkheid en risico, niet blind op rang; indicatief V*2-C-R als beslisondersteuning. Bron-ID's: SOURCES.md. Elk item krijgt later eigen methode-ID, versie, bronparagraaf, testset, geldigheidsgebied. Gecombineerde rijen worden bij implementatie opgesplitst in afzonderlijke methoden.

| ID | Module | V/C/R | Tranche | Benodigde invoer / methode | Onafhankelijke toets / grens |
|---|---|---|---|---|---|
| U01 | Massa, volume, dichtheid | 5/1/1 | A | eenheden; rho=m/V | SI-factoren, inverse; dichtheid vereist bij massa-volume |
| U02 | Druk, temperatuur, energie | 5/2/2 | A | SI-factor, offset, p_ref | 0 °C=273.15 K; verschil apart; gauge vereist referentie |
| U03 | Massa- en volumestromen | 5/1/1 | A | tijd, dichtheid bij omzetting | inverse en nul; geen stilzwijgende rho |
| U04 | Dynamische/kinematische viscositeit | 5/1/2 | A | mu, rho, nu=mu/rho | 1 cP=0.001 Pa s; rho>0 |
| U05 | Concentratie | 5/3/3 | A | massa/volume, molmassa, rho, basis | mg/L versus ppm massafractie; ontbrekende context blokkeren |
| U06 | Molaire grootheden | 5/2/2 | A | hoeveelheid, molmassa, samenstelling | massamol-inverse, fracties sluiten |
| U07 | Warmteoverdrachtscoëfficiënt | 4/1/1 | A | W/(m² K), imperiale factor | SI/NIST; verschiltemperatuur |
| U08 | SI/imperiaal | 5/2/2 | A | expliciete US/UK gallon, lbm/lbf, BTU-definitie | exacte factoren en roundtrip |
| U09 | Normaal/standaard/werkelijk gasvolume | 5/3/4 | A | p_abs,T_abs,Z, referentiecondities, vochtbasis | n-invariant; expliciet ideaal indien Z=1; geen universeel Nm³ |
| B01 | Algemene massa- en componentbalansen | 5/2/2 | A | debieten, fracties, accumulatie | behoud, residual; steady/transient onderscheiden |
| B02 | Mengen/verdunnen/concentratie | 5/2/2 | A | streams, fracties, rho indien nodig | componentbehoud; volumeadditiviteit niet standaard |
| B03 | Vocht/droge stof | 5/1/2 | A | natte/droge basis | 20% nat=25% droog; 100% nat singulariteit |
| B04 | Molaire samenstellingen | 5/2/2 | A | molmassa's, massafracties | sluiting, inverse |
| B05 | Reactiestoichiometrie | 5/3/3 | B | gebalanceerde stoichiometrie, feed | elementbehoud, limiterende component; geen kinetiek |
| B06 | Conversie/selectiviteit/opbrengst | 5/2/3 | B | expliciete mol-/massabasis, reactie | limiting reagent, nulnoemers; definities niet verwisselen |
| B07 | Recirculatie/purge/bypass | 4/4/3 | B | splitter, recycle, reactie, feeds | lineair analytisch referentiegeval; singulariteit, residual |
| B08 | Sensibele/latente warmte | 5/2/3 | A | massa/debiet, cp, dT, latent h | Q=m cp dT; faseovergang apart, cp geldig |
| B09 | Verwarmings-/koelvermogen | 5/2/2 | A | warmte, tijd/debiet, rendement | dimensie en energiebalans; tekenconventie |
| F01 | Stroomsnelheid/Re | 5/1/2 | A | Q,D,rho,mu | analytisch; interne diameter, Newtoniaans |
| F02 | Laminar/turbulent, Darcy factor | 5/3/3 | A | Re, epsilon/D; 64/Re of Colebrook | onafhankelijk solver, residual; overgang expliciet onbepaald |
| F03 | Darcy-Weisbach/lokale verliezen | 5/2/3 | A | L,D,v,rho,f,K | analytisch laminar; K gebruikersinvoer met herkomst; Darcy ≠ Fanning |
| F04 | Diameter/traject | 5/3/3 | B | segmenten, z, K, gewenste Q/v/dP | omgekeerde berekening, monotoniciteit; serie, geen generiek netwerk |
| F05 | Pompvermogen/opvoerhoogte | 5/2/3 | B | rho,g,Q,H,eta, hoogte | hydraulisch vermogen rho g Q H; eta in (0,1] |
| F06 | NPSH beschikbaar | 5/3/4 | B | absolute druk, dampdruk, hoogte, verliezen | Bernoulli controle; NPSHr fabrikant, geen automatische vrijgave |
| F07 | Regelklep | 4/4/5 | C | Kv/Cv, rho, p1/p2, fabrikantfactoren | IEC/fabrikantvoorbeelden, niet-gechokte vloeistof eerst; geen cavitatieclaim |
| F08 | Samendrukbare stroming | 4/5/5 | C | EOS, T,p, gamma, geometrie | onafhankelijke analytische limiet; choked/heat transfer aparte domeinen |
| H01 | Geleiding/convectie/straling | 5/2/3 | A | k,A,L,h,epsilon,T_abs | Fourier/Newton/Stefan-Boltzmann; geometrie/zichtfactor expliciet |
| H02 | LMTD/opervlakte | 5/2/3 | A | terminal T's, Q,U, correctiefactor | gelijke dT limiet, temperatuurkruis blokkeren |
| H03 | Overall U | 5/3/3 | B | filmcoëfficiënten, wand, fouling, referentieoppervlak | vlak/cilinder analytisch; oppervlaktebasis expliciet |
| H04 | NTU-effectiviteit | 4/3/3 | B | UA,C_min,C_max, stromingsconfiguratie | Cr→0/1, NTU→0; alleen geïmplementeerde configuraties |
| H05 | Isolatie | 4/3/3 | B | geometrie, k, h, T | weerstandsnetwerk; constante k/h eerste scope |
| H06 | Opwarm-/afkoeltijd | 5/3/3 | B | massa,cp,vermogen of UA, omgeving | lumped analytische oplossing; Biot/aanname homogeen |
| H07 | Stoom/condensaat | 5/4/4 | C | p/T/x, h, massastroom | IF97-regio's, verzadiging; h-referentie consistent |
| T01 | Ideale gaswet | 5/1/2 | A | p_abs,T,n,V | PV=nRT, inverse; geen claim ideale geldigheid nabij fasegrens |
| T02 | Reële gasmodellen | 4/5/5 | C | Tc,Pc,omega,mixregels | EOS-benchmarks, wortelselectie; geen ongevalideerde mengsels |
| T03 | Dampdruk/Antoine | 5/2/4 | B | stof-ID,A/B/C,logbasis,eenheden,T-range | NIST bronpunten; geen extrapolatie |
| T04 | Dichtheid/viscositeit/cp/enthalpie | 5/4/4 | B/C | stof, fase,T,p, dataset of invoer | bronpunten, onzekerheid, referentiestaat; user values eerst |
| T05 | Mengseleigenschappen | 4/4/4 | C | componenten, basis, expliciete mixing rule | zuivere limieten, externe data; niet universeel lineair |
| T06 | Fase-evenwichten | 4/5/5 | C | model, p/T, samenstelling, interactieparameters | bubble/dew/flash, massaresidual; idealiteit of EOS expliciet |
| T07 | Psychrometrie | 4/3/4 | B/C | T,p,RH of andere onafhankelijke combinatie | referentiepunten, verzadiging; geen oververzadiging |
| T08 | Stoomtabellen/water | 5/5/5 | C | IF97, regio, p/T of p/x | officiële verificatiepunten per regio; aparte transportcorrelaties |
| E01 | Tankvolume/niveau | 5/2/2 | A | verticale/horizontale cilinder, bol, rechthoek; later koppen | 0/half/vol, monotoniciteit/inverse; geen nominale capaciteit |
| E02 | Verblijftijd/batchcapaciteit | 5/2/2 | A | werkvolume,Q,cyclustijd, uptime expliciet | V/Q, massabehoud; geen planningoptimalisatie |
| E03 | Mengvermogen | 4/3/4 | B | rho,N,D,Np, geometrie | P=Np rho N³D⁵; Np gebruikerbron, geen universele curve |
| E04 | Filtratie | 4/3/4 | B | oppervlak, weerstand, mu, dP, koekdata | Darcy/constante dP referentie; geen extrapolatie |
| E05 | Bezinking | 4/3/4 | B | deeltje, rho,mu,g | Stokes, Re-controle; alleen dilute, bolvormig |
| E06 | Eenvoudige dimensionering | 4/3/4 | B | gevraagde capaciteit, relevante inputs | inverse van vrijgegeven methode; geen constructieve dimensionering |
| S01 | Beschrijvende statistiek | 5/2/2 | A | data, missing beleid, populatie/steekproef | NIST StRD, constante data, numerieke schaal |
| S02 | Lineaire regressie/interpolatie | 5/3/3 | B | x,y, units, range | StRD, lineair analytisch; extrapolatie blokkeren standaard |
| S03 | Niet-lineaire regressie/curve fitting | 4/5/4 | C | beperkt model, bounds, init | StRD, singulariteit, multistart/convergentie |
| S04 | Meetonzekerheid/foutpropagatie | 5/3/4 | B | u_i, correlaties, gevoeligheden | JCGM analytische voorbeelden; covariantie verplicht bij correlatie |
| S05 | Cp/Cpk | 5/3/4 | B | specs, subgroepen, sigma-estimator, stabiliteit | NIST; geen capability-claim zonder stabiliteitsbewijs |
| S06 | Regelkaarten | 5/3/3 | B | tijdvolgorde, subgroepen | I-MR/Xbar-R eerst; vaste baseline en regelset |
| S07 | CSV/handmatige invoer | 5/3/3 | A/B | delimiter, decimalen, kolomunits, preview | synthetische fixtures; ontbrekend/ambigue data blokkeren |
| W01 | Favorieten/opgeslagen berekeningen/templates | 5/3/3 | B | methoden, snapshots, user labels | offline sync en conflict, schema |
| W02 | Projecten/notities/historie | 5/3/3 | B | IDs, immutable revisions | twee-apparaatmerge, verwijderingen, restore |
| W03 | Scenariovergelijking/grafieken | 5/3/3 | B | inputs/outputs met semantische units | gelijke basis/methode; verschillen markeren |
| W04 | Export | 5/3/3 | B | snapshot/formules/bron | reproduceerbaar rapport, CSV injectie preventie; plaintext waarschuwing |
| X01 | Hydrostatica, pomp-/warmte-energie en energiekosten | 4/2/2 | B | rho,g,h; tijd, tarief | analytische checks; kosten geen impliciete tarieven |
| X02 | Dimensieloze getallen Pr, Nu, Pe, Sc, Sh | 4/2/3 | B | stofeigenschappen en schaal | dimensieloos, correlatiecontext; geen generieke correlatie |
| X03 | pH/zuur-base en geleidbaarheid | 3/4/5 | C/backlog | activiteiten, temperatuur, evenwicht | alleen afzonderlijke acceptatie, geen generiek titratiemodel |
| X04 | PSV, drukvatwand, explosie/ATEX, SIL, runaway, wettelijke compliance | 2/5/5 | buiten scope | vereist professionele ontwerp-/standaarddata | geen calculator of impliciete geschiktheid |

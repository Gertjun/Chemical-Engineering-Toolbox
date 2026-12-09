# T08 — afgebakende bronpoort-reviewkandidaat

6 december 2026. **Status: voorstel voor onafhankelijke bronpoortbeoordeling, geen productie-implementatie of methodeacceptatie.** Uitgangspunt ET-D16–20 en WP9.1a (7 IE), V9-01, [T08-SPEC](T08-SPEC.md), [IF97-PREFLIGHT](IF97-PREFLIGHT.md), [VALIDATION](VALIDATION.md). Historische ontwerpteksten blijven zichtbaar; onderstaande keuzes zijn voorgesteld ter aftekening, niet een stilzwijgende wijziging van de eisen.

## Voorgestelde implementatieroute

Gebruik de lokale pure analytische R1/R2 Gibbs-evaluatie en R4 Eq.30/31 met gegarandeerde naar buiten gerichte fixed-point-intervallen, scheiding van numerieke engine, broncoëfficiënten, router en SI-interface. Voor p,x en Ts(p) directe Eq.31 met interne intervaltemperatuur, bewezen domein en forward residual (ook na afronden van Ts); niet de eerdere binary64-bisectie. De exacte canonieke p-eindpunten zijn afzonderlijke gevallen met de bijbehorende decimale T-eindpunten. Exact match op vier aangewezen binary64 T-grensconstanten betekent de bijbehorende decimale brongrens; andere temperaturen niet snappen. Bij inwendige druk kan afgeronde Ts gelijk zijn aan de weergegeven grenstemperatuur zonder wijziging van de status. Houd p en interne T vast voor de eigenschapsevaluatie. T,x gebruikt interne Eq.30-druk. Geen onbewijsbare uitvoer, clamp of extrapolatie. Dit voorstel concretiseert de inversevoorwaarden uit T08-SPEC; de eerdere strikt-inwendige afgeronde temperatuurvoorwaarde conflicteert met correct afronden (T08-R03) en mag alleen na expliciete review worden vervangen door een strikt inwendig intern interval.

## Scope en output

p,T: 1–100000000 Pa absoluut (100 MPa bovengrens), T=273.16–1073.15 K; geaccepteerde begrenzing van R1/R2 volgens T08-SPEC met numerieke guard, geen R3/R5/metastabiel/ijs. Vermijd het label 'damp' voor alle R2-toestanden. Ts/ps en quality uitsluitend 273.16–623.15 K en bijbehorende canonieke drukgrenzen; x massafractie [0,1]. Outputs en dimensies: v m³/kg, rho kg/m³, h/u J/kg, s/cp J/(kg K); voor quality geen cp/cv/w. h/u/s op IF97-referentie. p/h-inverse was optioneel en is niet in deze eerste kandidaatroute; geen claim van levering daarvan. Geen transport, fysieke installatievrijgave of veiligheidskritische certificering.

V9-01 blijft letterlijk van kracht: officiële celtolerantie, onafhankelijke 1e-8 rtol op goed geconditioneerde extra punten, bestaande fixture-specifieke near-zero-budgetten, exacte status, afzonderlijke modelonzekerheid. Correct afgeronde output alleen als volledige omhulling in één dyadische afrondingscel past. Bij nulomvattend niet-puntinterval of subnormaal/niet-eindig resultaat diagnose in de ontwerpproef; productiedomein en subnormaalcontract onafhankelijk beoordelen. Geen willekeurige absolute tolerantie. Per-output fysische band: v/rho/cp strikt positief; h/u/s getekend; T/p/x volgens variant. Numerieke uitvoerrange minimaal eindige, bewezen representabele waarden; verdere brongebonden eindige envelope en negatieven expliciet voor productie vastleggen, niet afleiden uit enkele maxima van fixtures. Geen nieuwe modelaccuratesseclaim uit verificatietabellen.

## Traceerbaar bewijs en open punten

| Onderdeel | Bewijs | Status bij voorbereiding |
|---|---|---|
| Primaire bron, rechten | IAPWS R7-97(2012), officiële PDF SHA-256 c92f887e989cbf074af1fa982083dc54195d57691eab4fbc950ef6098d4cf1f4, 406950 bytes, cover en tabellen volgens IF97-PREFLIGHT | eerder gedocumenteerd; geen herdownload in deze cyclus |
| Coëfficiënten | twee visuele transcripties, 99 termen/262 velden; referentieblob 32b49d37ddf6f92b2f306d0ccd4e1d8438100bb0 | dezelfde AI-uitvoerder; onafhankelijke inhoudsreview en hash van toekomstige productiecoëfficiënten open |
| Dimensies | IF97-PREFLIGHT: dimensionele Gibbs-afgeleiden, SI en qualityregels | afgeleid; onafhankelijke review |
| Onafhankelijke fixtures | bevroren manifest blob 342e56fda3d7181cd190b6f80407b7c078a3665f, generatorversies en SHA-256 daarin; 53 positieve/negatieve cases | aanwezig; geen herleiding uit toekomstige productiekern |
| §10.2 consistentie | 9 Maxwell-punten/27 vergelijkingen, bestaande bronlimieten | eerder lokaal bewijs, geen globale modelclaim |
| Router en inverse | 1400 R4- en 961 B23-intervallen; 1258 eerdere Eq.31-punten; 84 nieuwe grens/status- en 256 nieuwe inverseproeven | proefbewijs; B23-guardburen algebraïsche self-check; volledige onafhankelijke routerreview open |
| Eigenschappen | 174 afgeronde fixturevergelijkingen, 6 rho uit officiële v, 18 negatieve, 40 unieke afrondingen, extra quality-buren | werkcontext geslaagd; exacte nieuwe CI vereist |
| Rekenkosten | vier negatieve resourceguards, max24208 floor/ceil, 1075 operandbits | onderzoeksbudget, geen productie- of platformprestatiegarantie |
| Doelengine | 15b3447f / CI 47645613477 success op voorafgaande proef; eerder job 146068750615 Node/Chromium | uitgebreide exacte nieuwe kandidaat opnieuw te valideren |
| Modelonzekerheid | bron §12 en gekozen beperkte scope, geen experimentele gegevens toegevoegd | specifieke onzekerheids-/waarschuwingsweergave en onafhankelijke bronreview nog open |
| Wetenschappelijke onafhankelijkheid | onafhankelijke rekenroutes en referenties, geen onafhankelijke menselijke reviewer | niet afgetekend |

## Besluit gevraagd na onafhankelijke beoordeling

Beoordeel leesgericht de exacte kandidaatcommit, bron/attributie, transcripties, Eq.30/31-derivatie, T08-R03-conventies, interval- en afrondingsbewijs, statusgrenzen, V9-01 en per-output geldigheidscontract, onzekerheidsweergave en resourcebeleid. Verifieer exacte onafhankelijke CI en eventuele ontbrekende bronnen; classificeer bevindingen als blokkerend vóór implementatie of als expliciet ongewijzigde latere kandidaatacceptatiecontrole. Voorafgaand aan productierekenkern moeten alle werkelijke bronpoortblokkades zijn opgelost. Technische bronpoortacceptatie is uitsluitend toelating van de begrensde pure rekenkern op de ontwikkelbranch onder bestaande ET-D18; geen vrijgave van methode, H07/T07-afhankelijkheid, G1/WP9.1a, nieuwe scope, tolerantieversoepeling, schema/Core, merge, release of publicatie. Fysieke platform-, UI-/snapshot-, prestatie- en integrale kandidaatacceptatie blijven verplicht waar toepasselijk. Geen formele voortgang bij deze voorbereiding.

## Aanvullend modelonzekerheidscontract
Zie [IF97-UNCERTAINTY](IF97-UNCERTAINTY.md) voor de aanvullend te beoordelen per-output waarschuwingen op basis van §12 en AN1-03; geen nieuwe V9-01-tolerantie of sluiting van de review.

## Technische herbeoordeling door dezelfde uitvoerder — 6 december 2026

Beoordeelde basis: `4a1137a0bea16e4efeab1d9a06f0a4404ecb6543`, tree `15944fc1448f3c0be45d35ff7563f0cbfe68060b`, onafhankelijke CI 47654456155/job 146097572404 success. **Dit is een inhoudelijke zelfreview met onafhankelijke CI en eerder onafhankelijke rekenreferenties, geen onafhankelijke menselijke wetenschappelijke aftekening.** Geen bronpoortacceptatie.

| Poortonderdeel | Uitkomst technische herbeoordeling | Resterende stap |
|---|---|---|
| Primaire IF97-bron, attributie, fixtureherkomst | Eerder vastgelegde bronhash, twee transcripties en frozen manifest consistent met dossier; geen nieuwe originele-bytecontrole | Onafhankelijke inhouds-/rechtenreview; vergelijking van toekomstige kandidaatcoëfficiënten |
| Dimensies en formules | R1/R2 kettingregel, R4 Eq.30/31, v/rho/h/u/s/cp en massafractie-quality herleidbaar; bestaande bronreferenties slagen | Onafhankelijke bronreview; kandidaat op exact bevroren fixtures |
| Inverse en eindpunten (T08-R03) | De bestaande eis dat de afgeronde temperatuur strikt inwendig blijft conflicteert met correcte afronding; directe route voldoet in uitgevoerde proeven aan interne domeingrens, breedte en forward residual | Expliciete aftekening van de interne-intervalconventie vóór productiekern; geen impliciete versoepeling van V9-01 of fysisch domein |
| Uitvoerrange en stabiliteit | Per-uitkomst positieve omhulling van v/rho/cp, signed h/u/s en eindige bewezen afronding vereist. Nieuwe globale intervalpoging nog niet geslaagd | Definitieve per-output SI-envelope en onafhankelijke beoordeling; geen ongefundeerde minima/maxima uit steekproeven |
| Modelonzekerheid | §12/AN1-03 voorstel scheidt rekenfout, model en meting | Aanvullende AN1-bytehash niet verkregen; onafhankelijke beoordeling van waarschuwingscontract en eventuele numerieke verwerking |
| Rekenkosten | Statische floor/ceil-bovengrens voor specifieke ontwikkelroute onder bestaande guard, zie T08-SPEC | Volledige productie-/native CPU-, geheugen-, latentie- en resourcecontrole blijft open |
| Applicatieacceptatie | Bestaande Node/Chromium-proeven slagen op beoordeelde basis | Pure rekenkern, unitcontract, offline UI, snapshot, native tests en G1-acceptatie pas na bronpoort |

**Niet geslaagd domeinomhullingsonderzoek:** een eerste naar buiten gerichte rechthoekinterval-dekking met adaptieve T/p-splitsing, 70-decimale fixed-point arithmetic en monotone verzadigingsgrens als snoei, bereikte 1595 geslaagde deelcellen, 240 uitgesloten cellen en 1846 splitsingen, maar geen aftekenbaar positief v/cp-interval in een R1-deelcel bij T circa 563.679043–564.362617 K en p circa 7506870.59–7517879.18 Pa op diepte 22. Dit is intervaloverdekking/conditionering, geen bewijs van een negatieve werkelijke eigenschap. Een tweede poging met centraal Taylor-interval en begrensde tweede afgeleiden bereikte de uitvoeringslimiet; geen eindresultaat of volledige dekking. Beide exploraties alleen in de werkcontext, niet als gereproduceerde CI-proef. Geen domein, tolerantie of bronpoort versoepeld. De latere route kan doelgerichter worden beoordeeld: een aantoonbare voor alle toegelaten inputs geldige envelope, of een expliciet door de onafhankelijke bronreview geaccepteerd per-uitkomst bewijscontract dat de bestaande eisen volledig waarborgt. Een dergelijke acceptatie is hier niet geclaimd.

**Uitkomst:** technische bronpoortkandidaat is inhoudelijk beter afgebakend, maar niet gereed voor onvoorwaardelijke toelating van productiecode. De noodzakelijke onafhankelijke beoordeling en het nog niet volledig onderbouwde outputcontract zijn werkelijke resterende poortpunten. H07/T07 blijven afhankelijk; geen nieuwe productie, methodeacceptatie of WP9.1a-aftekening.

## Aanvullende domeinomhulling — 9 december 2026

Zie [T08-DOMAIN-ENVELOPE](T08-DOMAIN-ENVELOPE.md). Op basis `4744bfb22eda9259af8ad08db4830485d0374ede` / [CI #72](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48316456648) zijn de eerdere onbesliste domeinonderzoeken niet gewist maar opgevolgd door een andere bewijsroute: exacte polynomiale Bernstein-omhulling met positieve noemer, en afzonderlijk gericht afgeronde Eq.30-monotonie. Lokale ontwikkelproeven: 1400/1400 temperatuurcellen, volledige R1-superrechthoek, 18 R1- en 43 R2-temperatuurstroken met bewezen positieve v/cp en eindige SI-enveloppen; 155 inclusies van bestaande bevroren uitvoerreferenties. Voor quality bij p,x is de omhulling conditioneel op bewezen interne T-grens en het reeds vereiste inverse-drukresidu, geen bewijs dat alle representabele p,x correct afgeronde output opleveren. De mathematische SI-banden zijn conservatief, geen empirische nauwkeurigheidsgrens of vervanging van V9-01. Exacte nieuwe CI vereist.

Hiermee is het eerdere globale domeinomhullingsgat technisch adresseerbaar met reproduceerbaar bewijs. Onafhankelijke menselijke inhoudsreview van de bewijsafleiding, primaire transcriptie/rechten, T08-R03 en modelwaarschuwingen blijft noodzakelijk vóór productie. Het huidige register kent geen afzonderlijke specificVolume/specificEntropy; zie voorstel in domeinbijlage. Geen register-/schema-/methodewijziging. T08 blijft een bronpoortkandidaat; H07/T07 niet vrijgegeven. De volledige operationele, wetenschappelijke en formele acceptatiepoorten blijven open.

# Fase 9 — uitvoeringsstatus
ET-D16–20 en WP9.0 geaccepteerd op d957739d68bd71da4828732515bb711ff6b49328 / tree 48d8be98b942bdcb875f87390072d171a05143cd; CI 47384768011 success, [opdracht](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7419814888). 112/154 formeel (72,7%); 3/45 fase9 (6,7%). Basis main v0.9.2 ba78eace4fe488ad3537d8947943110421de7215.
- WP9.1a T08: [preflight](IF97-PREFLIGHT.md), Eq29–31, tabellen34–36 en attributie visueel gecontroleerd; DNS blokkeert originele PDF-download/hash. Bronpoort blijft open; geen IF97-code. H07/T07 afhankelijk.
- WP9.2b F08: [definitieve pure specificatie](F08-SPEC.md) en onafhankelijke vooraf opgestelde fixtures in commit 5147010e2735fda9ea2da2a13962e6c3af708968, fixtureblob 8d29d02861b43ae4a72e352ef2fe2e3453505f35. Geïsoleerde pure kandidaat dev/phase-9/f08.mjs, nog geen UI, registry, snapshots of productie-runtime; nieuwe Node tests in bestaande suite. CI op exacte nieuwe head vereist; geen PASS vooraf. Voor volledige WP9.2b/G2 nog integratie, reviewer en formele acceptatie. F07 blijft afzonderlijk brongeblokkeerd.
- WP9.3a–d en 9.4: bron-/fixturepoort nog open; geen code. T04 ingebouwde data rechten geblokkeerd, gebruikersinvoer later afzonderlijk contract.
- WP9.5 integratie wacht op geaccepteerde methodes. Geen deelgewicht afgetekend voor onvoltooide WPs; geen runtime, appversie, schema, Core, publicatieverpakking of CI-policy gewijzigd. Nieuwe dev-map is niet onderdeel van bestaande 72-file allowlist/precache; geen nieuwe methodes zichtbaar. Geen productiegegevens, merge of release. Geen menselijke wetenschappelijke validatie geclaimd.

## F08 vervolgintegratie
Pure CI 47393900953 exact 3a721807151ce6bbb0792f69cb217ba60abb684b groen 103/103, zie PR3 comment 7419931330. Nieuwe kandidaat-adapter en isolated browserfixture, zie F08-INTEGRATION.md; CI uitgebreid met één browserstap, bestaande gates ongewijzigd. Geen productie-runtime of methodenregister gewijzigd; kandidaat niet accepted, fixture status uitsluitend synthetisch. Exact CI vereist, nog geen PASS. Formele 112/154 en 3/45 ongewijzigd. IF97 bronhash en overige bronpoorten blijven open.


## 5 december — hercontrole en parallelle voorbereiding
PR3 open/draft; F08 [CI 47403733256](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47403733256) exact ecb40f4a6769b0f7ee2e6b83d706d79935c71055 / tree 2896e5c88171907b20142ccb3323c1badbd59b14 completed success; job 145288686156 alle relevante stappen success. Eerdere [review en deelacceptatievoorstel](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7424911209) blijft open, geen runtimeactivatie. Parallel WP9.3c [T05-PREFLIGHT](T05-PREFLIGHT.md), vijf synthetische fixturecases voorafgaand aan code, fraction-referentie op uitgebreide balansbasis. Bronpoort blijft open; nog geen T05-implementatie of PASS. Geen nieuwe formele of volledig technische WP-aftekening. 112/154 formeel, fase9 3/45. Main, Core-pin v1.8.0, schema, release en andere branches onveranderd; nieuwste officiële Core-release v1.11.0 gecontroleerd, upgrade apart. AGENTS ontbreekt op ontwikkelbranch, CLAUDE en centrale Core/Template contracten gevolgd. Geen SyncData.


### F08 integration staging
Owner partial acceptance recorded in PR #3 comment 7434707006. Pure calculation copied into runtime source directory with only import path and header adjusted; not imported or precached yet. No activation, release or full WP9.2b acceptance. Independent human scientific review remains open. Next: adapter, registry, candidate packaging and actual offline upgrade validation. Staging source is excluded from the existing release allowlist.

F08 adapter staged with adjusted import paths, still verified/unregistered. Existing adapter tests now exercise staged runtime and compare metadata and results against isolated candidate. No test execution claimed; bundle with activation validation.

## Actuele stand — ontwikkelkandidaat en 189-eenhedenbasis

Fasen 0–8.5 zijn formeel 109/109, fase 9 is 3/45 en fase 10 is 0/35. Totaal 112/189 (59,3%). De oudere cijfers hierboven blijven historische momentopnamen. De [ROADMAP](../../ROADMAP.md) koppelt dit aan het geaccepteerde ontwerp ET-D21–25.

- WP9.1a: officiële PDF-hash, onafhankelijke tabelcontrole en verzadigingsproef opgenomen in [IF97-PREFLIGHT](IF97-PREFLIGHT.md). Coëfficiënten- en domeinpoort open. WP9.1b en WP9.3e wachten op T08.
- WP9.2a: rechtmatige volledige IEC-bron, fabrikantcases en validatie open.
- WP9.2b: F08 opgenomen in de appkandidaat, binnen de beperkte deelacceptatie. Status, verpakking en upgradeproef staan in [F08-INTEGRATION](F08-INTEGRATION.md). Onafhankelijke menselijke wetenschappelijke beoordeling en volledige WP-aftekening open.
- WP9.3a T02: primaire bron, onafhankelijke wortelreferenties en modelgrenzen open. WP9.3b T04: bronrechten en validatie van stofgegevens open. WP9.3c T05: voorbereidende [mengselfixtures](T05-PREFLIGHT.md), definitief domein en bronnen open.
- WP9.3d T06 en WP9.4 S03: [nieuwe referentiecontroles](T06-S03-PREFLIGHT.md) voor ideaal fase-evenwicht en NIST Misra1a. De volledige bron- en fixturepoorten blijven open. WP9.5 wacht op de voorliggende acceptaties.
- WP5b: overname afzonderlijk plannen na de F08-mijlpaal. Het geaccepteerde governancedossier blijft bevroren; actuele voorblobs en sectieharmonisatie zijn vereist.

### WP9.4 · onafhankelijke Misra1a-referenties

Alle drie NIST-startpunten uitgevoerd met een externe referentieoptimizer. De referentietoleranties zijn gehaald. Twee analytische fixtures voor een actieve bovengrens en rangverlies zijn voorbereid. Zie [T06-S03-PREFLIGHT](T06-S03-PREFLIGHT.md). De S03-bronpoort blijft open voor het definitieve fixturemanifest en de Toolbox-convergentie- en domeinspecificatie. Formele stand 112/189 en fase 9 3/45.

WP9.4 – [numerieke specificatie en fixturemanifest](S03-SPEC.md) voorbereid, inclusief onafhankelijk uitgevoerde synthetische referentiecontroles. CI [#42](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47506735687) slaagde op de voorafgaande S03-referentiecommit. Begrensde zoekstrategie en ambiguïteitsfixture nog te beoordelen vóór productiecode.


### Overname Chat — S03 grensreview

CI [#43](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47507996968) completed success op de voorafgaande HEAD 80142ed2041d8b0c178df7c058eb0429a2ca9ad0, job 145636571768. Alle bestaande domein-, Core/precache-, offline-, upgrade-, UX- en F08-stappen success. Onafhankelijke [S03-review](S03-SPEC.md) levert S03-B01 (gekoppelde LM-stap kan op grens vastlopen) en S03-A01 (twee analytisch even goede minima met volle rang), lokaal gereproduceerd met externe Python/SciPy. De bronpoort blijft open voor definitieve safeguarded zoekstrategie, volledige bronreview en onafhankelijke kandidaatvalidatie. Geen versoepeling van V9-09, geen productiecode, geen nieuwe acceptatie. Formele 112/189 (59,3%), fase 9 3/45. Main en Core-pin ongewijzigd.


### WP9.1a — dimensionele IF97-referentie

[IF97-PREFLIGHT](IF97-PREFLIGHT.md) uitgebreid met controle van SI-dimensies, een visuele en tekstuele bronweergavecontrole van de coëfficiënten, 30/30 gepubliceerde eigenschapsreferenties (6 toestanden) via onafhankelijke hoogprecisie-Gibbsderivaten en vijf verzadigings-Gibbscontroles. De grensovergang bij 623.15 K en de numerieke afwijking op B23 bij 863.15 K zijn gekwantificeerd. Volledige onafhankelijke tweede transcriptie, definitieve domeinband, Maxwell-proeven en fixturemanifest nog open; geen productiemethode of PASS geclaimd. Formeel onveranderd 112/189 en 3/45.


### WP9.1a — tweede brontranscriptie en Maxwell-consistentie

CI [47510080414](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47510080414) completed success op voorafgaande HEAD d0bc918b633bb18ec5bc5fa72bf16fb562c04c7b. Nieuwe [bronreview](IF97-PREFLIGHT.md) vergelijkt 99 termen exact (262 velden) tegen afzonderlijke visuele transcriptie en controleert 9 verzadigingspunten met Eq.35 (27/27 Prague-vergelijkingen). Geen menselijke review, geen bronpoortsluiting, geen productiecode. Formeel 112/189 en 3/45.


### WP9.4 — geprojecteerde trust-region ontwerpproef

[S03-SPEC](S03-SPEC.md) aangevuld met een haalbare Cauchy-referentiestap en QR-modelvergelijking, expliciete radius-/dempingsupdates en monotone verfijning. Lokale Python/SciPy-proeven: 3/3 NIST-starts binnen bestaande V9-09-grenzen (webtranscriptie, geen nieuwe bytehash), exact-model-fixture na verfijning binnen bestaande tolerantie, beide ambiguïteitsstarts, actieve grens en rang-/budget-/overloopdiagnoses. Nog uitsluitend ontwerpprototype; bronpoort en productie- en onafhankelijke validatie open. Formele 112/189 en 3/45.


### WP9.1a — begrensde numerieke bronreviewkandidaat

[T08-SPEC](T08-SPEC.md), vooraf gegenereerd V9-01 [fixturemanifest](../../dev/phase-9/fixtures/if97-fixtures.json) en lokale interval-/tripelpuntfoutbegrotingen. R4 1400 en B23 961 temperatuurcellen volledig afgedekt onder expliciete binary64-aannames; max fout/guard <0.000013. 53 vooraf vastgelegde positieve en negatieve fixturegevallen (35 positieve, 18 negatieve). Geen kandidaatberekening geslaagd verklaard; technisch brondossier voor onafhankelijke bronreview, bronpoort nog niet formeel gesloten. Geen implementatie, Core/schema/runtimewijziging. Formele 112/189 en 3/45.

### WP5b en fase-9-reviewbevindingen
WP5b is op de actieve branch geharmoniseerd in commit `74b7d3b9530866c4ba1b5ad6b82fc8066e4aedad`, tree `34ca7feb9862f99d45ec1378a76863f69bd0fac9`. Controle van volledige bomen bevestigt uitsluitend de twaalf toegestane Markdownpaden. Zie NOTES.md en de [bevestigde overdracht](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7454181427). Onafhankelijke WP5b-integratiereview staat open.

S03-R01/R02 zijn verwerkt in het ontwikkelprototype. Lokale proeven met oorspronkelijke NIST-bytes en synthetische rang-, zadelpunt-, grens- en ambiguïteitsgevallen zijn geslaagd. De bronpoort en de productiefoutbegroting staan open. T08-G01 en T08-R01 zijn gereproduceerd met onafhankelijk opgebouwde temperatuur- en eigenschapsreferenties. Het ontwerp vereist eigenschapsbewaking bij inverseberekeningen voordat een methode wordt toegelaten. H07/T07 blijven afhankelijk. Formeel 112/189, fase 9 3/45, fase 10 0/35.

### Overname Chat — WP5b-correctie en S03-R03

Schrijfoverdracht [PR #3](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7455968451). WP5b-bronvergelijking bevestigt acht exacte bronblobs en behoud van actieve README/DECISIONS/NOTES-regels; aanvullende historische releasegegevens en leeswijzer gecorrigeerd op `0e9565c287c6aebec935f4f65cfc5c050165ccd9` / tree `a187cc0994862c51a9bfb86cb986e380e84fb42a`, uitsluitend vier Markdownpaden; onafhankelijke herbeoordeling van correctie open. S03-R03: lokaal byte-gecontroleerd oud prototype geeft ok/inf en ok/0 bij twee synthetische schalingen; nieuwe prototypeguard en vier regressieproeven geslaagd naast bestaande synthetische suite, zie [specificatie](S03-SPEC.md). Geen nieuwe NIST-byteproef, productierekenkern of wetenschappelijke aftekening. Formeel 112/189 en fase 9 3/45.

### WP9.1a — T08-R03: grensrepresentatie

Nieuwe onafhankelijke Decimal-intervalproef voor directe Eq.31 op 1258 inwendige drukken; negen impliciete hoogprecisiereferenties liggen in de intervallen. 20 onderste en 8 bovenste machineburen van de drukeindpunten hebben een strikt inwendige interne temperatuur die naar de weergegeven eindtemperatuur afrondt. [T08-SPEC](T08-SPEC.md) legt het noodzakelijke onderscheid tussen bronlimiet, interne toestand en afgeronde uitvoer vast als voorstel. Geen wijziging van de geldende criteria, geen productiecode of sluiting T08-R01/R03. Formele 112/189 en fase 9 3/45.

### WP9.3c/d — T05/T06 onafhankelijke numerieke preflight

Exact rationele [proef](../../dev/phase-9/t05-t06-interval-review.py) voor T05-R01 en T06-R01 lokaal geslaagd. T05 onderscheidt echte decimale niet-sluiting en binary64-representatie; een fixture-specifiek enthalpiefoutbudget is uitgesplitst. T06 begrenst faseclassificatie en dampfractie via extremale RR-curves: bij dezelfde synthetische K-onzekerheid is de beta-intervalbreedte circa 5e-13 respectievelijk 0.2 voor een goed en slecht geconditioneerd geval. Zie [T05](T05-PREFLIGHT.md) en [T06](T06-S03-PREFLIGHT.md). Geen bronpoort gesloten, geen nieuwe runtime of tolerantie. Formeel 112/189 en fase 9 3/45.

### WP9.1a — IF97 eigenschapsintervalvergelijking

[Reproduceerbare BigInt-ontwerpproef](../../dev/phase-9/if97-property-interval-review.mjs), 30/30 officiële en 126/126 aanvullende referentievergelijkingen; acht extra p,x-probes. Directe Eq.31 met intervalpropagatie door Gibbs/quality levert bij twee u-annuleringprobes een bepaalbaar teken waar de 100-staps foutbewaakte bracket nul omvat. Zie [T08-SPEC](T08-SPEC.md) voor de algoritmevoorkeur en beperkingen. Geen afgeronde productie-uitvoer, browserprestatie, volledige domein- of bronpoortvalidatie geclaimd. Formeel 112/189 en fase9 3/45.

### WP9.3a — T02 bronconflict en wortelpreflight

[T02-PREFLIGHT](T02-PREFLIGHT.md): NIST/Penn State PR76-formules vergeleken; versiegebonden IDAES-documentatie vertoont een afwijkende alpha- en druknoemerweergave. Geen primaire PDF of softwarevalidatie geclaimd. Voldoende monotoniciteitsvoorwaarde analytisch afgeleid; 180/180 geselecteerde synthetische wortelproeven tegen exacte rationale drukbalans binnen V9-05 (36 uitgesloten, geen PASS). Stofdata/modelafwijking, definitieve domein- en bronpoort open. Geen productiekern. Formeel 112/189 en fase9 3/45.

### WP9.3b — T04 interpolatiepreflight

[T04-PREFLIGHT](T04-PREFLIGHT.md): 1000/1000 reguliere synthetische referentieproeven binnen V9-06; exacte node-, range- en affine-eenheidsproeven. T04-R01 toont verlies van nodeonderscheid, foutieve exact-node-classificatie en signed-h-conditionering. Definitieve representatie, foutbudget, bron-/assetpoort open. Geen stofdata of productiecode; geen criteriawijziging. Formeel 112/189 en fase9 3/45.

### WP9.4 — S03 voorwaartse schaling

[S03-R04](S03-SPEC.md): reproduceerbare JavaScript-proeven voor verlies van invoerwaarden/bounds, normale floating-point-botsing, reciproke tussenoverflow en SSE-accumulatie. In een synthetische losse SSE-proef geeft naïef kwadrateren nul terwijl de exacte oorspronkelijke SSE 14 is; een illustratieve normgeschaalde route reproduceert 14. Geen solver-PASS, prototype- of criteriawijziging. Definitieve schalings- en accumulatiefoutbegroting en bronpoort open. Formeel 112/189 en fase9 3/45.

### WP9.1a — IF97 afgeronde uitkomsten en CI-ontwerpproeven

Uitgebreide [IF97-proef](../../dev/phase-9/if97-property-interval-review.mjs) met exacte dyadische afrondingscelcontrole: 174/174 afgeronde referentievergelijkingen, 18/18 negatieve fixturegevallen, 40/40 unieke eigenschapsafrondingen op acht p,x-probes. Voorgaande 30+126 intervalvergelijkingen behouden. Resultaten uitgevoerd in JavaScript-werkcontext; aanvullend wordt de exacte Node-kandidaat via de bestaande Tests-workflow getoetst. De vier dev-only JavaScript-proeven worden als aparte laatste stap uitgevoerd; bestaande controles en beveiliging ongewijzigd. Geen productie- of bronpoortacceptatie, geen fysieke platformvalidatie. Formeel 112/189 en fase9 3/45.

### WP9.1a / WP9.4 — doelengine en geïntegreerd ontwikkelprototype

Voorgaande exacte kandidaat 3da9179531978ab45dc9d0805de8e64be800d02d / CI 47644641924, job 146066643306, alle bestaande controles en nieuwe vier Node-ontwerpproeven success. Uitgebreid met geïsoleerde offline Chromium-vergelijking IF97. S03-R04-voorcontrole en exponentgeschaald SSE-herstel daadwerkelijk in Python-ontwikkelprototype geïntegreerd; alle oude synthetische en vijf extra solverproeven lokaal geslaagd, 1000 onafhankelijke SSE-vergelijkingen. NIST niet opnieuw uitgevoerd, SciPy-prototype niet in CI; alleen standaardbibliotheekroutine extra in CI. Geen runtime- of criteriawijziging, wetenschappelijke bronpoort open. Formeel 112/189 en fase9 3/45.

### WP9.1a / WP9.3b — onafhankelijke CI en kandidaatbron

Exacte kandidaat dec379a2b46c7b7c5a0e35e80fdcac6eff92ef62, CI 47645304868, job 146068750615: alle bestaande stappen en toegevoegde Node-, Python-standaardbibliotheek- en geïsoleerde offline Chromium-ontwerpproeven success. Geen fysieke platform- of wetenschappelijke methodeacceptatie.

T04 [ADV-WATER-01](T04-PREFLIGHT.md): officiële IAPWS SR6-08(2011) met attributietoestemming, 3/3 gepubliceerde viscositeitsreferenties gereproduceerd, voorgestelde 181 nodes en analytische maximale interpolatiegrens 0.07118% van de bronfunctie. Originele PDF-bytehash, onafhankelijke bronreview en assetpoort open. Geen tabel gebundeld of productiecode. Formeel 112/189 en fase9 3/45.

### WP9.1a — bronpoort-reviewkandidaat

Uitgangspunt 15b3447fab966beab2a57a825ca326b4d24f5605 / CI 47645613477 success. Uitgebreide IF97-proef: 6 rho-vergelijkingen, 84 grens/statuschecks, 256 inverseproeven en 4 resource-negatieven; eerdere checks behouden. Max 24208 bewaakte floor/ceil-bewerkingen per aanroep, grootste bewaakte operand 1075 bits. [Bronpoort-reviewdossier](T08-BRONPOORT-REVIEW.md) bundelt directe Eq.31-voorkeur, bronbewijs, scope, T08-R03 en resterende beslispunten. Geen productiekern, scope-/criteriawijziging of bronpoortacceptatie. Onafhankelijke review en exacte nieuwe CI open; formeel 112/189 en fase9 3/45.

### WP9.1a / WP9.3b — aanvullende bronreview en onafhankelijke rekenroute

IF97-kandidaat 19b232d7c448c8f08b696ab886e5590779d00536 / CI 47653979626 success. [IF97-UNCERTAINTY](IF97-UNCERTAINTY.md) legt §12/AN1-03 en een voorgestelde per-output onzekerheidscommunicatie vast, met H07-verschilfout en toepasselijkheid afzonderlijk. Voor T04 tweede visuele transcriptie, exacte tiendewortelintervalroute, 3 bronreferenties, 181 afgeronde nodes en 180 midpoints; beide ontwikkelproeven opgenomen in bestaande CI. Geen runtimeasset. Originele PDF-download blijft geblokkeerd; onafhankelijke bron- en assetreview open. Formeel 112/189 en fase9 3/45.

### WP9.1a / WP9.3c — technische zelfreview en T05 bron-/numerieke voorbereiding

Basis 4a1137a0bea16e4efeab1d9a06f0a4404ecb6543 / CI 47654456155/job 146097572404 success. [T08-BRONPOORT-REVIEW](T08-BRONPOORT-REVIEW.md) bevat technische zelfreview, geen onafhankelijke menselijke aftekening. Volledige adaptieve domeinomhulling niet geslaagd: intervaloverdekking bij diepte22; tweede Taylor-poging time-out, geen PASS. Positieve rho/cp in ontwikkelfunctie zelf afgedwongen; alle bestaande proefresultaten behouden. Statische telling 24208 maximaal bewaakte floor/ceil-aanroepen per route (guard 100000), geen totale runtime-/memoryclaim. T08 bronpoort nog open, inclusief onafhankelijk oordeel over T08-R03 en outputcontract.

[T05-PREFLIGHT](T05-PREFLIGHT.md): vaste MOOSE-bronrevisie en bronbestanden gepind voor vergelijking, geen codeovername. Exact-rationele proef op 5 frozen referenties, 1000 uitgebreide balansgevallen, 1000 permutaties, 31446 scalaire vergelijkingen en 13 negatieve proeven, exacte nul en near-zero. Beide nieuwe dev-only proeven toegevoegd aan CI; exacte headbewijs vereist. Fractiebeleid, unit-/metadata-/snapshotcontract en onafhankelijke bronreview open. Formeel 112/189 en fase9 3/45.


### 8 december — schrijfoverdracht, T05 lexicale en T06 drukomhullingsproeven

[Bevestigde schrijfoverdracht A-ET9-CHAT-20261208-01](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7517238092), voorgaande HEAD `807b92d1ea3d8f1353994945480b55e8f9fa7d18`, tree `5707ccdd98a336fa6576fbb401b46caefb0c9e91`, [CI 47660020574](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47660020574)/job 146115188866 completed success. [Governance lokale eigenaarreview ET-I01–06](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7507944362): correctie vereist, centrale eigenaar verwerkt afzonderlijk; geen live installatie of centrale branchwrite.

WP9.3c: [T05-R02](T05-PREFLIGHT.md), 12 conversies, 12 composities, 15 negatieve proeven, 1000 gehele-inventarisgevallen en 1000 permutaties lokaal in JS-werkcontext geslaagd. Nieuwe CI-proef gebruikt ook daadwerkelijke unitregistry/parser/workspace/exportfuncties voor 23+12+12 aanvullende controles; nog geen CI-PASS. Geen productieadapter, definitief parser-/correctiebeleid, daadwerkelijke capture of wetenschappelijke bronacceptatie.
WP9.3d: [T06-R02](T06-S03-PREFLIGHT.md), 10 grens/statusgevallen, 100 analytische flashreferenties en 200 drukhoekpuntproeven, 2212 analytische componentinclusiechecks lokaal geslaagd. Extra Node-CI op exacte kandidaat; geen productie- of bronpoortacceptatie. De T03-broncombinatie en p_sat-foutbudget blijven open.
T08 onafhankelijke bronpoort/T08-R03 en F08 menselijke review ongewijzigd open; H07/T07 wachten op T08. S03, T04, T02, F07 behouden hun bestaande poorten. Geen runtime-, Core-, schema-, main-, SyncData- of releasewijziging. Formele 112/189 (59,3%), fase9 3/45, fase10 0/35.


### WP9.3c / WP9.3d — onafhankelijke CI en WP9.4 rangpreflight

Exacte kandidaat `09e04f9285d8e02dde628bd72034f4722ee250ce`, tree `d4d27258c478a4169d25d1bf803f9f0a767b2096`, [CI 48063276071](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48063276071) job 147466589517 completed success. Daadwerkelijk CI-log gelezen: 107/107 Node-regressies, alle bestaande pin/precache, domein/register, offline, UX, upgrade/F08 en IF97-ontwerpproeven success. T05 23/23 actuele registrydefinities, 12/12 echte parserpariteitsproeven en 12/12 generieke schema-/export-/historiechecks bevestigd; synthetische snapshot 1167 bytes, payload 1514 bytes. T06 200 extra drukhoekpunten, 2212 componentinclusiechecks, overige lokale proeven bevestigd. Geen bewijs voor daadwerkelijke T05 capture/UI of volledige T06 methode; bestaande bronpoorten open.

WP9.4 [S03-R05](S03-SPEC.md): exact-rationele rangreferentie en intervalcontract; 10 analytische fixtures, 3 intervalfixtures, 1000 matrices met onafhankelijke Cauchy–Binet-minorvergelijkingen, 4000 vierpatroon-hoekpuntproeven, losse 2000-rijenproef lokaal geslaagd. 8/200 naïeve binary64-Gramclassificaties wijken af. Geen wijziging rangdrempel, KKT of V9-09; onafhankelijke exacte nieuwe CI en volledige afgeleide-/krommings-/solverbronpoort open. Geen runtime/Core/schema/publicatie/merge. Formeel 112/189 (59,3%), fase9 3/45, fase10 0/35.

### 9 december — hervatting na Governance stap B; WP9.4 en WP9.3d

[Schrijfrecht teruggegeven](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7546945445) aan A-ET9-CHAT-20261208-01. Basis `6ca684dd59be5b18f7cf00f13ef7fbf69b0e0d09`, tree `44dd0a16d6975b1f166285ae158af394892d524e`, [CI 48273887516](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48273887516) job 148198491110 completed success; alle acht inhoudelijke stappen. AGENTS normreferentie gelezen, geen nieuwe governancebewerking. Nieuwe geïsoleerde [S03-R06](S03-SPEC.md) afgeleide/KKT/krommingsreferentie: 48 onafhankelijke Decimal-vergelijkingen, 30720 hoekpunt-inclusies, 10 samengestelde KKT/krommingsasserties, 4 negatieve proeven en 2000-rijenprobe lokaal geslaagd. [T06-R03](T06-S03-PREFLIGHT.md) exacte afrondings-, residu- en closureproef: 300 analytische fixtures, 1776 componentclosurechecks, 3862 afrondingscelchecks, 8 negatieven lokaal geslaagd. Beide dev-only aanvullingen via bestaande R05/R02 CI-ingangen, eerdere checks behouden; geen workflowwijziging. Exacte nieuwe CI vereist; geen productiecode, gesloten bronpoort, nieuwe werkpakketacceptatie, Core/schema/main/SyncData/releasewijziging. Formeel 112/189 (59,3%), fase9 3/45, fase10 0/35.

### 9 december — T05 metadata-/correctieproef en T06 Antoine-bronbrug

Gecontroleerde basis `f7882d6c32e889ec454054bb4d0129c636e62d22`, tree `aab9ee0ae831f1935a5022aafd0346b26ca91729`, [CI 48277563399](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48277563399) completed success; [bewijs vorige cyclus](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7547566785). [T05-R03](T05-PREFLIGHT.md): 2 varianten, 23 negatieven, 6 expliciete edit-/immutabiliteitsasserties, 500 inventarissen, 500 permutaties en 500 correctievoorstellen lokaal geslaagd. [T06-R04](T06-S03-PREFLIGHT.md): 7 Decimal-referenties, 301 T-punten, 20 basiscombinaties, 9 fasegevallen, 16 intervalhoekpunten en 6 negatieve proeven lokaal geslaagd op initiële proef; definitieve conservatieve brongrens en 328 werkelijke T03-vergelijkingen wachten op exacte nieuwe CI. Nieuwe brontrace in SOURCES.md. T03, bestaande V9-06/07, runtime, Core, schema en workflow onveranderd; geen gesloten bronpoort of nieuwe methodeacceptatie. Formeel 112/189 (59,3%), fase9 3/45, fase10 0/35.

### 9 december — T02-R02 en S03-R07 bronpoortvoorbereiding

Basis `92028efbd01f19c25e9abe16688a3815cb530631`, tree `ee0d8122e0144d9d8c52fe05db0fd636102c261f`, [CI #71](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48292365543) success; [exact vorige bewijs](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7549672577), [scopebevestiging](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7552986148). T02-R02: 180 synthetische Z/rho-omhullingen, 360 onafhankelijke kubische tekenchecks, 8 onzekerheidshoeken, 6 negatieven; extra strikte ideaal-limietproef op vast rooster niet bewezen, exacte rationale limietcheck geslaagd. S03-R07: 15 analytische fixtures, 8575 exacte krommingsgevallen, 1000 intervalboxen/8000 hoekpunten. Beide lokale JS-proeven geslaagd binnen beschreven onderzoeksgrenzen; exacte kandidaat-CI vereist. Geen volledige domein- of productievalidatie, onafhankelijke menselijke review of nieuwe acceptatie. V9-05/09, eerdere proeven, runtime/Core/schema/workflow/main ongewijzigd. Formeel 112/189 (59,3%), fase9 3/45, fase10 0/35.

### 9 december — T08 continue domeinomhulling en reviewpakket

Basis `4744bfb22eda9259af8ad08db4830485d0374ede`, tree `5d8c18f683aef65c963d11ecd4ed82aae07cb05c`, [CI #72](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48316456648) completed success (107/107, 8/8); [overdracht](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7553218352), [scope](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7553347960). [T08-DOMAIN-ENVELOPE](T08-DOMAIN-ENVELOPE.md): 1400 verzadigingsmonotoniecellen, R1 gehele superrechthoek plus 18 druk-/temperatuurstroken, 43 R2-stroken, exacte Bernstein-controles en conservatieve SI-outputgrenzen; 155 bevroren uitvoerreferenties binnen omhulling. Lokaal geslaagd; exacte nieuwe CI vereist. Onafhankelijke wetenschappelijke bronreview, T08-R03, specifieke volume-/entropie-unitcontracten, modelwaarschuwingen en productiekern blijven open. Geen claim dat de interne Eq.31-inverse of rounding-cell route op iedere machine-invoer slaagt. T02-R02/S03-R07 en T05/T06-voorgaande bewijsvoering blijven behouden; T04/F07/F08 bestaande poorten onveranderd. Formeel 112/189 (59,3%), fase9 3/45, fase10 0/35. Geen runtime-, Core-, schema-, workflow- of publicatiewijziging.

### 9 december — T08 opdrachtgeversakkoord, onafhankelijke review en T05-R04

Basis `1583af188349dfd65d51a1082556624ba0677361` / tree `8e4379efe2d20ce98431927f6f07ba5ce1b050cf`; [CI #73](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48320027602) completed success, job 148359697614, 107/107 regressietests, 8/8 stappen, 0 failures/skips. [Akkoord en scope](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7556356389) omvat T08-R03, specificVolume/specificEntropy en domeinomhulling als technisch bewijs; geen bronpoortsluiting of productiekern. [Onafhankelijke reviewopdracht](T08-INDEPENDENT-REVIEW.md) voor de bevroren kandidaat. T05-R04: exacte state-/semantische contextprobe lokaal geslaagd, 18 negatieven, 1000 gelijkwaardige + 1000 verschillende toestanden; echte bestaande registry/capture/schema/export/compare-moduleproeven wachten op exacte nieuwe CI. Geen T05-registratie of nieuw definitief scenario-/capturebeleid. V9-01/06 en andere bronpoorten behouden. Formeel 112/189 (59,3%), fase9 3/45, fase10 0/35. Geen runtime, Core, schema, workflow, main, release of publicatie gewijzigd.

### 9 december — onafhankelijke T08-review en T08-B07-F01-correctie

Basis `ebcde930e1b4d5948d4b3962db795558a38e768a` / tree `716f71e0bdd880f0306512a7f97fc60316a1725e`, [CI #74](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48338776465) job 148427081035 completed success. [Onafhankelijke reviewoverdracht](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7556901632) op bevroren kandidaat 1583af18 / CI #73: 8 PASS, B07 FAIL (subnormale quality-ingang), B01 NOT RUN (originele-bytehash), geen bronpoortsluiting. [Gerichte correctiekandidaat](T08-B07-CORRECTION.md): bestaande massFraction inputguard harmoniseren, 102 grens/status incl 36 x-controles en 24 vóór rekenwerk geweigerde gevallen, 12 geldige quality-buren; 174 afgeronde en 18 negatieve bevroren vergelijkingen, 256 inverse en bestaande resourcebudget behouden. Lokale ontwikkelproef geslaagd; exacte nieuwe CI met 36 echte validateValue-, 36 toSI- en 8 parser/unitcontroles plus offline Chromium vereist. B07 niet onafhankelijk herbeoordeeld, B01 en menselijke poort open. Geen runtime/register/fixtures/toleranties/Core/schema/fase10/merge/release/publicatie. Formeel 112/189 (59,3%).

### 9 december 18:36 — onafhankelijke T08-B07-F01 herreview PASS

[Opdrachtgeveroverdracht](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7560188714): correctiecommit `1fb10388b4c660fd839bd0e85bb7ae4b8899c3f0`, tree `5259f4825de3f723c7f776a2b8bd2098b585431e`, [CI #75](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48342168923) job 148439328400 completed success, 107/107 regressietests en 8/8 inhoudelijke stappen. Onafhankelijke gerichte herreview bevestigt de 36 quality-invoergevallen, 24 weigeringen vóór bewaakt rekenwerk, 80 echte unit-/parsercontroles, offline Chromium-pariteit en behoud van bevroren fixtures/toleranties/unitsemantiek/R03/numerieke bewijsvoering/runtime. [Afzonderlijke PASS-registratie](T08-B07-CORRECTION.md#onafhankelijke-gerichte-herbeoordeling--pass-9-december-2026), historische FAIL blijft behouden. Geconsolideerd 9 PASS, 0 FAIL, 1 NOT RUN (B01 originele-bytehash). B01, menselijke wetenschappelijke review, formele bronpoort en productie-/platform-/integratiepoorten open. Geen nieuwe autorisatie of IE; formeel 112/189 (59,3%), fase9 3/45, fase10 0/35. Geen T08-productie, H07/T07-start, Core/schema/fase10, merge, release of publicatie. Administratieve documentatie-update uitsluitend, geen runtime of handmatige CI-dispatch.

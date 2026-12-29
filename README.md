# Chemical Engineering Toolbox

Frameworkloze offline-first technische werkruimte voor chemische technologie. Basisrelease [v0.8.2](https://github.com/Gertjun/Chemical-Engineering-Toolbox/releases/tag/v0.8.2) gepubliceerd, Core v1.8.0. Fase 0–8 formeel geaccepteerd (94% oorspronkelijke baseline), inclusief ET-D12/13 beperkingen. [Definitief releasebewijs](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7414138697). 69 methoden geaccepteerd. Schema 2 met migratie lege schema 1. Zie [fase 8](docs/phase-8/PROGRESS.md) en [contract](docs/phase-8/WORKSPACE.md). Fase 7 CI 47337982516 groen op ee825afc159038fc1b7152e00c6b9cf308aced27.

## Actuele stand

[Gepubliceerd v0.9.2](https://github.com/Gertjun/Chemical-Engineering-Toolbox/releases/tag/V0.9.2), tag op `ba78eace4fe488ad3537d8947943110421de7215`. De exacte fase-8.5-kandidaat was `6281944d2db22f14873370d2a7285ea6bbfc2294`. ET-D14/15 brengen de historische stand bij faseafsluiting op 109/115; U85-01–08 blijven voor de niet uitgevoerde onderdelen NOT RUN/DEFERRED en restbewijs voor AC10/11/13/15 staat open. De verpakkingen van v0.8.2 en v0.9.2 tellen respectievelijk 71 en 72 runtimebestanden.

Fase 9 loopt op `feature/phase-9-design`, ontwikkelversie 0.10.0-dev.2. Formeel 112/189 (59,3%), fase 9 3/45, fase 10 0/35. Zie [AGENTS.md](AGENTS.md), [fase-9-voortgang](docs/phase-9/PROGRESS.md) en de [historische WP5b-README](https://github.com/Gertjun/Chemical-Engineering-Toolbox/blob/d8c38da3241d85bf0f769d48b15dc14d1d6d5944/README.md).

De onderstaande oudere statuspassages zijn historische momentopnamen; de actuele stand hierboven en de fase-9-voortgang zijn leidend. De naamafwijking van tag `V0.9.2` blijft geregistreerd. De onafhankelijke directe HTTPS-bytecontrole en menselijke wetenschappelijke/juridische beoordelingen zijn niet als uitgevoerd aangemerkt. F08 is uitsluitend opgenomen binnen de begrensde deelacceptatie; volledige WP9.2b staat open. ET-D21–25 vereisen zelfstandige offline Windows-distributie zonder GitHub, internet of persoonlijke accounts; fase 10 is niet gestart.

## Historisch releasebewijs v0.8.2 (4 december 2026)
ET-D13 en fase 8 formeel geaccepteerd op 1adbda1dc01745cdf6ca6c928680b67fe011b884; gemerged op 9688264ba21b0af82a8d0689fb88a1050bbd0c79, tree 8d25c710dbbbe9792a77720d65caedd86f4cc5fa. [Main-CI 47348641305](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47348641305) success; [handmatige Pages 47349554018](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47349554018) success, 71/71 runtimebestanden bij verpakking; [gebruikers-live-smoke 4/4](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7414030931). Tag/release [v0.8.2](https://github.com/Gertjun/Chemical-Engineering-Toolbox/releases/tag/v0.8.2) bevestigd in [afgerond releasebewijs](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7414138697). Repo private; Pages actief, handmatige exact-SHA workflow, geen algemene licentie. Formeel 94/100; ET-D12 resterende fysieke proeven niet uitgevoerd, geen volledige native PASS; onafhankelijke directe HTTPS-bytevergelijking en menselijke wetenschappelijke/juridische reviews niet uitgevoerd. Geen fase 9. WP5b uitsluitend documentatie op aparte branch; geen nieuwe release. Lees [AGENTS](AGENTS.md).

## Documentatie
- [Fase 0 ontwerp en architectuur](docs/phase-0/ARCHITECTURE.md), [modulecatalogus](docs/phase-0/MODULES.md), [validatiebeleid](docs/phase-0/VALIDATION.md), [acceptatie](docs/phase-0/PROGRESS.md)
- [Fase 1 fundament en status](docs/phase-1/PROGRESS.md)
- [Roadmap](ROADMAP.md), [besluiten](DECISIONS.md), [risico's](docs/phase-0/RISKS.md)

App-identiteit `chemical-engineering-toolbox`, eigen SyncData-pad. Gebruik geen templategegevens. Geen SyncData benaderd. Core lokaal gepind, geen runtime CDN. CI: exacte kandidaat, pin/precache, domein/register, synthetische kluis/sync, Chromium offline. Windows Chrome pre-update referentie v0.8.1 7/7 PASS (P8-08A); overige fysieke proeven niet uitgevoerd. [ET-D12](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7413257958): bevindingen bij eigen gebruik terugmelden. Geen volledige fysieke acceptatie. Exacte geaccepteerde runtimekandidaat v0.8.2: bbc1d919516cca928350c4bbeb67b14550f8bdcb, [CI 47341234654](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47341234654) success (93/93 Node, Chromium offline, Core 21/21, precache 70). [Deelacceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412689208). Latere documentatie verandert de runtime niet. [Praktijkdraaiboek](docs/phase-8/PRACTICE-RUNBOOK.md), [releasebeoordeling](docs/phase-8/RELEASE-REVIEW.md).

Niet gecertificeerd voor veiligheidskritische dimensionering, wettelijke compliance of definitieve installatievrijgave. Geen merge, release of repository-instellingen zonder expliciete toestemming.

[Live applicatie](https://gertjun.github.io/Chemical-Engineering-Toolbox/). Main/tag 9688264ba21b0af82a8d0689fb88a1050bbd0c79, CI 47348641305, deployment 47349554018, live smoke 4/4 gerapporteerd. Directe onafhankelijke live-bytevergelijking niet uitgevoerd.

## Fase 8.5 — ET-D14 geaccepteerd
[UX-audit](docs/phase-8-5/AUDIT.md), [ontwerp](docs/phase-8-5/DESIGN.md), [plan/criteria](docs/phase-8-5/PLAN.md), [illustraties](docs/phase-8-5/illustrations/README.md), [voortgang](docs/phase-8-5/PROGRESS.md). ET-D14 en WP8.5.1 geaccepteerd (PR #2 commentaar 7414672318). Nieuwe baseline 115 eenheden, 96/115 formeel (83,5%). Ontwikkelkandidaat 0.9.2: taakgericht Start, exacte methodezoekfunctie, één calculator, compacte werkruimte en moduleglyphs. 0.9.0 CI 47357621843 groen (98/98 Node, 69 exacte routes, offline); 0.9.1 extra schema's en bron-/contrastverbeteringen met vergelijkende browserproeven en upgrade. 0.9.1 CI 47358557845 groen, upgrade en contrast geslaagd; 4/16 prestatieafwijkingen >10% bij lege werkruimte (0,2–0,65 ms). 0.9.2 vereenvoudigt lege weergave en herhaalt dezelfde benchmark. Exacte eind-CI vereist; fysieke UX-proeven open. Gepubliceerde versie blijft 0.8.2; fase 9 niet gestart.


## Actuele stand — 4 december 2026 (vervangt eerdere voortgangsmomentopnamen)
[v0.9.2 gepubliceerd](https://github.com/Gertjun/Chemical-Engineering-Toolbox/releases/tag/V0.9.2) op ba78eace4fe488ad3537d8947943110421de7215, tag V0.9.2 (hoofdletterafwijking), [main CI 47367324305](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47367324305) en [Pages 47368242959](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47368242959) success. [Releaseafsluiting](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/2#issuecomment-7416754223). 109/115 formeel 94,8%, 69 accepted methodes; ET-D15 uitgestelde praktijkproeven, live-bytecontrole open. Fase 9 ontwerp-only geautoriseerd: [plan](docs/phase-9/PLAN.md), [methoden](docs/phase-9/METHODS.md), [bronnen](docs/phase-9/SOURCES.md), [validatie](docs/phase-9/VALIDATION.md), [risico/voortgang](docs/phase-9/RISKS.md). Herijking naar 154 voorgesteld, nog niet aanvaard. Geen runtime/versie/Corewijziging, geen fase9-implementatie.


## Fase 9 uitvoering
ET-D16–20 en WP9.0 geaccepteerd [PR #3](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7419814888). Herijkte baseline 154, formeel 112/154 (72,7%). F08 pure kandidaat CI 47393900953 positief; integratieproeven in geïsoleerde fixture, geen nieuwe vrijgegeven methode. Actuele status [PROGRESS](docs/phase-9/PROGRESS.md). Geen merge/publicatie.


## Hervatting 5 december 2026
F08 afzonderlijke deelacceptatie open: ecb40f4a6769b0f7ee2e6b83d706d79935c71055 / tree 2896e5c88171907b20142ccb3323c1badbd59b14; [CI #34](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47403733256) success; [review en voorstel](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7424911209). Geen runtimeactivatie vóór acceptatie; parallel [T05 bron/fixturepreflight](docs/phase-9/T05-PREFLIGHT.md), nog geen bronpoort gesloten. 112/154 formeel (72,7%).

## Actuele ontwikkelstatus

De formele stand is 112/189 (59,3%), waarvan fase 9 3/45 en fase 10 0/35. F08 is als begrensde methode opgenomen in de ontwikkelkandidaat `0.10.0-dev.1`. De onafhankelijke menselijke wetenschappelijke beoordeling en volledige WP9.2b-acceptatie staan open. Zie het [fase-9-dossier](docs/phase-9/PROGRESS.md) en de [geaccepteerde standalone-randvoorwaarden](ROADMAP.md).


## Overname fase 9 — 5 december 2026
Laatste gecontroleerde voorafgaande Work-kandidaat 80142ed2041d8b0c178df7c058eb0429a2ca9ad0, [CI 47507996968](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47507996968) geslaagd. S03 bronreview levert een grensstagnatie-tegenvoorbeeld en onafhankelijke ambiguïteitsfixture; zie [specificatie](docs/phase-9/S03-SPEC.md) en [voortgang](docs/phase-9/PROGRESS.md). Bronpoort nog open. Geen runtimewijziging, nieuwe acceptatie, merge, release of publicatie. 112/189 formeel, fase 9 3/45.

## Actuele fase-9 bronpoortvoorbereiding — 6 december 2026

De laatst volledig gecontroleerde basis voor deze wijziging is [15b3447f](https://github.com/Gertjun/Chemical-Engineering-Toolbox/commit/15b3447fab966beab2a57a825ca326b4d24f5605), [CI 47645613477](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47645613477) success. De [IF97-bronpoort-reviewkandidaat](docs/phase-9/T08-BRONPOORT-REVIEW.md) verzamelt het bron-, numerieke en platformbewijs en de resterende beoordelingspunten. Nieuwe exacte kandidaat-CI vereist. De oudere passages zijn historische momentopnamen; [actuele voortgang](docs/phase-9/PROGRESS.md) is leidend. Formeel 112/189; geen nieuwe vrijgegeven methode, merge, release of publicatie.

## Actuele bronpoortreview — 6 december 2026

Volledig gecontroleerde basis: [4a1137a0](https://github.com/Gertjun/Chemical-Engineering-Toolbox/commit/4a1137a0bea16e4efeab1d9a06f0a4404ecb6543), [CI 47654456155](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47654456155) success. De [IF97 technische herbeoordeling](docs/phase-9/T08-BRONPOORT-REVIEW.md) maakt resterende poortpunten expliciet; geen onafhankelijke menselijke aftekening. [T05](docs/phase-9/T05-PREFLIGHT.md) heeft aanvullende gepinde bronnen en exacte numerieke proef. Actueel [fase-9-dossier](docs/phase-9/PROGRESS.md); nieuwe kandidaat-CI nog aftekenen. Formeel 112/189; geen nieuwe methode, release of merge.


## Fase 9 — voortzetting 8 december 2026

[Schrijfoverdracht A-ET9-CHAT-20261208-01](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7517238092). Gecontroleerde voorafgaande kandidaat `807b92d1ea3d8f1353994945480b55e8f9fa7d18` / [CI 47660020574](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47660020574) success. T05 lexicale/SI- en schema-compatibiliteitsvoorbereiding en T06 exacte druk-/faseomhullingen als geïsoleerde ontwikkelproeven; zie [PROGRESS](docs/phase-9/PROGRESS.md). Nieuwe exacte CI vereist. Geen nieuwe productiecalculator of gesloten bronpoort. Governance ET-I01–06 lokaal gerapporteerd; geen nieuwe normaanwijzing. Formeel 112/189, fase9 3/45, fase10 0/35.


De exacte kandidaat `09e04f9285d8e02dde628bd72034f4722ee250ce` / [CI 48063276071](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48063276071) success: T05 echte registry/parser en synthetische schema2-/exportchecks bevestigd; T06 exacte drukproeven bevestigd; 107/107 Node-regressies en alle bestaande stappen success. [S03-rangpreflight](docs/phase-9/S03-SPEC.md) voorbereid; exacte nieuwe CI vereist. Geen methodeacceptatie of productiecodewijziging.

## Fase 9 — voortzetting 9 december 2026

[Governance-overdracht afgerond](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7546945445), basis `6ca684dd59be5b18f7cf00f13ef7fbf69b0e0d09` / [CI 48273887516](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48273887516) success. Nieuwe geïsoleerde S03-R06 afgeleide-/KKT-/krommingsomhulling en T06-R03 afrondings-/closureproef lokaal geslaagd; exacte nieuwe CI vereist. Zie [actuele voortgang](docs/phase-9/PROGRESS.md). Geen nieuwe methodeacceptatie of productiecode. Formeel 112/189, fase9 3/45, fase10 0/35.

### Aanvullende fase-9-voorbereiding — 9 december 2026

Basis `f7882d6c32e889ec454054bb4d0129c636e62d22` / [CI #70](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48277563399) success. T05-R03 (metadata en expliciete fractie-edit) en T06-R04 (Antoine-bronbrug) als aanvullende ontwikkelproeven; zie [voortgang](docs/phase-9/PROGRESS.md). Exacte kandidaat-CI vereist. Geen nieuwe productiecalculator of gesloten bronpoort. Formeel 112/189.

### Fase 9 — aanvullende T02- en S03-voorbereiding, 9 december 2026

Basis `92028efbd01f19c25e9abe16688a3815cb530631` / [CI #71](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48292365543) success. T02-R02 begrensde PR-wortel-/uitvoerreferentie en S03-R07 conditionele kritieke-kegelreferentie lokaal geslaagd; exacte nieuwe CI vereist. Zie [fase-9-voortgang](docs/phase-9/PROGRESS.md). Bronpoorten en onafhankelijke inhoudsreview blijven open. Formeel 112/189, geen runtimewijziging.

### Fase 9 — T08 reviewmijlpaal, 9 december 2026

Basis `4744bfb22eda9259af8ad08db4830485d0374ede` / [CI #72](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48316456648) success. Nieuwe [T08 globale domeinomhulling](docs/phase-9/T08-DOMAIN-ENVELOPE.md) en SI-uitvoercontractvoorstel, lokale proeven geslaagd; exacte kandidaat-CI en onafhankelijke inhouds-/ontwerpreview vereist. Geen productie- of methodeacceptatie. Formeel 112/189.

### Fase 9 — opdrachtgeversakkoord T08 en verdere voorbereiding

[Akkoord](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7556356389) op `1583af188349dfd65d51a1082556624ba0677361` / [CI #73](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48320027602) success: T08-R03, twee nieuwe lokale quantity kinds als ontwerp en technisch domeinbewijs. [Onafhankelijke T08-bronpoortreview](docs/phase-9/T08-INDEPENDENT-REVIEW.md) voorbereid; geen T08-productie of methodeacceptatie. T05-R04 aanvullende state-/captureprobe, exacte nieuwe CI vereist. Formeel 112/189, fase10 bevroren.

### Fase 9 — gerichte T08-reviewcorrectie

[Ontvangen onafhankelijke review](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7556901632) op 1583af18 / CI #73: 8 PASS, B07 FAIL T08-B07-F01, B01 NOT RUN. [Correctie](docs/phase-9/T08-B07-CORRECTION.md) beperkt tot de externe quality-ingang en gerichte tests, behoudt alle bevroren referenties en bestaande unitsemantiek. Lokale proef geslaagd; exacte CI en onafhankelijke gerichte herreview vereist. Geen productie- of bronpoortacceptatie, formeel 112/189.

### Fase 9 — onafhankelijke T08-B07-F01 herbeoordeling geslaagd

[Overgedragen onafhankelijk oordeel](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7560188714) op `1fb10388b4c660fd839bd0e85bb7ae4b8899c3f0` / [CI #75](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48342168923): B07-F01 PASS, historische FAIL afzonderlijk behouden. [Geconsolideerde reviewstatus](docs/phase-9/T08-BRONPOORT-REVIEW.md#geconsolideerde-technische-reviewstatus--9-december-2026): 9 PASS, 0 FAIL, 1 NOT RUN (B01 originele-bytehash). Menselijke wetenschappelijke beoordeling en formele bronpoort blijven open. Formeel 112/189 IE. Geen productie- of vrijgaveautorisatie.

## Wachtwoordreparatie — 29 december 2026
Gepubliceerd is 0.9.3 op main cd83692bdaa84f0999a8d7e8ba3945e0fcacd507, met de officiële [Core v1.8.1](https://github.com/Gertjun/PWA-Core/releases/tag/v1.8.1). Een wachtwoordwijziging tijdens het opslaan overschrijft daarmee geen nieuwe gegevens meer. Ontwikkelversie 0.10.0-dev.2 neemt dit over in fase 9; F08, schema en wetenschappelijke poorten zijn ongewijzigd. Proeven op iPad en Windows zijn niet uitgevoerd; op iPhone meldde de opdrachtgever dat wachtwoord wijzigen in 0.9.3 werkt.

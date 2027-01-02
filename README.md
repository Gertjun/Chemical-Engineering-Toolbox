# Chemical Engineering Toolbox

Frameworkloze offline-first technische werkruimte voor chemische technologie. Basisrelease [v0.8.2](https://github.com/Gertjun/Chemical-Engineering-Toolbox/releases/tag/v0.8.2) gepubliceerd, Core v1.8.0. Fase 0–8 formeel geaccepteerd (94% oorspronkelijke baseline), inclusief ET-D12/13 beperkingen. [Definitief releasebewijs](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7414138697). 69 methoden geaccepteerd. Schema 2 met migratie lege schema 1. Zie [fase 8](docs/phase-8/PROGRESS.md) en [contract](docs/phase-8/WORKSPACE.md). Fase 7 CI 47337982516 groen op ee825afc159038fc1b7152e00c6b9cf308aced27.

## Documentatie
- [Fase 0 ontwerp en architectuur](docs/phase-0/ARCHITECTURE.md), [modulecatalogus](docs/phase-0/MODULES.md), [validatiebeleid](docs/phase-0/VALIDATION.md), [acceptatie](docs/phase-0/PROGRESS.md)
- [Fase 1 fundament en status](docs/phase-1/PROGRESS.md)
- [Roadmap](ROADMAP.md), [besluiten](DECISIONS.md), [risico's](docs/phase-0/RISKS.md)

App-identiteit `chemical-engineering-toolbox`, eigen SyncData-pad. Gebruik geen templategegevens. Geen SyncData benaderd. Core lokaal gepind, geen runtime CDN. CI: exacte kandidaat, pin/precache, domein/register, synthetische kluis/sync, Chromium offline. Windows Chrome pre-update referentie v0.8.1 7/7 PASS (P8-08A); overige fysieke proeven niet uitgevoerd. [ET-D12](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7413257958): bevindingen bij eigen gebruik terugmelden. Geen volledige fysieke acceptatie. Exacte geaccepteerde runtimekandidaat v0.8.2: bbc1d919516cca928350c4bbeb67b14550f8bdcb, [CI 47341234654](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47341234654) success (93/93 Node, Chromium offline, Core 21/21, precache 70). [Deelacceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412689208). Latere documentatie verandert de runtime niet. [Praktijkdraaiboek](docs/phase-8/PRACTICE-RUNBOOK.md), [releasebeoordeling](docs/phase-8/RELEASE-REVIEW.md).

Niet gecertificeerd voor veiligheidskritische dimensionering, wettelijke compliance of definitieve installatievrijgave. Geen merge, release of repository-instellingen zonder expliciete toestemming.

[Live applicatie](https://gertjun.github.io/Chemical-Engineering-Toolbox/). Main/tag 9688264ba21b0af82a8d0689fb88a1050bbd0c79, CI 47348641305, deployment 47349554018, live smoke 4/4 gerapporteerd. Directe onafhankelijke live-bytevergelijking niet uitgevoerd.

## Fase 8.5 — ET-D14 geaccepteerd
[UX-audit](docs/phase-8-5/AUDIT.md), [ontwerp](docs/phase-8-5/DESIGN.md), [plan/criteria](docs/phase-8-5/PLAN.md), [illustraties](docs/phase-8-5/illustrations/README.md), [voortgang](docs/phase-8-5/PROGRESS.md). ET-D14 en WP8.5.1 geaccepteerd (PR #2 commentaar 7414672318). Nieuwe baseline 115 eenheden, 96/115 formeel (83,5%). Ontwikkelkandidaat 0.9.2: taakgericht Start, exacte methodezoekfunctie, één calculator, compacte werkruimte en moduleglyphs. 0.9.0 CI 47357621843 groen (98/98 Node, 69 exacte routes, offline); 0.9.1 extra schema's en bron-/contrastverbeteringen met vergelijkende browserproeven en upgrade. 0.9.1 CI 47358557845 groen, upgrade en contrast geslaagd; 4/16 prestatieafwijkingen >10% bij lege werkruimte (0,2–0,65 ms). 0.9.2 vereenvoudigt lege weergave en herhaalt dezelfde benchmark. Exacte eind-CI vereist; fysieke UX-proeven open. Gepubliceerde versie blijft 0.8.2; fase 9 niet gestart.

## Gepubliceerd: 0.9.3 — wachtwoordreparatie (28 december 2026)
[0.9.3](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/5) staat live vanaf main cd83692bdaa84f0999a8d7e8ba3945e0fcacd507 met de officiële [Core v1.8.1](https://github.com/Gertjun/PWA-Core/releases/tag/v1.8.1): een wachtwoordwijziging tijdens het opslaan overschrijft geen nieuwe gegevens meer.

## Kandidaat 0.9.4 — reparatie bij volle opslag (2 januari 2027)
Neemt de officiële [Core v1.8.2](https://github.com/Gertjun/PWA-Core/releases/tag/v1.8.2) over: een apparaat met volle opslag zet na heropenen zijn oude stand niet meer over nieuwere gegevens op GitHub. Rekenkern, schema en schermen zijn ongewijzigd. Lees de waarschuwing voor al getroffen apparaten in de [changelog](CHANGELOG.md). Niet gemerged of gepubliceerd; proeven op iPhone, iPad en Windows niet uitgevoerd. Fase 9 staat op een eigen branch met Core v1.8.1 en moet deze reparatie na een merge nog overnemen. Fase 10 bevat alleen een ontwerpdocument.

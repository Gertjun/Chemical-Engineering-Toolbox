# Chemical Engineering Toolbox

Frameworkloze offline-first technische werkruimte voor chemische technologie. Ontwikkelkandidaat 0.8.2, Core v1.8.0. Fase 0–7 en WP8.1–8.2 formeel geaccepteerd (90%); technisch bewijs WP8.3 geaccepteerd, resterende geplande fysieke tests overgeslagen op opdrachtgeverbesluit ET-D12; releasebeoordeling voorbereid voor expliciete acceptatie (ET-D12 restbeperking). 69 methoden geaccepteerd. Schema 2 met migratie lege schema 1. Zie [fase 8](docs/phase-8/PROGRESS.md) en [contract](docs/phase-8/WORKSPACE.md). Fase 7 CI 47337982516 groen op ee825afc159038fc1b7152e00c6b9cf308aced27.

## Documentatie
- [Fase 0 ontwerp en architectuur](docs/phase-0/ARCHITECTURE.md), [modulecatalogus](docs/phase-0/MODULES.md), [validatiebeleid](docs/phase-0/VALIDATION.md), [acceptatie](docs/phase-0/PROGRESS.md)
- [Fase 1 fundament en status](docs/phase-1/PROGRESS.md)
- [Roadmap](ROADMAP.md), [besluiten](DECISIONS.md), [risico's](docs/phase-0/RISKS.md)

App-identiteit `chemical-engineering-toolbox`, eigen SyncData-pad. Gebruik geen templategegevens. Geen SyncData benaderd. Core lokaal gepind, geen runtime CDN. CI: exacte kandidaat, pin/precache, domein/register, synthetische kluis/sync, Chromium offline. Windows Chrome pre-update referentie v0.8.1 7/7 PASS (P8-08A); overige fysieke proeven niet uitgevoerd. [ET-D12](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7413257958): bevindingen bij eigen gebruik terugmelden. Geen volledige fysieke acceptatie. Exacte geaccepteerde runtimekandidaat v0.8.2: bbc1d919516cca928350c4bbeb67b14550f8bdcb, [CI 47341234654](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47341234654) success (93/93 Node, Chromium offline, Core 21/21, precache 70). [Deelacceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412689208). Latere documentatie verandert de runtime niet. [Praktijkdraaiboek](docs/phase-8/PRACTICE-RUNBOOK.md), [releasebeoordeling](docs/phase-8/RELEASE-REVIEW.md).

Niet gecertificeerd voor veiligheidskritische dimensionering, wettelijke compliance of definitieve installatievrijgave. Geen merge, release of repository-instellingen zonder expliciete toestemming.

Releasevoorstel v0.8.2 (eerste basisrelease, geen nieuwe runtimeversie): [eindbeoordeling](docs/phase-8/RELEASE-FINAL.md). Handmatige Pages-workflow en 71-bestanden-allowlist, geen automatische publicatie. CI op verpakkingskandidaat vereist; geen Pages, merge of tag uitgevoerd.

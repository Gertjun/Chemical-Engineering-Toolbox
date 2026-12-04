# Fase 8 — werkruimte en basisrelease
Basis ee825afc159038fc1b7152e00c6b9cf308aced27, [fase-7-acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412105242); formeel 84%. Kandidaat 0.8.0, Core v1.8.0, schema 2. Alle 69 methoden accepted.
| WP | gewicht | status |
|---|---:|---|
| 8.1 | 3 | snapshots, projecten, notities, immutable revisions en schema migration geïmplementeerd; CI vereist |
| 8.2 | 3 | templates, favorieten, scenario's en JSON/CSV-export geïmplementeerd; CI vereist |
| 8.3 | 3 | synthetic encrypted sync/restore/offline tests toegevoegd; fysieke platformacceptatie open |
| 8.4 | 1 | integrale releasebeoordeling wacht op exacte CI en praktijkacceptatie |
Zie WORKSPACE.md. Geen productiegegevens, merge, release, publicatie of instellingenwijzigingen.

0.8.0 op 6676cf6fcf3a6c4a8bb8fd0971b7c94f7ecd7d62: [CI 47340249289](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47340249289) 93/93 Node, pin/precache success; browser faalde bij openen savepanel doordat blur/change van unit input hetzelfde resultaat opnieuw renderde. 0.8.1 bewaart paneel bij identieke invoer, extra snapshot presentatie/eenheiddefinities/archief, revisievalidatie en regressie. Finale CI vereist.

0.8.1 op 36744a07e7711625126c9f2c9723e71964fd2721: [CI 47340717892](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47340717892) success, 93/93 Node, 21/21 Core, 70 precache entries, Chromium offline inclusief project, snapshot, template, revisie, vergelijking, JSON export en encrypted reopen groen. Extra regressies multirow/statistics/favorieten/CSV en vergelijking van bewaarde unitdefinities toegevoegd; finale CI vereist.

## Eindbewijs en formele deelacceptatie
0.8.2 op bbc1d919516cca928350c4bbeb67b14550f8bdcb, tree 6dbed02664662a4615384180ee7bc8669ae56301: [CI 47341234654](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47341234654), job 145069318491 success, 93/93 Node (0 fail, skipped, cancelled, todo), Core 21/21, precache 70, NumAcc1/Norris 9/9, units 118/118, Colebrook 56/56, NTU 72/72, tank 12/12, Chromium offline volledige werkruimte inclusief JSON/CSV-download, multirow templates, favorieten en verwijderbevestiging. [Technisch einddossier](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412549832). Opdrachtgever [accepteert WP8.1–8.2 en uitgevoerd technisch bewijs WP8.3](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412689208). 90/100 technisch volledig afgerond en formeel geaccepteerd; WP8.3 fysieke deel en WP8.4 open. Fase 8 zelf niet geaccepteerd. Praktijkvoorbereiding: [draaiboek](PRACTICE-RUNBOOK.md), [releasebeoordeling](RELEASE-REVIEW.md); geen native PASS. Exacte runtime kandidaat blijft bovenstaande SHA; latere documentatie heeft geen runtime-impact. Fase 9 niet gestart.

## ET-D11 / ET-D12 – fysieke teststatus
ET-D11 geaccepteerd; opdrachtgever meldt private preview actief en private testrepo aangemaakt. [Windows Chrome P8-08A](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7413223759) op v0.8.1 7/7 PASS, pre-update bewijs, browserbuild niet geregistreerd. [ET-D12](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7413257958): opdrachtgever stopt resterende geplande praktijktests en meldt problemen bij eigen gebruik. Geen volledige P8-01–08 acceptatie; overige controles NT/uitgesteld. WP8.3 fysieke deel niet aangetoond en WP8.4 releasebeoordeling open. 90/100 volledig afgerond en formeel. Exacte kandidaat en technisch bewijs onveranderd; release met restbeperking afzonderlijk accepteren en publicatie apart autoriseren.

## Integrale releasevoorbereiding
CI 47346521467 groen op documentatiehead f91c00e2f0cf07ae05894a29b97f2daae2e0197b; exacte runtime bbc1d919516cca928350c4bbeb67b14550f8bdcb ongewijzigd. ET-D13 voorstel voor basisrelease v0.8.2. 71-bestanden-allowlist met exacte Git blobs, packager, regressies en handmatige main-only Pages-workflow voorbereid. Finale CI en opdrachtgeveracceptatie vereist; geen fysieke PASS toegevoegd. 90/100 formeel. Geen fase 9.

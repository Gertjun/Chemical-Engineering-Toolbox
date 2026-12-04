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

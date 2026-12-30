# NOTES – PWA-template (historische status)

De actuele stand staat in README.md; besluiten in DECISIONS.md en versiehistorie in CHANGELOG.md.

Bijgewerkt: 25 november 2026. Kandidaat 1.6.0 gebruikt PWA-Core 1.4.0 met formele pin, offline-precache, nieuwe QR-koppeling en CI-validatie. Automatische en fysieke acceptatie zijn nog vereist. Automatische distributie van toekomstige Core-releases blijft afzonderlijk werk.

## 4 december 2026 – Toolbox fase 0
Ontwerpbranch feature/phase-0-design met inventarisatie, architectuur, bronnen, validatie, risico's, roadmap en conceptillustraties. Zie docs/phase-0/PROGRESS.md. Uitsluitend documentatie; geen runtime, appversie of Core-pin gewijzigd. Review open.

## Fase 1
Fase 0 formeel geaccepteerd. Zie docs/phase-1/PROGRESS.md voor kandidaat en open punten. Fase 1 blijft op de integratiebranch van de geaccepteerde fase 0; geen merge of publicatie.

## Fase 2
Fase 1 formeel geaccepteerd op 0f8fbc6d152f1798473be3ac2110cea95cb4a248. Zie docs/phase-2/PROGRESS.md. Core-pin en dataschema ongewijzigd; alleen tijdelijke berekeningen. Geen merge of publicatie.

## Fase 3
Fase 2 geaccepteerd op 4521f55eabe023c8c089599e9e0bd6c7557cac96; drie methodenstatussen accepted. B01–B09 in fase 3, zie docs/phase-3/PROGRESS.md. Behoud integratiebranch zonder merge. Geen Core- of schemawijziging.

## Fase 4
Fase 3 geaccepteerd op c62049b4fb1bbe2a9c71ab1a8c509b6829b5f3fb; 15 balansvarianten accepted. F01–F06 kandidaat; zie docs/phase-4/PROGRESS.md. Behoud integratiebranch zonder merge. Geen Core- of schemawijziging.

## Fase 5
Fase 4 geaccepteerd op 2a5a27cac7ef70796612497bbce9bcad8317ba6d; tien stromingsvarianten accepted. H01–H06 kandidaat; zie docs/phase-5/PROGRESS.md. Behoud integratiebranch zonder merge. Geen Core- of schemawijziging.

## Fase 6
Fase 5 geaccepteerd op 87882186c9c424587da51a274ad45cdf8d2ab258; 15 warmtevarianten accepted. T01/T03/T04/T07 en E01–06/X01–02 kandidaat. Geen Core- of schemawijziging; geen merge/publicatie.

## Fase 7
Fase 6 geaccepteerd op b31298cf9e7670d7b37da4d44ff4cbe08f87645c; 18 thermo/equipment varianten accepted. S01/S02/S04–07 kandidaat. Geen Core- of schemawijziging; geen merge/publicatie.

## Fase 8
Fase 7 geaccepteerd op ee825afc159038fc1b7152e00c6b9cf308aced27; acht statistiekvarianten accepted. Schema 2 introduceert expliciete immutable records en migratie lege schema 1; geen productiegegevens of Core wijziging. Geen merge/publicatie.

## Fase 8 – deelacceptatie en praktijkvoorbereiding
Exacte runtime v0.8.2 bbc1d919516cca928350c4bbeb67b14550f8bdcb onafhankelijk groen (47341234654); WP8.1/8.2 en technisch bewijs WP8.3 geaccepteerd. 90/100 formeel. Alleen documentatie: correctie CI-verwijzing README, testdraaiboek, bewijsregistratie en releasechecklist. Geen wijziging runtime, schema, app/cacheversie, tests, CI of Core; geen fysieke test of preview uitgevoerd. Private repo en Pages uit bij controle. Geen productiegegevens, publicatie of instellingenwijzigingen.

ET-D12: resterende geplande fysieke testproeven niet uitvoeren, bevindingen bij eigen gebruik vastleggen. P8-08A Chrome pre-update 7/7 PASS behouden; overige proeven niet uitgevoerd. Exacte runtime v0.8.2 en CI 47341234654 ongewijzigd. Alleen documentatie; geen merge, publicatie, instellingenwijziging, verwijdering of fase 9.

Releasevoorbereiding: v0.8.2 runtime onveranderd; release-allowlist, packager, twee verpakkingsregressies en uitsluitend handmatige Pages-workflow toegevoegd; geen publicatie of instellingenwijziging. ET-D13 voorstel. CI vereist.

ET-D14 ontwerpvoorbereiding op nieuwe feature/phase-8-5-ux vanaf gepubliceerde main. Broninspectie UI, Core-contract en Template-standaard, 12 bevindingen, 7 WPs/16 AC, eigen SVG-wires en beperkt HTML-prototype. Documentatie-only. Geen native browsermeting, runtime, nieuwe versie, merge, publicatie of fase 9.

UX eerste implementatie v0.9.0: behoud Core/snapshots/registry; 72 runtimefiles, aangepaste browsernavigatie zonder oude wetenschappelijke assertions te schrappen, aanvullende catalogus/routeproeven. CI vereist. Native/upgrade/performance nog open; geen merge/publicatie.


## Fase 9 ontwerp
Opdrachtgever heeft ontwerp/herijking geautoriseerd. Ontwerpbranch feature/phase-9-design vanaf exacte v0.9.2 release, uitsluitend documentatie; ET-D16–20 ter acceptatie. Zie docs/phase-9/PLAN.md. Geen runtime, schema, CI-policy of Corewijziging; geen merge/publicatie. Governancebranch blijft buiten scope.


## 5 december — hervatting fase 9
F08 exacte eerder geteste kandidaat ecb40f4a6769b0f7ee2e6b83d706d79935c71055 blijft ter deelacceptatie; CI #34 success. Documentatie en synthetische T05-referenties voorbereid, geen runtime-effect. Zie docs/phase-9/PROGRESS.md en T05-PREFLIGHT.md. Geen handmatige volledige CI voor docs-only; eventuele automatische PR-run is nieuw bewijs voor die eigen commit, geen vervanging van F08-bewijs.

## 5 december 2026 – S03-referentieproeven
Onafhankelijke Misra1a-vergelijking voor de drie vooraf vastgelegde starts en analytische fixtures voor actieve begrenzing en rangverlies. Zie [de fase-9-voorbereiding](docs/phase-9/T06-S03-PREFLIGHT.md).

## WP5b-overname · 6 december 2026

Technisch geaccepteerde documentbron `d8c38da3241d85bf0f769d48b15dc14d1d6d5944`, tree `0d8d05f1c4779e1e1a7f67dd6c850047ca2fa73b`, opgenomen op basis `e41a3e39f0c4d4b75bcf835a390139fd77bd2d5e`. [Overdracht A-ET9/G-WP5](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7454181427). Acht Markdownbestanden volgen exact de docbron. AGENTS actualiseert de werkbasis en herstelt beide R04-regels; README, DECISIONS en NOTES behouden de actieve teksten en voegen actuele status of historisch bewijs toe. Uitsluitend documentatie. Geen nieuw runtime- of acceptatiebewijs uit de overname; fase- en releasebesluiten volgen hun oorspronkelijke autorisaties.

## WP5b — onafhankelijke integratiecontrole en documentatiecorrectie
Op basis `e670100dcbaf04b039a4e4a88796fb6db67feba3`: acht ongewijzigde WP5b-bronblobs exact vergeleken, beide R04-regels aanwezig, alle niet-lege actieve README/DECISIONS/NOTES-regels behouden. De centrale harmonisatiekaart vereiste echter expliciet historisch ET-D13-bewijs en een ondubbelzinnige leeswijzer. Hersteld in AGENTS, README en DECISIONS zonder eerdere besluiten te overschrijven. De eerdere WP5b-bron blijft bevroren. Alleen vier Markdownpaden; geen nieuw runtime- of acceptatiebewijs. Onafhankelijke herbeoordeling van deze correctie blijft open.

## Core v1.8.1 — 28 december 2026
Distributie van de officiële onderhoudsuitgave v1.8.1 (a32877d4563116f61779fd02aac7e1b6ad1f16b3), app/cache 0.9.3, vanaf main ba78eac. Van de 21 Core-bestanden wijzigt alleen js/core/vault-factory.js; precache blijft 71 bestanden. Twee regressies met Toolbox-gegevens falen op v1.8.0 en slagen op v1.8.1. De handmatige Pages-workflow vraagt nu PUBLICEREN-0.9.3. Geen merge, publicatie, schemawijziging of productiegegevens.

## Core v1.8.1 in fase 9 — 29 december 2026
Main cd83692bdaa84f0999a8d7e8ba3945e0fcacd507 (gepubliceerde 0.9.3) samengevoegd met fase-9-head c75971d511ae190faeb4ef15c2c1fa75324bea82. App/cache 0.10.0-dev.2, Core v1.8.1. De upgradeproeven starten nu vanaf de gepubliceerde 0.9.3. F08, fixtures, toleranties, schema en bronpoorten zijn ongewijzigd; T08 blijft 9 PASS, 1 NOT RUN. Formeel blijft 112/189. Geen merge naar main, publicatie of productiegegevens.

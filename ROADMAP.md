# Ontwikkelprogramma — voorstel 4 december 2026
Gewichten zijn relatieve inspanningsramingen, geen uren of budget; totaal 100. Elk WP heeft gewicht in procentpunten. Technische voortgang alleen op bewijs; formele voortgang pas na expliciete acceptatie per fase; geen toekomstige uitvoering impliciet toegezegd. Parallel waar afhankelijkheden het toelaten. Releasekandidaat pas na basistranche en acceptatie; C optionele uitbreiding afzonderlijk besluit, geen stilzwijgende scope.
| Fase | Gewicht | Werkpakketten (gewicht) | Acceptatiepoort |
|---|---:|---|---|
| 0 ontwerp | 8 | 0.1 nulmeting (1); 0.2 catalogus/risico (1); 0.3 units (1); 0.4 architectuur/historie (1); 0.5 UX/illustraties (1); 0.6 bronnen/validatie (1); 0.7 roadmap (1); 0.8 review/acceptatie (1) | documenten traceerbaar, ontwerpkeuzes expliciet, opdrachtgever accepteert; geen runtime |
| 1 fundament | 12 | 1.1 Core release verificatie en pin (3); 1.2 app-identiteit en scope (3); 1.3 registry en shell/UX (3); 1.4 pure teststructuur, platformbasis (3) | officiële checksum/manifest/pin, unieke namespace, synthetische vault, offline start; geen echte kluis |
| 2 eenheden | 12 | 2.1 dimensies/quantity kinds (3); 2.2 multiplicatief/affine units (3); 2.3 context p/gas/concentratie (4); 2.4 referentie, boundary, UI (2) | alle U01–09 dossiers, geen contextvrije semantische omzetting; onafhankelijke fixtures |
| 3 balansen | 10 | 3.1 B01–04 (3); 3.2 B05–07 (4); 3.3 B08–09 (2); 3.4 validatie (1) | sluiting, reactiebasis, recycle singulariteit, warmte sign; A eerst |
| 4 stroming | 12 | 4.1 F01–03 (4); 4.2 F04–05 (4); 4.3 F06 (2); 4.4 validatie (2) | onafhankelijke Darcy/Colebrook, overgangsgrens, NPSHa niet NPSHr; F07–08 later |
| 5 warmte | 10 | 5.1 H01–02 (3); 5.2 H03–06 (5); 5.3 validatie (2) | energie/geometry/NTU limits; H07 fase 9 |
| 6 thermo/equipment basis | 11 | 6.1 T01/T03 (3); 6.2 T04 user values/T07 beperkte scope (3); 6.3 E01–02 (2); 6.4 E03–06/X01–02 (3) | stof/fase/range en provenance; tanks limieten; geen onbewezen databank |
| 7 procesdata | 9 | 7.1 S01/S07 (3); 7.2 S02/S04 (3); 7.3 S05–06 (3) | NIST fixtures, GUM, missing/CSV, stability gates; S03 later |
| 8 werkruimte & basisrelease | 10 | 8.1 W01–02 en versies (3); 8.2 W03–04 (3); 8.3 offline/sync/herstel/praktijk (3); 8.4 release review (1) | immutable snapshots, no silent overwrite, export/reproduceerbaarheid; onafhankelijke CI en fysieke iPhone/iPad/Windows acceptatie; publicatie alleen akkoord |
| 9 geavanceerd (voorwaardelijk) | 6 | 9.1 IF97/H07/T08 (2); 9.2 F07/F08 (1); 9.3 T02/T05/T06 en uitgebreid T04/T07 (2); 9.4 S03 (1) | per methode afzonderlijke scope, rechten, externe benchmarks en acceptatie; X03 backlog; gewicht en haalbaarheid herijken vóór start |
Fase 9 gewicht is reservering, geen belofte dat alle complexe modules in 6% haalbaar zijn. Splits/herweeg na brononderzoek met opdrachtgever; basisrelease = fase 0–8 (94% van huidige programmaraming). Werkruimtecontract vroeg ontwerpen, minimale snapshots vóór eerste opslag; eerst tijdelijke rekensessies. Geen generieke Core wijziging zonder centrale beoordeling.

## Voorgestelde herijking ET-D14 — fase 8.5 vóór fase 9
Oorspronkelijke 100 eenheden blijven historisch; 94 geaccepteerd (fase 0–8), v0.8.2 gepubliceerd. Voeg 15 eenheden toe (nieuwe noemer 115), [WP8.5.1–7 en criteria](docs/phase-8-5/PLAN.md). Fase 8.5 eerst, fase 9 nog voorwaardelijk en later herwegen. Na akkoord 94/115=81,7% oorspronkelijke geaccepteerde scope, ontwerpdeel WP8.5.1 na acceptatie +2/115. Geen wijziging formele baseline vóór ET-D14-acceptatie, geen herroeping bestaande acceptatie.

ET-D14 formeel geaccepteerd op 4e5d9f3987cefaebade07cb0beee5931a6d97700, PR #2 commentaar 7414672318. Nieuwe baseline 115, 96 geaccepteerde eenheden (83,5%), fase 8.5 ontwerp 2/15. Fase 9 blijft voorwaardelijk.


## ET-D16 — herijking fase 9 (voorstel, 4 december 2026)
Fase 8.5 formeel afgerond 109/115 onder ET-D15, v0.9.2 gepubliceerd (tag V0.9.2). Voorstel vervang 6 reserveringseenheden door 45; totaal 154; na ontwerpacceptatie WP9.0: 112/154=72,7%. Zie [fase9 plan](docs/phase-9/PLAN.md), methode-, bron-, validatie- en risicodossier. Oude baseline blijft tot akkoord. Geen uitvoering zonder expliciete ontwerpacceptatie.


## ET-D16–20 formeel geaccepteerd — actuele baseline
De voorafgaande ontwerpvoorstellen zijn geaccepteerd op d957739d68bd71da4828732515bb711ff6b49328 / tree 48d8be98b942bdcb875f87390072d171a05143cd; [PR #3 machtiging](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7419814888). De actuele 154-eenhedenbaseline en WP9.0–9.5 (45 eenheden fase9) staan in docs/phase-9/PLAN.md. 112/154 formeel; geen deelgewicht voor open WPs. Geen eerdere acceptatie herroepen. Geen merge/release/publicatie.


## ET-D21–25 formeel geaccepteerd — baseline 189 (5 december 2026)
Opdrachtgever accepteert de voorbereidende [standalone-ontwerpdocumentatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/blob/5833d066d43738756b0711315a5c8209a8f011e4/docs/phase-10/STANDALONE-PROPOSAL.md) op commit 5833d066d43738756b0711315a5c8209a8f011e4, [PR #4 acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/4#issuecomment-7435664465), CI 47504072686 success. Voeg 35 voorlopige inspanningseenheden toe, totaal 189; fase0–8.5 109/109 formeel, fase9 3/45, fase10 0/35 (voorbereidende ontwerpacceptatie, geen volledige WP10.1-aftekening). Totaal 112/189=59,3%, geen verlies van bestaande acceptaties. Dit vervangt uitsluitend de programmabasis 154, niet de methode- of validatiecriteria van fase9.
Fase10 WP10.1–10.9 = 3+4+4+5+5+4+3+4+3=35; details en W10-01–12 in exact geaccepteerde ontwerpbron. Volledig onafhankelijk offline vanaf eerste start, geen GitHub/account/SyncData/telemetrie, dezelfde rekenkern en gevalideerde bronnen, gecontroleerde redistributierechten. Fase9 mag geen externe runtime-afhankelijkheid introduceren; bestaande ET-D19 en bronpoorten blijven gelden. Geen fase10-implementatie, definitieve techniek, nieuwe repository, merge, release of publicatie zonder expliciete toestemming. PR4 blijft afzonderlijk; dit is een documentatieregistratie, geen merge of integratie van de desktopuitvoering.

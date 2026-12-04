# Fase 3 – Massa- en energiebalansen
Basis 4521f55eabe023c8c089599e9e0bd6c7557cac96, [fase-2-acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7409605219); formeel 32%. App/cache 0.3.0, Core v1.8.0 en kluisschema 1 ongewijzigd.
| WP | gewicht | kandidaat en poort |
|---|---:|---|
| 3.1 | 3 | B01–04: componentrest, mengen/verdunnen (batch/stroom), vochtbasis en molaire samenstelling |
| 3.2 | 4 | B05–07: elementbalans en limiterende reactant, conversie/selectiviteit/opbrengst op expliciete basis, analytische één-component recycle/purge/bypass |
| 3.3 | 2 | B08–09: sensible/latent warmte apart; batch en continu thermisch vermogen |
| 3.4 | 1 | onafhankelijke analytische fixtures, FAO voorbeeld, grenswaarden, unit-adapter, volledige CI/Chromium offline |
Zie BALANCES.md. 15 varianten; B01–B09 status implemented tot opdrachtgeveracceptatie. Geen algemene onbekendenoplosser, multireactie, multicomponentkringloop, EOS of stofdatabank; geen COP of veiligheidskritische dimensionering. Geen opslaan, geen echte data. CI op exacte kandidaat nog vereist. Geen merge, publicatie of instellingenwijziging.

Kandidaat 0.3.0 op 707979b4f5c03cb87b50cce77aad82d3ea94256f: [CI 47322977303](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47322977303) success, 39/39 Node, 118/118 eenheidsreferenties, 21/21 Core, 45 precache entries, Chromium groen. Extra B01 berekenen van onbekende uitstroom/accumulatie, B07 schema en B05/B09 browserproeven in 0.3.1; finale CI vereist. Werkpakketbeoordeling pas op finale head.

Kandidaat 0.3.1 op e0cf67302b0c8f84e09febb77e64ce1d7196ad0c: [CI 47323422805](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47323422805) 40/40 Node, 118/118 referenties, pin/precache groen; browser rood wegens dubbele correcte tekst 'Uit: 10 kg/s' (totaal en component). Test aangepast om beide afzonderlijke resultaten te verifiëren. Geen runtime- of criteriawijziging, versie blijft 0.3.1. Volledige CI vereist op nieuwe head.

## Formele acceptatie
Opdrachtgever accepteert fase 3 op c62049b4fb1bbe2a9c71ab1a8c509b6829b5f3fb, [CI 47323602960](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47323602960), 40/40 Node, 118/118 referenties, [acceptatiecommentaar](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7409953190). Fase 0–3 formeel 42%. Start fase 4 geautoriseerd; geen merge/publicatie.

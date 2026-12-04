# Fase 6 – Thermodynamica en procesapparatuur
Basis 87882186c9c424587da51a274ad45cdf8d2ab258, [fase-5-acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7410538628); formeel 64%. App/cache 0.6.0, Core v1.8.0 en kluisschema 1 ongewijzigd.
| WP | gewicht | kandidaat en poort |
|---|---:|---|
| 6.1 | 3 | T01 gaswet en vier inverses, T03 Antoine en inverse met bron/range |
| 6.2 | 3 | T04 handmatige eigenschappen, T07 beperkte psychrometrie |
| 6.3 | 2 | E01 vier tankgeometrieën niveau/volume, E02 verblijftijd/capaciteit |
| 6.4 | 3 | E03–06/X01–02, onafhankelijke fixtures voor alle 18 varianten en integrale CI |
Zie METHODS.md. 18 varianten status implemented, 43 eerder accepted. Geen EOS/IF97, stofdatabank, veiligheidskritische dimensionering of echte data. CI op exacte kandidaat nog vereist. Geen merge, publicatie of instellingenwijziging.

Kandidaat 0.6.0 op bae5c03507a060d96b5110992ba6aade6032d1b4: [CI 47329420319](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47329420319) success, 73/73 Node, 12/12 tankfraction references, 72/72 NTU, 56/56 Colebrook, 118/118 units, 21/21 Core, 64 precache entries, Chromium groen. 0.6.1 verbetert vrije ruimte nabij vol, kleine segmenten, extra Antoine-basisreferenties en browserproeven T03/T04. Finale CI vereist.

## Formele acceptatie
Opdrachtgever accepteert fase 6 op b31298cf9e7670d7b37da4d44ff4cbe08f87645c, [CI 47329836530](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47329836530), 75/75 Node, [acceptatiecommentaar](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7411720532). Fase 0–6 formeel 75%. Start fase 7 geautoriseerd; geen merge/publicatie.

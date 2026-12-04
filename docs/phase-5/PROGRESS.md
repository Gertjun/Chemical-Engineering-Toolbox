# Fase 5 – Warmteoverdracht
Basis 2a5a27cac7ef70796612497bbce9bcad8317ba6d, [fase-4-acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7410211662); formeel 54%. App/cache 0.5.0, Core v1.8.0 en kluisschema 1 ongewijzigd.
| WP | gewicht | kandidaat en poort |
|---|---:|---|
| 5.1 | 3 | H01–02: vlak/cilinder geleiding, convectie, straling F=1, LMTD en oppervlak met expliciete correctie |
| 5.2 | 5 | H03–06: overall U vlak/radiaal, NTU parallel/counter, isolatie, constant vermogen/lumped tijd en temperatuur |
| 5.3 | 2 | onafhankelijke analytische en publicatiereferenties, NTU decimal grid, grenzen, SI adapter, echte offline Chromium |
Zie HEAT.md. 15 varianten status implemented, 28 eerder accepted. H07 fase 9. Geen stofdata, automatische h-correlaties, faseovergang of apparatuurvrijgave. Geen echte data. CI op exacte kandidaat nog vereist. Geen merge, publicatie of instellingenwijziging.

Kandidaat 0.5.0 op 336aac5759e681485390cad7748849973d0c3b11: [CI 47327020881](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47327020881) success, 58/58 Node, 72/72 NTU grid, 56/56 Colebrook, 118/118 eenheden, 21/21 Core, 56 precache entries, Chromium groen. 0.5.1 voegt configuratie-afhankelijk schema, NTU/LMTD kruiscontrole, extra browser rating/diagram en heating/cooling regressies toe; rekenfuncties ongewijzigd. Finale CI vereist.

## Formele acceptatie
Opdrachtgever accepteert fase 5 op 87882186c9c424587da51a274ad45cdf8d2ab258, [CI 47327327566](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47327327566), 60/60 Node, 72/72 NTU, [acceptatiecommentaar](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7410538628). Fase 0–5 formeel 64%. Start fase 6 geautoriseerd; geen merge/publicatie.

# Fase 4 – Stromingsleer en leidingwerk
Basis c62049b4fb1bbe2a9c71ab1a8c509b6829b5f3fb, [fase-3-acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7409953190); formeel 42%. App/cache 0.4.0, Core v1.8.0 en kluisschema 1 ongewijzigd.
| WP | gewicht | kandidaat en poort |
|---|---:|---|
| 4.1 | 4 | F01–03: snelheid/Re, regimes, bracket Colebrook, Darcy/lokale verliezen |
| 4.2 | 4 | F04–05: series, inverse diameter/velocity, hydraulisch en asvermogen |
| 4.3 | 2 | F06: tank/flens NPSHa; geen fabrikantclaim |
| 4.4 | 2 | onafhankelijke gepubliceerde punten, vaste-punt referentie, grens/monotoniciteit, SI-adapter, CI/Chromium offline |
Zie FLOW.md. 10 varianten status implemented, 18 eerder accepted. Geen stofdata, F07/F08 buiten scope. Gemeenschappelijke method-adapter en UI-form extractie zonder wijziging van geaccepteerde balansrekenfuncties. CI op exacte kandidaat nog vereist. Geen merge, publicatie of instellingenwijziging.

Kandidaat 0.4.0 op af76b9a11e0ff5ed39aa415db527c47c861f8185: [CI 47325118885](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47325118885) success, 49/49 Node, 56/56 Colebrook grid, 118/118 eenheidsreferenties, 21/21 Core, 51 precache entries, Chromium groen. 0.4.1 voegt exacte bronverwijzingen, eigen NPSHa-schema en browserproeven F04/F05 toe; geen wijziging van rekenfuncties. Finale CI vereist.

## Formele acceptatie
Opdrachtgever accepteert fase 4 op 2a5a27cac7ef70796612497bbce9bcad8317ba6d, [CI 47325431901](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47325431901), 49/49 Node, 56/56 Colebrook, 118/118 eenheden, [acceptatiecommentaar](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7410211662). Fase 0–4 formeel 54%. Start fase 5 geautoriseerd; geen merge/publicatie.

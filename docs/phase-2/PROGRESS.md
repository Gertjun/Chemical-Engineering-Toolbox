# Fase 2 – Eenheden en dimensies
Basis 0f8fbc6d152f1798473be3ac2110cea95cb4a248, fase 1 formeel geaccepteerd in PR #1. Core v1.8.0 en kluisschema 1 ongewijzigd. App/cache 0.2.0. Alle methoden kandidaat, niet accepted; tijdelijke UI expliciet als technische kandidaat.
| WP | gewicht | bewijs vereist |
|---|---:|---|
| 2.1 | 3 | dimension vector algebra, kind, typed SI and semantic arithmetic, absolute/difference |
| 2.2 | 3 | multiplicatieve/affine units; bronfactoren, exacte en afgeronde referenties |
| 2.3 | 4 | pressure reference; density/molar mass; explicit gas conditions, no defaults |
| 2.4 | 2 | independent fixtures, boundaries, integration/browser/offline |
Zie UNITS.md en tests/units.test.js. Geen gegevensopslag. CI op exacte kandidaat nog vereist. Geen wetenschappelijke acceptatieclaim vooraf. Geen merge, publicatie of instellingenwijziging.

Eerste kandidaat 0.2.0 op 477d4f5e4f6e08a65b1834ef51ee30fd15b1bb8d: [CI 47319801106](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47319801106) 26/26 Node, pin/precache groen; browser rood bij exact toegankelijk label Grootheid. Correctie: expliciete aria-labels voor alle velden en dynamische contextparameter; extra extreme-waarde tests. Volledige CI vereist op 0.2.1, geen eerdere browser-PASS claim.

Kandidaat 0.2.1 op e57a88ba1cb5f65bb37111c18cdc11c4eb69cb6a: [CI 47320041843](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47320041843) groen, 27/27 Node, pin/precache en Chromium inclusief druk/dichtheid/gas en offlineheropening. Aanvullende onafhankelijke referentiewaarde per geregistreerde eenheid, pure-compositiongrens en gas-viewport/lock regressies in 0.2.2; finale CI vereist.

## Formele acceptatie
Opdrachtgever accepteert fase 2 op 4521f55eabe023c8c089599e9e0bd6c7557cac96, [CI 47320354904](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47320354904), 29/29 Node, 118/118 referenties, [acceptatiecommentaar](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7409605219). Fase 0–2 formeel 32%. Start fase 3 geautoriseerd; geen merge/publicatie.

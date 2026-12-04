# Fase 3 – Massa- en energiebalansen
Basis 4521f55eabe023c8c089599e9e0bd6c7557cac96, [fase-2-acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7409605219); formeel 32%. App/cache 0.3.0, Core v1.8.0 en kluisschema 1 ongewijzigd.
| WP | gewicht | kandidaat en poort |
|---|---:|---|
| 3.1 | 3 | B01–04: componentrest, mengen/verdunnen (batch/stroom), vochtbasis en molaire samenstelling |
| 3.2 | 4 | B05–07: elementbalans en limiterende reactant, conversie/selectiviteit/opbrengst op expliciete basis, analytische één-component recycle/purge/bypass |
| 3.3 | 2 | B08–09: sensible/latent warmte apart; batch en continu thermisch vermogen |
| 3.4 | 1 | onafhankelijke analytische fixtures, FAO voorbeeld, grenswaarden, unit-adapter, volledige CI/Chromium offline |
Zie BALANCES.md. 15 varianten; B01–B09 status implemented tot opdrachtgeveracceptatie. Geen algemene onbekendenoplosser, multireactie, multicomponentkringloop, EOS of stofdatabank; geen COP of veiligheidskritische dimensionering. Geen opslaan, geen echte data. CI op exacte kandidaat nog vereist. Geen merge, publicatie of instellingenwijziging.

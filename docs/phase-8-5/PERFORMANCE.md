# Vergelijkende UX-prestatieproef
Basis 0.8.2, 9688264ba21b0af82a8d0689fb88a1050bbd0c79. Zelfde Chromium-runner, geïsoleerde contexts, exacte runtimeallowlist, echte kluizen (leeg of 20 berekeningsrecords incl één tombstone, project, template, favoriet), lokale server. Meet synchrone taakroute incl layoutflush; niet volledige ervaren gebruikerslatency, geen netwerk- of native prestatieclaim. 3 warm-ups, 10 afwisselende paren per scenario, medianen/min/max en DOM/request in log. >10% regressie per scenario vereist correctie of expliciet opdrachtgeverbesluit (AC12 ongewijzigd).
## 0.9.1, CI 47358557845
| Payload | Breedte | Taak | Basis ms | Kandidaat ms | Delta % |
|---|---:|---|---:|---:|---:|
| leeg | 320 | methode | 18,50 | 9,30 | -49,7 |
| leeg | 320 | werkruimte | 1,70 | 2,35 | +38,2 |
| leeg | 390 | methode | 17,10 | 8,30 | -51,5 |
| leeg | 390 | werkruimte | 1,70 | 1,90 | +11,8 |
| leeg | 820 | methode | 17,00 | 9,10 | -46,5 |
| leeg | 820 | werkruimte | 1,65 | 2,05 | +24,2 |
| leeg | 1280 | methode | 16,55 | 9,90 | -40,2 |
| leeg | 1280 | werkruimte | 2,95 | 3,25 | +10,2 |
| gevuld | 320 | methode | 23,95 | 9,85 | -58,9 |
| gevuld | 320 | werkruimte | 12,10 | 6,15 | -49,2 |
| gevuld | 390 | methode | 22,85 | 9,25 | -59,5 |
| gevuld | 390 | werkruimte | 12,00 | 6,50 | -45,8 |
| gevuld | 820 | methode | 22,25 | 10,35 | -53,5 |
| gevuld | 820 | werkruimte | 12,30 | 6,75 | -45,1 |
| gevuld | 1280 | methode | 22,85 | 9,40 | -58,9 |
| gevuld | 1280 | werkruimte | 11,75 | 8,50 | -27,7 |
DOM methode 987–988→314, gevuld werkruimte 665→234, leeg 42→47; geen requests tijdens metingen. Lege werkruimte 4 afwijkingen; niet geaccepteerd. Correctie 0.9.2: irrelevante lege controls en nav weglaten, behoud koppen en echte taakacties. Zelfde testprotocol herhalen. Geen grenswijziging.

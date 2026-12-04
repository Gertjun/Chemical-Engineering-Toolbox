# Fase 7 – Procesdata en statistiek
Basis b31298cf9e7670d7b37da4d44ff4cbe08f87645c, [fase-6-acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7411720532); formeel 75%. App/cache 0.7.0, Core v1.8.0 en kluisschema 1 ongewijzigd.
| WP | gewicht | kandidaat en poort |
|---|---:|---|
| 7.1 | 3 | S01 beschrijvend, S07 CSV/paste en preview, NIST NumAcc1 |
| 7.2 | 3 | S02 QR rechte en interpolatie, S04 eerste-orde GUM met correlatie en PSD-poort, NIST Norris en eigen fixtures |
| 7.3 | 3 | S05 conditionele capability, S06 I-MR/Xbar-R met vaste baseline en buiten-grensregel, onafhankelijke referenties en integrale offline CI |
Zie STATISTICS.md. 8 varianten status implemented, 61 eerder accepted. S03 fase 9. Geen echte data, geen opslag/export, geen automatische stabiliteits- of vrijgaveclaim. CI op exacte kandidaat nog vereist. Geen merge, publicatie of instellingenwijziging.

0.7.0 op 3dfae3230b3f733ba4c30c6662425d5ad63684b8: [CI 47337797212](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47337797212) 85/85 Node (NumAcc1 2/2 en Norris 7/7), pin/precache success; browser faalde op dubbele titel van categorie en calculator (strict-mode locator). Locator beperkt tot categorie en controleert afzonderlijk de calculator. Geen runtime- of criteriumwijziging. Finale CI vereist.

## Formele acceptatie
Opdrachtgever accepteert fase 7 op ee825afc159038fc1b7152e00c6b9cf308aced27, [CI 47337982516](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47337982516), 85/85 Node en Chromium groen, [acceptatiecommentaar](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412105242). Fase 0–7 formeel 84%. Start fase 8 geautoriseerd; geen merge/publicatie.

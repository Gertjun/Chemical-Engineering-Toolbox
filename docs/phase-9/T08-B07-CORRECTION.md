# T08-B07-F01 — gerichte correctie en onafhankelijke herbeoordeling

9 december 2026. **Ontwikkelcorrectie, geen bronpoortsluiting.** [Opdrachtgeveroverdracht en scope](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7556901632). De onafhankelijke leesreview beoordeelde commit `1583af188349dfd65d51a1082556624ba0677361`, tree `8e4379efe2d20ce98431927f6f07ba5ce1b050cf`, CI [48320027602](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48320027602) job 148359697614, opdracht op `ebcde930e1b4d5948d4b3962db795558a38e768a`. Resultaat: B02–B06 en B08–B10 PASS (begrensde technische scope), B07 FAIL T08-B07-F01, B01 NOT RUN (bronidentiteit/publicatierechten bevestigd, ontbrekende nieuwe originele-bytehash). Acht positieve bevindingen niet heropenen zonder concrete aanleiding. B01 niet opnieuw getest in deze correctie; bestaande bronhash en rechtenbeperkingen behouden. Onafhankelijke menselijke wetenschappelijke beoordeling blijft verplicht.

## Basis en wijziging

Actuele basis `ebcde930e1b4d5948d4b3962db795558a38e768a` / tree `716f71e0bdd880f0306512a7f97fc60316a1725e`, CI #74 run 48338776465/job 148427081035 success. Exclusieve schrijver A-ET9-CHAT-20261208-01, PR #3 open/draft. Main `ba78eace4fe488ad3537d8947943110421de7215`, fase10 PR #4 `5833d066d43738756b0711315a5c8209a8f011e4` behouden.

- `dev/phase-9/if97-property-interval-review.mjs`: preblob `28d283d90a63d22f5497a7d1f75179210e81d0fe`, correctieblob `93639ce4c5b5384abeb8913ceb35713bb31da101`. Externe qualityStateInternal guard accepteert uitsluitend eindige numerieke x in [0,1] met x=0 of x>=2^-1022. Weigering vóór p/T/quality-rekenwerk, zonder eigenschappen/druk/temperatuur. Geen wijziging van interne binary decoder, afgeleiden, intervalrekenen, routergrenzen, quality-mengformule, referenties of resourceguard. De self-contained guard is nodig voor dezelfde geïsoleerde Node-/Chromium-ontwerpproef; de Node-entry vergelijkt rechtstreeks met de echte lokale registerfuncties, geen mock. Dit is geen duplicaat-productievalidator.
- `dev/phase-9/if97-property-interval-browser.mjs`: correctieblob `50b9b20c3e8f36b3dbeb8eac574dfa0e107ae349`. Aangepaste expliciete aantallen voor de uitgebreide grensproef en gewijzigde verwachting van MIN_VALUE; volledige deepEqual Node/Chromium, nul externe requests en pageerrors blijven vereist. Geen workflowwijziging.
- Ongewijzigd: `js/engineering/units/quantities.js` blob `ee2fcdece5ec6efead04f23a1d7288fbea4c8830` (finite/validateValue/parseNumber), `js/engineering/units/registry.js` blob `7323b3893cb4aabbd6ae46cdefba497f62162377` (toSI, massFraction units); bevroren `if97-fixtures.json` blob `342e56fda3d7181cd190b6f80407b7c078a3665f`, Gibbs-transcriptie `32b49d37ddf6f92b2f306d0ccd4e1d8438100bb0`, domeinproof `64e4d72196d2b1b452034121e09a20aca3a11d49` en grensmonotonie `d128e26f759d4c1fa7d4a7ffff57b4ab71b26a86`. V9-01 en alle bevroren toleranties intact.

## Grenscontract en bewijs

Fysieke massafractie [0,1] ongewijzigd. Bestaande representatievoorwaarde: voor niet-nul x minimaal kleinste normale binary64 2^-1022 (2.2250738585072014e-308); subnormale externe invoer wordt geweigerd, niet afgevlakt. Geen extrapolatie, geen wijziging van intern modeldomein. Bij -0 geldt het bestaande nulcontract; geen signed-zero-eigenschapstatus. Bij een inwendige normale waarde kan afgeronde eigenschap gelijk zijn aan endpoint; status blijft two-phase. T08-R03 blijft van toepassing voor de interne temperatuurgrens.

| Externe x | Verwachte status in beide varianten |
|---|---|
| Number.MIN_VALUE, grootste subnormaal, halve kleinste normale | domain, geen resultaat |
| Negatieve subnormaal en negatieve normale | domain, geen resultaat |
| 0 en -0 | liquid-endpoint |
| 2^-1022, eerstvolgende normale waarde | two-phase |
| Direct onder 1 | two-phase |
| 1 | vapor-endpoint |
| Direct boven 1, NaN, ±Infinity, null, string, boolean | domain, geen resultaat |

Lokaal uitgevoerd: 18 x-gevallen per variant p,x en T,x, 36 totaal, waarvan 24 geweigerd met uitsluitend status en zonder toename van bewaakte floor/ceil-bewerkingen; 12 geldige x-gevallen met vijf correct afgeronde eigenschappen zonder cp. 102 grens-/statuscontroles (eerder 84; 18 toegevoegd), 174 afgeronde en 18 negatieve bevroren referenties, 40 unieke afrondingen, 6 rho, 256 inverse, 4 negatieve resourceguards. Geobserveerd maximum 24208 floor/ceil en 1075 operandbits ongewijzigd. Dit is lokale ontwerpproef, geen onafhankelijke technische eindaftekening of native prestatiebewijs.

Exacte nieuwe CI moet bovendien 36 pariteitschecks tegen echte validateValue('massFraction',x), 36 tegen toSI(x,'w') en 8 lexicale/eenheidspijplijngevallen tegen parseNumber/toSI uitvoeren, inclusief niet-nul tokenonderloop en omzetting naar subnormaal bij procent/ppm. De 36 gevallen zijn onafhankelijk opgebouwd met rekenkundige machineburen. Behoud originele parser-/unitdiagnose en weigering; geen algemene semantiekwijziging. Browserproef herhaalt dezelfde status-/eigenschapsresultaten offline.

## Gerichte onafhankelijke herreview

Beoordeel uitsluitend T08-B07-F01 op de correctiecommit en exacte geslaagde CI (zie actuele PR #3-bewijsregistratie), vergelijk tegen bovenstaande preblobs en bevroren reviewkandidaat. Controleer:
1. Oorzaak en fail-closed weigering vóór berekening in beide quality-varianten; normale buren en nul/1-status.
2. Werkelijke registry-/toSI-/parserpariteit in joblog, correcte browserstatus en volledige behoudscontrole van bevroren referenties, tolerantie, bron, overige numerical proof en runtime.
3. Behoud van de geaccepteerde quantity kinds, T08-R03, modeldomein en bestaande unitsemantiek. Geen heropening van B02–B06 en B08–B10 zonder concrete regressie. Rapporteer B07-F01 PASS/FAIL/NOT RUN, exacte refs en beperkingen; de historische B07 FAIL blijft tot onafhankelijke herreview. B01 blijft NOT RUN zolang originele bytes niet rechtmatig beschikbaar en hash niet geverifieerd; geen nieuwe bronrechtenclaim.
4. Afzonderlijke menselijke wetenschappelijke beoordeling, formele bronpoort en toekomstige productie-/platform-/integratiepoorten blijven open. Geen T08-productieimplementatie, H07/T07, Core, schema, fase10, merge, release of publicatie. Formeel 112/189.

Geen wijzigingen door reviewer; uitsluitend leesgerichte terugkoppeling.

## Onafhankelijke gerichte herbeoordeling — PASS, 9 december 2026

[Opdrachtgeveroverdracht 18:36 CET](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7560188714): T08-B07-F01 **PASS** op correctiecommit `1fb10388b4c660fd839bd0e85bb7ae4b8899c3f0`, tree `5259f4825de3f723c7f776a2b8bd2098b585431e`, [CI #75](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48342168923), job 148439328400. De onafhankelijke leesreview bevestigt weigering subnormale quality-invoer, normale grenswaarden, 36 quality-invoergevallen, 24 weigeringen vóór bewaakt rekenwerk, 80 werkelijke register-/conversie-/parsercontroles, offline Chromium-pariteit en volledige treevergelijking met behoud van bevroren fixtures, toleranties, bestaande unitsemantiek, T08-R03, overige numerieke bewijsvoering en runtime. Dit is registratie van het door opdrachtgever overgedragen onafhankelijke oordeel, geen zelfaftekening. De historische FAIL en correctieopdracht hierboven blijven intact. Geconsolideerd 9 PASS, 0 FAIL, 1 NOT RUN; B01 blijft NOT RUN zolang originele-bytehash niet onafhankelijk geverifieerd is. Geen bronpoortsluiting of productiebevoegdheid; afzonderlijke menselijke wetenschappelijke beoordeling en productie-/platform-/integratiepoorten blijven open. Formeel 112/189. Geen H07/T07-start, Core/schema/fase10, merge, release of publicatie.

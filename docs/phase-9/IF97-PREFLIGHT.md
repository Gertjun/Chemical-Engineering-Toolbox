# T08 source preflight — not yet admitted for implementation
IAPWS R7-97(2012) official PDF https://iapws.org/public/documents/UWTF-/IF97-Rev.pdf, 49 pages. On 2026-12-04 visually checked cover and printed pp.33–36 (PDF indexes 32–35): attribution permission, Eq29 implicit quadratic, Eq30 forward and Eq31 backward, Table34 all ten coefficients, Table35/36 references. PDF access through read-only web viewer successful; byte-download via execution environment failed DNS, so mandatory original asset hash and full source/fixture manifest remain open. No source bytes or coefficient implementation added. Full R1/R2 source tables and independent boundary review still needed. Selected saturation scope 273.16–623.15 K, inverse corresponding pressure range; do not extend to critical region. Published verification points (SI), half-last-digit rounding allowance as V9-01:
| source | input | reference | half last digit |
|---|---:|---:|---:|
| Table35 | 300 K | 3536.58941 Pa | 0.000005 Pa |
| Table35 | 500 K | 2638897.76 Pa | 0.005 Pa |
| Table35 | 600 K | 12344314.6 Pa | 0.05 Pa |
| Table36 | 100000 Pa | 372.755919 K | 0.0000005 K |
| Table36 | 1000000 Pa | 453.035632 K | 0.0000005 K |
| Table36 | 10000000 Pa | 584.149488 K | 0.0000005 K |
Attribution: International Association for the Properties of Water and Steam. Independent high precision fixture plan: solve implicit Eq29 in beta for fixed theta, or in theta for fixed beta then physical T root; independently compare to official table and boundary values. This is a source inventory, not PASS; no production implementation, no T08 gate closure. Need source PDF original SHA256 via permitted access, full transcription cross-check and independent fixture generator/manifest. H07/T07 dependent and not started.


## Region 1/2 source preflight extension — 2026-12-05
Official source: IAPWS R7-97(2012), https://iapws.org/public/documents/UWTF-/IF97-Rev.pdf, 49 pages. Attribution: International Association for the Properties of Water and Steam. Visually inspected PDF indexes 0,5–8,12–16 (printed pages 1,6–9,13–17), including Tables 1–5,10–15 and equations 5–7,15–17. Cover allows publication with attribution; document's original byte hash still required before admission. A new direct curl attempt failed DNS (could not resolve iapws.org); viewer is readable, not equivalent to obtaining original bytes. No external runtime query or asset dependency; future standalone distribution ET-D22 applies.
Source inventory: R1 Table2 has 34 terms; p*=16.53 MPa and T*=1386 K. R2 Table10 has 9 ideal terms and Table11 43 residual terms; p*=1 MPa, T*=540 K. Use ordinary stable-region coefficients, not Table10 footnote metastable replacements. R for IF97 is 461.526 J/(kg K), not a newly rounded universal gas constant. Reference zeros are saturated liquid u,s at triple point (p.7); h is not set to zero there. Table3/12 dimensional property relations and derivative tables checked visually; B23 uses pressure in MPa and temperature in K before normalization. R1 source range p>=ps(T) to 100 MPa at 273.15–623.15 K; R2 ranges from low pressure to ps/B23/100 MPa across the temperature ranges on p.17. App scope remains stricter per METHODS: >=273.16 K, no ambiguous p,T saturation, no metastable region or R3/R5; final pressure floor and boundary margin not yet fixed. At B23 or numerical ambiguity, require documented deterministic classification and fail-closed behavior before implementation. R2 above critical temperature must not automatically be labeled vapor.
### Published verification references transcribed to SI before implementation
Tables 5 (printed p.9) and 15 (printed p.17), source above. Numeric values recorded with their decimal precision, including trailing zeros; no coefficient arrays or production formulas copied. Inputs exact as printed, p converted MPa→Pa. h,u from kJ/kg→J/kg; s,cp from kJ/(kg K)→J/(kg K); v in m³/kg, w in m/s. w is retained for source inventory only; not an approved output. rho is derived independently by reciprocal with propagated v rounding. This is a preflight, not a final fixture manifest or PASS of an implementation.

| Region | T K | p Pa | v m³/kg | h J/kg | u J/kg | s J/(kg K) | cp J/(kg K) | w m/s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 300 | 3000000 | 0.00100215168 | 115331.273 | 112324.818 | 392.294792 | 4173.01218 | 1507.73921 |
| 1 | 300 | 80000000 | 0.000971180894 | 184142.828 | 106448.356 | 368.563852 | 4010.08987 | 1634.69054 |
| 1 | 500 | 3000000 | 0.00120241800 | 975542.239 | 971934.985 | 2580.41912 | 4655.80682 | 1240.71337 |
| 2 | 300 | 3500 | 39.4913866 | 2549911.45 | 2411691.60 | 8522.38967 | 1913.00162 | 427.920172 |
| 2 | 700 | 3500 | 92.3015898 | 3335683.75 | 3012628.19 | 10174.9996 | 2081.41274 | 644.289068 |
| 2 | 700 | 30000000 | 0.00542946619 | 2631494.74 | 2468610.76 | 5175.40298 | 10350.5092 | 480.386523 |

Per cell V9-01 tolerance remains half the last digit in the SI decimal string + 1e-10*abs(ref). Preserve decimal strings when transferring to a final fixture manifest; do not infer rounding from binary64 formatting. Independent reference transcription sanity check on all six published states: h-u-p*v is within sum of half-last-digit bounds for h,u,p*v (p held as exact fixture input). Executed with JS Number on the transcribed references, not a production calculator:
| Region / T K / p Pa | h-u-pv J/kg | rounding bound J/kg |
|---|---:|---:|
| 1 / 300 / 3000000 | -4.000000e-5 | 1.015000e-3 |
| 1 / 300 / 80000000 | 4.800000e-4 | 1.040000e-3 |
| 1 / 500 / 3000000 | -4.274625e-11 | 1.015000e-3 |
| 2 / 300 / 3500 | -3.100000e-3 | 1.017500e-2 |
| 2 / 700 / 3500 | -4.300000e-3 | 1.017500e-2 |
| 2 / 700 / 30000000 | -5.700000e-3 | 1.015000e-2 |
All 6 satisfy this consistency check. It cannot prove transcription correctness for s,cp,w or numerical validity of production IF97. Before source gate: obtain exact PDF hash, double-transcribe coefficients with independent reviewer, validate all official cells and additional high-precision independent fixtures, prove boundary treatment, declare applicable outputs/limits and attribution. No new code, method admission, schema, runtime or test criterion changes. H07/T07 remain dependent and blocked.

## Originele bron en onafhankelijke vergelijking — 5 december 2026

De officiële IAPWS-download leverde de PDF van 49 pagina’s (406950 bytes). SHA-256 `c92f887e989cbf074af1fa982083dc54195d57691eab4fbc950ef6098d4cf1f4`. Publicatietoestemming met IAPWS-attributie staat op het titelblad; de PDF zelf wordt hier niet meegeleverd.

Een afzonderlijke controle vergeleek alle 48 velden uit tabellen 5 en 15 (zes toestanden, inclusief invoer, SI-omrekening en afronding) en alle zes invoer/uitvoerparen uit tabellen 35 en 36 met het origineel. De vastgelegde waarden en halve laatste cijfers kwamen overeen. Een onafhankelijke Decimal-bisectie van impliciete vergelijking 29 met één transcriptie van tabel 34 reproduceerde bovendien alle zes verzadigingsreferenties binnen V9-01. Zie [controlescript](../../dev/phase-9/if97-source-check.py). De berekende eindpunten dienen als voorbereidende fixturewaarden; volledige grens- en domeinvalidate blijft open.

T08 blijft in bronvoorbereiding. Onafhankelijke tweede coëfficiëntentranscriptie, dimensiecontrole, definitief fixturemanifest en regio-/domeinbewijs blijven vereist. H07 en T07 wachten op de toepasselijke T08-basis.


## Onafhankelijke dimensionele referentie en regio-overgangen — 5 december 2026

Bron: IAPWS R7-97(2012), officiële PDF en SHA-256 hierboven, visueel geraadpleegde gedrukte pagina's 6–9, 13–17, 33–34 en 40–43. Attributie: International Association for the Properties of Water and Steam. De [referentiegenerator](../../dev/phase-9/if97-gibbs-reference.py) bevat een eerste visuele transcriptie voor R1/R2 (34+9+43 termen) en een tweede transcriptie van R4 Tabel 34 die numeriek overeenkomt met de voorafgaande Decimal-transcriptie. De R1/R2-termen zijn daarnaast rij voor rij teruggelezen tegen de tekstextractie van dezelfde officiële tabellen; dit is een tweede weergavecontrole door dezelfde uitvoerder, geen onafhankelijk menselijk tweede transcript. B23 gebruikt alleen de eerste drie coëfficiënten van Tabel 1 (forward). Het document blijft bron van waarheid, niet de referentiegenerator. Een afzonderlijke onafhankelijke coëfficiëntenvergelijking voor de kandidaat blijft vereist.

**Dimensiecontrole:** met R=461.526 J/(kg K), p*=16.53 MPa (R1) of 1 MPa (R2), T*=1386 K (R1) of 540 K (R2) zijn pi=p/p* en tau=T*/T dimensieloos. Gamma en alle afgeleiden naar die coördinaten zijn dimensieloos. De kettingregel op g=RT gamma levert v=(RT/p) pi gamma_pi [m³/kg], h=RT tau gamma_tau [J/kg], u=h-pv [J/kg], s=R(tau gamma_tau-gamma) [J/(kg K)] en cp=-R tau² gamma_tautau [J/(kg K)]. rho=1/v [kg/m³]. In R2 is gamma de som van de ideale en residuele delen. R4 gebruikt p*=1 MPa en T*=1 K, inclusief de dimensieloze getransformeerde temperatuur en vierde machtswortel van gereduceerde druk; B23 gebruikt dezelfde p*/T* als R4. Gebruik nooit °C, gauge pressure of MPa zonder expliciete omzetting in de SI-kern. Bij een tweefasentoestand zijn v,h,u,s massaal additief, rho niet; cp/cv/w niet als mengselresultaat leveren.

De Python 3.13.5/mpmath 1.3.0 referentiegenerator gebruikt 60 decimale significante cijfers en differentieert de **dimensionele** Gibbs-energie naar p en T, dus niet de beoogde analytische productiederivaten. Lokaal uitgevoerd: alle 30 cellen voor v,h,u,s,cp van de zes gepubliceerde toestanden voldoen aan V9-01; grootste verhouding fout/tolerantie 0.9205150041 (R2, 700 K, 30 MPa). De originele afgeronde waarden blijven de primaire fixtures. w en cv niet toegelaten of als getest geclaimd. Deze vergelijking detecteert veel transcriptiefouten, maar bewijst niet elke coëfficiënt onafhankelijk.

**Grensonderzoek:** de hoogprecisiereferentie levert p_sat(273.16 K)=611.6570000106667082 Pa, p_sat(623.15 K)=16529164.252604625871 Pa en p_B23(623.15 K)=16529164.2526215718235 Pa. Verschil B23 minus verzadiging is circa 1.6945952e-5 Pa. Bij 863.15 K geeft B23 100000000.0000271830 Pa. Dit maakt exacte floating-point gelijkheid ongeschikt voor de overgangsclassificatie. Houd de bronintervallen expliciet, gebruik de verzadigingslijn voor T<=623.15 K; daarboven alleen R2 beneden B23 tot 863.15 K, daarboven R2 tot 100 MPa. R3/R5 en metastabiele gebieden blijven geblokkeerd. Definieer een conservatieve, onderbouwde grensband vóór code; geen stilzwijgende extrapolatie of afronding naar toegelaten regio. De drukondergrens 1 Pa is een te toetsen kandidaat, nog niet de vastgestelde productielimiet.

Bij 273.16, 300, 500, 600 en 623.15 K, p uit Eq.30, zijn de absolute R1/R2 Gibbsverschillen respectievelijk 3.68494, 5.90757, 3.06851, 0.39674 en 5.05425 J/kg, binnen de brongebonden Prague-grens 200 J/kg van §10.2 Tabel 44. Latente enthalpie en verschil in specifiek volume zijn positief bij alle vijf probes. Dit is alleen de delta-g-deelcontrole; de onafhankelijke Maxwell-vergelijking van delta-p_sat en delta-T_sat staat nog open. Niet afdwingen dat beide regio's exact dezelfde Gibbswaarde geven. R1/R3, R2/R3 en R2/R5 numerieke consistenties worden niet als gevalideerd aangemerkt omdat R3/R5 niet in scope zijn. Vijf extra high-precision grensnabije toestanden zijn door de generator afgedrukt als voorbereidende referenties; definitief fixturemanifest en expliciete negatieve classificatiefixtures moeten nog vastgelegd worden.

Geen bronpoortsluiting, implementatie, methodestatuswijziging, nieuwe runtime-afhankelijkheid of acceptatie. mpmath is uitsluitend een lokaal ontwikkelhulpmiddel. Coëfficiëntenvergelijking, finale grensband, volledige §10.2-controle en definitief fixturemanifest blijven vereist.


## Tweede tabeltranscriptie en Maxwell-review — 5 december 2026

De officiële IAPWS PDF opnieuw visueel geraadpleegd, gedrukte pp. 6 (Tabel 1 forward), 7 (Tabel 2), 13 (Tabel 10), 14 (Tabel 11), 34 (Tabel 34) en 42–43 (Eq.35, Tabel 44). Een afzonderlijke transcriptie in bronwetenschappelijke notatie is exact decimaal vergeleken met de eerder vastgelegde Python-referentie, zonder afronding naar binary64 bij de coëfficiëntenvergelijking. 99/99 termen/coëfficiënten, 262/262 afzonderlijke velden (inclusief exponenten) overeenkomend. Dit is onafhankelijk van de beoogde productiecode en een afzonderlijke transcriptie door dezelfde AI-uitvoerder, geen menselijke wetenschappelijke review.

[Reproduceerbaar controlescript](../../dev/phase-9/if97-table-maxwell-review.mjs), Node-compatible, uitgevoerde JS-controle bij deze wijziging. De Gibbsfuncties voor beide fasen worden gebruikt om met bisectie g_liquid=g_vapor op te lossen, bij vaste T en bij vaste Eq.30-verzadigingsdruk p. Uitsluitend voor de consistentieproef mogen de mathematische Gibbsfuncties net buiten hun stabiele domein worden geëvalueerd; absoluut geen toelating van zulke toestanden in de calculator. De Eq.30-druk dient als referentie, de temperatuur is de bijbehorende T (geen afzonderlijke Eq.31-implementatie). De absolute Gibbsresiduen van de gevonden wortels zijn <1e-6 J/kg. Officiële §10.2 Tabel 44 Prague-grenzen voor de toepasselijke sectie zijn 0.05% voor druk, 0.02% voor temperatuur, 200 J/kg voor Gibbs. De tabel meldt daarnaast werkelijk gemeten maxima 0.0069%, 0.0006%, 12 J/kg over veel meer punten; die zijn geen door deze steekproef bewezen globale maxima.

| T (K) | p Eq.30 (Pa) | Maxwell Δp (%) | Maxwell ΔT (%) | g_l-g_v (J/kg) |
|---:|---:|---:|---:|---:|
| 273.16 | 611.6570000 | 0.002924617 | -0.000147344 | 3.684938879 |
| 300 | 3536.5894130 | 0.004274323 | -0.000242379 | 5.907571504 |
| 350 | 41681.8004093 | -0.005484877 | 0.000379169 | -8.781485224 |
| 400 | 245753.1863041 | -0.003465466 | 0.000284542 | -6.210852227 |
| 450 | 932041.0791359 | 0.003868004 | -0.000367982 | 7.452090353 |
| 500 | 2638897.7562732 | 0.001559394 | -0.000167942 | 3.068514319 |
| 550 | 6117055.6396594 | -0.001135441 | 0.000135315 | -2.114965694 |
| 600 | 12344314.5783766 | -0.000263569 | 0.000033829 | -0.396743788 |
| 623.15 | 16529164.2526045 | -0.004330182 | 0.000566150 | -5.054245229 |

Alle 9/9 punten voldoen aan de drie officiële Prague-grenzen; 27/27 vergelijkingen. Geen algemene domeinclaim. Eq.31 blijft via de eerder uitgevoerde impliciete referentieproef en toekomstige productietest te controleren. Nog open vóór bronpoortsluiting: definitieve p-ondergrens en numerieke grensbanden, finale fixturemanifest met generatorversies en hashes, onafhankelijke hoogprecisie-proeven voor extra toestanden en controle van de exacte kandidaatcoëfficiënten. Geen productie-implementatie of methodeacceptatie.

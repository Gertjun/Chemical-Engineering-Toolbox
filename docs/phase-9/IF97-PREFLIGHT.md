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

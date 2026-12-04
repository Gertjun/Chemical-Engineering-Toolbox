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

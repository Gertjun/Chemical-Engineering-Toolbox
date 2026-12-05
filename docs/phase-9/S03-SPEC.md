# S03 — numerieke specificatie en referentiegevallen

Voorbereiding van WP9.4 en V9-09. De eerste tranche gebruikt ongewogen kleinste kwadraten voor twee vaste modellen. De [Misra1a-referentieproef](T06-S03-PREFLIGHT.md) legt de bronidentiteit, drie startpunten en gecertificeerde vergelijkingswaarden vast. De [analytische controles](../../dev/phase-9/s03-fixture-check.py) gebruiken uitsluitend synthetische gegevens en de Python-standaardbibliotheek.

## Schaling en geldigheidsgrenzen

Gebruik de genormaliseerde parametercoördinaten q = (a / Sy, b Sx), met Sx = max |xᵢ| en Sy = max |yᵢ| na omzetting naar SI. Vereis eindige positieve schalen, eindige getransformeerde waarden en ten minste drie waarnemingen. Het verzadigingsmodel vereist x ≥ 0. De expliciete parameterintervallen moeten in geschaalde coördinaten eindig en strikt geordend zijn, met de starts in het gesloten interval. Weiger niet-representeerbare parameters, resultaten of omrekeningen met een diagnose. Gebruik de geschaalde residuen rᵢ = (voorspelling − yᵢ) / Sy en minimaliseer f = Σrᵢ²/(2n). Rapporteer SSE in y²-eenheden. Het natuurlijke uitgangspunt is de bestaande voorlopige limiet van 2000 geselecteerde rijen. De praktijkproef bepaalt of de limiet uitvoerbaar is.

## Begrensde zoekstrategie en aftekening

Gebruik een gedempte trust-region-stap in de vrije coördinaten. Los het gestapelde kleinste-kwadratenprobleem op met QR en kolompivotering. Beperk een stap tot de eerste geraakte grens en beoordeel de werkelijke daling tegen de voorspelde daling op die begrensde stap. Herbereken de actieve set na acceptatie. Zet een coördinaat op de grens vast zolang de lokale dalingsrichting naar buiten wijst. Geef die coördinaat weer vrij zodra de dalingsrichting naar binnen wijst. Omdat vrijheidsgraden en identificeerbaarheid verschillende vragen zijn, beoordeel de rang van de volledige ongedempte geschaalde Jacobiaan, inclusief actieve coördinaten. Blokkeer bij een niet-eindige spectrale diagnose, σmax = 0 of σmin/σmax ≤ 1e-8.

Gebruik ∇f = Jᵀr/n en beoordeel de geschaalde KKT-residuen uit de exacte locatie. Op de ondergrens telt alleen een negatieve component en op de bovengrens alleen een positieve. Binnen het interval telt de volledige component. Vereis tegelijk norm∞ ≤ 1e-8, norm∞ van de laatste beoordeelde stap ≤ 1e-8 en |Δf|/max(1, |f_oud|) ≤ 1e-10. Een krimpende trust region alleen is onvoldoende. Bij een exact stationaire start kan een berekende nulstap door de toets, met volledige rang- en KKT-controle. Houd maximaal 200 iteraties per start en maximaal vijf deterministische starts aan. Annulering en uitputting leveren een diagnose zonder resultaat. Bij meerdere oplossingen die binnen de doelfunctietolerantie gelijkwaardig zijn, maar onderling meer dan 1e-6 verschillen in de norm∞ van q, blokkeer wegens ambiguïteit. Deze laatste grens is een ontwerpkeuze die nog op referentiegevallen getoetst moet worden.

## Fixturemanifest

| Controle | Referentie | Vereiste uitkomst |
|---|---|---|
| NIST Misra1a | Alle drie opgegeven starts en NIST-waarden | Bestaande V9-09-grenzen per start, inclusief SSE-bescherming bij de gecertificeerde start |
| Exact exponentieel | x=(0,1,2,3), y=(3,6,12,24), a=3, b=ln(2) | SSE ≤ n × (8 ulp(max abs(y)))² voor deze fixture in y², plus bestaande KKT- en stapcriteria |
| Niet-nul residu | x=(0,1,2), y=(6,9,6), a=7, b=0 | Lokaal stationair punt met SSE 6 en positief-definiete Hessiaan |
| Analytische Jacobiaan | Driepuntsverschil op x=0, 0,5 en 2 voor beide modellen | Afwijking ≤ 1e-8 × max(1, abs(afgeleide)) op de vastgelegde probes |
| Actieve bovengrens | x=(0,1,2), y=(3,6,12), 0≤a≤20 en −2≤b≤0 | a=7, b=0, SSE 42. KKT voldoet met negatieve b-gradiënt |
| Exact rangverlies | x=(1,1,1), y=(6,6,6) | Rangdiagnose ook bij SSE nul |
| Bijna rangverlies | x=(1, 1+1e-12, 1+2e-12), yᵢ=exp(xᵢ), a=b=1 | Geblokkeerd. Verhouding singuliere waarden < 9,14e-13 vóór de fixture-schaling, met de geschaalde toets uit te voeren in de kandidaat |
| Iteratiebudget | Misra1a vanaf (500, 0.0001), testlimiet één iteratie | Budgetdiagnose zonder parameters, SSE, grafiek of opslaan als geldige fit |
| Overloop | Exponentieel model, x=(0,1,2), start a=1, b=400, met a∈[0.5,2] en b∈[399,401] | Exp(800) leidt tot niet-eindige evaluatie en expliciete diagnose bij deze enkele start |

Het controlescript bevestigt de synthetische getallen en het centrale verschil. De rijen voor grensgedrag, iteratiebudget, ambiguïteit en overloop moeten nog door de Toolbox-kandidaat worden uitgevoerd. De bronpoort blijft open voor een onderbouwde onafhankelijke controle van de begrensde zoekstrategie en een expliciet ambiguïteitsreferentiegeval.

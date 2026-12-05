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


## Onafhankelijke grensreview en ambiguïteitsfixture — 5 december 2026

**S03-B01 (bronpoort nog open).** Alleen afkappen bij de eerste geraakte grens is niet voldoende voor een gekoppelde LM-stap. Neem het exponentiële model met x=(0, 0.5, 1), y=(0, 1, 1), q=(0.5, 0), q1 in [0.5,2], q2 in [-2,2]. Beide schalen zijn 1. De gradient is (-1/6,-1/8), en JᵀJ/n heeft elementen H11=1, H12=1/4, H22=5/48. De eerste coördinaat staat op de ondergrens maar de negatieve gradient wijst naar binnen. Voor demping 0.01 geeft de gedempte gekoppelde stap (-0.23144495, 1.60170428): de eerste coördinaat wijst juist naar buiten, dus naïef afkappen geeft staplengte nul terwijl KKT faalt. De haalbare richting -g levert bij staplengte 1 een voorspelde daling 0.02349175347 van het ongedempte Gauss-Newton-model. Dit is een lokaal modeltegenvoorbeeld; de onafhankelijke controle gebruikt directe lineaire algebra, niet de beoogde QR-productieoplossing.

Vereiste aanvulling vóór code: een haalbare geprojecteerde gradient-/Cauchy-stap als terugval wanneer de begrensde QR-stap geen positieve modeldaling geeft of onvoldoende daalt ten opzichte van de Cauchy-referentie. Bereken deze in de doorsnede van box en trust region; activeer/deactiveer grenzen op basis van lokale gradient en behoud de bestaande KKT-, rang-, stap- en objectiefcriteria. Leg de exacte demping-, radius- en acceptatie-update, voorspelde-dalingsberekening, numerieke grensbehandeling en voldoende-dalingsparameter vooraf vast en toets deze onafhankelijk. Een nulstap door afkappen mag nooit als convergentie gelden wanneer KKT faalt. Referentie voor het ontwerpprincipe: Gould, Orban en Toint, *Numerical methods for large-scale nonlinear optimization*, Acta Numerica 14 (2005), https://www.numerical.rl.ac.uk/media/people/nick-gould/GoulOrbaToin05_acta.pdf (geprojecteerde gradientboog en gegeneraliseerd Cauchy-punt; broninventaris, volledige beoordeling nog open). Geen claim dat de Toolbox-strategie hetzelfde algoritme of een bewezen globale convergentie heeft.

**S03-A01 (ambiguïteit).** Exponentieel model, x=(-1,0,1), y=(1,-1,1), a in [0,2], b in [-2,2], starts (0.4,-1.5) en (0.4,1.5). Sy=Sx=1. Met c=cosh(b) volgt door analytische eliminatie van a: a=(2c-1)/(4c²-1)=1/(2c+1), SSE=3-(2c-1)/(2c+1)=2+2/(2c+1). De SSE is strikt dalend in |b| en heeft dus twee even goede globale minima op b=±2, a=0.11731042782619837, SSE=2.2346208556523965. Verschil in q is exact 4; geschaalde rangverhouding 0.01593761998 bij beide oplossingen, dus geen rangverlies. KKT: a-gradient numeriek nul; b-gradient +0.0332745981 bij de ondergrens en -0.0332745981 bij de bovengrens. Beide voldoen aan de analytische KKT-toets. De bestaande ambiguïteitsgrens wordt ruim overschreden. Verplicht: bij beide convergente starts diagnose ambiguïteit, geen parameters/SSE als geldige fit, geen opslaan of grafiek als geldige fit. Bij een mislukte start geen stilzwijgende selectie van de andere start als gevalideerde fit. Dit is een synthetische wiskundige fixture, geen claim van fysische toepasbaarheid van de exponentiële functie op negatieve y.

Uitgevoerde onafhankelijke preflight in Python 3.13.5, NumPy 2.3.5, SciPy 1.17.0: beide externe bounded least-squares starts leverden dezelfde analytische SSE en verschillende b-grenzen. De onafhankelijke optimizer gebruikt zijn eigen terminatie, niet de Toolbox-criteria. Zie [script](../../dev/phase-9/s03-bound-review.py). De exacte uitkomsten, rang en KKT op de analytische punten en het clipping-tegenvoorbeeld zijn onafhankelijk gecontroleerd. De kandidaat moet later beide fixtures, waaronder grensvrijgave en daadwerkelijke KKT-/stapaftekening, doorlopen; geen productiecode of bronpoortsluiting.


## Geprojecteerde trust-region: ontwerpverfijning en uitvoerbare proef — 5 december 2026

Gould, Orban en Toint, Acta Numerica 14 (2005), pp. 299–361, DOI 10.1017/S0962492904000248, gedrukte p.313 en vergelijking (3.1), opnieuw visueel geraadpleegd. De relevante eigenschap is een haalbare stap met modeldaling ten minste gelijk aan een Cauchy-referentiestap; niet blind afkappen van een gekoppelde richting. Eigen afleiding voor precies twee parameters, geen overgenomen algoritmecode en geen globale convergentieclaim.

Ontwerpvoorstel voor de volgende bronpoort, dat de eerdere naïeve afkapstrategie vervangt:
- Trust region in geschaalde coördinaten met infinity-norm; beginradius 1, intersectie met de expliciete parameterbox. Gebruik d_c(t)=clip(-t g, max(l-q,-radius), min(u-q,radius)), t>=0. Elke coördinaat heeft maximaal één knik. Beoordeel t=0, alle knikken en het inwendige minimum van ieder kwadratisch segment, op basis van Jd en Js. Kies grootste positieve voorspelde daling. Voor een niet-stationaire toestand met een haalbare negatieve-gradiëntcomponent bestaat in exacte rekenkunde een voldoende kleine positieve t met positieve daling: lineaire term -t||g_free||² domineert de kwadratische term. Numeriek falen blijft mogelijk en moet geblokkeerd worden.
- Gedempte QR met kolompivotering op [J_free/sqrt(n); sqrt(lambda) I], RHS [-r/sqrt(n); 0]; begin lambda=1e-3. Projecteer de stap op de doorsnede van box en trust region. Kies de QR-kandidaat alleen indien de ongedempte modeldaling P=-g·d-||Jd||²/(2n) ten minste de Cauchy-daling bedraagt. Beoordeel opnieuw op de werkelijk representeerbare q_next-q, niet op een abstracte onbegrensde stap. Actieve set herberekenen na geaccepteerde stap.
- Werkelijke daling via (r-r_new)·(r+r_new)/(2n) om onnodige subtractie van twee bijna gelijke SSE's te vermijden. Accepteer P>0, werkelijke daling >0 en ratio >=0.1. Bij ratio >=0.75: radius min(1e6,max(radius,2||d||∞)); lambda max(1e-16,lambda/4). Bij afwijzing: radius/4; lambda min(1e16,4lambda). Middelmatige geaccepteerde ratio laat beide ongewijzigd. Dit zijn voorlopige numerieke instellingen, niet nieuwe acceptatietoleranties.
- Bestaande drievoudige KKT-/stap-/doelfunctietoets behouden, met volle ongedempte rangdiagnose. Als alle drie al voldoen maar de beoordeelde stap nog aantoonbaar verbetert volgens de acceptatieregel, accepteer die stap en herbeoordeel binnen hetzelfde iteratiebudget. Dit voorkomt vroegtijdig aftekenen van een exact-model-fixture. Geen verhoging van 200 iteraties of 5 starts. Nooit parameters/SSE teruggeven bij mislukte start.
- Voor productie nog expliciet vereist: eindige schalen/box/knikken/modeldaling, checks na werkelijke projectie (inclusief Cauchy-daling na floating-point afronding), positieve radius, nul-rang of ongeldige spectrale diagnose, overflow in de geschaalde accumulatie of terugomrekening, deterministische tie-break, multistartwrapper met alle starts succesvol of fail-closed, annulering, numeriek onderbouwde stabiliteit, en uitvoerige boundary/adversarial tests. Bevestig definitieve bronidentiteit en review vóór productiecode. Het onderstaande prototype is nadrukkelijk geen gevalideerde solver, gebruikt SciPy QR/SVD uitsluitend tijdens het ontwerp en voert niet alle productiediagnoses uit.

### Lokale ontwerpproef

[Prototype](../../dev/phase-9/s03-bound-prototype.py), getest Python 3.13.5, NumPy 2.3.5, SciPy 1.17.0; lokale SHA-256 8f1ab47e3519729a14e7a3f180520f8dc32187314793d7b7fc7044456a8f2770, verwachte Git blob 62941678ceef85121dbd795922b4e54ae74c4033. Uitvoerbare synthetische proeven en optionele NIST-bestandsinvoer met vooraf vastgelegde bronhash. De lokale NIST-run gebruikte de 14 handmatig gelezen rijen uit de officiële NIST-webweergave (geen nieuwe byte-download: DNS faalde), dus geen nieuwe originele-byte-hashcontrole. De bronwaarden worden niet meegebundeld. De drie starts kregen voor deze proef a in [1,1000], b in [1e-8,0.01] in de oorspronkelijke NIST-coördinaten; deze ruime grenzen zijn uitsluitend benchmarkinstellingen, geen fysieke default. De geschaalde KKT-, stap- en objectiefcriteria zijn in de ontwerpproef gebruikt, geen onafhankelijke implementatieaftekening.

| Proef | Gemeten uitkomst |
|---|---|
| Misra1a, start 1 | SSE 0.1245513889443993; 15 voorafgaande iteraties; parameters en SSE binnen 1e-5 |
| Misra1a, start 2 | SSE 0.12455138894440225; 8 voorafgaande iteraties; parameters en SSE binnen 1e-5 |
| Misra1a, gecertificeerde start | SSE 0.1245513889443967; eerste iteratie; relatieve verslechtering t.o.v. gecertificeerde SSE <1e-10 |
| Exact exponentieel | SSE in oorspronkelijke y-eenheden 1.1517369216226772e-28 <= 3.2311742677852644e-27; 30 voorafgaande iteraties |
| Actieve bovengrens | a=7, b=0, SSE=42 |
| Niet-nul residu | a≈7, b≈0, SSE≈6 |
| S03-A01 | beide afzonderlijke starts vinden b=±2, SSE 2.2346208556523965; test detecteert ambiguïteit; volledige wrapper nog niet gebouwd |
| S03-B01 | vanaf vastgelopen voorbeeldstart naar a=0.5, b≈0.77824663, SSE 0.32661609960168697 < 0.75 |
| Exact/bijna rangverlies | beide geblokkeerd |
| Budget één iteratie | geblokkeerd zonder parameters/SSE |
| Overloop | geblokkeerd zonder parameters/SSE |

De eerste proef zonder verfijning stopte bij exact exponentieel met geschaald teruggerekende SSE 1.0142246380231068e-20 en miste de bestaande veel strengere near-zero fixture. De bovenstaande verfijningsregel is daarom toegevoegd; tolerantie niet verruimd. De tabel rapporteert prototype-uitkomsten, niet de CI-uitkomsten van een productiesolver. Nog open: definitieve fail-closed binaire64-grensregels, onafhankelijke stap-/QR-review, volledige definitieve bronpoort en kandidaatimplementatie. Geen runtimebestand of dependency toegevoegd.

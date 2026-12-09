# Onafhankelijke referentievoorbereiding T06 en S03

Peiling 5 december 2026. De onderstaande controles zijn uitgevoerd zonder Toolbox-rekenkern. De bronpoorten en de technische acceptatie blijven open.

## WP9.3d · T06 — ideale damp-vloeistofverhouding

[IUPAC Gold Book, Raoult’s law, editie 5 (2025)](https://doi.org/10.1351/goldbook.15349) bevestigt de relatie tussen vloeistofmolfractie, partiële dampdruk en druk van de zuivere stof bij ideaal fase-evenwicht. De bibliografische bron voor het flashprobleem is [Rachford & Rice (1952)](https://doi.org/10.2118/952327-G). [Chemicals 1.5.2, voorbeeld bij flash_inner_loop](https://chemicals.readthedocs.io/chemicals.rachford_rice.html#chemicals.rachford_rice.flash_inner_loop) biedt een onafhankelijk openbaar solvervoorbeeld. Alleen documentatie en numerieke referenties geraadpleegd.

- **Synthetische binaire referentie.** Neem `p* = (180000, 60000) Pa`, `p = 100000 Pa abs` en toevoer `z = (7/15, 8/15)`. Uit Raoult en sluiting van de afzonderlijke fasen volgt `x = (1/3, 2/3)` en `y = (3/5, 2/5)`. Uit de hefboomregel volgt `beta = 1/2`. Voor een samenstelling gelijk aan `z` is de belpuntsdruk `116000 Pa` en de dauwpuntsdruk `2700000/31 Pa`. Boven de belpuntsdruk, bijvoorbeeld bij `120000 Pa`, ligt de vloeistofregio. Onder de dauwpuntsdruk, bijvoorbeeld bij `80000 Pa`, ligt de dampregio. Dit zijn rationale handwaarden voor een vaste temperatuur met synthetische verzadigingsdrukken.
- **Onafhankelijke driecomponentenreferentie.** Voor de gepubliceerde solverinvoer `z = (0.5, 0.3, 0.2)` en `K = (1.685, 0.742, 0.532)` gaf de kwadratische oplossing hieronder de enige wortel in `(0, 1)`: `beta = 0.690730262773854314`. De berekende `x` en `y` wijken elk per component minder dan `3e-13` af van het afgedrukte voorbeeld. Deze referentie toetst de numerieke faseverdeling bij gegeven K-waarden. De toepasbaarheid op een echt mengsel vraagt afzonderlijke fysische brongegevens.

Berekening in Python 3 met standaardbibliotheek `decimal`, 60 significante cijfers. Stel `d_i = K_i - 1`. Vermenigvuldig de sluitingsvergelijking met de drie noemers. De coëfficiënten van `A beta² + B beta + C` zijn `A = d_1 d_2 d_3`, `B = Σ z_i d_i Σ_{j≠i}d_j`, `C = Σ z_i d_i`. Kies de wortel in het fysieke interval en bereken `x_i = z_i / (1 + beta d_i)` en `y_i = K_i x_i`.

Open vóór implementatie. Pin één passende T03-broncombinatie met geldige overlappende temperatuurintervallen en beoordeel de parameterrechten. Leg classificatie bij bel- en dauwpunt, numerieke degeneratiegrens, domein en volledig fixturemanifest voor V9-07 vast.

## WP9.4 · S03 — niet-lineaire regressie

De officiële [NIST Misra1a-referentiepagina](https://itl.nist.gov/div898/strd/nls/data/misra1a.shtml) en het originele [NIST ASCII-bestand](https://www.itl.nist.gov/div898/strd/nls/data/LINKS/DATA/Misra1a.dat) zijn geraadpleegd. SHA-256 van de ongewijzigde bytes is `9d3194d537d9a6bbf92eb819504070923a1885d0191f40b6b3aaeedd130b98e2`. De 14 datarijen staan op regel 61–74 in volgorde **y, x**. De databron blijft extern. Fysische eenheden worden niet ingevuld met aannames.

Het NIST-model is `y = a(1 − exp(−b x))`. De gepubliceerde starts zijn `(500, 0.0001)` en `(250, 0.0005)`. De derde start uit V9-09 gebruikt de gecertificeerde parameters `(238.94212918, 0.00055015643181)`. NIST rapporteert SSE `0.12455138894`. Onafhankelijke herberekening met deze afgeronde parameters geeft SSE `0.12455138894440552010`. Het relatieve verschil is `3.54e-11`, binnen de bestaande `1e-10` grens voor de gecertificeerde start. Dit bevestigt de interpretatie van bestand, kolommen en objectieffunctie. Een solverrun vanaf de drie startpunten blijft vereist.

```python
from decimal import Decimal as D, localcontext
from hashlib import sha256
from pathlib import Path

raw = Path("Misra1a.dat").read_bytes()
assert sha256(raw).hexdigest() == "9d3194d537d9a6bbf92eb819504070923a1885d0191f40b6b3aaeedd130b98e2"
rows = [tuple(map(D, line.split())) for line in raw.decode("ascii").splitlines()[60:74]]
assert len(rows) == 14
with localcontext() as ctx:
    ctx.prec = 60
    a, b = D("238.94212918"), D("0.00055015643181")
    sse = sum((a * (1 - (-b * x).exp()) - y)**2 for y, x in rows)
    ref = D("0.12455138894")
    assert abs(sse - ref) <= D("1e-10") * abs(ref)
```

De primaire LM-bron is [J. J. Moré, Argonne National Laboratory, 1977, §§2–3 en 6](https://digital.library.unt.edu/ark:/67531/metadc1448594/). Het [archiefexemplaar](https://digital.library.unt.edu/ark:/67531/metadc1448594/m2/1/high_res_d/7256021.pdf) heeft SHA-256 `5d72d5b8befc5d3a29c0b2061e32e208531d17b2e7d07e608c34be6ac19104b9`. §3 beschrijft het gestapelde gedempte kleinste-kwadratenprobleem en QR met kolompivotering; §6 behandelt de schaling. Dit levert geen geverifieerde strategie voor activering van parametergrenzen of KKT-aftekening.

Een exacte synthetische referentie voor `y = a exp(b x)` gebruikt `x = (0, 1, 2, 3)`, `y = (3, 6, 12, 24)`, `a = 3`, `b = ln(2)` en wiskundige SSE nul. Neem voor de numerieke toets een expliciete absolute SSE-tolerantie op basis van de orde van grootte en de outputdimensie, zoals V9-09 vereist. Open vóór implementatie. Leg de strategie voor actieve parametergrenzen en de schalen voor KKT, stapgrootte en rang vast. Breid het fixturemanifest uit met numerieke afgeleidecontrole, actieve begrenzing, niet-convergentie en rangverlies. Beoordeel distributietoestemming afzonderlijk als de NIST-data later gebundeld worden.


### Uitgevoerde Misra1a-referentieproef

Uitgevoerd met Python 3.12.16, NumPy 2.3.5 en SciPy 1.17.0. De [controle](../../dev/phase-9/s03-reference-check.py) gebruikt de ongewijzigde NIST-download als invoer. Draai `python dev/phase-9/s03-reference-check.py /pad/naar/Misra1a.dat`. De onafhankelijke optimizer gebruikt trust-region reflective met een numerieke driepunts-Jacobiaan, zonder parametergrenzen voor deze referentieproef. De parameterschalen zijn max |y| en 1/max |x|.

| Start (a, b) | a | b | SSE | Grootste relatieve fout tegen NIST |
|---|---:|---:|---:|---:|
| (500, 0.0001) | 238.94212920633 | 0.00055015643173209 | 0.12455138894440 | 1.42e-10 |
| (250, 0.0005) | 238.94212917933 | 0.00055015643180466 | 0.12455138894440 | 3.54e-11 |
| Gecertificeerde parameters | 238.94212917992 | 0.00055015643180320 | 0.12455138894440 | 3.54e-11 |

Alle drie voldoen aan de referentietolerantie van V9-09 (1e-5 relatief). Vanaf de gecertificeerde start blijft de SSE binnen de toegestane relatieve verslechtering van 1e-10. SciPy beëindigde alle drie runs op stapgrootte. De resultaten leggen de vergelijkingswaarden vast. De volledige Toolbox-convergentietoets vereist ook KKT, stabiele doelfunctie en rangcontrole.

### Analytische fixtures voor begrenzing en rangverlies

- Actieve bovengrens. Gebruik y = a exp(b x), x = (0, 1, 2), y = (3, 6, 12), a ≥ 0 en b ≤ 0. Iedere toegelaten voorspelling is niet-stijgend. Voor een stijgende meetreeks kan een niet-stijgende fit de constante fit op het gemiddelde niet verbeteren: hun gecentreerde inproduct is hoogstens nul. Het optimum is a = 7, b = 0, SSE = 42. De ongeschaalde SSE-afgeleiden op dit punt zijn ∂SSE/∂a = 0 en ∂SSE/∂b = −126. De negatieve b-afgeleide is verenigbaar met de actieve bovengrens.
- Rangverlies. Gebruik hetzelfde model met x = (1, 1, 1) en y = (6, 6, 6). Alle rijen van de Jacobiaan zijn identiek en iedere combinatie met a exp(b) = 6 heeft SSE nul. Verifieer dat de methode geen gevalideerde fit levert, ook bij exact nul residu.

De schalen voor de Toolbox-convergentietoets, de begrensde zoekstrategie, de niet-convergentiefixture en het volledige fixturemanifest blijven open vóór productiecode.

### T06-R01 — exacte referentie voor conditionering van de dampfractie (6 december 2026)

De [synthetische referentieproef](../../dev/phase-9/t05-t06-interval-review.py), Git-blob `c79c8f7385ca7b712e4164ce81aa43c3d967f8e5`, gebruikt exacte Fraction-aritmetiek, geen Toolbox-rekenkern of empirische stofgegevens. Voor vaste beta in [0,1] en exacte niet-negatieve z is d/dK van (K−1)/(1−beta+beta K) gelijk aan 1/(1−beta+beta K)^2 > 0. RR met componentgewijze onder-/bovengrenzen van K omvat daarom alle toegelaten RR-waarden. Bij strikt bewezen tekens RR_low(0)>0 en RR_high(1)<0 begrenzen de wortels van beide extremale monotoon dalende functies alle mogelijke dampfracties. De proef bisecteert de twee extremale curves in 80 gepaarde iteraties, vergelijkt de gecombineerde intervalbreedte en residubovengrens met de bestaande 1e-10-eisen en diagnosticeert onzekerheid in plaats van een valide resultaat af te geven.

| Synthetische case | Halve breedte K-interval | Breedte beta-interval | Referentiediagnose |
|---|---:|---:|---|
| z=(0.5,0.5), K=(2,0.5) | 1e-13 | ca. 5e-13 | two-phase |
| delta=1e-6, z=((1+delta/4)/2,(1−delta/4)/2), K=(1+delta,1−delta) | 1e-13 | ca. 0.2 | beta-uncertain |

Zonder K-onzekerheid is de analytische wortel van de tweede case exact 0.25. De K-intervallen zijn illustratieve synthetische rekenonzekerheden, geen afgeleide T03-onzekerheidsbudgetten. De afzonderlijke liquid/vapor/bubble/dew/degenerate/phase-uncertain-fixtures en 10-componentenfixture met nulcomponenten slagen. Geen endpoint-nulband op basis van residutolerantie. Componentclosure is algebraïsch exact voor iedere beta met x_i=z_i/(1−beta+beta K_i), y_i=K_i x_i; bovendien sum(x)=1−beta RR, sum(y)=1+(1−beta)RR bij exact sluitende z. Numerieke afronding van x/y en onzekerheid in z, T03-p_sat, p, K en modeltoepasbaarheid vereisen afzonderlijke budgetten. De proef is een referentieoracle; de definitieve begrensde doelaritmetiek, bronrechten, domein en fixtures blijven open. V9-07 en maximum 100 iteraties blijven ongewijzigd. Geen productie-implementatie of bronpoortsluiting.


### T06-R02 — gemeenschappelijke druk en componentomhullingen (8 december 2026)

Nieuwe [exact-rationele ontwikkelproef](../../dev/phase-9/t06-pressure-envelope-review.mjs), blob `4b5be01daa586f7ae198f8f92bc1699f54c04ab0`. Bij exact sluitende, niet-negatieve z en positieve verzadigingsdrukken s_i gelden Pb=sum(z_i s_i), Pd=1/sum(z_i/s_i). Gewogen AM/HM geeft Pd<=Pb, gelijk uitsluitend wanneer alle actieve s_i gelijk zijn. Met K_i=s_i/p volgt RR(0)=Pb/p-1 en RR(1)=1-p/Pd. Voor onafhankelijke positieve intervallen s_i en één gemeenschappelijk p-interval zijn beide drukken monotoon in elke s_i; RR extremen voor vaste beta volgen uit alle lage s_i en hoge p respectievelijk alle hoge s_i en lage p. Dit behoudt de gemeenschappelijke drukcorrelatie voor deze extremen. Exacte actieve-componentgrenzen; onzekere fasegrens is geen kunstmatige nulband. Gelijk actieve s_i bij verzadiging is degeneratie (ook pure limit), geen gekozen dampfractie.

De 60-staps exacte rationele extremale bisecties geven beta-omhulling; bestaande V9-07 breedte en worst-case residu 1e-10 blijven ongewijzigd. Componentomhulling op beta/K-rechthoek: x=z/(1-beta+beta K); noemer bilineair en positief, extrema op hoekpunten. y=z K/(1-beta+beta K) monotoon in K bij vaste beta en in beta bij vaste K (richting afhankelijk van K-1), dus eveneens hoekpunten. Deze conservatieve omhullingen zijn geen nieuwe toegestane outputtoleranties of modelnauwkeurigheid. Exacte componentclosure uit R01 blijft; afgeronde productie-uitvoer moet later ook V9-07 closure, residual, branch, resource- en domeinchecks halen. Geen arbitraire renormalisatie of tweede fase bij single-phase.

Uitgevoerd in JS-werkcontext: 10 expliciete fase-/degeneratie-/onzekerheidsgevallen, 100 analytisch geconstrueerde meercomponentenreferenties via bekende vloeistofsamenstelling, Raoult en hefboomregel (onafhankelijk van de inverse RR-route), nominale en verbrede beta-omhullingen, 2212 inclusiechecks op analytisch bekende x/y-waarden. 200 extra synthetische drukhoekpunten: beta-brackets geheel ingesloten, componentomhullingen gecontroleerd op overlap (geen claim dat de hoekpunt-bracket zelf steeds volledig ingesloten is). Alle geslaagd. De 1e-15 Pa verbredingen en near-degenerate cases zijn uitsluitend synthetische numerieke referentie-intervallen, geen geschatte T03-model- of meetonzekerheid. Geen doelengine-, volledige domein-, materiaal- of productievalidatie. Exacte nieuwe CI vereist; T03-broncombinatie, rechten, onderbouwd p_sat-foutbudget, definitief parser-/composition-/outputcontract, volledige fixtures en onafhankelijke review blijven open.

### T06-R03 — toetsing van afgeronde tweefase-uitvoer (9 december 2026)

[Ontwerpproef](../../dev/phase-9/t06-rounded-output-review.mjs), blob `687b1d0458d55495f924106d3bac901bd0f240d6`. Vervolg op R01/R02: toets de daadwerkelijk representeerbare beta, x_i en y_i, niet alleen het vóór afronding bewezen interval. Exacte dyadische representatie van de binary64-uitvoer, onafhankelijke rationale voer-/verzadigingsdrukreferenties. Voor een vooraf analytisch bewezen niet-gedegenereerde tweefasetoestand worden 0<beta<1 en 0≤x_i,y_i≤1 gecontroleerd, gevolgd door RR(beta), Σx-1, Σy-1 en (1-beta)x_i+beta*y_i-z_i met de bestaande absolute grens 1e-10 (V9-07). Geen stilzwijgende renormalisatie. Voor positieve actieve z_i die als x_i=0 of y_i=0 afgerond worden en voor een inwendige beta die op een endpoint afrondt, geeft de proef een conservatieve range-diagnose; de definitieve outputrepresentatiepolitiek blijft te beoordelen. Geen wijziging van de bestaande tolerantie of fasegrens.

De referentiefixtures ontstaan via gekozen exacte vloeistofmolfracties, positieve synthetische verzadigingsdrukken, bubble-druk, Raoult en hefboomregel; beta is vooraf bekend. Dit is onafhankelijk van de inverse RR-oplosroute. Elke b/x/y-conversie naar binary64 wordt getoetst aan de exacte afrondingscel tussen buurdoubles, inclusief ties-to-even; een aanvankelijk onjuiste gewone quotiëntconversie mag in deze fixturegenerator hoogstens één buurdubbel opschuiven, anders faalt de proef. 300/300 deterministische fixtures, 1776 componentclosurechecks, 3862 afrondingscelchecks (incl. extra endpointfixture), 8/8 negatieve uitkomstproeven: faseclosure, foutieve componentverdeling ondanks sluiting, RR-residu, verloren actief component, NaN, inwendige beta die naar 1 afrondt, losse positieve onderflowprobe en endpoint 0. De losse onderflowprobe is uitsluitend een guardtest (K=1), geen valide tweefasetoestand. Maximaal waargenomen absolute evenwichtsafwijking |y_i-K_i*x_i| ≈1.33e-16; alleen diagnostisch, geen nieuwe acceptatiegrens. Alle proeven in afzonderlijke JS-werkcontext, geen productiekern. R02 blijft integraal uitgevoerd; extra module via bestaand CI-commando, workflow ongewijzigd.

Deze referentie toetst nominale exacte invoer en afgeronde uitvoer, geen p_sat-/invoerintervalfoutbudget, geen onafhankelijke solver, geen volledige branch-/range-/domeinaftekening en geen toets op beta-bracketbreedte (blijft afzonderlijk V9-07 verplicht). Definitieve T03-bronbasis, empirische modelgrenzen, invoer-/outputcontract, onafhankelijke review en productiepoort blijven open.

### T06-R04 — Antoine-bronbrug en conservatieve fasegrenzen (9 december 2026)

[Ontwerpproef](../../dev/phase-9/t06-antoine-envelope-review.mjs), blob `4374bb5eafaebdefec7c693a7b4f69d94e0e179e`. Bestaand T03-contract opnieuw gelezen: [fase 6](../phase-6/METHODS.md), daadwerkelijke module `js/engineering/modules/thermo/calculations.js` blob `f171941d9be23e63ce1318d906437b7edcde9e6e`. Geen wijziging aan T03. NIST SRD69 water, Bridgeman/Aldrich 1964: reeds eerder vastgelegde individuele referentiecoëfficiënten en log10/bar/K, 273–303 K bevestigd op de [SI-bronweergave](https://webbook.nist.gov/cgi/formula?ID=C7732185&Mask=4&Units=SI), Antoine Equation Parameters. Geen nieuwe stofdataset. Primaire artikelbytes/licentie en volledige empirische validatie niet opnieuw verkregen. Bronbereik is niet automatisch bewijs van stabiele vloeistof-dampfase (onder meer onderste grens). Geen claim van werkelijke VLE-nauwkeurigheid.

Voor p_s=factor*exp((A-B/(T_source+C))*L), L=1 of ln(10), gebruikt de proef BigInt-intervallen op 2^-128-rooster, met uitwaartse afronding van producten en positieve delers. ln(10)=3ln(2)+ln(5/4), via 48 termen van de atanh-reeks met v=1/3 en 1/9; rest begrensd door tweemaal de eerste weggelaten term in de halve logreeks. Exp-referentie voor |argument|≤32: positieve Taylor-reeks van exp(|argument|/64), termen 0..30, uitwaarts begrensde rest door tweemaal de eerst weggelaten term, zes kwadrateringen, reciproke route bij negatief argument. Proef beperkt |A|,|B|,|C|,|T|≤1e6; positieve B,T en noemer over het hele broninterval verplicht; geen extrapolatie. De uiteindelijke blob scherpt de intervaltest aan: de volledige T-omhulling moet binnen de naar binnen begrensde broneindpunten vallen. Niet-exact representeerbare eindpunten kunnen daarmee conservatief onbeslisbaar blijven; een definitief exact-tokencontract is nodig. Dit zijn alleen onderzoeksgrenzen, geen wijziging van T03 of vastgestelde productielimieten.

De referentie vergelijkt de bestaande nominale coëfficiënten met 4 onafhankelijk in Python Decimal (precisie 85) berekende drukwaarden en 3 afzonderlijke exp-referenties; 301 nominale T-punten op 273–303 K, 20 combinaties K/°C × ln/log10 × Pa/kPa/bar/mbar/conventioneel mmHg, 16 hoekpunten van een synthetische coefficient-/T-box en 9 fasegevallen. Bij de faseproef berekenen we met exacte z=(1/2,1/2) bubble- en dew-drukintervallen; bij overlap van druk/phase-envelope geen kunstmatige grensband of valide faseclaim. Expliciete bubble en degeneratie alleen bij exact bewezen gelijkheid; dew-branch aanwezig, geen afzonderlijke exact-dew-fixture in deze proef. Zes negatieve grens-/bronbasis-/numerieke probes. De initiële lokale JS-proef slaagde; na de conservatieve aanscherping van de brongrens moet CI de exacte definitieve blob uitvoeren. De onafhankelijke Decimal-berekening is alleen een numerieke referentie bij dezelfde vergelijking, geen empirische meting.

De nieuwe Node-CI-proef roept ook de werkelijk gepinde T03-voorwaartse functie aan: 328 nominale vergelijkingen tegen de omhulling, met een onderzoeksvergelijking van 1e-12 relatief in lijn met de analytische fase-6-validatie. Geen overdracht van deze marge als algemene V9-07-outputtolerantie of uniforme p_sat-foutbegroting. Werkelijke bron-/parameter- en meetonzekerheid is niet afgeleid uit de laatste gedrukte digit; de synthetische T/coëfficiëntintervallen zijn uitsluitend rekenreferenties. Voor T06 blijven de afzonderlijke fase-/RR-residu-/beta-bracket-/closurepoorten gelden; de intervalbrug levert geen volledige samenstellingsomhulling, onafhankelijke flashsolver, empirische modelgeldigheid of gesloten bronpoort. R02/R03 blijven uitgevoerd, bestaande CI-workflow ongewijzigd.

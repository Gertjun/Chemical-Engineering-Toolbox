# T04 — gecontroleerde tabellen: interpolatiepreflight (WP9.3b / V9-06)

6 december 2026. Uitsluitend synthetische numerieke voorbereiding, geen productiemethode of nieuwe stofdataset. Scope volgt fase-9 METHODS.md, V9-06 en het geaccepteerde T04-basiscontract uit fase-6 METHODS.md.

## Invoer, bron en toepassingsgrenzen

Een tabel is één stofidentiteit, fase, constante absolute druk, property kind, bron en versie, eenheden en enthalpiereferentie waar relevant. Een enkele temperatuur-as, strikt stijgende nodes; geen extrapolatie, automatische sortering, ontdubbeling, fasegrensoverschrijding, onbekende drukbasis of impliciete drukaanpassing. Positieve rho/mu/cp, signed h; geldige eenheden en eindigheid. Voor de gebruikerstabel is de bron gebruikersverklaring, niet geauthenticeerd. Leg originele bronwaarden, eenheden, SI-conversie, relevante tabelinhoud en bronversie vast voor reproduceerbaarheid; respecteer het bestaande snapshotbudget. Geen stilzwijgende truncatie. Definitief aantal nodes, parsergrenzen, canonieke representatie en contractcompatibiliteit nog te beoordelen. Geen automatisch meegeleverde dataset, licentieclaim of runtimebronrequest. NIST SRD69 rechten blijven per dataset afzonderlijk open.

## Onafhankelijke exacte referentie

Voor T0<T1 en T0<=T<=T1:
y(T) = ((T1−T)y0 + (T−T0)y1)/(T1−T0).
De twee gewichten zijn niet-negatief en sommeren exact tot 1. Exacte nodes geven hun opgeslagen waarde terug, zonder interpolatie. De interpolatie-uitkomst is een modelbenadering tussen de nodes; de interpolatiefout van de werkelijke stofeigenschap en brononzekerheid zijn niet door de numerieke tolerantie afgedekt. Een positieve eigenschap blijft in exacte rekenkunde positief; signed h kan nul kruisen. Bij affine temperatuurconversies moeten zowel nodes als query consistent naar absolute SI-temperatuur worden omgezet. Geen vergelijking op afgeronde schermwaarden.

## T04-R01 — representatie en conditionering

[Reproduceerbare proef](../../dev/phase-9/t04-interpolation-review.mjs), Git-blob 02f743f7ab32598222ac758eb52b1862722062fb, uitgevoerd in de JavaScript-werkcontext met exacte rationele BigInt-referentie op oorspronkelijke synthetische decimale invoer en vergelijking met binary64. Geen empirische stofgegevens of productierekenkern.

- T0=300 K en T1=300.00000000000001 K zijn exact verschillend maar vallen samen in binary64. Vereis een eenduidige, gevalideerde representatie; geen stilzwijgend samenvouwen of sorteren.
- Bij nodes 300 en 300.000000000001 K, y0=100 en y1=200, T=300.00000000000001 K is de exacte interpolatie 101. Een binaire vergelijking kan de inwendige query voor de onderste node aanzien en onterecht 100 retourneren. Exact-node- en domeinbeslissing mag niet uit die toevallige afronding volgen.
- Bij y0=−1e308 en y1=+1e308 is de exacte midpoint nul, maar y0+w(y1−y0) geeft een oneindige tussenuitkomst. De convexe vorm (1−w)y0+w y1 vermijdt dit specifieke probleem; dit is een synthetische numerieke stressproef, geen fysisch toegestaan enthalpiebereik.
- Bij y0=−1000000000 en y1=1000000000.0000001 is de exacte midpoint 5e-8, maar de binaire64 convexe vorm geeft 5.960464477539063e-8 (relatieve afwijking circa 19.21%). De convexe vorm alleen garandeert dus geen V9-06-conformiteit. Scheid representatie-/rekenfout van fysische tabelonzekerheid; geen algemene near-zero-atol.
- 1000/1000 geselecteerde reguliere positieve synthetische interpolatievergelijkingen tegen exacte rationele referentie binnen 1e-12 relatief; maximale relatieve fout 7.77289206116498e-14. Twee exacte nodes, vier negatieve order-/rangefixtures en één consistente Celsius-naar-Kelvin-fixture slagen in de referentieproef. Dit is geen test van de bestaande Toolbox-unitparser of productiecode.

Voorstel: bepaal exacte volgorde, nodegelijkheid en range op basis van reproduceerbare oorspronkelijke invoer en gevalideerde eenheidsconversies; wijs verlies van onderscheid in de beoogde interne representatie af tenzij een onafhankelijk gevalideerde hogere-precisieroute dit aantoonbaar oplost. Voor elke toegelaten uitkomst de voorwaartse fout onderbouwen, inclusief gewicht, product, som en uiteindelijke representatie. Als de bestaande toepasselijke V9-06-tolerantie niet aantoonbaar gehaald wordt, geen valide resultaat. Definitieve near-zero-fixtures en foutbudget per output vóór productie; geen versoepeling na falen.

## Nog open vóór bronpoort

Onafhankelijke bron-/scopebeoordeling, definitieve user-table asset- en parsercontracten, druk-/fase-/property-/referentiechecks, eenheidsconversies, grens- en datasetfixtures, aantoonbaar outputfoutbudget en compatibiliteit met snapshots/versieherkomst. Een ingebouwde mini-dataset blijft afzonderlijk bron- en rechtengeblokkeerd. Geen productie-implementatie, geen methode- of formele acceptatie.

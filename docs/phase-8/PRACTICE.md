# Fysieke praktijkacceptatie — basisreleasepoort (nog open)
Test uitsluitend de exacte groen geteste kandidaat in een gecontroleerde HTTPS-testomgeving, met eigen synthetische kluis; geen productie SyncData. Beschikbaarstelling van testomgeving, publicatie of instellingenwijziging alleen na uitdrukkelijk akkoord. Leg appversie/commit, datum, OS/browserversie en uitkomst per test vast. CI Chromium is geen bewijs voor native platform.
| ID | platform | handeling en acceptatie |
|---|---|---|
| P8-01 | Windows 11 Chrome en Edge; iPhone/iPad Safari en geïnstalleerde PWA | Start, navigatie, Nederlandse invoer, zichtbaarheid formules en resultaten, zoom en landscape; geen horizontale overflow bij normale viewport; appversie en unieke naam. |
| P8-02 | alle | Synthetische lege kluis; wachtwoord en lock, Face ID/Windows Hello passkey indien ondersteund, fallback wachtwoord, terugkomst na achtergrond. Geen automatisch opslaan van tijdelijke invoer. |
| P8-03 | alle | Project, notitie, 2 kg -> 2000 g snapshot, template, nieuwe revisie 3 kg -> 3000 g; oude snapshot exact onveranderd, vergelijking, expliciete JSON/CSV plaintext waarschuwing en veilige bestandslocatie. |
| P8-04 | alle | Vliegtuigmodus/verbinding uit na eerste laden, heropen geïnstalleerde app, bestaande snapshot lezen en nieuwe bewaren, lock/unlock; geen netwerkafhankelijkheid. |
| P8-05 | twee fysieke apparaten | Koppel uitsluitend synthetische testkluis met QR; wachtwoord en passkey per apparaat; gelijktijdige nieuwe snapshots, synchronisatie, beide identiteiten behouden, delete en stale restore zonder herleving. Geen echte data-repo. |
| P8-06 | alle | Historiebehoudend herstel oudere synthetische backup met ander wachtwoord; actieve wachtwoord/passkey blijft, nieuwe en oudere berekeningen verenigd, verwijdermarkeringen behouden. |
| P8-07 | iPhone/iPad en Windows | 10.000 synthetische CSV-rijen tijdelijk verwerken; maximum opslagbudget testen met veilige testkluis, geen crash of onzichtbaar verlies, fout begrijpelijk en retry/export mogelijk. Meet parse/reken/render/persist tijd, geen norm vooraf afzwakken. |
| P8-08 | alle | Veilige update naar nieuwe exacte kandidaat en terugkeer na offline, bestaande snapshot en passkey bewaard; alleen gecontroleerde testomgeving, geen productierelease. |
WP8.3 fysieke deel en WP8.4 release review pas na geslaagde relevante tests of expliciete afzonderlijke opdrachtgeverbesluiten; criteria niet versoepelen. Fase 9 niet gestart. 

## Uitvoeringsdossier
Zie [PRACTICE-RUNBOOK.md](PRACTICE-RUNBOOK.md) voor de afgeschermde testomgeving, volgorde, concrete fixtures, bewijsformulier en stopcriteria. Alle P8-01–08 blijven open; de oorspronkelijke criteria blijven ongewijzigd. Geaccepteerd technisch bewijs op v0.8.2 bbc1d919516cca928350c4bbeb67b14550f8bdcb.

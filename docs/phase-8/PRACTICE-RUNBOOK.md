# Fase 8 — fysiek acceptatiedraaiboek (voorbereid, niet uitgevoerd)
4 december 2026. Aanvulling op PRACTICE.md; criteria blijven ongewijzigd. Opdrachtgever [deelacceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412689208).
## 1. Exacte builds en voorgestelde omgeving (ET-D11, nog niet goedgekeurd)
- Updatebasis v0.8.1: 36744a07e7711625126c9f2c9723e71964fd2721, [CI 47340717892](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47340717892) success.
- Eindkandidaat v0.8.2: bbc1d919516cca928350c4bbeb67b14550f8bdcb, tree 6dbed02664662a4615384180ee7bc8669ae56301, [CI 47341234654](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47341234654) success.
- Beide builds: Core v1.8.0, schema 2; 70 precache-bestanden plus sw.js = 71 runtimebestanden. Alle 71 unieke paden per build zijn in GitHub-tree als normale blobs gecontroleerd. Geen docs, tests, .git, credentials of testfixtures serveren. Geen runtime-aanpassingen.
- Voorkeur: tijdelijke Codespace van private applicatierepo, HTTPS forwarded port met **private** visibility. Geen publieke port, geen Pages, geen repository-instellingen aanpassen. Codespace starten/gebruik kan kosten of quota hebben; vooraf opdrachtgeverakkoord. Gebruiker moet zelf geauthenticeerd zijn op elk apparaat, vooraf de gewone preview-URL zonder koppelcode openen. Controleer top-level secure context, serviceworker-installatie, echte manifest/installatie, cookies en WebAuthn PRF. Private poortcookies kunnen verlopen (GitHub documenteert 3 uur); geïnstalleerde PWA kan andere opslag/authcontext gebruiken. Indien niet werkend: BLOCKED (omgeving), niet PASS of omzeilen met onveilige HTTP of publieke poort. Alternatief: door opdrachtgever goedgekeurde private HTTPS-testhost met betrouwbaar certificaat, zelfde origin/scope gedurende tests. Windows localhost alleen deeltests; HTTP LAN-adres op iOS is geen secure-context alternatief. Geen werkende preview geclaimd.
- Bron: [GitHub forwarded ports](https://docs.github.com/en/codespaces/developing-in-a-codespace/forwarding-ports-in-your-codespace), [Codespaces security](https://docs.github.com/en/codespaces/reference/security-in-github-codespaces), [MDN secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts), [WebAuthn](https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API).
- Testsync: voorstel nieuwe afzonderlijke private repository Chemical-Engineering-Toolbox-PracticeData, vooraf expliciet akkoord; branch main, uitsluitend testbestand practice/phase8/vault.json. Nooit Gertjun/SyncData gebruiken. Gebruiker maakt lokaal via GitHub een kortlevend fine-grained token: uitsluitend die testrepo, Contents read/write en verplichte metadata read; controleer instellingen vóór koppeling/sync. Geen accountbreed token of token in chat, code, GitHub-issues, screenshots of terminal. [GitHub tokenbeleid](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens). Geen testrepo/token aangemaakt.
- PAIR-3 QR draagt volledige toegang over. Alleen eigen testapparaten; code en fragment geheim (niet screenshotten, kopiëren naar chat of loggen); verval van 3 minuten trekt reeds gekopieerde sleutel/token niet in. Bij mogelijke blootstelling: stop, revoke testtoken en vervang testkluis volgens apart akkoord. Authenticeer preview vóór QR-scan. Testcode mag alleen op afgesproken origin wijzen; geen productiegegevens of productiecredentials.
## 2. Staging-instructies (alleen na akkoord, in Codespace-terminal)
Start vanuit checkout waarin beide exacte commits beschikbaar zijn; geen checkout/push/merge nodig. Onderstaande opdracht maakt alleen een tijdelijke map buiten worktree met de 71 runtimebestanden per versie, plus hashmanifesten buiten de geserveerde map. Geen productiegegevens; geen externe download. GitHub-tree allowlist vooraf gecontroleerd, de shellopdracht zelf is nog niet op echte Codespace uitgevoerd.

```bash
set -euo pipefail
export TEST_ROOT="$(mktemp -d)"
stage() {
  local sha="$1" version="$2"
  local -a files
  git cat-file -e "${sha}^{commit}"
  mapfile -t files < <(git show "$sha:sw.js" | sed -nE "s/^[[:space:]]*'\.\/([^']+)',[[:space:]]*$/\1/p")
  test "${#files[@]}" = 70
  files+=(sw.js)
  test "$(printf '%s\n' "${files[@]}" | sort -u | wc -l)" = 71
  mkdir "$TEST_ROOT/$version"
  git archive "$sha" -- "${files[@]}" | tar -xf - -C "$TEST_ROOT/$version"
  test "$(find "$TEST_ROOT/$version" -type f | wc -l)" = 71
  (cd "$TEST_ROOT/$version"; find . -type f -print0 | sort -z | xargs -0 sha256sum) > "$TEST_ROOT/$version.sha256"
  grep -F "const VERSION = '$version';" "$TEST_ROOT/$version/sw.js"
  grep -F "version: '$version'" "$TEST_ROOT/$version/js/config.js"
  printf '%s %s\n' "$version" "$sha"
}
stage 36744a07e7711625126c9f2c9723e71964fd2721 0.8.1
stage bbc1d919516cca928350c4bbeb67b14550f8bdcb 0.8.2
ln -s "$TEST_ROOT/0.8.1" "$TEST_ROOT/current"
printf 'TEST_ROOT=%s\n' "$TEST_ROOT"
python3 -m http.server 8000 --bind 0.0.0.0 --directory "$TEST_ROOT/current"
```
In Ports: verifieer private visibility vóór opening; gebruik de door GitHub getoonde HTTPS-URL in nieuwe browser/standalone context. Geen credentials in URL of commando. Controleer versie 0.8.1 op scherm en dezelfde origin op alle testapparaten; browserprofielen/opslag geïsoleerd van productie. Als server onbeschikbaar of loginpagina wordt gecachet: stop en rapporteer omgevingsblokkade. Noteer TEST_ROOT voor tweede terminal. Na pre-update bewijs op elk apparaat, schakel **éénmaal** naar exacte 0.8.2 op dezelfde origin/scope:
```bash
# Zet TEST_ROOT in deze terminal op de werkelijk getoonde tijdelijke map.
test -d "$TEST_ROOT/0.8.2" && test -L "$TEST_ROOT/current"
(cd "$TEST_ROOT/0.8.2" && sha256sum -c "$TEST_ROOT/0.8.2.sha256")
ln -s "$TEST_ROOT/0.8.2" "$TEST_ROOT/next"
mv -Tf "$TEST_ROOT/next" "$TEST_ROOT/current"
curl -fsS http://127.0.0.1:8000/sw.js | grep -F "const VERSION = '0.8.2';"
```
Geen terugrol over dezelfde kluis; update eventueel opnieuw beproeven in nieuwe synthetische context. Stop server/forwarded port en Codespace na acceptatie, revoke testtoken; verwijderen repo/branch/testdata alleen met expliciete toestemming. Niets publiceren.
## 3. Uitvoeringsvolgorde
A. Preflight: per platform datum, OS/browser, mode (Safari/Chrome/Edge of standalone), HTTPS host zonder geheim/query/fragment, app/cacheversie, secure-context, opslag/passkey PRF-beschikbaarheid. Desktop Chrome en Edge afzonderlijk; iPhone/iPad elk Safari én geïnstalleerde PWA. Geen aanname gedeelde opslag tussen browser en standalone. Bij aparte opslag: eigen synthetische kluis of afgesproken testkoppeling.
B. Op 0.8.1 eerst per te testen context minimaal project, berekening A (2 kg → 2000 g), testpasskey indien ondersteund en versleutelde backup. Leg snapshot-ID, oorspronkelijke invoer/uitkomst en versie vast zonder kluisinhoud te delen. Start met alleen offline lokale data. Gebruik een aparte synthetische kluis voor onderlinge sync.
C. P8-08: server naar 0.8.2, gebruiker kiest Bijwerken. Controleer actieve worker/appversie gelijk, snapshot-ID en inhoud onveranderd, wachtwoord en bestaande passkey werken, offline herstart, nieuwe mutatie, heropen; geen ongevraagde wisactie/cache-reset. Als updatebanner niet verschijnt: online hercontrole, niet geforceerd opslag wissen. Auth/hostfout BLOCKED.
D. P8-01/02/03/04 op exacte 0.8.2 in alle contexts. P8-05 gekoppelde Windows + iPhone (iPad als extra koppeling indien mogelijk, niet als vervanging voor de eigen iPad-proeven). P8-06 herstel, P8-07 prestatie in afzonderlijke synthetische kluis. Registreer elke context/uitkomst afzonderlijk.
## 4. Concrete proeven en onafhankelijke handwaarden
| ID | Concrete handeling / verwachte uitkomst (bovenop PRACTICE.md) |
|---|---|
| P8-01 | Start/Rekenen/Werkruimte/Referenties/Instellingen, licht/zwart, portrait/landscape, 100/125/150/200% Windows zoom; labels, toetsenbord, focus, scroll, geen overlappende bediening. Direct 0 °C → 273,15 K; 0 barg met referentie 0,98 bara → 0,98 bara; zonder referentie ongeldig. B08 2 kg, 4 kJ/(kg·K), −10 ΔK → −80 kJ met expliciete cp-aanname. Geen resultaat bij ongeldige invoer. Controleer waarschuwingen en bronlinks; geen veiligheidsvrijgaveclaim. |
| P8-02 | Nieuwe lokale testkluis met eigen tijdelijke wachtzin (min 12 tekens); verkeerd wachtwoord geweigerd; juiste werkt; vergrendel, wachtwoord terugval, passkey registreren/ontgrendelen indien PRF beschikbaar, app achtergrond/inactiviteit en terugkomst. Test niet-bewaarde invoer 7 kg: na lock weg, eerder opgeslagen A behouden. Noteer unsupported/blocked apart, geen passkey-PASS zonder echte native proef. |
| P8-03 | Project P8, notitie; A=2 kg→2000 g expliciet opslaan; template maken, herladen, 3 kg→3000 g als B revisieouder A, originele A blijft 2 kg. Vergelijk SI A=2/B=3/Δ=1 kg. JSON: originele invoer, SI, formule, source refs, methodCommit, revisionParentId; CSV: waarschuwing en tekstnotitie =1+1 als tekst (apostrof), geen formule uitvoeren. Annuleer export/verwijdering; bewijs dat data blijft. Bewaar onversleutelde testexport alleen lokaal. B02 3 rijen 100 kg elk 10/30/50% → 300 kg, 30%; template herlaadt drie rijen. S01 1,2,3 (drie regels) → mean 2, sample s²=1. |
| P8-04 | Na geslaagde eerste online load netwerk echt uit, app volledig sluiten/heropenen; A lezen, nieuw snapshot C bewaren; lock/unlock en opnieuw heropen offline; online terug, controleer C aanwezig. Geen live stofbron/netwerk nodig. |
| P8-05 | Alleen aparte private testrepo/token. Apparaat A configureert sync met expliciet testpad, maak snapshot A en upload; apparaat B QR-scan in eigen context, correcte repo/pad, A zichtbaar. Beide offline elk nieuwe verschillende records, vervolgens A online sync, B online sync, A opnieuw sync; beide records op beide apparaten, geen dubbele ID. Verwijder testrecord op A, sync naar B, herstel oude testbackup, sync; verwijderd record blijft afwezig. Conflicten niet met force/overschrijven oplossen. Passkey per apparaat testen. Geen screenshots van codes/token; evidence alleen aantallen en synthetische recordlabels. |
| P8-06 | Afzonderlijke testkluis: maak oude versleutelde backup met wachtzin X, voeg nieuw record toe en wijzig wachtzin naar Y (geen wachtzinnen registreren). Verwijder een record uit oude backup, herstel backup met X. Controleer nieuwe en nog geldige oude records samen; verwijderd record blijft weg, actieve Y en passkey blijven; X ontgrendelt actuele kluis niet. Backup van andere key: afzonderlijke nieuwe synthetische context Z met eigen records en wachtzin, import als merge waar ondersteund; actieve kluis Y/passkey behouden. Geen echte data. |
| P8-07 | Gebruik fixtures hieronder. Meet bestandselectie→preview, klik Analyseer→resultaat, klik bewaren→persistbevestiging en heropen. 10.000 rijen juist, 10.001 geweigerd, >5 MB geweigerd; ontbrekende waarde geeft geen uitkomst. 200 kB snapshotlimiet apart: tijdelijke analyse toegestaan, opslaan geweigerd (geen gedeeltelijk record), resultaat blijft beschikbaar; totaal 750 kB domeinlimiet in aparte kluis, geen truncatie/verlies bij weigering, eerder bewaarde snapshots opnieuw leesbaar. Test herhaling op iPhone/iPad/Windows, noteer tijd en eventuele blokkade; geen achteraf verzonnen performance-drempel. Browserquota kunnen eerder blokkeren, fout en retry/veilige export beoordelen, geen criteria verlagen. |
| P8-08 | Uitvoeringsvolgorde B/C, echte update 0.8.1→0.8.2 in dezelfde origin en context, geen wissen van storage of passkey, versiecontrole en offline herstart. Geen simulatie via enkel verversen; als voorwaarde niet aantoonbaar dan open. |
## 5. Synthetische CSV-fixtures
Maak lokaal of in Codespace **buiten de preview-documentroot**. Transfer naar eigen testapparaat via eigen beveiligde bestandsoverdracht. Geen upload naar apprepo of SyncData. UTF-8, puntkomma, kopregel aan, decimaal punt, selecteer value, dimensieloos, populatie.
```python
from pathlib import Path
import tempfile
d = Path(tempfile.mkdtemp(prefix="toolbox-fixtures-"))
def write(name, text):
    p = d / name
    p.write_bytes(text.encode("utf-8"))
    print(p, p.stat().st_size)
write("10000.csv", "value\n" + "".join(f"{i}\n" for i in range(10000)))
write("10001.csv", "value\n" + "".join(f"{i}\n" for i in range(10001)))
write("missing.csv", "value\n1\n\n3\n")
write("snapshot-too-large.csv", "value;note\n" + "".join(f"{i};{'synthetic-'*5}\n" for i in range(10000)))
write("over-5MB.csv", "value\n" + "0" * 5_000_001)
```
10000.csv en snapshot-too-large.csv: mean 4999.5, populatievariantie (n²−1)/12 = 8333333.25, min 0 max 9999. De lange note is niet geselecteerd maar volledige CSV wordt bij save bewaard; >200 kB, dus weigering. 10001, missing en over-5MB mogen geen normaal resultaat geven. Test totaalbudget met herhaalde expliciete opslag van aanvaardbare grote snapshots in aparte testkluis; UI budget uitlezen, vóór/na mislukking eerdere ID's/uitkomsten vergelijken. Geen kunstmatig corrupt maken van echte kluis.
## 6. Bewijsregistratie — blanco, geen PASS vooraf
Per test *per context* (kopieer deze tabel of rapporteer in chat; verantwoordelijke opdrachtgever):
| Test-ID | OS + browserversie / Safari of standalone | Appversie / SHA | Resultaat PASS/FAIL/BLOCKED/NT | Werkelijke uitkomst, tijd/afwijking en bewijs |
|---|---|---|---|---|
| P8-__ | | | NT | |
P8-01–08 staan allemaal NT. Bij FAIL: noteer exacte stappen, verwachte/werkelijke uitkomst en niet-gevoelige fouttekst; stop bij gegevensverlies, onjuiste rekenuitkomst, beveiligingsfout of identiteitconflict. Geen wachtwoord, QR, token, volledige URL met geheim, kluisbestand of plaintext export in bewijs. Geen stille omweg, reset, override of tolerantieverruiming. Voor fix: afzonderlijke kandidaat, nieuwe CI op gewijzigde runtime en herhaal relevante praktijkproeven. WP8.3 en WP8.4 pas na bewijs en expliciet akkoord.

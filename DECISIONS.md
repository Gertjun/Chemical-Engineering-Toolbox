# DECISIONS – PWA-template

Besluiten die een volgende sessie moet kennen. Oude besluiten pas je niet aan; een nieuw besluit vervangt een oud ("vervangt D3").

### D1 – Geen frameworks of build-stap (okt 2026)
- **Besluit:** alleen HTML, CSS en JavaScript-modules; geen npm-packages of CDN-scripts in de app.
- **Waarom:** eenvoudig te onderhouden voor iemand die geen fulltime ontwikkelaar is.

### D2 – Direct naar main pushen (okt 2026)
- **Historisch besluit:** Claude werkte rechtstreeks op `main`, na lokaal testen.
- **Status:** vervangen door D9. Dit besluit blijft staan voor de historie; het is niet meer van kracht.

### D3 – Eén data-repo voor alle apps (okt 2026)
- **Besluit:** de versleutelde kluizen staan in één privé-repo (`Gertjun/SyncData`), met per app een eigen map.

### D4 – Gedeelde kern van de PWA-template (10 nov 2026, template 1.3.0)
- **Besluit:** `js/core/` en `css/base.css` zijn gelijk aan de PWA-template (1.3.0) en aan de andere template-apps. Passkeys gebruiken een vaste PRF-invoer per app, zodat een bestaande passkey na opnieuw installeren weer werkt (*Bestaande passkey*). Face ID start vanzelf (`autoBiometricUnlock`), vergrendeltijd per apparaat.
- **Waarom:** Geert wil al zijn apps uniform. De MW4-aanpak voor passkeys is als standaard gekozen.

### D5 – Vaste documentatieset per repo (10 nov 2026)
- **Besluit:** elke app-repo heeft `README.md`, `CHANGELOG.md`, `WISHLIST.md`, `NOTES.md`, `DECISIONS.md` en `CLAUDE.md`, naar het voorbeeld van Cryptotracker.

### D6 – Eén indeling voor alle apps (10 nov 2026, 1.4.0)
- **Besluit:** navigatie zit in de kern: tabbalk onderin op de telefoon, tabbladen onder de kopbalk op de iPad rechtop (700–999 px breed en minstens 700 px hoog), inklapbare zijbalk vanaf 1000 px. Instellingen is altijd het laatste scherm, met een vast overzicht en een pagina per onderdeel. Linksboven icoon, naam en versie; rechtsboven synchroniseren en vergrendelen. Filters: chips op de telefoon, keuzelijst op iPad en laptop.

### D7 – Koppelcode zonder kluiswachtwoord (10 nov 2026, 1.4.0)
- **Besluit:** de koppelcode bevat alleen de GitHub-koppeling (met token), versleuteld met een pincode van 8 tekens. Het wachtwoord van de kluis vul je op het nieuwe apparaat zelf in.

### D8 – Verwijdergeschiedenis is blijvend (12 nov 2026, template 1.5.0)
- **Besluit:** verwijderingen worden in `__pwaSync.deletions` bijgehouden, onafhankelijk van de app-specifieke `merge()`. Elk apparaat heeft een eigen ID en bevestigt verwijderingen die het heeft verwerkt. De graveyard wordt niet automatisch gewist. Een remote kluis die niet met de huidige sleutel kan worden gelezen, wordt bij herstel nooit blind overschreven.
- **Waarom:** een oud/offline apparaat of een oude back-up mag verwijderde gegevens niet opnieuw introduceren.

### D9 – Branches, pull requests en expliciete merge-toestemming (12 nov 2026)
- **Besluit:** elke afgebakende wijziging gebeurt op een feature- of fix-branch vanaf de actuele `main`. Wijzigingen worden via een PR aangeboden met testresultaten, risico's en resterende handmatige controles. Er wordt nooit rechtstreeks naar `main` gepusht en er wordt nooit gemerged zonder expliciet akkoord van Geert. Een verzoek om verder te werken is geen merge-toestemming.
- **Vervangt:** D2.
- **Waarom:** wijzigingen zijn controleerbaar, CI kan ze vooraf testen en Geert houdt de laatste beslissing over wat live gaat.

### D10 – Gedeelde kern gecontroleerd verspreiden (12 nov 2026)
- **Besluit:** generieke kerncode wordt niet blind per app gekopieerd. Totdat een centrale PWA-Core-repository bestaat, is PWA-Template de voorlopige referentie. Eerst vergelijken welke apps dezelfde kernversie gebruiken; daarna updates per app via eigen PR en tests verspreiden.
- **Waarom:** voorkomt onbedoelde verschillen en regressies tussen apps.

### D11 – Centrale PWA-Core en eerste pilotgroep (12 nov 2026)
- **Besluit:** `Gertjun/PWA-Core` is de centrale repository voor generieke kerncode. De eerste proof-of-concept omvat MW4-CAMO, Energieverbruik en Games Backlog. Elke app krijgt een eigen update-PR en tests; er wordt nooit automatisch gemerged.
- **Vervangt / werkt D10 bij:** de centrale repository is inmiddels aangemaakt. PWA-Template 1.5.0 is de actuele bronbasis voor de extractie, maar de eerste release wordt pas vastgelegd na inventarisatie, contractcontrole en tests.
- **Waarom:** één beheerde bron met bewuste versiepinning, zonder runtime-CDN-afhankelijkheid of ongecontroleerde wijzigingen in bestaande apps.

### D12 – Template met officiële Core-pin (25 nov 2026)
- Nieuwe apps erven de ongewijzigde Core v1.4.0-release, het manifest, lockbestand en CI-controles. De setup wijzigt alleen app-eigen bestanden en gebruikt voor nieuwe apps `workspaces/<app-id>/pwa-core-v1/vault.json`. Bestaande apps houden hun eigen pad.
- PAIR-3 overdraagt volledige toegang zonder PIN of wachtwoord. Alleen gebruiken op eigen apparaten; oudere codes en handmatige koppeling behouden. Geen automatische merge.

## Chemical Engineering Toolbox – 4 december 2026
De geërfde besluiten blijven als historie behouden. App-specifieke voorstellen ET-D01–ET-D10 zijn geregistreerd in [fase-0 ontwerpbesluiten](docs/phase-0/DECISIONS.md); nog niet geaccepteerd. Geen runtime- of Corewijzigingen in deze fase.

ET-D01–ET-D10 formeel geaccepteerd op a2167d6d17226b658fafffd0d1d1d582a456021f; zie acceptatiecommentaar PR #1. Geen wijzigingen aan de criteria.

Fase 2 formeel geaccepteerd op 4521f55eabe023c8c089599e9e0bd6c7557cac96; methodestatus accepted voor drie bestaande unit-methoden. Fase 3 uitvoeringsscope B01–B09 conform [methodedossier](docs/phase-3/BALANCES.md). Geen nieuwe criteria of algemene solverclaim.

Fase 3 formeel geaccepteerd op c62049b4fb1bbe2a9c71ab1a8c509b6829b5f3fb. Fase 4 F01–F06 volgens FLOW.md; overgang expliciet onbepaald, geen NPSHr of pompselectie. F07/F08 uitgesteld conform roadmap.

Fase 4 formeel geaccepteerd op 2a5a27cac7ef70796612497bbce9bcad8317ba6d. Fase 5 H01–H06 volgens HEAT.md; lokale temperatuurpinch geweigerd, expliciete oppervlaktebasis en Biot-poort. H07 blijft fase 9.

Fase 5 formeel geaccepteerd op 87882186c9c424587da51a274ad45cdf8d2ab258. Fase 6 basisscope conform METHODS.md; T04 gebruikerswaarden, T07 beperkte ideaal-luchtbasis en E06 uitsluitend inverses, geen veiligheidskritische dimensionering. Uitgebreide modellen fase 9.

Fase 6 formeel geaccepteerd op b31298cf9e7670d7b37da4d44ff4cbe08f87645c. Fase 7 basisscope conform STATISTICS.md; ontbrekende geselecteerde waarden blokkeren, geen extrapolatie, correlatiematrix verplicht voor gecorreleerd model, Cp/Cpk alleen na stabiliteitspoorten. S03 blijft fase 9. Importlimieten 10.000 rijen, 5 MB en 32 kolommen voorlopig; geen opslag of export in deze fase.

Fase 7 formeel geaccepteerd op ee825afc159038fc1b7152e00c6b9cf308aced27. Fase 8 uitvoering ET-D04/D09: schema 2 migratie lege schema 1, append-only snapshots en notities, tombstones nooit hergebruiken, afwijkend gelijk ID blokkeert merge (quarantaine op transactieniveau), expliciete opslag via Core, conservatief budget 750 kB domein/200 kB snapshot; geen verlies door automatische opruiming. JSON authoritative, CSV platte weergave met injectiebescherming. Geen stille herberekening, geen publicatie vóór fysieke acceptatie.

## Deelacceptatie fase 8 – 4 december 2026
WP8.1–8.2 en uitgevoerd technisch bewijs WP8.3 formeel geaccepteerd op bbc1d919516cca928350c4bbeb67b14550f8bdcb ([acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412689208)); volledig afgeronde WP's 90/100. Fysieke P8-01–08, WP8.4 en fase-8-eindacceptatie open. Voorbereiding testomgeving geautoriseerd; voorstel ET-D11 (nog niet geaccepteerd): tijdelijke private HTTPS-preview met exact gepinde runtime en afzonderlijke disposable private testrepo/token, geen productie SyncData; stop als authenticatie/PWA/passkey niet werkt. Geen publieke preview, Pages, settings, merge, tag/release of fase 9 zonder afzonderlijke toestemming. Zie PRACTICE-RUNBOOK.md en RELEASE-REVIEW.md.

## ET-D11 en ET-D12 – praktijkroute
[ET-D11](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7412936935) geaccepteerd; opdrachtgever heeft private Codespace en afzonderlijke private PracticeData-repo aangemaakt. [P8-08A](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7413223759) Windows Chrome v0.8.1 7/7 PASS volgens opdrachtgever, uitsluitend pre-update referentie. [ET-D12](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7413257958): resterende geplande praktijktests overslaan; bevindingen bij eigen gebruik terugmelden. P8-01–08 niet volledig afgetekend; geen fictieve PASS. Geen wijziging wetenschappelijke criteria of beveiligingsvoorwaarden. Voor release is afzonderlijke expliciete acceptatie van restbeperking en toestemming voor merge, tag/release, Pages en instellingen vereist. Fase 9 niet gestart.

## ET-D13 — publicatiescope (voorstel, nog niet geaccepteerd)
Eerste basisrelease v0.8.2 met exact de reeds geaccepteerde runtime. Private repository behouden; publieke Pages-site uitsluitend 71 runtimebestanden, exact geverifieerde Git-blob-ID's. Geen tests, docs, benchmarkdatasets, ontwikkeltools of workflow in site. Handmatige workflow op main met expliciete bevestiging en SHA; Pages-instelling/tag/merge en openbare distributie vereisen apart opdrachtgeverakkoord. Geen nieuwe algemene open-sourcelicentie verondersteld. ET-D12 fysieke restbeperkingen expliciet accepteren. Zie RELEASE-FINAL.md.

## ET-D13 definitief en ET-D14 voorstel
ET-D13/fase 8 geaccepteerd en v0.8.2 gepubliceerd op 9688264ba21b0af82a8d0689fb88a1050bbd0c79; [eindbewijs](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7414138697). ET-D12 fysieke beperkingen blijven. ET-D14 voorstel op verzoek opdrachtgever: fase 8.5 UI/UX vóór 9; taakgericht Start, methoderouting, visuele uitleg, werkruimte en toegankelijkheid, 15 extra inspanningseenheden. [Ontwerpdossier](docs/phase-8-5/DESIGN.md), [plan](docs/phase-8-5/PLAN.md). Ontwerpacceptatie vereist, geen runtime of merge/publicatie. Geen automatische wijziging Core, schema of validatiecriteria. Fase 9 niet gestart.

ET-D14 en WP8.5.1 geaccepteerd op 4e5d9f3987cefaebade07cb0beee5931a6d97700. Implementatie 8.5.2–7 geautoriseerd; 115 eenheden, 96 formeel. App/cache kandidaat v0.9.0, Core en schema ongewijzigd. Geen merge/publicatie/fase 9. ET-D12 geldt niet automatisch als UX-praktijkacceptatie.


## Fase 8.5 afgesloten, fase 9 ontwerpvoorstellen
ET-D15 formeel geaccepteerd [PR #2](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/2#issuecomment-7416138404). Releasecontrole [7416754223](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/2#issuecomment-7416754223); v0.9.2, tag V0.9.2, main ba78eace4fe488ad3537d8947943110421de7215. U85-01–08 restdelen uitgesteld, niet PASS. ET-D16–ET-D20 voorgesteld in [fase9 PLAN](docs/phase-9/PLAN.md), nog niet geaccepteerd: herijking, beperkte scope, bronpoorten, architectuur en gefaseerde uitvoering. Geen implementatie/merge/publicatie.

## WP5b — historisch releasebewijs en opvolgende besluiten

ET-D13: acceptatie op `1adbda1dc01745cdf6ca6c928680b67fe011b884`, main `9688264ba21b0af82a8d0689fb88a1050bbd0c79`, CI 47348641305, Pages 47349554018 en gebruikers-live-smoke 4/4. Fysieke restproeven, onafhankelijke HTTPS-bytecontrole en menselijke reviews hadden de beperkingen uit het [releasebewijs](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7414138697). Zie ook de [WP5b-bron](https://github.com/Gertjun/Chemical-Engineering-Toolbox/blob/d8c38da3241d85bf0f769d48b15dc14d1d6d5944/DECISIONS.md).

ET-D15 accepteert fase 8.5 op `6281944d2db22f14873370d2a7285ea6bbfc2294`, met U85-01–08 voor de resterende onderdelen uitgesteld en restbewijs voor AC10/11/13/15 open. Deze uitzondering geldt voor die releaseacceptatie. [Acceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/2#issuecomment-7416138404)

ET-D16–20 en WP9.0 zijn geaccepteerd op `d957739d68bd71da4828732515bb711ff6b49328`; gefaseerde uitvoering volgens de bron- en acceptatiepoorten van [PR #3](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7419814888). F08 heeft een [begrensde deelacceptatie](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7434707006); menselijke wetenschappelijke beoordeling en volledige WP9.2b blijven open. ET-D21–25 en de offline Windows-randvoorwaarden zijn geaccepteerd op `5833d066d43738756b0711315a5c8209a8f011e4`, inclusief herijking naar 189 eenheden. [Acceptatie PR #4](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/4#issuecomment-7435664465)

## Historische WP5b-brontekst (geen nieuw besluit)
De volgende passage beschrijft de stand op de oorspronkelijke WP5b-bronbasis; de latere ET-D14–25 en F08-deelacceptatie hierboven blijven leidend.

## ET-D13 — geaccepteerde basisrelease (statusactualisatie, geen nieuw besluit)
[Opdrachtgever accepteerde ET-D13 en fase 8](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7413571062) op 1adbda1dc01745cdf6ca6c928680b67fe011b884, inclusief ET-D12-beperkingen en expliciete openbare distributiescope van app/Core/Template-runtime via Pages, repo blijft privé. Merge 9688264ba21b0af82a8d0689fb88a1050bbd0c79, [main CI 47348641305](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47348641305) success, [publicatie 47349554018](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/47349554018) success; [live-smoke 4/4 gebruiker](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7414030931), [tag/release afgerond](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/1#issuecomment-7414138697). Formeel 94/100; eerdere voorstelstatus historisch. ET-D12, menselijke wetenschappelijke/juridische reviews, niet uitgevoerde fysieke/HTTPS-byteproeven blijven beperkingen. Geen algemene licentie, geen nieuwe publicatieautorisatie of fase 9. Geen nieuwe acceptatie uit WP5b.

## Exacte acceptatiereferenties fase 9 en 10
- ET-D16–20/WP9.0: tree `48d8be98b942bdcb875f87390072d171a05143cd`, CI 47384768011 success, 112/154 op het moment van acceptatie. ET-D15 geeft geen automatische vrijstelling voor nieuwe fase-9-tests.
- F08-deelacceptatie: commit `ecb40f4a6769b0f7ee2e6b83d706d79935c71055`, tree `2896e5c88171907b20142ccb3323c1badbd59b14`, CI 47403733256. Geen nieuw deelgewicht.
- ET-D21–25: tree `002660813aa77db789611dc87f48b9d7a5787d91`, CI 47504072686 success, geen desktopbewijs of volledige WP10.1-aftekening. Geen technologiekeuze of implementatie, merge, release of publicatie zonder aparte toestemming.

## T08 — nadere ontwerp- en technische bewijsacceptatie (9 december 2026)

Opdrachtgever accepteert op `1583af188349dfd65d51a1082556624ba0677361` / tree `8e4379efe2d20ce98431927f6f07ba5ce1b050cf`, [CI 48320027602](https://github.com/Gertjun/Chemical-Engineering-Toolbox/actions/runs/48320027602) job 148359697614 success, de volgende onderdelen: afzonderlijke lokale quantity kinds specificVolume (m³/kg, positief; dimensie [-1,3,0,0,0,0,0]) en specificEntropy (J/(kg K), signed; dimensie [0,2,-2,0,-1,0,0]); T08-R03 (inwendige druk: bewezen strikt interne temperatuur, correct afgeronde uitvoer mag op grens samenvallen; canonieke endpoints behouden); continue domeinomhulling uitsluitend als technisch ontwikkelbewijs. [Opdrachtgeverakkoord en scope](https://github.com/Gertjun/Chemical-Engineering-Toolbox/pull/3#issuecomment-7556356389). Geen wijziging van bestaande unit-ID's of semantiek; definitieve nieuwe unit-ID's en implementatie pas via toepasselijke bron-/ontwerppoort. Alle V9-01, bronrechten, wetenschappelijke en menselijke poorten blijven. Geen volledige WP9.1a- of methodeacceptatie; formeel 112/189. T08-productieimplementatie pas na bronpoortsluiting en expliciete toelating zoals reviewdossier; geen H07/T07-start, Core/schema/fase10/merge/release/publicatie. Overige geautoriseerde werkpakketten mogen parallel voortgaan. [Onafhankelijke reviewopdracht](docs/phase-9/T08-INDEPENDENT-REVIEW.md).

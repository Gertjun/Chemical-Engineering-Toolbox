# UX-nulmeting (broninspectie, geen browsermeting)
Gecontroleerd op gepubliceerde commit 9688264ba21b0af82a8d0689fb88a1050bbd0c79. Gebruikersbevinding: veel tekst op Start, slechts één bruikbare knop, herhaalde 'Technisch geaccepteerd'. Geen onafhankelijke toegang tot live browser/DOM in huidige omgeving; geen verzonnen screenshots/metingen.
| ID | Bron / waarneming | Impact | Aanpak / prioriteit |
|---|---|---|---|
| UX01 | js/app.js catalogue maakt section/h2/p, geen click; één Bekijk rekenmodules knop | geen directe categorieroute | P1 actiekaarten en methode-direct |
| UX02 | js/app.js calculate roept renderUnits/Balances/Flow/Heat/Thermo/Equipment/Statistics onvoorwaardelijk aan, catalogus onderaan | scroll en DOM-last, zoekresultaat leidt niet naar methode | P1 één calculator, catalogus eerst |
| UX03 | js/engineering/registry.js searchCategories zoekt id/title/description; geen methodetitel/alias | zoeken op drukval of LMTD niet betrouwbaar op methode | P1 accepted-method-index |
| UX04 | js/ui/method-form.js status per formulier en js/app.js status per kaart | ontwikkeltaal concurreert met taak | P1 naar Referenties; methodebeperkingen zichtbaar houden |
| UX05 | js/ui/workspace.js append alle project/snapshotdetails/templates/vergelijking; gefilterde lijst wel aanwezig | lange werkruimte, terugvinden via scroll | P2 overzicht/detail, recente en favoriet-ingangen |
| UX06 | snapshot detail pre JSON, histories hebben wel stored display | brondata goed bewaard, niet optimaal leesbaar | P2 compacte weergave en uitklapbare technische detail |
| UX07 | assets/diagrams bestaande B07, F06, H02 counter/parallel, E01; overige kaarten geen glyph | herkenning niet consistent | P2 eigen SVG-set en passende methodevisuals |
| UX08 | css/app.css currentColor borders, uniforme kaarten, weinig visuele hiërarchie | beperkt onderscheid taak/resultaat/detail | P2 thema-aware kaarten, duidelijke acties |
| UX09 | Core ctx.update hertekent; lock wist root; favorieten/opslaan kunnen formulier vervangen | verlies tijdelijke invoer / foutieve route, privacyrisico bij globale state | P1 route- en lifecycleproeven; geen globale gevoelige data |
| UX10 | tests/foundation-browser.mjs gebruikt oude navigatie- en formulierlocators | regressierisico bij herstructurering | P1 bestaande functionele assertions behouden, expliciete nieuwe routes en locators |
| UX11 | release/runtime-0.8.2.json en tools/package-pages.mjs pinnen release exact; pages.yml bevestiging v0.8.2 | nieuwe UX runtime kan niet met oude packaginggate publiceren | P1 nieuwe kandidaatmanifest/test/gate pas aan eind, geen automatische deployment |
| UX12 | Referenties toont alleen algemene status en aantal | gebruiker kan onderliggende bron/versie niet gericht terugvinden | P2 per methode referenties, geen nieuwe wetenschappelijke claims |
P1 = blokkade voor bruikbare veilige UX; P2 = wezenlijke verbetering. Geen runtime-bugfix, live prestatiewinst of fysieke acceptatie geclaimd. Basis 95/95 CI en live smoke 4/4 blijven geldig voor 0.8.2, geen bewijs voor toekomstig ontwerp.

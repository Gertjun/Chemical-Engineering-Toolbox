# IF97/H07 — onzekerheidscontract ter bronreview

6 december 2026. Uitsluitend aanvullend ontwerp, geen runtimeimplementatie of gewijzigde acceptatie. Attributie: International Association for the Properties of Water and Steam.

## Primaire bronnen en scheiding van onzekerheden

[IAPWS R7-97(2012)](https://iapws.org/public/documents/UWTF-/IF97-Rev.pdf), §12 en Figs.3–6 (gedrukte pp.46–48), opnieuw visueel geraadpleegd. De bron geeft gebiedsafhankelijke modelonzekerheid voor v, cp en ps; de grenzen in de figuren zijn bij benadering, en de schattingen vormen geen statistische betrouwbaarheidsintervallen. In het vergrote kritieke gebied wordt voor v in plaats van een volumepercentage een drukonzekerheid weergegeven. Nabij het kritieke gebied loopt de cp-onzekerheid sterk op. Niet omzetten naar een vaste universele relatieve nauwkeurigheid of een extra rekenkundige tolerantie. Figs.3–4 gebruiken een drukas met laagste zichtbare schaalmarkering 0.001 MPa; voor de veel lagere appdrukken tot 1 Pa geen numerieke modelonzekerheid uit de figuur extrapoleren zonder onafhankelijke bevestiging. Fig.5 (w) niet van toepassing op de gekozen output.

Voor h verwijst §12 naar [IAPWS AN1-03](https://iapws.org/technical-guidance/release/Advise1), [PDF](https://iapws.org/public/documents/x2LDq/Advise1.pdf), augustus 2003 met redactionele correctie 2006. §3 en Figs.5–8, gedrukte pp.9–13, visueel geraadpleegd. Bron geeft absolute onzekerheid van h voor één toestand, aparte relatieve onzekerheden voor isobare en adiabatische enthalpieverschillen binnen benoemde verschilbereiken, en absolute onzekerheid voor verdampingsenthalpie. Geen originele bytes of hash van deze aanvullende adviesbron verkregen; die blijft als expliciete bronpoortrestpost voor eventuele numerieke verwerking. Geen grafieken of gegevensasset herverdeeld.

## Voorgestelde gebruikerscommunicatie (onafhankelijk beoordelen vóór integratie)

| Output | Modelonzekerheidsreferentie | Voorgestelde veilige presentatie |
|---|---|---|
| v, rho | R7-97 §12 Fig.3 | Gebiedsafhankelijke brononzekerheid; reciproke omzetting alleen bij geldige v-onzekerheidsbasis, geen rechtstreekse gelijkstelling van symmetrische procenten; geen numerieke schatting in drukgebaseerd kritiek gebied of buiten onderbouwd bereik. |
| cp | §12 Fig.4 | Gebiedsafhankelijke onzekerheid met waarschuwing voor nabijheid kritisch gebied; geen cp voor quality. |
| ps, Ts | §12 Fig.6 | ps-modelonzekerheid; Ts niet hetzelfde drukpercentage, eventuele inverse foutpropagatie via monotone ps en afzonderlijk geldig interval. |
| h | AN1-03 §3.1 Fig.5 | Absoluut referentiegebonden, geen universele procentuele fout. |
| u, s | IF97 thermodynamische relaties | In geraadpleegde §12/AN1-03 geen directe algemene onzekerheidsschatting voor deze output aangetroffen; geen getal verzinnen. |
| h/u/s/v/rho bij quality | R1/R2 endpoints en massafractie | Modelonzekerheid, invoerkwaliteit en correlaties tussen endpoints apart; geen onzekerheidsclaim op basis van numerieke intervalbreedte. |

Voor de eerste rekenkern: model/source/version en expliciete modelonzekerheidswaarschuwing meegeven, niet doen alsof V9-01 de fysieke nauwkeurigheid beschrijft. Geen automatische interpolatie van afgebeelde onzekerheidsgebieden of statistische dekkingsfactoren; als een specifieke schatting niet onderbouwd is, dit expliciet vermelden en geen nauwkeurigheidsclaim tonen. Behoud apart de bestaande V9-01-, bron- en modelvalidatiepoorten; dit voorstel vervangt ze niet. Onafhankelijke beoordeling nodig of de waarschuwing en per-output contract voldoende zijn voor de begrensde kandidaat.

## H07 voorbereiding, geen start implementatie

AN1-03 §3.2/3.3 maakt onderscheid tussen onzekerheid van een enthalpiewaarde, van een toestandsverschil langs een benoemd pad en van verdampingsenthalpie. De H07-warmtebalans Qdot = mdot*(hin−hout) mag dus niet één percentage van h hergebruiken voor het verschil, of een universele verschilnauwkeurigheid claimen. Voor volledig verzadigde condensatie bij dezelfde druk is de latente-enthalpiebron relevant; voor andere toestandsparen controleer toepasselijkheid van het pad en het verschilbereik. Bij niet-passende bron geen numerieke modelonzekerheid claimen. Onzekerheid van massastroom, druk, temperatuur en eventuele kwaliteit zijn invoer-/meetbijdragen, apart van rekenfout en IF97-modelonzekerheid.

Voor de numerieke H07-poort (V9-02) is bij bekende absolute implementatiefoutintervallen van hin en hout de verschilfout ten hoogste hun som. Met mdot>=0 exact vast gehouden: |delta Qdot|<=mdot*(ehin+ehout), plus eigen product-/verschilafronding. Voor een inverse massastroom bij doelwarmte mag een niet bewezen positieve enthalpieval nooit een geldige uitkomst geven; noem numerieke en model/meetcondities afzonderlijk. Dit is een algebraïsch ontwerp en geen H07-productietest, geen toestemming voor een methode buiten T08-afhankelijkheid of aanpassing van V9-02.

Open: onafhankelijke bron-/inhoudsreview, bronhash van AN1-03 wanneer numerieke broninformatie wordt gebruikt, definitief per-output contract en presentatie, modelvalidatie en formele toelating. H07/T07 blijven afhankelijk van T08.

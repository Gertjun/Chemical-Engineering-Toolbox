# Risicoregister
Voorstel schaal kans/impact 1–5, kwalitatieve ontwerpraming geen empirische kansen. Score product; eigenaar ontwikkelaar tenzij opdrachtgever beslispoort.
| ID | K/I | Risico | Beheersing / vrijgavepoort |
|---|---|---|---|
| R01 | 4/5 | foutieve eenheden/basis | semantic quantityKind, affine/context tests, U gate |
| R02 | 3/5 | correlatie buiten bereik | hard domain checks, geen silent extrapolation, dossier |
| R03 | 3/5 | incorrecte stof/fase/referentie | provider provenance, explicit states, reference cases |
| R04 | 3/4 | false precision | rounding policy, onzekerheid apart, bronprecisie |
| R05 | 3/5 | numerieke mislukking als valide | finite, bracket/residual, nonconvergence |
| R06 | 4/4 | scope creep | tranches, C modules individueel toelaten; geen PSV/ATEX |
| R07 | 3/5 | privacy of app identity collision | unieke prefix/pad vóór gebruik; encrypted storage, no data repo |
| R08 | 3/5 | historische berekening gewijzigd | immutable snapshot/revision, version pin, restore/merge tests |
| R09 | 3/4 | externe licentie niet geldig | per-source legal gate, geen data bundelen vóór toestemming |
| R10 | 3/4 | CI groen maar wetenschap fout | onafhankelijke expected values, reviewer en dossier |
| R11 | 3/4 | offline/device/cache defect | precache, real update, physical acceptance |
| R12 | 4/4 | gebruikers lezen resultaat als gecertificeerd | zichtbare beperkingen, geen compliance/definitieve vrijgave |
| R13 | 3/3 | grote CSV/solver blokkeert UI/kluis | caps, chunking/worker na benchmark, geen autosave |
| R14 | 3/4 | regressie/Cp onjuist geïnterpreteerd | sample basis, stability/distribution, diagnostics |
| R15 | 3/4 | onvoldoende bron of tijd/budget | source gates, batches, uitstel C; geen schijn-PASS |
| R16 | 2/5 | cross-app sharing of plaintext export | geen cross-app links, waarschuwing/export beveiliging, synthetische tests |

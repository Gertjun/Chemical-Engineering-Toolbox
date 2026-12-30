# Risico's en voortgang — fase 9
Scores kwalitatief kans×impact, geen empirische waarschijnlijkheden. Ontwerpraming. 
| ID | K/I | risico | mitigatie / blokkade |
|---|---|---|---|
| R9-01 | 4/5 | IF97 verkeerde regio, fasegrens of enthalpiereferentie | source region check, ambiguous pT reject, no regio3/5; official verification + independent reviewer |
| R9-02 | 3/5 | klepcoefficient of choking ten onrechte als installatievrijgave | volledige norm/fabrikantgegevens verplicht, beperkt model, geen safety sizing; bronblokkade |
| R9-03 | 4/5 | PR fysisch verkeerde wortel/phase | conservative domain, independent stability/conditioning check; no fallback |
| R9-04 | 4/5 | ongeldige/illegale stofdata, verkeerde reference | per asset source/license gate, fixed versions/phase/T/p; no bulk dataset |
| R9-05 | 4/4 | ideal mixing/VLE misleidend | explicit assumptions and limits; mass closure and domain, no nonideal claim |
| R9-06 | 4/4 | optimizer lokal minimum/ill-conditioning | bounded multi-start, rank/residual, no success without diagnostics |
| R9-07 | 3/5 | historische berekening gewijzigd / quota | schema2 contract, snapshot version and data, no truncation/auto migration, independent restore/sync regression |
| R9-08 | 3/4 | iOS perf/lock race | caps, cancellation and synthetic browser/native evidence; no Core patch |
| R9-09 | 3/4 | nieuwe UI/diagram misleading or inaccessible | phase8.5 gate retained, independent human review and native tests; prior deferrals open |
| R9-10 | 3/4 | scope creep / competing governance changes | separate branch, exact base, no automatic integration or release, reassess at each gate |
| R9-11 | 3/4 | obsolete Core or source versions | official v1.8.1 pinned (password change repair); official v1.11.0 observed, separate upgrade assessment; confirm source version at per-method gate |
| R9-12 | 2/4 | live site not independently checked, tag case mismatch | PR2 final release evidence, existing V0.9.2 tag retain pending owner decision, no claimed live PASS |
Status: WP9.0 ontwerp kandidaat; 0/45 formeel voor fase9 tot acceptatie/herijking. 109/115 current, proposed 112/154 after ET-D16–20 and WP9.0 acceptance. WP9.1a–9.5 not started. F07 and bundled T04 data source gates blocked, others pending complete method-specific source and verification files. No runtime, fixtures, CI claims or release actions. Design docs only; inherited PR CI may automatically run, no manual full CI dispatch for docs-only. Review exact docs diff before requesting acceptance. 

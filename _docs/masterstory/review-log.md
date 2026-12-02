# Review log
## Übergabebaseline 02.12.2026
- M3.1.2 commit 8a3a1310c5b4c3e3564c171ee2695e8ce4cb6c. Drei reine Regelpfade und Syntax/IDs wurden im Chat getestet; keine Browser-/Mobilabnahme. Nutzerfeedback zu M3.1.1: die meisten Optionen sind pointless; häufig nur eine sinnvoll. M3.1.2 noch nicht menschlich geprüft.
- Bisherige Regeltestwerte: Teillieferung 9 Nachrichten/21 min/22 €; ERP-Dokumentenweg + Express 11 Nachrichten/31 min/31,67 €; Erfahrungswissen + Expressprüfung + Teillieferung 13 Nachrichten/31 min/32,17 €. Fiktive Annahmen, kein wirtschaftlicher Nachweis.
- Offene Risiken: direkte Kundenfrage kann alle anderen Erfassungswege dominieren; planbare Lieferannahmen fachlich prüfen; bei Archivsuche/Werkzeugkosten und Kartennummern Konsistenz prüfen; Illustration bisher gleiche Arbeitsplatzgeometrie; keine Werkstatt. Keine finale Freigabe.
- Nächste Aktion: tatsächliche Baseline spielen und prüfen, getrennte Evaluatorperspektive, höchstens drei konkrete Hypothesen priorisieren.
## Rundenformat
Datum | Branch/Commit | Etappe | Ausgangsbefund + Beleg | Hypothese | Änderung | Testbefehl + PASS/FAIL/OFFEN | Screenshot/Trace | Gegenbeispiel | Restproblem | Nächster Schritt.

## Übergabeprüfung
Reines M3.1.2-Regelmodell aus dem tatsächlichen HTML extrahiert und in JavaScript ausgeführt: 302 Pfadzustände, 93 abgeschlossene Pfade, beide Lieferpläne, 0 Befunde bei Abschlussqualität, Softlocks, deterministischen Übergängen und monotonem Aufwand/Nachrichtenzählung. PASS für diese modellbezogenen Checks, keine Aussage über Entscheidungsgüte. Neue Playwright-Suite versioniert, Browserlauf hier OFFEN. Erst beim tatsächlichen Claude-Code-Lauf als PASS/FAIL bewerten.

## Runde 0 · Baseline-Evaluation · 02.12.2026 · Claude Code
Branch `feature/masterstory-experience`, Basis `7acda09` (M3.1.2 unverändert). Etappe A.
- **Preflight:** Working Tree sauber, keine konkurrierenden Änderungen am Branch. Offene Draft-PRs #23/#24 betreffen andere Branches. Node 22 und Playwright mit Chromium/WebKit sind vorhanden. Die Subagenten `masterstory-playtester` und `masterstory-reviewer` sind nicht nativ registriert. Sie liefen deshalb als getrennte Agenten mit frischem Kontext, denen jeweils die Rollendatei als Auftrag mitgegeben wurde. Der Playtester hatte keinen Zugriff auf Game Design oder Quelltext.
- **Test:** `cd _checks && npx playwright test --config masterstory/playwright.config.mjs` ergibt **9/9 PASS** (desktop-chromium, mobile-320, mobile-webkit).
- **Reviewer (simuliert, Spezifikation bekannt):** **Gate A FAIL**, mit P0 „kein echter Entscheidungsraum".
  - Enumeration über `window.i1Simulation`: 93 Pfade, alle enden mit `confirmed=true`.
  - Der Pfad `customer → stock/tech → partial` (9 Nachrichten / 21 min / 22,00 €) ist in allen Kennzahlen gleich gut oder besser als jeder andere Pfad, bei gleichem Ergebnis. ERP, Erinnerung, Freigabe und Annahme sind strikt dominiert.
  - Die Annahme hat keine Folge. Michael akzeptiert jeden Plan.
  - Anna nennt „Anthrazit" ohne Quelle.
  - Die Karte nummeriert mit Lücken (Index über Anna→Anna-Einträge), die Labels überlappen, und bei 320 px ist sie kaum lesbar.
  - Toter Code: Die Issues `confirmation` und `rework` sowie die Feedback-Zweige `missing` und `duplicate` werden nie erreicht.
- **Playtester (simuliert, ohne Vorwissen, Desktop 1440 / 390 WebKit / 320):**
  - Das Ziel war nach ca. 10 s in eigenen Worten klar.
  - Der direkte Kundenweg ist sichtbar am günstigsten (21 min gegen 32–34 min). Kein Weg scheitert, der „Vorbehalt" löst sich folgenlos auf.
  - P1 mobil: Nach einem Tap liegt die neue Antwort oberhalb des Sichtfelds, man spielt blind weiter.
  - P1 Karte: Nummern überlagern sich und haben Lücken, die rote Kante hat keine Legende, und als Absender erscheint „Anna → Anna".
  - P2: Auf Desktop liegen die Optionen beim Einstieg unter der Falz. Die Illustration wechselt pro Person kaum.
  - Gegenbeispiel: Die Fachlogik ist wiedererkennbar („Lagerbestand ≠ verfügbarer Bestand"), und die Kostenaufschlüsselung wirkt seriös.

## Runde 1 · Commit `c8e3ece` · Etappe A
**Hypothesen (max. 3):**
1. **P0:** Hat die direkte Kundenfrage ohne Vorwissen einen realistischen Preis, und trägt Wissen in spätere Entscheidungen, dann entsteht mindestens ein echter Zielkonflikt statt einer dominanten Strategie.
2. **P1:** Ist die Karte lückenlos nummeriert, kollisionsfrei, enthält sie die eigenen Notizen und hat sie mobil ein Hochformat, dann stimmt sie sichtbar mit dem Verlauf überein.
3. **P1:** Wird die neue Nachricht nach einer Auswahl sichtbar, dann spielt man mobil nicht mehr blind.

**Änderungen** (in `_docs/entwurf-startseite/masterstory-experience.html`, M3.1.2 bleibt unverändert):
- „Michael fragen" ohne Vorwissen liefert „Wie beim letzten Mal halt … steht doch bei euch im System?" und dazu den Zeitplan (Montagestart, 100 reichen). Die Frage ist nur einmal möglich. Nach dem ERP antwortet Michael ebenfalls vage.
- Die Kundenbestätigung nach der Erinnerung oder der Freigabe klärt die Farbe und den Bedarf.
- Ohne bekannten Bedarf führt die Teillieferung zu Michaels Termin-Rückfrage. Dann folgt eine Terminbestätigung durch Julia (Mittwoch), die ein konkretes Datum im Angebot ergibt.
- „Mit Freigabe weiterplanen" erzeugt das Issue `confirmation`. Die Bestätigung reist mit dem Angebot.
- Ohne Freigabe sucht Thomas sie bei der Technikprüfung nach (Issue `lookup`, 5 statt 2 min). Der Express-Ausgang benennt, ob der Bedarf bekannt war.
- Neue Kennzahl „Rückfragen an Michael": Kundenzeit wird gezählt, nicht in Euro bewertet. Der Vergleich zeigt sie mit an.
- Annas Frage hängt vom Wissensstand ab, kein „Anthrazit" ohne Quelle mehr. Die Fakten-Chips zeigen „Anthrazit bestätigt, RAL-Nummer offen" bzw. „Montagestart: 100 reichen".
- Karte:
  - Nummerierung über gezeichnete Nachrichten.
  - Label-Platzierung mit Kollisionsprüfung.
  - Pfeilspitze in der Farbe der Kante.
  - Eigene Notizen (ERP-Archiv, Annahme) an Anna.
  - Legende für oxidrote Wege.
  - Querformat 420×290, unter 460 px Containerbreite ein Hochformat 260×366.
- Nach einer Nutzeraktion wird die Nachricht bzw. das Ergebnis nur dann per `scrollIntoView` sichtbar gemacht, wenn es außerhalb liegt. Bei reduced motion geschieht das ohne Animation. Kein Auslösen durch Scrollen.
- Toter Code: `rework` und die nie erreichbaren Feedback-Zweige wurden entfernt. Das Feedback ist jetzt pro Issue.

**Tests:** Neue Suite `_checks/masterstory/candidate.spec.mjs` (Baseline-Suite unverändert) mit
- Invarianten über alle Pfade,
- einem Test „keine dominante Strategie" (Pareto über Minuten / Nachrichten / Rückfragen, mindestens zwei nicht dominierte Wege mit verschiedenem ersten Schritt),
- Wissensfolgen,
- zwei gespielten Routen mit lückenloser Kartennummerierung,
- Tastatur sowie dem Nachweis, dass Scrollen den Zustand nicht ändert.

`npx playwright test --config masterstory/playwright.config.mjs` ergibt **24/24 PASS** (3 Geräte).

**Pfadraum (Enumeration, eigenes Skript):** 195 abgeschlossene Pfade, 0 Softlocks, 0 JS-Fehler. Pareto-Front:

| Weg | Nachrichten | min | Rückfragen Michael |
|---|---|---|---|
| Thomas erinnert sich → Michael bestätigt → Teillieferung | 11 | 25 | 2 |
| ERP → Freigabe → Annahme → Teillieferung → Termin bei Julia | 11 | 29 | 1 |

Express günstigst: ERP → Freigabe → Annahme → Express, 11 Nachrichten / 31 min / 1 Rückfrage + 85 €. Ohne Vorwissen bei Michael zu beginnen, kostet 27–37 min und 2–3 Rückfragen. Das ist plausibel, wird aber nicht künstlich bestraft.

**Screenshots:** `_checks/test-results/masterstory/candidate-*/` (lokal, nicht versioniert). Die eigene Sichtprüfung zeigt die Karte Desktop und 320 px ohne Label-Überlappung.

**Restprobleme (bekannt):**
- Der Abschluss „Vereinbarten Vorschlag zusammenfassen" und der Termin-Schritt sind Einzeloptionen und als Bestätigung gestaltet.
- Desktop-Einstieg: Die Optionen liegen unter der Falz.
- Die Illustration bleibt je Person gleich (Etappe D).

**Retest:** siehe Runde 1 · Retest.

## Runde 1 · Retest (frischer Kontext, Stand `c8e3ece`)
- **Reviewer (simuliert):** Gate A ist weiter **FAIL**.
  - Die Dominanz ist nur verlagert: `recall → customer` ist mit 25 min / 11 Nachrichten / 26,50 € in allen internen Kennzahlen der einzige Sieger.
  - Kausal verdreht: Die Freigabe zu holen (`doc` 5 + `tech` 2) war teurer, als wenn Thomas sie während `tech` nachsucht (5).
  - Der Pareto-Test war zu weich, er lief auch gegen die Baseline grün.
  - Die Kennzahl „Rückfragen an Michael" hat Angebote mitgezählt, ist also falsch benannt.
  - Bei bereits bekanntem Bedarf kam die Zeitplanfrage ein zweites Mal.
  - restore/reset waren nicht mehr getestet.
  - Bei 320 px war die Karte zu klein (`max-height:290px`).
  - Positiv: lückenlose Nummern, 0 Kreisüberlappungen, 0 Fehler, kein Overflow. Das Scrollen passiert nur nach einer Nutzeraktion, ohne Hijack.
- **Playtester (simuliert, ohne Vorwissen):**
  - Es gab echtes Abwägen: „Ausführung bei Michael bestätigen" gegen „Mit der Freigabe weiterplanen" („Kunde nerven oder Risiko tragen"), 100 Stück gegen Express.
  - Die Termin-Rückfrage nach einer Teillieferung ohne bekannten Bedarf hat er als sichtbare Ursache und Wirkung wahrgenommen, mit Lerneffekt ohne Belehrung. Die neue Reaktion war nach jedem Tap im Sichtfeld.
  - P1: Die Kartennummern stimmen nicht mit der Routenliste überein (Notizen werden nur in der Liste gezählt), einzelne Badges schweben.
  - P1: Die Optionen liegen beim Einstieg unter der Falz.
  - P2: Personen-Illustrationen sind gleichförmig. Gegen Ende gibt es viele Einzeloptionen.

## Runde 2 · Commit `674ac43` · Etappe A
**Hypothesen:**
1. **P0:** Kostet das Nachsuchen ehrlich Suche plus Prüfung, dann gibt es keinen strikten Sieger mehr. Die beste Klärung hängt vom späteren Lieferplan ab.
2. **P1:** Ist die Karte identisch mit der Routenliste nummeriert, dann wird der eigene Weg nachvollziehbar.
3. **P1:** Ist die Illustration auf Desktop kompakter, dann sind die Optionen beim Einstieg sichtbar.

**Änderungen:**
- `tech` ohne Freigabe dauert 7 min („heraussuchen und gegenprüfen").
- Keine Zeitplanfrage mehr, wenn der Bedarf bekannt ist.
- Die Kennzahl heißt jetzt „Kontakte mit Michael" (Rückfragen und Angebote vor der Antwort) und ist so in der Fußnote erklärt.
- Karte: Nummern über den ganzen Verlauf, eigene Notizen als „1 · ERP-Archiv". Badges sitzen auf der Kurve, an der Stelle mit dem größten Abstand. Die Bögen liegen weiter auseinander.
- Die Illustration ist auf Desktop maximal 240 px hoch, mobil maximal 118 px. Bei 320 px gibt es keine Höhenbegrenzung der Karte mehr.
- „Ersten Durchlauf ansehen" holt das Ergebnis ins Sichtfeld.

**Tests:** `npx playwright test --config masterstory/playwright.config.mjs` ergibt **27/27 PASS**.
- Neuer Dominanztest: je Lieferplan der intern günstigste Weg (Kosten, dann Minuten, dann Nachrichten). Er darf nicht mit der Kundenfrage ohne Vorwissen beginnen. Ob sich „bündeln (assume)" lohnt, muss sich zwischen Teillieferung und Express unterscheiden. Dazu kommt die Pareto-Front über vier Größen, wobei die Kundenkontakte direkt aus dem Verlauf gezählt werden.
- **Meta-Gegenprobe:** Dieselbe Analyse auf M3.1.2 muss für beide Pläne „customer zuerst" als Sieger finden. Sie tut es, der Test ist also nicht trivial erfüllbar.
- Die Kartennummern werden gegen die Einträge der Routenliste geprüft. restore/reset sind wieder abgedeckt.

**Pfadraum:**

| Lieferplan | Intern günstigster Weg | Nachrichten / min / € | Kontakte Michael |
|---|---|---|---|
| Teillieferung | ERP → Freigabe → bei Michael bestätigen | 11 / 26 / 27,00 | 2 |
| Express | ERP → Freigabe → Annahme (Bestätigung mit dem Angebot) | 11 / 31 / 31,67 + 85 € | 1 |
| Baseline, beide | Michael zuerst | 9 / 21 / 22,00 bzw. 11 / 27 / 27,67 | 2 |

**Ehrliche Einordnung:**
- Rein intern nach Euro hat jeder Lieferplan weiterhin genau einen günstigsten Weg. Die Abstände zu den Alternativen sind klein (1–3 min).
- Der Zielkonflikt liegt im Zusammenspiel: Klären und Liefern hängen voneinander ab. Hinzu kommt der Tausch interne Zeit gegen Kundenkontakte.
- Ob sich das für Menschen wie eine Abwägung anfühlt, zeigt nur ein menschlicher Playtest.

**Eigene Sichtprüfung:**
- Desktop 1440: Die Optionen sind im ersten Viewport sichtbar.
- Karte Desktop: Nummern 1–13 inklusive Notizen 1 und 4 an Anna.
- Karte 320 px: Hochformat, lesbar, Badges auf den Linien. Auf der Michael-Anna-Achse ist es bei 15 Schritten dicht.
- Mobil 390: Die Optionen liegen beim Einstieg weiter unter der Falz, weil Intro und Arbeitsplatz davor stehen. Das ist **OFFEN** für die mobile Komposition (Etappe D).

## Runde 2 · Retest (frischer Kontext, Stand `674ac43`)
- **Reviewer (simuliert):** Gate A „**ja, bedingt**". Es wurde kein P0 beobachtet.
  - 195 Pfade, 0 Softlocks, 0 JS-Fehler, 0 externe Requests.
  - Die 7 min für das Nachsuchen hält er für plausibel.
  - P1: Die Abstände sind klein (1–3 min). Express plus Annahme dominiert alle anderen Express-Wege strikt. Die Annahme bleibt risikofrei.
  - Schärfstes Gegenbeispiel: Die Bilanz belohnt es, Michaels Bedarf *nicht* zu kennen.
  - P1 Test: Der Dominanztest besteht auch auf `c8e3ece`, ist also nicht trennscharf.
  - P2: Der Kontaktzähler weicht von der Karte ab (die Schlussmail fehlt).
  - Badges bei 320 px sind dicht. Die zweite Optionsreihe auf Desktop liegt unter der Falz.
- **Playtester (simuliert):**
  - Er hat echt abgewogen: Teillieferung gegen Express, sofort antworten gegen Termin festmachen, Annahme gegen Bestätigen. Der Express-Ausgang („Zuschlag kauft Planungsruhe") wirkt fair und nicht moralisierend.
  - P1: Nach einer Annahme stand in der Auswertung „erst mit dem Angebot bestätigt", obwohl Michael bestätigt hatte. Das fühlt sich wie eine ungerechte Bewertung an.
  - P2: Einzeloptionen, „✓" bei offener Bestätigung.
  - *Einschränkung:* Der Lauf überschnitt sich mit der Arbeit an Runde 3. Seine Beobachtung „Kontakte mit Michael" gegen „Mails an Michael" stammt aus zwei Dateiständen und ist kein Defekt eines einzelnen Stands.

## Runde 3 · Commits `395cbb3`, `2af5396` · Etappe A
**Hypothesen:**
1. **P1:** Wird die *Qualität der Auskunft* sichtbar und getrennt vom Geld bilanziert, dann hat jede Entscheidung eine eigene Folge. Informiertes Handeln wird nicht mehr nur als Mehraufwand gezählt.
2. **P1:** Ist der Test je Lieferplan Pareto über internen Aufwand und Qualität, dann ist er trennscharf.
3. **P2:** Werden Zähler und Wortlaut korrigiert, dann gibt es keine widersprüchlichen Zahlen mehr.

**Änderungen:**
- Block „Qualität der Auskunft" mit drei Punkten: Ausführung vorab bestätigt oder zusammen mit dem Angebot, Angebot kannte Michaels Bedarf, Liefertermin konkret. Der Vergleich nennt „x statt y von 3".
- Neue echte Wahl nach der Einigung über die Teillieferung: „Jetzt antworten, Rest ‚nächste Woche'" oder „Vorher den Termin für die 20 festmachen". Bei zwei echten Optionen ist keine Schaltfläche vorgefärbt.
- „Mails an Michael" zählt die Antwort mit und ist damit deckungsgleich mit der Karte.
- Ein offener Chip trägt „○" statt „✓".
- Legende: „Nummern zählen jeden Schritt, auch eigene Notizen."
- Desktop-Illustration maximal 210 px.

**Tests:** `npx playwright test --config masterstory/playwright.config.mjs` ergibt **27/27 PASS**.
- Neuer Test: Jeder Lieferplan hat mindestens zwei nicht dominierte Strategien über (min, Nachrichten, Kosten) gegen Qualität. Die Qualität wird im Test unabhängig aus dem Verlauf abgeleitet. Kundenkontakte sind bewusst keine Dimension, denn mit ihnen bestünde auch die Baseline.
- **Gegenprobe:**
  - Meta-Test gegen M3.1.2: FAIL wie erwartet.
  - Manuell gegen `c8e3ece` (Runde 1): FAIL, partial-Front = 1.
  - Manuell gegen `674ac43` (Runde 2): FAIL, partial-Front = 1.
  - Gegen Runde 3: PASS.
- `npm --prefix _checks run check` (bestehende Website, 7 Geräte): **154/154 PASS**.

**Pfadraum Runde 3** (305 abgeschlossene Pfade, 0 Fehler). Front je Plan:

| Plan | Weg | Nachrichten / min / € | Qualität |
|---|---|---|---|
| Teillieferung | ERP → Freigabe → bestätigen → anbieten | 11 / 26 / 27,00 | 2/3 (kein konkreter Termin) |
| Teillieferung | … dazu Termin bei Julia festmachen | 13 / 30 / 30,83 | 3/3 |
| Express | ERP → Freigabe → Annahme → Express | 11 / 31 / 31,67 (+85 €) | 1/3 |
| Express | ERP → Freigabe → bestätigen → Express | 13 / 32 / 32,67 (+85 €) | 3/3 |

Alle Front-Wege beginnen mit dem ERP. „Thomas fragen" und „Michael zuerst" sind plausibel, kosten aber mehr. Das ist fachlich vertretbar und kein Orakel mehr, als Restbefund jedoch **OFFEN**.

## Runde 3 · Retest (Playtester, frischer Kontext)
Hinweis: Der Lauf begann auf `395cbb3`. Die Wortlaut-Commits in `2af5396` kamen während des Laufs dazu.
- **Ziel und Einstieg:** Das Ziel ist ohne Erklärung verständlich. Mobil springt die Ansicht nach jedem Tap sauber zur neuen Mail.
- **Echt abgewogen:**
  - Bestätigen gegen weiterplanen („Kundenkontakt gegen Tempo fühlt sich nach Büroalltag an")
  - Teillieferung gegen Express („Michael hatte gesagt, 100 reichen, also musste ich wirklich nachdenken")
  - Termin festmachen gegen sofort antworten
- **Humor:** dezent und wirksam. Wiederholungswunsch: einmal.
- **P1:** Die Überschrift nennt „11 Nachrichtenwege", die Karte geht bis 12. Die Legende dazu kam erst in `2af5396`.
- **P1:** Bei vielen Pfeilen zwischen denselben Personen überlagern sich die Nummernkreise, vor allem Michael↔Anna mobil.
- **P2:** Eine Option bleibt nach dem Tap an derselben Stelle grün und wirkt empfohlen, vermutlich ein Hover-/Touch-Zustand. Einzeloptionen („Fertigung prüfen", „zusammenfassen") sind reine Weiter-Klicks. Der Start mit vier Optionen wirkt wie „Reihenfolge puzzeln".
- **Gegenbeispiel:** Hinführung und Endmail sind stark.

## Stand Gate A (Ende Sitzung 02.12.2026)

| Kriterium | Status | Beleg |
|---|---|---|
| Keine P0-Blocker | PASS (simuliert) | Reviewer R2: kein P0. Die R3-Front hat je Plan ≥2 Wege, der Test ist trennscharf gegen Baseline, R1 und R2. Ein unabhängiger Reviewer-Retest auf R3 ist **OFFEN**. |
| Nachvollziehbarer erster Durchlauf | PASS (simuliert) / OFFEN (Mensch) | drei Playtests mit frischem Kontext |
| ≥2 fachlich plausible Entscheidungen | PASS (simuliert) | Bestätigen/Annahme, Teillieferung/Express, Termin festmachen/sofort. Die Playtester berichten echtes Abwägen. |
| Zwei erfolgreiche Wege mit unterschiedlichen Kosten | PASS | Tabelle oben, `candidate.spec.mjs` |
| Persönliche Karte und Vergleich | PASS mit P1 | Nummern = Routenliste. Badge-Dichte bei vielen Michael-Wegen. |
| Reale Screenshots | PASS | lokal unter `_checks/test-results/masterstory/` und den Agentenordnern, nicht versioniert |
| Menschlicher Playtest | **OFFEN** | durch Agenten nicht ersetzbar |

**Offene Befunde für die nächste Sitzung** (vor Etappe B):
1. **P1 Karte:** Bei vielen Wegen zwischen denselben Personen gibt es Kreis-Cluster. Idee: Wege pro Personenpaar bündeln, mit einer Nummernleiste je Kante.
2. **P1 Entscheidungsraum:** Der erste Erfassungsschritt hat einen klaren Sieger (ERP), und Einzeloptionen sind Weiter-Klicks. Idee: Prüfschritte ohne echte Alternative automatisch anstoßen bzw. bündeln, „Thomas fragen" erhält einen eigenen Vorteil.
3. **P2:**
   - Mobiler Einstieg: Die Optionen liegen unter der Falz (Etappe D).
   - Sticky-Grün nach Touch.
   - Annahme-Risiko ist nicht modelliert, denn Michael bestätigt immer.
   - Identische Arbeitsplatz-Illustration je Person (Etappe D).

## Runde 4 · nach Betreiber-Präzisierung (Akt-Struktur) · 02.12.2026
Neue Arbeitssitzung auf Wunsch des Betreibers, Richtung laut `game-design.md` „Akt-Struktur und Engagement".

**Änderungen:**
- **Tote Klicks entfernt:**
  - Sobald die Ausführung klar ist, fragt Anna Julia und Thomas parallel an. Das ist ein automatischer Schritt mit sichtbarem Zwischenzustand „Anna fragt parallel …". Beide Antworten kommen in einer Nachricht, Karte und Bilanz zählen weiterhin vier Nachrichtenwege. Kleiner Alltagsmoment: „Bin gerade in der Halle …".
  - Michaels Termin-Rückfrage löst die Nachfrage bei Julia automatisch aus.
  - Nach „Michael fragen → ERP" gibt es zusätzlich die Alternative „Thomas fragen, ob er sich erinnert".
- **Brücke in die Werkstatt:**
  - „Was unterwegs auffiel" wird zur Auswahl: „Welche Stelle kennen Sie aus Ihrem Betrieb? Tippen Sie sie an." Die gewählte Stelle wird auf der Karte hervorgehoben.
  - Die Frage „Was wäre, wenn Anna das nicht alles selbst zusammensuchen müsste?" leitet über zur Werkstatt bzw. zum Erstgespräch.
  - Die Werkstatt ist als „Entwurf: folgt in der nächsten Ausbaustufe" gekennzeichnet. Die Auswahl bleibt lokal, nichts wird gespeichert oder gesendet.

**Tests:** `npx playwright test --config masterstory/playwright.config.mjs` ergibt **30/30 PASS**.
- Neuer Test: Einzeloptionen sind nur automatische Schritte (`checks`, `date`) oder die abschließende Bestätigung (`send`).
- Der Routentest prüft die automatische Parallelanfrage, die automatische Terminnachfrage und die Brücke mit aria-pressed und Kartenmarkierung.
- Der Dominanztest je Plan ist weiter grün. Die Gegenprobe gegen die Baseline schlägt weiter fehl.

**Eigene Sichtprüfung (390 WebKit):** Die Parallelantwort ist gut lesbar. Die Auswahl der Schmerzstelle markiert die Julia-Kante. 0 JS-Fehler.

**OFFEN:**
- Unabhängiger Playtest dieser Runde.
- Die Stelle „manuell zusammengeführt" hat keine eigene Kante, die Markierung zeigt dort nichts.
- Pro Durchlauf wechselnde Facetten (Thomas im Urlaub, ERP und Lager widersprechen sich) sind noch nicht gebaut.
- Die Werkstatt selbst ist Etappe B.

## Runde 5 · Etappe B: Werkstatt als vertikaler Ausschnitt (02.12.2026)
**Anlass:** Betreiber: Ziel ist das fertige interaktive Modul auf der Website, nicht Messung. Fehlend war der verkaufende Teil (Werkstatt, Erprobung, veränderte Realität).
**Umgesetzt (Kandidat, Baseline unverändert):**
- Brücke führt jetzt in die Werkstatt („In die Werkstatt: hier ansetzen →“), gewählte Schmerzstelle markiert die passende Anschlussstelle.
- Bauplan aus der persönlichen Karte: vier Anschlussstellen (Anfrage-Eingang, Technische Freigabe, Bestand, Zusammenführen) mit „bei Ihnen N Nachrichten“ aus dem eigenen Durchlauf.
- Werkzeuge mit Wirkung, Grenze und Einführungsaufwand (klein/mittel, keine Preise): Bestellportal vs. Anfrage-Assistent (Alternativen im selben Slot), Freigabe am Artikel, Verfügbarkeitsansicht, Aufgabensteuerung (braucht strukturierten Eingang), Antwortentwurf (braucht Bestandsdaten). Höchstens zwei Werkzeuge („erster Schritt“), Voraussetzungen sichtbar erklärt, abhängige Werkzeuge werden beim Entfernen der Voraussetzung sichtbar herausgenommen.
- Erprobung: dieselbe Anfrage läuft im neuen Ablauf ab, Werkzeuge erscheinen als bedienbar wirkende Instrumente (Portalformular, markierte Mail, Bestandsbalken, Freigabe-Akte, Entwurf); Anna entscheidet weiterhin Teillieferung vs. Express.
- Vorher/Nachher: persönliche Karte neben neuer Karte, Tabelle (Nachrichtenwege, Aufwand, Prozesskosten, Mails an Michael, Qualität), „Was bei Menschen bleibt“, vorheriger Umbau bleibt als Vergleich erhalten.
- Sonderfall „200 Stück in RAL 7035“: Portal versagt sichtbar (Michael zurück bei der Mail), Assistent erkennt Neues und bereitet Thomas' Prüfung vor; in allen Konfigurationen entscheidet Thomas (Musterteil).
- Abschluss mit Arbeitsweise-Satz und Link zum Erstgespräch (#kontakt).
**Tests:** `candidate.spec.mjs` +2: Modellinvarianten über alle gültigen Konfigurationen × Testfälle, max. 2 Werkzeuge, Voraussetzungen, ≥2 nicht-dominierte Umbauten (Aufwand, Kosten, Michaels Aufwand, Sonderfall), Browser-Durchlauf Brücke → Bau → Erprobung → Vergleich → Sonderfall → zweiter Umbau → zurück, kein Overflow 320 px. Ergebnis: 36/36 PASS (desktop, mobile-320, mobile-webkit, Baseline-Suite unverändert), Website `npm run check` 154/154 PASS.
**Eigene Sichtprüfung:** Desktop 1440 und iPhone 14 (WebKit): Bauplan, Instrumente, Vorher/Nachher lesbar; Überlappungen im Bauplan und Position der Entscheidung korrigiert.
**OFFEN:** Unabhängiger Playtest dieser Runde; Instrumente sind noch nicht selbst bedienbar (Michael-Portal als Formular durch den Besucher); Einbindung in die Startseite; Facetten je Durchlauf in Akt 1; menschlicher Kurztest.

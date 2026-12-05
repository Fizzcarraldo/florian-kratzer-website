# Review-Log M4.3 · Issue #27
Format: Befund · Schwere · Szene · Änderung · Nachtest. Prüfrollen: `.claude/agents/m4-playtester.md`, `m4-creative-reviewer.md`, `m4-qa.md`, jeweils als getrennte Subagenten mit frischem Kontext gestartet. Alle Agentenbefunde sind simulierte Prüfungen, keine menschliche Bewertung.

## Runde 1 · Neuaufbau M4.3 aus den Ausgangsbefunden
| Befund | Schwere | Szene | Änderung | Nachtest |
|---|---|---|---|---|
| Nie gelaufene Kante ERP → Anna; ERP-Antwort falsch gerichtet | P0 | 2/4/8 | Kante `ea` gestrichen; Abfrage Julia → ERP und Antwort ERP → Julia als eigene Nachrichten (11 statt 10) | Test „S2 Reise“: Thread enthält 150/50/100/20, Szene enthält kein „ERP → Anna“ · PASS |
| Konstruktion nicht erlebbar | P0 | 6 | Eigener Zustand: Baustein rastet ein (Skalierung), alte Wege lösen sich, neue zeichnen sich nacheinander; „Werkzeug wieder herausnehmen“ | Test „S4–S6“ (Tastatur Enter auf Plus, Undo) · PASS |
| Mobil Reise außerhalb des Sichtfelds | P0 | 2/8 | Bühne mobil `position:sticky`, zusätzlich Sichtbarkeitskorrektur nach Nutzeraktion | Test „Layout“ (Bühne im Viewport nach Klick) · PASS |
| Abstraktion ist neue Grafik statt Transformation | P1 | 4 | Punktweise Interpolation: Boden-Raute → Raster, Tischplatten → Stationen, alle Pfade welt→flach mit gleichen `data-edge`; Ellipsen nur in der Welt | Test „S4–S6“ (gleiche Kanten, flache Endgeometrie); Zwischenbild `s4-morph-mitte` · PASS |
| Ursachen nur im Fließtext | P1 | 3/5 | Ruhemoment „Warum landet alles wieder bei Anna?“, nummerierte Marken an den erlebten Schleifen, die beim Morph mitwandern; Herleitung als Ursache → Anforderung | Test „S3 Erkenntnis“ · PASS |
| Plus vor Begründung | P1 | 5 | Plus erst im Zustand „approach“ sichtbar, fokussierbar, klickbar | Test „S4–S6“ (Tab erreicht Plus nicht) · PASS |
| Raum in Slide 3 inkohärent | P1 | 7/8 | Gleiche Koordinaten und Knoten-IDs in allen Slides; Baustein an der Stelle des Plus | Sichtprüfung r1-m4.3 · PASS (Selbstreview) |
| Höhepunkt Dashboard, kein Mensch | P1 | 8 | Rückkehr als Reise durch dieselbe Welt (parallel zu Thomas und Julia), Antwort Anna → Michael und Michaels Reaktion, Instrument eingeklappt, „20 in Beschaffung“ im Bild, danach Wirkungsbilanz Vorher/Nachher + drei Perspektiven | Test „S8 Rückkehr“ (keine Terminzusage, keine €/Zeitwerte) · PASS |
| Ermüdung, gleiche Überschrift | P1 | 2 | Überschrift und Kontextsatz je Nachricht, „zurück bei Anna · n×“ als Pointe, Verlauf nachlesbar, Kurzfassung | Test „S2 Kurzfassung“ · PASS |
| Text widerspricht Bild | P2 | 2/8 | Brieftext wechselt erst bei Ankunft; Vergleich ändert Überschrift/Text | Tests S2/S8 · PASS |
| Geisterwege vor Start, Oxidrot auf Eyebrows, Select/Label mobil | P2 | 1/alle | Wege erst nach Lauf sichtbar; Eyebrows Waldgrün; Option gekürzt; mobile Namen größer, Rollen ausgeblendet; Trefferfläche Brief ≥ 44 px | Test „S1“ · PASS |

Nachtest Selbstprüfung: zwei Bildschleifen (r1 → Korrektur Vergleich/Engpassmarke/Ansatzpunkt → r1b). Befehle: `cd _checks && npx playwright test --config m4/playwright.config.mjs` → 31 passed, 1 skipped (Bewegungstest bei reduced motion bewusst übersprungen); `npm --prefix _checks run check` → 154 passed.

## Runde 2 · unabhängige Prüfung von Runde 1 (Playtest, Creative Review, QA) und Korrektur
Prüfberichte: Creative Review (Abgleich mit Review-Log, „teilweise“ und „nicht zutreffend“ ehrlich benannt), Playtest Erstbesucher ohne Spec-Kenntnis (Chromium/WebKit, iPhone-Viewport), QA (Zustände, A11y, Timer). Alle simuliert, keine menschliche Bewertung.

| Befund | Quelle | Schwere | Szene | Änderung | Nachtest |
|---|---|---|---|---|---|
| iPhone: neuer Text nach jedem Tippen unter der haftenden Bühne | Playtest | P0 | 2–8 | Bühne mobil nicht mehr sticky, max. 42 vh; Aktionsleiste unten sticky; nach Aktion Bühne an den oberen Rand | Viewport-Screenshots r2 (Bild, Überschrift, Nachricht und Button gleichzeitig sichtbar); Test „Layout“ · PASS |
| Abgebrochener Morph bleibt halb verwandelt | QA D1, Playtest | P1 | 4/7 | `geo` getrennt vom Darstellungszustand, Abbruch rastet im Zielzustand ein (`settle`), Morph startet bei jedem Wechsel neu | Test „Abgebrochener Morph rastet sauber ein“ · PASS |
| Doppelklick überspringt Instrument | QA D2 | P1 | 6/7 | Aktionssperre 450 ms nach jeder Hauptaktion | Test „Doppelklick“ · PASS |
| aria-live zu laut, zerstückelt | QA D3 | P1 | alle | `aria-live` vom Briefkasten entfernt; eine atomare Ansage pro Ankunft (`#m4-live`) | DOM-Prüfung; echter Screenreader OFFEN |
| Konstruktion nicht kausal | Creative | P1 | 6 | Drei Takte, an Marken gebunden: neue Wege zeichnen sich, dann lösen sich die zugehörigen alten Schleifen, Marke wird „gelöst“ (grün); Baustein gleitet in die Anschlussstelle; alte Wege im Modell gestrichelt, neue durchgezogen | Screenshots s6-einrasten/s6-takt-2/s6-konstruktion; Test (3 gelöste Marken) · PASS |
| Morph wirkt wie gedrehtes Blatt, Figuren springen weg | Creative | P1 | 4 | Raute wird entzerrt (Ecken → Kantenmitten, keine Drehung), Figuren sinken ein und blenden aus, Namen wandern mit, Raster blendet mit | Zwischenbild s4-morph-mitte · Sichtprüfung PASS (Selbstreview) |
| Abschluss nur im Text menschlich | Creative | P1 | 8 | Michael als Figur; Antwortbrief bleibt bei Michael; Michaels Reaktion als Sprechblase im Bild; Annas geordneter Vorgang | s8-abschluss · Sichtprüfung PASS (Selbstreview) |
| Ursache 3 uneinheitlich, „Lager nicht verfügbar“ missverständlich | Creative, Playtest | P1 | 3/5/8 | Einheitlich: „Ergebnisse kommen einzeln zurück. 150 im Lager heißt nicht 150 verfügbar: 50 sind reserviert.“ | Text in S3/S5/S8 · PASS |
| Schlusstext passt nicht zu anderer Menge | Playtest | P1 | 8 | Schlusstext aus tatsächlicher Anfrage (Menge, Oberfläche) | Sichtprüfung Variante · PASS |
| 11 × ~2 s Warten, Rückkehr ~14 s automatisch | Playtest | P1 | 2/8 | Klick während der Reise lässt sofort ankommen; Folgereisen 1,7 s; Rückkehr zügiger und „Direkt zur Antwort →“ | Test „Schnellvorlauf“ · PASS |
| Engpass-Marke als Spoiler, überdeckt Julia; doppelter Startknopf; Fokusverlust bei gesperrtem Button | Playtest, QA D5/D6 | P2 | 7/8 | Marke erst nach Erprobung, rechts neben Julia, Breite nach Text; Startknopf nur im Instrument; `aria-disabled` statt `disabled` | Tests S7/S8 · PASS |
| Oxidrot auf Nachher-Labels/Antwortkarte, Engpass als Fehlerrot | Creative | P2 | 8 | Nachher und Antwortkarte Waldgrün, Engpass in Tinte; RAL 1001 als „Beige“ | Sichtprüfung · PASS |

Bewusst nicht umgesetzt (P2, kuratiert): Rhythmusbruch durch abweichendes Raster in einer Szene (Risiko für Bildkontinuität, Entscheidung für menschliche Abnahme offen); ERP-Form bleibt beim Morph sechseckig → rechteckig.

Befehle: `cd _checks && npx playwright test --config m4/playwright.config.mjs` → 37 passed, 3 skipped (Bewegungstests unter reduced motion); `npm --prefix _checks run check` → 154 passed. Screenshots: `screenshots/r2-m4.3/`.

## Runde 3 · Abschlussprüfung (Playtest, Creative Review) und Korrektur
Creative Review je Szene (vor Korrektur): 1, 2, 3, 5, 7 PASS; 4, 6, 8 Teilweise. Playtest: Geschichte verständlich und glaubwürdig („Niemand hat etwas falsch gemacht“), Herleitung und Modellwechsel als Aha-Moment.

| Befund | Quelle | Schwere | Szene | Änderung | Nachtest |
|---|---|---|---|---|---|
| Antwort nennt 120 statt gewählter Menge | Playtest | P0 gemeldet | 8 | Lokal nicht reproduzierbar (80 · RAL 1001 → Antwort und Text korrekt). Absicherung: Anfrage wird beim Start der Erprobung eingefroren, Antwort und Schlusstext lesen nur diesen Stand | Probe 80/Beige · PASS; Test S8 · PASS |
| Doppelbelichtung nach Morph | Playtest | P1 gemeldet | 4/7 | Ursache: Aufnahme 0,7 s nach Klick, Morph dauert 1,5 s (Zwischenbild, kein hängender Zustand; Endzustand geprüft: Weltgruppen Deckkraft 0). Test-Helfer `idle` wartet jetzt auch auf Morph-Ende | Probe · PASS |
| Mobil: Bild fehlt in Szene 8, erster Klick holt Bühne nicht | Creative, eigene Probe | P1 | 2/8 | Sichtbarkeitskorrektur nach Layout (zwei Animation Frames) für alle Viewports, auch bei Rückkehr, „Direkt zur Antwort“, Vergleich | Probe iPhone 14: Bühne bei 1 px nach erstem Tippen · PASS |
| Mobil: feste Knopfleiste verdeckt Text | Playtest | P1 | 1/3–6 | Knopfleiste nicht mehr fixiert; Text und Knopf folgen der Bühne | Viewport-Screenshots r3 · PASS |
| Kein sichtbarer nächster Schritt nach dem Schluss | Playtest | P1 | 8 | „Zur Wirkung ↓“ führt zur Wirkungsbilanz | Sichtprüfung · PASS |
| Textspalte erzählt nach dem Eingriff weiter Probleme | Creative | P1 | 6 | Liste „gelöst“ mit grünen Marken, Takt für Takt eingeblendet | Screenshot s6-takt-2 · PASS |
| Baustein mobil unbeschriftet, Unterzeile läuft über | Creative | P1 | 6 | Mobil „Koordination“, Unterzeile entfernt (Funktion steht in der Textspalte) | Sichtprüfung · PASS |
| Engpass-Marke über ERP-Label; Blasen-Rest im Vergleich | Creative, Playtest | P2 | 8 | Marke links unter Julia auf freier Bodenfläche; Sprechblase im Vergleich ohne Ausblendverzögerung | Sichtprüfung · PASS |
| Schraffierte Bodenkante bleibt im Morph stehen; Marke 2 ohne Wegbezug | Creative | P2 | 4/5 | Bodenkante blendet synchron aus; Marke 2 auf dem Weg Anna → Thomas | Sichtprüfung · PASS |

Befehle: `cd _checks && npx playwright test --config m4/playwright.config.mjs` → 37 passed, 3 skipped; `npm --prefix _checks run check` → 154 passed. Screenshots: `screenshots/r3-m4.3/` (Zwischenstand r1 aus dem Arbeitsbaum entfernt, im Git-Verlauf `34b9761` erhalten).

## Runde 4 · M4.4 nach Betreiberfeedback: Menschen in Konzipieren und Umsetzen
Anlass (Betreiber): Teil 1 erzählt viel Story, Konzipieren und Umsetzen noch nicht; UX/Gestaltung ausbaufähig; Zweifel am Mehrwert der Formular-Kacheln („Bauteil B-17 anfragen“ / „Entscheidungsgrundlage“). Präzisierung in storyboard.md (M4.4).

| Änderung | Szene | Begründung |
|---|---|---|
| Figuren mit Charakter (Anna mit Headset und Schal, Thomas mit Brille und Arbeitsjacke, Julia mit Klemmbrett, Michael mit Kappe) im bestehenden Stil; Mini-Avatare an den Stationen des Modells | alle | Menschen bleiben wiedererkennbar, auch im Modell |
| „Anna holt alle an einen Tisch“: Thomas, Anna und Julia benennen die Ursachen selbst (Sprechblasen, mobil Sprecherkarte), Liste füllt sich Stimme für Stimme | 4 | Arbeitsweise sichtbar: gemeinsam verstehen statt verordnen |
| „Was das Team braucht“: Anforderungen aus den drei Sätzen | 5 | Herleitung bleibt kausal |
| Einwand nach dem Einrasten (Julia: „Und wer entscheidet dann, was wir zusagen?“ – Anna: „Immer noch ich.“) | 6 | Werkzeug entlastet, ersetzt keine Entscheidung |
| Formular-Kacheln ersetzt durch eine Werkzeugkarte „Vorbereitete Anfrage“, die sich während des Testlaufs mit Prüfergebnissen füllt (Desktop unter der Szene, mobil im Textfluss) | 7 | Erfindung als Teil der Geschichte statt Dashboard am Rand |
| Story-Entscheidung „Was fragt Michael als Nächstes?“ (80 in Beige · 200 in Anthrazit · 60 in Anthrazit), je eigener Lauf, Ergebnis, Antwort und Reaktion | 7/8 | Interaktion mit Konsequenz; Grenze des Werkzeugs (neue Oberfläche → Thomas) und früher Engpass werden erlebt |
| „Eine Woche später“: ruhiges Schlussbild (Michael: „Montage läuft.“, Thomas mit Muster oder Julia: „Die 20 sind bestellt.“), danach Wirkungsbilanz und Vergleich | 8 | Menschlicher Abschluss vor der Bilanz |
| Kapitelzeile mit Untertitel und ruhigem Übergang | alle | Rhythmus zwischen den Slides |

Selbstprüfung: zwei Bildschleifen (Werkzeugkarte auf dem Desktop unter die Szene, Engpass-Marke je Anfrage; mobil Bühne beim Weiterhören, Sprecherkarte mit mehreren Stimmen). Tests auf M4.4 umgestellt (Stimmen, Einwand, Werkzeugkarte, nächste Anfragen, Epilog). `npx playwright test --config m4/playwright.config.mjs` → 37 passed, 3 skipped; `npm --prefix _checks run check` → 154 passed. Screenshots `screenshots/r4-m4.4/` (r2 aus dem Arbeitsbaum entfernt, im Verlauf `9e5edba`).

## Runde 5 · unabhängige Prüfung von M4.4 (Playtest mit Persona, Creative Review, QA) und Korrektur
Playtest (Persona: Geschäftsführer Metallbau, 45 MA): erkennt den eigenen Betrieb („Anthrazit, wie letztes Mal habe ich so schon hundertmal gehört“, „Ich bin die Poststelle trifft unseren Innendienst“), glaubt dem Ergebnis wegen der Nüchternheit, würde das Erstgespräch wahrscheinlich buchen. Creative Review: Geschichte trägt bis zum Schluss; größte Hebel in der Gestaltung. QA: PASS mit einem mittleren und vier niedrigen Defekten.

| Befund | Quelle | Schwere | Szene | Änderung | Nachtest |
|---|---|---|---|---|---|
| Nächste Anfragen ignorieren, dass die 100 freien Rohteile durch die erste Bestellung belegt wären | Playtest | P1 | 8 | Umgedeutet zu „Und wenn Michael anders angefragt hätte?“ auf derselben Ausgangslage (150/50/100); Epilog bezieht sich nur auf den echten Auftrag | Test S8 (gleiche Ausgangslage je Variante) · PASS |
| Werkzeugkarte nur Anzeige, Eingabe und Wirkung in zwei Spalten | Creative | P1 | 7 | Michaels Eingabe (Oberfläche, Menge) direkt in der Karte; Kombinationen 60/120/200 × Anthrazit/Beige, Texte je Fall | Test S7/S8 · PASS |
| Rechte Spalte zu dicht, Michaels Antwort doppelt | Creative | P1 | 8 | Michaels Antwort nur als Sprechblase (mobil Sprecherkarte); Auswahl in die Karte | Sichtprüfung r5 · PASS |
| Eingriff verpufft bei schnellem Klick; gelöste Wege bleiben gestrichelt stehen; doppelte Pfeile | Playtest, Creative | P1 | 6 | Klick während des Einbaus schließt ihn ab („Einbau abschließen“); alte Wege nach dem Einbau ausgeblendet (CSS-Fehler behoben); Hin- und Rückweg als Doppelpfeil | Test „Einbau lässt sich per Klick abschließen“ · PASS |
| Werkstatt behauptet, Figuren nur als Punkte | Creative | P1 | 4 | Halbfiguren schauen über ihre Station, Blasen zeigen auf die Köpfe; Liste zeigt die abgeleitete Ursache statt das Zitat zu wiederholen | Sichtprüfung · PASS (Selbstreview) |
| Endender Lauf holt Fokus und Scrollposition zurück | QA | mittel | 8 | Fokus/Scroll nur, wenn der Fokus noch im Exponat liegt | Code-Prüfung; Probe der QA als Vorlage |
| Einwand bei reduced motion nie sichtbar; Epilog-Aussagen nicht angesagt; Live-Region veraltet | QA | niedrig | 6/8 | Einwand bei reduced motion gemeinsam; Epilog-Ansage; Live-Region bei Navigation/Reset/Werkzeug geleert | Test (reduced-Projekt) · PASS |
| Sprecher in Oxidrot plus Ellipse | Creative | P2 | 4/6 | Waldgrüner Rahmen mit Schatten, keine Ellipse | Sichtprüfung · PASS |
| Epilog: Anna stumm, Liefersatz, Kicker = Headline | Creative | P2 | 8 | Anna spricht („Diesmal musste ich niemandem hinterher.“), „in Fertigung“, Kicker „Epilog“, Wirkung „Weniger Hinterherlaufen. Früher Klarheit.“ | Test S8 · PASS |
| 11 Klicks zäh | Playtest | P2 | 2 | „Rest im Zeitraffer ↠“ ab Nachricht 2: alle übrigen Nachrichten laufen sichtbar und zügig durch | Test S2/S3 · PASS |

Befehle: `npx playwright test --config m4/playwright.config.mjs` → 41 passed, 3 skipped; `npm --prefix _checks run check` → 154 passed. Screenshots `screenshots/r5-m4.4/` (r3 aus dem Arbeitsbaum entfernt, im Verlauf `c31cf56`).

## Runde 6 · Abschlussprüfung M4.4 (Playtest mit Persona, Creative Review) und Korrektur
Playtest (Persona: Leiterin Innendienst SHK-Großhandel, zuerst iPhone): „exakt mein Alltag“, würde die Desktop-Fassung dem Chef zeigen, nach Behebung des Beige-Widerspruchs. Creative Review: 1, 2, 5 PASS; 3, 4, 6, 7, 8 Teilweise.

| Befund | Quelle | Schwere | Szene | Änderung | Nachtest |
|---|---|---|---|---|---|
| Beige-Antwort sagt „120/200 Stück sind verfügbar“ trotz Engpass und offener Musterprüfung | Playtest, Creative | P0 | 8 | Antwort nennt nur vorhandene Rohteile, Beschaffung für den Rest, Zusage erst nach dem Muster | Test S8 (Beige 60 ohne „verfügbar“, Beige 200 mit Beschaffung) · PASS |
| Auswahl geändert, Karte zeigt alte Ergebnisse | Playtest, Creative | P1 | 7/8 | Auswahländerung setzt Prüfstatus auf „noch nicht geprüft“ | Test S8 · PASS |
| Koordination → Anna im Modell verdeckt | Creative | P1 | 6 | Marke 2 an die Abzweigung zu Julia/Thomas | Sichtprüfung r6 · PASS |
| iPhone: Zitate am Teamtisch nicht sichtbar; Zeitraffer unter dem Falz | Playtest | P1 | 2/4 | Sprecherkarte direkt unter dem Einleitungstext; Zeitraffer in der Zählerzeile über dem Hauptknopf | Viewport-Screenshots r6 · PASS |
| Ende ohne Ziel | Playtest | P1 | 8 | Ruhiger Hinweis „Wie sähe das in Ihrem Betrieb aus? Im Erstgespräch …“ mit Link auf #kontakt (kein Zwang, kein Formular) | Sichtprüfung · PASS |
| Epilog: „Montage läuft“ widerspricht „in Fertigung“; Blasen kollidieren; mobil Zitate ohne Zuordnung | Creative | P2 | 8 | Michael: „Gut, dann planen wir die Montage.“; Thomas statt Julia; Annas Blase unter ihren Namen; mobil eine Zeile je Sprecher | Sichtprüfung r6 · PASS |
| Inaktive Auswahl in Szene 7 wirkt wie Buttons, verwaiste Kartenüberschrift | Creative | P2 | 7 | Michaels Anfrage in Szene 7 als Text, Kartenkopf einzeilig | Sichtprüfung · PASS |

Nicht umgesetzt, an die Art-Direction-Abnahme übergeben: größere Team-Figuren „vor der Skizze“ (Kunstasset), eigene Epilog-Komposition, Gewichtung der Wirkungsbilanz, Klickzahl in Szene 2, ob die Was-wäre-wenn-Varianten im Kernfluss bleiben.

Befehle: `npx playwright test --config m4/playwright.config.mjs` → 41 passed, 3 skipped; `npm --prefix _checks run check` → 154 passed. Screenshots `screenshots/r6-m4.4/` (finaler Stand; r4 im Verlauf `cb2ca1e`).

## Runde 7 · M4.5 Inhalt und Pacing (Drehbuch v2)
Anlass: Betreiber „in Inhalt und Pacing geht noch was, die Struktur ist gut“. Neues Harness-Werkzeug `_checks/m4/drehbuch.mjs`: spielt den Pflichtpfad durch und protokolliert je Klick neu sichtbaren Text, Wortzahl, Wartezeit ([M4.4](drehbuch-m4.4.md) → [M4.5](drehbuch-m4.5.md)). Ausgangsbefund M4.4: 20 Pflicht- plus 6 optionale Klicks, die drei Ursachen fünfmal fast wortgleich (Erkenntnis, Stimmen, Anforderungen, Eingriff, Vorher/Nachher). Unabhängiges Storytelling-Review (Drehbuch v2), danach Playtest (Personas GF Metallbau Desktop, Leitung Innendienst Mobil) und QA.

| Befund | Quelle | Schwere | Szene | Änderung | Nachtest |
|---|---|---|---|---|---|
| Elf Einzelklicks, Mitte hängt durch, toter Beat „Bestandsabfrage“ | Drehbuch, Creative | P1 | 2 | Elf Nachrichten in fünf erzählten Schleifen, je eine Überschrift mit Wendung („Klingt nach genug. Ist es nicht.“, „Michael hat noch keine.“); Zeitraffer entfällt | Test S2 · PASS |
| Ursachen fünfmal wiederholt statt entwickelt | Drehbuch, Creative | P1 | 3–8 | Kette erlebt → vom Team benannt → zur Anforderung → im Testlauf eingelöst („Einmal auf Annas Tisch statt fünfmal“); Vorher/Nachher-Liste und gelöste-Schleifen-Liste gestrichen | Test S3, S8 · PASS |
| Liste verrät die Zitate, zweimal „Weiter zuhören“ | Creative | P1 | 4/5 | Ein Klick „Das Team fragen“: drei Stimmen nacheinander, daneben Stimme → Anforderung | Test S4–S6 · PASS |
| Stärkste Zeile (Julias Einwand) als Fußnote | Creative | P1 | 6 | Julias Frage wird Titel nach dem Einbau, Anna antwortet in der Blase | Test S4–S6 · PASS |
| Beste Wendung (Beige: erst prüfen) optional versteckt | Creative | P1 | 8 | Zweite Anfrage 60 Beige als Pflichtbeat; Konfigurator nur noch „Selbst durchspielen“ nach dem Epilog; Testlauf schneller | Test S8 · PASS |
| Freier Modus bleibt nach Nav aktiv, Pflichtpfad kippt | QA | P1 | 8 | `free` endet beim Einstieg in Umsetzen | Regressionstest · PASS |
| Nav mitten in einer Schleife: Text vor Ereignis, Live-Region verliert Nachrichten | QA | P1 | 2 | Rücksprung auf die letzte vollständige Schleife | Regressionstest · PASS |
| Teaser der zweiten Anfrage mobil vor Annas Antwort | Playtest | P1 | 8 | Teaser als Notiz unter der Antwort | Sichtprüfung r7 · PASS |
| „Nachricht 5 von 11“ lässt elf Klicks erwarten | Playtest | P2 | 2 | „bisher n Nachrichten“ | Sichtprüfung · PASS |
| Beige-Muster im Epilog nie sichtbar; Zähler „zurück bei Anna“ zählt Erstankunft; Vergleich ohne Ansage; Begriffe Werkzeug/Baustein | QA | P2 | 2/8 | Muster im Epilog an Thomas' Platz; „auf Annas Tisch · n×“; Live-Ansage beim Vergleich; einheitlich „Baustein“ | Test/Sichtprüfung · PASS |
| Spiel-Jargon am Plus, sperrige Wirkung, Schleife nach dem Epilog | Playtest | P2 | 5/8 | „Klicken Sie auf das Plus: Dort setzt die Lösung an.“; „Das ERP bleibt, wie es ist.“; freier Modus führt „Zurück zum Epilog“ | Sichtprüfung · PASS |

Ergebnis: 13 Pflichtklicks statt 20 (+6 optional), Wartezeit 50 s statt 69 s, sichtbarer Text deutlich kürzer. Playtest (simuliert): Phase 1 trägt („150 im Lager. Klingt nach genug. Ist es nicht.“ als stärkster Moment), Beige wirkt „natürlich, entkräftet blindes Automatisieren“, Innendienst würde den Link dem Chef schicken.
Offen für den Betreiber: Berater sichtbar machen (GF-Persona: „Wofür brauche ich euch dann?“), Schlusszeile „Gute Software …“ (wirkt generisch), mobil Rollen unter den Namen, Michaels Dank mobil unter dem Falz.

Befehle: `npx playwright test --config m4/playwright.config.mjs` → 45 passed, 3 skipped; `npm --prefix _checks run check` → 154 passed. Screenshots `screenshots/r7-m4.5/`.

## Runde 8 · M4.6 Mail-Verlauf statt Klick-Schleifen, Werkzeugkarte entfernt
Anlass Betreiber: „Das Interaktionskonzept ist zu schnell. Der Dialog soll sich rechts langsam aufbauen wie ein Mail-Verlauf mit RE: RE: RE:, gut, aber nachvollziehbar.“ Außerdem: „Die Werkzeugkarte kann weg, die Sektion funktioniert ohne.“

| Änderung | Szene | Nachtest |
|---|---|---|
| Verstehen: Nach „Anfrage öffnen“ spielt der Verlauf im Lesetempo ab, rund 53 s für 11 Nachrichten. Jede Nachricht erscheint bei Ankunft als Mail im Postfach-Verlauf (neueste offen, ältere als Kopfzeile). Der Betreff wächst über WG:/RE: bis „RE: WG: RE: WG: RE: RE:“, die Präfixe in Faden-Rot. Anhalten/Weiter jederzeit, „Alles sofort zeigen“ für Eilige. Unter reduced motion eine Nachricht pro Klick, ohne Autoplay. | 2 | Test S2 (Tempo, Anhalten, Betreff, Fachwerte), Nav-Test · PASS |
| Erzähltitel erscheinen als Kommentar nach jeder Schleife („Klingt nach genug. Ist es nicht.“) | 2 | Sichtprüfung r8 · PASS |
| Umsetzen: Werkzeugkarte, Konfigurator und freier Modus entfernt. Der Testlauf baut einen kurzen Verlauf auf (6 Mails, rund 15 s) und endet mit einem einzigen „RE:“ an Michael, als Kontrast zur Kette vorher. | 7/8 | Test S7, S8 · PASS |
| Mobil: Verlauf direkt unter der Szene, neueste Mail im Fenster ausgerichtet | 2/8 | Viewport-Screenshots r8 · PASS |

Messung (`drehbuch.mjs`): 9 Pflichtklicks, rund 97 s Abspiel- und Wartezeit (bewusst langsamer). Diese Runde wurde nur selbst geprüft (Tests + Screenshots), ohne unabhängigen Playtest. Damit ist der frühere Grundsatz „nur Nutzeraktion setzt fort“ in Szene 2 auf Betreiberwunsch ersetzt (Autoplay mit Pause, WCAG 2.2.2 durch Anhalten erfüllt).

Befehle: M4-Suite → 44 passed, 4 skipped; `npm --prefix _checks run check` → 154 passed. Screenshots `screenshots/r8-m4.6/`.

## Runde 9 · M4.7 Weniger Klicks, Mail-Programm-Ästhetik
Anlass Betreiber: „Ich will nicht immer klicken, die Mail soll in einem guten Tempo durchwandern, und rechts soll es mehr nach Mail aussehen.“

| Änderung | Szene | Nachtest |
|---|---|---|
| Rechte Seite als Mail-Programm: Kopfleiste mit Postfachname und Zähler, Liste mit Avatar (Initialen in Personenfarbe), Absender → Empfänger und Betreff (WG:/RE:-Kette in Faden-Rot, ungelesen-Punkt), darunter die geöffnete Mail mit Absender, Empfänger, Betreff, Text und zitierter Vorgängerin („Anna schrieb:“). Annas Antwort zitiert Michaels Anfrage. | 2/8 | Test S2, S8 · Sichtprüfung r9 · PASS |
| Ohne Klick: Nach „Zusammenhänge sichtbar machen“ spricht das Team von selbst. Nach „Ausprobieren“ startet der Testlauf von selbst. Die zweite Anfrage (Beige) folgt nach 4 s Lesepause. Unter reduced motion bleibt der Klick für die zweite Anfrage. | 4–8 | Tests S4–S8, Einbau, Doppelklick · PASS |
| Pflichtklicks: Anfrage öffnen, Was ist hier passiert, Zusammenhänge sichtbar machen, Plus, Ausprobieren, Eine Woche später (6, vorher 9) | alle | `drehbuch.mjs` · 6 Klicks |

Nur selbst geprüft (Tests + Screenshots). Befehle: M4-Suite → 44 passed, 4 skipped; Website-Check → 154 passed. Screenshots `screenshots/r9-m4.7/` (r8 entfernt).

## Runde 10 · M4.8 (03.12.2026)
Betreiberfeedback: keine neuen Features, das Bestehende besser machen; der Verlauf soll beim Stehenbleiben von selbst beginnen; die letzte Nachricht soll an den Kunden gehen.
- Verstehen startet ohne Klick, sobald die Bühne 1,6 s im Blick ist (IntersectionObserver). Reduced motion: weiter per Klick. „Anfrage öffnen“ bleibt als Weg für Ungeduldige.
- Zwölfte Nachricht Anna → Michael („RE: RE: RE:“), zitiert Michaels ursprüngliche Anfrage: 100 Stück fertigbar, 20 in Klärung, keine Terminzusage. Neue letzte Schleife „Zwölf Nachrichten. Eine halbe Antwort.“
- Zählungen laufen über `WORD[OLD.length]`, Texte auf zwölf angepasst. Ein zuvor gebauter Schätz-Einstieg wurde auf Betreiberwunsch verworfen, nicht committet.
- Prüfung: M4-Suite 48 passed / 4 skipped (neu: Autostart-Test), Website-Check 154 passed, Screenshots `screenshots/r10-m4.8/`, Drehbuch `drehbuch-m4.8.md` (5 Pflichtklicks). Nur Selbstprüfung, kein unabhängiger Playtest.

## Runde 11 · M4.9 (03.12.2026)
Betreiberfeedback: Verstehen minimalistischer; links nur das Diagramm mit Überschrift, rechts gleich groß das Mailprogramm; kein Start-Button, Start passend zur Scrollposition; erste Interaktion erst nach dem Verlauf („Was ist hier passiert?“), Auflösung besser gestalten, dann Übergang in Konzipieren; weniger Prosa. Konzept vom Betreiber freigegeben (Überschrift „Eine einfache Anfrage.“, Schleifen leuchten von selbst nacheinander).
- Layout Slide 1: Diagramm und Mailprogramm 50/50, gleich hoch; Kicker, Titel, Erklärsätze und Hinweiszeilen entfallen. Beim Übergang in Konzipieren gleitet das Raster zurück auf 1,35/1.
- Start: ab 60 % sichtbarer Bühne und 0,55 s Scrollruhe; Pause, wenn das Exponat die Bildmitte verlässt; Fortsetzen beim Zurückkommen. Pause-Knopf ‖/▶ im Mailprogramm (WCAG 2.2.2). Reduced motion: sofort Endzustand.
- Ende des Verlaufs: „Zwölf Mails. Michael hat eine halbe Antwort.“ + „Was ist hier passiert?“
- Auflösung: drei Schleifen leuchten nacheinander (je 2,8 s) mit Etikett im Diagramm, gleichzeitig sind ihre Mails im Verlauf markiert; danach „Niemand hat etwas falsch gemacht. Der Ablauf erzeugt die Schleifen.“ + „Wie könnte das besser laufen?“ → Morph wie bisher.
- Handy: Diagramm oben, darunter nur die neueste Mail kompakt; Liste erst in der Auflösung.
- Prüfung: M4-Suite 48 passed / 4 skipped (S1–S3 neu, Scroll-Pause-Test), Website-Check 154 passed, Screenshots `screenshots/r11-m4.9/`, Drehbuch `drehbuch-m4.9.md` (5 Pflichtklicks, Verstehen: 2). Nur Selbstprüfung.

## Runde 12 · M4.10 Wendepunkt (03.12.2026)
Betreiberfeedback: Der Übergang „Wie könnte das besser laufen?“ geht unten unter, Gefahr des Abbruchs. Hinweis „Fiktives Arbeitsbeispiel …“ soll weg.
- Nach der Auflösung tritt das Postfach zurück. Rechts, vertikal mittig neben dem Diagramm: „Niemand hat etwas falsch gemacht. Der Ablauf erzeugt die Schleifen.“ klein, darunter die Frage groß als Überschrift, darunter der Button „Gemeinsam neu skizzieren →“ (verspricht, was als Nächstes passiert).
- Gestaffeltes Einblenden, zwei sanfte Hinweis-Pulse am Button; bei reduzierter Bewegung statisch.
- Mobil steht der Wendepunkt direkt unter dem Diagramm.
- Fußzeile nur noch „Neu beginnen“.
Prüfung: M4 48 bestanden, 4 ausgelassen; Website-Check 154. Selbstgeprüft, keine unabhängige Runde.

## Runde 13 · M4.11 Ende des Verlaufs auf der Bühne (03.12.2026)
Betreiberfeedback: Der Übergang vom Mailverlauf zu den Problemen geht unter, der Button soll aktiver sein und eher über der Animation liegen; die Veränderung des Postfachs in der Auflösung gefällt nicht. Varianten „Selbst entdecken“ (Stellen im Diagramm anklicken) und „ohne Button“ besprochen; Entscheidung: so einfach und intuitiv wie möglich, eine Karte auf der Bühne.
- Nach der zwölften Mail legt sich eine Karte auf das Diagramm: „Zwölf Mails. Michael hat eine halbe Antwort.“ und „Was ist hier passiert? →“, Diagramm dahinter gedämpft, Button pulsiert zweimal sanft.
- Auflösung: Postfach bleibt ruhig, kein Ausgrauen, Lesebereich bleibt; die Mails der jeweiligen Schleife bekommen nur einen roten Randstrich.
- Wendepunkt aus M4.10 unverändert.
Prüfung: M4 48 bestanden, 4 ausgelassen; Website-Check 154. Selbstgeprüft, keine unabhängige Runde.

## Runde 14 · M4.12 Auflösung in drei ruhigen Schritten (03.12.2026)
Betreiberfeedback: Die Auflösung mit den drei Punkten ist zu schnell; der Besucher muss klar verstehen, was die Schwächen sind.
- Überschrift über dem Diagramm wird zu „Was ist hier passiert?“. Darunter je Schwäche ein Klartext-Block: „1 von 3“, Titel, ein Satz, was genau passiert ist.
- Jeder Schritt steht 7,5 s (vorher 2,8 s) mit sichtbarem Fortschrittsbalken; „Weiter →“ geht sofort weiter. Gilt auch bei reduzierter Bewegung (dann ohne Balken), statt direkt zum Endzustand zu springen.
- Diagramm und Postfach markieren dieselbe Schleife wie bisher.
Prüfung: M4 48 bestanden, 4 ausgelassen; Website-Check grün. Selbstgeprüft, keine unabhängige Runde.

## Runde 15 · M4.13 Überspringen und ruhiges Diagramm (03.12.2026)
Betreiberfeedback: Überspringen-Knopf neben der Pause, um den Verlauf nicht jedes Mal ansehen zu müssen. Die drei Schritte der Auflösung passen, aber der Arbeitsbereich mit den Figuren springt hin und her.
- Neben „‖“ im Postfach ein „»“-Knopf: springt direkt ans Ende des Verlaufs (Karte „Was ist hier passiert?“).
- Erklärblock der Auflösung reserviert die Höhe des längsten Textes (auch beim Wendepunkt, auf dem Desktop schon während des Verlaufs); das Diagramm bleibt an derselben Stelle. Neuer Test misst die Position.
Prüfung: M4 51 bestanden; Website-Check 154. Selbstgeprüft.

## Runde 16 · M4.14 Pfeile in der Auflösung (03.12.2026)
Betreiberfeedback: Beim Durchlaufen der drei Schwächen sollten die Animationen der Pfeile im Bild besser sein.
- Je Schwäche läuft ein kleiner Brief die Schleife in Nachrichtenreihenfolge ab (z. B. Anna → Thomas → Anna → Julia → Anna) und zeichnet beim ersten Durchlauf die Pfeile hinter sich her; Pfeilspitze erst, wenn die Linie da ist. Danach kreist der Brief weiter, bis die nächste Schwäche kommt.
- Bei reduzierter Bewegung statisch wie bisher.
Prüfung: M4 51 bestanden; Website-Check 154. Selbstgeprüft.

## Runde 17 · M5 Konzipieren spielt ab (04.12.2026)
Umsetzung Konzept `konzept-konzipieren.md` (Betreiber und ChatGPT einverstanden). Unabhängige Runde mit zwei getrennten Subagenten (frischer Kontext): m4-creative-reviewer, m4-playtester (Desktop 1440 und iPhone 14). Simulierte Prüfungen, keine menschliche Bewertung.

Creative Review (kein P0; fachlich korrekt). Eingearbeitet:
- P1 Zwei gleich große Überschriften am Wendepunkt: „Gemeinsam neu skizzieren.“ jetzt klein wie „Eine einfache Anfrage.“.
- P1 Spiegel Schwäche zu Anforderung nicht gerichtet: Anforderung erscheint 1 s nach der Schwäche, mit „→“; mobil bleibt die durchgestrichene Schwäche im Endzustand stehen.
- P1 Einwand verliert seine Frage: Julias Frage und Annas Antwort bleiben als Paar stehen.
- P1 Überspringen sieht aus wie Pflichtklick: „Testlauf starten“ und „Direkt zur Antwort“ in Umsetzen als ruhige Sekundärknöpfe.
Offen (Betreiberentscheid): P2 Skizze kleiner als die Welt; P2 Oxidrot steht in der Skizze für Problemschleife und für neue Wege.

Playtest (versteht Problem, Ursache und Lösung; Tempo je Schritt angenehm; Gegenbeispiel: Abschluss Konzipieren mit „Entscheiden tun weiter Menschen“ funktioniert). Offen (Betreiberentscheid):
- P1 Anbieter in den Szenen unsichtbar, nur in der Kapitelzeile.
- P1 Die drei Probleme kommen in Verstehen und Konzipieren direkt hintereinander; mögliche Abbruchstelle zu Beginn von Konzipieren.
- P1 iPhone: Einrasten des Bausteins kann außerhalb des Bildes liegen.
- P2 Ansatzpunkt-Plus füllt sich von selbst (ist klickbar, setzt dann sofort ein).
- P2 Verstehen bis zur ersten Interaktion etwa 56 s reines Zuschauen.
Prüfung nach Einarbeitung: M4 51 bestanden, 5 ausgelassen; Website-Check 154.

## Runde 18 · M5.2 Prototyp „Arbeit an der Skizze“ (04.12.2026)
Betreiberfeedback: Konzipieren arbeitet alles nacheinander ab, dann kommt die Anfragekoordination aus dem Nichts; die Phase muss dramaturgisch ausgearbeitet werden. Morph in die Skizze bleibt. Balance zwischen Komplexität und Intuitivität halten.
Prototyp Takte 1 und 2:
- Florian als Stift mit Namensmarke (Rolle sichtbar, ohne Figur): Frage „Was müsste passieren, damit Anna nicht mehr hinterherlaufen muss?“.
- Der Stift kreist jede Schleife von Hand ein; Thomas, Anna, Julia kleben je einen Wunsch-Zettel dazu (Wünsche statt Wiederholung der Probleme).
- Der Stift verbindet alle drei Kreise mit dem gleichen Punkt an Annas Eingang und zeichnet einen gestrichelten Kasten mit „?“: „Alle drei Wünsche hängen am selben Moment: wenn die Anfrage reinkommt.“ Der Kasten ist klickbar.
- Rechte Spalte nur noch Sprecher und Satz. Einbau, Einwand und Wendepunkt noch im Stand M5.1 (nächster Bauabschnitt).
Prüfung: M4 51 bestanden, 5 ausgelassen; Website-Check 154. Selbstgeprüft.

## Runde 19 · M5.3 Baustein verkaufen (04.12.2026)
Betreiberfeedback umgesetzt (siehe `konzept-konzipieren.md`, Abschnitt M5.3). Selbstprüfung per Screenshots Desktop/iPhone; behoben: alle neuen Wege erschienen schon im ersten Takt (render während des Einbaus), „?“ blieb über dem Namen stehen, ERP-Etikett frei schwebend. Tests 51 bestanden / 5 übersprungen, Website-Check 154. Keine unabhängige Prüfrunde. Offen: auf dem iPhone liegt die Liste unter der Skizze, beim Tippen auf „Weiter“ sieht man die Skizze nicht (bekannter P1).

## Runde 20 · M5.4 Testen und Nachbessern (05.12.2026)
Betreiberentscheid: Umsetzen zeigte ein Werkzeug, das von Anfang an alles kann; Testen, Rückmeldung und Nachbessern waren unsichtbar, Florian verschwand nach Konzipieren. Regie siehe `production-harness.md`, Abschnitt „Fortschreibung 05.12.2026“.
- Zweiter Testlauf (60, Beige) läuft zuerst als Version 1 (Prüfauftrag nur an Julia), Thomas hakt ein, bevor Anna etwas zusagt; Florians Stift ergänzt am Baustein „Neue Oberfläche → Thomas prüft“; dieselbe Anfrage läuft erneut korrekt. Eine Woche später reißen alle vier die Arme hoch und springen zweimal (reduced motion: statische Pose). Ich-Satz Umsetzen ergänzt um „und bessere nach“.
- Figuren: Arme als eigene, drehbare Teile ergänzt (nur im Jubel sichtbar, sonst die bisherigen Arme), Stil unverändert.

Selbstreview (Rollen Storytelling, UX/Playtester, Engineering/QA; kein unabhängiger Subagent, keine menschliche Prüfung):
| Befund | Schwere | Änderung | Nachtest |
|---|---|---|---|
| Version 1 darf keine Zusage an Michael erzeugen (Antwortmail, „verfügbar“-Satz an den Kunden) | P0 | v1 endet bei Anna („Bestand reicht. Anna entscheidet.“), keine Mail an Michael; Text „Anna hat Michael noch nichts zugesagt: Es ist ein Probelauf.“ | Test „M5.4 Einwand …“: Liste ohne „Anna → Michael“ im Einwand-Zustand, PASS |
| Mobil stand Thomas' Einwand (Sprecherkarte) unter dem langen Postfach, außerhalb des Bildes | P1 | Im Einwand und beim Nachbessern ist das Postfach mobil ausgeblendet, Sprecherkarte und Regeltext folgen direkt dem Bild | Screenshot `mobile-05-feedback.png` neu |
| Briefumschlag bei Anna fehlte im Einwand, Probelauf wirkte abgebrochen statt angehalten | P2 | Umschlag bleibt in Einwand und Nachbessern bei Anna sichtbar | Screenshot |
| Erste Einwand-Blase in Standardposition hätte Thomas' Kopf verdeckt | P2 | Eigene Position links von Thomas, Spitze zu ihm | Screenshot `desktop-05-feedback.png` |
| Direkteinstieg/Neu beginnen mit schon ergänzter Regel würde die Schleife überspringen | P1 | `go(2)` und Reset setzen Regel und Skizzenebene zurück (bewusste Definition: jeder Durchgang zeigt Version 1) | Test „M5.4 Direkteinstieg und Reset“, PASS |
| Bei reduced motion läuft der zweite Lauf ohne Halt durch, „again“ ist nicht beobachtbar | P2 | Tests warten auf „again“ oder „nextdone“ | PASS |
Offen (Betreiberentscheid): P2 Thomas' erhobener Arm berührt im Epilog die Sprechblase „Das Muster prüfe ich gerade.“; P2 die Arme bleiben nach dem Jubel oben (wie die statische Pose bei reduced motion); P2 Schleife verlängert Umsetzen um etwa 20 s Zuschauzeit (abkürzbar per „Nachbessern →“, „Erneut testen →“).
Screenshots `screenshots/r20-m5.4/vorher` und `nachher` (Desktop 1440, iPhone 14, reduced motion), Skript `_checks/m4/capture-umsetzen.mjs`.
Prüfung nach Selbstreview: M4-Suite 63 bestanden, 5 ausgelassen (davon neu 3 M5.4-Tests je Gerät; M5.4/S3/S8 zusätzlich zweifach wiederholt, 40 bestanden), Konsole fehlerfrei; Website-Check 154 bestanden; Kontrast 42 Kombinationen, 0 Fehler. Ein einmaliger Ausreißer in S3 (Verstehen, mobile-webkit, Übergangsdeckkraft 0,93 statt 1) ließ sich in der Wiederholung nicht reproduzieren.

## Runde 21 · M5.5 Wirkung als Teil der Bühne (05.12.2026)
Betreiberfeedback: Nach „Eine Woche später →“ ploppte „Weniger Hinterherlaufen …“ als eigene Sektion unter der Bühne auf; die Auflösung soll organisch Teil der Hauptszene sein. Dazu die zwei offenen P2-Punkte aus Runde 20.
| Befund | Schwere | Änderung | Nachtest |
|---|---|---|---|
| Wirkung erscheint nachträglich als Block unter der Szene | P1 | `#m4-impact` lebt in der Erzählspalte, gestaffelt eingeblendet | Test „M5.5 Epilog“: Wirkung liegt in `.m4-editorial`, auf dem Desktop rechts neben der Bühne |
| Bühne schrumpfte beim Epilog um etwa 130 px (Postfach fällt weg) | P2 | Höhe aus „nextdone“ wird als Mindesthöhe gehalten | Test: keine Schrumpfung (Toleranz 8 px) |
| Arme blieben nach dem Jubel oben | P2 | Arme heben sich, halten kurz, sinken zurück | Test: nach etwa 3,7 s Winkel 0, keine laufende Animation; reduced motion statisch oben |
| Thomas' erhobener Arm berührte seine Sprechblase | P2 | flacherer Winkel für den linken Arm | Test: Abstand Arm zu Blase mindestens 6 px |
Selbstreview anhand der Screenshots `screenshots/r21-m5.5/` (Vergleich mit `r20-m5.4/nachher`, Epilog und Wirkung); kein unabhängiger Playtest.
Prüfung: M4-Suite 67 bestanden, 5 ausgelassen (ein Lauf mit 66/1: Schwellwert im reduced-motion-Test an den flacheren Thomas-Arm angepasst, danach M5.4-Jubel und M5.5 auf allen vier Geräten grün); Website-Check 154 bestanden; Kontrast 42 Kombinationen, 0 Fehler.

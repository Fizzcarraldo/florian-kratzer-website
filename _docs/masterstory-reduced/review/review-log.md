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

# Persona-Schleife: Erlebnisqualität automatisiert nachschleifen

Ergänzt [execution.md](execution.md). Die bestehenden Regeltests sichern Mechanik und Fairness. Diese Schleife misst, ob das Exponat seinen Zweck erfüllt: Entscheider erkennen ihre eigenen Probleme wieder, verstehen die Arbeitsweise (Problemsituation → Abstraktion → Anpassen → veränderte Realität), wollen es nochmal probieren und bekommen Lust auf ein Gespräch.

## Ablauf einer Runde
1. **Regressionstests grün** (Kandidat + Baseline), sonst keine Runde.
2. **Drei Persona-Playtests parallel** mit frischem Kontext, Rolle `masterstory-playtester`, je eine Persona aus [personas.md](personas.md) und das zur Persona passende Gerät. Rotation: jede Runde drei andere Kombinationen; P5 mindestens jede zweite Runde. Jeder Playtester spielt **zwei Durchläufe** (der zweite bewusst anders), damit Wiederspielwert messbar ist.
3. **Reviewer** (`masterstory-reviewer`) prüft Spec, Tests und die Befunde der Playtester auf Plausibilität.
4. **Synthese:** Scores in `_docs/masterstory/scores.jsonl` anhängen, `node _checks/masterstory/scores.mjs` für den Verlauf. Höchstens drei Befunde, priorisiert nach größtem Rubrik-Defizit über die Personas (nicht nach der lautesten Einzelmeinung). Pro Befund: Hypothese, erwartete sichtbare Änderung im nächsten Score.
5. **Umsetzen**, Regeltests erweitern, wo eine Verbesserung mechanisch absicherbar ist.
6. **Dokumentieren** im review-log (Runde, Personas, Scores, Befunde, Commit).

## Rubrik (pro Persona, 0–3, immer mit Beleg)
0 = fehlt/blockiert, 1 = erhebliche Probleme, 2 = brauchbar mit Reibung, 3 = überzeugend. Jede Zahl braucht ein Zitat oder eine beobachtete Handlung; ohne Beleg zählt sie nicht.

| Code | Dimension | Prüffrage an die Persona |
|---|---|---|
| E1 | Wiedererkennung | Welche konkrete Situation aus *Ihrem* Betrieb kam Ihnen in den Sinn? (Eigene Worte, nicht die Begriffe aus dem Spiel) |
| E2 | Sog | An welcher Stelle hätten Sie aufgehört? Wären Sie nach dem ersten Akt weitergegangen? |
| E3 | Wiederspielwert | Wollten Sie es nochmal anders probieren, und hat sich der zweite Durchlauf anders angefühlt? |
| E4 | Arbeitsweise | Erklären Sie in zwei Sätzen, wie dieser Anbieter Probleme angeht. (OFFEN, solange Werkstatt/veränderte Realität nicht spielbar sind) |
| E5 | Gesprächsimpuls | Würden Sie Kontakt aufnehmen? Was fehlt dafür noch? |
| E6 | Reibung | Zeit bis zur ersten sinnvollen Entscheidung, Momente der Verwirrung, Klicks ohne Sinn. |

Zusätzlich frei: stärkster Moment, schwächster Moment, ein Satz, den die Persona einem Kollegen über das Exponat sagen würde.

## Kalibrierung gegen geschöntes Agenten-Lob
- **Anker:** Die Baseline M3.1.2 wird einmal mit denselben Personas bewertet. Verbesserungen zählen nur relativ zu diesem Anker.
- **Pflicht-Abbruchpunkt:** Jede Persona muss den Moment nennen, an dem ihr Interesse am stärksten fiel, auch wenn sie weitergespielt hat.
- **Skeptiker-Persona** P5 regelmäßig; ein Score-Anstieg, den P5 nicht mitträgt, gilt als unbestätigt.
- **Gleiche Wortwahl ≠ Wiedererkennung:** Gibt eine Persona bei E1 nur Spielbegriffe wieder („Farbe unklar, Lager nicht da“), höchstens 1.
- Simulierte Personas ersetzen keine Menschen. Sie finden Reibung und Lücken schnell und billig; ob es Menschen packt, bestätigt nur der [menschliche Kurztest](menschlicher-test.md) an Meilensteinen.

## Abbruch und Übergabe an Menschen
- **Ziel erreicht (Akt-Gate):** zwei Runden in Folge alle Personas E1, E2, E5 ≥ 2 und mindestens zwei Personas E1 = 3, E6 ohne P0. Dann menschlicher Kurztest, danach nächste Etappe.
- **Plateau:** zwei Runden ohne Verbesserung im Median von E1–E3 → nicht weiter polieren, sondern Konzeptfrage an den Betreiber (meist fehlt dann ein Inhalt, nicht Feinschliff).
- **Budget:** höchstens drei Runden pro Arbeitssitzung (wie execution.md); keine Endlosschleife.
- P0 aus den Regeltests oder dem Reviewer stoppt sofort.

## Reihenfolge der Etappen in der Schleife
E4 ist erst bewertbar, wenn Werkstatt (Etappe B) und veränderte Realität (Etappe C) spielbar sind. Bis dahin schleift die Schleife Akt 1 (E1, E2, E3, E5, E6). Sobald das Akt-Gate für Akt 1 steht, wird die Werkstatt gebaut und in die Schleife aufgenommen.

# Konzept-Essenz M3 · Masterstory Experience (eingefroren 02.12.2026)

Status: **eingefroren, nicht weiterentwickelt.** Vom Betreiber als zu komplex für Website-Besucher bewertet. Nachfolger ist die reduzierte Masterstory M4 (Issue #27, Branch `feature/masterstory-reduced`). Stand bleibt über den Tag `konzept/masterstory-m3-20261202` und diesen Branch vollständig abrufbar.

## Was trägt (für M4 verwertbar)
- **Wiedererkennen statt Optimieren:** Die stärkste Wirkung entsteht, wenn Besucher denken „genau so läuft das bei uns auch“, nicht beim Ausrechnen des besten Wegs.
- **Steuerung „wem schreibe ich?“** war intuitiv und wurde vom Betreiber als gut empfunden.
- **Persönliche Wegekarte** aus dem tatsächlich gespielten Verlauf (nummerierte Nachrichten, Stellen mit Reibung in Oxidrot) macht Komplexität sichtbar.
- **Kleine Wendungen in kurzen Nachrichten** (Thomas „gerade in der Halle“, Michaels Montagestart, „wie beim letzten Mal“) tragen Story und Humor.
- **Menschen behalten Entscheidungen:** Sonderfall „neue Farbe“ zeigt die Grenze von Werkzeugen ohne Erklärtext.
- **Keine toten Klicks:** Schritte ohne echte Alternative laufen automatisch.

## Was zu viel war
- Zu viele Ebenen nacheinander: Spiel, Karte, Bilanz, Qualitätsliste, Brücke, Werkstatt mit vier Anschlussstellen, Erprobung, Vorher/Nachher, Sonderfall.
- Kosten-/Pareto-Mechanik und Qualitätszählung lenken vom Wiedererkennen ab.
- Werkstatt mit Werkzeugregeln (Voraussetzungen, Limit) verlangt Systemdenken, das ein Besucher nebenbei nicht leisten will.

## Artefakte
- Studie: `_docs/entwurf-startseite/masterstory-experience.html` (Baseline `m3-1-2.html` unverändert).
- Tests: `_checks/masterstory/candidate.spec.mjs`, Review-Verlauf: `review-log.md` (Runden 0–5).
- Spec: `game-design.md`, Harness: `execution.md`, `persona-schleife.md`.

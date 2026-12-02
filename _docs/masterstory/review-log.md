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

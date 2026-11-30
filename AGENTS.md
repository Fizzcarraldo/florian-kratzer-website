# Agenten-Arbeitsvertrag

Arbeite eigenständig innerhalb der freigegebenen Projektziele. Lies zuerst PLANS.md, _docs/adr-001-website-architektur.md und _docs/entwurf-startseite/lesbarkeit.md. Die B4.6-Vorschau unter _docs/entwurf-startseite/b4.html samt design-tokens.css und design-system.css ist die akzeptierte visuelle Basis. Keine neue Gesamt-Art-Direction ohne Freigabe.

## Befugnisse
Reversible Detailentscheidungen, Entwicklung, Tests, Fehlerkorrektur, Dokumentation, Feature-Branches und Draft-PRs eigenständig durchführen. Auf dem aktuellen Entwicklungsstand aufbauen. Nicht nach jeder Kleinigkeit nachfragen. Keine direkten Änderungen an main, kein Merge oder Produktionsdeployment ohne explizite Freigabe. Keine Änderungen an Preisen, Leistungsversprechen, Markenstrategie, Rechtstexten oder Kundenfreigaben ohne Zustimmung. Keine Secrets, privaten Kalkulationen oder nicht freigegebenen Kundeninformationen in dieses öffentliche Repository übernehmen. Externe Dienste, kostenpflichtige Aktionen und neue Zugangsdaten nur nach Freigabe.

## Gestaltung
Eine Marke, drei Ausdrucksformen: editorial-humanistisches Verstehen auf warmem strukturiertem Papier; konstruktives Konzipieren mit technischer Zeichnung, Raster und Papierstruktur; funktionales Umsetzen mit subtiler matter Materialität und echter nutzbarer Software. Gemeinsame warme Farbwelt, Abstands- und Typografietokens. Bestehende lokal gehostete Source Serif 4, Source Sans 3 und IBM Plex Mono als Ausgangspunkt; endgültige Schriftwahl noch offen. Keine generischen Kartenraster, künstlichen Handschriften, kursiven Serif-Einzelwörter als Standard oder erfundenen Porträts. Boxen gezielt komponieren, keine aufgeklebten Kontrastblöcke hinter Fließtext. Materialität sichtbar halten.

Illustrationen separat erstellen, nicht ganze Seiten als Bilder generieren. Motivtransformation von realer bzw. klar fiktiver Beobachtung über nachvollziehbares Modell zur tatsächlichen Anwendung. Räumliche Zeichnungen mit konsistenten isometrischen 30-Grad-Achsen, Liniengewichten, Licht, Schatten, Schraffuren und Farbsemantik. Flache Diagramme dürfen bewusst flach sein. Jedes Asset mit Herkunft, Lizenz, Version, Alttext und Freigabestatus registrieren. Die akzeptierte Masterillustration liegt noch nicht als versionierte Datei vor; nicht behaupten, sie zu besitzen. Entwürfe klar kennzeichnen, keine erfundenen Belege. Echte Porträts und Projektbilder nur im zulässigen Rahmen verwenden.

### Illustrative Transformation anhand der Masterreferenz

Die akzeptierte stilistische Masterreferenz Dokumentenautomatisierung (e97a6b4a-407e-4263-bb1c-5f5d64746bb8) liefert die gemeinsame visuelle Grammatik: gegenständliche Dokumente, transparenter Verarbeitungskörper, strukturierte Ergebnisflächen, oxidrotes Verbindungsband. Nicht einfach das Bild in drei Ausschnitte zerlegen oder drei unabhängige Stile erzeugen. Das Motiv und seine Darstellungsform entwickeln sich gemeinsam.

| Ebene | Verstehen | Konzipieren | Umsetzen |
|---|---|---|---|
| Darstellung | Künstlerisch-gegenständliche technische Druckgrafik; reale Arbeitswelt, feine sichtbare Schraffuren, materielle Tiefe | Konstruktive technische Illustration; dieselben Gegenstände abstrahiert zu Ebenen, transparenten Körpern und fachlichen Beziehungen | Funktionale digitale Darstellung; echte zweidimensionale Benutzeroberfläche, strukturierte Daten und tatsächlich nutzbare Interaktion |
| Linien und Raum | Charaktervolle Konturen, feinere Schraffur, organischere Komposition bei konsistenter Isometrie | Präzise Konturen, Konstruktionslinien, reduzierte Schraffur, feste 30°-Achsen | Scharfe UI-Kanten, keine künstliche Schraffur, keine erzwungene Isometrie |
| Material | Warme Papierfarbtöne und fühlbare Materialität | Technisches Papier, Konstruktionsraster und kontrollierte Transparenz | Fein matte Umgebung, opake Bedienflächen |
| Akzent | Räumlich dargestelltes oxidrotes Band | Technische Verbindungslinie, sofern fachlich sinnvoll | Gezielte funktionale Markierung relevanter Informationen, mit Text/Symbol zusätzlich zur Farbe |

Das rote Band ist ein bevorzugtes wiederkehrendes Motiv, kein Pflichtornament. Seine Bedeutung muss nachvollziehbar sein; nicht beliebig zwischen Datenfluss und Fehlerstatus wechseln, ohne den Bedeutungswechsel kenntlich zu machen. Gleiche Objektmerkmale, fachliche Beziehungen, Daten und Grundpalette bleiben über die Phasen konsistent. Die Referenz ist stilistischer Anker, keine pauschale geometrische Freigabe. Künstlerische Druckgrafik darf nicht durch generische flache Kästen ersetzt werden. Die dritte Phase darf bewusst flach sein, weil hier die Anwendung selbst zählt. Keine künstliche Handschrift, keine erfundenen Projektbelege. Bei der Auftragsprüfung dieselben Bestell- und Bestätigungsfelder durchgängig verwenden. Einzelne Assets separat erstellen, im Kontext nebeneinander prüfen, Desktop/Mobil und menschliche Freigabe dokumentieren.

Das Auftragsbeispiel konkretisiert diese Regeln in der [Ergänzung zur Illustrationsreferenz](_docs/entwurf-startseite/illustrationsprinzip.md).

Künstlerische Illustrationsassets entstehen im separaten Creative-Studio-Arbeitsstrang. Die Website-Entwicklung verwendet bis zur Freigabe austauschbare Platzhalter und setzt funktionale Diagramme, Anwendungen, responsive Integration, Optimierung und technische Abnahme eigenständig fort. [Briefing und Einbau](_docs/entwurf-startseite/assets/CREATIVE-STUDIO.md)

## Quality Gates
- Bestehende URL-, Formular-, QR-, vCard- und Analytics-Verträge aus ADR 001 erhalten.
- Token-Kontrasttest: node _docs/entwurf-startseite/check-contrast.mjs.
- Bestehenden _checks-Harness lesen und tatsächlich ausführen; für neue Routen und generierten Jekyll-Build erweitern.
- Browser-Screenshots und visuelle Prüfung Desktop/Mobil, tatsächliche Texturen, Typografie, Überläufe, Tastatur, Fokus, 200 % Zoom, Reflow bei 320 CSS-px, axe-core. Funktionale Demo mit gültigen, abweichenden und ungültigen Werten testen.
- WCAG 2.2 AA als Mindestziel, 7:1 für normalen Fließtext als internes Ziel. Keine Konformität behaupten, wenn nicht belegt.
- Keine realen Formularübermittlungen oder externen Tracking-Events bei Tests. Bestehende Mocks nutzen.
- Lokale Assets bevorzugen; externe Texturproben sind vorläufig, Rechte und tatsächliche Herkunft prüfen, keine fehlende Datei als vorhandene ausgeben.
- Ergebnisse PASS/FAIL/OFFEN mit tatsächlich ausgeführten Befehlen und Befunden dokumentieren. Kritische Befunde korrigieren, nicht verschweigen. Fehlende Fähigkeiten oder Zugänge als Blocker melden, nicht simulieren.

## Zusammenarbeit über GitHub
PLANS.md ist der Arbeitsstand. Issue-Kommentare und PR-Beschreibungen sind Übergaben zwischen strategischem Chat und Codex. Vor Beginn aktuellen Branch/Issues prüfen; konkurrierende Arbeit nicht überschreiben. Nach Abschluss Commit/Branch, betroffene Issues, Preview-Link (nur verifiziert), Screenshots, Tests, offene Punkte und nächste sinnvolle Aufgabe dokumentieren. Keine vertraulichen Inhalte in öffentliche Kommentare. Menschliche Endfreigabe bleibt erforderlich.

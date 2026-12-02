# Website — Umsetzungsplan und Übergabe

Stand 30.11.2026. Visuelle Basis B4.6 auf feature/issue-2-design-system, nicht produktiv. Aktueller Basiscommit vor dieser Übergabe: 8d6ee8f174febe4c0c3e03c3f1afae8c0cfad8fd.

## Jetzt
1. Arbeitsstand und bestehende Tests inventarisieren. B4.6 im echten Browser öffnen; Desktop/Mobil, Texturen, Schrift, Kontrast, Navigation und Auftragsvergleich prüfen. Externe Papierdatei kann fehlen; Status prüfen und lokale Ersatzstruktur nicht als Scan bezeichnen.
2. Issue #2 abschließen **zur Review**, nicht eigenmächtig schließen: Design-Tokens und Komponenten konsolidieren, Abstände und Linien prüfen, Materialstruktur beibehalten, lokale Texturassets mit nachgewiesenen Rechten vorbereiten. Bestehende Gestaltung nicht neu erfinden.
3. Illustrationsregister und erste fachlich konsistente Dokumenten-Motivserie vorbereiten. Wenn Bildgenerierung oder Masterdatei nicht verfügbar: geeignete präzise SVG-Entwürfe bzw. Asset-Briefing erstellen und klar markieren. Keine endgültige Illustration ohne menschliche Freigabe.
4. Startseite vervollständigen (#4) und Referenz-Leistungsseite Dokumentenautomatisierung (#5) entwickeln; dabei ADR 001 und Architektur-/Navigationsabhängigkeiten (#1 abgeschlossen, #3 offen) berücksichtigen. Keine unvollständigen Ziele verlinken. Vor einer größeren Migration Vorschau-Buildpfad prüfen.
5. Tests ergänzen, Fehler beheben, reviewfähigen Draft-PR mit Screenshots und Befunden vorlegen. Inkrementelle sinnvolle Commits; keine Produktion.

## Ergänzung zum Illustrationsauftrag (Punkt 3)
Masterreferenz als zusammenhängende visuelle Transformation weiterentwickeln: gegenständliche Druckgrafik mit feiner Schraffur → transparente isometrische Konstruktion mit reduzierter Schraffur → echte funktionierende UI. Dieselben Dokumente, Felder, Farben und fachlichen Beziehungen wiedererkennbar halten. Oxidrotes Band optional als räumliches Band, technische Linie und funktionale Markierung weiterführen; Semantik prüfen. Nicht drei Ausschnitte derselben Grafik und nicht drei unabhängige Stile. Vollständige Kriterien in AGENTS.md. Bestehende B4.6-Komposition erhalten; einzelne Assets separat zur menschlichen Freigabe vorlegen. Masteroriginal noch im Repository verifizieren bzw. vom Betreiber übernehmen.

## Danach
Übrige Leistungsseiten, Preise, Arbeitsweise/FAQ, Über mich, Kontakt, SEO, Tracking, Recht, freigegebene Fallstudien, ROI-Rechner, Reifegrad-Selbstcheck und CI entsprechend GitHub-Issues und ihren Abhängigkeiten. Spätere Zahlungs-/Portal-/Video-Themen nicht vorziehen.

## Bekannte offene Punkte
- Visuelles und responsives Browserreview bisher nicht belegt.
- 42 Kontrastpaare rechnerisch bestanden; gerenderte Hintergründe und vollständige Accessibility offen.
- Fotografische Texturen extern und noch nicht verifiziert/lokal integriert.
- Masterillustration nicht als Datei versioniert; konkrete Illustrationen einzeln abnehmen.
- Endgültige Schriftauswahl offen.
- GitHub Pages Produktionskonfiguration nicht direkt verifiziert; Cloudflare-Preview bisher eigener statischer Kopierbuild. Kein Produktionswechsel ohne Zustimmung.
- Anonymisierter Projektbeleg ohne unbestätigte Kennzahlen; Veröffentlichung und Bilder gesondert prüfen.

## Preview
Branch-Alias: https://feature-issue-2-design-syste.florian-kratzer-website.pages.dev/_docs/entwurf-startseite/b4.html
Cloudflare-Build kopiert aktuell _docs/entwurf-startseite/ nach dist. Bei Änderungen des Buildpfades Anpassung als explizite Aufgabe dokumentieren. Build-Status über GitHub Checks prüfen; URL allein ist kein Nachweis einer erfolgreichen Bereitstellung.

## Übergabeprotokoll
Je Arbeitsauftrag: Datum, Issue, Branch/Commit, umgesetzte Änderungen, tatsächlich durchgeführte Prüfungen, Preview, Screenshots, offene Entscheidungen/Blocker, nächster Schritt. In PR oder Issue dokumentieren.

## Narrative/Motion-Ergänzung zum aktuellen Auftrag (30.11.2026)
AGENTS.md enthält die verbindliche narrative Arbeitsrichtung. Im Rahmen von #2/#4/#5 zunächst eine integrierte Mastergeschichte Dokumentenautomatisierung erstellen: Storyboard mit fachlicher Quelle und konsistenten Beispieldaten, Fadenverlauf bis zur menschlichen Prüfentscheidung und klarer Rückkopplung, freigestellte Illustrationen mit kontrollierbaren Anschlusspunkten, echte Auftragsvergleichs-UI, gezielte semantische Bewegung und vollständiger statischer/reduced-motion-Fallback. Auf vorhandenem Stand aufbauen, konkurrierende Arbeit nicht überschreiben. Fehlende Kunstassets kennzeichnen; keine ungeprüften Ersatzgrafiken als final ausgeben. Desktop/Mobil, Tastatur, reduzierte Bewegung, gültige/abweichende/ungültige Werte, Layoutstabilität und ästhetische Gesamtwirkung prüfen. Storyboard, Assetregister, Befunde und Screenshots zur menschlichen Freigabe im Draft-PR vorlegen. Erst danach Narrative Patterns und Motion-Tokens auf weitere Seiten übertragen; keine individuellen Animationen als Launch-Voraussetzung. Keine Änderung an main oder Geschäftsbedingungen.

## Aktueller Ausführungsauftrag: erste Seite auf Studio-Niveau (30.11.2026)

Dieser Abschnitt konkretisiert und priorisiert die früheren Aufgaben; bestehende Tests, ADR, offene Issues, Freigaben und aktuelle Arbeit bleiben gültig. B4.6 ist die akzeptierte Ausgangsbasis, Mock 05–08 und Moodboards sind explorative Referenzen, kein freigegebenes Enddesign. Ziel: vollständige hochwertige Startseiten-Preview einschließlich Mastergeschichte Dokumentenautomatisierung, danach Leistungsdetailseite. Kein main-Merge, kein Produktionswechsel. Vor Beginn aktuellen Branch, offene PRs, laufende Arbeiten und verfügbare Dateien inventarisieren; bei paralleler Arbeit eigenen Branch vom aktuellen passenden Stand nutzen, keine fremden Änderungen überschreiben.

| Etappe | Ergebnis | Gate |
|---|---|---|
| 0 Inventur | ADR, AGENTS, bisherige Vorschau, Komponenten, Assets, Tests, Issues, öffentliche Inhalte und offene Entscheidungen erfassen; reale Desktop/Mobil-Screenshots der Basis | Baseline und Blocker dokumentiert |
| 1 Regeln / Art Direction | Vier Systeme aus AGENTS in eine knappe visuelle Spezifikation überführen: Material- und Farbrollen, Typo, Raster, Formen, Komponenten, Bildregeln, Narrative/Motion, Zustände; vorläufige Tokens von Freigaben trennen | Konsistenz mit bestehender Markenbasis; keine neue Markenstrategie |
| 2 Story | Startseitenbogen und Mastersequenz mit Szenen, Kundennutzen, Beleg/Beispieldaten, Symbolik, Fadenanfang/-ende, Resultat, Feedback, CTA; Asset-Briefing pro Szene inkl. Blickrichtung, Geometrie, Alpha, Anschlusspunkten, mobilem Zuschnitt | Inhalt fachlich korrekt, keine fiktiven Referenzen, Story ohne Motion verständlich |
| 3 Konzeption | Mindestens zwei integrierte, tatsächlich renderbare Kompositionsvarianten derselben Geschichte und Kerninhalte (Desktop + Mobil), inkl. Materialhierarchie, Fotoposition, Beispiel-Card, Modell und funktionalem Panel | Varianten kritisch anhand Gesamtwirkung vergleichen, einen kuratierten Favoriten begründen und menschlich freigeben lassen |
| 4 Umsetzung | Favoriten als vollständige Startseiten-Preview ausarbeiten: reale Inhalte, Leistungen, echter freigegebener Proof soweit vorhanden, Paketpreise, Kontakt, responsive Nav, Master-Demo mit Resultat, kontrollierte Faden- und Motion-Logik; wiederverwendbare Komponenten aus der Komposition ableiten | Funktionsfähige Preview, fehlende Kunst/Fotos explizit markieren; kein Anspruch auf finale Asset-Freigabe |
| 5 Iteration | Mindestens zwei gezielte Review-/Korrekturschleifen: zuerst Makrokomposition, Rhythmus, Harmonie und Erzählbogen; dann Mikrotypografie, Kanten, Material, Interaktionszustände und Details. Vorher/Nachher-Screenshots, Befund → Änderung → Nachprüfung | Ästhetische Gesamtwirkung zusätzlich zu technischen Prüfungen, kritische Befunde korrigieren |
| 6 Abnahme | Desktop/Mobil, 320 CSS-px, 200 % Zoom, Tastatur/Fokus, Kontrast, reduced-motion, axe soweit verfügbar, Performance/Layoutstabilität, Asset-Dekodierung, interne Links, bestehende URL-/Formular-/QR-/vCard-/Tracking-Verträge, Demo gültig/abweichend/ungültig; keine Live-Übermittlungen im Test | PASS/FAIL/OFFEN mit realen Befehlen, Screenshots und Blockern; Draft-PR und menschliches Review |
| 7 Transfer | Nach menschlicher Freigabe die Dokumenten-Leistungsseite ableiten, Narrative Patterns und Komponenten/Motion-Tokens konsolidieren; andere Seiten nach Issues und Kundennutzen priorisieren | Kein Rollout ungeprüfter Designvarianten; keine Animation als Launch-Blocker |

Arbeitsartefakte vorzugsweise unter _docs/entwurf-startseite/review/ bzw. vorhandener Review-Struktur: baseline.md, art-direction.md, storyboard.md, asset-register.md, Varianten-URLs/Screenshots, review.md und Abnahmebericht. Keine Duplikate bestehender Dateien erzwingen. Asset-Briefings enthalten Zweck, Bedeutung, Referenz, Komposition, Perspektive, Palette, Freistellung, Anschlusspunkte, Format, Alttext, Rechte, Freigabe. Künstlerische Assets aus separater kreativer Produktion integrieren, sobald tatsächlich bereitgestellt; keine Wartebehauptung oder simulierte Generierung. Öffentliche Dateien nur mit freigegebenen öffentlichen Geschäftsinformationen. Keine personenbezogenen Moodboard-Referenzen ohne ausdrückliche Freigabe.
Codex darf Etappen 0–3 selbständig erarbeiten und iterativ testen; die Wahl der Gesamtkomposition vor breitem Ausbau menschlich bestätigen lassen. Während fehlender Freigaben reversible technische Arbeiten und konkrete Asset-Briefings vorbereiten. Nach Freigabe Etappen 4–6 eigenständig ausführen und kuratierte Ergebnisse vorlegen. Keine endlosen theoretischen Labore; Ziel ist sichtbare Qualität bei funktionierendem Kundeneinstieg.


## Interfaceübergreifende Erweiterbarkeit
_docs/knowledge-discovery-interaction.md konkretisiert die Querschnittsanforderungen: A semantische Inhalte/öffentliche Datenmodelle/Discovery, B öffentliche Quellenbasis, C modulare geprüfte Tools, D optionaler Assistent, E optionale Agentenadapter. Keine neue verbindliche Launch-Welle. Bei Architektur und Tests öffentliche/private Trennung, konsistente Preise und Tool-Ergebnisse sowie direkte SEO-Einstiege berücksichtigen. A+ Gesamtstudie auf Basis des Storyboards, kein erzwungenes Hero-Kunstmotiv. Bestehende Arbeiten nicht überschreiben, keine produktiven KI-Dienste ohne Freigabe.

## Aktiver delegierter Auftrag #25 – Masterstory Experience (02.12.2026)
Separater Branch feature/masterstory-experience auf M3.1.2 (8a3a131). Einstieg _docs/masterstory/README.md, verbindliches game-design.md und execution.md, Befunde review-log.md. Claude Code darf innerhalb des Auftrags autonom iterieren und nach bestandenen Gates von A (Spielbarkeit) zu B (Werkstatt), C (funktionale Erfindung/Erprobung) und D (Feinschliff) übergehen. Keine parallele Bearbeitung des bisherigen Design-Branches und keine Produktionsfreigabe. Unveränderte Baseline, Kandidat masterstory-experience.html, Draft-PR gegen feature/issue-2-design-system. Browser-/Mobilprüfung und menschliche Tests noch offen. Historische Spielaufträge in diesem Dokument sind für #25 supersediert.

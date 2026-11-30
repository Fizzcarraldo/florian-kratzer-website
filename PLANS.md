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

Die künstlerischen Assets entstehen im separaten Creative-Studio-Arbeitsstrang. Die SVGs dienen bis zur Freigabe als Platzhalter. Die Website-Entwicklung, funktionale Diagramme und die Auftragsprüfung laufen weiter. [Motivliste und technischer Einbau](_docs/entwurf-startseite/assets/CREATIVE-STUDIO.md)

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

## Reviewstand B4.6 · 30.11.2026

In [Draft-PR #23](https://github.com/Fizzcarraldo/florian-kratzer-website/pull/23) liegt die B4.6-Überarbeitung mit lokaler Papierfotografie, korrigiertem Layout bei 320 CSS-px, zugänglicherer Vergleichsdemo und der Referenz-Leistungsseite Dokumentenautomatisierung. Die lokale Jekyll-Basis erzeugt die bisherigen öffentlichen Dateien. [Prüfprotokoll, Screenshots und offene Punkte](_docs/entwurf-startseite/review/README.md). Nächster Schritt ist die Freigabe der Layoutproben und der Materialwirkung in #2. Anschließend folgen die gemeinsamen produktiven Templates, Navigation und Preisdaten für #3, #4 und #6.

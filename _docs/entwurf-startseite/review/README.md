# B4.6 · Prüfprotokoll vom 30.11.2026

Ausgangspunkt [`26f5b9f`](https://github.com/Fizzcarraldo/florian-kratzer-website/commit/26f5b9ff01aac156edf8da753fde6c37328ba4b4) auf `feature/issue-2-design-system`. Review-Branch `feature/b46-review`. Schwerpunkt [#2](https://github.com/Fizzcarraldo/florian-kratzer-website/issues/2), mit Layoutproben und Navigation für #3, #4 und #5.

## Nachtrag zur Illustration

Der B4.6-Startseitenentwurf zeigt das Motiv Beobachtung. Die Referenz-Leistungsseite führt dieselben Auftragsdokumente und Mengen durch Beobachtung, Regelmodell und Prüfung. Die zwei räumlichen Zeichnungen sind unabhängig austauschbar. Die dritte Phase nutzt die tatsächlich bedienbare Vergleichsoberfläche. [Ergänzung zur Illustrationsreferenz](../illustrationsprinzip.md) Die Masterdatei und die visuelle Einzelfreigabe sind offen. [Assetregister](../assets/REGISTER.md)

Die Einstiegsüberschriften und Abstände sind kompakter. Die ausgewogene Papierstufe ist der Standard, und die Materialumschaltung steht am Ende der Vorschau. Lokale Sichtprüfung auf Desktop und Mobil, 21 bestandene B4.6-Playwright-Tests auf sieben Chromium- und WebKit-Profilen, erneuter Reflow- und Zoomtest sowie 42 von 42 Token-Kontrastprüfungen. Die niedrigste gerenderte Kontraststichprobe im aktualisierten Layout lag bei 7,48:1.

Proportionsstudie 0.4 mit schmaleren Blättern im A-Reihen-Verhältnis, sichtbar versetzten Mengenfeldern und feinen Faltkanten und Schlagschatten. Das Ebenenmodell hat zwei Feldebenen und einen flachen Sockel. Die SVG-Koordinaten liegen innerhalb des Ausschnitts. Die PNGs zeigen die aktuelle Fassung.

- Startseite als PNG: [Desktop](illustration-start-1440.png) · [Mobil](illustration-start-390.png)
- Illustrationsfolge als PNG: [Desktop](illustration-folge-1440.png) · [Mobil](illustration-folge-390.png)

## Bestandsaufnahme vor dem Illustrationsnachtrag

- B4.6 zeigt auf der Startseite die Abschnitte Verstehen, Konzipieren und Umsetzen. Die Demo vergleicht Artikel, Menge und Termin. Sie verwendet fiktive Werte und bleibt im Browser.
- Die Baseline nutzte je nach Netzverfügbarkeit die fortlaufend nachgeladene Papierfotografie oder prozedurale Flächen. Die Originalquelle und die Wikimedia-Ableitung sind im [Assetregister](../assets/REGISTER.md) dokumentiert. Die lokale JPEG-Ableitung zeigt echtes fotografisches Papiermaterial. Die lokale prozedurale Vergleichsfläche bleibt auswählbar.
- Der Ausgangsstand reichte bei einem 320 px breiten Viewport bis 354 px. Ursache war die Mindestbreite einer langen Leistungsüberschrift. Bei schmalen Viewports waren auch die vier Tabellenspalten eng. Beides ist korrigiert.
- Nach Einbindung der lokalen Fotografie ergab die Pixelstichprobe im kräftigen Modus an einzelnen dunklen Stellen bis zu 2,74:1 im Hero-Fließtext. Eine durchgehende Aufhellung der Flächen und die primäre Textrolle im Konstruktionsabschnitt haben die Stichproben verbessert. Das Konstruktionsraster und die drei Materialstufen bleiben sichtbar.
- GitHub Pages meldete per API `legacy` und `main:/` als Produktionsquelle. Die bestehende Cloudflare-Branchvorschau antwortete mit HTTP 200 für B4.6 sowie für die zugehörigen lokalen Schriften und Bilder. Versionsstand des bestehenden Vorschau-Builds laut GitHub-Check: `26f5b9f`. Die beiden neuen Layoutproben bleiben unter `_docs`; die Jekyll-Konfiguration schließt diesen Bereich aus.

## Durchgeführte Quality Gates

| Status | Befehl oder Durchführung | Befund |
| --- | --- | --- |
| PASS | `npm --prefix _checks ci` und `npm --prefix _checks run setup` | Chromium und WebKit 26.6 installiert. Fehlende WebKit-Laufzeitbibliotheken aus Debian-Paketen im Benutzer-Arbeitsverzeichnis bereitgestellt. WebKit anschließend tatsächlich gestartet. |
| PASS | `npm --prefix _checks run check -- --workers=6` | 154 bestehende Tests in sieben Profilen. Der erste Lauf vor Bereitstellung der Bibliotheken hatte 66 bestandene Chromium-Tests und 88 WebKit-Startfehler. |
| PASS | `bundle install`, `bundle exec jekyll build --destination _site` | Pages-Gem 232 nach der GitHub-Pages-Versionsliste und Jekyll 3.10.0. Alle zuvor versionierten öffentlichen Dateien stimmen bytegenau mit der Build-Ausgabe überein. Vorschau, Tests und Arbeitsdokumente werden ausgeschlossen. |
| PASS | `node _docs/entwurf-startseite/check-contrast.mjs` | 42 von 42 Kontrastpaaren bestanden. |
| PASS | `npm --prefix _checks run check:build -- --workers=3` | 175 bestanden auf sieben Chromium-/WebKit-Geräteprofilen. 154 Regressionstests gegen `_site`, 21 Prüfungen der B4.6-Quellen für Material, Schriften, Navigation, Auftragsvergleich, Tastatur, Reflow und axe-core. |
| PASS | Lokale Linkinventur | 19 interne Links im Startseitenentwurf und 12 interne Links auf der Leistungsseite geprüft. Der Kontaktanker der bestehenden Startseite wird von der Regression abgedeckt. |
| PASS | Lokaler Chromium-Lauf mit visueller Sichtung | Startseite und Leistungsseite auf Desktop und Mobil geprüft. Reflow bei 320 CSS-px, lokale Schriften, lesbare Diagrammstationen, Kontrast und Platz für Eingaben. Der feste Ausgangsvergleich bleibt auch mit deaktiviertem JavaScript lesbar. |
| PASS | Chromium-Zoom über `chrome.tabs.setZoom(..., 2)` | Beide Vorschauseiten bei echtem 200-%-Browserzoom, 1280 px Fensterbreite, 640 CSS-px nutzbarem Viewport. Dokumentbreite gleich Viewportbreite. |
| PASS | Gerenderte Flächen mit Chromium bei 1440 CSS-px | Je ein Fließtextabsatz pro Materialstufe. Textfarbe aus CSS, hellster/dunkelster Pixelbereich direkt aus dem gerenderten Absatz-Hintergrund bei ausgeblendeter Textfarbe. Niedrigste Werte je Modus siehe unten. |

Für WebKit in dieser Cloud-Umgebung wurden die Laufzeitbibliotheken in den lokalen Browserpfad aufgenommen. `PLAYWRIGHT_BROWSERS_PATH` zeigt auf diesen Pfad. Die Hostprüfung prüfte anschließend weiterhin einen globalen GLES-Eintrag, daher wurde für die tatsächlichen Testläufe `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1` gesetzt. Browser und Bibliotheken wurden wirklich geladen. Die Regressionstests beschränken Kontakt und Analytics auf lokale Prüfung bzw. blockierte Hosts. Es wurden keine realen Kontaktanfragen abgeschickt.

| Materialmodus | Papier/Hero | Raster/Konzipieren | Matt/Umsetzen |
| --- | ---: | ---: | ---: |
| Kräftiger | 7,24:1 | 8,02:1 | 8,18:1 |
| Ausgewogen | 7,64:1 | 8,29:1 | 8,90:1 |
| Prozedural | 10,02:1 | 8,45:1 | 9,84:1 |

Die Stichproben und axe-core decken einen Teil der Barrierefreiheitsprüfung ab. Eine vollständige WCAG-Konformitätsprüfung steht aus.

## Verifizierte Vorschau

Cloudflare Pages meldete für den Implementierungscommit `f2ac48d` einen erfolgreichen Vorschau-Build. Beide HTML-Dateien und die geprüften Abhängigkeiten lieferten HTTP 200 und stimmten bytegenau mit den lokalen Dateien überein. [Startseite](https://bab10f37.florian-kratzer-website.pages.dev/_docs/entwurf-startseite/b4.html) · [Dokumentenautomatisierung](https://bab10f37.florian-kratzer-website.pages.dev/_docs/entwurf-startseite/dokumentenautomatisierung.html)

## Screenshots

- B4.6, [Desktop](start-1440.jpg) und [Mobil](start-390.jpg)
- [Konstruktionsraster und Vergleichsmodell](konzipieren-1440.jpg)
- [Auftragsvergleich bei 320 CSS-px](demo-320.jpg)
- Dokumentenautomatisierung, [Desktop](leistung-1440.jpg) und [Mobil bei 320 CSS-px](leistung-320.jpg)
- 200 % Browserzoom, [Startseite](zoom-b4.html.jpg) und [Leistungsseite](zoom-dokumentenautomatisierung.html.jpg)

## Offene Entscheidungen

- #2: Menschliche Freigabe der beiden Layoutproben, der Materialwirkung und der langfristigen Schriftwahl. Die beiden isometrischen Entwürfe sind zur individuellen Sichtung vorhanden. Die frühere Masterillustration steht weiterhin aus.
- #3, #4 und #6: Der B4.6-Entwurf verlinkt nur verfügbare Ziele und hat mobile Navigation sowie die bisherigen Anker. Die Übernahme in gemeinsame produktive Header-, Footer- und Seitentemplates und die zentrale Preisdatenquelle stehen zur Folgearbeit an. Die vorhandenen Preise und die Kontaktstrecke sind weiterhin Basis der Vorschau.
- #5: Dokumentenautomatisierung liegt als anklickbare Referenz-Leistungsseite vor. Die fünf weiteren Leistungsseiten folgen nach Layoutfreigabe. Anonymisierte Projektinformationen und Bildmaterial zur Veröffentlichung gesondert freigeben.

## Übergabe an das Creative Studio und Leistungsübersicht

Die SVGs dienen als funktionale Platzhalter. Das [Creative-Studio-Briefing](../assets/CREATIVE-STUDIO.md) enthält beide Motive, Master- und Exportmaße, Zweck, Selektoren für alle vier Einbaustellen und Vorgaben für die Weboptimierung. Die Bildrahmen behalten bei einem Austausch ihre Maße. Der zugehörige Playwright-Test wechselt die Platzhalter gegen eine Rasterdatei in einem abweichenden Seitenverhältnis.

Die [Leistungsübersicht](../leistungen.html) verbindet den Einstieg mit der Vorschau Dokumentenautomatisierung. Sie beschreibt alle sechs Leistungsfelder. Alle sechs Leistungsdetails sind in der Vorschau verlinkt. Die Übernahme in die öffentliche Jekyll-Routenstruktur steht im Rahmen von #5 weiterhin aus.

[Leistungsübersicht Desktop](leistungen-1440.png) · [Leistungsübersicht bei 320 CSS-px](leistungen-320.png)

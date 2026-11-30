# ADR 001 – Statische Mehrseiten-Website mit Jekyll

Status: vorgeschlagen zur Review in Issue #1, 30.11.2026.
Basis: main, Tree 4c024d50b40fbd74dd131e3944b9ff695e033fa8. Dieses Dokument enthält ausschließlich öffentlich vertretbare technische Anforderungen; keine internen Kalkulationen, unveröffentlichten Kundeninformationen oder privaten Planungsdaten.

## 1. Bestandsaufnahme (Quellcode-Review)

| Bestand | Befund / Konsequenz |
|---|---|
| CNAME | florian-kratzer.com, erhalten |
| .claude/CLAUDE.md | dokumentiert GitHub Pages aus main mit Jekyll legacy, Push auf main = Deployment; kein Staging |
| index.html | statischer Inhalt, eingebettetes CSS, Anker, Umami, Formspree per fetch, kein eigener Server |
| links/index.html | vier vertraglich festgelegte Kontakt-/Navigationsaktionen; Erstgespräch führt zu /#kontakt |
| qr/index.html | eingebetteter QR-Code auf /links; Layout ohne Scrollen erhalten |
| karte-v1/index.html | Umami-Scanroute, noindex, canonical /links/, Weiterleitung mit Fehler-/Timeout-Fallback |
| florian-kratzer.vcf | Download und MIME-Verhalten erhalten |
| impressum.html, datenschutz.html | bestehende Rechtsseiten mit Rücklinks; rechtliche Prüfung in #12 |
| fonts/ | lokal gehostete Source Serif 4, Source Sans 3, IBM Plex Mono |
| bilder/ | Porträt und drei bisherige Projektvisualisierungen; Freigabe und Anonymisierung vor Wiederverwendung prüfen |
| _checks/ | Playwright, Chromium/WebKit, sieben Geräteprofile, lokale Route aus Arbeitsbaum, Live-Modus, Screenshots und visuelles Review |
| .claude/agents/site-verifier.md | unabhängige visuelle Prüfung nach bestehendem Verhaltensvertrag |
| Build | keine eigene Build-Konfiguration, keine Workflow-Dateien, kein Root-Paketmanifest im inventarisierten Tree; Pages-Settings nicht direkt abrufbar |

Festgestellte Lücken: Inline-CSS und HTML-Wiederholungen erschweren Mehrseitenpflege; mobile Navigation blendet Links aus; kein eigenständiger Leistungs-/Preisbereich; Formulareingaben ohne explizite sichtbare Labels, keine Doppelabsendesperre und kein belegter Zustelltest; keine robots.txt/XML-Sitemap im Tree; bisheriger Harness simuliert rohe Dateien, nicht Jekyll-generiertes HTML; Kontrastprüfung meldet nur unter 3:1 und ersetzt keine vollständige Barrierefreiheitsprüfung. Keine Live-Verfügbarkeits-, Performance-, Rechts- oder Zustellprüfung durchgeführt.

## 2. Entscheidung

Jekyll als statischen Generator in der bereits dokumentierten GitHub-Pages-Umgebung nutzen. HTML/Liquid, YAML, CSS und kleine ES-Module; keine SPA, kein Server, kein neues CMS, keine zusätzliche Frontend-Runtime im MVP. Normale Inhalte ohne JavaScript vollständig lesbar; JavaScript nur für Interaktion. Bestehende visuelle Identität erhalten.

| Alternative | Bewertung |
|---|---|
| Manuelles HTML je Seite | heute einfach, bei vielen Seiten hohe Duplikation und Drift |
| Jekyll (gewählt) | nutzt bestehenden Buildpfad, Layouts/Includes/Daten ohne Framework-Runtime; lokaler Build muss eingerichtet werden |
| Astro/Eleventy/Node-Generator | gute Komponentenmodelle, aber zusätzlicher Build-/Deployment-Wechsel; erst bei nachgewiesenem Bedarf prüfen |
| SPA/SSR mit Backend | für statische Informationsseiten und lokale Tools unnötige Betriebs- und Sicherheitslast |

Trade-off: Liquid/YAML und statische Generierung statt typisiertem Komponentenframework. Für aktuelle Seiten und kleine browserseitige Tools ausreichend. Neubewertung bei erheblicher interaktiver Komplexität, unzureichendem Build-Workflow oder verbindlicher Buchung mit Serverlogik (#19). Keine Datenbank oder Zahlungsintegration als Voraussetzung.

## 3. Zielstruktur (in #2 ff. zu implementieren)

```text
_config.yml                  # Pages/Jekyll-Konfiguration; explizite Ausschlüsse
Gemfile / Gemfile.lock       # reproduzierbarer lokaler Pages-kompatibler Build, nicht ausliefern
_layouts/
  default.html               # head, skip link, header, main, footer
  service.html               # Leistungsseite
_includes/
  head.html
  header.html
  footer.html
  breadcrumbs.html
  cta.html
  service-card.html
  price-card.html
  faq.html
_data/
  navigation.yml            # nur publizierte Ziele
  packages.yml              # ausschließlich öffentliche freigegebene Preise/Dauer
  services.yml              # Slugs, Texte, Beispiel-IDs, verwandte Leistungen
  tools.yml                 # freigegebene Tools
assets/
  css/site.css               # Design-Tokens und gemeinsame Komponenten
  js/navigation.js          # progressive enhancement
  js/contact.js             # Formularzustände, später #9
  js/analytics.js           # geprüfte Events, #11
  js/tools/                 # getrennte Rechenlogik und UI, #14/#15
index.html
leistungen/index.html
leistungen/<slug>/index.html
preise/index.html
arbeitsweise/index.html
ueber-mich/index.html
faq/index.html
kontakt/index.html
fallstudien/                 # erst mit Freigabe
tools/                      # erst mit funktionierenden Werkzeugen
impressum.html              # bestehende URL bleibt
datenschutz.html
links/index.html
qr/index.html
karte-v1/index.html
florian-kratzer.vcf
fonts/
bilder/
robots.txt
sitemap.xml
_checks/                    # Test-Harness, nicht deployen
_docs/                      # technische Dokumentation, nicht deployen
.claude/
.github/                    # PR-Checks, spätere Umsetzung #16
_site/                      # generiert, gitignored, nie committen
```

Dateien unter _data, _includes, _layouts sind Build-Quellen, aber **im öffentlichen Git-Repository lesbar**. Ausschluss von der Website ist kein Vertraulichkeitsschutz. Nur zur Veröffentlichung geeignete Inhalte committen. Kein automatischer Import privater Dateien; freigegebene öffentliche Felder bewusst übertragen und fachlich prüfen. Keine Secrets in Liquid, YAML, JavaScript, Tests, Logs oder Build-Artefakten. Bei Bedarf ausschließlich dafür freigegebene serverseitige Integrationen mit minimalen Berechtigungen.

### Komponenten-/Datenvertrag

- Layout erhält title, description, canonical/permalink, H1, Navigationseintrag und optional breadcrumbs. Ein H1 je Seite; semantisches main, Keyboard-Fokus, mobile Bedienung, lokale Fonts.
- Leistung: slug, Überschrift, Problem, Zielgruppe, Beispiele (ausdrücklich illustrativ oder belegt), Grenzen, FAQ, freigegebene Referenz-/Tool-Links, CTA. Keine ungeprüften Belege.
- Paket: stabile ID, öffentlicher Name, Netto-Preis, Arbeitsdauer, Beschreibung; zentrale Datenquelle für Start-, Preis- und Leistungsseiten; keine internen Kalkulationswerte. Unverbindlicher CTA.
- Tool: ID, Route, Version, Status, Annahmen/Grenzen, passende Leistung. Rechenlogik rein und separat testbar, Eingaben lokal; keine sensiblen Daten im Tracking.
- Redaktion: persönliche Ich-Stimme, Sie-Ansprache, konkrete Arbeitsabläufe, keine Floskeln oder erfundenen Versprechen; menschliches Review vor Veröffentlichung. Nur live verfügbare und freigegebene Inhalte rendern/verlinken. Nicht fertige Seiten nicht ausliefern.

## 4. URL- und Kompatibilitätsvertrag

| Bestehend | Ziel nach Migration |
|---|---|
| /, /index.html | Startseite bleibt erreichbar, Canonical / |
| /#problem | sichtbarer Problemabschnitt |
| /#ansatz, /#ablauf | sichtbarer Arbeitsweise-Abschnitt |
| /#nutzen, /#praxis | sichtbarer Nutzen-/Beispielabschnitt; keine ungeprüfte Referenz |
| /#warum | persönliche Vorstellung |
| /#kontakt | weiterhin bedienbares Kontaktformular; gemeinsame Komponente mit /kontakt/ |
| /links und /links/ | bisherige vier Aktionen und Ziele, insbesondere /#kontakt |
| /qr und /qr/ | QR-Ziel /links, komplett sichtbar |
| /karte-v1 und /karte-v1/ | Scanroute, noindex, Analytics soweit möglich, zuverlässige Weiterleitung auf /links/ auch bei geblocktem Tracker |
| /florian-kratzer.vcf | unverändert erreichbar und gültig |
| /impressum.html, /datenschutz.html | bestehende kanonische URLs beibehalten; keine neuen duplizierten Rechtstexte |
| /fonts/*, /bilder/* | referenzierte Assets erhalten oder Links bewusst migrieren |

Neue Inhalte: /leistungen/, sechs Detailrouten (prozessdigitalisierung, excel-automatisierung, dokumentenautomatisierung, ki-loesungen, individualsoftware, schnittstellen), /preise/, /arbeitsweise/, /ueber-mich/, /faq/, /kontakt/. Später freigegebene Fallstudien und Tools. Root-relative Links bei gemeinsam genutzten Komponenten. Die geplanten hübschen Rechtsseiten-URLs bewusst zugunsten bestehender .html-URLs verschieben; falls später nötig, Weiterleitungsfähigkeit von Pages prüfen, keine 301-Fähigkeit unterstellen. URL-Fragmente bleiben clientseitig und benötigen echte Anker, keine HTTP-Weiterleitung. Keine pauschalen Weiterleitungen zur Startseite. Alte QR-Codes nicht neu drucken müssen.

## 5. Migration in kleinen PRs

| Schritt | Issue | Änderung / Abnahme |
|---|---|---|
| 0 | #1 | Entscheidung/Inventar/Plan zur Review, keine produktiven Dateien ändern |
| 1 | #2 | Lokalen Jekyll-Build pinnen (GitHub-Pages-kompatible Version nach Settings-/Buildprüfung), _config mit Ausschlüssen, _site ignorieren; bestehende Seiten zunächst unverändert generieren. Gemeinsam genutztes CSS/Layout extrahieren, ohne visuelle Änderung. Harness auf generierten Output umstellen. |
| 2 | #3 | Navigation und Footer als gemeinsame Komponenten, mobile Links bedienbar, kein JS-Zwang; alte Anker und QR-/Link-Vertrag bewahren |
| 3 | #4–#8 | Startseite, Leistungen, Preise, Arbeitsweise/FAQ, Über mich; zentrale Datenquelle, redaktionelles Review; zunächst vollständige verkaufsfähige Kernseiten, danach vertiefte Leistungen |
| 4 | #9/#10/#11/#12 | Kontakt und Kalender nach Konfiguration, Fehler-/Ladezustände, Form-Mocks, kontrollierter Zustelltest; Metadaten/Sitemap, datensparsame Messung und Rechtsfreigabe. Diese Arbeiten parallel zu Kernseiten, vor Livegang abschließen. |
| 5 | #13 | Fallstudien nach Freigabe; keine leeren Seiten |
| 6 | #14/#15 | ROI und Digitalisierungscheck, clientseitig, getrennte Tests für Logik/UI; erst verlinken wenn fertig |
| laufend | #16 | PR-Checks, visuelle Prüfung, Release-/Rollback-Nachweise |

Jeder Schritt möglichst unabhängig reviewbar, keine direkte Änderung an main. Alte Layouts nicht blind überschreiben; Baseline-Screenshots und Testresultate im Review vergleichen. Kein paralleler Komplett-Relaunch aller Seiten nötig.

## 6. Build, Vorschau, Tests und Deployment

**Voraussetzung für #2:** In GitHub Settings → Pages tatsächliche Quelle (Branch/Ordner, Buildtyp, Domain, HTTPS) verifizieren; Repo-Dokumentation ist bisher einziger Beleg für main/legacy. Falls abweichend: zuerst korrigierte Architekturentscheidung, keine Settings automatisch ändern. Lokale Ruby/Bundler- und GitHub-Pages-Gem-Version passend zur Umgebung festlegen, locken. Keine unbelegten Versionsnummern.

Zielbefehle nach Einrichtung (#2/#16), heute noch nicht konfiguriert:
```sh
bundle install
bundle exec jekyll build --destination _site
bundle exec jekyll serve --host 127.0.0.1
npm --prefix _checks ci
npm --prefix _checks run setup
npm --prefix _checks run check
```

Harness: lokalen Root auf _site umstellen (expliziter Parameter oder feste Ausgabe; Fehler wenn Build fehlt, kein stilles Fallback auf Rohquellen). Pfadgrenzen mit path.relative prüfen, Directory-Index und MIME-Typen für XML/JS/CSS/Fonts/vCard unterstützen. Alte Tests behalten und mit neuen Routen erweitern. Bestehende Live-Prüfung bleibt unabhängig vom lokalen Build. Verifier-Regeln und Vertrag in .claude/CLAUDE.md zeitgleich mit tatsächlicher Änderung aktualisieren; keine Dokumentation, die bereits ausgeführte Migration vortäuscht.

Baseline vor #2: bisherige Befehle npm --prefix _checks ci, npm --prefix _checks run setup, npm --prefix _checks run check; Ergebnisse und visuelle Screenshots festhalten. In #16 PR-Workflow mit sauberem Build, gesperrten Abhängigkeiten, sieben Geräteprofilen (Chromium/WebKit), Screenshots als kurzlebige CI-Artefakte, keine Secrets/Deployments aus PRs. Lokale Vorschau reicht zunächst; keine öffentlich indexierbare Staging-Site nötig. Falls Preview benötigt, getrennt von Produktionsdomain und Analytics, Zugriff absichern; noindex allein ist kein Schutz.

Test-Gates: Routen/Anker, QR-Dekodierung, vCard/MIME, keine horizontalen Überläufe, sichtbare Navigation, Fokus, Kontraste (Text 4,5:1 normal / 3:1 groß als Ziel), keine externen Fonts, JS-Fehler, interne Links/Metadaten, Preis-Konsistenz, keine unfertigen Links. Bestehenden Testmodus ohne echte Kontaktanfragen/Analytics erhalten; Formspree/Umami gezielt mocken. Zustellung nur separater bewusst freigegebener Test. Live-Prüfung zusätzlich nach Release; Live-Tests ersetzen nicht Vorabprüfung.

**Release:** PR prüfen, Checks und visuellen Verifier bestehen, Inhalte und Rechtsseiten freigeben, main-Merge bewusst auslösen. Vor Merge letzten funktionierenden Commit notieren. Pages-Buildstatus und HTTPS/Domain prüfen; Live-Regressionstests durchführen. Bei Fehler Rollback per Revert des Release-Commits/PR (kein force-push), erneuter Pages-Build und Live-Check. Bei geändertem Hosting/Settings deren vorherigen Stand separat dokumentieren. Branch-Schutz/required checks in #16 prüfen; bis dahin manueller Merge-Gate. Keine Änderung an DNS/CNAME, keine neue Live-Integration in #1.

## 7. Abnahme und offene Punkte

- Inventar der bestehenden Routen, Assets, Build-Dokumentation und Tests: erledigt durch Quellcode-Review.
- Architektur, Zielstruktur und Alternativen: dokumentiert.
- Kompatibilitätsvertrag, schrittweise Migration, Vorschau, Rollback: dokumentiert.
- Pages-Einstellungen nicht direkt abrufbar; vor Implementierung verifizieren.
- Keine Browser-/Build-Tests in diesem reinen Dokumentations-PR ausgeführt; Baseline und Runtime-Verifikation sind Pflicht in #2/#16.
- Keine produktiven Dateien, Einstellungen oder Deployments geändert. Issue #1 erst nach Review des Architektur-PR abschließen; Implementierung bleibt in Folgeissues.

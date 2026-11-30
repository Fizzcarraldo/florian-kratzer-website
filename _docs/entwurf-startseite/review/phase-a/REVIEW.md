# Phase A · Editorial Craft · Startseiten-Gesamtstudie

Basis 345802e auf feature/issue-2-design-system. Die akzeptierte Headerstudie A+ liefert Sans-Display, asymmetrische Anordnung, kleines geometrisches Motiv und Porträt. Der getrennte Draft #23 und die lokalen Alternativen Werkblatt/Prüfstand wurden als Referenzen gelesen. Diese Ausarbeitung liegt auf review/phase-a-editorial.

[Renderbare Startseitenstudie](index.html) · [Plan und Fortschritt](PLAN.md) · [Desktop](final-1440.jpg) · [Mobil](final-390.jpg) · [Ganze Seite Desktop](gesamt-1440.jpg) · [Ganze Seite Mobil](gesamt-390.jpg)

## Komposition, Geschichte und Bedienung

- Der A+-Einstieg lässt Typografie und Angebot führen. Das kleine konstruktive Motiv und das vorhandene Porträt geben Orientierung und persönliche Verantwortung. Warmes Papier trägt Einstieg und Dokumentpaar, Salbei mit Raster die Regel, eine opake matte Fläche das Werkzeug. Waldgrün bezeichnet Handlung. Oxidrot folgt der zu prüfenden Menge und endet an der fachlichen Entscheidung.
- Der Lesepfad führt vom Arbeitsproblem zu sechs gleichberechtigten Leistungsfeldern und zum ausdrücklich fiktiven Beispiel. A-104, 20 bestellte und 18 bestätigte Stück sowie der Termin 12.03. stehen in Dokumenten und Modell. Das Werkzeug vergleicht zwei Mengen. Ergebnis, Entscheidung und Rückkopplung sind verschiedene Schritte. Preise, Person, FAQ und Kontakt sind direkt erreichbar.
- Preisbeträge, Paketdauer und Nettohinweis stammen aus B4.6. Das Erstgespräch folgt dem bestätigten 30-Minuten-Rahmen. Der CTA führt zum vorhandenen Formular, ergänzt durch die dort öffentlich genannte E-Mail-Adresse. Eine Terminbuchung setzt Anbieter-, Datenschutz- und Prozessfreigabe voraus.
- Textbasierte Abschnitte, sichtbare Überschriften, eigenständige Leistungsanker und eine spezifische Meta-Beschreibung bereiten direkte Einstiege und späteren Datenexport vor. Das HTML bleibt ohne JavaScript lesbar. Die Vergleichslogik ist von der DOM-Schicht getrennt. Die Studie trägt noindex,nofollow. Canonical, Sitemap, strukturierte öffentliche Daten und Suchindexierung folgen der Freigabe und Routenentscheidung aus ADR 001. Die 30 Routen und Wellen aus Atlas/Netzwerk bleiben Planung.

## Korrekturschleifen

1. **Makro gegen die gerenderte A+-Basis.** Der erste integrierte Aufbau erbte einen Serifentitel und trennte Navigation und Einstieg optisch zu stark. A+-Sans-Display, maximal 1200 px, markante Titelproportion, grüner Kontaktanker und zusammengehörige Papierfamilie hergestellt. Die sechs Leistungen sind vor der Mastersequenz sichtbar. [A+ Basis Desktop](basis-1440.jpg) · [A+ Basis Mobil](basis-390.jpg) · [Erster Aufbau](vorher-1440.jpg) · [Makro Desktop](makro-1440.jpg) · [Makro Mobil](makro-390.jpg)
2. **Mikro und Technik.** Die doppelte grüne Schaltfläche konkurrierte im Mobilkopf mit der Hauptaktion. Der Navigations-CTA ist dort jetzt eine leichtere Kontur, die Hauptaktion bleibt gefüllt. Feldbeschriftung und Fehlermeldung sind getrennt und programmatisch verknüpft. Bei ungültiger Menge geht der Fokus zum betroffenen Feld. Die kurzen Statuswechsel respektieren die Bewegungseinstellung. Die Papiertextur wurde aus der vorhandenen 960-Pixel-Ableitung als WebP neu exportiert. [Final Mobil](final-390.jpg)

## Bewertung

| Perspektive | Befund |
| --- | --- |
| Art Direction und Editorial Design | Die A+-Identität trägt den Einstieg mit einem kleinen Motiv. Leistungen bilden einen typografischen Verbund. Der Rest wechselt zwischen redaktioneller Fläche, Modell und Instrument. Die vollständige Seite steht zur Sichtfreigabe. |
| Storytelling und UX | Ergebnis und fachliche Entscheidung sind verständlich getrennt. Statische Daten, nutzerinitiiertes Vergleichen, Reset und direkte Einstiege erlauben unterschiedliche Lesetiefen. |
| Kundenvertrauen | Bestehendes Porträt, Paketpreise und Kontaktweg. Das frühe Beispiel ist als fiktiv bezeichnet. Reale Referenz, Kundenstimmen und Leistungskennzahlen fehlen, bis sie belegbar und zur Veröffentlichung freigegeben sind. |
| SEO und KI-Discovery | Semantische Abschnitte und stabile IDs sind im HTML vorhanden. Produktive Auffindbarkeit und öffentliche Wissensmodelle gehören zur Routen- und Inhaltsfreigabe. |
| Software und Quality Engineering | Statische Preview, getrennte Vergleichslogik, lokaler Betrieb ohne Backend und reproduzierbare Browserprüfung. |

## Benötigte Inhalte und Assets

| Bedarf | Zweck, Format und Integration | Status |
| --- | --- | --- |
| Künstlerisches Dokumentpaar | Verstehen in #praxis. Warme Schraffur, links und rechts je ein Dokument A-104, nach innen gerichtete Komposition. Master 1700 × 1300, transparente WebP-/PNG-Varianten 425, 850 und 1275 px. Mengen und Termin verbleiben als HTML. | HTML-Dokumentpaar eingebunden. Einzelmotiv, Rechte, Zuschnitt und Alttext zur Abnahme. |
| Transparentes Feldmodell | Konzipieren in #ansatz. Feste 30°-Achsen, zwei Ebenen, ruhiges Salbei, flacher Sockel. Master 1700 × 1300 mit Alpha, Schatten separat und Vektoranschlüsse an der Mengenebene nach Lieferung vermessen. Tabelle bleibt fachliche Quelle. | Funktionsmodell als HTML-Tabelle vorhanden. Master und künstlerischer Ersatz fehlen. |
| Persönliche Inhalte | Bestehendes Realporträt aus bilder/florian.jpg. Authentische Motivation, Arbeitsweise und biografische Auswahl als Redaktionstext. | Porträt für die Studie verwendet. Ausschnitt und ergänzende persönliche Aussagen für Veröffentlichung abnehmen. |
| Freigegebener Projektbeleg | Früher Beleg mit belegtem Einsatz, Herkunft und Freigabe. Bei Freigabe mit authentischem UI-Bild und Alttext. | Das ausdrücklich fiktive Beispiel eröffnet die Mastersequenz. |
| Kontakt und Discovery | Endgültige Fassung von FAQ, Kontaktkanälen, kanonischen Routen und Metadaten. | Bestandsformular ist erreichbar. Eigenständiges Buchungssystem und Indexierung sind spätere Schritte. |

Das A+-Motiv stammt aus headerstudien.html. Paper002 ist von ambientCG (CC0), 960-Pixel-Ableitung von Wikimedia Commons, lokal zu WebP konvertiert. [Quellen- und Lizenzseite](https://commons.wikimedia.org/wiki/File:Paper002_4K_Color.jpg)

## Prüfprotokoll

| Status | Prüfung | Tatsächlicher Befund |
| --- | --- | --- |
| PASS | npm --prefix _checks run check -- --workers=3 | 154 Bestandsprüfungen in sieben Chromium-/WebKit-Geräteprofilen, einschließlich Bestandsformular, Ankern, QR, Kartenweiterleitung und vCard. WebKit lief mit den im Workspace eingerichteten Bibliotheken und PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1. |
| PASS | node --test compare-order.test.mjs | Zwei Tests mit Grenzwerten, beiden Differenzrichtungen, Gleichheit sowie ungültigen Werten und Feldzuordnung. |
| PASS | node browser-check.cjs final | Chromium und WebKit bei 1440, 390 und 320 CSS-px. Bilder und Schriften gerendert, keine horizontalen Überläufe, alle lokalen Abschnittslinks vorhanden, Skip-Link, FAQ, Mengeneingabe, Fehlermeldung, Fokus und Reset geprüft. axe-core bei 320 CSS-px ohne gemeldete Verstöße in den verwendeten WCAG-Tags. |
| PASS | Bewegungs- und Fallback-Prüfung | Nutzerinitiierte Statusanimation im Normalmodus. Bewegung entfällt im reduzierten Modus. Ohne JavaScript sind das statische Ausgangsergebnis und die Navigation verfügbar. |
| PASS | Echter Browserzoom in Chromium | 200 %, 640 CSS-px nutzbare Breite. Dokument- und Viewportbreite identisch. |
| PASS | Token- und gerenderter Kontrast | 42 Token-Paare. Gerenderte Fließtext-Stichproben: Hero 9,44:1, Modell 9,27:1, Werkzeug 11,91:1. Gemessen bei 1440 CSS-px auf den tatsächlich gerenderten Hintergründen. |
| PASS | Lokale Lade-Stichprobe in Chromium | 11 Ressourcen, 532.451 übertragene Body-Bytes im lokalen Test, maximal 0,0084 kumulierte Layoutverschiebung unter den drei Viewports. Papier-WebP 199 KiB gegenüber 303 KiB JPEG. |
| OFFEN | Redaktion, Assets und Release | Menschliche Gesamtfreigabe, individuelle Kunstassets, persönliche Inhalte und authentischer Projektbeleg. Produktive Routen, Buchung, Suchindexierung und Performance unter realen Netzbedingungen sind spätere Schritte. |

Lokal vom Repository-Root aus starten:

    python -m http.server 8951 --bind 127.0.0.1

Dann öffnen: http://127.0.0.1:8951/_docs/entwurf-startseite/review/phase-a/

Für den Browserlauf sind die installierten Abhängigkeiten aus _checks sowie Chromium und WebKit erforderlich. Aus dem Repository-Root:

    node --test _docs/entwurf-startseite/review/phase-a/compare-order.test.mjs
    node _docs/entwurf-startseite/review/phase-a/browser-check.cjs final
    node _docs/entwurf-startseite/check-contrast.mjs

Die Einsendeprüfung verwendet den Bestandsharness mit abgefangenen externen Hosts. Die Studio-Browserläufe bleiben auf dem lokalen Server. Eine vollständige WCAG-Abnahme und Nutzertests bleiben offen.

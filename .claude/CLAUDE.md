# florian-kratzer.com

Statische Website, ausgeliefert über GitHub Pages direkt aus `main` (Jekyll-Standardbuild,
`build_type: legacy`). **Ein Push auf `main` ist das Deployment**: etwa eine Minute später
ist der Stand öffentlich. Es gibt keine Staging-Umgebung, also wird vor dem Push geprüft.

## Was wo liegt

| Pfad | Zweck |
|---|---|
| `index.html` | Startseite, handgeschriebenes HTML |
| `impressum.html`, `datenschutz.html` | Rechtsseiten, im Footer verlinkt |
| `fonts/`, `bilder/` | lokal ausgelieferte Schriften (keine Google-Server) und Bilder |
| `links/index.html` | Link-Seite (Ziel des QR-Codes), handgeschriebenes HTML |
| `qr/index.html` | QR-Code zum Vorzeigen im Gespräch |
| `karte-v1/index.html` | Tracking-Route der gedruckten Visitenkarte: zählt den Scan in umami als `/karte-v1` und leitet auf `/links` weiter (Reichweitenmessung je Kartenversion) |
| `florian-kratzer.vcf` | Visitenkarte zum Speichern |
| `_checks/` | Prüf-Harness (Playwright) |
| `.claude/` | diese Datei und die Verifier-Rolle |

Pages veröffentlicht nichts, was mit `.` oder `_` beginnt. Deshalb liegen Harness und
Doku in `_checks/` und `.claude/`: alles andere im Repo ist unter florian-kratzer.com
öffentlich abrufbar. Keine `README.md`, `package.json` oder Notizen in die Wurzel legen.

## Was die Seite leisten muss (Vertrag)

Die Seite hat einen Zweck: Jemand, der Florian gerade kennengelernt hat, kommt mit wenigen
Handgriffen zur Kontaktaufnahme. Daraus folgt, in dieser Reihenfolge:

1. **Link-Seite:** `/links` zeigt vier Knöpfe (Erstgespräch, Website, LinkedIn, Kontakt
   speichern), passt ohne seitliches Scrollen auf jedes Gerät und ist gut antippbar.
2. **Erstgespräch:** der Hauptknopf landet sichtbar beim Kontaktformular, nicht irgendwo
   auf der Startseite.
3. **Visitenkarte:** „Kontakt speichern" liefert eine gültige vCard.
4. **Startseite:** lädt fehlerfrei, jeder Text ist lesbar, jeder Abschnitt ist per
   Direktlink (`/#kontakt` usw.) erreichbar, das Kontaktformular ist vollständig. Impressum und Datenschutz
   sind erreichbar, Schriften kommen nie von Google-Servern.
5. **QR-Seite:** der Code ist scanbar, führt auf `/links` und steht ohne Scrollen im Bild.
6. **Karten-Tracking:** `/karte-v1` leitet auf `/links` weiter und zählt den Aufruf in umami,
   damit sich die Scans der gedruckten Visitenkarte je Version messen lassen.

Ändert eine Aufgabe dieses Verhalten bewusst, werden Vertrag und Tests in derselben
Änderung angepasst. Bei Widerspruch zwischen Seite und Vertrag gewinnt der Vertrag.

## Prüf-Prozess (Harness)

**ändern → lokal prüfen → Verifier → committen → pushen → live prüfen.**

```
npm --prefix _checks install        # einmalig
npm --prefix _checks run setup      # einmalig: Chromium + WebKit
npm --prefix _checks run check      # prüft den lokalen Stand
npm --prefix _checks run check:live # prüft die veröffentlichte Seite
```

- `check` läuft auf sieben Geräten (iPhone 14, iPhone SE, iPad Mini, Pixel 7, Galaxy S9+,
  Desktop Chrome, Desktop Safari), also auf beiden Browser-Engines. Im Lokal-Modus wird
  florian-kratzer.com aus dem Arbeitsverzeichnis beantwortet: geprüft wird der Stand vor
  dem Push, unter der echten Adresse.
- Der Lauf erzeugt keine Analytics-Treffer und sendet nie das Kontaktformular ab (fremde
  Hosts sind geblockt).
- Screenshots je Gerät landen in `_checks/artifacts/<gerät>/`.
- Der `site-verifier` (`.claude/agents/site-verifier.md`) fährt den Lauf und schaut die
  Screenshots an: der Lauf findet Messbares (Sprungziele, Kontrast, Überlauf), der
  Verifier findet, was nur ein Blick zeigt (abgeschnittener Text, unschöne Umbrüche,
  Überlappungen).

„Fertig" heißt: `check` ist auf allen Geräten grün und der Verifier meldet PASS. Nach dem
Push bestätigt `check:live` dasselbe für die öffentliche Seite.

Nicht automatisch prüfbar und deshalb gelegentlich von Hand: der LinkedIn-Link (LinkedIn
blockt automatische Abrufe) und der Kontakt-Import am echten Telefon.

## Aktueller Sonderauftrag: Masterstory #25 (02.12.2026)
Auf Branch feature/masterstory-experience gilt für das Exponat die aktuelle Spezifikation unter _docs/masterstory/README.md (Lesereihenfolge), game-design.md und execution.md. Sie ersetzt frühere M1/M2/U07-Spielmechaniken, nicht die bestehenden Seitenverträge. Cloudflare-Pages-Branch-Previews existieren zusätzlich zur Produktion; sie können öffentlich sein. Kein Push auf main, kein Live-Check als Ersatz für lokale Preview-Tests. Der Auftrag #25 erlaubt autonome reversible Detailänderungen und mehrere Review-/Fix-Runden auf diesem Branch; kein Merge/Produktionsdeployment. Masterstory-Playtester und Masterstory-Reviewer getrennt aufrufen, falls verfügbar; nicht mit site-verifier verwechseln. Baseline M3.1.2 erhalten, neue Gesamtstudie unter _docs/entwurf-startseite/masterstory-experience.html. Ausführbare Tests: cd _checks && npx playwright test --config masterstory/playwright.config.mjs. Vor Ausführung Abhängigkeiten prüfen. Keine Testergebnisse erfinden; menschliche Playtests bleiben separat erforderlich.

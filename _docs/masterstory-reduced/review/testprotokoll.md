# Testprotokoll M4.11 · Issue #27 (Stand 02.12.2026)

| Prüfung | Befehl / Methode | Ergebnis |
|---|---|---|
| M4-Suite (Desktop 1440 Chromium, 320 CSS-px, iPhone 14 WebKit, Desktop reduced motion) | `cd _checks && npx playwright test --config m4/playwright.config.mjs` | PASS · 44 bestanden, 4 übersprungen (Bewegungs-/Timing-Tests unter reduced motion bewusst nicht anwendbar) |
| Website-Regression (7 Geräte, 2 Engines) | `npm --prefix _checks run check` | PASS · 154 bestanden |
| Screenshot-Durchlauf aller Zustände | `node _checks/m4/capture.mjs <ordner>` | PASS · je 20 Zustände Desktop/Mobil, keine Konsolenfehler |
| Drehbuch-Extrakt (Klicks, Text, Wartezeit) | `node _checks/m4/drehbuch.mjs <out.md>` | 13 Pflichtklicks, 50 s Animation (M4.4: 20 + 6 optional, 69 s) |
| Externe Requests, Formularübermittlung | Suite: jeder Request außerhalb des lokalen Origins schlägt fehl | PASS · keine |
| Tastatur: Brief, Plus, Hauptaktion, Navigation | Suite S1, S4–S6 | PASS |
| Plus vorher nicht sichtbar/fokussierbar | Suite S4–S6 (Tab erreicht Plus nicht, Deckkraft 0) | PASS |
| Text erst bei Ankunft, keine automatische Fortsetzung | Suite S2 | PASS |
| Fachwerte 150/50/100/20, RAL 7016, keine Terminzusage, keine €/Zeitwerte | Suite S2, S7, S8 | PASS |
| Werkzeugkarte: Was-wäre-wenn 60/120/200 × Anthrazit/Beige auf gleicher Ausgangslage, Auswahländerung setzt Prüfung zurück, keine Scheinzusage bei neuer Oberfläche | Suite S7, S8 | PASS |
| Team-Stimmen, Einwand, Einbau per Klick abschließen | Suite S4–S6, „Einbau …“ | PASS |
| Reset/Phasensprung während Bewegung, abgebrochener Morph, Doppelklick, Schnellvorlauf | Suite Integration, eigene Tests | PASS |
| Kein horizontaler Überlauf 320 px, 720×450 als 200-%-Zoom-Ersatz | Suite Layout | PASS |
| Touch-Ziel Brief ≥ 44 px (alle Projekte) | Suite S1 | PASS |
| Echter Browser-Zoom 200 % | — | OFFEN (nur Viewport-/CSS-Zoom-Ersatz) |
| Screenreader (VoiceOver/NVDA) | — | OFFEN (nur DOM-Prüfung der Live-Region) |
| axe-core | nicht im Harness installiert | OFFEN |
| Menschliche Kurztests | — | OFFEN (eigene Freigabe) |
| Preview-Deployment | Cloudflare-Check am Commit, Abruf der ausgelieferten Seite | PASS (siehe review.md) |

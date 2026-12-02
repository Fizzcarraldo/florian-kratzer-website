# Reviewbericht M4.3 · Issue #27

Stand 02.12.2026, Branch `feature/masterstory-reduced`. Ausgang M4.2 `5fc67573`. Datei `_docs/entwurf-startseite/m4-drei-slides.html` (nur Abschnitt `#arbeitsweise`; andere Startseitenabschnitte und M3 unverändert). **Menschliche Freigabe ausstehend, keine Produktion.**

## Was entstanden ist
Drei Slides, ein Bildraum, acht Momente, drei zentrale Handlungen (Anfrage begleiten · Zusammenhänge sichtbar machen · Werkzeug einsetzen) plus optionale Bedienung des Instruments.

| # | Moment | Umsetzung |
|---|---|---|
| 1 | Einladung | Ruhige Welt ohne Wege, Brief mit zweifachem Puls (statisch bei reduced motion), Pfeil endet am Brief, Brief und Knopf gleichwertig |
| 2 | Nachrichtenreise | 11 tatsächlich gelaufene Nachrichten auf ihren Pfaden, Text erst bei Ankunft, Überschrift je Nachricht, „zurück bei Anna · n×“, Verlauf nachlesbar, Klick während der Reise lässt ankommen, Kurzfassung |
| 3 | Erkenntnis | „Warum landet alles wieder bei Anna?“, drei nummerierte Ursachen an den erlebten Schleifen, Engpass als „kein Fehler“ |
| 4 | Abstraktion | Punktweise Transformation: Boden entzerrt, Tischplatten werden Stationen, Figuren sinken ein, Namen wandern mit, Pfade werden orthogonal; gleiche Objekt- und Kanten-IDs |
| 5 | Herleitung | Ursache → Anforderung, ERP bleibt Quelle, Menschen entscheiden; erst dann Ansatzpunkt und Plus |
| 6 | Konstruktion | Baustein gleitet in die Anschlussstelle; drei Takte: neuer Weg → zugehörige Schleife löst sich → Marke wird „gelöst“; Rückgängig |
| 7 | Benutzbare Erfindung | Michaels Anfrageformular und Annas Entscheidungsgrundlage, echte Werte (Menge/Oberfläche), Sonderfarbe → Prüfung durch Thomas |
| 8 | Rückkehr und Wirkung | Anfrage reist durch dieselbe Welt (parallel zu Thomas und Julia), Antwort an Michael ohne Terminzusage, Michaels Reaktion im Bild, Engpass bleibt sichtbar, Vorher/Nachher im selben Bild, Wirkung für Kunde/Mitarbeitende/Unternehmen ohne erfundene Zahlen |

## Prüfverfahren
Drei Runden mit getrennten Subagenten (frischer Kontext): Playtest Erstbesucher ohne Spec-Kenntnis, Creative Review (Art Direction + Storytelling), QA. Rollen in `.claude/agents/m4-*.md`. Alle Befunde, Änderungen und Nachtests im [Review-Log](review-log.md), Baseline in [baseline.md](baseline.md), Szenenplan in [szenenplan.md](szenenplan.md), Tests im [Testprotokoll](testprotokoll.md). Alle Agentenurteile sind simulierte Prüfungen, **keine menschliche Bewertung**.

Pro Szene mindestens zwei unabhängige Befund → Änderung → Nachtest-Schleifen (Baseline-Review → Runde 1 → Runde-2-Review → Runde 2 → Runde-3-Review → Runde 3). Letztes Creative-Review-Urteil vor der Runde-3-Korrektur: Szenen 1, 2, 3, 5, 7 PASS; 4, 6, 8 Teilweise. Die Teilbefunde sind in Runde 3 korrigiert und nur durch Selbstprüfung (Screenshots, Tests) nachgetestet, nicht durch eine weitere unabhängige Runde.

## Preview
`https://feature-masterstory-reduced.florian-kratzer-website.pages.dev/_docs/entwurf-startseite/m4-drei-slides#arbeitsweise` (Branch-Alias; Deployment je Commit über den Cloudflare-Check verifiziert, URL im PR). Branch-Previews sind öffentlich erreichbar, `noindex`.

## Offen für die menschliche Abnahme
- **Art Direction:** Platzhalterfiguren tragen noch keinen Charakter; ob der Rasterbruch in Slide 2 als bewusster Moduswechsel trägt; Bewegungsqualität von Morph und Einrasten (nur im echten Ablauf beurteilbar); mobile Bühne bei 42 vh mit angeschnittenen Köpfen.
- **Tonalität:** Humor „zurück bei Anna · n×“, Schlusszeile, Länge der Wirkungsbilanz.
- **Rhythmus:** Alle Szenen im gleichen Zweispalter; ein bewusster Bruch wurde nicht umgesetzt, um die Bildkontinuität nicht zu gefährden.
- **Technik OFFEN:** echter Browser-Zoom 200 %, Screenreader, axe-core, iOS-Touch auf Gerät.
- **Menschliche Kurztests** (3 Personen aus der Zielgruppe) als eigene Freigabe.

## Fehlende Kunstassets (Briefings, keine KI-Ganzseite)
1. **Figurenset Michael, Anna, Thomas, Julia:** isometrisch passend zu den Tischen, gleiche Lichtrichtung, matte Editorial-Craft-Palette (Salbei, Sand, Tinte), Haltungen wartend · prüfend · weitergebend · erleichtert; freigestellt als SVG oder PNG mit transparentem Hintergrund.
2. **Arbeitsplatz-Requisiten:** Thomas' Dokumentation, Julias Lagerliste, Annas Vorgangsliste, ERP-Gehäuse; gleiche Isometrie und Schraffur.
3. **Baustein „Anfragekoordination“:** handwerkliches Objekt mit sichtbaren Anschlussstellen (Karteikasten-/Papierträger-Anmutung), klar unterscheidbar von der ERP-Box.
4. **Bauteil B-17:** Materialstudie pulverbeschichtet RAL 7016 und RAL 1001, matt.
5. **Papier-/Leinentextur** für die Bühne in Slide 1 und 3, passend zu B4.6.

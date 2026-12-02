# Reviewbericht M4.5 · Issue #27

Stand 02.12.2026, Branch `feature/masterstory-reduced`. Ausgang M4.2 `5fc67573`. Datei `_docs/entwurf-startseite/m4-drei-slides.html` (nur Abschnitt `#arbeitsweise`; andere Startseitenabschnitte und M3 unverändert). **Menschliche Freigabe ausstehend, keine Produktion.**

## Was entstanden ist
Drei Slides, ein Bildraum, acht Momente. M4.3 hat die Szenen neu ausgearbeitet. M4.4 setzt das Betreiberfeedback um: „Teil 1 erzählt schon viel Story, in Konzipieren und Umsetzen geht mehr“ und „die Formular-Kacheln bringen wenig Mehrwert“ (Präzisierung in `storyboard.md`).

| # | Moment | Umsetzung |
|---|---|---|
| 1 | Einladung | Ruhige Welt ohne Wege, Brief mit zweifachem Puls (statisch bei reduced motion), Pfeil endet am Brief, Figuren mit Charakter |
| 2 | Nachrichtenreise | 11 tatsächlich gelaufene Nachrichten auf ihren Pfaden, Text erst bei Ankunft, Überschrift je Nachricht, „zurück bei Anna · n×“, Klick während der Reise lässt ankommen, „Rest im Zeitraffer“ |
| 3 | Erkenntnis | „Warum landet alles wieder bei Anna?“, drei nummerierte Ursachen an den erlebten Schleifen, „Niemand hat etwas falsch gemacht“ |
| 4 | Abstraktion / Team | Punktweise Transformation Welt → Skizze; „Anna holt alle an einen Tisch“: Thomas, Anna und Julia benennen die Ursachen selbst |
| 5 | Herleitung | „Was das Team braucht“: Ursache → Anforderung, ERP bleibt Quelle; erst dann Ansatzpunkt und Plus |
| 6 | Konstruktion | Baustein gleitet ein, drei Takte lösen je eine Schleife, Einwand „Und wer entscheidet dann?“ – „Immer noch ich.“, Rückgängig |
| 7 | Benutzbare Erfindung | Werkzeugkarte „vorbereitete Anfrage für Anna“ mit Michaels Eingabe (Oberfläche, Menge), Prüfaufträge, Ergebnis |
| 8 | Rückkehr und Wirkung | Testlauf durch dieselbe Welt, ehrliche Antwort ohne Terminzusage, Engpass bleibt sichtbar; „Und wenn Michael anders angefragt hätte?“ auf gleicher Ausgangslage; Epilog „Eine Woche später“ mit Stimmen; Wirkung für Kunde/Mitarbeitende/Unternehmen ohne erfundene Zahlen; ruhiger Hinweis auf das Erstgespräch |

## M4.5 · Inhalt und Pacing
Drehbuch v2 (Runde 7 im [Review-Log](review-log.md)): Reise in fünf erzählten Schleifen, ein Klick „Das Team fragen“, Julias Einwand als Titel, zweite Anfrage in Beige als Pflichtbeat, schlanke Wirkung mit „Wer ist bei Ihnen die Anna?“. 13 Pflichtklicks statt 20. Messung per `_checks/m4/drehbuch.mjs`.

## Prüfverfahren
Sechs Runden mit getrennten Subagenten (frischer Kontext): Erstbesucher-Playtests ohne Spec-Kenntnis (zuletzt mit Personas Geschäftsführer Metallbau und Leiterin Innendienst), Creative Review (Art Direction + Storytelling), QA. Rollen in `.claude/agents/m4-*.md`. Befund → Änderung → Nachtest je Runde im [Review-Log](review-log.md); Baseline in [baseline.md](baseline.md), Szenenplan in [szenenplan.md](szenenplan.md), Tests im [Testprotokoll](testprotokoll.md). Alle Agentenurteile sind simulierte Prüfungen, **keine menschliche Bewertung**.

Stimmen aus den letzten Playtests (simuliert): „Anthrazit, wie letztes Mal habe ich so schon hundertmal gehört.“ · „Ich bin die Poststelle trifft unseren Innendienst.“ · „Das ist exakt mein Alltag.“ · Beide würden das Erstgespräch eher buchen bzw. es dem Chef zeigen. Letztes Creative-Review-Urteil vor der Runde-6-Korrektur: 1, 2, 5 PASS; 3, 4, 6, 7, 8 Teilweise. Die Runde-6-Korrekturen sind durch Tests und Selbstprüfung nachgetestet, nicht durch eine weitere unabhängige Runde.

## Preview
`https://feature-masterstory-reduced.florian-kratzer-website.pages.dev/_docs/entwurf-startseite/m4-drei-slides#arbeitsweise` (Branch-Alias; Deployment je Commit über den Cloudflare-Check verifiziert, URL im PR). Branch-Previews sind öffentlich erreichbar, `noindex`.

## Offen für die menschliche Abnahme
- **Art Direction:** Figuren sind gezeichnete Piktogramme im bestehenden Stil; im Modell schauen sie nur als kleine Köpfe über die Stationen. Braucht die „Werkstatt“ ein echtes Kunstasset (Team vor der Skizze)? Eigene Epilog-Komposition? Bewegungsqualität von Morph, Einrasten und Reisen nur im echten Ablauf beurteilbar.
- **Dramaturgie:** Soll der Berater in Konzipieren sichtbar werden („Ich setze mich mit Anna, Thomas und Julia davor.“) statt „Anna holt alle an einen Tisch“? Schlusszeile „Gute Software …“ behalten? Zählungen als Wirkung („einmal statt fünfmal“, modelliert, keine Zeitwerte) freigeben.
- **Tonalität:** Humor („Ich bin die Poststelle“, „zurück bei Anna · n×“), Schlusszeile, Hinweis aufs Erstgespräch.
- **Technik OFFEN:** echter Browser-Zoom 200 %, Screenreader (Live-Region nur per DOM geprüft), axe-core, iOS-Gerät.
- **Menschliche Kurztests** (2–3 Personen aus der Zielgruppe) als eigene Freigabe.

## Fehlende Kunstassets (Briefings, keine KI-Ganzseite)
1. **Figurenset Michael, Anna, Thomas, Julia:** isometrisch passend zu den Tischen, gleiche Lichtrichtung, matte Editorial-Craft-Palette; Erkennungsmerkmale wie im Platzhalter (Anna Headset/Schal, Thomas Brille/Arbeitsjacke, Julia Klemmbrett, Michael Kappe); Haltungen wartend · prüfend · weitergebend · erleichtert; zusätzlich Halbfiguren für die Skizzen-Szene.
2. **Arbeitsplatz-Requisiten:** Thomas' Dokumentation und Muster, Julias Lagerliste, Annas Vorgangsakte, ERP-Gehäuse.
3. **Baustein „Anfragekoordination“:** handwerkliches Objekt mit sichtbaren Anschlussstellen, klar unterscheidbar von der ERP-Box.
4. **Bauteil B-17:** Materialstudie pulverbeschichtet RAL 7016 und RAL 1001, matt.
5. **Papier-/Leinentextur** für Bühne und Skizze, passend zu B4.6.

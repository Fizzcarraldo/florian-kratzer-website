# Lesbarkeit und Kontrast — Quality Gate B4.5

WCAG 2.2 AA als Mindestziel; 7:1 für normalen Fließtext als internes Qualitätsziel. Normaltext mindestens 4,5:1; großer Text (mindestens 24 CSS-px bzw. ca. 18,67 px fett) mindestens 3:1. Relevante UI-Grenzen, Zustände und informative Grafiken mindestens 3:1 gegen angrenzende Farben. Dekorative Linien ausgenommen. Links und Status nicht allein durch Farbe unterscheiden. Tastaturfokus sichtbar; nicht verdeckt.

Semantische Rollen in design-tokens.css: Primärtext, Sekundärtext, Akzent, Link, invertiert, Buttontext, UI-Grenzen und Fokus. Neue Komponenten verwenden Rollen statt beliebiger Hex-Werte. Texturfreie, opake Bedienflächen; kräftige Texturen vor allem außerhalb von Textflächen. Kontrastreserve durch gleichmäßige, flächendeckende Tönung der Materialoberfläche; keine nachträglich wirkenden Überlagerungsblöcke hinter Fließtext. Bewusst komponierte Boxen sind zulässig, wenn sie Inhalt, Modell oder Bedienfunktion sinnvoll gruppieren und sich in Material, Linienführung, Abstände und Hierarchie einfügen. Materialität muss sichtbar bleiben; bei Kontrastproblemen zunächst Textfarbe, Texturtonwerte und Komposition abstimmen. Intensität der Textur je Modus begrenzen und visuell prüfen. Reservefarben sind konservative Referenzwerte für den Token-Test, keine gemessenen Pixelwerte. Der tatsächlich gerenderte Hintergrund (auch Fotos, Raster, Überlagerungen und Mischmodi) ist separat zu prüfen.

Fließtext 18px, Zeilenhöhe 1,5–1,65, 45–75 Zeichen als Richtwert, linksbündig. Kleine technische Annotationen nur ergänzend, nicht als Hauptinformation.

## Abnahme
1. node _docs/entwurf-startseite/check-contrast.mjs — bei Fehlern keine Freigabe.
2. Browserprüfung mit axe-core/Playwright, Tastatur, sichtbarem Fokus, 200 % Zoom, Reflow bei 320 CSS-px und mobilen Profilen.
3. Visuelle Prüfung der tatsächlichen Kontraste aller drei Materialstufen, Bilder, Status, Hover- und Fokuszustände. Automatische Checks ersetzen diese nicht.
4. Fehler beheben, bevor die Seite produktiv freigegeben wird.

Stand: 42 Token-Paare rechnerisch geprüft; Browser- und Pixelprüfung noch offen. Keine vollständige WCAG-Konformität behauptet.

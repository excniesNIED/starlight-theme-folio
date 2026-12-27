---
title: Markdown & Syntax
description: "GFM-Grundlagen und Folios Build-Erweiterungen: Highlights in acht Farben, Abkürzungen, @include-Snippets, Bilder mit Klick-Zoom und formelfähige Bildunterschriften."
pubDatetime: 2026-12-27T00:00:00Z
tags: [writing, markdown]
printable: true
---

Jede Folio-Seite ist Standard-Markdown oder MDX. GFM-Tabellen, Aufgabenlisten, Durchstreichungen und Fußnoten funktionieren ohne Konfiguration, und zehn Build-Plugins ergänzen Highlights, Abkürzungen, Datei-Includes, Bild-Zoom und formelfähige Bildunterschriften. Jede Erweiterung lässt sich unter der Option `markdown` einzeln umschalten, sodass Sie sie nacheinander einführen können.

## GFM-Grundlagen

Aufgabenlisten, Durchstreichungen, Fußnoten und Autolinks werden ohne Konfiguration gerendert:

- [x] Die Seitenstruktur entwerfen
- [ ] Ein Live-Beispiel hinzufügen

Ersetzen Sie ~~die alte Syntax~~ durch die aktuelle, zitieren Sie eine Quelle[^gfm] oder fügen Sie eine nackte URL wie https://docs.example.com ein.

[^gfm]: Fußnoten werden am Ende der Seite gesammelt.

Die Quelle der Demo oben:

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## Text in acht Farben hervorheben

Umrahmen Sie eine Wendung mit doppelten Gleichheitszeichen, um eine Textmarker-Markierung zu ziehen. Die schlichte Form ist standardmäßig orange; ein angehängtes `{.color}` wählt einen von acht Tönen, und semantische Aliasse bilden auf dieselbe Palette ab: ==Standard-Orange==, ==Gelb=={.yellow}, ==Blau / Info=={.info}, ==Cyan=={.cyan}, ==Grün / Tipp=={.tip}, ==Violett / Hinweis=={.note}, ==Rot / Gefahr=={.danger} und ==Akzent=={.accent}.

Aliasse werden so aufgelöst: `info` → Blau, `tip` → Grün, `note` → Violett, `caution` / `warn` → Orange und `danger` → Rot. Markierungen klonen ihre Dekoration über Zeilenumbrüche hinweg und wechseln im Druck auf papierverträgliche Töne. Das Plugin überspringt Inline-Code, Fenced Code und Mathematik-Knoten, sodass `==` innerhalb einer Formel wörtlich bleibt. Setzen Sie `markdown.marker: false`, um es abzuschalten.

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## Abkürzungen definieren

Fahren Sie mit der Maus über FOLIO oder WOFF2, um die nativen HTML-`<abbr>`-Tooltips zu sehen. Eine Definitionszeile an beliebiger Stelle der Seite bringt dem Plugin die Auflösung bei; jedes passende Wort im Fließtext wird automatisch umschlossen, während Code-Spans und Linktexte unberührt bleiben. Umschalten mit `markdown.abbreviations`.

*[FOLIO]: Starlight Folio, ein Lesethema in Papier und Tinte
*[WOFF2]: Web Open Font Format 2, komprimierte Webfonts

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## Dateien mit @include wiederverwenden

Ein `@include`-Kommentar wird zur Build-Zeit in den Inhalt der Zieldatei aufgelöst. Das Snippet unten stammt aus `./_snippets/sample.ts` relativ zu dieser Seite:

<!-- @include: ./_snippets/sample.ts -->

Drei Formen werden unterstützt: die ganze Datei, ein Zeilenausschnitt mit `{10-25}` (beide Grenzen dürfen fehlen) und ein benannter `#region`-Block, der durch `#region`-/`#endregion`-Marker in der Zieldatei begrenzt wird. Dateien mit Code-Endung werden zu einem hervorgehobenen Code-Fence in dieser Sprache; `.md`, `.mdx` und `.txt` werden als Fließtext aufgelöst. Pfade werden strikt innerhalb des Projektwurzelverzeichnisses aufgelöst; ein Ausbruch darüber hinaus wirft einen Fehler. Umschalten mit `markdown.includes`.

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## Bilder zoomen und Abbildungen beschriften

Klicken Sie auf das Bild unten, um die native `<dialog>`-Lightbox zu öffnen; drücken Sie `Esc` oder klicken Sie auf den Hintergrund, um sie zu schließen. Der Zoom gilt automatisch für Bilder im Fließtext und überspringt verlinkte Bilder, dekorative Icons, winzige Inline-Icons (32 px oder kleiner) und alles, was mit `data-no-zoom` markiert ist.

![Starlight-Folio-Logo](/favicon.svg)

Für eine nummerierte Bildunterschrift schreiben Sie einen `<figure>`-Block. Das Plugin `figureMath` rendert `$...$` innerhalb von `<figcaption>`, sodass Formeln und Beschriftungen gemeinsam mit dem Bild gesetzt werden:

<figure>
  <img src="/favicon.svg" alt="Starlight-Folio-Logo" width="96" height="96" />
  <figcaption>Abbildung 1. Das Folio-Logo; Eulers Identität $e^{i\pi} + 1 = 0$ wird innerhalb der Bildunterschrift gesetzt.</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## Stolperfallen

- Ein fehlendes oder außerhalb der Wurzel liegendes `@include`-Ziel lässt den Build mit Quell- und Zielpfad fehlschlagen; es gibt nie stillschweigend ein leeres Fragment aus.
- `==` in Inline-Code, Fences oder Mathematik wird nie als Hervorhebung behandelt; erwarten Sie dort keine Markierungen.
- Der Abkürzungsabgleich überspringt Code und Links, und eine Definition greift nur bei ganzen Wörtern im Fließtext.
- Das Abschalten eines Plugins (`markdown.<name>: false`) lässt seine Syntax als einfachen Text stehen, ohne die anderen zu beeinflussen.
- Bilder in Links sind konstruktionsbedingt nicht zoombar; fügen Sie `data-no-zoom` hinzu, um jedes andere Bild auszunehmen.

## Nächste Schritte

- [Tabellen](/de/writing/tables/) mit intelligenten Spaltenbreiten und reichhaltigen Zellen bauen.
- [Codeblöcke](/de/writing/code-blocks/) mit zwölf Themes ohne JavaScript und geteiltem Kopieren gestalten.
- [Formeln und Diagramme](/de/writing/math/) mit nativem MathML und Mermaid schreiben.
- Die [Kit-Komponenten](/de/components/) für MDX-Container und Karten durchsehen.
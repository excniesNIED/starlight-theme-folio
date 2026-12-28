---
title: Änderungsprotokoll
description: "Kompatibilitätsanforderungen, neue Funktionen, Verhaltensänderungen und Fehlerbehebungen im ersten Release von starlight-theme-folio 0.1.0."
pubDatetime: 2026-12-01T00:00:00Z
tags: [changelog, versionen]
---

`v0.1.0` ist die erste Veröffentlichung von `starlight-theme-folio` (npm-Paketversion `0.1.0`) und bündelt alle Änderungen von der Auslagerung des eigenständigen Themes bis zur aktuellen Synchronisierung von Theme und Demo-Website. Die Installationsschritte stehen im [Installationsleitfaden](/de/getting-started/installation/), Frontmatter-Felder in der [Frontmatter-Referenz](/de/reference/frontmatter/), CSS-Variablen in der [CSS-Token-Referenz](/de/reference/tokens/) und das vollständige Release-Dokument in [changelog/v0.1.0.en.md auf GitHub](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.en.md).

## v0.1.0

### Voraussetzungen

- Node.js passend zum `engines`-Bereich des Repositorys (`>=22.23.4`).
- `astro >=7.0.0 <8` und `@astrojs/starlight >=0.43.0 <1`, wobei Starlight mit `scopedStyleStrategy: "where"` konfiguriert ist.
- Das Theme wird direkt als TypeScript- und Astro-Quellcode ausgeliefert und in das `plugins`-Array von Starlight eingebunden (`plugins: [folio()]`). Es handelt sich um ein Starlight-Plugin; die Installation über `astro add` für Astro-Integrationen der obersten Ebene entfällt daher.
- Erweitern Sie das Starlight-Schema `docsSchema` um `folioSchema`, damit `tocCompact`, `printable`, `watermark`, `copyable`, `cover`, `foldQuestionHeadings` und `contentPassword` im Frontmatter erhalten bleiben.
- Optionale Peer-Abhängigkeiten werden nur für bestimmte Funktionen benötigt: `satori`, `@resvg/resvg-js` und `sharp` für OG-Share-Bilder, `svgo` für die SVG-Optimierung nach dem Build sowie `@modelcontextprotocol/server` für `/mcp` auf Websites mit SSR-Adapter.

### Hinzugefügt

#### Papierpaletten und Code-Themes ohne JavaScript

- Vier blendarme Paletten (`gray`, `green`, `cream`, `dark`) mit `system`-Folgemodus, dunklen Oberflächen in `#161512` mit `theme-color` `#1d1c18` und einer leeren `ThemeProvider`-Überschreibung, damit das Zwei-Modus-Skript von Starlight den Zustand mit vier Schemata nie überschreibt.
- Unterbrechbare diagonale Theme-Übergänge von 420ms mit `transitionSeq`-Guards und Abbruch in der Capture-Phase; nicht zum Theme gehörende Root-View-Transitions laufen in `0s`, während benannte Shared-Element-Morphs aktiv bleiben.
- 12 Shiki-Themes (Standard `folio` plus 11 Voreinstellungen), die über CSS-Variablen ohne erneutes clientseitiges Highlighting gewechselt werden, plus eine geteilte Kopierschaltfläche für reinen Text und formatierte Word-/RTF-Ausgabe mit stabilen Schaltflächenabmessungen.
#### Lesetypografie, Schriftarten und Fortschrittsring

- `ReaderPrefs` speichert Spalten, Inhaltsbreite, Schriftgröße, `2.05` Zeilenhöhe, `1.3em` Blockabstand, Code-Theme und 3-Zustands-Tabellen (`wrap` / `full` / `scroll`) und verwendet eigene Listboxen ohne native `<select>`-Elemente.
- 12 CJK- und 8 lateinische Schriftarten laden per `unicode-range` mit geschnittenen chinesischen WebFonts, ergänzt um dedizierte System-Fallbacks für `ja`, `ko` und `zh-TW`.
- Fortschrittsring fürs Lesen mit einem einzigen `requestAnimationFrame` pro Bild auf der TOC-Pille in der Kopfzeile und der Titelzeile der Seitenleiste (Ring auf Smartphones, Ring plus Prozentangabe auf Tablets und Desktops), reflowfreies `BlockToc` und Standard-Tiefe des Inhaltsverzeichnisses von H2–H4.
#### 37 frameworkfreie Kit-Komponenten und Tabellenlöser

- 37 Exporte aus `starlight-theme-folio/kit`, darunter `AudioPlayer`, strukturiertes `FileTree` (`FileTreeFolder` / `FileTreeFile`, Zusammenführen von Link-Überschreibungen pro Feld, Extraktionscodes), `FuseButton` (Countdown, dann `folio:fuse-confirm`, Abbruch durch erneutes Klicken oder `Esc`) und `ButtonGroup`, `CopyPrompt` mit dem Fence ```` ```prompt ````, `RichTable`, `MindMap` und `Tabs` mit Deep Links per `#hash` in der URL.
- Beliebige Container-Verschachtelung mit erneutem Prosa-Einstieg über `.folio-prose-slot` und `folio:container-reveal` beim Aufklappen, sanftes Falten von 280ms über `smooth-details` und globale Toasts mit expliziter Farbangabe über `addToast`.
- Ein reiner Löser für Spaltenbreiten (`lib/table-layout.ts`), der von GFM-Tabellen, `<RichTable>` und der DSL ```` ```table ```` gemeinsam genutzt wird und jeweils einmal in `.folio-table-box` eingebettet ist.
- Degradation von MDX zu Markdown zur Build-Zeit (`build/mdx-degrade.ts`), gemeinsam genutzt von `/raw`, `llms*.txt` und den MCP-Korpora.
#### MindMap-Engine und einheitliches Wasserzeichen

- Reine SVG-MindMap-Engine mit 14 Layouts in Blöcken mit ```` ```mindmap ````, in `<MindMap />` und in der optionalen `/mindmap`-Werkbank; unterstützt JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io sowie Exporte als SVG, PNG, JPG, PDF und Offline-HTML.
- Gemeinsamer Wasserzeichen-Kernel (`lib/watermark.ts`) für Druckvorschau, PDF, Live-MindMap-Ansichten und jeden Export mit Opt-out pro Seite; Importe erzwingen MathML- und URL-Allowlists sowie Archivgrenzen.
#### Kategorien, Suche, Antworten und Druck

- Bis zu drei Kategorieebenen mit Schutz für unkategorisierte Seiten, `categories.groups` für Multi-Board-Gruppierung, `links`-Schnelleinstiege, `redirectTo` sowie locale-isolierte, optional aktivierte Seiten `/archives` und `/tags`.
- Eigenständige Seite `/search` auf Pagefind 1.6 mit locale-isolierten Indizes, rekursiven Kategoriefiltern mit ODER-Semantik und Schutz vor veralteten Ergebnissen über Request-Tokens; Weiterleitungen von alten `/docs/...`-Pfaden decken alle Locale-Präfixe ab.
- `<details data-answer>`-Faltung mit 3-Zustands-Steuerelementen in der Kopfzeile und Zusammenfassungen am Seitenende sowie die optionale White-Paper-Hülle `/print/[...slug]` mit Tabellen in voller Breite nach border-box, 3 Bildstufen und sofortigem Bild-Decoding.
#### UI-Wörterbücher für zehn Sprachen und Demo-Spiegelungen

- 10 mitgelieferte UI-Beschriftungstabellen (`en`, `zh-CN`, `zh-TW`, `fr`, `es`, `pt`, `ru`, `de`, `ja`, `ko`) mit jeweils 223 Schlüsseln und passenden Platzhaltern; `zh-tw` und `zh-hant` werden auf traditionelles Chinesisch aufgelöst.
- Demo-Website in 10 Sprachen mit jeweils einer vollständigen 64-seitigen Dokumentationsspiegelung, lokalisierter Navigation, Seitenleiste, Kategoriebaum und Fußzeile; Routen für traditionelles Chinesisch nutzen den Kleinbuchstaben-Schlüssel `zh-tw` mit `lang="zh-TW"`. Siehe [Internationalisierung](/de/features/i18n/).
#### SEO, GEO, MCP und Analysen

- Standardmäßige OG-Metadaten, JSON-LD, `/robots.txt` und `/rss.xml`; optionale OG-Share-Bilder, SVGO nach dem Build, `/raw/[...id].md`-Spiegelungen, geteiltes Menü „KI fragen“, `llms.txt`-Exporte, statische MCP-Korpora und SSR-`/mcp` mit Abfangen geschützter Inhalte. Details unter [SEO & GEO](/de/features/seo-geo/) und [Agent verbinden](/de/ai/connect/).
- Einmalige Injektion des Umami-Skripts in Leerlaufzeiten, Aufrufzähler und Online-Zähler im Fußbereich mit einer einzigen Anfrage ohne Polling sowie deduplizierte virtuelle Seitenaufrufe bei Zustandsänderungen der Werkbank.

### Geändert

- **Visuelle und CSS-Verträge**: Komponentenwurzeln tragen `not-content`; Karten, Callouts und Akkordeons teilen sich die Haarlinien `--folio-pill-border` und den Schatten `--folio-card-shadow` (im Druck entfernt); Textlinks erhalten bei Hover gestrichelte Unterstreichungen in Akzentfarbe, für Karten gilt weiterhin `text-decoration: none !important`.
- **Autorenregeln**: Fettgedruckter Text in `.mdx` nutzt `<strong>`; Callouts nutzen natives `:::note[Title]` oder Kit `<Callout>`; jedes Dropdown verwendet `SelectDropdown.astro` statt nativem `<select>`.
- **Mathematik und Standardwerte der Kompatibilität**: natives MathML ohne JavaScript (`perf.katexOutput: "mathml"`) mit gebündeltem `Latin Modern Math`-WOFF2 und `<mtable>`-Ausrichtungskorrekturen; `compat.colorMixFallback` standardmäßig aktiv; `compat.legacyBrowsers` und `compat.browserNotice` per Opt-in; `mathmlFallback` lädt KaTeX-Styles nur, wenn `MathMLElement` fehlt.
- **Leistung und Navigation**: `perf.*`-Schalter für `prosePatch`, `contentVisibility` und `sidebarLazy` (externes `/sidebar-data.json` in `robots.txt` untersagt); 4px breite globale Scrollbars; View Transitions mit `toTransitionName(pathname)` und Schutz vor doppelten Namen.
- **Demo-Architektur**: Die aufgabenorientierte Informationsarchitektur der Demo ersetzt die Galerie der Vorschauen; auf der Startseite stehen sechs einthematische Feature-Karten, darunter eine eigenständige Karte für LLM und Agenten unter `/ai/connect/`.

### Behoben

- Das SVG-Element der geteilten Kopierfunktion wurde inline eingebettet, um überschriebene Symbolstile zu beheben; Zeilenstruktur und Link-Zusammenführung von `FileTree` wurden neu geschrieben; die genauen Werte des TOC-Fortschrittsrings über alle Breakpoints hinweg wurden wiederhergestellt.
- Das Theme-Skript überschreibt vier Schema-Paletten nicht mehr mit Zwei-Modus-Werten, und die Spaltenrückgewinnung der Seitenleiste ist an `html[data-folio-prefs-ready]` gebunden, damit SSR-Seitenleisten nicht leer bleiben.
- Die Sichtbarkeit von `CopyPrompt` wurde behoben, indem die Kopier-Laufzeitumgebung der Kopfzeile an `[data-folio-copy-prompt]` eingebunden und ihre Absatzabmessungen an die Leseeinstellungen gekoppelt wurden; Layout-Springen von `FileTree` und `CopyPrompt` in schmalen Spalten und Tabs wurde behoben.
- Inline-Symbole zur Build-Zeit nutzen jetzt `*.svg?raw`, damit kleine Symbole nicht zu Data-URIs werden, die `<use>`-Referenzen brechen.
- Probleme zwischen Sprachversionen wurden behoben: Locale-Schlüssel in Großbuchstaben für traditionelles Chinesisch, die doppelte verschachtelte Routen erzeugten; nicht in Anführungszeichen gesetzte Doppelpunkte in YAML-Beschreibungen; fehlende Kopfzeilenbeschriftungen in `PropsTable`; `<label>`-Text, der in spanischen und russischen Beispielen als JSX geparst wurde; jeweils 50 defekte seiteninterne Anker in den koreanischen und russischen Konfigurationsanleitungen; portugiesische Präfixe für Druckrouten; spanische Dezimalkommas in CSS sowie veraltete Angaben von 30 Komponenten oder 90 Symbolen.

### Schnellstart

Installieren Sie das Paket und optionale Build-Peer-Abhängigkeiten nur bei Bedarf:

- Paket: Führen Sie `npm install starlight-theme-folio` (oder `bun add starlight-theme-folio`) in einer bestehenden Starlight-Website aus.
- Optionale Peers für OG und SVG-Optimierung: `npm install -D satori @resvg/resvg-js sharp svgo`.
- Binden Sie `folio()` in das `plugins`-Array von Starlight ein und setzen Sie `scopedStyleStrategy: "where"` in `astro.config.mjs`; vollständige Konfigurationsausschnitte finden Sie im [Schnellstart](/de/getting-started/quickstart/) und in der [Paket-README](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md).
- Optionale Routen wie `/print`, `/mindmap`, `/archives` und `/tags` bleiben deaktiviert, bis sie in `folio({ ... })` aktiviert werden.

### Zusammengeführte Pull Requests

Das erste Release führt diese Upstream-Pull-Requests zusammen:

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1): Mitwirkendenleitfaden und GitHub-Vorlagen.
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2): Auslagerung des eigenständigen Themepakets mit eigenen Dropdowns und SEO-/GEO-Grundlagen.
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3): zweisprachige Demo-Website und GEO-Endpunkte.
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4): Theme-Optik, Kit-Komponenten, Markdown-Erweiterungen und Leseerlebnis-Verbesserungen.
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5): Demo-Synchronisierung sowie Gestaltung von Startseite und Kategorien.
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6): Korrektur des Carets der geteilten Kopierfunktion, Neufassung von `FileTree` und Fortschrittsring im Inhaltsverzeichnis.
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7): aufgabenorientierte Informationsarchitektur der zweisprachigen Demo.
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8): acht zusätzliche UI-Wörterbücher und schriftspezifische CJK-Schrift-Fallbacks.
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9): Verdrahtung der zehn Locales in der Demo, acht 64-seitige Dokumentationsspiegelungen und verallgemeinerte Pairing-Gates.
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10): Neuaufteilung des Feature-Rasters der Startseite mit einer eigenständigen Karte für LLM und Agenten.

### Verifikation

Prüfungen im Release-Branch:

- `npm run format:check`, `npm run lint` und `npm run check:docs` (Pairing, CJK-Typografie, Schutz vor Antwort-Leaks, Symbolintegrität, null native Selects und Beschreibungsprüfungen) bestehen alle.
- `npm run check` (`astro check`) besteht mit 0 Fehlern und 0 Warnungen.
- `npm run build` erstellt 2,260 Seiten ohne Fehler und gibt `llms.txt` mit 630 Dokumenten aus; Smoke-Tests für zehn Locales bestehen für Startseite, Anleitung, Komponenten und Druckrouten.
- `npm pack --dry-run` innerhalb von `packages/starlight-theme-folio` bestätigt, dass `LICENSE`, `THIRD-PARTY-LICENSES.md` und die Paket-README enthalten sind und `node_modules` ausgeschlossen wird. Releases werden manuell über `.github/workflows/release.yml` ausgelöst.

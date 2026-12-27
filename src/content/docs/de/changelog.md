---
title: Änderungsprotokoll
description: "Entwicklungsgeschichte vor der Veröffentlichung, inkompatible Änderungen, Migrationshinweise und verwandte Dokumentation zu starlight-theme-folio."
pubDatetime: 2026-12-01T00:00:00Z
tags: [changelog, versionen]
---

Alle nennenswerten Änderungen an `starlight-theme-folio` sind unter `[Unveröffentlicht]` gesammelt, solange das Paket als Vorabversion vorliegt (`0.1.0` wurde noch nicht auf npm veröffentlicht).

## [Unveröffentlicht]

### Hinzugefügt

- **Eigenständiges Paket und Papier-und-Tinte-Themesystem**:
  - `starlight-theme-folio` wurde mit den Subpfad-Exporten `.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, `./locale`, `./i18n` und `./build` herausgelöst.
  - Vier blendfreie Papier-und-Tinte-Schemata (`gray`, `green`, `cream`, `dark`, kalibriert auf `#161512` mit `theme-color: #1d1c18`), `system`-Synchronisierung, diagonale View-Transition-Übergänge und eine leere `ThemeProvider`-Überschreibung, damit das Zwei-Modus-Skript von Starlight die Vier-Schema-Themes nie überschreibt.
  - `ReaderPrefs` (Spaltenlayout, Rückgewinnung der Inhaltsbreite, Sichtbarkeit der Kopfzeile, Tabellenanzeige in 3 Zuständen, unabhängige CJK- und Latein-Schriften, Code-Highlighting-Theme, Schriftgröße, `2.05` Zeilenhöhe im Fließtext und `1.3em` Standardblockabstand) sowie Shell-Überschreibungen (`Head`, `Header`, einklappbare `Sidebar`, `PageFrame`, `MobileMenuToggle`, reflow-freies `BlockToc` mit `tocCompact`, Cover-Parallaxe in `PageTitle`, `MarkdownContent`, `ReaderTip`, `Pagination`, `RelatedPosts` und `Footer` im 2×2-Raster).
- **12 Shiki-Code-Themes ohne JS und geteilte Kopierschaltfläche**:
  - Semantische Shiki-Theme-Engine (`styles/code-themes.css`) mit dem palettenabgestimmten Standard-Code-Theme `folio` sowie 11 kuratierten Shiki-Themes, die in `ThemeSelect` und `ReaderPrefs` über reine CSS-Eigenschaften wechselbar sind, ohne clientseitige JS-Neuhighlighting.
  - Die Kopiersteuerungen von Expressive Code wurden zu einer Split-Schaltfläche ausgebaut, die die Kopiermodi `styled` (HTML mit formatiertem Word/RTF-Text) und `plain` unterstützt.
- **Reine SVG-MindMap-Engine, `/mindmap`-Werkbank und `FullscreenShell`**:
  - `components/FullscreenShell.astro` für eigenständige Vollbild-Werkbereiche und optionale Werkbank-Weiterleitung über `mindmap: true` (`/mindmap`).
  - Reine SVG-MindMap-Engine (`lib/mindmap/`, `<MindMap />` und reine HAST-Blöcke ```` ```mindmap ```` mit Vite-Dev-Middleware im Speicher und Ausgabe nach `outDir/mindmap-data/*.json`, ohne `public/` zu verschmutzen) mit 14 Layouts, Inline-Bearbeitung, CJK-IME-Schutz, Drag-and-drop, Suche, Formel-/Code-/Bild-/verschachtelten Kartenknoten, 8+ Import-/Exportformaten (JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io) sowie vorschaugenauen Exporten als SVG, PNG, transparentes PNG, JPG, PDF, Vektor-PDF und Offline-HTML mit eingebetteten Schriften.
- **Einheitliches konfigurierbares Wasserzeichen (`watermark`)**:
  - Ein gemeinsamer Wasserzeichen-Kernel (`lib/watermark.ts`) mit Unterstützung für `title`, `description`, `color` / `darkColor`, `opacity` / `darkOpacity`, `angle`, `titleFont` / `descriptionFont`, `layout` (`auto` / `center` / `tile`) und Schaltern pro Ziel; genutzt in `/print/`-Vorschau und PDF, Live-MindMap-Ansichten, SVG/PNG/JPG/PDF-Exporten und Offline-HTML (einschließlich des SVG-Exports im Viewer), mit seitenweisem Opt-out über `watermark: false`.
- **30 Framework-freie Kit-Komponenten und beliebige Container-Verschachtelung**:
  - 30 MDX-Komponenten aus `starlight-theme-folio/kit`: `RichTable`, `Row`, `Cell`, `Columns`, `Column`, `Callout`, `Card`, `MindMap`, `SelectDropdown` (fix positioniertes Menü mit automatischem Hochklappen und Icon-only-Modus), `Tabs`, `TabItem` (Direktverlinkung per URL-`#hash` und Benachrichtigungen zu versteckten Containern über `folio:container-reveal`), `Steps`, `FileTree`, `CardGrid`, `CodeBlock` (einzeln, mit mehreren Tabs, `compact`), `Timeline`, `Accordion`, `AccordionItem` (mit bereichsgebundenem verschachteltem `exclusive`), `Preview`, `PropsTable`, `Badge` (einschließlich `variant="ink"`), `Kbd`, `Icon`, `LinkCard`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo`, `EncryptedContent` und `McpExample`.
  - Vereinheitlichter Wiedereintritt von `.folio-prose-slot`, isolierte Tönungen `--folio-cell-bg` und `--folio-surface-bg` sowie flüssige Popover-Bewegung auf der ganzen Site (`lib/popover-manager.ts`, null native `<select>`-Elemente).
- **Markdown-Erweiterungen und intelligente Tabellen**:
  - Reine HAST-Block-DSL ```` ```table ```` (`remark-table`), intelligentes Tabellenlayout (`rehype-table-layout` mit `.folio-table-wrap`, Anpassungs-, Fest- und Dichtemodus, `<wbr>`-Umbruchhinweisen und `rowspan`-Ausrichtung), `remark-includes`, 8-Farben-Markierer (`remark-marker` mit semantischen Aliasen), Touch-/Tastatur-fähiges `remark-abbreviations`, `remark-code-tabs`, `rehype-image-zoom`, `rehype-figure-math`, `remark-mermaid`, `rehype-card-grid` und `rehype-image-attrs`.
  - Der Standardwert von `perf.katexOutput` wurde auf nativem `"mathml"` ohne JS umgestellt, mit gebündeltem `Latin Modern Math`-WOFF2 (`styles/mathml.css`) und Pagefind-Ausschluss von `.katex-mathml` / `math annotation`.
- **Navigation, Auffindbarkeit und Druck**:
  - Optionale chronologische `/archives`-Zeitachsen, Themenseiten `/tags` und `/tags/[tag]`, `PostRows` mit fixierten Datumsangaben und vertikalen Trennlinien, mehrstufige `/categories` mit `onUncategorized`-Prüfungen zur Build-Zeit, sprachisolierte Pagefind-1.6-`/search`, zweisprachige `/about`-Präsentation sowie 404-URL-Vorhersage (`lib/url-prediction.ts`) mit konfidenzabhängigen `ink`-Badges „Beste Übereinstimmung“ und `pathAliases`.
  - `<details data-answer>`-Faltung, 3-Zustands-Steuerelemente in der Kopfzeile, Anhänge am Seitenende und eigenständiger White-Paper-Export `/print/[...slug]` mit sofortigem Bild-Decoding (`waitForPrintImages`), vollbreiten Drucktabellen, dreistufiger Druckbildgröße (`compact` / `auto` / `full`) und Routenkonfliktschutz.
- **SEO, GEO, MCP, einmalige Umami-Analytics und Qualitätsgates**:
  - Standardmäßig aktives Head-SEO, JSON-LD, `/robots.txt`, `/rss.xml` und optionales `/raw/[...id].md` (mit abhängigkeitsfreier MDX-zu-Markdown-Degradation über `build/mdx-degrade.ts` für `/raw`, `llms*.txt` und MCP), geteilte „KI fragen“-Menüs in PageTitle, `llms.txt`-Suiten, MCP-Korpus-Generatoren (`catalog.js` / `bodies.js`) mit 12-Plattform-Self-Hosting-Anleitung und AI/MCP-Guards für geschützte Inhalte (`lib/ai-prompts.ts`).
  - `footer.analytics` mit einmaliger Umami-Statistik beim Seitenaufruf (`cacheTtlMs: 0`, kein Hintergrund-Polling, Anzeige von `Views` und `Online`-Besuchern der letzten Stunde), gemeinsam genutztes `scheduleFolioAnalytics` in `Footer.astro` und `FullscreenShell.astro`, Meldung virtueller Seitenaufrufe (`trackFolioPageview` an Abfrageänderungen der MindMap-Werkbank gekoppelt) und Unterdrückung über `localStorage["umami.disabled"] === "1"`.
  - Gestufte CDN-Header `public/_headers` und 6-stufiges `check:docs` (`check:i18n`, `check:cjk`, `check:answers`, `check:icons` über 90 SVGs, `check:select` und `check:desc`), verankert in `AGENTS.md`.

### Geändert

- **Standardschriften und Unicode-Isolierung**: CJK standardmäßig auf `hei` (Heiti) und Latein auf `mono` (Monospace) über explizite Standard-IDs; strikte `LATIN_UNICODE_RANGE`-Isolierung für alle lateinischen Schnitte und Umstellung aller 4 CJK-WebFonts (`wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) auf bedarfsgesteuerte, mit `cn-font-split` geschnittene CDN-Stylesheets (keine externen Schriftanfragen beim ersten Laden).
- **Benutzerdefinierte Dropdowns und vereinheitlichter Aktiv-Indikator**: Der native `<select>`-Sprachumschalter von Starlight wurde durch ein benutzerdefiniertes `LanguageSelect`-Dropdown im Icon-only-Modus ersetzt; `ThemeSelect`, `LanguageSelect`, `SelectDropdown` und die ReaderPrefs-Auswahlen laufen auf der gemeinsamen linken Akzentleiste `.folio-menu-option` zusammen.
- **Mobiles Drawer, Karten, Paginierung und verwandte Beiträge**: `<50rem`-Mobile-Drawer über `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` neu geschrieben (`data-folio-mobile-nav="open"` + `inert` auf `.main-frame`), `CardGrid` und `/categories` auf spaltenadaptive Mehrspalten-Layouts umgestellt (`column-count: 2/3`), `Pagination` und `RelatedPosts` auf einzeln gerahmte 2-Spalten-Raster mit hybridem IDF-Scoring und Höhenpaarung zur Build-Zeit aufgewertet und die standardmäßige Footer-Zuordnung auf `Starlight Folio` mit X-Unterstützung umgestellt.
- **Dokumentation und Positionierung**: READMEs, Paketbeschreibung, `/about` und Startseite auf Papier-und-Tinte-Lesen im Verbund mit einem leistungsstarken Starlight-Dokumentationsframework ausgerichtet; alte Roadmap-Entwürfe nach der Migration dauerhafter Verträge in Subsystem- und Referenzdokumentation entfernt.

### Behoben

- **BlockTOC und View Transitions**: 5 `BlockToc`-Probleme behoben (Standard-Tiefenausrichtung der Überschriften auf H2–H4, Führungslinien für Ebenensprünge, aktives Scroll-Tracking, Faltzustand-Persistenz und ClientRouter-Aufräumen), seiteninterne Duplikat-Guards für `view-transition-name` in `CategoryCard` und `PostRows` ergänzt, die Schriftattribute `data-folio-default-*` / `data-folio-valid-*` über `astro:before-swap` synchronisiert und `dataset`-Schlüssel statischer 404 mit Bindestrich plus Ziffer korrigiert.
- **Druck, Tabellen und verschachtelte Container**: Tabellen in der Druckvorschau auf volle Breite erzwungen, `rowspan`-Kollaps in `rehype-table-layout` behoben, die vertikale Gutter-Position der Druck-Zeitachse kalibriert (`left: 0.25rem`), `[hidden]` auf `.folio-prefs-section` und `.print-control` berücksichtigt, veraltetes `.is-active` an `.print-answers-appendix` entfernt, Mermaid-Rendering in versteckten Tabs über `folio:container-reveal` behoben und den Scope-Bleed verschachtelter `<Accordion exclusive>` behoben.
- **Toolbar-Symbole und Assets**: konkurrierende Spezifitäts-Überschreibungen von `.folio-code-toolbtn svg` entfernt, Doppelklick-Blockade beim `Mermaid`-Kopieren mit `WeakMap`-Timern behoben, `EncryptedContent` um `Icon.eyeOff` + `aria-pressed` ergänzt, Vites `assetsInlineLimit` so abgesichert, dass SVG-Sprites nie in `data:`-URIs eingebettet werden, und Laufzeitabhängigkeiten (`shiki`, `fflate`, `hast-*`, `unist-*`) explizit deklariert.

### Inkompatible Änderungen

- **Sauberer `--folio-*`-Namensraum und Plattformbasis**: setzt Astro 7 (`>=7.0.0 <8`), `@astrojs/starlight >=0.43.0 <1`, `scopedStyleStrategy: "where"` voraus und verwendet `--folio-*` / `folio-*` / `data-folio-*`-Bezeichner in allen Styles, Attributen und Speicherschlüsseln.
- **`perf.prosePatch` und strikte Schriftvalidierung**: nutzt `perf.prosePatch` (`"off" | "warn" | "apply"`, Standard `"warn"`), und benutzerdefinierte, nicht eingebaute `fonts`-Familien werfen beim Start einen Fehler, sofern kein `woff2` oder `stylesheet` angegeben ist.
- **Optionales `printable`-Schema und natives `footer.analytics`**: `folioSchema` definiert `printable: z.boolean().optional()`, sodass nur explizites `printable: false` oder `copyable: false` die AI/MCP-Guards für geschützte Inhalte auslöst; `footer.analytics` ersetzt benutzerdefinierte `Footer`-Wrapper für Umami-Tracking.

### Migrationshinweise

1. Stellen Sie sicher, dass `astro.config.mjs` `scopedStyleStrategy: "where"` und `markdown: { processor: unified({}) }` setzt, wenn Sie die Folio-Markdown-Plugins verwenden.
2. Stellen Sie sicher, dass `src/content.config.ts` das Starlight-Schema mit `docsSchema({ extend: folioSchema })` erweitert.
3. Verschieben Sie jede benutzerdefinierte Umami-`Footer`-Wrapper-Konfiguration (`websiteId`, `shareUrl`, `scripts`) in `folio({ footer: { analytics } })`.
4. Stellen Sie sicher, dass benutzerdefinierte WebFont-Einträge in `fonts` `woff2` oder `stylesheet` enthalten, und setzen Sie `fonts.default` explizit, wenn Sie Songti + Serif statt Heiti + Monospace bevorzugen.
5. Aktualisieren Sie alte Links auf `/docs/roadmap/` auf `/changelog/` oder `/docs/subsystems/`.

### Verwandte Dokumentation

- [Installation und Schema-Einrichtung](/de/docs/user/installation/)
- [Optionsreferenz](/de/getting-started/configuration/)
- [Design-Tokens](/de/docs/reference/tokens/)
- [Subsystem-Verträge](/de/docs/subsystems/)
- [Repository-Übersicht](/de/docs/develop/repo-map/)
- [Verifikation und Benchmarks](/de/docs/develop/testing/)
- [MCP-Self-Hosting-Anleitung (12 Plattformen)](/de/docs/user/mcp-deployment/)

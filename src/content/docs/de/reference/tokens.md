---
title: Design-Tokens
description: "Auf einer visuellen Grundlage aus Papier und Tinte sind jede Farbe, jeder Radius, jede Übergangskurve und die Höhe der Steuerelemente als CSS-Variablen unter dem Präfix --folio- verfügbar. Überschreiben Sie Variablen statt Selektoren."
pubDatetime: 2026-12-27T00:00:00Z
tags: [Referenz, tokens]
printable: true
---

## Farbe

| Variable | Zweck | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | Seitenhintergrund | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | Hintergrund für Karten, Panels und Codeblöcke | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | Primärtext | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | Sekundärtext | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | Rahmen und Trennlinien | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | Links, aktuelles Element, Hervorhebung | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | Text auf der Akzentfarbe | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

Die vier Akzentschemata werden über `html[data-theme]` umgeschaltet und auf `--sl-color-*` abgebildet; die drei hellen Schemata teilen `html[data-mode="light"]`, damit Scrollbalken, Navigationsflächen und Hintergründe von Inline-Code durchgehend hell bleiben. Der dunkle Modus definiert zusätzlich acht halbtransparente Marker-Tokens (`--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}`) sowie eine kontrastreiche `::selection`-Färbung (im hellen Modus durch pastellige Markertöne ergänzt).

## Radius, Übergangskurven und Größen

| Variable | Standard | Zweck |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | Inline-Code, kbd |
| `--folio-radius-sm` | `6px` | Schaltflächen, Eingabefelder, Menüpunkte |
| `--folio-radius-md` | `8px` | Karten, Dropdown-Panels, Tabellen |
| `--folio-radius-lg` | `12px` | Große Karten, Antwortblöcke |
| `--folio-radius-xl` | `16px` | Popover-Panels und große Rahmen |
| `--folio-radius-full` | `9999px` | Pillen-Badges und runde Senden-Schaltflächen |
| `--folio-radius-control` | `8px` | Gemeinsamer Radius der Header-Steuerelemente (ReaderPrefs, ThemeSelect, LanguageSelect, Search, Drawer) |
| `--folio-radius-menu` | `8px` | Radius der Dropdown-Menüfläche |
| `--folio-radius-menu-item` | `6px` | Radius verschachtelter Menüpunkte in 8px-Menüs |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Öffnungs- und Gleitübergänge |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Symmetrische Umschaltübergänge |
| `--folio-ctrl-h` | `2.25rem` (`1.875rem` auf Mobilgeräten) | Gemeinsame Höhe der Header-Steuerelemente |
| `--folio-doc-font-size` | `12pt` | Stufe der Fließtext-Schriftgröße |
| `--folio-doc-line-height` | `2.05` | Standard-Zeilenhöhe des Fließtexts |
| `--folio-doc-block-gap` | `1.3em` | Stufe des Absatzabstands (Preset-Index `5`) |

## Schatten, Pillenrahmen und Hover-Effekt für Textlinks

Pillen und Karten teilen sich einen Satz von Papier-und-Tinte-Schatten-Tokens, definiert auf `:root` (dunkel als Standard) und `:root[data-mode="light"]`:

| Variable | Dunkel als Standard (`:root`) | Helle Schemata (`:root[data-mode="light"]`) | Zweck |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)` (aus der hellen Graustufenskala abgeleitet) | Rahmenfarbe für Pillen und Kategoriekarten (Kacheln von `CategoryCard`, Tag-Kapseln) |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | Leichter Schatten für Pillen und Schaltflächen: eigenständige Schaltflächen (`.folio-q-btn`), `ButtonGroup` (`.folio-btn-group`) und Kategoriekapseln |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)` (erbt die helle Überschreibung) | Alias für die Erhebung von Kartenflächen, gemeinsam von Kartencontainern und einklappbaren Blöcken genutzt |

`--folio-card-shadow` gilt für:

- Kit-Karten und Container: `.folio-card` (`Card`, `LayerCard` usw.), Link-Karten (`a.folio-github-card`, `a.folio-bili-card` sowie `.sl-link-card` von `LinkCard`), Akkordeoneinträge `.kit-accordion-item`, Kartenflächen sowie Kacheln von `CategoryCard` / `CategorySubTree`.
- Hinweisboxen und einklappbare Antworten: `.folio-callout` in `styles/callout.css` (neben den `aside`-Hinweisen von Starlight) und Antwortblöcke in `styles/answers.css`.
- Inhaltslisten und Navigationskarten: Zeilenkarten in `PostRows.astro`, Vor-/Zurück-Paginierung `.pagination-links` (`styles/chrome.css`), Panel für verwandte Beiträge `.folio-related__card` (`RelatedPosts.astro`) und die Kachel der 404-Kategorierasterung `.folio-404-cats__grid-card`.
- Innerhalb von `ButtonGroup` wird der eigene Schatten jeder Kind-Schaltfläche ausdrücklich entfernt (`box-shadow: none !important`), sodass nur der äußere Gruppenrahmen `--folio-pill-shadow` wirft.
- **Druck entfernt alle Schatten**: unter `@media print` erzwingen `.folio-card`, `.folio-callout`, `.kit-accordion-item`, die Link-Karten, Antwortblöcke, `.folio-q-btn` und `.folio-btn-group`, `.pagination-links`, `.folio-related__card`, `.folio-404-cats__grid-card` sowie Tabellenumschlinger `.folio-table-box` allesamt `box-shadow: none !important`.

Konvention für den Hover-Effekt bei Textlinks (`styles/chrome.css`): Text-Navigations- und Inhaltsverzeichnis-Links erhalten bei `:hover` die Akzentfarbe `color: var(--sl-color-text-accent)` plus eine gestrichelte Unterstreichung `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px` bei `transparent`em Hintergrund.

- Abgedeckte Selektoren: `.folio-site-nav a`, `.sidebar-content a`, nicht aktive `.folio-toc-item` und `.folio-htoc-list a`, `a.folio-footer-link`, `a.folio-footer-brand`.
- Kartenartige Links (verwandte Beiträge `.folio-related__link`, 404-Kategorien `.folio-404-cats__link`) setzen dieselbe gestrichelte Unterstreichung (Versatz 4px) nur auf den inneren Textknoten `.folio-related__name` / `.folio-404-cats__name`, nie auf den äußeren Kartenrahmen.
- **Ausnahmen**: Links zur aktuellen Seite (`[aria-current="page"]` oder `.current`), aktive Inhaltsverzeichnis-Einträge (`[data-folio-active="true"]` / `[aria-current="true"]`), Schaltflächen und Icon-Schaltflächen, Pillen/Badges sowie Inline-Icon-Links erhalten diesen Text-Hover-Effekt nicht. Passen Sie ihn über Farb-Tokens wie `--folio-accent` an, ohne den gemeinsamen gestrichelten Stil oder den Versatz von 4px zu brechen.

## Illustrationen

| Variable | Standard | Zweck |
| --- | --- | --- |
| `--art-field` | Akzentfamilie der Karte | Vollflächiges Farbfeld, im dunklen Modus um 8–12 Helligkeitspunkte abgedunkelt |
| `--art-carrier` | `#faf9f5` | Elfenbeinfarbene Trägerform (55–80 % der Canvas-Fläche) |
| `--art-ink` | `#141413` | Fast schwarze Striche und gefüllte Punkte |

Illustrationen folgen einer dreischichtigen geometrischen Konvention: einem vollflächigen `--art-field`-Hintergrund, einer elfenbeinfarbenen `--art-carrier`-Form und fast schwarzer `--art-ink`-Linienführung, ausschließlich aus den Grundformen `path`, `rect` und `circle` in drei Strichstärken aufgebaut. Alle Füllungen und Striche sind an `var(--art-*)` gebunden, sodass sich der dunkle Modus automatisch anpasst.

## Schriften

| Variable | Zweck |
| --- | --- |
| `--folio-font-cjk` | Aktiver chinesischer Schriftstapel |
| `--folio-font-latin` | Aktiver westlicher Schriftstapel (strenge Isolierung über lateinischen `unicode-range`, ohne generisches Familien-Schlüsselwort) |
| `--folio-font-mono` | Monospace-Stapel, fest für Code und kbd |
| `--sl-font` | Kombinierter Wert: `var(--folio-font-latin), var(--folio-font-cjk), generic fallback` (generischer Fallback) |
| `--folio-print-font-body` | Typografische Rolle des Fließtexts in der Druckansicht (aus den aktuellen Schrifteinstellungen abgeleitet) |
| `--folio-print-font-heading` | Typografische Rolle der Überschriften in der Druckansicht |
| `--folio-print-font-ui` | Typografische Rolle für Werkzeugleiste, Steuerelemente und Metadaten in der Druckansicht |
| `--folio-print-font-mono` | Monospace-Rolle für Codeblöcke und `<kbd>` in der Druckansicht |

## Zustandsattribute

| Attribut | Werte | Wirkung |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | Wählt die Palette |
| `html[data-mode]` | `light` / `dark` | Abgeleitete Semantik; Komponenten dürfen sie nicht fest verdrahten |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | Spaltenlayout |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | Sichtbarkeit von Titel und Titelbildbanner |
| `html[data-folio-width]` | `wide` / `full` | Inhaltsbreite |
| `html[data-folio-columns]` | `left right` / `left` / `right` / leer | Aktuell sichtbare Seitenpalten |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / leer | Ausgeblendete Spalten, die Rasterplatz reservieren |
| `html[data-folio-drawer]` | `yes` | Aktiviert die native Desktop-Popover-Schublade, wenn die Seitenleiste ausgeblendet ist |
| `html[data-folio-mobile-nav]` | `open` | Offener Zustand der mobilen Schublade (`<50rem`), umgeht Eigenheiten des iOS-Safari-Popovers |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | Drei-Zustands-Anzeigemodus für Tabellen im Fließtext (Standard `wrap`) |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | Chinesische Schrift, 12 Auswahlen (Standard `hei`) |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | Westliche Schrift, 8 Auswahlen (Standard `mono`) |
| `html.answers-hidden` | boolesche Klasse | Blendet Antwortinhalte aus |
| `html.folio-sidebar-collapsed` | boolesche Klasse | Eingeklappter Zustand der Desktop-Seitenleiste |

## Speicherschlüssel

| Schlüssel | Werte | Zweck |
| --- | --- | --- |
| `folio-theme` | wie `data-theme`, zusätzlich `system` | Theme-Auswahl |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | Spaltenlayout |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | Sichtbarkeit des Header-Bereichs |
| `folio-reader-width` | `default` / `wide` / `full` | Inhaltsbreite |
| `folio-reader-font` | `0`–`9` | Index der Schriftgrößen-Voreinstellung |
| `folio-reader-gap` | `0`–`9` | Index der Absatzabstands-Voreinstellung (Standard `5` = `1.3em`) |
| `folio-table-mode` | `wrap` / `full` / `scroll` | Tabellen-Anzeigemodus (anpassen und umbrechen / strecken / horizontal scrollen) |
| `folio-font-cjk` | Schrift-ID | Auswahl der chinesischen Schrift |
| `folio-font-latin` | Schrift-ID | Auswahl der westlichen Schrift |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | Standardzustand der Antworten |
| `folio-print-auto-mcq` | `0` / `1` | Automatische Gruppierung objektiver Fragen in einer Tabelle |
| `folio-print-table-pairs` | `1`–`5` | Anzahl nebeneinanderliegender Tabellenspaltenpaare |
| `folio-print-img-size` | `compact` / `auto` / `full` | Dreistufige Bildgrößen-Einstellung für den Druck |
| `folio-sidebar-collapsed` | `0` / `1` | Einstellung für eingeklappte Seitenleiste |
| `folio-toc-folded` | `0` / `1` | Einstellung für eingeklapptes Inhaltsverzeichnis in der rechten Spalte |
| `folio-search-back` | URL (`sessionStorage`) | Die Header-Suche springt zum letzten Ergebnis zurück |
| `folio-lang` | Locale-Code (z. B. `en` / `zh`) | Spracheinstellung (nur bei ausdrücklicher Auswahl gespeichert) |
| `umami.disabled` | `"1"` | Deaktiviert beide Umami-Tracking-Skripte im Footer und Anfragen an die Teilen-API |

Schlüsselnamen sind nach der Veröffentlichung ein öffentlicher Vertrag; eine Umbenennung erfordert einen Migrationshinweis.

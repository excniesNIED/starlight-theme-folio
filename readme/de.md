<p align="center">
  <img src="./assets/cover.png" alt="Editoriale Titelillustration von Folio" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <a href="zh-CN.md">简体中文</a> | <a href="zh-TW.md">繁體中文</a> | <a href="fr.md">Français</a> | <a href="es.md">Español</a> | <a href="pt.md">Português</a> | <a href="ru.md">Русский</a> | <strong>Deutsch</strong> | <a href="ja.md">日本語</a> | <a href="ko.md">한국어</a>
</p>

> Ein Lese-Theme im Papier-und-Tinte-Stil und ein leistungsstarkes Dokumentations-Framework für Astro Starlight. Vier Papierpaletten, getrennte CJK- und lateinische Schriften, Mathematik ohne JavaScript, Weißdruck, ein reines SVG-MindMap-Werkzeug und 37 Framework-unabhängige MDX-Komponenten.

Eine Folio-Website verbindet eine Oberfläche in zehn Sprachen mit dem Plugin-Modell von Starlight. Live-Demo: [folio.hxcn.dev](https://folio.hxcn.dev/) ｜ Paketquelltext: [packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md).

## Funktionen

- **Vier Papierpaletten und 12 Code-Themes ohne JavaScript**: Graue, grüne, cremefarbene und dunkle Farbschemata folgen der Systemeinstellung oder einer manuellen Auswahl, mit einem unterbrechbaren 420ms-Farbübergang. Die Code-Hervorhebung bringt 12 Shiki-Themes mit, die über CSS-Variablen ohne Neurendern der Seite wechseln, dazu einen geteilten Kopierbutton für reinen Text und formatierte Word/RTF-Ausgabe.
- **Getrennte Schriften, Lesereinstellungen und Mathematik ohne JavaScript**: 12 CJK- und 8 lateinische Schrift-Presets laden über `unicode-range`, mit System-Fallbacks für Japanisch, Koreanisch und Traditionelles Chinesisch. Leser passen Spalten, Inhaltsbreite, Schriftgröße, Abstände und 3-Zustands-Tabellen an; Formeln werden in natives MathML mit einer gebündelten Mathematik-Schrift übersetzt, ohne clientseitiges KaTeX-Skript.
- **Kategoriebäume, Suche, Archive und Tags**: Bis zu drei Kategoriestufen mit einer Guard-Prüfung für unkategorisierte Seiten zur Build-Zeit, Mehrfach-Board-Gruppierung über `categories.groups` und Schnelleinträge über `links`. Die eigenständige Seite `/search` läuft mit Pagefind 1.6 mit sprachisolierten Indizes, rekursiven Kategoriefiltern und Schutz vor veralteten Ergebnissen; `/archives` und `/tags` sind optional und sprachisoliert.
- **Eingeklappte Antworten, Weißdruck und einheitliche Wasserzeichen**: `<details data-answer>`-Blöcke sind standardmäßig eingeklappt und öffnen sich über einen Schalter in der Kopfzeile, mit einer Übersichtstabelle am Seitenende. Die optionale Hülle `/print/...` druckt Schwarz auf Weiß mit Tabellen über die volle Breite und drei Bildgrößen und teilt sich ein konfigurierbares Wasserzeichen mit MindMap-Vorschauen und Exporten.
- **Reine SVG-MindMap-Engine**: 14 Layouts rendern inline über ```` ```mindmap ````-Fences oder `<MindMap />`; eine optionale Vollbild-Arbeitsumgebung unter `/mindmap` bearbeitet, importiert und exportiert JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io, SVG, PNG, JPG, PDF sowie offline interaktives HTML mit eingebetteten Schriften und Wasserzeichen.
- **37 Framework-unabhängige Kit-Komponenten**: `AudioPlayer`, `FileTree` mit strukturierten Ordner- und Dateiknoten, `FuseButton` mit Countdown-Rückgängig-Funktion, `ButtonGroup`, `CopyPrompt`, `RichTable`, `Tabs`, `Callout` und weitere lassen sich direkt in MDX importieren und frei verschachteln. GFM, `RichTable` und die ```` ```table ````-DSL teilen sich einen gemeinsamen Algorithmus zur Spaltenbreitenberechnung, und jede Komponente fällt in `/raw`, `llms.txt` und MCP-Korpora auf reines Markdown zurück.
- **Oberfläche in zehn Sprachen**: Gebündelte Beschriftungswörterbücher decken Englisch, Vereinfachtes Chinesisch, Traditionelles Chinesisch, Französisch, Spanisch, Portugiesisch, Russisch, Deutsch, Japanisch und Koreanisch ab (223 Schlüssel pro Sprache mit übereinstimmenden Platzhaltern). Komponenten-Overrides, Vollbild-Hüllen und Routen wie `/search` und `/categories` lesen aus denselben Tabellen.
- **Steuerung für SEO, GEO, MCP und Leistung**: OG-Metadaten, JSON-LD, `/robots.txt` und `/rss.xml` sind standardmäßig aktiv; Markdown-Rohfassungen, das geteilte Menü „KI fragen“, `llms.txt`-Exporte und optionale `/mcp`-Werkzeuge sind optional. Schalter unter `perf.*` und `compat.*` steuern Renderkosten und Fallbacks für ältere Browser; optionale Umami-Zähler werden beim Einstieg einmalig abgerufen, ohne Polling.

## Schnellstart

Installieren Sie das Theme-Paket aus npm in einem Starlight-Projekt:

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

Binden Sie Folio im `plugins`-Array von Starlight ein (Folio ist ein Starlight-Plugin und keine eigenständige Astro-Integration auf oberster Ebene):

```ts
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "Docs",
      plugins: [folio()],
    }),
  ],
});
```

Erweitern Sie das Schema der Docs-Collection, damit die Frontmatter-Felder von Folio erhalten bleiben:

```ts
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { folioSchema } from "starlight-theme-folio/schema";

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: folioSchema }),
  }),
};
```

## Paket-Exporte

- `starlight-theme-folio`: Standardexport des Starlight-Plugins und gemeinsame Laufzeit-Helfer.
- `starlight-theme-folio/schema`: `folioSchema` als Frontmatter-Erweiterung für Starlight-Docs-Collections.
- `starlight-theme-folio/kit`: alle 37 MDX-Komponenten über einen einzigen Barrel-Export.
- `starlight-theme-folio/i18n`: die zehn Sprach-Beschriftungstabellen plus die Helfer `folioT` und `getFolioLabels`.
- `starlight-theme-folio/categories` und `starlight-theme-folio/locale`: Helfer für den Kategoriebaum und die Sprachauflösung, die von eigenen Seiten genutzt werden.
- `starlight-theme-folio/print` und `starlight-theme-folio/print.css`: eigenständige Exporte für die Weißdruck-Hülle.
- `starlight-theme-folio/build`: Build-Helfer für OG-Bilder, `llms.txt`, MCP-Korpora, SVG-Optimierung und CSS-Kompatibilität.

## Repository-Struktur

```text
.
├── packages/starlight-theme-folio/  # Publishable theme package (plugin, Kit, routes, styles, i18n)
├── src/                             # Ten-locale demo site content, config, and components
├── readme/                          # Translated README files and shared cover artwork
├── docs/                            # Contributor docs (Chinese primary with English mirrors)
├── scripts/                         # Pairing, typography, icon, select, and description gates
├── tests/                           # Node test files for pure logic modules
└── .changeset/                      # Changesets release entries for the theme package
```

## Dokumentation und Links

- Live-Demo-Website: [https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- Installationsanleitung: [docs/user/installation.en.md](../docs/user/installation.en.md)
- Konfigurationsanleitung: [docs/user/configuration.en.md](../docs/user/configuration.en.md)
- Referenz der Optionen: [docs/reference/options.en.md](../docs/reference/options.en.md)
- CSS-Tokens: [docs/reference/tokens.en.md](../docs/reference/tokens.en.md)
- Subsystem-Verträge: [docs/subsystems/index.en.md](../docs/subsystems/index.en.md)
- MCP-Bereitstellungsanleitung: [docs/user/mcp-deployment.en.md](../docs/user/mcp-deployment.en.md)
- Mitwirken und Release-Workflow: [CONTRIBUTING.md](../CONTRIBUTING.md)

## Status und Release

- Das Theme-Paket liegt unter `packages/starlight-theme-folio/` in der Version `0.1.0` vor und ist für sein erstes npm-Release vorbereitet.
- Releases laufen über Changesets (`.changeset/`) und `.github/workflows/release.yml` (manueller `workflow_dispatch`). `main` ist der Quell-Branch für Theme-Releases; `demo` enthält die Website der Demo in zehn Sprachen.
- Optionale Build-Peers (`satori`, `@resvg/resvg-js`, `sharp`, `svgo`) und der optionale MCP-Server-Peer (`@modelcontextprotocol/server`) müssen nur installiert werden, wenn Sie diese Funktionen aktivieren.

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](../LICENSE). Hinweise und Lizenzen zu Drittanbieter-Assets sind in [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md) aufgeführt.

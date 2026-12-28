<p align="center">
  <img src="./assets/cover.png" alt="Folio 編輯插畫風格封面" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <a href="zh-CN.md">简体中文</a> | <strong>繁體中文</strong> | <a href="fr.md">Français</a> | <a href="es.md">Español</a> | <a href="pt.md">Português</a> | <a href="ru.md">Русский</a> | <a href="de.md">Deutsch</a> | <a href="ja.md">日本語</a> | <a href="ko.md">한국어</a>
</p>

> 面向 Astro Starlight 的紙墨閱讀主題與高效能文件框架。四組紙墨配色、隔離載入的中西文字型、零 JS 公式、白紙列印、純 SVG 心智圖工作台，以及 37 個零框架 MDX 元件。

Folio 站點同時提供十語言介面與 Starlight 外掛機制。線上演示：[folio.hxcn.dev](https://folio.hxcn.dev/) ｜ 主題包原始碼：[packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md)。

## 功能概覽

- **四組紙墨配色與 12 套零 JS 程式碼主題**：灰、綠、米、深四組方案可跟隨系統或手動選擇，配色切換採用 420ms 可中斷掃屏過場。程式碼高亮內建 12 套 Shiki 主題，透過 CSS 變數切換而不重繪頁面，並提供支援純文字與保留格式 Word/RTF 輸出的分裂複製按鈕。
- **隔離字型、閱讀設定與零 JS 公式**：12 種中文字型與 8 種西文字型按 `unicode-range` 隔離載入，並為日語、韓語與繁體中文提供系統字型備援。讀者可以調整欄位、正文寬度、字級、間距與三態表格；公式在建置期編譯為原生 MathML，隨附數學字型，用戶端不載入 KaTeX 腳本。
- **分類樹、搜尋、歸檔與標籤**：分類最多支援三級，帶建置期未分類攔截、`categories.groups` 多版面分組和 `links` 快捷入口。獨立 `/search` 頁基於 Pagefind 1.6，索引按語言隔離，支援遞迴分類篩選與舊結果防覆蓋；`/archives` 與 `/tags` 按需開啟且嚴格按語言隔離。
- **折疊答案、白紙列印與統一浮水印**：`<details data-answer>` 預設折疊，可由頂欄開關展開，並在文末產生彙總表。按需開啟的 `/print/...` 獨立列印殼以黑字白紙輸出全寬表格與三檔圖幅，並與心智圖預覽和匯出共用一套可設定浮水印。
- **純 SVG 心智圖引擎**：14 種版型可透過 ```` ```mindmap ```` 圍欄或 `<MindMap />` 直接渲染，按需開啟的 `/mindmap` 全螢幕工作台支援編輯以及匯入匯出 JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io、SVG、PNG、JPG、PDF 與離線互動 HTML，並內嵌字型與浮水印。
- **37 個零框架 Kit 元件**：`AudioPlayer`、帶結構化目錄與檔案節點的 `FileTree`、支援倒數撤銷的 `FuseButton`、`ButtonGroup`、`CopyPrompt`、`RichTable`、`Tabs`、`Callout` 等元件可在 MDX 中直接匯入並自由巢狀。GFM、`RichTable` 與 ```` ```table ```` DSL 共用同一個欄寬求解器，所有元件在 `/raw`、`llms.txt` 與 MCP 語料中都會降階為純 Markdown。
- **十語言介面**：內建介面字典涵蓋英語、簡體中文、繁體中文、法語、西班牙語、葡萄牙語、俄語、德語、日語和韓語（每套 223 個鍵且預留位置參數一致）。元件覆寫、全螢幕殼以及 `/search`、`/categories` 等路由都讀取同一組文案表。
- **SEO、GEO、MCP 與效能開關**：預設開啟 OG 中繼資料、JSON-LD、`/robots.txt` 和 `/rss.xml`；原始 Markdown 鏡像、標題區“問問 AI”分裂選單、`llms.txt` 匯出與可選 `/mcp` 工具按需開啟。`perf.*` 與 `compat.*` 開關調節渲染開銷與舊瀏覽器備援，可選的 Umami 統計只在進入頁面時拉取一次，不做背景輪詢。

## 快速開始

在 Starlight 專案中從 npm 安裝主題套件：

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

把 Folio 掛載到 Starlight 的 `plugins` 陣列中（Folio 是 Starlight 外掛，不是 Astro 頂層整合）：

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

擴充文件集合 schema，保留 Folio 的 front matter 欄位：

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

## 套件匯出

- `starlight-theme-folio`：Starlight 外掛預設匯出與共用執行環境輔助函式。
- `starlight-theme-folio/schema`：用於 Starlight 文件集合的 `folioSchema` front matter 擴充。
- `starlight-theme-folio/kit`：從一個彙總入口匯出全部 37 個 MDX 元件。
- `starlight-theme-folio/i18n`：十套語言文案表，以及 `folioT` 和 `getFolioLabels` 輔助函式。
- `starlight-theme-folio/categories` 與 `starlight-theme-folio/locale`：自訂頁面使用的分類樹與語言解析輔助函式。
- `starlight-theme-folio/print` 與 `starlight-theme-folio/print.css`：獨立白紙列印殼的匯出。
- `starlight-theme-folio/build`：OG 圖片、`llms.txt`、MCP 語料、SVG 最佳化與 CSS 相容建置輔助函式。

## 儲存庫結構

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

## 文件與連結

- 線上演示站：[https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- 安裝指南：[docs/user/installation.md](../docs/user/installation.md)
- 設定指南：[docs/user/configuration.md](../docs/user/configuration.md)
- 選項參考：[docs/reference/options.md](../docs/reference/options.md)
- CSS 變數令牌：[docs/reference/tokens.md](../docs/reference/tokens.md)
- 子系統契約：[docs/subsystems/index.md](../docs/subsystems/index.md)
- MCP 部署指南：[docs/user/mcp-deployment.md](../docs/user/mcp-deployment.md)
- 貢獻與發布流程：[CONTRIBUTING.md](../CONTRIBUTING.md)

## 狀態與發布

- 主題套件位於 `packages/starlight-theme-folio/`，版本為 `0.1.0`，正在為首次發布到 npm 做準備。
- 發布透過 Changesets（`.changeset/`）和 `.github/workflows/release.yml`（手動 `workflow_dispatch` 觸發）執行。`main` 是主題發布的來源分支，`demo` 託管十語言演示站。
- 可選建置 peer 相依套件（`satori`、`@resvg/resvg-js`、`sharp`、`svgo`）與可選 MCP 服務 peer（`@modelcontextprotocol/server`）只在啟用對應功能時才需要安裝。

## 授權條款

採用 [MIT 授權條款](../LICENSE)發布。第三方資產的聲明與授權列在 [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md) 中。

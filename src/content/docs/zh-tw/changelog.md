---
title: 更新日誌
description: starlight-theme-folio 未發布階段的完整功能演進、破壞性變更、遷移說明與相關文件索引。
pubDatetime: 2026-12-01T00:00:00Z
tags: [更新日誌, 版本]
---

`starlight-theme-folio` 目前處於發布前階段（`0.1.0` 尚未發布至 npm），所有已落地的基線提取與持續演進統一彙整在 `[未發布]` 下。

## [未發布]

### 新增

- **獨立套件與紙墨配色系統**：
  - 抽出 `starlight-theme-folio` 獨立套件，提供 `.`、`./schema`、`./kit`、`./answers`、`./print`、`./categories`、`./locale`、`./i18n` 與 `./build` 子路徑匯出。
  - 內建灰、綠、米、深四套低疲勞紙墨方案（深炭暗色畫布 `#161512`、`theme-color: #1d1c18`）與 `system` 系統連動、對角線 View Transition 擦除動效，以及阻止 Starlight 雙態指令碼覆蓋主題的空 `ThemeProvider` 覆寫。
  - 提供 `ReaderPrefs` 閱讀設定面板（欄位佈局、正文寬度回收、頂欄區域開關、三態表格顯示、獨立中/西文字型、程式碼高亮主題、字級、正文 `2.05` 行距與預設 `1.3em` 區塊間距）及全套外殼覆寫（`Head`、`Header`、可摺疊 `Sidebar`、`PageFrame`、`MobileMenuToggle`、捲動零回流 `BlockToc` 與 `tocCompact`、`PageTitle` 視差封面、`MarkdownContent`、`ReaderTip`、`Pagination`、`RelatedPosts` 與 2×2 `Footer`）。
- **12 套零 JS Shiki 程式碼高亮主題與分裂複製按鈕**：
  - 新增語意化 Shiki 主題引擎（`styles/code-themes.css`），預設使用與 `palette.css` 對齊的 `folio` 主題，另內建 11 套精選 Shiki 程式碼高亮主題，在 `ThemeSelect` 與 `ReaderPrefs` 中以純 CSS 變數即時切換，零用戶端 JS 重繪。
  - 將 Expressive Code 複製控制項升級為分裂按鈕，支援在帶格式（Word/RTF 富文字）與純文字之間自由切換。
- **純 SVG 思維導圖引擎、`/mindmap` 全螢幕工作台與 `FullscreenShell`**：
  - 新增獨立全螢幕外殼元件 `components/FullscreenShell.astro` 及按需開啟的 `mindmap: true`（`/mindmap`）思維導圖工作台路由。
  - 建構純 SVG 思維導圖引擎（`lib/mindmap/`、`<MindMap />` 與純 HAST ```` ```mindmap ```` 圍籬，經記憶體內 Vite 中介軟體與 `outDir/mindmap-data/*.json` 輸出，零 `public/` 污染），內建 14 種佈局、節點內嵌編輯、中文輸入法防誤觸、拖曳、搜尋、公式/程式碼/圖片/巢狀子導圖節點、8+ 格式匯入匯出（JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io），以及內嵌字型與統一水印的保真 SVG、PNG、透明 PNG、JPG、PDF、向量 PDF 與離線互動 HTML 匯出。
- **統一可設定水印系統（`watermark`）**：
  - 抽取統一水印渲染核心（`lib/watermark.ts`），支援設定 `title`、`description`、`color` / `darkColor`、`opacity` / `darkOpacity`、`angle`、`titleFont` / `descriptionFont`、`layout`（`auto` / `center` / `tile`）及分目標開關，統一驅動 `/print/` 預覽與 PDF、思維導圖即時視埠、匯出 SVG/PNG/JPG/PDF 與離線 HTML（含 HTML 內匯出 SVG），單頁可透過 `watermark: false` 略過。
- **30 個零框架 Kit 元件與任意容器巢狀**：
  - 從 `starlight-theme-folio/kit` 全量匯出 30 個 MDX 元件：`RichTable`、`Row`、`Cell`、`Columns`、`Column`、`Callout`、`Card`、`MindMap`、`SelectDropdown`（固定視埠防裁切自動翻轉與純圖示模式）、`Tabs`、`TabItem`（支援 URL `#hash` 直達與 `folio:container-reveal` 隱藏容器顯隱通知）、`Steps`、`FileTree`、`CardGrid`、`CodeBlock`（單區塊、多標籤頁、`compact`）、`Timeline`、`Accordion`、`AccordionItem`（支援巢狀作用域互斥 `exclusive`）、`Preview`、`PropsTable`、`Badge`（含 `variant="ink"` 高對比墨色膠囊）、`Kbd`、`Icon`、`LinkCard`、`GitHubCard`、`BilibiliCard`、`BilibiliVideo`、`YouTubeVideo`、`EncryptedContent` 與 `McpExample`。
  - 統一 `.folio-prose-slot` 正文重入、`--folio-cell-bg` 與 `--folio-surface-bg` 巢狀表面色隔離，以及全站彈出層平滑位姿過渡（`lib/popover-manager.ts`，全站零原生 `<select>`）。
- **Markdown 擴充與智慧表格**：
  - 新增純 HAST ```` ```table ```` 區塊級表格 DSL（`remark-table`）、智慧表格排版（`rehype-table-layout` 的 `.folio-table-wrap`、緊湊/定寬/密集分檔、`<wbr>` 軟斷點與 `rowspan` 對齊）、`remark-includes`、八色螢光高亮（`remark-marker` 與語意別名）、觸控/鍵盤可達 `remark-abbreviations`、`remark-code-tabs`、`rehype-image-zoom`、`rehype-figure-math`、`remark-mermaid`、`rehype-card-grid` 與 `rehype-image-attrs`。
  - 將 `perf.katexOutput` 預設值切換為零 JS 原生 `"mathml"`，內建 `Latin Modern Math` WOFF2（`styles/mathml.css`），並在 Pagefind 預設排除 `.katex-mathml` 與 `math annotation`。
- **導覽、內容探索與白紙列印**：
  - 新增按需開啟的 `/archives` 時間歸檔、`/tags` 與 `/tags/[tag]` 標籤頁、`PostRows` 固定日期與垂直分隔線列表、多層 `/categories` 與建置期 `onUncategorized` 校驗、按語系隔離的 Pagefind 1.6 `/search`、雙語 `/about` 關於頁，以及 404 URL 強預測（`lib/url-prediction.ts`、「最可能」`ink` 徽章與 `pathAliases`）。
  - 建構 `<details data-answer>` 摺疊答案、頂欄三態開關、文末參考答案彙整，以及具備列印前自動圖片解碼等待（`waitForPrintImages`）、全寬列印表格、三檔列印圖幅（`compact` / `auto` / `full`）與路由衝突偵測的獨立白紙列印外殼 `/print/[...slug]`。
- **SEO、GEO、MCP、入頁單次 Umami 統計與六條品質閘門**：
  - 預設啟用 Head SEO、JSON-LD、`/robots.txt` 與 `/rss.xml`；按需開啟 `/raw/[...id].md`（內建零依賴 `build/mdx-degrade.ts` 將 `.mdx` 元件降級為標準 Markdown 並複用於 `llms*.txt` 與 MCP）、標題區「問問 AI」分裂選單、`llms.txt` 系列、搭配 12 平台自建指南的 MCP 語料（`catalog.js` / `bodies.js`）與受保護正文 AI/MCP 提示詞守衛（`lib/ai-prompts.ts`）。
  - 新增 `footer.analytics`，支援入頁單次取得 Umami 統計（`cacheTtlMs: 0`，無背景定時輪詢，顯示「瀏覽量」與「線上」近一小時訪客）、`Footer.astro` 與 `FullscreenShell.astro` 共用 `scheduleFolioAnalytics` 閒置注入、`trackFolioPageview` 虛擬頁面瀏覽回報（已接入思維導圖工作台）以及 `localStorage["umami.disabled"] === "1"` 靜默退出。
  - 新增分層 CDN 快取標頭 `public/_headers`，並在 `AGENTS.md` 固化文件與排版規範，搭配六條 `check:docs` 閘門（`check:i18n`、`check:cjk`、`check:answers`、覆蓋 90 枚 SVG 的 `check:icons`、`check:select` 與 `check:desc`）。

### 變更

- **預設字型與碼位隔離**：預設中文設為 `hei`（黑體）、預設西文設為 `mono`（等寬），透過顯式預設欄位解析；全部西文字型嚴格限定 `LATIN_UNICODE_RANGE` 碼位隔離，四款中文 WebFont（`wen-kai`、`zhi-song`、`xi-hei`、`maple-cn`）採用按需 `cn-font-split` 切片樣式表，首屏零外部字型請求。
- **自訂下拉選單與統一啟用導軌**：以純圖示自訂下拉選單覆寫 `LanguageSelect`，並與 `ThemeSelect`、`SelectDropdown` 及閱讀設定選單共用 `.folio-menu-option` 左側主題色導軌。
- **行動抽屜、卡片、分頁與相關推薦**：透過 `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` 重寫 `<50rem` 窄螢幕抽屜（`data-folio-mobile-nav="open"` + `.main-frame` `inert`），將 `CardGrid` 與 `/categories` 升級為欄式自適應多欄佈局（`column-count: 2/3`），將 `Pagination` 與 `RelatedPosts` 升級為單外框雙欄格線（混合 IDF 評分 + 建置期高度配對），頁尾預設歸屬改為 `Starlight Folio` 並新增 X 社群入口。
- **文件體系與產品定位**：圍繞「紙墨配色、長文閱讀體驗與高效能文件框架」統一更新 README、套件描述、關於頁與首頁內容；在完成契約遷移後移除早期路線圖草稿。

### 修正

- **BlockTOC 與 View Transition**：集中修正 5 項 `BlockToc` 缺陷（預設覆蓋 H2–H4 標題層級、跳級引導線、捲動區間高亮、摺疊狀態持久化與 ClientRouter 轉場清理），在 `CategoryCard` 與 `PostRows` 引入頁內重複 `view-transition-name` 守衛，在 `astro:before-swap` 同步拷貝字型屬性，並修正靜態 404 連字號接數字 `dataset` 鍵名失效問題。
- **列印、表格與巢狀容器**：強制列印預覽表格全寬顯示，修正 `rehype-table-layout` 在 `rowspan` 合併列時的欄寬塌陷，校準列印時間軸左側標尺位置（`left: 0.25rem`），補齊 `.folio-prefs-section[hidden]` 與 `.print-control[hidden]` 顯隱規則，移除 `.print-answers-appendix` 廢棄的 `.is-active` 類別，透過 `folio:container-reveal` 修正隱藏標籤頁內的 Mermaid 渲染，並修正巢狀 `<Accordion exclusive>` 的互斥作用域串擾。
- **工具列圖示與資源封裝**：清理 `.folio-code-toolbtn svg` 競爭性顯示規則，以 `WeakMap` 計時器修正 `Mermaid` 複製按鈕雙擊卡死，為 `EncryptedContent` 補齊 `Icon.eyeOff` 與 `aria-pressed`，限制 Vite `assetsInlineLimit` 防止 SVG sprite 被內聯為 `data:` URI，並顯式宣告執行期依賴（`shiki`、`fflate`、`hast-*`、`unist-*`）。

### 破壞性變更

- **全新 `--folio-*` 命名空間與平台基線**：要求 Astro 7（`>=7.0.0 <8`）、`@astrojs/starlight >=0.43.0 <1` 並開啟 `scopedStyleStrategy: "where"`，全倉樣式、DOM 屬性與儲存鍵統一使用 `--folio-*` / `folio-*` / `data-folio-*`。
- **`perf.prosePatch` 與字型強校驗**：統一使用 `perf.prosePatch`（`"off" | "warn" | "apply"`，預設 `"warn"`）；在 `fonts` 宣告非內建 WebFont `family` 時必須提供 `woff2` 或 `stylesheet`，否則啟動期立即報錯。
- **`printable` 可選語意與原生 `footer.analytics`**：`folioSchema` 將 `printable` 設為 `z.boolean().optional()`，確保僅顯式 `printable: false` 或 `copyable: false` 觸發受保護內容 AI/MCP 守衛；`footer.analytics` 取代消費端包裝 `Footer` 的舊方案。

### 遷移說明

1. 確認 `astro.config.mjs` 已開啟 `scopedStyleStrategy: "where"`，並在啟用 Folio Markdown 外掛時設定 `markdown: { processor: unified({}) }`。
2. 確認 `src/content.config.ts` 使用 `docsSchema({ extend: folioSchema })` 擴充內容集合校驗。
3. 將原自訂 `Footer` 包裝中的 Umami 設定（`websiteId`、`shareUrl`、`scripts`）遷入 `folio({ footer: { analytics } })`。
4. 若在 `fonts` 中註冊自訂中/西文 WebFont，請提供 `woff2` 或 `stylesheet`；若偏好原「宋體 + 襯線」預設，請顯式設定 `fonts.default`。
5. 將歷史 `/docs/roadmap/` 連結更新為 `/changelog/` 或 `/docs/subsystems/`。

### 相關文件

- [安裝與集合接線](/zh-tw/docs/user/installation/)
- [選項參考](/zh-tw/getting-started/configuration/)
- [設計令牌](/zh-tw/docs/reference/tokens/)
- [子系統契約索引](/zh-tw/docs/subsystems/)
- [儲存庫地圖](/zh-tw/docs/develop/repo-map/)
- [驗證與效能基線](/zh-tw/docs/develop/testing/)
- [MCP 自建部署指南（12 種平台）](/zh-tw/docs/user/mcp-deployment/)

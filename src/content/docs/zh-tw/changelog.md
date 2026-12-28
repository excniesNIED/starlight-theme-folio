---
title: 更新日誌
description: "starlight-theme-folio 0.1.0 首次發布包含的環境需求、新增能力、行為變更與缺陷修復。"
pubDatetime: 2026-12-01T00:00:00Z
tags: [更新日誌, 版本]
---

`v0.1.0` 是 `starlight-theme-folio` 的首個發布版本（npm 套件版本 `0.1.0`），匯總了從獨立主題抽取到目前主題與演示站同步的全部成果。設定步驟見[安裝指南](/zh-tw/getting-started/installation/)，front matter 欄位見 [Front matter 參考](/zh-tw/reference/frontmatter/)，CSS 變數見 [CSS 令牌參考](/zh-tw/reference/tokens/)，完整發布文件見 GitHub 上的 [changelog/v0.1.0.md](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.md)。

## v0.1.0

### 環境需求

- Node.js 符合倉庫 `engines` 約束（`>=22.23.4`）。
- `astro >=7.0.0 <8` 與 `@astrojs/starlight >=0.43.0 <1`，Starlight 使用 `scopedStyleStrategy: "where"` 設定。
- 主題直接分發 TypeScript 與 Astro 原始碼，掛載在 Starlight 的 `plugins` 陣列中（`plugins: [folio()]`）。它是 Starlight 外掛而非 Astro 頂層整合，不要用 `astro add` 安裝。
- 用 `folioSchema` 擴充 Starlight 的 `docsSchema`，保留 front matter 中的 `tocCompact`、`printable`、`watermark`、`copyable`、`cover`、`foldQuestionHeadings` 與 `contentPassword`。
- 可選 peer 相依套件只在特定功能下需要：`satori`、`@resvg/resvg-js`、`sharp` 用於 OG 分享圖，`svgo` 用於建置後 SVG 最佳化，`@modelcontextprotocol/server` 用於帶 SSR 介面卡站點的 `/mcp`。

### 新增

#### 紙墨配色與零 JS 程式碼主題

- 四組低疲勞配色（`gray`、`green`、`cream`、`dark`）加 `system` 跟隨系統，深色表面校準到 `#161512`、`theme-color` 為 `#1d1c18`，空的 `ThemeProvider` 覆寫避免 Starlight 雙色腳本覆寫四色狀態。
- 420ms 可中斷對角主題掃屏帶 `transitionSeq` 守衛與捕獲階段中斷；非主題根檢視過場為 `0s`，具名共用元素 morph 保留開啟。
- 12 套 Shiki 主題（預設 `folio` 加 11 套預設集）透過 CSS 變數切換、用戶端零重繪，分裂複製按鈕支援純文字與保留格式 Word/RTF 輸出且按鈕尺寸不變。
#### 閱讀排版、字型與進度環

- `ReaderPrefs` 保存欄位、正文寬度、字級、`2.05` 行高、`1.3em` 區塊間距、程式碼主題與三態表格（`wrap` / `full` / `scroll`），使用自訂列表框、零原生 `<select>`。
- 12 種中文字型與 8 種西文字型按 `unicode-range` 載入中文切片字型，並為 `ja`、`ko`、`zh-TW` 提供專屬系統字型備援。
- 頂欄 TOC 膠囊與右側標題列出單 rAF 閱讀進度環（手機僅圓環，平板與桌面圓環加百分比）、零回流 `BlockToc` 和預設 H2–H4 目錄深度。
#### 37 個零框架 Kit 元件與表格求解器

- `starlight-theme-folio/kit` 匯出 37 個元件，包括 `AudioPlayer`、結構化 `FileTree`（`FileTreeFolder` / `FileTreeFile`、按欄位合併連結覆寫、提取碼）、`FuseButton`（倒數後觸發 `folio:fuse-confirm`，再次點擊或按 `Esc` 取消）與 `ButtonGroup`、配 ```` ```prompt ```` 圍欄的 `CopyPrompt`、`RichTable`、`MindMap` 和支援 URL `#hash` 直達的 `Tabs`。
- 任意容器巢狀配合 `.folio-prose-slot` 排版重入與展示時的 `folio:container-reveal` 事件，`smooth-details` 提供 280ms 平滑開合，`addToast` 支援明確指定顏色的全域通知。
- GFM 表格、`<RichTable>` 與 ```` ```table ```` DSL 共用純函式欄寬求解器（`lib/table-layout.ts`），外層統一包裝一次 `.folio-table-box`。
- 建置期 MDX 轉 Markdown 降階（`build/mdx-degrade.ts`）在 `/raw`、`llms*.txt` 與 MCP 語料間共用。
#### 心智圖引擎與統一浮水印

- 純 SVG 心智圖引擎提供 14 種版型，支援 ```` ```mindmap ```` 圍欄、`<MindMap />` 與按需開啟的 `/mindmap` 工作台，支援 JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io 以及 SVG/PNG/JPG/PDF/離線 HTML 匯入匯出。
- 共用浮水印核心（`lib/watermark.ts`）覆蓋列印預覽、PDF、心智圖即時預覽與全部匯出格式，支援單頁關閉；匯入執行 MathML 與 URL 白名單及壓縮檔上限驗證。
#### 分類、搜尋、答案與列印

- 最多三級分類帶未分類頁面門禁、`categories.groups` 多版面分組、`links` 快捷入口與 `redirectTo`，`/archives` 與 `/tags` 按需開啟並按語言嚴格隔離。
- 獨立 `/search` 頁基於 Pagefind 1.6，索引按語言隔離，支援帶 OR 語意的遞迴分類篩選與要求 token 防舊結果覆蓋；舊 `/docs/...` 重新導向涵蓋全部語言前綴。
- `<details data-answer>` 折疊配頂欄三態控制與文末彙總，按需開啟的 `/print/[...slug]` 白底黑字列印殼支援全寬 `border-box` 表格、三檔圖幅與圖片解碼等待。
#### 十語言 UI 字典與演示鏡像

- 內建 10 套 UI 文案表（`en`、`zh-CN`、`zh-TW`、`fr`、`es`、`pt`、`ru`、`de`、`ja`、`ko`），每套 223 個鍵且 placeholder 對應一致；`zh-tw` 與 `zh-hant` 都解析到繁體中文。
- 演示站提供 10 種語言，每種都有完整的 64 頁文件鏡像以及在地化的導覽、側邊欄、分類樹與頁尾；繁體中文使用小寫路由鍵 `zh-tw` 與 `lang="zh-TW"`。詳見[多語言支援](/zh-tw/features/i18n/)。
#### SEO、GEO、MCP 與統計

- 預設輸出 OG 中繼資料、JSON-LD、`/robots.txt` 與 `/rss.xml`；按需開啟 OG 分享圖、建置後 SVGO、`/raw/[...id].md` 鏡像、“問問 AI”分裂選單、`llms.txt` 匯出、靜態 MCP 語料與帶受限內容攔截的 SSR `/mcp`。詳見 [SEO 與 GEO](/zh-tw/features/seo-geo/) 和[連接 Agent](/zh-tw/ai/connect/)。
- Umami 腳本在閒置時單次注入，頁尾瀏覽量與線上人數進頁單次拉取且不輪詢，工作台狀態切換上報去重後的虛擬頁面瀏覽。

### 變更

- **視覺與 CSS 契約**：元件根節點統一帶 `not-content`；卡片、提示塊與手風琴共用 `--folio-pill-border` 細邊框與 `--folio-card-shadow`（列印時移除）；文字連結懸停顯示強調色虛線底線，卡片保持 `text-decoration: none !important`。
- **寫作規則**：`.mdx` 中的加粗統一用 `<strong>`；提示塊使用原生 `:::note[標題]` 或 Kit `<Callout>`；所有下拉框統一使用 `SelectDropdown.astro`，不再使用原生 `<select>`。
- **公式與相容預設值**：預設輸出原生零 JS MathML（`perf.katexOutput: "mathml"`）並隨附 `Latin Modern Math` WOFF2，修復 `<mtable>` 對齊；`compat.colorMixFallback` 預設開啟；`compat.legacyBrowsers` 與 `compat.browserNotice` 按需開啟；`mathmlFallback` 只在缺少 `MathMLElement` 時載入 KaTeX 樣式。
- **效能與導覽**：`perf.*` 提供 `prosePatch`、`contentVisibility` 與 `sidebarLazy`（外置 `/sidebar-data.json` 並在 `robots.txt` 封鎖）開關；全域 4px 細捲軸；檢視過場使用 `toTransitionName(pathname)` 並帶重名保護。
- **演示站結構**：演示資訊架構改為任務導向並替換原範例畫廊，首頁拆成六張單一主題卡片，其中包含獨立的 LLM 與 Agent 卡片並連結到 `/ai/connect/`。

### 修復

- 內聯分裂複製按鈕 caret SVG 修復圖示樣式被覆寫的問題；重寫 `FileTree` 列結構與連結合併；恢復各中斷點下準確的 TOC 進度環數值。
- 阻止主題腳本用雙色值覆寫四色紙墨配色；側邊欄欄位回收樣式改為由 `html[data-folio-prefs-ready]` 門控，避免伺服器端渲染的側邊欄在腳本執行前被隱藏。
- 透過把頂欄複製執行環境掛載條件加入 `[data-folio-copy-prompt]` 修復 `CopyPrompt` 預設不可見問題，並讓其段落尺寸跟隨閱讀設定；修復窄欄與分頁下 `FileTree` 和 `CopyPrompt` 的版面抖動。
- 建置期內聯圖示改用 `*.svg?raw`，避免小圖示被轉成 data URI 導致 `<use>` 參照失效。
- 修復跨語言鏡像問題：繁體大寫 locale 鍵造成重複巢狀路由、YAML 摘要含未加引號的冒號、`PropsTable` 缺少表頭標籤、西語與俄語範例裡的 `<label>` 被當作 JSX 解析、韓語與俄語設定指南各有 50 處失效頁內錨點、葡語列印路由前綴錯誤、西語 CSS 小數逗號，以及殘留的“30 個元件”“90 個圖示”舊計數。

### 快速開始

安裝主題套件，並按需安裝可選建置 peer 相依套件：

- 安裝套件：在既有 Starlight 站點執行 `npm install starlight-theme-folio`（或 `bun add starlight-theme-folio`）。
- OG 與 SVG 最佳化用的可選 peer：`npm install -D satori @resvg/resvg-js sharp svgo`。
- 在 Starlight 的 `plugins` 陣列中掛載 `folio()`，並在 `astro.config.mjs` 設定 `scopedStyleStrategy: "where"`；完整設定片段見[快速開始](/zh-tw/getting-started/quickstart/)與[套件 README](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md)。
- `/print`、`/mindmap`、`/archives`、`/tags` 等可選路由預設關閉，需在 `folio({ ... })` 中明確開啟。

### 合併記錄

首個版本合併了以下上游 PR：

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1)：貢獻指南與 GitHub 範本。
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2)：抽取獨立主題套件，加入自訂下拉與 SEO/GEO 基礎。
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3)：雙語演示站與 GEO 端點。
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4)：主題視覺、Kit 元件、Markdown 擴充與閱讀升級。
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5)：演示站同步與首頁、分類樣式調整。
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6)：分裂複製 caret 修復、`FileTree` 重寫與 TOC 進度環。
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7)：任務導向的雙語演示資訊架構。
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8)：新增 8 套 UI 字典與按文字區分的 CJK 字型備援。
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9)：十語言演示站接線、八種新語言各 64 頁文件鏡像與配對門禁泛化。
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10)：首頁特性卡重拆並加入獨立 LLM 與 Agent 卡。

### 驗證結果

發布分支上已執行的檢查：

- `npm run format:check`、`npm run lint` 與 `npm run check:docs`（配對、中文排版、答案防外洩、圖示完整性、零原生下拉框、description 檢查）全部通過。
- `npm run check`（`astro check`）0 錯誤、0 警告通過。
- `npm run build` 無報錯建置 2,260 個頁面，產生涵蓋 630 篇文件的 `llms.txt`；首頁、指南、元件與列印路由的十語言冒煙檢查全部通過。
- 在 `packages/starlight-theme-folio` 內執行 `npm pack --dry-run` 確認包含 `LICENSE`、`THIRD-PARTY-LICENSES.md` 與套件 README 且不含 `node_modules`。發布透過 `.github/workflows/release.yml` 手動觸發。

---
title: 設計令牌
description: 主題以「紙與墨」為視覺基調，所有顏色、圓角、動效曲線與控制項高度均透過 CSS 變數暴露，命名前綴為 --folio-。調整主題請覆寫變數，不要改選取器。
pubDatetime: 2026-12-27T00:00:00Z
tags: [參考, 設計令牌]
printable: true
---

## 顏色

| 變數 | 用途 | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | 頁面底色 | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | 卡片、面板、程式碼區塊底色 | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | 主要文字 | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | 次要文字 | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | 邊框與分隔線 | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | 連結、目前項目、強調 | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | 強調色上的文字 | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

四組強調色配置透過 `html[data-theme]` 切換，並對應至 `--sl-color-*`；三組亮色配置共用 `html[data-mode="light"]`，讓捲軸、導覽底色與行內程式碼底色維持一致的亮色。深色模式另外定義 `--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}` 八個半透明螢光標註令牌，以及高對比的 `::selection`（亮色模式則搭配粉彩螢光色）。

## 圓角、動效與尺寸

| 變數 | 預設值 | 用途 |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | 行內程式碼、kbd |
| `--folio-radius-sm` | `6px` | 按鈕、輸入框、選單項目 |
| `--folio-radius-md` | `8px` | 卡片、下拉面板、表格 |
| `--folio-radius-lg` | `12px` | 大型卡片、答案區塊 |
| `--folio-radius-xl` | `16px` | 彈出面板與大型圖框 |
| `--folio-radius-full` | `9999px` | 膠囊標籤與圓形傳送按鈕 |
| `--folio-radius-control` | `8px` | 頂欄控制項統一圓角（閱讀偏好、配色、語言、搜尋、抽屜） |
| `--folio-radius-menu` | `8px` | 下拉選單容器圓角 |
| `--folio-radius-menu-item` | `6px` | 與 8px 選單搭配的巢狀選項圓角 |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | 展開與滑桿過渡 |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | 對稱切換過渡 |
| `--folio-ctrl-h` | `2.25rem`（行動版 `1.875rem`） | 頂欄控制項統一高度 |
| `--folio-doc-font-size` | `12pt` | 正文字級檔位 |
| `--folio-doc-line-height` | `2.05` | 正文預設行高 |
| `--folio-doc-block-gap` | `1.3em` | 段落間距檔位（預設索引 `5`） |

## 陰影、膠囊邊框與純文字連結懸停

膠囊與卡片共用同一組紙墨風格的陰影令牌，分別定義於 `:root`（預設深色）與 `:root[data-mode="light"]`：

| 變數 | 深色預設（`:root`） | 亮色配置（`:root[data-mode="light"]`） | 用途 |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)`（由亮色配置的灰階衍生） | 膠囊與分類卡片邊框色（`CategoryCard` 方塊、標籤膠囊） |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | 輕量膠囊／按鈕陰影：獨立按鈕（`.folio-q-btn`）、`ButtonGroup`（`.folio-btn-group`）與分類小膠囊 |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)`（繼承亮色覆寫值） | 卡片表面高度陰影別名，由卡片容器與可摺疊區塊共用 |

`--folio-card-shadow` 的適用範圍：

- 套件卡片與容器：`.folio-card`（`Card`、`LayerCard` 等）、連結卡（`a.folio-github-card`、`a.folio-bili-card`，以及 `LinkCard` 的 `.sl-link-card`）、手風琴項目 `.kit-accordion-item`、卡片表面、以及 `CategoryCard` / `CategorySubTree` 方塊。
- 提示框與摺疊答案：`styles/callout.css` 中的 `.folio-callout`（與 Starlight `aside` 提示框並用），以及 `styles/answers.css` 中的答案區塊。
- 內容清單與導覽卡片：`PostRows.astro` 的列卡片、上一篇／下一篇分頁框 `.pagination-links`（`styles/chrome.css`）、相關文章面板 `.folio-related__card`（`RelatedPosts.astro`），以及 404 分類格線卡片 `.folio-404-cats__grid-card`。
- `ButtonGroup` 內部每個子按鈕的陰影會明確清除（`box-shadow: none !important`），只由外層群組框投射 `--folio-pill-shadow`。
- **列印移除所有陰影**：在 `@media print` 下，`.folio-card`、`.folio-callout`、`.kit-accordion-item`、連結卡、答案區塊、`.folio-q-btn` 與 `.folio-btn-group`、`.pagination-links`、`.folio-related__card`、`.folio-404-cats__grid-card` 及 `.folio-table-box` 表格外框一律強制 `box-shadow: none !important`。

純文字連結懸停約定（`styles/chrome.css`）：文字型導覽與目錄連結在 `:hover` 時套用強調墨色 `color: var(--sl-color-text-accent)`，加上虛線底線 `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px`，背景維持 `transparent`。

- 涵蓋選取器：`.folio-site-nav a`、`.sidebar-content a`、非作用中 `.folio-toc-item` 與 `.folio-htoc-list a`、`a.folio-footer-link`、`a.folio-footer-brand`。
- 卡片型連結（相關文章 `.folio-related__link`、404 分類連結 `.folio-404-cats__link`）只對內部文字節點 `.folio-related__name` / `.folio-404-cats__name` 套用同樣的虛線底線（偏移 4px），不套用到整張卡片外框。
- **排除範圍**：目前頁面連結（`[aria-current="page"]` 或 `.current`）、作用中目錄項目（`[data-folio-active="true"]` / `[aria-current="true"]`）、按鈕與圖示按鈕、膠囊／標籤，以及行內圖示連結皆不適用此純文字懸停樣式。若要調整，請覆寫 `--folio-accent` 等顏色令牌，不要破壞共用的虛線樣式與 4px 偏移。

## 插畫

| 變數 | 預設值 | 用途 |
| --- | --- | --- |
| `--art-field` | 隨卡片強調色族而定 | 滿版色底，深色模式壓深 8–12 個明度點 |
| `--art-carrier` | `#faf9f5` | 象牙白承載形（佔畫布面積 55–80%） |
| `--art-ink` | `#141413` | 近黑線條與實心點 |

插畫遵循三層幾何規範：滿版底色 `--art-field`、象牙白載體 `--art-carrier`，以及近黑 `--art-ink` 線條；線條僅由 `path`、`rect`、`circle` 三種基本圖形與三檔線寬構成，所有填色與描邊皆綁定 `var(--art-*)`，因此深色模式會自動適配。

## 字型

| 變數 | 用途 |
| --- | --- |
| `--folio-font-cjk` | 目前中文字體堆疊 |
| `--folio-font-latin` | 目前西文字體堆疊（嚴格以拉丁 `unicode-range` 隔離，不含通用字體關鍵字） |
| `--folio-font-mono` | 等寬字體堆疊，程式碼與 kbd 固定使用 |
| `--sl-font` | 組合結果：`var(--folio-font-latin), var(--folio-font-cjk), generic fallback`（末項為通用回退） |
| `--folio-print-font-body` | 列印頁正文字體角色（衍生自目前字型偏好） |
| `--folio-print-font-heading` | 列印頁標題字體角色 |
| `--folio-print-font-ui` | 列印頁工具列、控制項與中繼資料 UI 字體角色 |
| `--folio-print-font-mono` | 列印頁程式碼區塊與 `<kbd>` 等寬字體角色 |

## 狀態屬性

| 屬性 | 取值 | 作用 |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | 選擇配色 |
| `html[data-mode]` | `light` / `dark` | 衍生亮暗語意，元件不得寫死 |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | 欄位版面 |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | 標題與封面橫幅可見性 |
| `html[data-folio-width]` | `wide` / `full` | 內容寬度 |
| `html[data-folio-columns]` | `left right` / `left` / `right` / 空 | 目前可見的側欄 |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / 空 | 隱藏但保留網格空間的欄位 |
| `html[data-folio-drawer]` | `yes` | 側欄隱藏時啟用桌面原生 popover 抽屜 |
| `html[data-folio-mobile-nav]` | `open` | 行動版（`<50rem`）抽屜展開狀態（避開 iOS Safari Popover 相容問題） |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | 正文三態表格顯示模式（預設 `wrap`） |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | 中文字型，共 12 種（預設 `hei`） |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | 西文字型，共 8 種（預設 `mono`） |
| `html.answers-hidden` | 布林類別 | 隱藏答案內容 |
| `html.folio-sidebar-collapsed` | 布林類別 | 桌面端側欄收合狀態 |

## 儲存鍵

| 鍵 | 取值 | 用途 |
| --- | --- | --- |
| `folio-theme` | 同 `data-theme`，另可為 `system` | 主題選擇 |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | 欄位版面 |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | 頂欄可見性 |
| `folio-reader-width` | `default` / `wide` / `full` | 內容寬度 |
| `folio-reader-font` | `0`–`9` | 字級預設索引 |
| `folio-reader-gap` | `0`–`9` | 段落間距預設索引（預設 `5` = `1.3em`） |
| `folio-table-mode` | `wrap` / `full` / `scroll` | 表格顯示模式（自適應換行 / 拉伸滿版 / 水平捲動） |
| `folio-font-cjk` | 字型 id | 中文字型選擇 |
| `folio-font-latin` | 字型 id | 西文字型選擇 |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | 答案預設狀態 |
| `folio-print-auto-mcq` | `0` / `1` | 自動將客觀題分組製表 |
| `folio-print-table-pairs` | `1`–`5` | 並排表格欄對數 |
| `folio-print-img-size` | `compact` / `auto` / `full` | 列印圖片三檔尺寸偏好 |
| `folio-sidebar-collapsed` | `0` / `1` | 側欄收合偏好 |
| `folio-toc-folded` | `0` / `1` | 右欄目錄收合偏好 |
| `folio-search-back` | URL（`sessionStorage`） | 頂欄搜尋返回上次結果 |
| `folio-lang` | locale 碼（如 `en` / `zh`） | 語言偏好（僅在明確選擇時寫入） |
| `umami.disabled` | `"1"` | 停用頁尾 Umami 追蹤與分享 API 請求 |

鍵名一經發布即為公開契約；改名須提供遷移說明。

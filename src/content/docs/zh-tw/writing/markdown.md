---
title: Markdown 與語法
description: GFM 基礎與 Folio 建置期擴充：八色螢光高亮、縮寫詞、@include 片段嵌入、圖片點選放大與含公式的圖註。
pubDatetime: 2026-12-27T00:00:00Z
tags: [寫作, markdown]
printable: true
---

每個 Folio 頁面都是標準 Markdown 或 MDX。GFM 表格、任務列表、刪除線與腳註開箱即用，另有十個建置期外掛提供高亮、縮寫詞、檔案嵌入、圖片放大與含公式的圖註。各擴充在 `markdown` 選項下獨立開關，可以逐項啟用。

## GFM 基礎

任務列表、刪除線、腳註與自動連結無需任何設定：

- [x] 擬好頁面大綱
- [ ] 補一個活範例

把 ~~舊寫法~~ 換成當前寫法，引用來源[^gfm]，或直接貼上裸連結，例如 https://docs.example.com。

[^gfm]: 腳註會彙總到頁面末尾。

語法範例：

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## 八色螢光高亮

用雙等號包裹詞句即可畫出螢光筆標記。裸寫法預設橙色；尾隨 `{.顏色}` 可選八種色相，語義別名對應到同一套調色盤：==預設橙色==、==螢光黃=={.yellow}、==資訊 / 藍=={.info}、==青色=={.cyan}、==提示 / 綠=={.tip}、==備註 / 紫=={.note}、==警告 / 紅=={.danger} 與 ==主題色=={.accent}。

別名解析為 `info` → 藍、`tip` → 綠、`note` → 紫、`caution` / `warn` → 橙、`danger` → 紅。標記跨行自動克隆裝飾，並在列印時切換為紙面柔和色。外掛會跳過行內程式碼、圍欄程式碼與數學節點，因此公式裡的 `==` 保持原樣。設 `markdown.marker: false` 可關閉。

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## 定義縮寫詞

將滑鼠懸停在 FOLIO 或 WOFF2 上，即可檢視原生 HTML `<abbr>` 提示。在頁面任意位置寫一行定義，外掛就會自動把正文中匹配的詞包裹起來，而行內程式碼與連結文字不受影響。用 `markdown.abbreviations` 開關。

*[FOLIO]: Starlight Folio 紙與墨閱讀主題
*[WOFF2]: Web Open Font Format 2 網頁壓縮字型格式

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## 用 @include 複用檔案

`@include` 註釋在建置期展開為目標檔案的內容。下方片段從相對本頁的 `./_snippets/sample.ts` 引入：

<!-- @include: ./_snippets/sample.ts -->

支援三種形式：整檔案、用 `{10-25}` 擷取行區間（任一邊界可省略）、以及用 `#region` 命名區塊（目標檔案中以 `#region` / `#endregion` 標記界定）。帶程式碼副檔名的檔案會渲染為該語言的高亮圍欄；`.md`、`.mdx`、`.txt` 則展開為正文。路徑嚴格限定在專案根目錄內，越界即報錯。用 `markdown.includes` 開關。

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## 圖片放大與圖註

點選下方圖片即可開啟原生 `<dialog>` 燈箱，按 `Esc` 或點選遮罩關閉。正文圖片自動獲得放大能力，但會跳過連結內的圖片、裝飾性圖示、不超過 32 px 的超小行內圖示，以及標記了 `data-no-zoom` 的圖片。

![Starlight Folio 圖示](/favicon.svg)

需要帶編號的圖註時，寫一個 `<figure>` 塊。`figureMath` 外掛會渲染 `<figcaption>` 內的 `$...$`，讓公式與說明文字隨圖片一起排版：

<figure>
  <img src="/favicon.svg" alt="Starlight Folio 圖示" width="96" height="96" />
  <figcaption>圖 1. Folio 圖示；尤拉恆等式 $e^{i\pi} + 1 = 0$ 可在圖註中渲染。</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## 注意

- `@include` 目標缺失或越界會讓建置失敗，並同時給出原始檔與目標路徑；絕不會靜默輸出空片段。
- 行內程式碼、圍欄與數學節點裡的 `==` 永遠不會被當作高亮，不要指望在那裡出現標記。
- 縮寫匹配會跳過程式碼與連結，且定義只對正文中的整詞匹配生效。
- 關閉單個外掛（`markdown.<name>: false`）只會讓其語法保持純文字，不影響其餘外掛。
- 連結內的圖片按設計不可放大；其他圖片可用 `data-no-zoom` 單獨退出。

## 下一步

- 用智慧列寬與富單元格建置 [表格](/zh-tw/writing/tables/)。
- 為 [程式碼區塊](/zh-tw/writing/code-blocks/) 換上十二套零 JS 主題與分裂複製。
- 用原生 MathML 與 Mermaid 編寫 [公式與圖表](/zh-tw/writing/math/)。
- 瀏覽 [Kit 元件](/zh-tw/components/) 瞭解 MDX 容器與卡片。

---
title: デザイントークン
description: "紙とインクを基調とした視覚設計の上に、すべての色、角丸、イージング曲線、コントロールの高さを --folio- 接頭辞の CSS 変数として公開しています。セレクターではなく変数を上書きしてください。"
pubDatetime: 2026-12-27T00:00:00Z
tags: [リファレンス, tokens]
printable: true
---

## 色

| 変数 | 用途 | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | ページの背景 | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | カード、パネル、コードブロックの背景 | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | 本文の文字 | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | 補助テキスト | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | 枠線と区切り線 | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | リンク、現在の項目、強調 | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | アクセント色の上の文字 | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

4 種類のアクセント配色は `html[data-theme]` で切り替わり、`--sl-color-*` に対応します。明色 3 種類は `html[data-mode="light"]` を共有し、スクロールバー、ナビゲーション面、インラインコードの背景を一貫して明るく保ちます。ダークモードではさらに、半透明のハイライト用トークン 8 種類（`--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}`）と高コントラストの `::selection` を定義しています（明色モードではパステル調のハイライト色を併用します）。

## 角丸、イージング、サイズ

| 変数 | 既定値 | 用途 |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | インラインコード、kbd |
| `--folio-radius-sm` | `6px` | ボタン、入力欄、メニュー項目 |
| `--folio-radius-md` | `8px` | カード、ドロップダウンパネル、表 |
| `--folio-radius-lg` | `12px` | 大きなカード、解答ブロック |
| `--folio-radius-xl` | `16px` | ポップオーバーパネルと大きな枠 |
| `--folio-radius-full` | `9999px` | ピル型バッジと円形の送信ボタン |
| `--folio-radius-control` | `8px` | ヘッダー操作の共通角丸（ReaderPrefs、ThemeSelect、LanguageSelect、Search、Drawer） |
| `--folio-radius-menu` | `8px` | ドロップダウンメニューの面の角丸 |
| `--folio-radius-menu-item` | `6px` | 8px のメニューに合わせた入れ子項目の角丸 |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | 展開とスライダーの遷移 |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | 対称な切り替え遷移 |
| `--folio-ctrl-h` | `2.25rem`（モバイルでは `1.875rem`） | ヘッダー操作の共通の高さ |
| `--folio-doc-font-size` | `12pt` | 本文の文字サイズ段階 |
| `--folio-doc-line-height` | `2.05` | 本文の既定行間 |
| `--folio-doc-block-gap` | `1.3em` | 段落間隔の段階（プリセット索引 `5`） |

## 影、ピルの枠線、テキストリンクのホバー

ピルとカードは、`:root`（既定はダーク）と `:root[data-mode="light"]` に定義された共通の紙とインクの影トークンを共有します。

| 変数 | ダーク既定（`:root`） | 明色配色（`:root[data-mode="light"]`） | 用途 |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)`（明色配色のグレースケールから派生） | ピルとカテゴリーカードの枠線色（`CategoryCard` のタイル、タグのカプセル） |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | ピル・ボタン用の軽い影：独立したボタン（`.folio-q-btn`）、`ButtonGroup`（`.folio-btn-group`）、カテゴリーのカプセル |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)`（明色の上書き値を継承） | カード面の持ち上がりを表す別名。カード容器と折りたたみブロックで共用します |

`--folio-card-shadow` が適用される対象は次のとおりです。

- キットのカードと容器：`.folio-card`（`Card`、`LayerCard` など）、リンクカード（`a.folio-github-card`、`a.folio-bili-card`、`LinkCard` の `.sl-link-card`）、アコーディオン項目 `.kit-accordion-item`、カード面、`CategoryCard` / `CategorySubTree` のタイル。
- 呼び出し枠と折りたたみ解答：`styles/callout.css` の `.folio-callout`（Starlight の `aside` 呼び出し枠と併用）、`styles/answers.css` の解答ブロック。
- コンテンツ一覧とナビゲーションカード：`PostRows.astro` の行カード、前後ページング `.pagination-links`（`styles/chrome.css`）、関連記事パネル `.folio-related__card`（`RelatedPosts.astro`）、404 カテゴリーグリッドのカード `.folio-404-cats__grid-card`。
- `ButtonGroup` 内では各子ボタンの影を明示的に解除し（`box-shadow: none !important`）、外側のグループ枠だけが `--folio-pill-shadow` を落とします。
- **印刷時はすべての影を除去**：`@media print` では、`.folio-card`、`.folio-callout`、`.kit-accordion-item`、上記のリンクカード、解答ブロック、`.folio-q-btn` と `.folio-btn-group`、`.pagination-links`、`.folio-related__card`、`.folio-404-cats__grid-card`、表のラッパー `.folio-table-box` すべてに `box-shadow: none !important` を適用します。

プレーンテキストリンクのホバー規約（`styles/chrome.css`）：テキストのナビゲーションと目次リンクは `:hover` でアクセント色の文字 `color: var(--sl-color-text-accent)` と破線の下線 `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px` を受け取り、背景は `transparent` のままです。

- 対象セレクター：`.folio-site-nav a`、`.sidebar-content a`、非アクティブな `.folio-toc-item` と `.folio-htoc-list a`、`a.folio-footer-link`、`a.folio-footer-brand`。
- カード型リンク（関連記事 `.folio-related__link`、404 カテゴリー `.folio-404-cats__link`）は、同じ破線の下線（オフセット 4px）を内側のテキスト要素 `.folio-related__name` / `.folio-404-cats__name` にのみ適用し、カードの外枠には適用しません。
- **除外対象**：現在のページへのリンク（`[aria-current="page"]` または `.current`）、アクティブな目次項目（`[data-folio-active="true"]` / `[aria-current="true"]`）、ボタンとアイコンボタン、ピル・バッジ、インラインのアイコンリンクにはこのホバー処理を適用しません。カスタマイズする場合は `--folio-accent` などの色トークンを上書きし、共通の破線スタイルと 4px のオフセットを崩さないでください。

## イラストレーション

| 変数 | 既定値 | 用途 |
| --- | --- | --- |
| `--art-field` | カードのアクセント色ファミリー | 全面に広がる色面。ダークモードでは明度を 8〜12 ポイント下げます |
| `--art-carrier` | `#faf9f5` | 象牙色の支持形（キャンバス面積の 55〜80%） |
| `--art-ink` | `#141413` | 黒に近い線と塗りつぶしの点 |

イラストレーションは 3 層の幾何構成に従います。全面の `--art-field` 背景、象牙色の `--art-carrier` 形、黒に近い `--art-ink` の線画です。線画は `path`、`rect`、`circle` のプリミティブのみで 3 種類の線幅を使って組み、塗りと線はすべて `var(--art-*)` に結び付けるため、ダークモードへ自動的に追従します。

## フォント

| 変数 | 用途 |
| --- | --- |
| `--folio-font-cjk` | 現在の中国語フォントスタック |
| `--folio-font-latin` | 現在の欧文フォントスタック（ラテン `unicode-range` による厳密な分離、総称ファミリーのキーワードは含まない） |
| `--folio-font-mono` | 等幅フォントスタック。コードと kbd に固定で使用 |
| `--sl-font` | 組み合わせ結果：`var(--folio-font-latin), var(--folio-font-cjk), generic fallback`（総称フォールバック） |
| `--folio-print-font-body` | 印刷画面の本文タイポグラフィの役割（現在のフォント設定から派生） |
| `--folio-print-font-heading` | 印刷画面の見出しタイポグラフィの役割 |
| `--folio-print-font-ui` | 印刷画面のツールバー、操作、メタデータ UI のフォント役割 |
| `--folio-print-font-mono` | 印刷画面のコードブロックと `<kbd>` の等幅フォント役割 |

## 状態属性

| 属性 | 値 | 効果 |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | 配色を選択します |
| `html[data-mode]` | `light` / `dark` | 派生する明暗の意味。コンポーネントでハードコードしないでください |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | カラムレイアウト |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | タイトルとカバーバナーの表示 |
| `html[data-folio-width]` | `wide` / `full` | コンテンツ幅 |
| `html[data-folio-columns]` | `left right` / `left` / `right` / 空 | 現在表示されている側面カラム |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / 空 | 非表示ながらグリッドの場所を確保するカラム |
| `html[data-folio-drawer]` | `yes` | サイドバーを隠したときにデスクトップのネイティブ popover ドロワーを有効にします |
| `html[data-folio-mobile-nav]` | `open` | モバイル（`<50rem`）ドロワーの展開状態。iOS Safari の Popover 固有の問題を回避します |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | 本文内の表の 3 状態表示モード（既定 `wrap`） |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | 中国語フォント、12 種類（既定 `hei`） |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | 欧文フォント、8 種類（既定 `mono`） |
| `html.answers-hidden` | 真偽クラス | 解答本文を隠します |
| `html.folio-sidebar-collapsed` | 真偽クラス | デスクトップのサイドバー折りたたみ状態 |

## ストレージキー

| キー | 値 | 用途 |
| --- | --- | --- |
| `folio-theme` | `data-theme` と同じ値、および `system` | テーマの選択 |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | カラムレイアウト |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | ヘッダー領域の表示 |
| `folio-reader-width` | `default` / `wide` / `full` | コンテンツ幅 |
| `folio-reader-font` | `0`–`9` | 文字サイズプリセットの索引 |
| `folio-reader-gap` | `0`–`9` | 段落間隔プリセットの索引（既定 `5` = `1.3em`） |
| `folio-table-mode` | `wrap` / `full` / `scroll` | 表の表示モード（折り返して収める / 幅いっぱいに伸ばす / 横スクロール） |
| `folio-font-cjk` | フォント ID | 中国語フォントの選択 |
| `folio-font-latin` | フォント ID | 欧文フォントの選択 |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | 解答の既定状態 |
| `folio-print-auto-mcq` | `0` / `1` | 客観式問題を自動で表にまとめる |
| `folio-print-table-pairs` | `1`–`5` | 横に並べる表の列ペア数 |
| `folio-print-img-size` | `compact` / `auto` / `full` | 印刷時の画像サイズの 3 段階設定 |
| `folio-sidebar-collapsed` | `0` / `1` | サイドバーの折りたたみ設定 |
| `folio-toc-folded` | `0` / `1` | 右カラムの目次折りたたみ設定 |
| `folio-search-back` | URL（`sessionStorage`） | ヘッダー検索が直近の結果へ戻る |
| `folio-lang` | ロケールコード（例 `en` / `zh`） | 言語設定（明示的に選択したときのみ書き込み） |
| `umami.disabled` | `"1"` | フッターの 2 つの Umami トラッキングスクリプトと共有 API へのリクエストを無効にします |

キー名は公開時点で公開契約となります。改名する場合は移行手順を提示してください。

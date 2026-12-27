---
title: 変更履歴
description: "starlight-theme-folio の未リリース開発履歴、破壊的変更、移行メモ、関連ドキュメント。"
pubDatetime: 2026-12-01T00:00:00Z
tags: [更新履歴, リリース]
---

`starlight-theme-folio` の主な変更は、パッケージがプレリリース（`0.1.0` はまだ npm に公開されていません）の間、`[未リリース]` の下に集約しています。

## [未リリース]

### 追加

- **独立パッケージと紙とインクのテーマシステム**:
  - `starlight-theme-folio` を抽出し、`.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, `./locale`, `./i18n`, `./build` のサブパスエクスポートを提供しました。
  - 低グレアの紙とインク配色 4 種（`gray`、`green`、`cream`、`#161512` 基準の `dark` と `theme-color: #1d1c18`）と `system` 同期、対角線の View Transition スイープ、Starlight の 2 モードスクリプトが 4 配色テーマを上書きしないための空の `ThemeProvider` オーバーライドを実装しました。
  - `ReaderPrefs`（カラムレイアウト、本文幅の回収、ヘッダー表示、3 状態テーブル表示、CJK/ラテン独立フォント、コードハイライトテーマ、フォントサイズ、本文 `2.05` 行間、既定のブロック間隔 `1.3em`）とシェルオーバーライド一式（`Head`、`Header`、折りたたみ `Sidebar`、`PageFrame`、`MobileMenuToggle`、`tocCompact` 付きゼロリフロー `BlockToc`、`PageTitle` カバーパララックス、`MarkdownContent`、`ReaderTip`、`Pagination`、`RelatedPosts`、2×2 `Footer`）を構築しました。
- **12 種のゼロ JS Shiki コードテーマと分割コピーボタン**:
  - セマンティックな Shiki テーマエンジン（`styles/code-themes.css`）を追加し、パレットに合わせた既定の `folio` テーマと厳選した 11 種の Shiki テーマを用意しました。`ThemeSelect` と `ReaderPrefs` から純粋な CSS カスタムプロパティで切り替えられ、クライアント JS による再ハイライトはありません。
  - Expressive Code のコピーコントロールを分割ボタンにアップグレードし、`styled`（Word/RTF リッチテキスト HTML）と `plain` のコピーモードに対応しました。
- **純粋な SVG の MindMap エンジン、`/mindmap` ワークベンチ、`FullscreenShell`**:
  - 独立したフルスクリーン作業領域用の `components/FullscreenShell.astro` と、オプトインの `mindmap: true`（`/mindmap`）ワークベンチルーティングを追加しました。
  - 純粋な SVG の MindMap エンジン（`lib/mindmap/`、`<MindMap />`、メモリ内 Vite 開発ミドルウェアと `outDir/mindmap-data/*.json` 出力を備え `public/` を汚さない純粋な HAST の ```` ```mindmap ```` フェンス）を構築しました。14 レイアウト、インライン編集、CJK IME ガード、ドラッグ＆ドロップ、検索、数式/コード/画像/ネストマップノード、8+ 形式のインポート/エクスポート（JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io）、フォント埋め込み付きのプレビュー忠実な SVG、PNG、透過 PNG、JPG、PDF、ベクター PDF、オフライン対話型 HTML エクスポートを備えます。
- **統一された設定可能な透かし（`watermark`）**:
  - 単一の透かしレンダリングカーネル（`lib/watermark.ts`）を構築し、`title`、`description`、`color` / `darkColor`、`opacity` / `darkOpacity`、`angle`、`titleFont` / `descriptionFont`、`layout`（`auto` / `center` / `tile`）、対象別トグルに対応しました。`/print/` プレビューと PDF、ライブ MindMap ビューポート、SVG/PNG/JPG/PDF エクスポート、オフライン HTML（ビューアー内の SVG エクスポートを含む）で共有し、ページ単位で `watermark: false` によるオプトアウトができます。
- **30 個のゼロフレームワーク Kit コンポーネントと任意のコンテナネスト**:
  - `starlight-theme-folio/kit` から 30 個の MDX コンポーネントを提供しました：`RichTable`、`Row`、`Cell`、`Columns`、`Column`、`Callout`、`Card`、`MindMap`、`SelectDropdown`（固定位置で自動反転するメニューとアイコンのみのモード）、`Tabs`、`TabItem`（URL `#hash` 直リンクと `folio:container-reveal` による非表示コンテナ通知）、`Steps`、`FileTree`、`CardGrid`、`CodeBlock`（単一、複数タブ、`compact`）、`Timeline`、`Accordion`、`AccordionItem`（スコープ付きネスト `exclusive`）、`Preview`、`PropsTable`、`Badge`（`variant="ink"` を含む）、`Kbd`、`Icon`、`LinkCard`、`GitHubCard`、`BilibiliCard`、`BilibiliVideo`、`YouTubeVideo`、`EncryptedContent`、`McpExample`。
  - `.folio-prose-slot` の再入、`--folio-cell-bg` と `--folio-surface-bg` の分離された色合い、サイト全体の滑らかなポップオーバー動作（`lib/popover-manager.ts`、ネイティブ `<select>` はゼロ）を統一しました。
- **Markdown 拡張とスマートテーブル**:
  - 純粋な HAST の ```` ```table ```` ブロック DSL（`remark-table`）、スマートテーブルレイアウト（`.folio-table-wrap`、fit/fixed/dense モード、`<wbr>` 改行ヒント、`rowspan` 整列を備えた `rehype-table-layout`）、`remark-includes`、8 色ハイライター（セマンティックエイリアス付き `remark-marker`）、タッチ/キーボード対応の `remark-abbreviations`、`remark-code-tabs`、`rehype-image-zoom`、`rehype-figure-math`、`remark-mermaid`、`rehype-card-grid`、`rehype-image-attrs` を追加しました。
  - `perf.katexOutput` の既定値をゼロ JS ネイティブの `"mathml"` に切り替え、`Latin Modern Math` WOFF2（`styles/mathml.css`）を同梱し、Pagefind で `.katex-mathml` / `math annotation` を除外しました。
- **ナビゲーション、発見、印刷**:
  - オプトインの `/archives` 時系列、`/tags` と `/tags/[tag]` トピックページ、固定日付と縦区切りを備えた `PostRows`、ビルド時の `onUncategorized` ガード付き多階層 `/categories`、ロケール分離された Pagefind 1.6 の `/search`、バイリンガルの `/about` ショーケース、信頼度しきい値で表示を制御した `ink` の「最適な一致」バッジと `pathAliases` を備えた 404 URL 予測（`lib/url-prediction.ts`）を追加しました。
  - `<details data-answer>` の折りたたみ、ヘッダーの 3 状態コントロール、ページ末尾の付録、画像の先行デコード（`waitForPrintImages`）、全幅の印刷テーブル、3 段階の印刷画像サイズ（`compact` / `auto` / `full`）、ルート競合ガードを備えた独立した `/print/[...slug]` 白紙エクスポートを構築しました。
- **SEO、GEO、MCP、1 回限りの Umami 分析、品質ゲート**:
  - 既定で有効な Head SEO、JSON-LD、`/robots.txt`、`/rss.xml`、オプトインの `/raw/[...id].md`（依存ゼロの `build/mdx-degrade.ts` により `/raw`、`llms*.txt`、MCP で MDX を Markdown に劣化）、PageTitle の「Ask AI」分割メニュー、`llms.txt` スイート、12 プラットフォームのセルフホストガイド付き MCP コーパス生成器（`catalog.js` / `bodies.js`）、保護コンテンツ向けの AI/MCP ガード（`lib/ai-prompts.ts`）を追加しました。
  - ページ表示時の 1 回限りの Umami 統計（`cacheTtlMs: 0`、バックグラウンドポーリングなし、`Views` と直近 1 時間の `Online` 訪問者を表示）を備えた `footer.analytics`、`Footer.astro` と `FullscreenShell.astro` で共有する `scheduleFolioAnalytics`、仮想ページビュー報告（MindMap ワークベンチのクエリ変更に接続した `trackFolioPageview`）、`localStorage["umami.disabled"] === "1"` による抑制を追加しました。
  - 段階的 CDN ヘッダー `public/_headers` と、`AGENTS.md` に裏付けられた 6 ゲートの `check:docs`（`check:i18n`、`check:cjk`、`check:answers`、90 SVG を対象とする `check:icons`、`check:select`、`check:desc`）を追加しました。

### 変更

- **既定フォントと Unicode 分離**: 明示的な既定 ID により CJK を `hei`（Heiti）、ラテンを `mono`（Monospace）に既定設定しました。全ラテン書体で厳密な `LATIN_UNICODE_RANGE` 分離を適用し、4 つの CJK WebFont（`wen-kai`、`zhi-song`、`xi-hei`、`maple-cn`）をオンデマンドの `cn-font-split` スライス CDN スタイルシートに移行しました（初回の外部フォントリクエストはゼロ）。
- **カスタムドロップダウンと統一されたアクティブインジケーター**: Starlight のネイティブ `<select>` 言語切替をアイコンのみのカスタム `LanguageSelect` ドロップダウンに置き換え、`ThemeSelect`、`LanguageSelect`、`SelectDropdown`、ReaderPrefs のピッカーを共有の `.folio-menu-option` 左アクセントレールに統一しました。
- **モバイルドロワー、カード、ページネーション、関連投稿**: `<50rem` のモバイルドロワーを `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts`（`data-folio-mobile-nav="open"` + `.main-frame` の `inert`）で書き直し、`CardGrid` と `/categories` をカラム適応型のマルチカラムレイアウト（`column-count: 2/3`）に、`Pagination` と `RelatedPosts` をハイブリッド IDF スコアリングとビルド時の高さペアリングを備えた単一フレームの 2 カラム罫線グリッドにアップグレードし、フッターの既定表記を X ソーシャル対応付きの `Starlight Folio` に変更しました。
- **ドキュメントとポジショニング**: README、パッケージ説明、`/about`、ホームページを、紙とインクの読書体験と高性能な Starlight ドキュメントフレームワークの組み合わせに沿って揃えました。永続的な契約をサブシステムとリファレンスのドキュメントへ移行した後、旧ロードマップ草稿を廃止しました。

### 修正

- **BlockTOC と View Transitions**: `BlockToc` の 5 つの問題（既定の見出し深さを H2–H4 に揃える、レベルジャンプのガイドライン、スクロール時のアクティブ追跡、折りたたみ状態の永続化、ClientRouter のクリーンアップ）を修正し、`CategoryCard` と `PostRows` にページ内重複 `view-transition-name` ガードを追加し、`astro:before-swap` をまたいで `data-folio-default-*` / `data-folio-valid-*` フォント属性を同期し、静的 404 のハイフン＋数字の `dataset` キーを修正しました。
- **印刷、テーブル、ネストコンテナ**: 印刷プレビューでテーブルを全幅に強制し、`rehype-table-layout` の `rowspan` 崩れを修正し、印刷タイムラインの縦ガター（`left: 0.25rem`）を調整し、`.folio-prefs-section` と `.print-control` の `[hidden]` を尊重し、`.print-answers-appendix` の不要な `.is-active` を削除し、`folio:container-reveal` により非表示タブ内の Mermaid 描画を修正し、ネストされた `<Accordion exclusive>` のスコープ漏れを修正しました。
- **ツールバーアイコンとアセット**: 競合する `.folio-code-toolbtn svg` の特異性オーバーライドを削除し、`WeakMap` タイマーで `Mermaid` コピーのダブルクリック固着を修正し、`EncryptedContent` に `Icon.eyeOff` + `aria-pressed` を追加し、SVG スプライトが `data:` URI にインライン化されないよう Vite の `assetsInlineLimit` をガードし、ランタイム依存関係（`shiki`、`fflate`、`hast-*`、`unist-*`）を明示的に宣言しました。

### 破壊的変更

- **クリーンな `--folio-*` 名前空間とプラットフォーム基線**: Astro 7（`>=7.0.0 <8`）、`@astrojs/starlight >=0.43.0 <1`、`scopedStyleStrategy: "where"` を要求し、すべてのスタイル、属性、ストレージキーで `--folio-*` / `folio-*` / `data-folio-*` 識別子を使用します。
- **`perf.prosePatch` と厳格なフォント検証**: `perf.prosePatch`（`"off" | "warn" | "apply"`、既定 `"warn"`）を使用し、カスタムの非組み込み `fonts` ファミリーは `woff2` または `stylesheet` が提供されない限り起動時にエラーを投げます。
- **`printable` スキーマの任意性とネイティブ `footer.analytics`**: `folioSchema` は `printable: z.boolean().optional()` を定義し、明示的な `printable: false` または `copyable: false` の場合にのみ保護コンテンツの AI/MCP ガードをトリガーします。`footer.analytics` は Umami 追跡のためのカスタム `Footer` ラッパーを置き換えます。

### 移行メモ

1. Folio Markdown プラグインを使用する場合、`astro.config.mjs` で `scopedStyleStrategy: "where"` と `markdown: { processor: unified({}) }` が設定されていることを確認してください。
2. `src/content.config.ts` が `docsSchema({ extend: folioSchema })` で Starlight のスキーマを拡張していることを確認してください。
3. カスタム Umami `Footer` ラッパー設定（`websiteId`、`shareUrl`、`scripts`）を `folio({ footer: { analytics } })` に移してください。
4. `fonts` のカスタム WebFont エントリに `woff2` または `stylesheet` が含まれていることを確認し、Songti + Serif を Heiti + Monospace より好む場合は `fonts.default` を明示的に設定してください。
5. 旧 `/docs/roadmap/` リンクを `/changelog/` または `/docs/subsystems/` に更新してください。

### 関連ドキュメント

- [インストールとスキーマ設定](/ja/docs/user/installation/)
- [オプションリファレンス](/ja/getting-started/configuration/)
- [デザイントークン](/ja/docs/reference/tokens/)
- [サブシステム契約](/ja/docs/subsystems/)
- [リポジトリマップ](/ja/docs/develop/repo-map/)
- [検証とベンチマーク](/ja/docs/develop/testing/)
- [MCP セルフホストガイド（12 プラットフォーム）](/ja/docs/user/mcp-deployment/)

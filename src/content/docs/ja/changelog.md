---
title: 変更履歴
description: "starlight-theme-folio 0.1.0 の初回リリースに含まれる互換性要件、新機能、動作変更、修正内容。"
pubDatetime: 2026-12-01T00:00:00Z
tags: [更新履歴, リリース]
---

`v0.1.0` は `starlight-theme-folio` の最初のリリース（npm パッケージバージョン `0.1.0`）であり、スタンドアロンのテーマとしての抽出から現在のテーマとデモの同期までのすべてを統合したものです。セットアップ手順は[インストールガイド](/ja/getting-started/installation/)、フロントマターのフィールドは[フロントマターリファレンス](/ja/reference/frontmatter/)、CSS 変数は [CSS トークンリファレンス](/ja/reference/tokens/) を参照してください。リリース文書の全文は GitHub 上の [changelog/v0.1.0.en.md](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.en.md) にあります。

## v0.1.0

### 要件

- Node.js はリポジトリの `engines` 範囲（`>=22.23.4`）に一致するバージョンを使用します。
- `astro >=7.0.0 <8` と `@astrojs/starlight >=0.43.0 <1` が必要で、Starlight は `scopedStyleStrategy: "where"` で設定してください。
- このテーマは TypeScript と Astro のソースを直接配布し、Starlight の `plugins` 配列内（`plugins: [folio()]`）にマウントします。トップレベルの Astro インテグレーションではなく Starlight プラグインであるため、`astro add` は正しいインストール方法ではありません。
- Starlight の `docsSchema` を `folioSchema` で拡張し、`tocCompact`、`printable`、`watermark`、`copyable`、`cover`、`foldQuestionHeadings`、`contentPassword` をフロントマターで使用できるようにします。
- オプションのピア依存関係は特定の機能を使う場合にのみ必要です。OG シェア画像には `satori`、`@resvg/resvg-js`、`sharp`、ビルド後の SVG 最適化には `svgo`、SSR アダプターを導入したサイトの `/mcp` には `@modelcontextprotocol/server` が必要です。

### 追加

#### 紙のパレットとゼロ JS のコードテーマ

- 低グレアの 4 つのパレット（`gray`、`green`、`cream`、`dark`）と `system` 追従、ダーク面の `#161512` と `theme-color` の `#1d1c18`、そして Starlight の 2 モードスクリプトが 4 配色の状態を上書きしないようにする空の `ThemeProvider` オーバーライドを備えています。
- 割り込み可能な 420ms の対角線テーマスイープを `transitionSeq` ガードとキャプチャフェーズでのキャンセルとともに実装しました。テーマ以外のルートのビュートランジションは `0s` で実行され、名前付き共有要素のモーフは維持されます。
- 12 種の Shiki テーマ（デフォルトの `folio` と 11 種のプリセット）を CSS 変数で切り替えられ、クライアント側の再ハイライトはゼロです。プレーンテキストとスタイル付き Word/RTF 出力のための分割コピーボタンも、ボタン寸法を一定に保ったまま提供します。
#### 読書タイポグラフィ、フォント、進捗リング

- `ReaderPrefs` はカラム、コンテンツ幅、フォントサイズ、`2.05` の行間、`1.3em` のブロック間隔、コードテーマ、3 状態のテーブル設定（`wrap` / `full` / `scroll`）を永続化します。ネイティブの `<select>` 要素を使わず、カスタムリストボックスを使用します。
- 12 種の CJK フォントと 8 種のラテンフォントがスライスされた中国語 WebFont とともに `unicode-range` で読み込まれ、`ja`、`ko`、`zh-TW` 専用のシステムフォントフォールバックも備えています。
- ヘッダーの TOC ピルとレールのタイトル行に単一 rAF の読書進捗リング（スマートフォンではリング、タブレットとデスクトップではリングとパーセント表示）を配置し、ゼロリフローの `BlockToc` と H2–H4 のデフォルト TOC 深さを実現しています。
#### 37 個のゼロフレームワーク Kit コンポーネントとテーブルソルバー

- `starlight-theme-folio/kit` から 37 のエクスポートを提供します。`AudioPlayer`、構造化 `FileTree`（`FileTreeFolder` / `FileTreeFile`、フィールド単位のリンク上書きマージ、抽出コード）、`FuseButton`（カウントダウン後に `folio:fuse-confirm`、再クリックまたは `Esc` でキャンセル）と `ButtonGroup`、```` ```prompt ```` フェンス付きの `CopyPrompt`、`RichTable`、`MindMap`、URL の `#hash` ディープリンク対応の `Tabs` などが含まれます。
- `.folio-prose-slot` による本文の再進入と表示時の `folio:container-reveal` を備えた任意のコンテナネスト、`smooth-details` による 280ms のスムーズな折りたたみ、`addToast` による明示的な色指定のグローバルトーストをサポートします。
- GFM テーブル、`<RichTable>`、```` ```table ```` DSL で共有される 1 つの純粋なカラム幅ソルバー（`lib/table-layout.ts`）を用意し、`.folio-table-box` で一度だけラップします。
- ビルド時の MDX から Markdown への変換（`build/mdx-degrade.ts`）を `/raw`、`llms*.txt`、MCP コーパスで共有します。
#### MindMap エンジンと統一透かし

- 14 種類のレイアウトを持つ純粋な SVG の MindMap エンジンを ```` ```mindmap ```` フェンス、`<MindMap />`、オプトインの `/mindmap` ワークベンチで利用でき、JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io および SVG/PNG/JPG/PDF/オフライン HTML のエクスポートに対応しています。
- 共有の透かしカーネル（`lib/watermark.ts`）を印刷プレビュー、PDF、ライブ MindMap ビューポート、すべてのエクスポートで共通利用し、ページごとのオプトアウトが可能です。インポート時には MathML と URL の許可リスト、およびアーカイブの上限を強制します。
#### カテゴリ、検索、回答、印刷

- 未分類ページのガード付きの最大 3 階層のカテゴリ、`categories.groups` による複数ボードのグループ化、`links` ショートカットエントリ、`redirectTo`、ロケールごとに分離されたオプトインの `/archives` と `/tags` ページを追加しました。
- ロケール分離されたインデックス、OR セマンティクスによる再帰的なカテゴリフィルター、リクエストトークンによる古い結果の保護を備えた Pagefind 1.6 上の独立 `/search` ページを提供します。レガシーな `/docs/...` のリダイレクトはすべてのロケールプレフィックスをカバーします。
- `<details data-answer>` の折りたたみとヘッダーの 3 状態コントロール、ページ末尾のサマリー、および全幅 border-box テーブル、3 段階の画像サイズ、画像の即時デコードを備えたオプトインの `/print/[...slug]` 白紙シェルを実装しました。
#### 10 ロケールの UI 辞書とデモミラー

- それぞれ 223 個のキーと一致するプレースホルダーを持つ 10 種の同梱 UI ラベルテーブル（`en`、`zh-CN`、`zh-TW`、`fr`、`es`、`pt`、`ru`、`de`、`ja`、`ko`）を用意しました。`zh-tw` と `zh-hant` は繁体字中国語に解決されます。
- デモサイトは 10 ロケールで提供され、それぞれ完全な 64 ページのドキュメントミラー、ローカライズされたナビゲーション、サイドバー、カテゴリツリー、フッターを備えています。繁体字中国語のルートは小文字のキー `zh-tw` と `lang="zh-TW"` を使用します。詳細は[国際化](/ja/features/i18n/)を参照してください。
#### SEO、GEO、MCP、アナリティクス

- デフォルトの OG メタデータ、JSON-LD、`/robots.txt`、`/rss.xml` に加え、オプトインの OG シェア画像、ビルド後の SVGO、`/raw/[...id].md` ミラー、「AI に聞く」分割メニュー、`llms.txt` エクスポート、静的 MCP コーパス、保護された本文のインターセプトを備えた SSR `/mcp` を提供します。詳細は [SEO と GEO](/ja/features/seo-geo/) と [エージェントを接続する](/ja/ai/connect/) を参照してください。
- アイドル時のシングルショット Umami スクリプト注入、ポーリングなしで 1 回だけ取得するフッターの閲覧数・オンラインカウンター、ワークベンチの状態変更に対する重複排除済みの仮想ページビューを実装しました。

### 変更

- **ビジュアルと CSS の契約**: コンポーネントのルートに `not-content` を付与し、カード、コールアウト、アコーディオンは `--folio-pill-border` のヘアラインと `--folio-card-shadow`（印刷時は削除）を共有します。テキストリンクはホバー時にアクセントカラーの破線下線を使用し、カードは `text-decoration: none !important` を維持します。
- **執筆ルール**: `.mdx` 内の太字テキストには `<strong>` を使用します。コールアウトにはネイティブの `:::note[Title]` または Kit の `<Callout>` を使い、すべてのドロップダウンはネイティブの `<select>` ではなく `SelectDropdown.astro` を使用します。
- **数式と互換性のデフォルト**: ネイティブのゼロ JS MathML（`perf.katexOutput: "mathml"`）に同梱の `Latin Modern Math` WOFF2 と `<mtable>` の整列修正を組み合わせています。`compat.colorMixFallback` はデフォルトで有効で、`compat.legacyBrowsers` と `compat.browserNotice` はオプトインです。`mathmlFallback` は `MathMLElement` が欠けている場合にのみ KaTeX のスタイルを読み込みます。
- **パフォーマンスとナビゲーション**: `prosePatch`、`contentVisibility`、`sidebarLazy` の `perf.*` スイッチ（外部の `/sidebar-data.json` は `robots.txt` で禁止）、`4px` のグローバルスクロールバー、`toTransitionName(pathname)` と重複名保護を備えたビュートランジションを導入しました。
- **デモのアーキテクチャ**: ショーケースギャラリーに代わるタスク指向のデモ情報アーキテクチャと、`/ai/connect/` の独立した LLM・エージェントカードを含む 6 つの単一トピックのホームページ機能カードを採用しました。

### 修正

- インライン化された分割コピーのキャレット SVG により上書きされていたアイコンのスタイルを修正し、`FileTree` の行構造とリンクマージを書き直し、ブレークポイント間で正確な TOC 進捗リングの値を復元しました。
- テーマスクリプトが 4 配色のパレットを 2 モードの値で上書きする問題を防ぎ、SSR のサイドバーが空白になるのを防ぐため、サイドバーのカラム回収を `html[data-folio-prefs-ready]` の後に限定するようにしました。
- `[data-folio-copy-prompt]` にヘッダーのコピーランタイムをマウントし、その段落サイズをリーダー設定に紐付けることで `CopyPrompt` の表示を修正しました。また、狭いカラムやタブ内での `FileTree` と `CopyPrompt` のレイアウトの揺れも解消しました。
- ビルド時のインラインアイコンを `*.svg?raw` に切り替え、小さなアイコンが `<use>` 参照を壊すデータ URI に変換されないようにしました。
- クロスロケールの問題を修正しました。具体的には、大文字の繁体字中国語ロケールキーによる重複ネストルート、YAML の description にあるクォートなしのコロン、`PropsTable` のヘッダーラベル欠落、スペイン語とロシア語の例で JSX として解析されていた `<label>` テキスト、韓国語とロシア語の設定ガイドにそれぞれ存在した 50 個の壊れたページ内アンカー、ポルトガル語の印刷ルートプレフィックス、スペイン語 CSS の小数点カンマ、古いままだった 30 コンポーネントや 90 アイコンの記載数を修正しています。

### クイックスタート

パッケージとオプションのビルド用ピア依存関係は、必要な場合にのみインストールしてください。

- パッケージ: 既存の Starlight サイトで `npm install starlight-theme-folio`（または `bun add starlight-theme-folio`）を実行します。
- OG と SVG 最適化のためのオプションのピア依存関係: `npm install -D satori @resvg/resvg-js sharp svgo`。
- `astro.config.mjs` で Starlight の `plugins` 配列に `folio()` をマウントし、`scopedStyleStrategy: "where"` を設定します。完全な設定スニペットは [クイックスタート](/ja/getting-started/quickstart/) と [パッケージ README](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md) にあります。
- `/print`、`/mindmap`、`/archives`、`/tags` などのオプトインのルートは、`folio({ ... })` で有効化されるまで無効のままです。

### マージされたプルリクエスト

初回リリースには、以下のアップストリームのプルリクエストが含まれています。

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1): コントリビューターガイドと GitHub テンプレートです。
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2): カスタムドロップダウンと SEO/GEO の基本機能を備えたスタンドアロンテーマパッケージの抽出です。
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3): バイリンガルのデモサイトと GEO エンドポイントです。
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4): テーマのビジュアル、Kit コンポーネント、Markdown 拡張、読書体験のアップグレードです。
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5): デモの同期とホームページ・カテゴリのスタイル調整です。
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6): 分割コピーのキャレット修正、`FileTree` の書き直し、TOC 進捗リングです。
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7): タスク指向のバイリンガルデモ情報アーキテクチャです。
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8): 8 つの追加 UI 辞書と文字体系別の CJK フォントフォールバックです。
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9): 10 ロケールのデモ配線、8 つの 64 ページドキュメントミラー、汎用化されたペアリングゲートです。
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10): 独立した LLM・エージェントカードを加えたホームページ機能グリッドの再分割です。

### 検証

リリースブランチで実行したチェックは以下のとおりです。

- `npm run format:check`、`npm run lint`、`npm run check:docs`（ペアリング、CJK タイポグラフィ、回答漏洩防止、アイコンの整合性、ネイティブ select のゼロ件確認、description チェック）がすべてパスしています。
- `npm run check`（`astro check`）がエラー 0 件、警告 0 件でパスしています。
- `npm run build` はエラーなく 2,260 ページをビルドし、630 件のドキュメントをカバーする `llms.txt` を出力します。10 ロケールのスモークチェックは、ホーム、ガイド、コンポーネント、印刷ルートですべてパスしています。
- `packages/starlight-theme-folio` 内での `npm pack --dry-run` により、`LICENSE`、`THIRD-PARTY-LICENSES.md`、パッケージ README が含まれ、`node_modules` が除外されていることを確認しています。リリースは `.github/workflows/release.yml` から手動でトリガーします。

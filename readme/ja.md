<p align="center">
  <img src="./assets/cover.png" alt="Folio のエディトリアルな表紙イラスト" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <a href="zh-CN.md">简体中文</a> | <a href="zh-TW.md">繁體中文</a> | <a href="fr.md">Français</a> | <a href="es.md">Español</a> | <a href="pt.md">Português</a> | <a href="ru.md">Русский</a> | <a href="de.md">Deutsch</a> | <strong>日本語</strong> | <a href="ko.md">한국어</a>
</p>

> 紙とインクの質感を表現した読書向けテーマであり、Astro Starlight 向けの高性能ドキュメンテーション・フレームワークです。4 つの紙色パレット、CJK と欧文を分離したフォント指定、JavaScript 不要の数式描画、白紙への印刷、純粋な SVG で動作する MindMap ワークベンチ、そして 37 個のフレームワーク非依存の MDX コンポーネントを備えています。

Folio のサイトは、10 言語対応のインターフェースと Starlight のプラグイン機構を組み合わせています。ライブデモ: [folio.hxcn.dev](https://folio.hxcn.dev/) ｜ パッケージのソース: [packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md)。

## 機能

- **4 つの紙色パレットと JavaScript 不要の 12 種類のコードテーマ**: グレー、グリーン、クリーム、ダークの配色はシステム設定または手動選択に従い、中断可能な 420ms のテーマ遷移を備えています。コードハイライトは 12 種類の Shiki テーマを収録し、CSS 変数によってページを再レンダリングすることなく切り替えられます。プレーンテキストと装飾付き Word/RTF の両方に対応する分割コピーボタンも付属します。
- **分離されたフォント、読者設定、JavaScript 不要の数式**: 12 種類の CJK フォントと 8 種類の欧文フォントのプリセットを `unicode-range` で読み込み、日本語・韓国語・繁体字中国語向けのシステムフォントへのフォールバックを用意しています。読者は段組み、コンテンツ幅、文字サイズ、行間、3 状態の表スタイルを調整できます。数式は同梱の数学フォントを使ってネイティブな MathML にコンパイルされ、クライアント側の KaTeX スクリプトは不要です。
- **カテゴリーツリー、検索、アーカイブ、タグ**: 最大 3 階層のカテゴリー、ビルド時に未分類ページを検出するガード、`categories.groups` による複数ボードのグループ化、`links` によるショートカット登録に対応します。独立した `/search` ページは Pagefind 1.6 を基盤とし、言語ごとに分離されたインデックス、再帰的なカテゴリーフィルター、古い検索結果の混入防止機能を備えています。`/archives` と `/tags` はオプトインで有効化でき、いずれも言語ごとに分離されます。
- **折りたたみ回答、白紙印刷、統一された透かし**: `<details data-answer>` ブロックはデフォルトで折りたたまれ、ヘッダーのトグルから開くことができ、ページ末尾には一覧表が表示されます。オプトインの `/print/...` シェルは黒文字を白背景に、全幅の表と 3 種類の画像サイズで印刷し、MindMap のプレビューや書き出しと設定可能な透かしを共有します。
- **純粋な SVG の MindMap エンジン**: 14 種類のレイアウトを ```` ```mindmap ```` フェンスまたは `<MindMap />` でインライン描画します。オプトインの `/mindmap` 全画面ワークベンチでは編集に加え、JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io、SVG、PNG、JPG、PDF、そしてフォントと透かしを埋め込んだオフライン対話型 HTML の読み込みと書き出しができます。
- **37 個のフレームワーク非依存 Kit コンポーネント**: `AudioPlayer`、構造化されたフォルダーとファイルのノードを持つ `FileTree`、カウントダウン付き取り消し機能を備えた `FuseButton`、`ButtonGroup`、`CopyPrompt`、`RichTable`、`Tabs`、`Callout` などを MDX で直接インポートし、自由にネストできます。GFM、`RichTable`、および ```` ```table ```` DSL は共通の列幅ソルバーを共有し、すべてのコンポーネントは `/raw`、`llms.txt`、MCP コーパスでプレーンな Markdown にフォールバックします。
- **10 言語のインターフェース**: 同梱のラベル辞書は、英語、簡体字中国語、繁体字中国語、フランス語、スペイン語、ポルトガル語、ロシア語、ドイツ語、日本語、韓国語をカバーしています（言語ごとに 223 キーと一致するプレースホルダー）。コンポーネントのオーバーライド、全画面シェル、`/search` や `/categories` などのルートは、いずれも同じテーブルから文字列を読み込みます。
- **SEO、GEO、MCP、パフォーマンスの制御**: OG メタデータ、JSON-LD、`/robots.txt`、`/rss.xml` はデフォルトで有効です。生の Markdown ミラー、「AI に聞く」の分割メニュー、`llms.txt` の書き出し、オプションの `/mcp` ツールはオプトインで提供されます。`perf.*` と `compat.*` のスイッチで描画コストや古いブラウザー向けのフォールバックを調整でき、オプションの Umami カウンターはエントリー時に一度だけ取得され、ポーリングは行いません。

## クイックスタート

Starlight プロジェクトで npm からテーマパッケージをインストールします:

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

Starlight の `plugins` 配列に Folio を追加します（Folio は Starlight のプラグインであり、トップレベルの Astro インテグレーションではありません）:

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

Folio のフロントマター項目が保持されるよう、ドキュメントのコレクションスキーマを拡張します:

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

## パッケージのエクスポート

- `starlight-theme-folio`: Starlight プラグインのデフォルトエクスポートと共通のランタイムヘルパー。
- `starlight-theme-folio/schema`: Starlight のドキュメントコレクション向けフロントマター拡張 `folioSchema`。
- `starlight-theme-folio/kit`: 37 個すべての MDX コンポーネントをまとめたバレルエクスポート。
- `starlight-theme-folio/i18n`: 10 言語のラベルテーブルと、`folioT`、`getFolioLabels` ヘルパー。
- `starlight-theme-folio/categories` と `starlight-theme-folio/locale`: カスタムページで使用するカテゴリーツリーと言語解決のヘルパー。
- `starlight-theme-folio/print` と `starlight-theme-folio/print.css`: 独立した白紙印刷シェルのエクスポート。
- `starlight-theme-folio/build`: OG 画像、`llms.txt`、MCP コーパス、SVG 最適化、CSS 互換性のためのビルドヘルパー。

## リポジトリ構成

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

## ドキュメントとリンク

- ライブデモサイト: [https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- インストールガイド: [docs/user/installation.en.md](../docs/user/installation.en.md)
- 設定ガイド: [docs/user/configuration.en.md](../docs/user/configuration.en.md)
- オプションリファレンス: [docs/reference/options.en.md](../docs/reference/options.en.md)
- CSS トークン: [docs/reference/tokens.en.md](../docs/reference/tokens.en.md)
- サブシステム仕様: [docs/subsystems/index.en.md](../docs/subsystems/index.en.md)
- MCP デプロイガイド: [docs/user/mcp-deployment.en.md](../docs/user/mcp-deployment.en.md)
- コントリビューションとリリースのワークフロー: [CONTRIBUTING.md](../CONTRIBUTING.md)

## ステータスとリリース

- テーマパッケージは `packages/starlight-theme-folio/` にバージョン `0.1.0` として配置されており、npm への初回リリースに向けて準備されています。
- リリースは Changesets（`.changeset/`）と `.github/workflows/release.yml`（手動実行の `workflow_dispatch`）を通じて行われます。`main` はテーマのリリース元ブランチであり、`demo` は 10 言語のデモサイトをホストします。
- オプションのビルド依存パッケージ（`satori`、`@resvg/resvg-js`、`sharp`、`svgo`）とオプションの MCP サーバー依存パッケージ（`@modelcontextprotocol/server`）は、対応する機能を有効にする場合にのみインストールが必要です。

## ライセンス

[MIT ライセンス](../LICENSE) のもとで公開されています。サードパーティーのアセットに関する告知とライセンスは [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md) に記載しています。

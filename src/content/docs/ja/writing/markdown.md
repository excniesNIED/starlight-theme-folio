---
title: Markdown と構文
description: "GFM の基本に加えて、Folio のビルド時拡張：8 色のハイライト、略語、@include スニペット、クリックで拡大する画像、数式対応の図注。"
pubDatetime: 2026-12-27T00:00:00Z
tags: [執筆, markdown]
printable: true
---

Folio のページはすべて標準の Markdown または MDX です。GFM のテーブル、タスクリスト、取り消し線、脚注は設定なしで動作し、10 個のビルド時プラグインがハイライト、略語、ファイル取り込み、画像の拡大、数式対応の図注を追加します。各拡張は `markdown` オプションの下で個別に切り替えられるので、1 つずつ導入できます。

## GFM の基本

タスクリスト、取り消し線、脚注、自動リンクは設定なしで描画されます：

- [x] ページのアウトラインを下書きする
- [ ] 実例を追加する

~~古い構文~~を現在の構文に置き換え、出典を引用し[^gfm]、https://docs.example.com のような裸の URL を貼り付けます。

[^gfm]: 脚注はページの末尾にまとめて表示されます。

上のデモのソース：

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## 8 色でテキストを強調

語句を二重の等号で囲むと、蛍光ペンのようなマークが引かれます。素の形式はオレンジが既定で、末尾の `{.color}` で 8 色のいずれかを選べます。意味別のエイリアスも同じパレットに対応します：==既定のオレンジ==、==yellow=={.yellow}、==blue / info=={.info}、==cyan=={.cyan}、==green / tip=={.tip}、==purple / note=={.note}、==red / danger=={.danger}、==accent=={.accent}。

エイリアスは `info` → 青、`tip` → 緑、`note` → 紫、`caution` / `warn` → オレンジ、`danger` → 赤として解決されます。マークは改行をまたいでも装飾を引き継ぎ、印刷時には紙に安全な淡い色に切り替わります。プラグインはインラインコード、フェンス内のコード、数式ノードをスキップするので、数式内の `==` はそのまま残ります。無効にするには `markdown.marker: false` を設定します。

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## 略語を定義する

FOLIO または WOFF2 にホバーすると、ネイティブの HTML `<abbr>` ツールチップが表示されます。ページのどこかにある定義行がプラグインに展開語を教え、本文中の一致する語は自動的に包まれます。コードスパンとリンクのテキストは対象外です。`markdown.abbreviations` で切り替えます。

*[FOLIO]: Starlight Folio の紙とインクの読書テーマ
*[WOFF2]: Web Open Font Format 2 の圧縮 Web フォント

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## @include でファイルを再利用

`@include` のコメントは、ビルド時に対象ファイルの内容へ展開されます。下のスニペットは、このページからの相対パス `./_snippets/sample.ts` から取り込まれています：

<!-- @include: ./_snippets/sample.ts -->

3 つの形式に対応します：ファイル全体、`{10-25}` による行範囲（どちらの境界も省略可能）、そして対象ファイル内の `#region` / `#endregion` マーカーで区切られた名前付きの `#region` ブロックです。コードの拡張子を持つファイルはその言語のハイライト付きフェンスになり、`.md`、`.mdx`、`.txt` は本文として展開されます。パスはプロジェクトルートの厳密な内側で解決され、外へ出るパスは例外になります。`markdown.includes` で切り替えます。

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## 画像の拡大と図注

下の画像をクリックするとネイティブの `<dialog>` ライトボックスが開きます。閉じるには `Esc` を押すか背景をクリックします。拡大は本文の画像に自動で適用され、リンク内の画像、装飾アイコン、小さなインラインアイコン（32 px 以下）、`data-no-zoom` を付けたものはスキップされます。

![Starlight Folio のマーク](/favicon.svg)

番号付きの図注を付けるには `<figure>` ブロックを書きます。`figureMath` プラグインが `<figcaption>` 内の `$...$` を描画するので、数式とラベルが画像と並んで組まれます：

<figure>
  <img src="/favicon.svg" alt="Starlight Folio のマーク" width="96" height="96" />
  <figcaption>図 1. Folio のマーク。オイラーの恒等式 $e^{i\pi} + 1 = 0$ が図注の中で描画されます。</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## 注意点

- `@include` の対象が存在しない場合やルート外にある場合は、ソースパスと対象パスの両方を示してビルドが失敗します。空の断片を黙って出力することはありません。
- インラインコード、フェンス、数式の中の `==` はハイライトとして扱われません。そこにマークを期待しないでください。
- 略語の照合はコードとリンクをスキップし、定義は本文中の単語単位の一致でだけ発火します。
- プラグインを 1 つ無効にすると（`markdown.<name>: false`）、その構文は素のテキストのままになり、他のプラグインには影響しません。
- リンク内の画像は設計上拡大できません。それ以外の画像を対象外にしたい場合は `data-no-zoom` を付けてください。

## 次のステップ

- スマートな列幅とリッチなセルで [テーブル](/ja/writing/tables/)を組みます。
- 12 種類のゼロ JS テーマと分割コピーで[コードブロック](/ja/writing/code-blocks/)を整えます。
- ネイティブ MathML と Mermaid で[数式と図](/ja/writing/math/)を書きます。
- MDX のコンテナとカードについては [Kit コンポーネント](/ja/components/)を見て回ります。

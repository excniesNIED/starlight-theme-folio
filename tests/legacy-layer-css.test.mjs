import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  emitFolioLegacyLayersCss,
  folioLegacy86Href,
  folioLegacyLayersHref,
  legacySelectorList,
} from "../packages/starlight-theme-folio/build/legacy-layer-css.ts";

describe("legacySelectorList", () => {
  it("Chrome 86 保留作用域类、伪元素与属性字符串", () => {
    assert.equal(
      legacySelectorList('.card:where(.astro-ab) a:where(.astro-ab)::after,[title=":where(.x)"]'),
      '.card.astro-ab a.astro-ab::after,[title=":where(.x)"]'
    );
    assert.equal(
      legacySelectorList(":where(.folio-sidebar-tree) :is(a,button)"),
      ".folio-sidebar-tree :-webkit-any(a,button)"
    );
  });

  it("Chrome 86 的逻辑定位不嵌套否定列表", () => {
    assert.equal(
      legacySelectorList("[lang]:where(:not(:is(:lang(zh),:lang(ja))))"),
      "[lang]:not(:lang(zh)):not(:lang(ja))"
    );
    for (const name of [":-webkit-any", ":is"]) {
      assert.equal(
        legacySelectorList(`.menu:where(.astro-m):not(${name}(:lang(ar),:lang(he)))`),
        ".menu.astro-m:not(:lang(ar)):not(:lang(he))"
      );
    }
  });

  it("复杂正文隔离条件不放宽，选择器列表中的有效分支仍然生效", () => {
    assert.equal(legacySelectorList(".sl-markdown-content li:not(:where(.not-content *))"), "");
    assert.equal(legacySelectorList(".a:has(img),.b:where(.astro-c)"), ".b.astro-c");
  });
});

describe("emitFolioLegacyLayersCss", () => {
  it("生成两份独立回退，保留层序、条件与原文件，不引入其他页面的全局样式", t => {
    const dir = mkdtempSync(join(tmpdir(), "folio-legacy-css-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const assets = join(dir, "_astro");
    mkdirSync(assets);
    const core =
      "@layer starlight.core{.header:where(.astro-h){position:fixed}}@layer starlight.base{body{margin:0}}";
    const page =
      "@media (min-width:50rem){@supports (display:grid){.card:where(.astro-c),.unrelated{display:grid}}}body{color:red}";
    writeFileSync(join(assets, "middleware.abc.css"), core);
    writeFileSync(join(assets, "index.xyz.css"), page);
    emitFolioLegacyLayersCss(dir, { info() {}, warn() {} });
    const layers = readFileSync(join(dir, "folio-legacy-layers.css"), "utf8");
    const chrome86 = readFileSync(join(dir, "folio-legacy-86.css"), "utf8");
    assert.match(layers, /body\{margin:0\}.*\.header:where\(\.astro-h\)/s);
    assert.doesNotMatch(layers, /\.card/);
    assert.match(chrome86, /\.header\.astro-h\{position:fixed\}/);
    assert.match(
      chrome86,
      /@media \(min-width:50rem\)\{@supports \(display:grid\)\{\.card\.astro-c\{display:grid\}/
    );
    assert.doesNotMatch(chrome86, /@layer|:where|unrelated|color:red/);
    assert.equal(readFileSync(join(assets, "middleware.abc.css"), "utf8"), core);
    assert.equal(readFileSync(join(assets, "index.xyz.css"), "utf8"), page);
  });

  it("无分层规则时不产出回退文件", t => {
    const dir = mkdtempSync(join(tmpdir(), "folio-legacy-empty-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const assets = join(dir, "_astro");
    mkdirSync(assets);
    writeFileSync(join(assets, "index.xyz.css"), "body{color:red}");
    emitFolioLegacyLayersCss(dir, { info() {}, warn() {} });
    assert.throws(() => readFileSync(join(dir, "folio-legacy-layers.css"), "utf8"));
    assert.throws(() => readFileSync(join(dir, "folio-legacy-86.css"), "utf8"));
  });
});

describe("legacy sheet hrefs", () => {
  it("base 路径规范化后两份回退地址同源", () => {
    assert.equal(folioLegacyLayersHref("/"), "/folio-legacy-layers.css");
    assert.equal(folioLegacy86Href("/"), "/folio-legacy-86.css");
    assert.equal(folioLegacyLayersHref("/docs/"), "/docs/folio-legacy-layers.css");
    assert.equal(folioLegacy86Href("docs"), "/docs/folio-legacy-86.css");
  });
});

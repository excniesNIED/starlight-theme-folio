/**
 * `@layer` legacy fallback (Chrome < 99 / Safari < 15.4 / Firefox < 97).
 *
 * After build, flattened layered rules are written to `dist/folio-legacy-layers.css`
 * (only rules inside `@layer` are flattened; original CSS files are untouched).
 * An inline script emitted by `Head.astro` loads that sheet ahead of all other
 * stylesheets and flattens inline `<style>` `@layer` blocks only in engines that
 * lack `CSSLayerBlockRule`.
 */
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import type { AtRule, ChildNode, Container } from "postcss";
import selectorParser from "postcss-selector-parser";
import type { Pseudo } from "postcss-selector-parser";

/** Layer order declared by Starlight (`@astrojs/starlight` `layers.css`). */
export const STARLIGHT_LAYER_ORDER: readonly string[] = [
  "starlight.base",
  "starlight.reset",
  "starlight.core",
  "starlight.content",
  "starlight.components",
  "starlight.components.icon",
  "starlight.components.aside",
  "starlight.utils",
];

const ANONYMOUS = "__anonymous__";

function hasLayer(node: ChildNode): boolean {
  if (node.type !== "atrule") return false;
  let found = false;
  (node as AtRule).walkAtRules("layer", () => {
    found = true;
    return false;
  });
  return found;
}

function pushBucket(
  buckets: Map<string, ChildNode[]>,
  order: string[],
  name: string,
  node: ChildNode
): void {
  const key = name || ANONYMOUS;
  if (!buckets.has(key)) {
    buckets.set(key, []);
    if (key !== ANONYMOUS && !order.includes(key)) order.push(key);
  }
  buckets.get(key)!.push(node);
}

function collectLayered(
  container: Container<ChildNode>,
  layer: string | null,
  buckets: Map<string, ChildNode[]>,
  order: string[]
): void {
  for (const node of container.nodes ?? []) {
    if (node.type === "atrule" && node.name === "layer") {
      if (!node.nodes) {
        for (const name of node.params
          .split(",")
          .map(s => s.trim())
          .filter(Boolean)) {
          if (!order.includes(name)) order.push(name);
        }
        continue;
      }
      const name = node.params.trim();
      collectLayered(node, layer && name ? `${layer}.${name}` : layer || name, buckets, order);
      continue;
    }
    if (node.type === "atrule" && node.nodes && hasLayer(node)) {
      const inner = new Map<string, ChildNode[]>();
      const innerOrder: string[] = [];
      collectLayered(node, layer, inner, innerOrder);
      for (const name of innerOrder) {
        const wrapper = node.clone({ nodes: [] });
        for (const child of inner.get(name) ?? []) wrapper.append(child);
        pushBucket(buckets, order, name, wrapper);
      }
      continue;
    }
    if (layer) pushBucket(buckets, order, layer, node.clone());
  }
}

function buildLayerRoot(
  buckets: Map<string, ChildNode[]>,
  order: string[]
): { root: postcss.Root; rules: number } {
  const root = postcss.root();
  let rules = 0;
  for (const name of [...order, ANONYMOUS]) {
    for (const node of buckets.get(name) ?? []) {
      root.append(node);
      rules += 1;
    }
  }
  return { root, rules };
}

export interface FlattenLayeredCssOptions {
  /** Starting layer order (shared across multiple files to keep global order). */
  order?: string[];
}

export interface FlattenLayeredCssResult {
  css: string;
  rules: number;
  order: string[];
}

/**
 * Flatten all `@layer` rules in a CSS string into Starlight layer order.
 * Unlayered rules are omitted from the returned CSS.
 */
export function flattenLayeredCss(
  css: string,
  options: FlattenLayeredCssOptions = {}
): FlattenLayeredCssResult {
  const buckets = new Map<string, ChildNode[]>();
  const order = [...(options.order ?? STARLIGHT_LAYER_ORDER)];
  collectLayered(postcss.parse(css), null, buckets, order);
  const { root, rules } = buildLayerRoot(buckets, order);
  return { css: root.toString(), rules, order };
}

/**
 * Downgrade a selector list for Chrome 86–87 (no `:where()` / `:is()` / `:has()`).
 * Simple `:where()` / `:is()` argument lists become plain classes or `:-webkit-any()`;
 * Lightning CSS logical-position `:not(:-webkit-any(:lang(...)))` is split into chained
 * `:not(:lang(...))` (Chrome 86 forbids nested `any` inside `:not`). Selectors that cannot
 * be expressed (`:has`, complex combinators inside negation) are dropped entirely and
 * covered by `legacy-readable.css` instead of being loosened.
 */
export function legacySelectorList(input: string): string {
  const list = selectorParser().astSync(input);
  const output: string[] = [];
  for (const selector of list.nodes) {
    let supported = true;
    // Walk inner-to-outer so replacing an outer `:where()` never hides inner pseudos.
    const pseudos: Pseudo[] = [];
    selector.walkPseudos(node => {
      pseudos.push(node);
    });
    for (const pseudo of [...pseudos].reverse()) {
      if (pseudo.value === ":has") {
        supported = false;
        break;
      }
      if (pseudo.value === ":not" && pseudo.nodes.length === 1) {
        const arg = pseudo.first;
        const any = arg?.first as Pseudo | undefined;
        if (
          arg &&
          arg.nodes.length === 1 &&
          any?.value === ":-webkit-any" &&
          any.nodes.every(s => s.nodes.length === 1 && s.first?.value === ":lang")
        ) {
          pseudo.replaceWith(...any.nodes.map(s => pseudo.clone({ nodes: [s.clone()] })));
        }
      }
      if (pseudo.value !== ":where" && pseudo.value !== ":is") continue;
      const args = pseudo.nodes;
      if (args.some(arg => arg.nodes.some(node => node.type === "combinator"))) {
        supported = false;
        break;
      }
      if (
        args.length === 1 &&
        args[0].nodes.every(n => n.type === "class" || n.type === "pseudo")
      ) {
        pseudo.replaceWith(...args[0].nodes.map(n => n.clone()));
      } else {
        pseudo.value = ":-webkit-any";
      }
    }
    if (supported) output.push(selector.toString());
  }
  return output.join(",");
}

/**
 * Collect unlayered Astro-scoped rules (`:where(.astro-*)`, `:where(.folio-sidebar-tree)`)
 * so the Chrome 86 sheet keeps component scoping. Media / supports wrappers are preserved;
 * layered rules are skipped (they are flattened separately) and dark / print / desktop
 * conditions are never hoisted to global scope.
 */
function collectScoped(container: Container<ChildNode>, target: Container<ChildNode>): void {
  for (const node of container.nodes ?? []) {
    if (node.type === "rule" && node.selector.includes(":where(")) {
      const scoped = node.selectors.filter(
        s => s.includes(":where(.astro-") || s.includes(":where(.folio-sidebar-tree)")
      );
      if (scoped.length) target.append(node.clone({ selector: scoped.join(",") }));
    } else if (node.type === "atrule" && node.nodes && node.name !== "layer") {
      const wrapper = node.clone({ nodes: [] });
      collectScoped(node, wrapper);
      if (wrapper.nodes?.length) target.append(wrapper);
    }
  }
}

function assetRank(file: string): number {
  const name = path.basename(file);
  if (name.startsWith("middleware")) return 0;
  if (name.startsWith("ec.")) return 1;
  return 2;
}

export interface LegacyLayerLogger {
  warn(msg: string): void;
  info?(msg: string): void;
}

/**
 * Scan `outDir/_astro/*.css` and write flattened layered rules to
 * `outDir/folio-legacy-layers.css`. Call from `astro:build:done`.
 */
export function emitFolioLegacyLayersCss(outDir: string, logger?: LegacyLayerLogger): void {
  const astroDir = path.join(outDir, "_astro");
  let files: string[];
  try {
    files = fs
      .readdirSync(astroDir)
      .filter(name => name.endsWith(".css"))
      .sort((a, b) => assetRank(a) - assetRank(b) || a.localeCompare(b));
  } catch (error) {
    logger?.warn(
      `[folio:legacy-layers] Unable to read CSS assets in ${astroDir}: ${String(error)}`
    );
    return;
  }

  const buckets = new Map<string, ChildNode[]>();
  const order = [...STARLIGHT_LAYER_ORDER];
  const scoped = postcss.root();
  let sources = 0;
  for (const name of files) {
    const full = path.join(astroDir, name);
    let css: string;
    try {
      css = fs.readFileSync(full, "utf8");
    } catch (error) {
      logger?.warn(`[folio:legacy-layers] Failed to read ${name}: ${String(error)}`);
      continue;
    }
    if (!css.includes("@layer") && !css.includes(":where(")) continue;
    try {
      const sheet = postcss.parse(css);
      collectScoped(sheet, scoped);
      if (css.includes("@layer")) {
        collectLayered(sheet, null, buckets, order);
        sources += 1;
      }
    } catch (error) {
      logger?.warn(`[folio:legacy-layers] Failed to parse layers in ${name}: ${String(error)}`);
    }
  }

  const { root, rules } = buildLayerRoot(buckets, order);
  if (rules === 0) return;

  const target = path.join(outDir, "folio-legacy-layers.css");
  fs.writeFileSync(target, root.toString(), "utf8");

  // Second sheet for Chrome 86–87: append scoped rules, then downgrade selectors.
  // The first sheet keeps original specificity for engines that understand `:where()`.
  root.append(scoped);
  root.walkRules(rule => {
    if (!/:(where|is|has|-webkit-any)\(/.test(rule.selector)) return;
    const selector = legacySelectorList(rule.selector);
    if (!selector) {
      rule.remove();
      return;
    }
    rule.selector = selector;
    // Minifier output may collapse a prefixed and a standard rule into identical text.
    if (rule.prev()?.toString() === rule.toString()) rule.remove();
  });
  fs.writeFileSync(path.join(outDir, "folio-legacy-86.css"), root.toString(), "utf8");
  logger?.info?.(
    `[folio:legacy-layers] Flattened ${rules} layered rules from ${sources} stylesheets -> folio-legacy-layers.css, folio-legacy-86.css`
  );
}

function legacySheetHref(baseUrl: string, file: string): string {
  const trimmed = (baseUrl || "/").trim().replace(/\/+$/, "");
  const prefix =
    !trimmed || trimmed === "/" ? "" : trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${prefix}/${file}`;
}

/** Normalize a base URL path to a `<base>/folio-legacy-layers.css` href. */
export function folioLegacyLayersHref(baseUrl: string): string {
  return legacySheetHref(baseUrl, "folio-legacy-layers.css");
}

/** Normalize a base URL path to the Chrome 86–87 `<base>/folio-legacy-86.css` href. */
export function folioLegacy86Href(baseUrl: string): string {
  return legacySheetHref(baseUrl, "folio-legacy-86.css");
}

/**
 * Self-contained classic inline script for `Head.astro` (when `compat.legacyBrowsers`):
 * polyfills `Object.hasOwn`, `.at`, `.findLast*`; loads `folio-legacy-layers.css`
 * (or `folio-legacy-86.css` when `:where()` is unsupported) before other stylesheets;
 * flattens inline `<style>` `@layer` blocks and downgrades inline `:where(.astro-*)`
 * scoping into sibling `<style data-folio-legacy-layer-copy>` nodes via MutationObserver
 * + `astro:after-swap`. Sets `data-folio-legacy-ready` once the fallback sheet loads and
 * carries both the link and the marker across `astro:before-swap`.
 */
export function legacyLayerInlineLoaderScript(baseUrl: string): string {
  const href = folioLegacyLayersHref(baseUrl);
  const href86 = folioLegacy86Href(baseUrl);
  return `(() => {
if (typeof CSSLayerBlockRule !== "undefined") return;
if (window.__folioLegacyLayersInit) return;
window.__folioLegacyLayersInit = true;
var def = function (obj, name, fn) {
  try { Object.defineProperty(obj, name, { value: fn, configurable: true, writable: true }); } catch (e) {}
};
if (!Object.hasOwn) def(Object, "hasOwn", function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
var at = function (n) { n = Math.trunc(n) || 0; return n < 0 ? this[this.length + n] : this[n]; };
if (!Array.prototype.at) def(Array.prototype, "at", at);
if (!String.prototype.at) def(String.prototype, "at", at);
var findLastIndex = function (fn, thisArg) {
  for (var i = this.length - 1; i >= 0; i--) if (fn.call(thisArg, this[i], i, this)) return i;
  return -1;
};
if (!Array.prototype.findLastIndex) def(Array.prototype, "findLastIndex", findLastIndex);
if (!Array.prototype.findLast) def(Array.prototype, "findLast", function (fn, thisArg) {
  var i = findLastIndex.call(this, fn, thisArg);
  return i < 0 ? undefined : this[i];
});
var LINK_ID = "folio-legacy-layers";
var HREF = ${JSON.stringify(href)};
var HREF_86 = ${JSON.stringify(href86)};
var needsSelectors = !(window.CSS && CSS.supports && CSS.supports("selector(:where(*))"));
var head = document.head || document.getElementsByTagName("head")[0] || document.documentElement;
var link = function () {
  var el = document.getElementById(LINK_ID);
  if (el) return el;
  el = document.createElement("link");
  el.id = LINK_ID;
  el.rel = "stylesheet";
  el.href = needsSelectors ? HREF_86 : HREF;
  el.onload = function () {
    if (el.isConnected) document.documentElement.setAttribute("data-folio-legacy-ready", "");
  };
  var first = head.querySelector('link[rel="stylesheet"]');
  if (first && first.parentNode) first.parentNode.insertBefore(el, first);
  else head.appendChild(el);
  return el;
};
var flatten = function (css) {
  var out = "";
  var i = 0;
  for (;;) {
    var atPos = css.indexOf("@layer", i);
    if (atPos < 0) { out += css.slice(i); break; }
    var open = css.indexOf("{", atPos);
    var semi = css.indexOf(";", atPos);
    if (open < 0 || (semi >= 0 && semi < open)) {
      out += css.slice(i, atPos);
      i = semi < 0 ? css.length : semi + 1;
      continue;
    }
    var depth = 1;
    var j = open + 1;
    while (j < css.length && depth > 0) {
      var ch = css.charAt(j);
      if (ch === "{") depth += 1;
      else if (ch === "}") depth -= 1;
      j += 1;
    }
    out += css.slice(i, atPos) + flatten(css.slice(open + 1, j - 1));
    i = j;
  }
  return out;
};
var mount = function (styleEl) {
  if (!styleEl || styleEl.getAttribute("id") === LINK_ID) return;
  if (styleEl.hasAttribute("data-folio-legacy-layer")) return;
  var css = styleEl.textContent || "";
  var layered = css.indexOf("@layer") >= 0;
  if (!layered && !(needsSelectors && css.indexOf(":where(.astro-") >= 0)) return;
  styleEl.setAttribute("data-folio-legacy-layer", "");
  var copy = document.createElement("style");
  copy.setAttribute("data-folio-legacy-layer-copy", "");
  var flat = layered ? flatten(css) : css;
  copy.textContent = needsSelectors ? flat.replace(/:where\\((\\.astro-[a-z0-9_-]+)\\)/gi, "$1") : flat;
  if (layered) {
    var anchor = link();
    if (typeof anchor.after === "function") anchor.after(copy);
    else if (anchor.parentNode) anchor.parentNode.insertBefore(copy, anchor.nextSibling);
  } else if (typeof styleEl.after === "function") styleEl.after(copy);
  else if (styleEl.parentNode) styleEl.parentNode.insertBefore(copy, styleEl.nextSibling);
};
var mountAll = function () {
  var styles = document.querySelectorAll("style");
  for (var k = 0; k < styles.length; k++) mount(styles[k]);
};
link();
mountAll();
if (typeof MutationObserver !== "undefined") {
  var observer = new MutationObserver(function (records) {
    for (var r = 0; r < records.length; r++) {
      var added = records[r].addedNodes;
      for (var n = 0; n < added.length; n++) {
        var node = added[n];
        if (node.nodeType === 1 && node.tagName === "STYLE") mount(node);
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}
document.addEventListener("astro:before-swap", function (event) {
  var newDocument = event.newDocument;
  if (!newDocument) return;
  var el = link();
  if (!newDocument.getElementById(LINK_ID)) newDocument.head.prepend(el.cloneNode());
  if (document.documentElement.hasAttribute("data-folio-legacy-ready"))
    newDocument.documentElement.setAttribute("data-folio-legacy-ready", "");
});
document.addEventListener("astro:after-swap", function () {
  link();
  mountAll();
});
})();`;
}

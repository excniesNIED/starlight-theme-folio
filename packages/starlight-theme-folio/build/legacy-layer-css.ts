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
    if (!css.includes("@layer")) continue;
    try {
      collectLayered(postcss.parse(css), null, buckets, order);
      sources += 1;
    } catch (error) {
      logger?.warn(`[folio:legacy-layers] Failed to parse layers in ${name}: ${String(error)}`);
    }
  }

  const { root, rules } = buildLayerRoot(buckets, order);
  if (rules === 0) return;

  const target = path.join(outDir, "folio-legacy-layers.css");
  fs.writeFileSync(target, root.toString(), "utf8");
  logger?.info?.(
    `[folio:legacy-layers] Flattened ${rules} layered rules from ${sources} stylesheets -> folio-legacy-layers.css`
  );
}

/** Normalize a base URL path to a `<base>/folio-legacy-layers.css` href. */
export function folioLegacyLayersHref(baseUrl: string): string {
  const trimmed = (baseUrl || "/").trim().replace(/\/+$/, "");
  const prefix =
    !trimmed || trimmed === "/" ? "" : trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${prefix}/folio-legacy-layers.css`;
}

/**
 * Self-contained classic inline script for `Head.astro` (when `compat.legacyBrowsers`):
 * polyfills `Object.hasOwn`, `.at`, `.findLast*`; loads `folio-legacy-layers.css`
 * before other stylesheets; flattens inline `<style>` `@layer` blocks into sibling
 * `<style data-folio-legacy-layer-copy>` nodes via MutationObserver + `astro:after-swap`.
 */
export function legacyLayerInlineLoaderScript(baseUrl: string): string {
  const href = folioLegacyLayersHref(baseUrl);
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
var head = document.head || document.getElementsByTagName("head")[0] || document.documentElement;
var link = function () {
  var el = document.getElementById(LINK_ID);
  if (el) return el;
  el = document.createElement("link");
  el.id = LINK_ID;
  el.rel = "stylesheet";
  el.href = HREF;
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
  if (css.indexOf("@layer") < 0) return;
  styleEl.setAttribute("data-folio-legacy-layer", "");
  var copy = document.createElement("style");
  copy.setAttribute("data-folio-legacy-layer-copy", "");
  copy.textContent = flatten(css);
  var anchor = link();
  if (typeof anchor.after === "function") anchor.after(copy);
  else if (anchor.parentNode) anchor.parentNode.insertBefore(copy, anchor.nextSibling);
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
document.addEventListener("astro:after-swap", function () {
  link();
  mountAll();
});
})();`;
}

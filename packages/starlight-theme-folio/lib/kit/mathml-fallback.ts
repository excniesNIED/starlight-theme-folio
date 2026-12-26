/**
 * MathML runtime fallback for browsers without `MathMLElement` (e.g. Chrome < 109).
 *
 * Runs only when Folio is configured with `perf.katexOutput === "mathml"` and the
 * browser lacks MathML Core; dynamically loads KaTeX + its CSS and replaces
 * `<math>` elements carrying a TeX `<annotation>` with rendered HTML.
 */
import katexCssUrl from "katex/dist/katex.min.css?url";
import folioConfig from "virtual:starlight-theme-folio/config";

let cssPromise: Promise<void> | null = null;
let swapListenerBound = false;
let runQueue: Promise<void> = Promise.resolve();

// Promise.withResolvers is unavailable on Chrome < 119 — the exact browsers this fallback serves.
function createDeferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
} {
  let resolveFn: ((value: T | PromiseLike<T>) => void) | undefined;
  const promise = new Promise<T>(res => {
    resolveFn = res;
  });
  return {
    promise,
    resolve: value => resolveFn?.(value),
  };
}

function loadKatexCss(): Promise<void> {
  if (cssPromise) return cssPromise;
  const deferred = createDeferred<void>();
  cssPromise = deferred.promise;
  const existing = document.querySelector<HTMLLinkElement>("link[data-folio-katex-fallback-css]");
  if (existing) {
    deferred.resolve(undefined);
    return cssPromise;
  }
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = katexCssUrl;
  link.setAttribute("data-folio-katex-fallback-css", "");
  const done = () => {
    clearTimeout(timer);
    deferred.resolve(undefined);
  };
  const timer = setTimeout(done, 3000);
  link.addEventListener("load", done, { once: true });
  link.addEventListener("error", done, { once: true });
  document.head.appendChild(link);
  return cssPromise;
}

async function renderMathNow(): Promise<void> {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  if (folioConfig.perf.katexOutput !== "mathml") return;
  if (typeof MathMLElement !== "undefined") return;

  const formulas = document.querySelectorAll<HTMLElement>(
    ".sl-markdown-content math, #print-root math"
  );
  if (formulas.length === 0) return;

  const candidates: Array<{ math: HTMLElement; tex: string; display: boolean }> = [];
  for (const math of Array.from(formulas)) {
    if (math.closest(".katex")) continue;
    const tex = math.querySelector('annotation[encoding="application/x-tex"]')?.textContent;
    if (!tex) continue;
    candidates.push({ math, tex, display: math.getAttribute("display") === "block" });
  }
  if (candidates.length === 0) return;

  const [katexMod] = await Promise.all([import("katex"), loadKatexCss()]);
  const katex = katexMod.default ?? katexMod;

  for (const { math, tex, display } of candidates) {
    if (!math.isConnected) continue;
    const html = katex.renderToString(tex, {
      displayMode: display,
      output: "html",
      throwOnError: false,
    });
    const template = document.createElement("template");
    template.innerHTML = html;
    const holder = document.createElement(display ? "div" : "span");
    holder.className = "folio-math-fallback";
    holder.appendChild(template.content);
    math.replaceWith(holder);
  }
}

/**
 * Initialize MathML -> KaTeX HTML fallback on the current page. Safe to call
 * repeatedly; calls are serialized so swapped content never races replacements.
 */
export function initFolioMathFallback(): Promise<void> {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return Promise.resolve();
  }
  if (folioConfig.perf.katexOutput !== "mathml") return Promise.resolve();
  if (typeof MathMLElement !== "undefined") return Promise.resolve();

  if (!swapListenerBound) {
    swapListenerBound = true;
    document.addEventListener("astro:after-swap", () => {
      void initFolioMathFallback();
    });
  }

  const next = runQueue.then(renderMathNow, renderMathNow);
  runQueue = next.catch(() => {});
  return next;
}

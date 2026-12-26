/**
 * Client runtime for externalized lazy sidebar groups (`options.perf.sidebarLazy`).
 *
 * - Fetches the compact sidebar tree once per content version and caches it in memory.
 * - Deduplicates concurrent requests, aborts after 6s, and warms the cache on idle
 *   and on pointer/focus/touch interaction with the sidebar container.
 * - Listens on `document` in the CAPTURE phase for non-bubbling `<details>` `toggle`.
 * - Verifies group label at `data-folio-sb-path` against `data-folio-sb-label`,
 *   falling back to a sibling label lookup; when neither matches (stale page from a
 *   previous deploy), removes lazy behavior and keeps the SSR fallback link intact.
 *
 * Browser-only module: never import `node:*` or server-only modules here.
 */

import {
  resolveCompactGroupForPath,
  type CompactBadge,
  type CompactSidebarGroup,
  type CompactSidebarNode,
} from "./sidebar-data.js";

interface SidebarIconUrls {
  caret: string;
  external: string;
}

interface SidebarTreeSource {
  src: string;
  version: string;
  labelLoading: string;
  icons: SidebarIconUrls;
}

const FETCH_TIMEOUT_MS = 6000;
const SVG_NS = "http://www.w3.org/2000/svg";

let cachedKey = "";
let cachedTree: CompactSidebarNode[] | null = null;
let inflightKey = "";
let inflightPromise: Promise<CompactSidebarNode[] | null> | null = null;
let listenersBound = false;
let warmScheduled = false;
let idleCallbackHandle: number | null = null;
let timeoutWarmHandle: number | null = null;

const hydrating = new WeakSet<HTMLDetailsElement>();
const boundContainers = new WeakSet<HTMLElement>();

function directChildUl(details: HTMLDetailsElement): HTMLUListElement | null {
  for (let i = 0; i < details.children.length; i++) {
    const child = details.children[i];
    if (child instanceof HTMLUListElement) return child;
  }
  return null;
}

function normalizePathname(href: string): string {
  try {
    const url = new URL(href, location.origin);
    if (url.origin !== location.origin) return "";
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.length > 1 && pathname.endsWith("/")) pathname = pathname.slice(0, -1);
    return pathname;
  } catch {
    return "";
  }
}

function buildFetchUrl(src: string, version: string): string {
  if (!version) return src;
  const sep = src.includes("?") ? "&" : "?";
  return `${src}${sep}v=${encodeURIComponent(version)}`;
}

function sidebarTreeCacheKey(src: string, version: string): string {
  return version ? `${src}?v=${version}` : src;
}

function loadSidebarTree(source: SidebarTreeSource): Promise<CompactSidebarNode[] | null> {
  const { src, version } = source;
  const key = sidebarTreeCacheKey(src, version);
  if (cachedTree && cachedKey === key) return Promise.resolve(cachedTree);
  if (inflightPromise && inflightKey === key) return inflightPromise;

  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : null;

  const tracked: Promise<CompactSidebarNode[] | null> = fetch(buildFetchUrl(src, version), {
    credentials: "same-origin",
    ...(controller ? { signal: controller.signal } : {}),
  })
    .then(res => (res.ok ? (res.json() as Promise<CompactSidebarNode[]>) : null))
    .then(tree => {
      if (Array.isArray(tree)) {
        cachedTree = tree;
        cachedKey = key;
        return tree;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      if (timer !== null) window.clearTimeout(timer);
      if (inflightPromise === tracked) {
        inflightPromise = null;
        inflightKey = "";
      }
    });

  inflightKey = key;
  inflightPromise = tracked;
  return tracked;
}

function isCompactLink(
  node: CompactSidebarNode
): node is Extract<CompactSidebarNode, { h: string }> {
  return "h" in node;
}

function createBadgeEl(badge: CompactBadge): HTMLSpanElement {
  const span = document.createElement("span");
  const classes = ["sl-badge"];
  if (badge[1]) classes.push(badge[1]);
  if (badge[2]) classes.push(badge[2]);
  span.className = classes.join(" ");
  span.textContent = badge[0];
  return span;
}

function createSvgUseIcon(
  iconHrefValue: string,
  className: string,
  size: number,
  filled: boolean
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  if (filled) {
    svg.setAttribute("fill", "currentColor");
  } else {
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
  }
  svg.setAttribute("aria-hidden", "true");
  if (iconHrefValue) {
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", iconHrefValue);
    svg.appendChild(use);
  }
  return svg;
}

function groupHasChildGroups(group: CompactSidebarGroup): boolean {
  for (const child of group.i) {
    if (!isCompactLink(child)) return true;
  }
  return false;
}

function buildSublistItems(
  items: CompactSidebarNode[],
  parentPath: string,
  currentPath: string,
  icons: SidebarIconUrls
): DocumentFragment {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < items.length; i++) {
    const node = items[i];
    const li = document.createElement("li");
    if (isCompactLink(node)) {
      const a = document.createElement("a");
      a.setAttribute("href", node.h);
      if (node.cls) a.className = node.cls;
      if (node.t) a.setAttribute("target", node.t);
      if (node.r) a.setAttribute("rel", node.r);
      const isExternal = node.e === 1 || /^https?:\/\//i.test(node.h.trim());
      if (isExternal) a.setAttribute("data-folio-external", "true");
      if (!isExternal && node.m !== 1 && currentPath && normalizePathname(node.h) === currentPath) {
        a.setAttribute("aria-current", "page");
      }

      const labelSpan = document.createElement("span");
      labelSpan.textContent = node.l;
      a.appendChild(labelSpan);
      if (isExternal) {
        a.appendChild(createSvgUseIcon(icons.external, "folio-sb-external", 12, false));
      }
      if (node.b) a.appendChild(createBadgeEl(node.b));
      li.appendChild(a);
    } else {
      const childPath = parentPath ? `${parentPath}.${i}` : String(i);
      const details = document.createElement("details");
      details.setAttribute("data-folio-sb-path", childPath);
      details.setAttribute("data-folio-sb-label", node.g);
      if (groupHasChildGroups(node)) details.setAttribute("data-folio-sb-has-groups", "1");

      const summary = document.createElement("summary");
      const groupLabel = document.createElement("span");
      groupLabel.className = "group-label";
      const largeSpan = document.createElement("span");
      largeSpan.className = "large";
      largeSpan.textContent = node.g;
      groupLabel.appendChild(largeSpan);
      if (node.b) groupLabel.appendChild(createBadgeEl(node.b));
      summary.appendChild(groupLabel);
      summary.appendChild(createSvgUseIcon(icons.caret, "caret", 20, true));
      details.appendChild(summary);

      if (node.c === 1) {
        details.setAttribute("data-folio-sb-lazy", "1");
        details.appendChild(document.createElement("ul"));
      } else {
        details.setAttribute("open", "");
        const ul = document.createElement("ul");
        ul.appendChild(buildSublistItems(node.i, childPath, currentPath, icons));
        details.appendChild(ul);
      }
      li.appendChild(details);
    }
    frag.appendChild(li);
  }
  return frag;
}

async function hydrateLazyDetails(details: HTMLDetailsElement): Promise<void> {
  if (details.dataset.folioSbLazy !== "1" || hydrating.has(details)) return;
  const pathStr = details.dataset.folioSbPath ?? "";
  if (!pathStr) return;

  const root = details.closest<HTMLElement>("[data-folio-sidebar-src]");
  if (!root || !root.dataset.folioSidebarSrc) return;

  const source: SidebarTreeSource = {
    src: root.dataset.folioSidebarSrc,
    version: root.dataset.folioSidebarVersion ?? "",
    labelLoading: root.dataset.labelLoading || "Loading sidebar items…",
    icons: {
      caret: root.dataset.iconCaret || "",
      external: root.dataset.iconExternal || "",
    },
  };

  hydrating.add(details);
  let loadingLi: HTMLLIElement | null = null;
  try {
    const ul = directChildUl(details) ?? document.createElement("ul");
    if (!ul.parentNode) details.appendChild(ul);

    let tree =
      cachedTree && cachedKey === sidebarTreeCacheKey(source.src, source.version)
        ? cachedTree
        : null;
    if (!tree) {
      loadingLi = document.createElement("li");
      loadingLi.className = "folio-sb-loading";
      loadingLi.setAttribute("data-folio-sb-loading", "");
      loadingLi.textContent = source.labelLoading;
      ul.appendChild(loadingLi);
      tree = await loadSidebarTree(source);
      if (loadingLi && loadingLi.parentNode === ul) ul.removeChild(loadingLi);
      loadingLi = null;

      if (!details.isConnected || details.dataset.folioSbLazy !== "1") return;
    }

    if (!tree) {
      // Network error or timeout: keep `data-folio-sb-lazy="1"` and fallback links so the
      // next open (toggle) retries automatically and navigation never breaks meanwhile.
      return;
    }

    const resolved = resolveCompactGroupForPath(tree, pathStr, details.dataset.folioSbLabel ?? "");
    details.removeAttribute("data-folio-sb-lazy");
    if (!resolved) {
      // Stale index that even sibling label matching could not resolve: leave SSR fallback links.
      return;
    }

    details.setAttribute("data-folio-sb-path", resolved.resolvedPath);
    const currentPath = normalizePathname(location.pathname);
    const items = buildSublistItems(
      resolved.group.i,
      resolved.resolvedPath,
      currentPath,
      source.icons
    );
    ul.textContent = "";
    ul.appendChild(items);
  } finally {
    if (loadingLi && loadingLi.parentNode) loadingLi.parentNode.removeChild(loadingLi);
    hydrating.delete(details);
  }
}

function scanOpenLazyDetails(): void {
  const openLazy = document.querySelectorAll<HTMLDetailsElement>(
    'details[data-folio-sb-lazy="1"][open]'
  );
  for (let i = 0; i < openLazy.length; i++) {
    void hydrateLazyDetails(openLazy[i]);
  }
}

function cancelScheduledWarm(): void {
  if (idleCallbackHandle !== null) {
    const w = window as Window & {
      cancelIdleCallback?: (handle: number) => void;
    };
    if (typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(idleCallbackHandle);
    idleCallbackHandle = null;
  }
  if (timeoutWarmHandle !== null) {
    clearTimeout(timeoutWarmHandle);
    timeoutWarmHandle = null;
  }
}

function scheduleIdleWarm(): void {
  if (warmScheduled) return;
  warmScheduled = true;
  const run = () => {
    warmSidebarCache();
  };
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof w.requestIdleCallback === "function") {
    idleCallbackHandle = w.requestIdleCallback(
      () => {
        idleCallbackHandle = null;
        run();
      },
      { timeout: 2500 }
    );
  } else {
    timeoutWarmHandle = window.setTimeout(() => {
      timeoutWarmHandle = null;
      run();
    }, 400);
  }
}

function warmSidebarCache(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-folio-sidebar-src]");
  for (let i = 0; i < roots.length; i++) {
    const root = roots[i];
    const src = root.dataset.folioSidebarSrc;
    if (!src) continue;
    void loadSidebarTree({
      src,
      version: root.dataset.folioSidebarVersion ?? "",
      labelLoading: root.dataset.labelLoading || "Loading sidebar items…",
      icons: {
        caret: root.dataset.iconCaret || "",
        external: root.dataset.iconExternal || "",
      },
    });
  }
}

function bindContainerWarmup(): void {
  const roots = document.querySelectorAll<HTMLElement>("[data-folio-sidebar-src]");
  for (let i = 0; i < roots.length; i++) {
    const root = roots[i];
    if (boundContainers.has(root)) continue;
    boundContainers.add(root);
    root.addEventListener("pointerenter", () => warmSidebarCache(), { passive: true });
    root.addEventListener("focusin", () => warmSidebarCache(), { passive: true });
    root.addEventListener("touchstart", () => warmSidebarCache(), { passive: true });
  }
}

/**
 * Initializes lazy sidebar hydration. Idempotent across view transitions:
 * binds one document-level capture `toggle` listener and `astro:page-load` /
 * `astro:before-swap` hooks once per module lifetime.
 */
export function initLazyFolioSidebar(): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  if (!listenersBound) {
    listenersBound = true;
    document.addEventListener(
      "toggle",
      event => {
        const target = event.target;
        if (!(target instanceof HTMLDetailsElement)) return;
        if (!target.open || target.dataset.folioSbLazy !== "1") return;
        void hydrateLazyDetails(target);
      },
      true
    );
    document.addEventListener("astro:page-load", () => {
      warmScheduled = false;
      bindContainerWarmup();
      scanOpenLazyDetails();
      scheduleIdleWarm();
    });
    document.addEventListener("astro:before-swap", () => {
      cancelScheduledWarm();
    });
  }

  bindContainerWarmup();
  scanOpenLazyDetails();
  scheduleIdleWarm();
}

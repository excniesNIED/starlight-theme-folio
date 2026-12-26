/**
 * Global bottom-right stacked toast notifications.
 * - Window CustomEvent bus (`folio-toast:add`), `window.__folioToast` imperative handle.
 * - Pure CSS progress animation (GPU-composited scaleX) + single timeout timer.
 * - Top Layer promotion via `popover="manual"` where supported; fixed z-index fallback.
 * - Survives Astro View Transitions via `astro:after-swap` re-attachment.
 */

import { iconHref, type FolioIconName } from "../../assets/icons/index.js";
import { getFolioLabels } from "../../i18n/index.js";

export type ToastColor = "default" | "primary" | "success" | "warning" | "danger";

export interface ToastOptions {
  title: string;
  description?: string;
  color?: ToastColor;
  timeout?: number;
}

interface ToastItem {
  id: number;
  remaining: number;
  startedAt: number;
  timerId: number | null;
  leaving: boolean;
  el: HTMLLIElement;
}

declare global {
  interface Window {
    __folioToast?: (options: ToastOptions | string) => void;
  }
}

const DEFAULT_TIMEOUT = 5000;
const MIN_TIMEOUT = 1200;
const MAX_TOASTS = 5;
const EXPAND_GAP_PX = 10;
const TOAST_EVENT_NAME = "folio-toast:add";
const SVG_NS = "http://www.w3.org/2000/svg";

const COLOR_ICON_MAP: Record<ToastColor, FolioIconName> = {
  default: "info",
  primary: "info",
  success: "circle-check",
  warning: "alert-triangle",
  danger: "circle-x",
};

let stackEl: HTMLOListElement | null = null;
const toasts: ToastItem[] = [];
let idSeed = 0;
let initialized = false;
let stackHovered = false;
let stackFocused = false;
let supportsManualPopover: boolean | null = null;

function canUseManualPopover(el: HTMLElement): boolean {
  if (supportsManualPopover !== null) return supportsManualPopover;
  try {
    supportsManualPopover =
      typeof (el as HTMLElement & { showPopover?: () => void }).showPopover === "function" &&
      typeof (el as HTMLElement & { hidePopover?: () => void }).hidePopover === "function";
  } catch {
    supportsManualPopover = false;
  }
  return supportsManualPopover;
}

function syncTopLayer(promote = false): void {
  if (!stackEl || !canUseManualPopover(stackEl)) return;
  const popEl = stackEl as HTMLElement & {
    showPopover: () => void;
    hidePopover: () => void;
  };
  try {
    const isOpen = stackEl.matches(":popover-open");
    if (toasts.length === 0) {
      if (isOpen) popEl.hidePopover();
      return;
    }
    if (promote && isOpen) {
      popEl.hidePopover();
      popEl.showPopover();
    } else if (!isOpen) {
      popEl.showPopover();
    }
  } catch {
    // Fall back to fixed z-index stacking if top-layer promotion is unavailable.
  }
}

function normalizeOptions(input: ToastOptions | string): Required<ToastOptions> {
  if (typeof input === "string") {
    return {
      title: input,
      description: "",
      color: "default",
      timeout: DEFAULT_TIMEOUT,
    };
  }
  return {
    title: String(input?.title ?? ""),
    description: input?.description ?? "",
    color: input?.color && input.color in COLOR_ICON_MAP ? input.color : "default",
    timeout: Math.max(MIN_TIMEOUT, Number(input?.timeout) || DEFAULT_TIMEOUT),
  };
}

function getCloseLabel(): string {
  const lang =
    (typeof document !== "undefined" && document.documentElement.lang) ||
    (typeof navigator !== "undefined" ? navigator.language : "") ||
    "en";
  return getFolioLabels(lang)["folio.toast.close"];
}

function makeSvgUse(href: string, strokeWidth = 1.9): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", String(strokeWidth));
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", href);
  svg.appendChild(use);
  return svg;
}

function ensureStack(): HTMLOListElement {
  if (stackEl && stackEl.isConnected) return stackEl;
  const existing = document.querySelector<HTMLOListElement>("ol[data-folio-toast-stack]");
  if (existing && existing !== stackEl) {
    if (stackEl) {
      existing.replaceWith(stackEl);
    } else {
      existing.remove();
    }
  }

  if (!stackEl) {
    const ol = document.createElement("ol");
    ol.className = "folio-toast-stack not-content";
    ol.setAttribute("data-folio-toast-stack", "");
    ol.setAttribute("aria-live", "polite");
    ol.setAttribute("aria-atomic", "false");
    if (canUseManualPopover(ol)) ol.setAttribute("popover", "manual");

    ol.addEventListener("mouseenter", () => {
      stackHovered = true;
      syncStackInteraction();
    });
    ol.addEventListener("mouseleave", () => {
      stackHovered = false;
      syncStackInteraction();
    });
    ol.addEventListener("focusin", () => {
      stackFocused = true;
      syncStackInteraction();
    });
    ol.addEventListener("focusout", (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (next && ol.contains(next)) return;
      stackFocused = false;
      syncStackInteraction();
    });
    stackEl = ol;
  }
  if (stackEl.parentNode !== document.body) {
    document.body.appendChild(stackEl);
  }
  return stackEl;
}

function clearItemTimer(item: ToastItem): void {
  if (item.timerId != null) {
    window.clearTimeout(item.timerId);
    item.timerId = null;
  }
}

function startItemTimer(item: ToastItem): void {
  clearItemTimer(item);
  if (item.leaving) return;
  item.startedAt = performance.now();
  item.timerId = window.setTimeout(
    () => {
      item.timerId = null;
      dismissToast(item.id);
    },
    Math.max(0, item.remaining)
  );
}

function pauseItemTimer(item: ToastItem): void {
  if (item.timerId == null) return;
  const elapsed = Math.max(0, performance.now() - item.startedAt);
  item.remaining = Math.max(0, item.remaining - elapsed);
  clearItemTimer(item);
}

function syncStackInteraction(): void {
  const paused = stackHovered || stackFocused;

  for (let i = 0; i < toasts.length; i += 1) {
    const item = toasts[i];
    if (item.leaving) continue;
    if (paused) pauseItemTimer(item);
    else if (item.timerId == null) startItemTimer(item);
  }

  if (stackEl) {
    stackEl.classList.toggle("is-paused", paused);
    const activeCount = toasts.filter(item => !item.leaving).length;
    const shouldExpand = paused && activeCount > 1;
    stackEl.classList.toggle("is-expanded", shouldExpand);
    if (shouldExpand) updateStackLayout();
  }
}

function updateStackLayout(): void {
  let cumulativeY = 0;
  let visibleIndex = 0;

  for (let i = 0; i < toasts.length; i += 1) {
    const item = toasts[i];
    if (item.leaving) continue;
    const depth = Math.min(visibleIndex, 4);
    const scale = Math.max(0.8, 1 - depth * 0.04);
    const opacity = Math.max(0.34, 1 - depth * 0.14);
    const stackOffset = -depth * 10;

    const style = item.el.style;
    style.setProperty("--folio-toast-stack-index", String(depth));
    style.setProperty("--folio-toast-stack-scale", scale.toFixed(3));
    style.setProperty("--folio-toast-stack-opacity", opacity.toFixed(3));
    style.setProperty("--folio-toast-stack-offset", `${stackOffset}px`);
    style.setProperty("--folio-toast-expanded-offset", `${-cumulativeY}px`);
    style.zIndex = String(600 - visibleIndex);

    cumulativeY += (item.el.offsetHeight || 56) + EXPAND_GAP_PX;
    visibleIndex += 1;
  }

  if (stackEl && visibleIndex <= 1) {
    stackEl.classList.remove("is-expanded");
  }
}

function finalizeRemove(id: number): void {
  const idx = toasts.findIndex(t => t.id === id);
  if (idx === -1) return;
  const [removed] = toasts.splice(idx, 1);
  if (removed) {
    clearItemTimer(removed);
    removed.el.remove();
  }
  if (toasts.length === 0) {
    stackHovered = false;
    stackFocused = false;
    if (stackEl) stackEl.classList.remove("is-expanded", "is-paused");
    syncTopLayer(false);
  } else {
    updateStackLayout();
  }
}

function dismissToast(id: number): void {
  const item = toasts.find(t => t.id === id);
  if (!item || item.leaving) return;
  item.leaving = true;
  clearItemTimer(item);
  item.el.classList.add("is-leaving");
  updateStackLayout();

  const reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    finalizeRemove(id);
    return;
  }

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    finalizeRemove(id);
  };
  item.el.addEventListener("transitionend", finish, { once: true });
  window.setTimeout(finish, 320);
}

function createToastElement(id: number, opts: Required<ToastOptions>): HTMLLIElement {
  const li = document.createElement("li");
  li.className = `folio-toast is-${opts.color} is-entering`;
  li.style.setProperty("--folio-toast-timeout", `${opts.timeout}ms`);

  const iconWrap = document.createElement("div");
  iconWrap.className = "folio-toast__icon";
  iconWrap.appendChild(makeSvgUse(iconHref(COLOR_ICON_MAP[opts.color])));

  const content = document.createElement("div");
  content.className = "folio-toast__content";

  const titleEl = document.createElement("p");
  titleEl.className = "folio-toast__title";
  titleEl.textContent = opts.title;
  content.appendChild(titleEl);

  if (opts.description) {
    const descEl = document.createElement("p");
    descEl.className = "folio-toast__description";
    descEl.textContent = opts.description;
    content.appendChild(descEl);
  }

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "folio-toast__close";
  closeBtn.setAttribute("aria-label", getCloseLabel());
  closeBtn.appendChild(makeSvgUse(iconHref("close"), 2.1));
  closeBtn.addEventListener("click", event => {
    event.stopPropagation();
    dismissToast(id);
  });

  const progress = document.createElement("span");
  progress.className = "folio-toast__progress";
  progress.setAttribute("aria-hidden", "true");

  li.append(iconWrap, content, closeBtn, progress);
  return li;
}

function pushToast(opts: Required<ToastOptions>): void {
  if (typeof window === "undefined" || typeof document === "undefined" || !document.body) return;
  if (!opts.title) return;

  const stack = ensureStack();
  const id = ++idSeed;
  const el = createToastElement(id, opts);
  const paused = stackHovered || stackFocused;

  const item: ToastItem = {
    id,
    remaining: opts.timeout,
    startedAt: performance.now(),
    timerId: null,
    leaving: false,
    el,
  };

  stack.prepend(el);
  toasts.unshift(item);

  let activeSeen = 0;
  for (let i = 0; i < toasts.length; i += 1) {
    if (toasts[i].leaving) continue;
    activeSeen += 1;
    if (activeSeen > MAX_TOASTS) dismissToast(toasts[i].id);
  }

  if (paused) {
    stack.classList.add("is-paused");
    if (activeSeen > 1) stack.classList.add("is-expanded");
  } else {
    startItemTimer(item);
  }

  syncTopLayer(true);
  updateStackLayout();

  void el.offsetHeight;
  window.requestAnimationFrame(() => {
    el.classList.remove("is-entering");
    updateStackLayout();
  });
}

export function getToastEventName(): string {
  return TOAST_EVENT_NAME;
}

export function emitToast(options: ToastOptions | string): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  initGlobalToast();
  const detail = normalizeOptions(options);
  window.dispatchEvent(new CustomEvent<Required<ToastOptions>>(TOAST_EVENT_NAME, { detail }));
}

export const addToast = emitToast;

export function initGlobalToast(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (initialized) {
    if (toasts.length > 0) {
      ensureStack();
      syncTopLayer(false);
    }
    return;
  }
  initialized = true;

  window.__folioToast = addToast;

  window.addEventListener(TOAST_EVENT_NAME, event => {
    const detail = (event as CustomEvent<Required<ToastOptions>>).detail;
    if (!detail?.title) return;
    pushToast(normalizeOptions(detail));
  });

  document.addEventListener("astro:after-swap", () => {
    if (stackEl && stackEl.parentNode !== document.body) {
      document.body.appendChild(stackEl);
      syncTopLayer(false);
      updateStackLayout();
    } else if (toasts.length > 0 && stackEl && !stackEl.isConnected) {
      document.body.appendChild(stackEl);
      syncTopLayer(false);
      updateStackLayout();
    }
  });
}

/**
 * Smooth `<details>` open/close animations for `<details data-answer>`, Kit Accordion items
 * (`details.kit-accordion-item`), collapsible Callouts (`details.folio-callout`) and TypeTable rows
 * (`details.folio-type-table-item`).
 * - Preserves `<details>` internal DOM structure (parsers/answer appendix unaffected).
 * - Delegated click handler on `document` (bubble phase, respects `event.defaultPrevented`).
 * - Handles `kit-accordion-exclusive` closing itself via WAAPI so sibling closes animate too.
 * - Respects `prefers-reduced-motion: reduce` and environments without WAAPI (`details.animate`).
 */

const TARGET_SELECTOR =
  "details[data-answer], details.kit-accordion-item, details.folio-callout, details.folio-type-table-item";
const INTERACTIVE_SELECTOR = "a, button, input, select, textarea, label";
const EXCLUSIVE_LIST_SELECTOR =
  "ul[data-kit-accordion].kit-accordion-exclusive, ul.kit-accordion.kit-accordion-exclusive";
const DURATION_MS = 280;
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
/** Shared open/close timing so chrome accordions (ReaderPrefs groups) stay in sync. */
export const DETAILS_MOTION = { duration: DURATION_MS, easing: EASING };
const MAX_BODY_ANIMS = 6;
const LISTENERS_ABORT_KEY = Symbol.for("folio.smoothDetails.listenersAbort");

type SmoothDetailsGlobal = typeof globalThis & {
  [LISTENERS_ABORT_KEY]?: AbortController;
};

interface ActiveAnim {
  direction: "opening" | "closing";
  heightAnim: Animation;
  bodyAnims: Animation[];
  cleanup: () => void;
}

const activeAnims = new WeakMap<HTMLDetailsElement, ActiveAnim>();

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function dispatchContainerReveal(details: HTMLDetailsElement): void {
  if (!details.isConnected) return;
  details.dispatchEvent(
    new CustomEvent("folio:container-reveal", {
      bubbles: true,
      detail: { container: details, scope: details },
    })
  );
}

function getContentChildren(details: HTMLDetailsElement): HTMLElement[] {
  const out: HTMLElement[] = [];
  const children = details.children;
  for (let i = 0; i < children.length && out.length < MAX_BODY_ANIMS; i += 1) {
    const child = children[i];
    if (child.tagName !== "SUMMARY" && child instanceof HTMLElement) {
      out.push(child);
    }
  }
  return out;
}

export function measureClosedHeight(details: HTMLDetailsElement, summary: HTMLElement): number {
  const cs = window.getComputedStyle(details);
  const padY =
    (parseFloat(cs.paddingTop) || 0) +
    (parseFloat(cs.paddingBottom) || 0) +
    (parseFloat(cs.borderTopWidth) || 0) +
    (parseFloat(cs.borderBottomWidth) || 0);
  const summaryRect = summary.getBoundingClientRect();
  return Math.max(0, summaryRect.height + padY);
}

function cancelActive(details: HTMLDetailsElement): void {
  const running = activeAnims.get(details);
  if (!running) return;
  activeAnims.delete(details);
  running.cleanup();
}

export function animateDetailsClose(details: HTMLDetailsElement): void {
  if (!details.open) return;
  const running = activeAnims.get(details);
  if (running?.direction === "closing") return;

  const summary = details.querySelector<HTMLElement>(":scope > summary");
  if (!summary) {
    details.open = false;
    return;
  }

  if (prefersReducedMotion() || typeof details.animate !== "function") {
    details.open = false;
    details.classList.remove("is-closing", "is-opening");
    details.style.overflow = "";
    details.style.height = "";
    dispatchContainerReveal(details);
    return;
  }

  const startHeight = details.getBoundingClientRect().height;
  cancelActive(details);

  details.classList.remove("is-opening");
  details.classList.add("is-closing");
  details.style.overflow = "hidden";

  const endHeight = measureClosedHeight(details, summary);
  const contentChildren = getContentChildren(details);

  const heightAnim = details.animate(
    [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
    { duration: DURATION_MS, easing: EASING, fill: "forwards" }
  );

  const bodyAnims = contentChildren.map(child =>
    child.animate(
      [
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
        { opacity: 0, transform: "translate3d(0, -4px, 0)" },
      ],
      { duration: Math.round(DURATION_MS * 0.8), easing: "ease", fill: "forwards" }
    )
  );

  const cleanupStyles = () => {
    heightAnim.onfinish = null;
    heightAnim.cancel();
    for (const a of bodyAnims) a.cancel();
    details.style.height = "";
    details.style.overflow = "";
    details.classList.remove("is-closing");
  };

  const state: ActiveAnim = {
    direction: "closing",
    heightAnim,
    bodyAnims,
    cleanup: cleanupStyles,
  };
  activeAnims.set(details, state);

  heightAnim.onfinish = () => {
    if (activeAnims.get(details) !== state) return;
    activeAnims.delete(details);
    details.open = false;
    cleanupStyles();
    dispatchContainerReveal(details);
  };
}

export function animateDetailsOpen(details: HTMLDetailsElement): void {
  const summary = details.querySelector<HTMLElement>(":scope > summary");
  if (!summary) return;

  const running = activeAnims.get(details);
  if (running?.direction === "opening" && details.open) return;

  if (prefersReducedMotion() || typeof details.animate !== "function") {
    details.open = true;
    closeExclusiveSiblings(details);
    details.classList.remove("is-closing", "is-opening");
    details.style.overflow = "";
    details.style.height = "";
    dispatchContainerReveal(details);
    return;
  }

  const startHeight = details.getBoundingClientRect().height;
  cancelActive(details);

  details.classList.remove("is-closing");
  details.classList.add("is-opening");
  details.style.overflow = "hidden";
  details.open = true;

  closeExclusiveSiblings(details);

  const endHeight = details.getBoundingClientRect().height;
  const contentChildren = getContentChildren(details);

  dispatchContainerReveal(details);

  const heightAnim = details.animate(
    [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
    { duration: DURATION_MS, easing: EASING }
  );

  const bodyAnims = contentChildren.map(child =>
    child.animate(
      [
        { opacity: 0, transform: "translate3d(0, -4px, 0)" },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      { duration: DURATION_MS, easing: EASING }
    )
  );

  const cleanupStyles = () => {
    heightAnim.onfinish = null;
    heightAnim.cancel();
    for (const a of bodyAnims) a.cancel();
    details.style.height = "";
    details.style.overflow = "";
    details.classList.remove("is-opening");
  };

  const state: ActiveAnim = {
    direction: "opening",
    heightAnim,
    bodyAnims,
    cleanup: cleanupStyles,
  };
  activeAnims.set(details, state);

  heightAnim.onfinish = () => {
    if (activeAnims.get(details) !== state) return;
    activeAnims.delete(details);
    cleanupStyles();
    dispatchContainerReveal(details);
  };
}

function closeExclusiveSiblings(target: HTMLDetailsElement): void {
  const list = target.closest<HTMLUListElement>(EXCLUSIVE_LIST_SELECTOR);
  if (!list) return;
  for (const d of list.querySelectorAll<HTMLDetailsElement>("details.kit-accordion-item[open]")) {
    if (d === target) continue;
    if (d.closest("ul[data-kit-accordion]") !== list && d.closest("ul.kit-accordion") !== list) {
      continue;
    }
    animateDetailsClose(d);
  }
}

export function initSmoothDetails(): void {
  if (typeof document === "undefined") return;

  const g = globalThis as SmoothDetailsGlobal;
  g[LISTENERS_ABORT_KEY]?.abort();
  const controller = new AbortController();
  g[LISTENERS_ABORT_KEY] = controller;
  const { signal } = controller;

  document.addEventListener(
    "click",
    event => {
      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (!target || typeof target.closest !== "function") return;

      const summary = target.closest<HTMLElement>("summary");
      if (!summary) return;

      const details = summary.parentElement;
      if (!(details instanceof HTMLDetailsElement)) return;
      if (!details.matches(TARGET_SELECTOR)) return;

      const interactive = target.closest(INTERACTIVE_SELECTOR);
      if (interactive && summary.contains(interactive)) return;

      event.preventDefault();

      const running = activeAnims.get(details);
      if (running) {
        if (running.direction === "closing") {
          animateDetailsOpen(details);
        } else {
          animateDetailsClose(details);
        }
        return;
      }

      if (details.open) {
        animateDetailsClose(details);
      } else {
        animateDetailsOpen(details);
      }
    },
    { signal }
  );

  // Intercept `toggle` on exclusive accordion items before Folio's `ul` capture listener runs,
  // so sibling items close through our WAAPI `animateDetailsClose` instead of an instant `open = false`.
  document.addEventListener(
    "toggle",
    event => {
      const target = event.target;
      if (!(target instanceof HTMLDetailsElement)) return;
      if (!target.classList.contains("kit-accordion-item")) return;
      const list = target.closest(EXCLUSIVE_LIST_SELECTOR);
      if (!list) return;
      event.stopPropagation();
      if (target.open) closeExclusiveSiblings(target);
    },
    { capture: true, signal }
  );
}

/**
 * TOC reading-progress ring runtime — drives both the header TOC pill (mobile/tablet)
 * and the desktop right-column TOC title row from a single shared loop.
 *
 * Performance and progress metric (matching Header TOC / BlockToc's
 * zero-geometry-reads-on-scroll-path contract):
 * - Metric = continuous reading progress over the article body (100% when the article
 *   bottom reaches the readable viewport bottom, starting once the article top crosses
 *   the threshold line). It does not jump by TOC item index (multi-heading range
 *   highlighting and tocCompact compaction distort index-based progress) and is not
 *   diluted by related-posts / footer length below the article.
 * - Passive scroll / resize / ResizeObserver callbacks are coalesced into a single
 *   requestAnimationFrame; measure() caches article start and scrollable distance so
 *   scroll frames only read window.scrollY — never getBoundingClientRect / getComputedStyle.
 * - Arc stroke-dashoffset is quantized to 0.001px and skipped when unchanged; percentage
 *   text is only written when the integer percentage changes.
 * - Both ring and percentage are aria-hidden; the enclosing button / heading carries the
 *   accessible name so screen readers are not spammed while scrolling.
 */

/** Real circumference for r=8 (2πr), matching stroke-dasharray initial value in TocProgressRing.astro */
export const RING_CIRCUMFERENCE = 50.265;

/** Pure progress mapping: normalizes scrollY within [startScroll, startScroll + scrollable] to [0, 1] (never NaN) */
export function computeReadingProgress(
  scrollY: number,
  startScroll: number,
  scrollable: number
): number {
  if (!Number.isFinite(scrollY) || !Number.isFinite(startScroll)) return 0;
  if (Number.isNaN(scrollable) || scrollable === Infinity) return 0;
  if (scrollable <= 0) return scrollY >= startScroll ? 1 : 0;
  const p = (scrollY - startScroll) / scrollable;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return p;
}

/** Computes stroke-dashoffset from progress (0..circumference, quantized to 0.001px to avoid subpixel churn) */
export function computeRingDashOffset(
  progress: number,
  circumference: number = RING_CIRCUMFERENCE
): number {
  const p = progress < 0 ? 0 : progress > 1 ? 1 : progress;
  const offset = Math.round((1 - p) * circumference * 1000) / 1000;
  return offset === 0 ? 0 : offset;
}

const PREFS_EVENT_NAME = "folio:prefs-changed";
const UNLOCK_EVENT_NAME = "folio:content-unlocked";
const RING_SELECTOR = ".folio-progress-ring .folio-ring-bar";
const PCT_SELECTOR = "[data-folio-ring-pct]";

/** One-time wiring (called from Header.astro): module manages its own page-swap cleanup and remounts; repeat calls are no-ops. */
let started = false;
export function initTocProgressRing(): void {
  if (started) return;
  started = true;

  let sessionCleanup: (() => void) | null = null;
  let remeasureCurrent: (() => void) | null = null;

  function mount(): void {
    sessionCleanup?.();
    sessionCleanup = null;
    remeasureCurrent = null;

    const bars = Array.from(document.querySelectorAll<SVGCircleElement>(RING_SELECTOR));
    if (bars.length === 0) return;
    const pcts = Array.from(document.querySelectorAll<HTMLElement>(PCT_SELECTOR));

    let articleEl: Element | null = null;
    let startScroll = 0;
    let scrollable = 1;
    let lastDash = "";
    let lastPct = -1;

    const measure = (): void => {
      const rootEl = document.documentElement;
      const rootStyle = getComputedStyle(rootEl);
      const rawNav = rootStyle.getPropertyValue("--sl-nav-height") || "4rem";
      const rootFs = parseFloat(rootStyle.fontSize) || 16;
      const navPx = parseFloat(rawNav) * (rawNav.indexOf("rem") !== -1 ? rootFs : 1);
      // Threshold line matches BlockToc / Header TOC: nav height + 24px slack
      const navOffset = navPx + 24;

      const sy = window.scrollY || rootEl.scrollTop || 0;
      const vh = window.innerHeight || rootEl.clientHeight || 1;
      articleEl = document.querySelector(".sl-markdown-content") || document.querySelector("main");
      if (articleEl) {
        const rect = articleEl.getBoundingClientRect();
        startScroll = rect.top + sy - navOffset;
        scrollable = Math.max(1, rect.height - (vh - navOffset));
      } else {
        startScroll = 0;
        scrollable = Math.max(1, rootEl.scrollHeight - vh);
      }
    };

    const tick = (): void => {
      const sy = window.scrollY || document.documentElement.scrollTop || 0;
      const p = computeReadingProgress(sy, startScroll, scrollable);
      const dash = String(computeRingDashOffset(p));
      if (dash !== lastDash) {
        lastDash = dash;
        for (let i = 0; i < bars.length; i++) bars[i].style.strokeDashoffset = dash;
      }
      const pct = Math.round(p * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        const text = `${pct}%`;
        for (let i = 0; i < pcts.length; i++) {
          if (pcts[i].textContent !== text) pcts[i].textContent = text;
        }
      }
    };

    let raf = 0;
    let needMeasure = false;
    const flush = (): void => {
      raf = 0;
      if (needMeasure) {
        needMeasure = false;
        measure();
      }
      tick();
    };
    const schedule = (): void => {
      if (!raf) raf = requestAnimationFrame(flush);
    };
    const scheduleMeasure = (): void => {
      needMeasure = true;
      schedule();
    };
    remeasureCurrent = scheduleMeasure;

    measure();
    tick();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(document.documentElement);
      if (articleEl) ro.observe(articleEl);
    }

    sessionCleanup = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      ro?.disconnect();
      ro = null;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }

  document.addEventListener("astro:before-swap", () => {
    sessionCleanup?.();
    sessionCleanup = null;
  });
  document.addEventListener("astro:page-load", mount);
  // Encrypted article body only enters the DOM as .sl-markdown-content after unlock
  document.addEventListener(UNLOCK_EVENT_NAME, mount);
  // Font / font-size preference changes alter body height and root font-size (rem base):
  // only re-measure; DOM was not swapped so listeners stay attached.
  document.addEventListener(PREFS_EVENT_NAME, () => {
    remeasureCurrent?.();
  });
  // bfcache restore may change both scroll position and body dimensions
  window.addEventListener("pageshow", event => {
    if (event.persisted) mount();
  });

  mount();
}

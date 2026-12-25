/**
 * Row-first equal-gap layout for `.folio-card-grid:not(.folio-card-grid--flow-column)`:
 * keeps DOM order (1 left, 2 right, 3 left, 4 right) while pulling row N cards up via a
 * negative `margin-top` to sit `rowGap` below the previous card in the same column.
 * Skips `--flow-column` and print layouts.
 */

const scheduled = new WeakSet<HTMLElement>();
let observer: ResizeObserver | null = null;
let globalEventsBound = false;

function isPrintContext(grid?: HTMLElement): boolean {
  if (grid?.closest("#print-root, .print-doc-body")) return true;
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("print").matches;
  }
  return false;
}

function clearMargins(children: HTMLElement[]): void {
  for (const el of children) {
    if (el.style.getPropertyValue("margin-top")) {
      el.style.removeProperty("margin-top");
    }
  }
}

export function layoutCardGrid(grid: HTMLElement): void {
  const children = Array.from(grid.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement
  );
  if (children.length === 0) return;

  if (
    grid.classList.contains("folio-card-grid--flow-column") ||
    isPrintContext(grid) ||
    grid.getBoundingClientRect().width <= 0
  ) {
    clearMargins(children);
    return;
  }

  const cs = getComputedStyle(grid);
  if (cs.display !== "grid") {
    clearMargins(children);
    return;
  }

  const cols = cs.gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length;
  if (cols <= 1) {
    clearMargins(children);
    return;
  }

  const gap = Number.parseFloat(cs.rowGap) || 0;

  clearMargins(children);
  const heights = children.map(el => el.getBoundingClientRect().height);

  const colBottom = new Array<number>(cols).fill(0);
  const margins = new Array<number>(children.length).fill(0);

  for (let r = 0; r < children.length; r += cols) {
    const prevMax = r === 0 ? 0 : Math.max(...colBottom);
    const rowTop = r === 0 ? 0 : prevMax + gap;
    for (let c = 0; c < cols && r + c < children.length; c++) {
      const idx = r + c;
      const desiredTop = r === 0 ? 0 : colBottom[c] + gap;
      margins[idx] = desiredTop - rowTop;
      colBottom[c] = desiredTop + heights[idx]!;
    }
  }

  for (let i = 0; i < children.length; i++) {
    const m = margins[i]!;
    if (Math.abs(m) > 0.5) {
      children[i]!.style.setProperty("margin-top", `${m}px`, "important");
    }
  }
}

function scheduleLayout(grid: HTMLElement): void {
  if (scheduled.has(grid)) return;
  scheduled.add(grid);
  requestAnimationFrame(() => {
    scheduled.delete(grid);
    if (grid.isConnected) layoutCardGrid(grid);
  });
}

function forEachRowGrid(root: ParentNode, fn: (grid: HTMLElement) => void): void {
  for (const grid of root.querySelectorAll<HTMLElement>(
    ".folio-card-grid:not(.folio-card-grid--flow-column)"
  )) {
    fn(grid);
  }
}

function layoutAll(root: ParentNode = document): void {
  forEachRowGrid(root, layoutCardGrid);
}

function ensureObserver(): ResizeObserver | null {
  if (typeof ResizeObserver === "undefined") return null;
  if (!observer) {
    observer = new ResizeObserver(entries => {
      const grids = new Set<HTMLElement>();
      for (const entry of entries) {
        const target = entry.target;
        if (!(target instanceof HTMLElement)) continue;
        const grid = target.classList.contains("folio-card-grid")
          ? target
          : target.closest<HTMLElement>(".folio-card-grid");
        if (grid) grids.add(grid);
      }
      for (const grid of grids) scheduleLayout(grid);
    });
  }
  return observer;
}

export function initCardGrids(root: ParentNode = document): void {
  if (typeof document === "undefined") return;
  const ro = ensureObserver();
  forEachRowGrid(root, grid => {
    if (!isPrintContext(grid)) layoutCardGrid(grid);
    if (grid.dataset.folioCardGridInit === "1") return;
    grid.dataset.folioCardGridInit = "1";
    if (ro) {
      ro.observe(grid);
      for (const child of grid.children) {
        if (child instanceof HTMLElement) ro.observe(child);
      }
    }
  });

  if (!globalEventsBound) {
    globalEventsBound = true;
    document.addEventListener("folio:container-reveal", event => {
      const detail = (event as CustomEvent<{ container?: HTMLElement; scope?: ParentNode }>).detail;
      const scope = detail?.container ?? detail?.scope ?? event.target;
      layoutAll(scope instanceof Element || scope instanceof Document ? scope : document);
      // Re-bind ResizeObserver to any newly mounted child cards.
      initCardGrids(scope instanceof Element || scope instanceof Document ? scope : document);
    });
    document.addEventListener("astro:page-load", () => initCardGrids(document));
    window.addEventListener("beforeprint", () => {
      forEachRowGrid(document, grid => {
        for (const el of Array.from(grid.children)) {
          if (el instanceof HTMLElement) el.style.removeProperty("margin-top");
        }
      });
    });
    window.addEventListener("afterprint", () => layoutAll(document));
    document.fonts?.ready?.then(() => layoutAll(document)).catch(() => {});
  }
}

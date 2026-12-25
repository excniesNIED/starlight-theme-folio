/**
 * FuseButton client runtime (components/kit/FuseButton.astro).
 *
 * Interaction & sizing contract:
 * - First click: arms the fuse, locks exact pixel width/height and keeps an inline-flex
 *   placeholder in flow so there is zero size jump; pure CSS ring animation counts down.
 * - While armed: clicking again (label "Undo") or pressing Escape cancels and restores.
 * - Fuse expiry: restores the button and runs `onConfirm` (skipped if disconnected).
 * - Navigation (`astro:before-swap`) or DOM removal automatically cancels pending work.
 */

export type FuseOptions = {
  /** Fuse duration in seconds (default 5, clamped >= 1). */
  seconds?: number;
  /** Label shown in the armed state. */
  undoLabel?: string;
};

export const FUSE_DEFAULT_SECONDS = 5;

const SVG_NS = "http://www.w3.org/2000/svg";
const RING_RADIUS = 9;
const RING_LENGTH = Number((2 * Math.PI * RING_RADIUS).toFixed(2));

type ArmedState = {
  timer: number;
  tick: number;
  nodes: Node[];
  ariaLabel: string | null;
  title: string | null;
  prevWidth: string;
  prevHeight: string;
  onConfirm: () => void | Promise<void>;
  onKeydown: (event: KeyboardEvent) => void;
};

type DoneState = {
  timer: number;
  nodes: Node[];
  prevWidth: string;
  prevHeight: string;
};

const armed = new WeakMap<HTMLElement, ArmedState>();
const doneStates = new Map<HTMLElement, DoneState>();

const plainLabel = (button: HTMLElement): string =>
  (button.getAttribute("aria-label") || button.textContent || "").replace(/\s+/g, " ").trim();

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string>
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

function createRing(durationMs: number): HTMLSpanElement {
  const ring = document.createElement("span");
  ring.className = "folio-fuse-ring";
  ring.setAttribute("aria-hidden", "true");
  const svg = createSvgElement("svg", { viewBox: "0 0 24 24", focusable: "false" });
  const track = createSvgElement("circle", {
    class: "folio-fuse-ring-track",
    cx: "12",
    cy: "12",
    r: String(RING_RADIUS),
  });
  const bar = createSvgElement("circle", {
    class: "folio-fuse-ring-bar",
    cx: "12",
    cy: "12",
    r: String(RING_RADIUS),
    "stroke-dasharray": String(RING_LENGTH),
    "stroke-dashoffset": "0",
  });
  bar.style.setProperty("--folio-fuse-duration", `${durationMs}ms`);
  bar.style.setProperty("--folio-fuse-ring-len", String(RING_LENGTH));
  svg.append(track, bar);
  ring.append(svg);
  return ring;
}

function lockDimensions(button: HTMLElement): { prevWidth: string; prevHeight: string } {
  const prevWidth = button.style.width;
  const prevHeight = button.style.height;
  const rect = button.getBoundingClientRect();
  if (rect.width > 0) button.style.width = `${rect.width}px`;
  if (rect.height > 0) button.style.height = `${rect.height}px`;
  return { prevWidth, prevHeight };
}

function unlockDimensions(button: HTMLElement, prevWidth: string, prevHeight: string): void {
  button.style.width = prevWidth;
  button.style.height = prevHeight;
}

function restoreButton(
  button: HTMLElement,
  nodes: Node[],
  prevWidth: string,
  prevHeight: string
): void {
  button.replaceChildren(...nodes);
  unlockDimensions(button, prevWidth, prevHeight);
  button.classList.remove("is-fused");
  delete button.dataset.folioFuseState;
}

function restoreDone(button: HTMLElement): void {
  const state = doneStates.get(button);
  if (!state) return;
  window.clearTimeout(state.timer);
  doneStates.delete(button);
  restoreButton(button, state.nodes, state.prevWidth, state.prevHeight);
}

function teardownArmed(button: HTMLElement, state: ArmedState): void {
  window.clearTimeout(state.timer);
  window.clearInterval(state.tick);
  document.removeEventListener("keydown", state.onKeydown, true);
  armed.delete(button);
  restoreButton(button, state.nodes, state.prevWidth, state.prevHeight);
  if (state.ariaLabel === null) button.removeAttribute("aria-label");
  else button.setAttribute("aria-label", state.ariaLabel);
  if (state.title === null) button.removeAttribute("title");
  else button.title = state.title;
}

export function isFuseArmed(button: HTMLElement): boolean {
  return armed.has(button);
}

/** Cancels an armed fuse and restores the button's original content and dimensions. */
export function cancelFuse(button: HTMLElement): void {
  const state = armed.get(button);
  if (!state) return;
  teardownArmed(button, state);
}

function runConfirm(button: HTMLElement, onConfirm: () => void | Promise<void>): void {
  if (!button.isConnected) return;
  try {
    const result = onConfirm();
    if (result instanceof Promise) void result.catch(() => {});
  } catch {
    /* ignore synchronous handler failures */
  }
}

/**
 * Handles one click on a fuse button: idle -> arm; armed -> cancel (undo).
 * The confirm callback only runs when the countdown completes naturally.
 */
export function fuseClick(
  button: HTMLElement,
  onConfirm: () => void | Promise<void>,
  options: FuseOptions = {}
): void {
  if (armed.has(button)) {
    cancelFuse(button);
    return;
  }
  if ((button as HTMLButtonElement).disabled) return;

  const seconds = Math.max(
    1,
    Math.round(options.seconds ?? FUSE_DEFAULT_SECONDS) || FUSE_DEFAULT_SECONDS
  );
  const total = seconds * 1000;
  const undoLabel = options.undoLabel?.trim() || "Undo";
  const label = plainLabel(button);
  const { prevWidth, prevHeight } = lockDimensions(button);

  // Original nodes move into the hidden in-flow placeholder (preserves listeners, no HTML parsing).
  const keep = document.createElement("span");
  keep.className = "folio-fuse-keep";
  keep.setAttribute("aria-hidden", "true");
  const nodes = Array.from(button.childNodes);
  keep.append(...nodes);

  const ringWrap = createRing(total);
  const num = document.createElement("span");
  num.className = "folio-fuse-num";
  num.textContent = String(seconds);
  ringWrap.append(num);

  const undoSpan = document.createElement("span");
  undoSpan.className = "folio-fuse-undo";
  undoSpan.textContent = undoLabel;

  const live = document.createElement("span");
  live.className = "folio-fuse-live";
  live.append(ringWrap, undoSpan);

  const state: ArmedState = {
    timer: 0,
    tick: 0,
    nodes,
    ariaLabel: button.getAttribute("aria-label"),
    title: button.getAttribute("title"),
    prevWidth,
    prevHeight,
    onConfirm,
    onKeydown: event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      cancelFuse(button);
    },
  };

  button.replaceChildren(keep, live);
  armed.set(button, state);
  button.classList.add("is-fused");
  button.dataset.folioFuseState = "armed";
  button.setAttribute("aria-label", label ? `${undoLabel}: ${label}` : undoLabel);

  const deadline = performance.now() + total;
  let lastShown = seconds;

  // Ring progress is CSS-driven; JS only refreshes the integer seconds display.
  state.tick = window.setInterval(() => {
    if (!button.isConnected || (button as HTMLButtonElement).disabled) {
      cancelFuse(button);
      return;
    }
    const leftSec = Math.max(1, Math.ceil((deadline - performance.now()) / 1000));
    if (leftSec !== lastShown) {
      lastShown = leftSec;
      num.textContent = String(leftSec);
    }
  }, 250);

  state.timer = window.setTimeout(() => {
    const current = armed.get(button);
    if (!current) return;
    teardownArmed(button, current);
    runConfirm(button, current.onConfirm);
  }, total);

  document.addEventListener("keydown", state.onKeydown, true);
}

/** Binds a static fuse button (idempotent). */
export function bindFuseButton(
  button: HTMLElement,
  onConfirm: () => void | Promise<void>,
  options: FuseOptions = {}
): void {
  if (button.dataset.folioFuseBound === "1") return;
  button.dataset.folioFuseBound = "1";
  button.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    fuseClick(button, onConfirm, options);
  });
}

/**
 * Declarative binding for `[data-folio-fuse]` buttons (`<FuseButton />`).
 * Confirming dispatches `folio:fuse-confirm` (`detail.id`) and optionally flashes `doneLabel`.
 */
export function initFuseButtons(root: ParentNode = document): void {
  for (const button of root.querySelectorAll<HTMLElement>("[data-folio-fuse]")) {
    const seconds = Math.max(1, Number(button.dataset.folioFuseSeconds) || FUSE_DEFAULT_SECONDS);
    const doneLabel = button.dataset.folioFuseDone;
    const undoLabel = button.dataset.folioFuseUndo;
    bindFuseButton(
      button,
      () => {
        button.dispatchEvent(
          new CustomEvent("folio:fuse-confirm", {
            bubbles: true,
            detail: { id: button.id },
          })
        );
        if (!doneLabel || !button.isConnected) return;
        restoreDone(button);
        const nodes = Array.from(button.childNodes);
        const { prevWidth, prevHeight } = lockDimensions(button);

        const keep = document.createElement("span");
        keep.className = "folio-fuse-keep";
        keep.setAttribute("aria-hidden", "true");
        keep.append(...nodes);

        const doneSpan = document.createElement("span");
        doneSpan.className = "folio-fuse-done";
        doneSpan.textContent = doneLabel;
        const live = document.createElement("span");
        live.className = "folio-fuse-live";
        live.append(doneSpan);

        button.replaceChildren(keep, live);
        button.dataset.folioFuseState = "done";
        button.classList.add("is-fused");

        const timer = window.setTimeout(() => {
          doneStates.delete(button);
          if (!button.isConnected) return;
          restoreButton(button, nodes, prevWidth, prevHeight);
        }, 1600);

        doneStates.set(button, { timer, nodes, prevWidth, prevHeight });
      },
      { seconds, undoLabel }
    );
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:before-swap", () => {
    for (const button of document.querySelectorAll<HTMLElement>("[data-folio-fuse-state]")) {
      cancelFuse(button);
      restoreDone(button);
    }
    // Also sweep any tracked done states on nodes already detached from the active document.
    for (const button of Array.from(doneStates.keys())) restoreDone(button);
  });
}

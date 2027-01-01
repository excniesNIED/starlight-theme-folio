/**
 * Smooth open/close for ReaderPrefs collapsible groups (`details.folio-prefs-group`).
 *
 * Ported from BrushUp `palette-accordion.ts` (`3747d248`): the group height and the
 * summary's current-value parts share one WAAPI timeline, so rapid re-clicks reverse
 * from the current position instead of restarting. On open, each summary part flies to
 * its matching control inside the fields and fades out; on close it flies back.
 *
 * The popover menu height is `auto`, so it follows the group's animated height frame by
 * frame — no separate FLIP bounds pass is needed for group toggles (instant `hidden`
 * reveals elsewhere still go through `animatePopoverBounds`).
 *
 * Respects `prefers-reduced-motion: reduce` and environments without WAAPI.
 */
import { DETAILS_MOTION, measureClosedHeight } from "./kit/smooth-details.js";

const running = new WeakMap<HTMLDetailsElement, Animation[]>();

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Toggle a prefs group. `onSettled` runs once the animation finishes (or immediately when
 * motion is reduced), with `group.open` already at its final state.
 */
export function togglePrefsGroup(group: HTMLDetailsElement, onSettled?: () => void): void {
  const summary = group.querySelector("summary");
  const fields = group.querySelector<HTMLElement>("[data-folio-prefs-fields]");
  if (!summary || !fields) return;

  const pending = running.get(group);
  if (pending) {
    group.classList.toggle("is-closing");
    for (const track of pending) track.reverse();
    return;
  }

  const opening = !group.open;
  if (prefersReducedMotion() || typeof group.animate !== "function") {
    group.open = opening;
    onSettled?.();
    return;
  }

  group.open = true;
  const closed = measureClosedHeight(group, summary);
  const expanded = group.getBoundingClientRect().height;

  // Measure once at the expanded size. Select labels stay left-aligned; other controls center.
  const parts = Array.from(summary.querySelectorAll<HTMLElement>("[data-folio-prefs-to]"));
  const moves = parts.flatMap(part => {
    if (!part.textContent) return [];
    const dest = fields.querySelector<HTMLElement>(part.dataset.folioPrefsTo!);
    if (!dest) return [];
    const to = dest.getBoundingClientRect();
    // Skip viewport-gated controls (e.g. the width section) that are not rendered.
    if (to.width < 1) return [];
    const from = part.getBoundingClientRect();
    const dx =
      to.left -
      from.left +
      (dest.hasAttribute("data-folio-select-label") ? 0 : (to.width - from.width) / 2);
    const dy = to.top - from.top + (to.height - from.height) / 2;
    return [{ part, dest, transform: `translate(${dx}px, ${dy}px)` }];
  });

  const tracks: Animation[] = [];
  const play = (el: Element, frames: Keyframe[]) => {
    const track = el.animate(opening ? frames : frames.reverse(), {
      ...DETAILS_MOTION,
      fill: "both",
    });
    tracks.push(track);
    return track;
  };

  group.classList.add("moving");
  group.classList.toggle("is-closing", !opening);
  const height = play(group, [{ height: `${closed}px` }, { height: `${expanded}px` }]);
  play(fields, [{ opacity: 0 }, { opacity: 1 }]);
  for (const { part, dest, transform } of moves) {
    play(part, [
      { transform: "translate(0, 0)", opacity: 1 },
      { opacity: 1 },
      { transform, opacity: 0 },
    ]);
    play(dest, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }]);
  }
  for (const divider of summary.querySelectorAll(".folio-prefs-group-divider")) {
    play(divider, [{ opacity: 1 }, { opacity: 0 }, { opacity: 0 }]);
  }

  running.set(group, tracks);
  height.onfinish = () => {
    group.open = !group.classList.contains("is-closing");
    group.classList.remove("moving", "is-closing");
    running.delete(group);
    for (const track of tracks) track.cancel();
    onSettled?.();
  };
}

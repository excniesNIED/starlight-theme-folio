/**
 * Rehype plugin: attaches compact classes to KaTeX `<mtable>` nodes when
 * `perf.katexOutput` is `"mathml"` (or `"htmlAndMathml"`).
 *
 * MathML Core (Chromium / Safari) ignores `columnalign`, `columnspacing`, and
 * `rowspacing` attributes on `<mtable>`, rendering `aligned` / `alignedat` /
 * `cases` / `array` centered with default 0.8em gaps. The paired rules in
 * `styles/mathml.css` restore alignment and spacing with zero client JS.
 *
 * Must run after `rehype-katex`. Also handles `raw` HTML nodes emitted earlier
 * by `rehype-figure-math` (which runs before `rehype-katex` and serializes to
 * HTML strings).
 */

import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";

interface HastElement {
  type: "element";
  tagName: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function addClass(node: HastElement, ...names: string[]): void {
  const props = (node.properties ??= {});
  const cur = props.className;
  const list = Array.isArray(cur)
    ? [...cur.map(String)]
    : typeof cur === "string" && cur.trim()
      ? cur.trim().split(/\s+/)
      : [];
  for (const name of names) {
    if (!list.includes(name)) list.push(name);
  }
  props.className = list;
}

function splitAttr(val: unknown): string[] {
  return typeof val === "string" && val.trim() ? val.trim().split(/\s+/) : [];
}

function pickAt(arr: string[], idx: number): string | undefined {
  if (arr.length === 0) return undefined;
  return arr[idx < arr.length ? idx : arr.length - 1];
}

function spacingClass(raw: string[]): string | undefined {
  if (raw.length === 0) return undefined;
  const unique = new Set(raw);
  if (unique.size === 1) {
    if (raw[0] === "0em") return "mt-s0";
    if (raw[0] === "1em") return "mt-s1";
    return undefined;
  }
  // `0em 1em` / `0em 1em 0em` / `0em 1em 0em 1em` ... (`alignedat`)
  const isAlternating = raw.every((v, i) => v === (i % 2 === 0 ? "0em" : "1em"));
  return isAlternating ? "mt-sa" : undefined;
}

function rowSpacingClass(raw: string[]): string | undefined {
  if (raw.length !== 1) return undefined;
  if (raw[0] === "0.16em") return "mt-r16";
  if (raw[0] === "0.25em") return "mt-r25";
  if (raw[0] === "0.36em") return "mt-r36";
  return undefined;
}

function processMtable(table: HastElement): void {
  const props = table.properties ?? {};
  const colAligns = splitAttr(props.columnalign);
  const colSpacings = splitAttr(props.columnspacing);
  const rowSpacings = splitAttr(props.rowspacing);

  const tableClasses: string[] = [];
  const csCls = spacingClass(colSpacings);
  if (csCls) tableClasses.push(csCls);
  const rsCls = rowSpacingClass(rowSpacings);
  if (rsCls) tableClasses.push(rsCls);
  if (tableClasses.length > 0) addClass(table, ...tableClasses);

  // Uncommon spacing (e.g. `0.2778em`) falls back to inline half-gap cell padding
  const fallbackColSpacing = !csCls && colSpacings.length > 0;

  for (const row of table.children ?? []) {
    if (row.type !== "element" || (row.tagName !== "mtr" && row.tagName !== "mlabeledtr")) {
      continue;
    }
    const rowEl = row as HastElement;
    const rowAlign =
      typeof rowEl.properties?.columnalign === "string" && rowEl.properties.columnalign.trim()
        ? rowEl.properties.columnalign.trim()
        : undefined;

    let col = 0;
    const cells = (rowEl.children ?? []).filter(
      (c): c is HastElement => c.type === "element" && c.tagName === "mtd"
    );
    // The first `mtd` in `mlabeledtr` is the equation number label, not a math column
    const startIdx = rowEl.tagName === "mlabeledtr" ? 1 : 0;

    for (let i = startIdx; i < cells.length; i++) {
      const td = cells[i];
      const cellProps = (td.properties ??= {});
      const spanRaw = Number(cellProps.columnspan ?? 1);
      const span = Number.isFinite(spanRaw) && spanRaw >= 1 ? Math.floor(spanRaw) : 1;

      const cellAlign =
        typeof cellProps.columnalign === "string" ? cellProps.columnalign.trim() : "";
      const align = cellAlign || rowAlign || pickAt(colAligns, col);
      if (align === "left") addClass(td, "ml-l");
      else if (align === "right") addClass(td, "ml-r");

      if (fallbackColSpacing) {
        const extra: string[] = [];
        if (i > startIdx) {
          const leftGap = pickAt(colSpacings, col - 1);
          if (leftGap) extra.push(`padding-inline-start:calc(${leftGap}/2)`);
        }
        if (i < cells.length - 1) {
          const rightGap = pickAt(colSpacings, col + span - 1);
          if (rightGap) extra.push(`padding-inline-end:calc(${rightGap}/2)`);
        }
        if (extra.length > 0) {
          const prevStyle =
            typeof cellProps.style === "string" ? cellProps.style.replace(/;?\s*$/, ";") : "";
          cellProps.style = prevStyle + extra.join(";");
        }
      }

      col += span;
    }
  }
}

function walk(node: HastNode): void {
  if (node.type === "element" && node.tagName === "mtable") {
    processMtable(node as HastElement);
  }
  if (node.type === "raw" && typeof node.value === "string" && node.value.includes("<mtable")) {
    const fragment = fromHtml(node.value, { fragment: true });
    for (const child of fragment.children) walk(child);
    node.value = toHtml(fragment);
    return;
  }
  const children = node.children;
  if (!children) return;
  for (let i = 0; i < children.length; i++) {
    walk(children[i]);
  }
}

export function rehypeMathmlAlign() {
  return (tree: HastNode) => {
    walk(tree);
  };
}

export default rehypeMathmlAlign;

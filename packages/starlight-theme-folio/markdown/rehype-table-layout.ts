/**
 * Rehype plugin: wraps prose Markdown tables in `.folio-table-wrap` and runs a
 * build-time height-minimizing column width allocator with `<wbr>` punctuation hints.
 *
 * Strictly aligned with BrushUp's `rehype-table-layout.ts` specification:
 * 1. Wraps unclassed prose `<table>` elements in `<div class="folio-table-wrap">`
 *    (handling border radius, outer frame, and horizontal scroll) while restoring native
 *    `display: table` on the inner `<table>`.
 * 2. For regular span-free tables without an explicit `<colgroup>`, estimates visual cell
 *    widths (CJK 1.0em / ASCII 0.60em, `<br>`, inline `<code>`, inline LaTeX, nowrap spans)
 *    and computes either `.folio-table--fit` (compact centered) or `.folio-table--fixed`
 *    with percentage `<colgroup>` widths.
 * 3. Inserts `<wbr>` break opportunities at CJK/ASCII punctuation and flags overly long
 *    headers (>24em) with `.folio-th--wrap` so scroll mode does not stretch pseudo-headers.
 *
 * Must run AFTER `rehypeFigureMath` and BEFORE `rehypeKatex` so inline TeX spans can be
 * estimated cleanly without injecting `<wbr>` inside rendered math DOM.
 */

type HastNode = {
  type?: string;
  tagName?: string;
  name?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const TARGET_BUDGET_EM = 50;
const BREAK_SENTINEL = "\u0000";

function getClassList(node: HastNode): string[] {
  const raw = node.properties?.className ?? node.properties?.class;
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string") return raw.split(/\s+/).filter(Boolean);
  return [];
}

function hasClass(node: HastNode, cls: string): boolean {
  return getClassList(node).includes(cls);
}

/** Visual width estimation: full-width CJK ~1.0em, ASCII (Maple Mono) ~0.60em. */
function strWidthUnits(txt: string): number {
  let u = 0;
  for (let i = 0; i < txt.length; i += 1) {
    const ch = txt.charCodeAt(i);
    u += ch > 127 ? 1.0 : 0.6;
  }
  return u;
}

/** Rough visual character width approximation for inline LaTeX before KaTeX rendering. */
function mathDisplayApprox(tex: string): string {
  return tex
    .replace(/\\(?:left|right|big|Big|displaystyle|text|mathrm|mathbf|boldsymbol)\b/g, "")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a: string, b: string) =>
      a.length >= b.length ? a : b
    )
    .replace(/\\[a-zA-Z]+/g, "x")
    .replace(/[{}^_]/g, "");
}

type CellSegment = {
  text: string;
  codeCount: number;
  bold: boolean;
  nowrap: boolean;
};

type CellMetrics = {
  parts: number[];
  maxU: number;
  minTok: number;
  nowrapMax: number;
};

function extractPlainText(node: HastNode): string {
  if (typeof node.value === "string") return node.value;
  if (!Array.isArray(node.children)) return "";
  return node.children.map(extractPlainText).join("");
}

function collectCellMetrics(cell: HastNode, isHeader: boolean): CellMetrics {
  const segments: CellSegment[] = [];
  let curText = "";
  let curCode = 0;
  let curBold = isHeader;
  let curNowrap = false;
  let rawNowrapDepth = 0;
  let rawBoldDepth = 0;
  let rawCodeDepth = 0;

  const flushBreak = () => {
    segments.push({ text: curText, codeCount: curCode, bold: curBold, nowrap: curNowrap });
    curText = "";
    curCode = 0;
    curBold = isHeader || rawBoldDepth > 0;
    curNowrap = rawNowrapDepth > 0;
  };

  function walk(node: HastNode, inBold: boolean, inNowrap: boolean, inCode: boolean): void {
    if (node.type === "text" && typeof node.value === "string") {
      curText += node.value;
      if (inBold || rawBoldDepth > 0) curBold = true;
      if (inNowrap || rawNowrapDepth > 0) curNowrap = true;
      return;
    }
    if (node.type === "raw" && typeof node.value === "string") {
      const tokens = node.value.split(/(<[^>]+>)/g);
      for (const tok of tokens) {
        if (!tok) continue;
        if (!tok.startsWith("<")) {
          curText += tok;
          if (inBold || rawBoldDepth > 0) curBold = true;
          if (inNowrap || rawNowrapDepth > 0) curNowrap = true;
          continue;
        }
        if (/^<br\b/i.test(tok)) {
          flushBreak();
        } else if (/^<span\b[^>]*white-space\s*:\s*nowrap/i.test(tok)) {
          rawNowrapDepth += 1;
          curNowrap = true;
        } else if (/^<\/span>/i.test(tok) && rawNowrapDepth > 0) {
          rawNowrapDepth -= 1;
        } else if (/^<(?:strong|b)\b/i.test(tok)) {
          rawBoldDepth += 1;
          curBold = true;
        } else if (/^<\/(?:strong|b)>/i.test(tok) && rawBoldDepth > 0) {
          rawBoldDepth -= 1;
        } else if (/^<code\b/i.test(tok)) {
          if (!inCode && rawCodeDepth === 0) curCode += 1;
          rawCodeDepth += 1;
        } else if (/^<\/code>/i.test(tok) && rawCodeDepth > 0) {
          rawCodeDepth -= 1;
        }
      }
      return;
    }

    const tag =
      node.type === "element"
        ? node.tagName
        : node.type === "mdxJsxTextElement" || node.type === "mdxJsxFlowElement"
          ? node.name
          : undefined;
    if (tag === "br") {
      flushBreak();
      return;
    }

    const classes = getClassList(node);
    if (classes.includes("math-inline") || classes.includes("language-math")) {
      const rawTex = extractPlainText(node);
      curText += mathDisplayApprox(rawTex);
      return;
    }

    const styleStr = String(node.properties?.style ?? "");
    const nextNowrap = inNowrap || /white-space\s*:\s*nowrap/i.test(styleStr);
    const nextBold = inBold || tag === "strong" || tag === "b";
    const isCodeEl = tag === "code" && !inCode;
    if (isCodeEl) curCode += 1;
    if (nextNowrap) curNowrap = true;

    if (Array.isArray(node.children)) {
      for (const ch of node.children) {
        walk(ch, nextBold, nextNowrap, inCode || isCodeEl);
      }
    }

    if ((tag === "p" || tag === "div" || tag === "li") && curText.length > 0) {
      curText += BREAK_SENTINEL;
    }
  }

  walk(cell, isHeader, false, false);
  flushBreak();

  const parts: number[] = [];
  let maxU = 0;
  let minTok = 0;
  let nowrapMax = 0;

  for (const seg of segments) {
    const lines = seg.text.split(BREAK_SENTINEL);
    for (let li = 0; li < lines.length; li += 1) {
      const txt = lines[li].trim();
      let u = strWidthUnits(txt) + (li === 0 ? seg.codeCount * 0.75 : 0);
      if (seg.bold) u *= 1.04;
      const lineU = Math.max(u, 0.5);
      parts.push(lineU);
      if (lineU > maxU) maxU = lineU;

      if (seg.nowrap) {
        if (lineU > nowrapMax) nowrapMax = lineU;
        if (lineU > minTok) minTok = lineU;
      } else {
        for (const tok of txt.split(/[\s/]+/)) {
          if (!tok) continue;
          const asciiRuns = tok.match(/[A-Za-z0-9._:%+-]+/g);
          if (!asciiRuns) continue;
          for (const run of asciiRuns) {
            for (const piece of run.split("-")) {
              const tu = strWidthUnits(piece);
              if (tu > minTok) minTok = tu;
            }
          }
        }
      }
    }
  }

  return {
    parts: parts.length ? parts : [0.5],
    maxU: Math.max(maxU, 0.5),
    minTok: nowrapMax > 0 ? Math.max(nowrapMax, Math.min(minTok, 14)) : Math.min(minTok, 14),
    nowrapMax,
  };
}

function collectTableRows(table: HastNode): { rows: HastNode[][]; hasSpan: boolean } {
  const rows: HastNode[][] = [];
  let hasSpan = false;

  function scanSection(node: HastNode): void {
    if (node.type !== "element") return;
    if (node.tagName === "tr") {
      const cells: HastNode[] = [];
      for (const ch of node.children ?? []) {
        if (ch.type === "element" && (ch.tagName === "th" || ch.tagName === "td")) {
          const cs = Number(ch.properties?.colSpan ?? ch.properties?.colspan ?? 1);
          const rs = Number(ch.properties?.rowSpan ?? ch.properties?.rowspan ?? 1);
          if ((Number.isFinite(cs) && cs > 1) || (Number.isFinite(rs) && rs > 1)) {
            hasSpan = true;
          }
          cells.push(ch);
        }
      }
      if (cells.length > 0) rows.push(cells);
      return;
    }
    if (node.tagName === "thead" || node.tagName === "tbody" || node.tagName === "tfoot") {
      for (const ch of node.children ?? []) scanSection(ch);
    }
  }

  for (const ch of table.children ?? []) {
    if (ch.type === "element" && ch.tagName === "colgroup") {
      hasSpan = true;
    }
    scanSection(ch);
  }

  return { rows, hasSpan };
}

function cellLinesAt(parts: readonly number[], colW: number): number {
  const eff = colW > 0.95 ? colW - 0.15 : 0.8;
  let total = 0;
  for (let i = 0; i < parts.length; i += 1) {
    total += Math.max(1, Math.ceil(parts[i] / eff));
  }
  return total;
}

function cellContAt(parts: readonly number[], colW: number): number {
  const eff = colW > 0.95 ? colW - 0.15 : 0.8;
  let total = 0;
  for (let i = 0; i < parts.length; i += 1) {
    total += Math.max(1, parts[i] / eff);
  }
  return total;
}

type OptimizationResult =
  | { mode: "fit"; dense: boolean }
  | { mode: "fixed"; dense: boolean; pcts: number[] };

function optimizeRegularTable(rows: HastNode[][]): OptimizationResult | null {
  const cols = rows[0]?.length ?? 0;
  if (rows.length < 2 || cols < 2) return null;
  for (let r = 1; r < rows.length; r += 1) {
    if (rows[r].length !== cols) return null;
  }

  const R = rows.length;
  const dense = cols >= 7;
  const padEm = dense ? 0.96 : 1.24;
  const safety = 0.45;
  const shortLimit = cols >= 6 ? 5.5 : 8.0;

  const cellParts: number[][][] = new Array(R);
  const maxC = new Float64Array(cols);
  const minTok = new Float64Array(cols);
  const nowrapC = new Float64Array(cols);
  const bodyMax = new Float64Array(cols);
  const headMax = new Float64Array(cols);

  for (let r = 0; r < R; r += 1) {
    const isH = r === 0;
    const rowArr: number[][] = new Array(cols);
    for (let j = 0; j < cols; j += 1) {
      const m = collectCellMetrics(rows[r][j], isH);
      rowArr[j] = m.parts;
      if (m.maxU > maxC[j]) maxC[j] = m.maxU;
      if (m.minTok > minTok[j]) minTok[j] = m.minTok;
      if (m.nowrapMax > nowrapC[j]) nowrapC[j] = m.nowrapMax;
      if (isH) {
        if (m.maxU > headMax[j]) headMax[j] = m.maxU;
      } else if (m.maxU > bodyMax[j]) {
        bodyMax[j] = m.maxU;
      }
    }
    cellParts[r] = rowArr;
  }

  let totalNatural = 0;
  for (let j = 0; j < cols; j += 1) {
    totalNatural += maxC[j] + safety + padEm;
  }
  if (totalNatural <= TARGET_BUDGET_EM) {
    return { mode: "fit", dense };
  }

  const floor = new Float64Array(cols);
  for (let j = 0; j < cols; j += 1) {
    const nowrapFloor = nowrapC[j] > 0 ? nowrapC[j] + 0.65 : 0;
    if (maxC[j] <= shortLimit) {
      if (cols >= 8 && headMax[j] > Math.max(bodyMax[j], 3.2)) {
        floor[j] = Math.max(
          minTok[j],
          nowrapFloor,
          bodyMax[j] + safety,
          Math.min(headMax[j] + safety, Math.max(headMax[j] * 0.6, 2.7))
        );
      } else {
        floor[j] = Math.max(minTok[j], nowrapFloor, maxC[j] + safety);
      }
    } else {
      const baseFloor = cols >= 8 ? 5.5 : cols >= 5 ? 6.2 : 7.5;
      const hProt = headMax[j] <= 5.5 ? headMax[j] + safety : 0;
      floor[j] = Math.min(
        Math.max(maxC[j] + safety, nowrapFloor),
        Math.max(minTok[j], nowrapFloor, baseFloor, hProt)
      );
    }
    if (floor[j] < 2.4) floor[j] = 2.4;
  }

  let minTableEm = 0;
  for (let j = 0; j < cols; j += 1) minTableEm += floor[j] + padEm;

  const effectiveTotalEm = Math.max(TARGET_BUDGET_EM, minTableEm);
  const textBudget = effectiveTotalEm - cols * padEm;
  const w = Float64Array.from(floor);

  const curCellL: number[][] = Array.from({ length: R }, (_, r) =>
    Array.from({ length: cols }, (__, j) => cellLinesAt(cellParts[r][j], w[j]))
  );
  const curRowH = new Int32Array(R);
  for (let r = 0; r < R; r += 1) {
    let m = 1;
    for (let j = 0; j < cols; j += 1) if (curCellL[r][j] > m) m = curCellL[r][j];
    curRowH[r] = m;
  }

  const step = 0.4;
  for (let iter = 0; iter < 250; iter += 1) {
    let used = 0;
    for (let j = 0; j < cols; j += 1) used += w[j];
    if (used >= textBudget - 1e-6) break;

    const inc = Math.min(step, textBudget - used);
    let bestJ = -1;
    let bestGain = -1;

    for (let j = 0; j < cols; j += 1) {
      const cap = maxC[j] + safety;
      if (w[j] >= cap - 1e-6) continue;
      const wTry = Math.min(cap, w[j] + inc);
      const actualInc = wTry - w[j];
      if (actualInc <= 1e-6) continue;

      let lineDrop = 0;
      let smoothGain = 0;
      for (let r = 0; r < R; r += 1) {
        const oldC = curCellL[r][j];
        if (oldC === curRowH[r]) {
          const newC = cellLinesAt(cellParts[r][j], wTry);
          let otherMax = 1;
          for (let k = 0; k < cols; k += 1) {
            if (k !== j && curCellL[r][k] > otherMax) otherMax = curCellL[r][k];
          }
          const newRowH = newC > otherMax ? newC : otherMax;
          const weight = r === 0 ? 1.6 : 1.0;
          lineDrop += weight * (curRowH[r] - newRowH);
          smoothGain +=
            weight * (cellContAt(cellParts[r][j], w[j]) - cellContAt(cellParts[r][j], wTry));
        } else if (r === 0 && oldC > 1) {
          smoothGain +=
            0.35 * (cellContAt(cellParts[r][j], w[j]) - cellContAt(cellParts[r][j], wTry));
        }
      }

      const score = (lineDrop * 100 + smoothGain) / actualInc;
      if (score > bestGain) {
        bestGain = score;
        bestJ = j;
      }
    }

    if (bestJ === -1 || bestGain <= 0) {
      let maxRem = 0;
      for (let j = 0; j < cols; j += 1) {
        const rem = maxC[j] + safety - w[j];
        if (rem > 1e-6 && rem > maxRem) {
          maxRem = rem;
          bestJ = j;
        }
      }
      if (bestJ === -1) break;
    }

    w[bestJ] = Math.min(maxC[bestJ] + safety, w[bestJ] + inc);
    for (let r = 0; r < R; r += 1) {
      curCellL[r][bestJ] = cellLinesAt(cellParts[r][bestJ], w[bestJ]);
      let m = 1;
      for (let k = 0; k < cols; k += 1) if (curCellL[r][k] > m) m = curCellL[r][k];
      curRowH[r] = m;
    }
  }

  let sumTotal = 0;
  const colTotal = new Array<number>(cols);
  for (let j = 0; j < cols; j += 1) {
    colTotal[j] = w[j] + padEm;
    sumTotal += colTotal[j];
  }
  const pcts = new Array<number>(cols);
  let pctSum = 0;
  for (let j = 0; j < cols - 1; j += 1) {
    pcts[j] = Math.round((colTotal[j] * 10000) / sumTotal) / 100;
    pctSum += pcts[j];
  }
  pcts[cols - 1] = Math.round((100 - pctSum) * 100) / 100;

  return {
    mode: "fixed",
    dense,
    pcts,
  };
}

const PUNCT_BREAK_RE =
  /([^\s（【「『《(“‘])([（【「『《(“‘])|([、，。；：！？·／）］】」』》”’),;_]|:(?![/\d]))(?=[^\s）］】」』》”’”、，。；：！？),;])|([A-Za-z0-9\u4e00-\u9fff][/-])(?=[A-Za-z\u4e00-\u9fff])|([.])(?=[A-Za-z]{2,})/g;

function splitTextWithWbr(text: string): HastNode[] | null {
  if (!text || text.length < 4) return null;
  const out: HastNode[] = [];
  let last = 0;
  let changed = false;
  PUNCT_BREAK_RE.lastIndex = 0;

  let m: RegExpExecArray | null;
  while ((m = PUNCT_BREAK_RE.exec(text)) !== null) {
    if (m[2]) {
      const breakPos = m.index + m[1].length;
      if (breakPos > last) {
        out.push({ type: "text", value: text.slice(last, breakPos) });
      }
      out.push({ type: "element", tagName: "wbr", properties: {}, children: [] });
      last = breakPos;
      changed = true;
      PUNCT_BREAK_RE.lastIndex = breakPos + m[2].length;
    } else {
      const token = m[3] ?? m[4] ?? m[5] ?? "";
      const endPos = m.index + token.length;
      if (endPos > last) {
        out.push({ type: "text", value: text.slice(last, endPos) });
      }
      out.push({ type: "element", tagName: "wbr", properties: {}, children: [] });
      last = endPos;
      changed = true;
    }
  }

  if (!changed) return null;
  if (last < text.length) {
    out.push({ type: "text", value: text.slice(last) });
  }
  return out;
}

function injectCellBreakOpportunities(cell: HastNode): void {
  function walk(node: HastNode): void {
    if (!Array.isArray(node.children)) return;
    const nextChildren: HastNode[] = [];

    for (const ch of node.children) {
      if (ch.type === "text" && typeof ch.value === "string") {
        const split = splitTextWithWbr(ch.value);
        if (split) {
          nextChildren.push(...split);
          continue;
        }
        nextChildren.push(ch);
        continue;
      }

      const classes = getClassList(ch);
      if (classes.includes("math-inline") || classes.includes("language-math")) {
        nextChildren.push(ch);
        continue;
      }
      walk(ch);
      nextChildren.push(ch);
    }

    node.children = nextChildren;
  }

  walk(cell);
}

function markLongHeaderCells(headerRow: HastNode[]): void {
  for (const cell of headerRow) {
    if (cell.tagName !== "th") continue;
    if (collectCellMetrics(cell, true).maxU > 24) {
      const props = (cell.properties ??= {});
      const cls = getClassList(cell);
      if (!cls.includes("folio-th--wrap")) props.className = [...cls, "folio-th--wrap"];
    }
  }
}

function decorateTable(table: HastNode): void {
  const { rows, hasSpan } = collectTableRows(table);
  const props = (table.properties ??= {});
  const classes = getClassList(table);
  if (rows.length > 0) markLongHeaderCells(rows[0]);

  if (hasSpan) {
    if (!classes.includes("folio-table--fit")) {
      props.className = [...classes, "folio-table--fit"];
    }
    for (const row of rows) for (const cell of row) injectCellBreakOpportunities(cell);
    return;
  }

  const opt = optimizeRegularTable(rows);
  for (const row of rows) for (const cell of row) injectCellBreakOpportunities(cell);
  if (!opt) return;

  if (opt.mode === "fit") {
    props.className = [
      ...classes,
      "folio-table--fit",
      ...(opt.dense ? ["folio-table--dense"] : []),
    ];
    return;
  }

  props.className = [
    ...classes,
    "folio-table--fixed",
    ...(opt.dense ? ["folio-table--dense"] : []),
  ];

  const colgroup: HastNode = {
    type: "element",
    tagName: "colgroup",
    properties: {},
    children: opt.pcts.map(pct => ({
      type: "element",
      tagName: "col",
      properties: { style: `width:${pct}%` },
      children: [],
    })),
  };
  table.children = [colgroup, ...(table.children ?? [])];
}

export function rehypeTableLayout() {
  return function transform(tree: HastNode) {
    function visit(node: HastNode, inIsolated: boolean): void {
      if (node.type === "raw" && typeof node.value === "string") {
        if (
          !inIsolated &&
          node.value.includes("<table") &&
          !node.value.includes("folio-table-wrap")
        ) {
          node.value = node.value.replace(
            /<table(?![^>]*\bclass=)([^>]*)>([\s\S]*?)<\/table>/g,
            '<div class="folio-table-wrap"><table class="folio-table--fit"$1>$2</table></div>'
          );
        }
        return;
      }

      if (!Array.isArray(node.children) || node.children.length === 0) return;

      const nextIsolated =
        inIsolated ||
        hasClass(node, "not-content") ||
        hasClass(node, "folio-table-wrap") ||
        (node.type === "element" && (node.tagName === "math" || node.tagName === "svg"));

      const nextChildren: HastNode[] = [];
      for (const child of node.children) {
        if (
          !nextIsolated &&
          child.type === "element" &&
          child.tagName === "table" &&
          getClassList(child).length === 0
        ) {
          decorateTable(child);
          nextChildren.push({
            type: "element",
            tagName: "div",
            properties: { className: ["folio-table-wrap"] },
            children: [child],
          });
          continue;
        }
        visit(child, nextIsolated);
        nextChildren.push(child);
      }
      node.children = nextChildren;
    }

    visit(tree, false);
  };
}

export default rehypeTableLayout;

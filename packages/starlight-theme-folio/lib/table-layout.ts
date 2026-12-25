/**
 * Build-time unified column-width solver shared by Markdown tables, native HTML tables,
 * `<RichTable>`, and fenced ```table DSL blocks. Pure functions with zero runtime imports.
 *
 * Output (`TablePlan`):
 * - `base`: desktop (50em) plan — `fit` (browser auto layout) or `fixed` (column percentages).
 * - `narrow`: narrow-container tier plans (`NARROW_TIERS`) serialized as unitless custom
 *   properties on `<col>` (`--n`, `--f`, `--a`–`--d`) and the inner wrap (`--tn`, `--tc`, `--tm`),
 *   consumed by `styles/tables.css` `@container folio-table` rules:
 *     column width = clamp(min readable width, natural width − slope × (natural sum − container), natural width)
 */

type MdxAttr = {
  type?: string;
  name?: string;
  value?: unknown;
};

export type HastNode = {
  type?: string;
  tagName?: string;
  name?: string;
  value?: string;
  attributes?: MdxAttr[];
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const TARGET_BUDGET_EM = 50;
const SAFETY_EM = 0.45;
const BREAK_SENTINEL = "\u0000";

/**
 * Narrow-container tiers: `budget` is the table text budget in em (table font size),
 * `pad` is the horizontal cell padding + border allowance per column.
 * Must stay in sync with the `@container folio-table` thresholds and padding in `styles/tables.css`.
 */
const NARROW_TIERS = [
  { key: "a", budget: 20, pad: 0.8 },
  { key: "b", budget: 22, pad: 0.8 },
  { key: "c", budget: 28, pad: 0.92 },
  { key: "d", budget: 35.5, pad: 1.0 },
] as const;

/** Target budget for the minimum readable floor sum (fits common ≥360px phones, tier b). */
const FLOOR_TARGET_TIER = NARROW_TIERS[1];

export function getClassList(node: HastNode): string[] {
  let raw = node.properties?.className ?? node.properties?.class;
  if (raw === undefined && Array.isArray(node.attributes)) {
    const attr = node.attributes.find(a => a.name === "class" || a.name === "className");
    if (attr && typeof attr.value === "string") raw = attr.value;
  }
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string") return raw.split(/\s+/).filter(Boolean);
  return [];
}

/**
 * Visual width estimate in em: ASCII renders in the monospace font (~0.60em advance),
 * full-width CJK characters ~1.0em.
 */
function strWidthUnits(txt: string): number {
  let u = 0;
  for (let i = 0; i < txt.length; i += 1) {
    const ch = txt.charCodeAt(i);
    u += ch > 127 ? 1.0 : 0.6;
  }
  return u;
}

/** Rough visual width approximation for inline TeX (strips control-sequence scaffolding). */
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

export type CellMetrics = {
  /** Visual widths (em) of explicit line segments (`<br>` and block boundaries). */
  parts: number[];
  /** Widest segment: text width needed without wrapping. */
  maxU: number;
  /** Longest unbreakable token on desktop (including author nowrap segments). */
  minTok: number;
  /** Widest author-marked nowrap segment. */
  nowrapMax: number;
  /** Longest ASCII word/number run for narrow tiers (ignores nowrap annotations). */
  wordTok: number;
  /** Physically unbreakable width (inline math, images, nested tables). */
  hardTok: number;
};

export function extractPlainText(node: HastNode): string {
  if (
    (node.type === "mdxFlowExpression" || node.type === "mdxTextExpression") &&
    typeof node.value === "string"
  ) {
    const raw = node.value.trim();
    if ((raw.startsWith("'") && raw.endsWith("'")) || (raw.startsWith('"') && raw.endsWith('"'))) {
      return raw.slice(1, -1);
    }
    return raw;
  }
  if (typeof node.value === "string") return node.value;
  if (!Array.isArray(node.children)) return "";
  return node.children.map(extractPlainText).join("");
}

export function collectCellMetrics(cell: HastNode, isHeader: boolean): CellMetrics {
  const segments: CellSegment[] = [];
  let curText = "";
  let curCode = 0;
  let curBold = isHeader;
  let curNowrap = false;
  let hardTok = 0;
  // In Markdown (non-MDX), inline `<span style="white-space:nowrap">`, `<strong>`, and `<code>`
  // can parse as sibling raw HTML nodes rather than wrapping elements; track them with depth stacks.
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
        } else if (/^<img\b/i.test(tok)) {
          hardTok = Math.max(hardTok, IMG_HARD_EM);
        } else {
          const hard = /^<folio-hard w="([\d.]+)"/.exec(tok);
          if (hard) hardTok = Math.max(hardTok, Number(hard[1]));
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
    // Code-cell copy buttons and icons are chrome, not content.
    if (tag === "button" || tag === "svg") return;
    if (tag === "img") {
      hardTok = Math.max(hardTok, IMG_HARD_EM);
      return;
    }
    // Rendered MathML (after rehype-katex): read only the TeX `<annotation>` to avoid double counting.
    if (tag === "math") {
      let tex = "";
      const stack: HastNode[] = [node];
      while (stack.length > 0) {
        const cur = stack.pop() as HastNode;
        if (cur.tagName === "annotation") {
          tex = extractPlainText(cur);
          break;
        }
        if (Array.isArray(cur.children)) stack.push(...cur.children);
      }
      const approx = mathDisplayApprox(tex);
      curText += approx;
      hardTok = Math.max(hardTok, strWidthUnits(approx));
      return;
    }

    const classes = getClassList(node);
    if (classes.includes("math-inline") || classes.includes("language-math")) {
      const approx = mathDisplayApprox(extractPlainText(node));
      curText += approx;
      hardTok = Math.max(hardTok, strWidthUnits(approx));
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

    if (
      (tag === "p" || tag === "div" || tag === "li" || classes.includes("folio-code-line")) &&
      curText.length > 0
    ) {
      curText += BREAK_SENTINEL;
    }
  }

  walk(cell, isHeader, false, false);
  flushBreak();

  const parts: number[] = [];
  let maxU = 0;
  let minTok = 0;
  let nowrapMax = 0;
  let wordTok = 0;

  for (const seg of segments) {
    const lines = seg.text.split(BREAK_SENTINEL);
    for (let li = 0; li < lines.length; li += 1) {
      const txt = lines[li].trim();
      let u = strWidthUnits(txt) + (li === 0 ? seg.codeCount * 0.75 : 0);
      if (seg.bold) u *= 1.04;
      const lineU = Math.max(u, 0.5);
      parts.push(lineU);
      if (lineU > maxU) maxU = lineU;

      let lineTok = 0;
      for (const tok of txt.split(/[\s/]+/)) {
        if (!tok) continue;
        const asciiRuns = tok.match(/[A-Za-z0-9._:%+-]+/g);
        if (!asciiRuns) continue;
        for (const run of asciiRuns) {
          for (const piece of run.split("-")) {
            const tu = strWidthUnits(piece);
            if (tu > lineTok) lineTok = tu;
          }
        }
      }
      if (lineTok > wordTok) wordTok = lineTok;

      if (seg.nowrap) {
        if (lineU > nowrapMax) nowrapMax = lineU;
        if (lineU > minTok) minTok = lineU;
      } else if (lineTok > minTok) {
        minTok = lineTok;
      }
    }
  }

  return {
    parts: parts.length ? parts : [0.5],
    maxU: Math.max(maxU, 0.5),
    minTok: nowrapMax > 0 ? Math.max(nowrapMax, Math.min(minTok, 14)) : Math.min(minTok, 14),
    nowrapMax,
    wordTok: Math.min(wordTok, 14),
    hardTok,
  };
}

const IMG_HARD_EM = 6;
const NESTED_TABLE_HARD_EM = 12;

/** Reads rows and cells of a HAST table; `hasColgroup` marks an author-supplied `<colgroup>`. */
export function collectTableRows(table: HastNode): {
  rows: HastNode[][];
  hasColgroup: boolean;
} {
  const rows: HastNode[][] = [];
  let hasColgroup = false;

  function scanSection(node: HastNode): void {
    if (node.type !== "element") return;
    if (node.tagName === "tr") {
      const cells = (node.children ?? []).filter(
        ch => ch.type === "element" && (ch.tagName === "th" || ch.tagName === "td")
      );
      if (cells.length > 0) rows.push(cells);
      return;
    }
    if (node.tagName === "thead" || node.tagName === "tbody" || node.tagName === "tfoot") {
      for (const ch of node.children ?? []) scanSection(ch);
    }
  }

  for (const ch of table.children ?? []) {
    if (ch.type === "element" && ch.tagName === "colgroup") hasColgroup = true;
    scanSection(ch);
  }

  return { rows, hasColgroup };
}

export type PlanCell = {
  metrics: CellMetrics;
  colSpan: number;
  rowSpan: number;
};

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

type GridMetrics = {
  cols: number;
  R: number;
  dense: boolean;
  cellParts: number[][][];
  maxC: Float64Array;
  minTok: Float64Array;
  nowrapC: Float64Array;
  wordTok: Float64Array;
  hardTok: Float64Array;
  bodyMax: Float64Array;
  headMax: Float64Array;
};

const EMPTY_PARTS: number[] = [0];

/** Distributes rowspan cell text across spanned rows in the row-height model. */
function rowShare(parts: number[], rowSpan: number, i: number): number[] {
  if (rowSpan === 1) return parts;
  if (parts.length === 1) return [parts[0] / rowSpan];
  const share = parts.filter((_, idx) => idx % rowSpan === i);
  return share.length > 0 ? share : EMPTY_PARTS;
}

/**
 * Expands (possibly merged) cells into a rectangular grid:
 * - rowspan: width stats counted once, text amortized across spanned rows;
 * - colspan: spanned columns contribute their own single-column content first, and any
 *   remaining width is assigned to the widest dominant column.
 */
function buildGrid(rows: PlanCell[][]): GridMetrics | null {
  const R = rows.length;
  if (R < 1) return null;

  const grid: (number[] | undefined)[][] = Array.from({ length: R }, () => []);
  const stat = {
    maxC: [] as number[],
    minTok: [] as number[],
    nowrapC: [] as number[],
    wordTok: [] as number[],
    hardTok: [] as number[],
    bodyMax: [] as number[],
    headMax: [] as number[],
  };
  const bump = (arr: number[], c: number, v: number) => {
    if (v > (arr[c] ?? 0)) arr[c] = v;
  };
  const spanning: { r: number; c: number; cs: number; rs: number; m: CellMetrics }[] = [];

  let cols = 0;
  for (let r = 0; r < R; r += 1) {
    let c = 0;
    for (const cell of rows[r]) {
      while (grid[r][c] !== undefined) c += 1;
      const cs = Math.max(1, cell.colSpan);
      const rs = Math.min(Math.max(1, cell.rowSpan), R - r);
      const m = cell.metrics;
      if (cs === 1) {
        bump(stat.maxC, c, m.maxU);
        bump(stat.minTok, c, m.minTok);
        bump(stat.nowrapC, c, m.nowrapMax);
        bump(stat.wordTok, c, m.wordTok);
        bump(stat.hardTok, c, m.hardTok);
        bump(r === 0 ? stat.headMax : stat.bodyMax, c, m.maxU);
        for (let i = 0; i < rs; i += 1) grid[r + i][c] = rowShare(m.parts, rs, i);
      } else {
        spanning.push({ r, c, cs, rs, m });
        for (let i = 0; i < rs; i += 1) {
          for (let k = 0; k < cs; k += 1) grid[r + i][c + k] = EMPTY_PARTS;
        }
      }
      c += cs;
    }
    if (grid[r].length > cols) cols = grid[r].length;
  }
  if (cols < 2) return null;

  for (const { r, c, cs, rs, m } of spanning) {
    let dom = c;
    for (let k = 1; k < cs; k += 1) {
      if ((stat.maxC[c + k] ?? 0) >= (stat.maxC[dom] ?? 0)) dom = c + k;
    }
    let others = 0;
    for (let k = 0; k < cs; k += 1) {
      if (c + k !== dom) others += Math.max(stat.maxC[c + k] ?? 0, 0.5) + SAFETY_EM + 1;
    }
    const rest = (v: number) => Math.max(0, v - others);
    bump(stat.maxC, dom, rest(m.maxU));
    bump(stat.minTok, dom, rest(m.minTok));
    bump(stat.wordTok, dom, rest(m.wordTok));
    bump(stat.hardTok, dom, rest(m.hardTok));
    bump(r === 0 ? stat.headMax : stat.bodyMax, dom, rest(m.maxU));
    const parts = m.parts.map(p => Math.max(0.5, p - others));
    for (let i = 0; i < rs; i += 1) grid[r + i][dom] = rowShare(parts, rs, i);
  }

  const cellParts = grid.map(row => Array.from({ length: cols }, (_, c) => row[c] ?? EMPTY_PARTS));
  const toArr = (arr: number[], min = 0) =>
    Float64Array.from({ length: cols }, (_, c) => Math.max(arr[c] ?? 0, min));

  return {
    cols,
    R,
    dense: cols >= 7,
    cellParts,
    maxC: toArr(stat.maxC, 0.5),
    minTok: toArr(stat.minTok),
    nowrapC: toArr(stat.nowrapC),
    wordTok: toArr(stat.wordTok),
    hardTok: toArr(stat.hardTok),
    bodyMax: toArr(stat.bodyMax),
    headMax: toArr(stat.headMax),
  };
}

/**
 * Incremental greedy growth: from floor widths `w`, repeatedly gives small increments to the
 * column with the largest row-height reduction per unit width until `textBudget` or `caps`.
 * Mutates `w` in place.
 */
function growWidths(m: GridMetrics, w: Float64Array, caps: Float64Array, textBudget: number): void {
  const { cols, R, cellParts } = m;
  const curCellL: number[][] = Array.from({ length: R }, (_, r) =>
    Array.from({ length: cols }, (__, j) => cellLinesAt(cellParts[r][j], w[j]))
  );
  const curRowH = new Int32Array(R);
  for (let r = 0; r < R; r += 1) {
    let mx = 1;
    for (let j = 0; j < cols; j += 1) if (curCellL[r][j] > mx) mx = curCellL[r][j];
    curRowH[r] = mx;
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
      const cap = caps[j];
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
        const rem = caps[j] - w[j];
        if (rem > 1e-6 && rem > maxRem) {
          maxRem = rem;
          bestJ = j;
        }
      }
      if (bestJ === -1) break;
    }

    w[bestJ] = Math.min(caps[bestJ], w[bestJ] + inc);
    for (let r = 0; r < R; r += 1) {
      curCellL[r][bestJ] = cellLinesAt(cellParts[r][bestJ], w[bestJ]);
      let mx = 1;
      for (let k = 0; k < cols; k += 1) if (curCellL[r][k] > mx) mx = curCellL[r][k];
      curRowH[r] = mx;
    }
  }
}

type BaseLayout = { mode: "fit" } | { mode: "fixed"; pcts: number[] };

function toPercents(colTotal: readonly number[], sumTotal: number): number[] {
  const cols = colTotal.length;
  const pcts = new Array<number>(cols);
  let pctSum = 0;
  for (let j = 0; j < cols - 1; j += 1) {
    pcts[j] = Math.round((colTotal[j] * 10000) / sumTotal) / 100;
    pctSum += pcts[j];
  }
  pcts[cols - 1] = Math.round((100 - pctSum) * 100) / 100;
  return pcts;
}

/** Desktop (50em) plan: returns `fit` when natural width fits, otherwise column percentages. */
function solveBaseLayout(m: GridMetrics): BaseLayout {
  const { cols, dense, maxC, minTok, nowrapC, bodyMax, headMax } = m;
  const padEm = dense ? 0.96 : 1.24;
  const safety = SAFETY_EM;
  const shortLimit = cols >= 6 ? 5.5 : 8.0;

  let totalNatural = 0;
  for (let j = 0; j < cols; j += 1) {
    totalNatural += maxC[j] + safety + padEm;
  }
  if (totalNatural <= TARGET_BUDGET_EM) return { mode: "fit" };

  const floor = new Float64Array(cols);
  const caps = new Float64Array(cols);
  for (let j = 0; j < cols; j += 1) {
    caps[j] = maxC[j] + safety;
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
  const w = Float64Array.from(floor);
  growWidths(m, w, caps, effectiveTotalEm - cols * padEm);

  const colTotal = Array.from(w, wj => wj + padEm);
  return {
    mode: "fixed",
    pcts: toPercents(
      colTotal,
      colTotal.reduce((s, v) => s + v, 0)
    ),
  };
}

/**
 * Narrow-container minimum readable text widths (em) in two levels (`hard` and `soft`).
 * When the `soft` sum exceeds a common phone screen, scales `soft` down toward `hard` so
 * tables up to 6 columns avoid horizontal scrolling whenever possible.
 */
function narrowFloors(m: GridMetrics): { floor: Float64Array; nat: Float64Array } {
  const { cols, maxC, wordTok, hardTok, headMax } = m;
  const base = cols >= 9 ? 2.8 : cols >= 6 ? 3.05 : cols === 5 ? 3.4 : 4.2;
  const shortLimit = cols >= 6 ? 3.4 : 4.4;
  const tokCap = cols >= 5 ? 6 : 8;
  const hardCap = cols >= 5 ? 12 : 16;
  const headLines = cols <= 4 ? 2 : cols === 5 ? 3 : 0;

  const hard = new Float64Array(cols);
  const soft = new Float64Array(cols);
  let hardSum = 0;
  let softSum = 0;
  for (let j = 0; j < cols; j += 1) {
    const nat = Math.max(maxC[j] + SAFETY_EM, 1.6);
    const hardFloor = hardTok[j] > 0 ? Math.min(hardTok[j] + SAFETY_EM, hardCap, nat) : 0;
    const half = Math.max(2, Math.round(maxC[j] / 2 + 0.3)) + SAFETY_EM;
    hard[j] = Math.min(nat, Math.max(Math.min(base, half), hardFloor));
    if (maxC[j] <= shortLimit) {
      soft[j] = nat;
    } else {
      const headFloor =
        headLines > 0 && headMax[j] > 0
          ? Math.min(headMax[j], Math.max(2.1, Math.ceil(headMax[j] / headLines)), 5) + SAFETY_EM
          : 0;
      soft[j] = Math.max(hard[j], Math.min(nat, Math.max(Math.min(wordTok[j], tokCap), headFloor)));
    }
    hardSum += hard[j];
    softSum += soft[j];
  }

  const target = FLOOR_TARGET_TIER.budget - cols * FLOOR_TARGET_TIER.pad;
  const keep =
    softSum <= target || softSum - hardSum < 1e-6
      ? 1
      : Math.min(1, Math.max(0, (target - hardSum) / (softSum - hardSum)));

  const floor = new Float64Array(cols);
  const nat = new Float64Array(cols);
  for (let j = 0; j < cols; j += 1) {
    // Round to 2 decimals so CSS var() recomputation matches solver anchors.
    nat[j] = Math.round(Math.max(maxC[j] + SAFETY_EM, 1.6) * 100) / 100;
    floor[j] = Math.min(Math.round((hard[j] + (soft[j] - hard[j]) * keep) * 100) / 100, nat[j]);
  }
  return { floor, nat };
}

type NarrowLayout = {
  /** Prefix of solvable tiers (e.g. `"abc"`). */
  tiers: string;
  /** Natural text width per column (em). */
  nat: number[];
  /** Minimum readable text width per column (em). */
  floor: number[];
  /** Per-tier slopes (sum >= 1); widths interpolate linearly from anchor to natural width. */
  slopes: number[][];
};

function solveNarrowLayout(m: GridMetrics): NarrowLayout | null {
  const { cols } = m;
  const { floor, nat } = narrowFloors(m);
  let natSum = 0;
  let floorSum = 0;
  for (let j = 0; j < cols; j += 1) {
    natSum += nat[j];
    floorSum += floor[j];
  }

  const slopesOf = (w: Float64Array): number[] => {
    let gapSum = 0;
    for (let j = 0; j < cols; j += 1) gapSum += Math.max(0, nat[j] - w[j]);
    if (gapSum < 1e-6) return new Array<number>(cols).fill(0);
    return Array.from(
      w,
      (wj, j) => Math.ceil((Math.max(0, nat[j] - wj) / gapSum) * 1000 - 1e-9) / 1000
    );
  };

  let tiers = "";
  const slopes: number[][] = [];

  for (const tier of NARROW_TIERS) {
    const textBudget = Math.max(tier.budget - cols * tier.pad, cols * 1.2);
    if (natSum <= textBudget + 0.05) break;

    const w = Float64Array.from(floor);
    if (floorSum < textBudget) growWidths(m, w, nat, textBudget);
    slopes.push(slopesOf(w));
    tiers += tier.key;
  }

  if (tiers === "") return null;
  return { tiers, nat: Array.from(nat), floor: Array.from(floor), slopes };
}

export type TablePlan = {
  cols: number;
  /** Columns >= 7 use compact cell padding. */
  dense: boolean;
  base: BaseLayout;
  narrow: NarrowLayout | null;
};

export function planTable(rows: PlanCell[][]): TablePlan | null {
  const grid = buildGrid(rows);
  if (!grid) return null;
  return {
    cols: grid.cols,
    dense: grid.dense,
    base: solveBaseLayout(grid),
    narrow: solveNarrowLayout(grid),
  };
}

function spanOf(raw: unknown): number {
  const n = Number(raw ?? 1);
  return Number.isFinite(n) && n > 1 ? Math.floor(n) : 1;
}

/** HAST table rows -> column plan (first row treated as header). */
export function planHastRows(rows: HastNode[][]): TablePlan | null {
  return planTable(
    rows.map((row, r) =>
      row.map(cell => ({
        metrics: collectCellMetrics(cell, r === 0),
        colSpan: spanOf(cell.properties?.colSpan ?? cell.properties?.colspan),
        rowSpan: spanOf(cell.properties?.rowSpan ?? cell.properties?.rowspan),
      }))
    )
  );
}

/**
 * Simplifies cell HTML into the shape `collectCellMetrics`'s raw tokenizer expects:
 * strips chrome, turns block boundaries / code lines into `<br>`, replaces unbreakable
 * fragments with `<folio-hard>` placeholders.
 */
function simplifyCellHtml(html: string): string {
  const hard = (w: number) =>
    `<folio-hard w="${w.toFixed(2)}">${"口".repeat(Math.max(1, Math.round(w)))}`;
  return html
    .replace(/<(svg|button|script|style)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<table\b[\s\S]*<\/table>/gi, hard(NESTED_TABLE_HARD_EM))
    .replace(/<math\b[\s\S]*?<\/math>/gi, mathHtml => {
      const tex = /<annotation[^>]*>([\s\S]*?)<\/annotation>/i.exec(mathHtml)?.[1] ?? "";
      const approx = mathDisplayApprox(tex.replace(/&[a-z#0-9]+;/gi, "x"));
      return hard(Math.max(1, strWidthUnits(approx)));
    })
    .replace(/<span\b[^>]*class="[^"]*\bfolio-code-line\b[^"]*"[^>]*>/gi, "<br>")
    .replace(/<\/(?:p|div|li|pre|h[1-6]|blockquote)>/gi, "<br>")
    .replace(/&[a-z#0-9]+;/gi, "x")
    .replace(/(?:\s*<br>\s*)+/gi, "<br>")
    .replace(/^((?:\s|<(?!br|folio-hard|img)[^>]*>)*)<br>/i, "$1")
    .replace(/<br>((?:\s|<\/[^>]*>)*)$/i, "$1");
}

/**
 * Inner table HTML (a sequence of `<tr>`, optionally wrapped in `<thead>` / `<tbody>`) -> plan.
 * Rows inside nested tables do not participate in the outer table's metrics.
 */
export function planTableHtml(innerHtml: string): TablePlan | null {
  const rows: PlanCell[][] = [];
  const tagRe = /<(\/?)(table|tr|td|th)\b([^>]*)>/gi;
  let depth = 0;
  let cellStart = -1;
  let cellAttrs = "";
  let cellTag = "";
  let m: RegExpExecArray | null;

  while ((m = tagRe.exec(innerHtml)) !== null) {
    const closing = m[1] === "/";
    const tag = m[2].toLowerCase();
    if (tag === "table") {
      depth += closing ? -1 : 1;
      continue;
    }
    if (depth !== 0) continue;
    if (tag === "tr") {
      if (!closing) rows.push([]);
      continue;
    }
    if (!closing) {
      cellStart = tagRe.lastIndex;
      cellAttrs = m[3];
      cellTag = tag;
    } else if (cellStart >= 0 && rows.length > 0) {
      const body = simplifyCellHtml(innerHtml.slice(cellStart, m.index));
      const cellNode: HastNode = {
        type: "element",
        tagName: cellTag,
        properties: {},
        children: [{ type: "raw", value: body }],
      };
      rows[rows.length - 1].push({
        metrics: collectCellMetrics(cellNode, rows.length === 1),
        colSpan: spanOf(/\bcolspan\s*=\s*["']?(\d+)/i.exec(cellAttrs)?.[1]),
        rowSpan: spanOf(/\browspan\s*=\s*["']?(\d+)/i.exec(cellAttrs)?.[1]),
      });
      cellStart = -1;
    }
  }

  return planTable(rows.filter(row => row.length > 0));
}

/** CSS numeric literal: strips trailing zeros and leading zero (`0.25` -> `.25`). */
function fmtNum(x: number, digits: number): string {
  let s = x.toFixed(digits);
  if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  s = s.replace(/^0\./, ".");
  return s === "" || s === "-0" ? "0" : s;
}

/**
 * Inline styles for each `<col>`.
 * `withBase`: include desktop percentages (plain tables; RichTable wide layout is governed
 * by the author's `cols` / `layout` instead).
 */
export function planColStyles(plan: TablePlan, withBase: boolean): string[] {
  const { narrow, base } = plan;
  return Array.from({ length: plan.cols }, (_, j) => {
    const parts: string[] = [];
    if (withBase && base.mode === "fixed") parts.push(`width:${base.pcts[j]}%`);
    if (narrow) {
      parts.push(`--n:${fmtNum(narrow.nat[j], 2)}`);
      if (narrow.floor[j] !== narrow.nat[j]) parts.push(`--f:${fmtNum(narrow.floor[j], 2)}`);
      let prev = 0;
      narrow.slopes.forEach((s, t) => {
        if (s[j] !== prev) parts.push(`--${NARROW_TIERS[t].key}:${fmtNum(s[j], 3)}`);
        prev = s[j];
      });
    }
    return parts.join(";");
  });
}

/**
 * Inner wrap inline style: `--tn` natural text sum / `--tc` column count / `--tm` minimum
 * readable text sum (all unitless em numbers).
 */
export function planWrapStyle(plan: TablePlan): string | undefined {
  const { narrow } = plan;
  if (!narrow) return undefined;
  const natSum = narrow.nat.reduce((s, v) => s + v, 0);
  const floorSum = narrow.floor.reduce((s, v) => s + v, 0);
  return `--tn:${fmtNum(natSum, 2)};--tc:${plan.cols};--tm:${fmtNum(floorSum, 2)}`;
}

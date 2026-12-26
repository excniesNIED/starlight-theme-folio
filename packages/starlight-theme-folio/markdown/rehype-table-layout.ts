/**
 * Rehype plugin: wraps prose Markdown tables in `.folio-table-box > .folio-table-wrap`
 * with build-time unified column plans and `<wbr>` punctuation hints, supports
 * `.folio-prose-slot` container re-entry, and upgrades native HTML/MDX `<table data-*>`
 * elements into `.folio-table-box > .folio-rich-table-wrap > table.folio-rich-table`.
 *
 * Must run AFTER `rehypeFigureMath` and BEFORE `rehypeKatex` so inline TeX spans can be
 * estimated cleanly without injecting `<wbr>` inside rendered math DOM.
 */

import {
  getCodeLangLabel,
  highlightCodeHastLines,
  highlightCodeLinesHtml,
  normalizeCodeLang,
} from "../lib/code-highlight.js";
import {
  decodeSlotToCode,
  escapeHtmlAttr,
  mergeRichCols,
  normalizeAlign,
  normalizeVAlign,
  resolveCellBorderStyle,
  resolveColLayout,
  resolveColorAttrs,
  resolveRichNarrowPlan,
  resolveTextColorStyle,
  richColgroupHtml,
  type BorderStyleMode,
  type TableLayoutMode,
} from "../lib/kit/rich-table.js";
import {
  collectCellMetrics,
  collectTableRows,
  extractPlainText,
  getClassList,
  planColStyles,
  planHastRows,
  planTableHtml,
  planWrapStyle,
  type HastNode,
  type TablePlan,
} from "../lib/table-layout.js";

function hasClass(node: HastNode, cls: string): boolean {
  return getClassList(node).includes(cls);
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

/** Desktop layout classes kept for compatibility (`folio-table--fit` / `--fixed` / `--dense`). */
function plainTableClasses(plan: TablePlan): string[] {
  return [
    plan.base.mode === "fit" ? "folio-table--fit" : "folio-table--fixed",
    ...(plan.dense ? ["folio-table--dense"] : []),
  ];
}

/**
 * Decorates a plain table in place with layout classes, `<colgroup>` and narrow-tier data.
 * Returns the inner `.folio-table-wrap` inline style (wrap-level custom properties).
 */
function decorateTable(table: HastNode): string | undefined {
  const { rows, hasColgroup } = collectTableRows(table);
  const props = (table.properties ??= {});
  const classes = getClassList(table);
  if (rows.length > 0) markLongHeaderCells(rows[0]);

  // An author `<colgroup>` locks column widths; plan before injecting `<wbr>` so measurement sees source text.
  const plan = hasColgroup ? null : planHastRows(rows);
  for (const row of rows) for (const cell of row) injectCellBreakOpportunities(cell);

  if (!plan) {
    props.className = [...classes, "folio-table--free"];
    return undefined;
  }

  props.className = [...classes, ...plainTableClasses(plan)];
  if (plan.narrow) props["data-folio-t"] = plan.narrow.tiers;
  if (plan.base.mode === "fixed" || plan.narrow) {
    table.children = [
      {
        type: "element",
        tagName: "colgroup",
        properties: {},
        children: planColStyles(plan, true).map(style => ({
          type: "element",
          tagName: "col",
          properties: style ? { style } : {},
          children: [],
        })),
      },
      ...(table.children ?? []),
    ];
  }
  return planWrapStyle(plan);
}

/** Raw HTML string `<table>` in `.md` (e.g. merged cells): mirrors the HAST branch output. */
function decoratePlainTableHtml(attrs: string, inner: string): string {
  const plan = /<colgroup\b/i.test(inner) ? null : planTableHtml(inner);
  const wrapStyle = plan ? planWrapStyle(plan) : undefined;
  const wrapStyleAttr = wrapStyle ? ` style="${escapeHtmlAttr(wrapStyle)}"` : "";
  if (!plan) {
    return `<div class="folio-table-box"><div class="folio-table-wrap"><table class="folio-table--free"${attrs}>${inner}</table></div></div>`;
  }
  const colgroup =
    plan.base.mode === "fixed" || plan.narrow
      ? `<colgroup>${planColStyles(plan, true)
          .map(style => `<col${style ? ` style="${style}"` : ""}>`)
          .join("")}</colgroup>`
      : "";
  return `<div class="folio-table-box"><div class="folio-table-wrap"${wrapStyleAttr}><table class="${plainTableClasses(plan).join(" ")}"${
    plan.narrow ? ` data-folio-t="${plan.narrow.tiers}"` : ""
  }${attrs}>${colgroup}${inner}</table></div></div>`;
}

/* ============================================================
 * Native HTML / MDX `<table data-*>` RichTable auto-upgrade
 * ============================================================ */

const RICH_TABLE_ATTR_RE =
  /\bdata-(?:border|border-top|border-right|border-bottom|border-left|border-color|border-style|cols|striped|density|layout|nowrap|align|valign|color|text-color|pad|code|highlight|sticky|rounded|caption)\b/i;

const COPY_CELL_HTML_BTN =
  '<button class="folio-code-toolbtn folio-cell-code-copy" type="button" data-folio-cell-copy="" aria-label="Copy cell code" title="Copy cell code">' +
  '<span class="folio-code-icon-copy" aria-hidden="true"><svg class="folio-code-toolbtn-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></span>' +
  '<span class="folio-code-icon-check" aria-hidden="true"><svg class="folio-code-toolbtn-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>' +
  "</button>";

function buildCopyCellButtonHast(): HastNode {
  return {
    type: "element",
    tagName: "button",
    properties: {
      className: ["folio-code-toolbtn", "folio-cell-code-copy"],
      type: "button",
      "data-folio-cell-copy": "",
      "aria-label": "Copy cell code",
      title: "Copy cell code",
    },
    children: [
      {
        type: "element",
        tagName: "span",
        properties: { className: ["folio-code-icon-copy"], "aria-hidden": "true" },
        children: [
          {
            type: "element",
            tagName: "svg",
            properties: {
              className: ["folio-code-toolbtn-icon"],
              viewBox: "0 0 24 24",
              width: "16",
              height: "16",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
            },
            children: [
              {
                type: "element",
                tagName: "rect",
                properties: { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" },
                children: [],
              },
              {
                type: "element",
                tagName: "path",
                properties: { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" },
                children: [],
              },
            ],
          },
        ],
      },
      {
        type: "element",
        tagName: "span",
        properties: { className: ["folio-code-icon-check"], "aria-hidden": "true" },
        children: [
          {
            type: "element",
            tagName: "svg",
            properties: {
              className: ["folio-code-toolbtn-icon"],
              viewBox: "0 0 24 24",
              width: "16",
              height: "16",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
            },
            children: [
              {
                type: "element",
                tagName: "path",
                properties: { d: "M20 6 9 17l-5-5" },
                children: [],
              },
            ],
          },
        ],
      },
    ],
  };
}

function readPropStr(props: Record<string, unknown>, key: string): string | undefined {
  const camel = key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  const val = props[key] ?? props[camel];
  if (val === undefined || val === null || val === false) return undefined;
  return val === true ? "true" : String(val).trim();
}

function readPropBool(props: Record<string, unknown>, key: string): boolean | undefined {
  const v = readPropStr(props, key);
  if (v === undefined) return undefined;
  if (v === "" || v === "true" || v === "1") return true;
  if (v === "false" || v === "0") return false;
  return undefined;
}

function hasEnhancedTableAttrs(node: HastNode): boolean {
  const props = node.properties ?? {};
  for (const k of Object.keys(props)) {
    if (
      k.toLowerCase().startsWith("data") &&
      /^(?:data-?)?(?:border|cols|striped|density|layout|nowrap|color|textColor|code|pad|valign|sticky|rounded|caption|highlight)/i.test(
        k
      )
    ) {
      return true;
    }
  }
  for (const ch of node.children ?? []) {
    if (hasEnhancedTableAttrs(ch)) return true;
  }
  return false;
}

function appendStyle(props: Record<string, unknown>, extraParts: string[]): void {
  if (!extraParts.length) return;
  const prev = typeof props.style === "string" ? props.style.trim() : "";
  props.style = [prev, ...extraParts].filter(Boolean).join(";");
}

async function enhanceRichTableElement(table: HastNode): Promise<HastNode> {
  const tProps = (table.properties ??= {});
  const tCls = getClassList(table);
  if (!tCls.includes("folio-rich-table")) tProps.className = [...tCls, "folio-rich-table"];

  const border = readPropStr(tProps, "data-border") ?? "all";
  const layout = readPropStr(tProps, "data-layout") as TableLayoutMode | undefined;
  const colLayout = resolveColLayout(readPropStr(tProps, "data-cols"), layout);
  const colList = colLayout.cols;
  const density = readPropStr(tProps, "data-density") ?? "normal";
  const striped = readPropBool(tProps, "data-striped") === true;
  const nowrap = readPropBool(tProps, "data-nowrap") === true;
  const align = normalizeAlign(readPropStr(tProps, "data-align"));
  const valign = normalizeVAlign(readPropStr(tProps, "data-valign"));
  const sticky = readPropBool(tProps, "data-sticky") === true;
  const rounded = readPropBool(tProps, "data-rounded") ?? border !== "none";
  const caption = readPropStr(tProps, "data-caption");
  const hasExplicitLayout = layout !== undefined || colList.length > 0 || nowrap;
  const preexistingColgroup = (table.children ?? []).find(
    c => c.type === "element" && c.tagName === "colgroup"
  );
  const preexistingColCount = (preexistingColgroup?.children ?? []).filter(
    c => c.tagName === "col"
  ).length;

  if (caption) {
    table.children = [
      {
        type: "element",
        tagName: "caption",
        properties: { className: ["folio-rich-table-caption"] },
        children: [{ type: "text", value: caption }],
      },
      ...(table.children ?? []),
    ];
  }

  if (colList.length > 0 && !(table.children ?? []).some(c => c.tagName === "colgroup")) {
    table.children = [
      {
        type: "element",
        tagName: "colgroup",
        properties: {},
        children: colList.map(c => ({
          type: "element",
          tagName: "col",
          properties: {
            ...(c.isAuto ? { "data-folio-col-auto": "1" } : {}),
            ...(c.width ? { style: `width:${c.width}` } : {}),
          },
          children: [],
        })),
      },
      ...(table.children ?? []),
    ];
  }

  async function processNodes(nodes: HastNode[]): Promise<void> {
    for (const node of nodes) {
      if (
        node.type === "element" &&
        (node.tagName === "tr" || node.tagName === "th" || node.tagName === "td")
      ) {
        const p = (node.properties ??= {});
        const { semantic: bgSem, styleParts: bgParts } = resolveColorAttrs(
          readPropStr(p, "data-color"),
          "cell"
        );
        const fgParts = resolveTextColorStyle(readPropStr(p, "data-text-color"));
        const borderParts = resolveCellBorderStyle({
          border: readPropStr(p, "data-border"),
          borderTop: readPropBool(p, "data-border-top"),
          borderRight: readPropBool(p, "data-border-right"),
          borderBottom: readPropBool(p, "data-border-bottom"),
          borderLeft: readPropBool(p, "data-border-left"),
          borderColor: readPropStr(p, "data-border-color"),
          borderStyle: readPropStr(p, "data-border-style") as BorderStyleMode | undefined,
        });
        const cellAlign = normalizeAlign(readPropStr(p, "data-align"));
        const cellVAlign = normalizeVAlign(readPropStr(p, "data-valign"));
        const cellNowrap = readPropBool(p, "data-nowrap") === true;
        const cellHl = readPropBool(p, "data-highlight") === true;
        const cellPad = readPropStr(p, "data-pad");
        const cellWidth = readPropStr(p, "data-width");
        const cellMinW = readPropStr(p, "data-min-width");
        const cellMaxW = readPropStr(p, "data-max-width");
        const sizeParts: string[] = [];
        if (cellWidth) sizeParts.push(`width:${cellWidth}`);
        if (cellMinW) sizeParts.push(`min-width:${cellMinW}`);
        if (cellMaxW) sizeParts.push(`max-width:${cellMaxW}`);

        if (bgSem) p["data-folio-cell-color"] = bgSem;
        if (cellHl) p["data-folio-cell-hl"] = "1";
        if (cellAlign) p["data-folio-align"] = cellAlign;
        if (cellVAlign) p["data-folio-valign"] = cellVAlign;
        if (cellNowrap) p["data-folio-nowrap"] = "1";
        if (cellPad) p["data-folio-pad"] = cellPad;
        appendStyle(p, [...bgParts, ...fgParts, ...borderParts, ...sizeParts]);

        const codeAttr = readPropStr(p, "data-code");
        if ((node.tagName === "th" || node.tagName === "td") && codeAttr !== undefined) {
          const codeLang = normalizeCodeLang(codeAttr === "true" ? "plaintext" : codeAttr);
          const codeLabel = getCodeLangLabel(codeLang);
          const codeTitle = readPropStr(p, "data-code-title");
          const plain = extractPlainText(node).trim();
          const lineNodes = (await highlightCodeHastLines(
            plain,
            codeLang
          )) as unknown as HastNode[];
          p["data-folio-cell-kind"] = "code";
          if (!cellPad) p["data-folio-pad"] = "none";

          const barChildren: HastNode[] = [];
          if (codeTitle) {
            barChildren.push({
              type: "element",
              tagName: "span",
              properties: { className: ["folio-cell-code-title"] },
              children: [{ type: "text", value: codeTitle }],
            });
            if (codeLang !== "plaintext") {
              barChildren.push({
                type: "element",
                tagName: "span",
                properties: { className: ["folio-cell-code-lang"] },
                children: [{ type: "text", value: codeLabel }],
              });
            }
          }
          barChildren.push(buildCopyCellButtonHast());

          node.children = [
            {
              type: "element",
              tagName: "div",
              properties: {
                className: ["folio-cell-code", "not-content"],
                "data-folio-cell-code": "",
              },
              children: [
                {
                  type: "element",
                  tagName: "div",
                  properties: {
                    className: ["folio-cell-code-bar", ...(codeTitle ? [] : ["is-floating"])],
                  },
                  children: barChildren,
                },
                {
                  type: "element",
                  tagName: "pre",
                  properties: {
                    className: ["folio-cell-code-pre"],
                    "data-folio-copy-text": plain,
                  },
                  children: [
                    {
                      type: "element",
                      tagName: "code",
                      properties: { className: [`language-${codeLang}`] },
                      children: lineNodes,
                    },
                  ],
                },
              ],
            },
          ];
          continue;
        }

        // Wrap non-code cell contents in `.folio-prose-slot` if not already wrapped
        if (
          (node.tagName === "th" || node.tagName === "td") &&
          Array.isArray(node.children) &&
          node.children.length > 0 &&
          !(
            node.children.length === 1 &&
            node.children[0].type === "element" &&
            hasClass(node.children[0], "folio-prose-slot")
          )
        ) {
          node.children = [
            {
              type: "element",
              tagName: "div",
              properties: { className: ["folio-prose-slot"] },
              children: node.children,
            },
          ];
          continue;
        }
      }
      if (Array.isArray(node.children) && node.children.length > 0) {
        await processNodes(node.children);
      }
    }
  }

  if (Array.isArray(table.children)) await processNodes(table.children);

  // Narrow tiers govern below container thresholds; wide containers keep author cols / layout.
  const narrow = resolveRichNarrowPlan(
    planHastRows(collectTableRows(table).rows),
    layout,
    nowrap,
    colList.length || preexistingColCount
  );
  if (narrow) {
    tProps["data-folio-t"] = narrow.tiers;
    const currentColgroup = (table.children ?? []).find(c => c.tagName === "colgroup");
    const currentCols = (currentColgroup?.children ?? []).filter(c => c.tagName === "col");
    if (currentColgroup && currentCols.length === narrow.colStyles.length) {
      currentCols.forEach((col, j) => {
        appendStyle((col.properties ??= {}), [narrow.colStyles[j] ?? ""]);
      });
    } else {
      const colgroup: HastNode = {
        type: "element",
        tagName: "colgroup",
        properties: {},
        children: narrow.colStyles.map(style => ({
          type: "element",
          tagName: "col",
          properties: style ? { style } : {},
          children: [],
        })),
      };
      const children = table.children ?? [];
      if (currentColgroup) {
        table.children = children.map(c => (c === currentColgroup ? colgroup : c));
      } else {
        const captionCount = children.filter(c => c.tagName === "caption").length;
        table.children = [
          ...children.slice(0, captionCount),
          colgroup,
          ...children.slice(captionCount),
        ];
      }
    }
  }

  const wrapProps: Record<string, unknown> = {
    className: ["folio-rich-table-wrap", "not-content", ...(rounded ? ["is-rounded"] : [])],
    "data-folio-rich-table": "",
    "data-folio-border": border,
    "data-folio-density": density,
  };
  if (narrow?.wrapStyle) wrapProps.style = narrow.wrapStyle;
  if (layout) wrapProps["data-folio-layout"] = layout;
  if (colLayout.colMode) wrapProps["data-folio-col-mode"] = colLayout.colMode;
  if (hasExplicitLayout) wrapProps["data-folio-layout-locked"] = "1";
  if (striped) wrapProps["data-folio-striped"] = "1";
  if (nowrap) wrapProps["data-folio-nowrap"] = "1";
  if (align) wrapProps["data-folio-align"] = align;
  if (valign) wrapProps["data-folio-valign"] = valign;
  if (sticky) wrapProps["data-folio-sticky"] = "1";

  return {
    type: "element",
    tagName: "div",
    properties: { className: ["folio-table-box"] },
    children: [
      {
        type: "element",
        tagName: "div",
        properties: wrapProps,
        children: [table],
      },
    ],
  };
}

function parseRawHtmlAttrs(attrStr: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([A-Za-z][A-Za-z0-9_-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrStr)) !== null) {
    out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "true";
  }
  return out;
}

async function replaceAsync(
  str: string,
  re: RegExp,
  fn: (...args: string[]) => Promise<string>
): Promise<string> {
  const matches: Array<{ start: number; end: number; replacement: Promise<string> }> = [];
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(str)) !== null) {
    matches.push({
      start: m.index,
      end: m.index + m[0].length,
      replacement: fn(...m),
    });
  }
  if (matches.length === 0) return str;
  const resolved = await Promise.all(matches.map(item => item.replacement));
  let out = "";
  let cursor = 0;
  for (let i = 0; i < matches.length; i += 1) {
    out += str.slice(cursor, matches[i].start) + resolved[i];
    cursor = matches[i].end;
  }
  out += str.slice(cursor);
  return out;
}

async function enhanceRawTableHtml(raw: string): Promise<string> {
  return replaceAsync(
    raw,
    /<table([^>]*)>([\s\S]*?)<\/table>/g,
    async (_full: string, tableAttrStr: string, innerHtml: string) => {
      const tProps = parseRawHtmlAttrs(tableAttrStr);
      const border = tProps["data-border"] ?? "all";
      const layout = tProps["data-layout"] as TableLayoutMode | undefined;
      const colLayout = resolveColLayout(tProps["data-cols"], layout);
      const colList = colLayout.cols;
      const density = tProps["data-density"] ?? "normal";
      const striped = tProps["data-striped"] === "true" || tProps["data-striped"] === "1";
      const nowrap = tProps["data-nowrap"] === "true" || tProps["data-nowrap"] === "1";
      const align = normalizeAlign(tProps["data-align"]);
      const valign = normalizeVAlign(tProps["data-valign"]);
      const sticky = tProps["data-sticky"] === "true" || tProps["data-sticky"] === "1";
      const rounded =
        tProps["data-rounded"] !== undefined
          ? tProps["data-rounded"] !== "false" && tProps["data-rounded"] !== "0"
          : border !== "none";
      const hasExplicitLayout = layout !== undefined || colList.length > 0 || nowrap;

      let enhancedInner = innerHtml.replace(
        /<(tr|th|td)\b([^>]*)>/gi,
        (_tagFull, tagName: string, cellAttrStr: string) => {
          if (!RICH_TABLE_ATTR_RE.test(cellAttrStr)) return _tagFull;
          const p = parseRawHtmlAttrs(cellAttrStr);
          const { semantic: bgSem, styleParts: bgParts } = resolveColorAttrs(
            p["data-color"],
            "cell"
          );
          const fgParts = resolveTextColorStyle(p["data-text-color"]);
          const bBool = (k: string) =>
            p[k] === undefined ? undefined : p[k] !== "false" && p[k] !== "0";
          const borderParts = resolveCellBorderStyle({
            border: p["data-border"],
            borderTop: bBool("data-border-top"),
            borderRight: bBool("data-border-right"),
            borderBottom: bBool("data-border-bottom"),
            borderLeft: bBool("data-border-left"),
            borderColor: p["data-border-color"],
            borderStyle: p["data-border-style"] as BorderStyleMode | undefined,
          });
          const extraAttrs: string[] = [];
          if (bgSem) extraAttrs.push(`data-folio-cell-color="${escapeHtmlAttr(bgSem)}"`);
          if (p["data-highlight"] === "true" || p["data-highlight"] === "1") {
            extraAttrs.push('data-folio-cell-hl="1"');
          }
          const ca = normalizeAlign(p["data-align"]);
          const cv = normalizeVAlign(p["data-valign"]);
          if (ca) extraAttrs.push(`data-folio-align="${ca}"`);
          if (cv) extraAttrs.push(`data-folio-valign="${cv}"`);
          if (p["data-nowrap"] === "true" || p["data-nowrap"] === "1") {
            extraAttrs.push('data-folio-nowrap="1"');
          }
          if (p["data-pad"]) extraAttrs.push(`data-folio-pad="${escapeHtmlAttr(p["data-pad"])}"`);

          const sizeParts: string[] = [];
          if (p["data-width"]) sizeParts.push(`width:${p["data-width"]}`);
          if (p["data-min-width"]) sizeParts.push(`min-width:${p["data-min-width"]}`);
          if (p["data-max-width"]) sizeParts.push(`max-width:${p["data-max-width"]}`);
          const extraStyle = [...bgParts, ...fgParts, ...borderParts, ...sizeParts].join(";");
          let nextAttrs = cellAttrStr;
          if (extraStyle) {
            if (/\bstyle="([^"]*)"/i.test(nextAttrs)) {
              nextAttrs = nextAttrs.replace(
                /\bstyle="([^"]*)"/i,
                (_m, cur: string) => `style="${cur ? `${cur};` : ""}${escapeHtmlAttr(extraStyle)}"`
              );
            } else {
              nextAttrs += ` style="${escapeHtmlAttr(extraStyle)}"`;
            }
          }
          if (extraAttrs.length) nextAttrs += ` ${extraAttrs.join(" ")}`;
          return `<${tagName}${nextAttrs}>`;
        }
      );

      enhancedInner = await replaceAsync(
        enhancedInner,
        /<(th|td)\b([^>]*\bdata-code(?:="([^"]*)")?[^>]*)>([\s\S]*?)<\/\1>/gi,
        async (
          _m,
          tagName: string,
          cellAttrs: string,
          rawCodeLang: string | undefined,
          cellBody: string
        ) => {
          const p = parseRawHtmlAttrs(cellAttrs);
          const langAttr = rawCodeLang ?? p["data-code"] ?? "plaintext";
          const codeLang = normalizeCodeLang(langAttr === "true" ? "plaintext" : langAttr);
          const codeLabel = getCodeLangLabel(codeLang);
          const codeTitle = p["data-code-title"];
          const plain = decodeSlotToCode(cellBody);
          const linesHtml = await highlightCodeLinesHtml(plain, codeLang);
          const barHtml = `<div class="folio-cell-code-bar${codeTitle ? "" : " is-floating"}">${
            codeTitle
              ? `<span class="folio-cell-code-title">${escapeHtmlAttr(codeTitle)}</span>`
              : ""
          }${
            codeTitle && codeLang !== "plaintext"
              ? `<span class="folio-cell-code-lang">${escapeHtmlAttr(codeLabel)}</span>`
              : ""
          }${COPY_CELL_HTML_BTN}</div>`;
          const extraPad = /data-folio-pad=/i.test(cellAttrs) ? "" : ' data-folio-pad="none"';
          return `<${tagName}${cellAttrs} data-folio-cell-kind="code"${extraPad}><div class="folio-cell-code not-content" data-folio-cell-code="">${barHtml}<pre class="folio-cell-code-pre" data-folio-copy-text="${escapeHtmlAttr(
            plain
          )}"><code class="language-${escapeHtmlAttr(codeLang)}">${linesHtml}</code></pre></div></${tagName}>`;
        }
      );

      const hasOwnColgroup = /<colgroup\b/i.test(enhancedInner);
      const narrow = hasOwnColgroup
        ? null
        : resolveRichNarrowPlan(planTableHtml(enhancedInner), layout, nowrap, colList.length);
      const colgroupHtml = hasOwnColgroup ? "" : richColgroupHtml(mergeRichCols(colList, narrow));
      const captionHtml = tProps["data-caption"]
        ? `<caption class="folio-rich-table-caption">${escapeHtmlAttr(tProps["data-caption"])}</caption>`
        : "";

      const wrapAttrs: string[] = [
        `class="folio-rich-table-wrap not-content${rounded ? " is-rounded" : ""}"`,
        'data-folio-rich-table=""',
        `data-folio-border="${escapeHtmlAttr(border)}"`,
        `data-folio-density="${escapeHtmlAttr(density)}"`,
      ];
      if (narrow?.wrapStyle) wrapAttrs.push(`style="${escapeHtmlAttr(narrow.wrapStyle)}"`);
      if (layout) wrapAttrs.push(`data-folio-layout="${escapeHtmlAttr(layout)}"`);
      if (colLayout.colMode) wrapAttrs.push(`data-folio-col-mode="${colLayout.colMode}"`);
      if (hasExplicitLayout) wrapAttrs.push('data-folio-layout-locked="1"');
      if (striped) wrapAttrs.push('data-folio-striped="1"');
      if (nowrap) wrapAttrs.push('data-folio-nowrap="1"');
      if (align) wrapAttrs.push(`data-folio-align="${escapeHtmlAttr(align)}"`);
      if (valign) wrapAttrs.push(`data-folio-valign="${escapeHtmlAttr(valign)}"`);
      if (sticky) wrapAttrs.push('data-folio-sticky="1"');

      return `<div class="folio-table-box"><div ${wrapAttrs.join(" ")}><table class="folio-rich-table"${
        narrow ? ` data-folio-t="${narrow.tiers}"` : ""
      }${tableAttrStr}>${captionHtml}${colgroupHtml}${enhancedInner}</table></div></div>`;
    }
  );
}

const MDX_HTML_TABLE_TAGS = new Set([
  "table",
  "caption",
  "colgroup",
  "col",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "br",
  "code",
  "span",
  "strong",
  "em",
  "b",
  "i",
  "p",
]);

function mdxJsxToHtmlElement(node: HastNode): HastNode {
  if (
    (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") &&
    typeof node.name === "string" &&
    MDX_HTML_TABLE_TAGS.has(node.name)
  ) {
    const props: Record<string, unknown> = {};
    for (const attr of node.attributes ?? []) {
      if (attr.type !== "mdxJsxAttribute" || !attr.name) continue;
      const val = attr.value === null ? true : attr.value;
      if (typeof val === "string" || typeof val === "boolean" || typeof val === "number") {
        if (attr.name === "class") props.className = val.toString().split(/\s+/).filter(Boolean);
        else props[attr.name] = val;
      }
    }
    return {
      type: "element",
      tagName: node.name,
      properties: props,
      children: (node.children ?? []).map(mdxJsxToHtmlElement),
    };
  }
  return node;
}

export function rehypeTableLayout() {
  return async function transform(tree: HastNode) {
    async function visit(node: HastNode, inIsolated: boolean): Promise<void> {
      if (node.type === "raw" && typeof node.value === "string") {
        if (
          !inIsolated &&
          node.value.includes("<table") &&
          !node.value.includes("folio-table-box") &&
          !node.value.includes("folio-table-wrap") &&
          !node.value.includes("folio-rich-table-wrap")
        ) {
          if (RICH_TABLE_ATTR_RE.test(node.value)) {
            node.value = await enhanceRawTableHtml(node.value);
          } else {
            node.value = node.value.replace(
              /<table(?![^>]*\bclass\s*=)([^>]*)>([\s\S]*?)<\/table>/gi,
              (_full, attrs: string, inner: string) => decoratePlainTableHtml(attrs, inner)
            );
          }
        }
        return;
      }

      if (!Array.isArray(node.children) || node.children.length === 0) return;

      // `.folio-prose-slot` re-opens prose layout inside `.not-content` containers
      const nextIsolated = hasClass(node, "folio-prose-slot")
        ? false
        : inIsolated ||
          hasClass(node, "not-content") ||
          hasClass(node, "folio-table-box") ||
          hasClass(node, "folio-table-wrap") ||
          hasClass(node, "folio-rich-table-wrap") ||
          (node.type === "element" && (node.tagName === "math" || node.tagName === "svg"));

      const nextChildren: HastNode[] = [];
      for (const rawChild of node.children) {
        const isMdxHtmlTable =
          !nextIsolated &&
          (rawChild.type === "mdxJsxFlowElement" || rawChild.type === "mdxJsxTextElement") &&
          rawChild.name === "table" &&
          !hasClass(rawChild, "folio-rich-table") &&
          getClassList(rawChild).length === 0;
        const child = isMdxHtmlTable ? mdxJsxToHtmlElement(rawChild) : rawChild;

        if (
          !nextIsolated &&
          child.type === "element" &&
          child.tagName === "table" &&
          !hasClass(child, "folio-rich-table") &&
          getClassList(child).length === 0
        ) {
          if (hasEnhancedTableAttrs(child)) {
            nextChildren.push(await enhanceRichTableElement(child));
          } else {
            const wrapStyle = decorateTable(child);
            nextChildren.push({
              type: "element",
              tagName: "div",
              properties: { className: ["folio-table-box"] },
              children: [
                {
                  type: "element",
                  tagName: "div",
                  properties: {
                    className: ["folio-table-wrap"],
                    ...(wrapStyle ? { style: wrapStyle } : {}),
                  },
                  children: [child],
                },
              ],
            });
          }
          continue;
        }
        await visit(child, nextIsolated);
        nextChildren.push(child);
      }
      node.children = nextChildren;
    }

    await visit(tree, false);
  };
}

export default rehypeTableLayout;

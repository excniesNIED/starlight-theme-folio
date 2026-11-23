/**
 * Remark plugin: groups consecutive fenced code blocks wrapped between
 * `<!-- folio-code-tabs -->` and `<!-- /folio-code-tabs -->` comments into
 * a unified Folio multi-file tabbed code block (`.folio-code.folio-code-tabbed`).
 *
 * Raw Markdown readers (e.g. GitHub) ignore the HTML comments and display
 * standard labeled fenced blocks, while Starlight renders an interactive
 * tabbed code block with sliding indicator and active-tab copy button.
 */

import { h, s, type Child, type Properties } from "hastscript";

type MdastNode = {
  type?: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
    hChildren?: unknown[];
  };
};

const OPEN_RE = /^\s*<!--\s*folio-code-tabs(?:\s+(compact))?\s*-->\s*$/i;
const CLOSE_RE = /^\s*<!--\s*\/folio-code-tabs\s*-->\s*$/i;
const SHELL_LANGS = new Set(["sh", "bash", "zsh", "shell", "console"]);

function extractTabLabel(
  meta: string | null | undefined,
  lang: string | null | undefined,
  idx: number
): string {
  if (meta) {
    const titleMatch = meta.match(/(?:^|\s)(?:title|tab)=["']([^"']+)["']/);
    if (titleMatch?.[1]) return titleMatch[1].trim();
    const bareMatch = meta.match(/(?:^|\s)(?:title|tab)=([^\s]+)/);
    if (bareMatch?.[1]) return bareMatch[1].trim();
  }
  if (lang) return lang;
  return `Tab ${idx + 1}`;
}

function normalizeCode(raw: string): string {
  const unified = raw.replace(/\r\n?/g, "\n");
  const lines = unified.split("\n");
  while (lines.length > 1 && lines[0].trim() === "") lines.shift();
  while (lines.length > 1 && lines[lines.length - 1].trim() === "") lines.pop();
  return lines.join("\n");
}

function buildLineNodes(code: string): Child[] {
  const lines = code.split("\n");
  const out: Child[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    out.push(
      h(
        "span",
        {
          className:
            line.length === 0 ? ["folio-code-line", "folio-code-line--empty"] : ["folio-code-line"],
        },
        line.length === 0 ? "\u200b" : line
      )
    );
    if (i < lines.length - 1) out.push("\n");
  }
  return out;
}

function copySvg() {
  return s(
    "svg",
    {
      className: ["folio-code-toolbtn-icon"],
      viewBox: "0 0 24 24",
      width: 16,
      height: 16,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [
      s("rect", { width: 14, height: 14, x: 8, y: 8, rx: 2, ry: 2 }),
      s("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }),
    ]
  );
}

function checkSvg() {
  return s(
    "svg",
    {
      className: ["folio-code-toolbtn-icon"],
      viewBox: "0 0 24 24",
      width: 16,
      height: 16,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [s("path", { d: "M20 6 9 17l-5-5" })]
  );
}

function buildTabbedNode(codeNodes: MdastNode[], compact: boolean): MdastNode {
  const tabs = codeNodes.map((node, i) => {
    const rawLang = (node.lang ?? "").trim().toLowerCase();
    const isRoot = rawLang.endsWith("-root");
    const baseLang = isRoot ? rawLang.slice(0, -5) : rawLang;
    const isShell = SHELL_LANGS.has(baseLang);
    const code = normalizeCode(node.value ?? "");
    const label = extractTabLabel(node.meta, node.lang, i);
    return { label, baseLang, isShell, isRoot, code };
  });

  const tabButtons = tabs.map((tab, i) =>
    h(
      "button",
      {
        className: ["folio-code-tab"],
        role: "tab",
        type: "button",
        "data-folio-code-tab": "",
        "data-value": String(i),
        "data-active": i === 0 ? "true" : "false",
        "aria-selected": i === 0 ? "true" : "false",
      },
      tab.label
    )
  );

  const header = h("figcaption", { className: ["folio-code-header"] }, [
    h(
      "div",
      {
        className: ["folio-code-tabs"],
        role: "tablist",
        "data-sliding-tabs": "",
        "data-glider-active": '[data-active="true"]',
      },
      tabButtons
    ),
    h(
      "button",
      {
        className: ["folio-code-toolbtn"],
        type: "button",
        "data-folio-copy": "",
        title: "Copy code",
        "aria-label": "Copy code",
      },
      [
        h("span", { className: ["folio-code-icon-copy"], "aria-hidden": "true" }, [copySvg()]),
        h("span", { className: ["folio-code-icon-check"], "aria-hidden": "true" }, [checkSvg()]),
      ]
    ),
  ]);

  const panels = tabs.map((tab, i) => {
    const preProps: Properties = {
      className: ["folio-code-pre", "folio-code-panel"],
      "data-folio-code-panel": "",
      "data-value": String(i),
      "data-active": i === 0 ? "true" : "false",
      "data-folio-copy-text": tab.code,
    };
    if (tab.isShell) {
      preProps["data-folio-shell"] = tab.isRoot ? "root" : "user";
    }
    const codeClasses = tab.baseLang
      ? ["folio-code-code", `language-${tab.baseLang}`]
      : ["folio-code-code"];
    return h("pre", preProps, [h("code", { className: codeClasses }, ...buildLineNodes(tab.code))]);
  });

  const figClasses = ["folio-code", "not-content", "folio-code-tabbed"];
  if (compact) figClasses.push("folio-code--compact");

  return {
    type: "folioCodeTabs",
    data: {
      hName: "figure",
      hProperties: {
        className: figClasses,
        "data-folio-code": "",
      },
      hChildren: [header, ...panels],
    },
  };
}

function transformChildren(parent: MdastNode): void {
  if (!Array.isArray(parent.children)) return;

  const out: MdastNode[] = [];
  const children = parent.children;

  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    const openMatch =
      child.type === "html" && typeof child.value === "string" ? child.value.match(OPEN_RE) : null;

    if (openMatch) {
      const compact = Boolean(openMatch[1]);
      let closeIdx = -1;
      const codeNodes: MdastNode[] = [];
      let allCode = true;

      for (let j = i + 1; j < children.length; j++) {
        const candidate = children[j];
        if (
          candidate.type === "html" &&
          typeof candidate.value === "string" &&
          CLOSE_RE.test(candidate.value)
        ) {
          closeIdx = j;
          break;
        }
        if (candidate.type === "code") {
          codeNodes.push(candidate);
        } else {
          allCode = false;
        }
      }

      if (closeIdx !== -1 && allCode && codeNodes.length >= 2) {
        out.push(buildTabbedNode(codeNodes, compact));
        i = closeIdx;
        continue;
      }
    }

    transformChildren(child);
    out.push(child);
  }

  parent.children = out;
}

export function remarkCodeTabs() {
  return function transform(tree: MdastNode) {
    transformChildren(tree);
  };
}

export default remarkCodeTabs;

/**
 * Remark plugin: abbreviation definitions (`*[SSR]: Server-Side Rendering`)
 * transformed into `<abbr title="...">` across prose text nodes.
 */

type MdastNode = {
  type?: string;
  value?: string;
  children?: MdastNode[];
};

const ABBR_DEF_RE = /^\*\[([^\]\n]+)\]:\s*(.+?)\s*$/;
const SKIP_TYPES = new Set([
  "code",
  "inlineCode",
  "math",
  "inlineMath",
  "html",
  "link",
  "linkReference",
  "heading",
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function paragraphPlainText(node: MdastNode): string | null {
  if (node.type !== "paragraph" || !Array.isArray(node.children)) return null;
  if (node.children.every(c => c.type === "text" && typeof c.value === "string")) {
    return node.children.map(c => c.value ?? "").join("");
  }
  return null;
}

export function remarkAbbreviations() {
  return function transform(tree: MdastNode) {
    if (!Array.isArray(tree.children)) return;

    const defs = new Map<string, string>();
    const keptTop: MdastNode[] = [];

    for (const child of tree.children) {
      const plain = paragraphPlainText(child);
      if (plain !== null) {
        const lines = plain.split(/\r?\n/);
        const nonDefLines: string[] = [];
        for (const line of lines) {
          const m = line.match(ABBR_DEF_RE);
          if (m) {
            defs.set(m[1].trim(), m[2].trim());
          } else {
            nonDefLines.push(line);
          }
        }
        if (nonDefLines.length === 0) continue;
        if (nonDefLines.length !== lines.length) {
          keptTop.push({
            type: "paragraph",
            children: [{ type: "text", value: nonDefLines.join("\n") }],
          });
          continue;
        }
      }
      keptTop.push(child);
    }

    tree.children = keptTop;
    if (defs.size === 0) return;

    const terms = [...defs.keys()].sort((a, b) => b.length - a.length);
    const pattern = new RegExp(
      `(?<![A-Za-z0-9_])(${terms.map(escapeRegExp).join("|")})(?![A-Za-z0-9_])`,
      "g"
    );

    function visit(node: MdastNode): void {
      if (!node || (node.type && SKIP_TYPES.has(node.type))) return;
      if (!Array.isArray(node.children)) return;

      const out: MdastNode[] = [];
      for (const child of node.children) {
        if (child.type === "text" && typeof child.value === "string") {
          pattern.lastIndex = 0;
          let last = 0;
          let matched = false;
          let m: RegExpExecArray | null;
          while ((m = pattern.exec(child.value)) !== null) {
            matched = true;
            if (m.index > last) {
              out.push({ type: "text", value: child.value.slice(last, m.index) });
            }
            const term = m[1];
            const title = defs.get(term) ?? "";
            out.push({
              type: "html",
              value: `<abbr title="${escapeHtml(title)}">${escapeHtml(term)}</abbr>`,
            });
            last = m.index + m[0].length;
          }
          if (matched) {
            if (last < child.value.length) {
              out.push({ type: "text", value: child.value.slice(last) });
            }
            continue;
          }
        }
        visit(child);
        out.push(child);
      }
      node.children = out;
    }

    visit(tree);
  };
}

export default remarkAbbreviations;

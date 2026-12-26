/**
 * Remark plugin: compiles fenced ```` ```prompt ```` blocks into the exact same DOM
 * structure as `<CopyPrompt>` (`.folio-copy-prompt.folio-code.not-content`).
 *
 * Emits pure mdast nodes carrying `data.hName` / `data.hProperties` / `data.hChildren`
 * (via `hastscript`), never raw `{ type: "html" }` strings, so both `.md` and `.mdx`
 * render them without `rehype-raw`. Prompt text is emitted as a plain text node.
 */

import { h } from "hastscript";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { splitPromptParagraphs } from "./prompt-text.js";
// Build-time markdown plugins run inside Astro's config bundler where small `?url` SVG
// imports get inlined as data: URIs (breaking `<use href="...#i">`). Inline raw SVG markup
// directly (with `id="i"` stripped so DOM ids never collide) instead of sprite URLs.
import promptSvgRaw from "../../assets/icons/prompt.svg?raw";
import copySvgRaw from "../../assets/icons/copy.svg?raw";
import checkSvgRaw from "../../assets/icons/check.svg?raw";

export interface RemarkPromptOptions {
  /** Header label for fences (default `"Prompt"`). May also be set via `label="..."` fence meta. */
  label?: string;
  /** Accessible label / tooltip for the copy button (default `"Copy prompt"`). */
  copyLabel?: string;
}

interface MdastNode {
  type: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
    hChildren?: unknown[];
  };
}

const PROMPT_LANG = "prompt";

function extractMetaLabel(meta: string | null | undefined): string | undefined {
  if (!meta) return undefined;
  const quoted = /(?:^|\s)(?:label|title)=["']([^"']+)["']/.exec(meta);
  if (quoted?.[1]?.trim()) return quoted[1].trim();
  const bare = /(?:^|\s)(?:label|title)=([^\s]+)/.exec(meta);
  return bare?.[1]?.trim() || undefined;
}

function inlineIcon(rawSvg: string) {
  const withoutId = rawSvg.replace(/\s+id="i"/, "").trim();
  const tree = fromHtml(withoutId, { fragment: true });
  for (const child of tree.children) {
    if (child.type !== "element") continue;
    child.properties = {
      ...child.properties,
      width: 16,
      height: 16,
      fill: "none",
      stroke: "currentColor",
      "aria-hidden": "true",
    };
    return child;
  }
  return h("svg", { viewBox: "0 0 24 24", width: 16, height: 16, "aria-hidden": "true" });
}

export function buildCopyPromptHast(text: string, options: RemarkPromptOptions = {}) {
  const label = options.label ?? "Prompt";
  const copyLabel = options.copyLabel ?? "Copy prompt";
  return h("figure", { className: ["folio-copy-prompt", "folio-code", "not-content"] }, [
    h("figcaption", { className: ["folio-copy-prompt-header", "folio-code-header"] }, [
      h("span", { className: ["folio-copy-prompt-label"] }, [
        inlineIcon(promptSvgRaw),
        h("span", {}, [label]),
      ]),
      h(
        "button",
        {
          type: "button",
          className: ["folio-copy-prompt-btn", "folio-code-toolbtn", "cpd-code-toolbtn"],
          "data-folio-copy-prompt": "",
          "aria-label": copyLabel,
          title: copyLabel,
        },
        [
          h("span", { className: ["folio-code-icon-copy"], "aria-hidden": "true" }, [
            inlineIcon(copySvgRaw),
          ]),
          h("span", { className: ["folio-code-icon-check"], "aria-hidden": "true" }, [
            inlineIcon(checkSvgRaw),
          ]),
        ]
      ),
    ]),
    h(
      "div",
      { className: ["folio-copy-prompt-text"] },
      splitPromptParagraphs(text).map(para =>
        h("p", { className: ["folio-copy-prompt-p"] }, [para])
      )
    ),
  ]);
}

export function buildCopyPromptNode(text: string, options: RemarkPromptOptions = {}): MdastNode {
  const figure = buildCopyPromptHast(text, options);
  return {
    type: "folioCopyPrompt",
    data: {
      hName: "figure",
      hProperties: figure.properties as unknown as Record<string, unknown>,
      hChildren: figure.children,
    },
    children: [],
  };
}

/** Renders the standalone HTML string for a CopyPrompt block (pure helper). */
export function renderCopyPrompt(text: string, options: RemarkPromptOptions = {}): string {
  return toHtml(buildCopyPromptHast(text, options));
}

function transformPromptNodes(node: MdastNode, defaultLabel: string, copyLabel: string): void {
  if (!node || typeof node !== "object" || !Array.isArray(node.children)) return;
  for (let i = 0; i < node.children.length; i += 1) {
    const child = node.children[i];
    if (child.type === "code" && child.lang?.trim().toLowerCase() === PROMPT_LANG) {
      const label = extractMetaLabel(child.meta) ?? defaultLabel;
      node.children[i] = buildCopyPromptNode(child.value ?? "", { label, copyLabel });
    } else {
      transformPromptNodes(child, defaultLabel, copyLabel);
    }
  }
}

export function remarkPrompt(options: RemarkPromptOptions = {}) {
  const defaultLabel = options.label ?? "Prompt";
  const copyLabel = options.copyLabel ?? "Copy prompt";
  return function transform(tree: MdastNode): void {
    transformPromptNodes(tree, defaultLabel, copyLabel);
  };
}

export default remarkPrompt;

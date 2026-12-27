import { definitions } from "./file-tree-icons.js";
import { Icons } from "./icons-internal.js";
import { AstroError } from "astro/errors";
import { fromHtml as htmlToHast } from "hast-util-from-html";
import { CONTINUE, SKIP, visit } from "unist-util-visit";
import { toString } from "hast-util-to-string";
import { h, s } from "hastscript";
import { select } from "hast-util-select";
import { toHtml } from "hast-util-to-html";
import { iconHref } from "../../assets/icons/index.js";
import {
  resolveCloudProvider,
  resolveFileTreeDownloadLink,
} from "../../lib/kit/cloud-providers.js";

//#region Starlight classic list processor (enhanced with external links & cloud download)
const folderIcon = makeSVGIcon(Icons["seti:folder"]);
const defaultFileIcon = makeSVGIcon(Icons["seti:default"]);

const DEFAULT_LABELS = {
  openLink: "Open link",
  copyCode: "Copy extraction code",
  extractCodePrefix: "Code: ",
  downloadFrom: "Download from {provider}",
  download: "Download",
  downloads: "Cloud downloads",
};

function resolveLabels(options) {
  const incoming = options.labels ?? {};
  return {
    openLink: incoming.openLink || DEFAULT_LABELS.openLink,
    copyCode: incoming.copyCode || DEFAULT_LABELS.copyCode,
    extractCodePrefix: incoming.extractCodePrefix || DEFAULT_LABELS.extractCodePrefix,
    downloadFrom: incoming.downloadFrom || DEFAULT_LABELS.downloadFrom,
    download: incoming.download || DEFAULT_LABELS.download,
    downloads: incoming.downloads || DEFAULT_LABELS.downloads,
  };
}

function makeUseIcon(href, className = "folio-ft-svg-icon") {
  return s(
    "svg",
    {
      class: className,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.9",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [s("use", { href })]
  );
}

function isExternalHref(href) {
  return /^https?:\/\//i.test((href || "").trim());
}

function makeActionButton({ href, target, isDownload, providerName, labels }) {
  if (!href) return null;
  const resolvedTarget = target || (isExternalHref(href) ? "_blank" : "");
  const sharedProps = {
    type: "button",
    "data-folio-ft-open-href": href,
    ...(resolvedTarget ? { "data-folio-ft-open-target": resolvedTarget } : {}),
  };
  if (isDownload) {
    const downloadLabel = labels.downloadFrom.replace(
      "{provider}",
      providerName || labels.downloads
    );
    return h(
      "button",
      {
        ...sharedProps,
        class: "folio-ft-download-badge",
        "aria-label": downloadLabel,
        title: downloadLabel,
      },
      labels.download
    );
  }
  return h(
    "button",
    {
      ...sharedProps,
      class: "folio-ft-link-btn",
      "aria-label": labels.openLink,
      title: href,
    },
    [makeUseIcon(iconHref("external-link"), "folio-ft-link-icon")]
  );
}

function makeExtractionCodeButton(code, labels) {
  if (!code) return null;
  return h(
    "button",
    {
      type: "button",
      class: "folio-ft-copy-code",
      "data-folio-ft-copy-code": code,
      "aria-label": `${labels.copyCode} ${code}`,
      title: `${labels.copyCode} ${code}`,
    },
    [h("span", { class: "folio-ft-copy-badge" }, `${labels.extractCodePrefix}${code}`)]
  );
}

const CODE_PATTERN = /(?:\[)?提取码\s*[:：]\s*([A-Za-z0-9_-]{2,32})(?:\])?/;

/**
 * Extract optional extraction code like "提取码：abcd" or "[提取码: abcd]" from comment nodes.
 * Also checks HTML comment nodes (`<!-- 提取码: abcd -->`).
 */
function extractCodeFromCommentNodes(commentNodes) {
  let extractionCode = "";
  const cleaned = [];
  for (const node of commentNodes) {
    const value =
      typeof node === "string"
        ? node
        : node?.type === "text" || node?.type === "comment"
          ? node.value
          : "";
    if (value) {
      const match = value.match(CODE_PATTERN);
      if (match && !extractionCode) {
        extractionCode = match[1];
        const rest = value.replace(CODE_PATTERN, "").trim();
        if (rest) {
          if (typeof node === "string") cleaned.push(rest);
          else if (node.type === "text") cleaned.push({ ...node, value: rest });
        }
        continue;
      }
      if (node?.type === "comment") continue;
    }
    cleaned.push(node);
  }
  return { extractionCode, commentNodes: cleaned };
}

/**
 * Process the HTML for a classic list-based `<FileTree>` component.
 * Supports Starlight's Markdown list syntax plus inline `<a href>` and extraction codes.
 * @param {string} html Inner HTML passed to `<FileTree>`.
 * @param {string} directoryLabel Localized label for a directory (screen-reader text).
 * @param {{ variant?: 'default' | 'download'; provider?: any; labels?: Record<string, string> }} [options]
 * @returns {string}
 */
function processFileTree(html, directoryLabel, options = {}) {
  const labels = resolveLabels(options);
  const provider = options.provider ?? null;
  const isDownloadVariant = options.variant === "download" || Boolean(provider);
  const tree = htmlToHast(html, { fragment: true });
  validateFileTree(tree);
  visit(tree, "element", node => {
    node.children = node.children.filter(
      child => child.type !== "text" || !/^\n+$/.test(child.value)
    );
    if (node.tagName !== "li") return CONTINUE;
    // MDX wraps classic row content in a paragraph; hoist its children so the
    // filename, action anchor, and extraction code stay direct li children.
    if (node.children[0]?.type === "element" && node.children[0].tagName === "p") {
      node.children = [...node.children[0].children, ...node.children.slice(1)];
    }
    const [rawFirstChild, ...restChildren] = node.children;
    let firstChild = rawFirstChild;
    let linkHref = "";
    let linkTarget = "";
    const comment = [];

    if (firstChild?.type === "text") {
      const [filename, ...fragments] = firstChild.value.split(" ");
      firstChild.value = filename || "";
      if (fragments.join(" ").trim().length > 0) comment.push(fragments.join(" "));
    } else if (firstChild?.type === "element" && firstChild.tagName === "a") {
      linkHref = typeof firstChild.properties?.href === "string" ? firstChild.properties.href : "";
      linkTarget =
        typeof firstChild.properties?.target === "string" ? firstChild.properties.target : "";
      firstChild = makeText(toString(firstChild));
    }

    const subTreeIndex = restChildren.findIndex(
      child => child.type === "element" && child.tagName === "ul"
    );
    const commentNodes =
      subTreeIndex > -1 ? restChildren.slice(0, subTreeIndex) : [...restChildren];
    const tailChildren = restChildren.slice(subTreeIndex > -1 ? subTreeIndex : restChildren.length);

    // Inline `<a href>` inside the comment area also becomes the row's action button.
    if (!linkHref) {
      const anchorIdx = commentNodes.findIndex(
        child =>
          child?.type === "element" &&
          child.tagName === "a" &&
          typeof child.properties?.href === "string"
      );
      if (anchorIdx !== -1) {
        const anchor = commentNodes[anchorIdx];
        linkHref = String(anchor.properties.href);
        linkTarget = typeof anchor.properties?.target === "string" ? anchor.properties.target : "";
        commentNodes.splice(anchorIdx, 1);
      }
    }

    comment.push(...commentNodes);
    const { extractionCode, commentNodes: cleanedComment } = extractCodeFromCommentNodes(comment);
    cleanedComment.push(...tailChildren);

    const firstChildTextContent = firstChild ? toString(firstChild).trim() : "";
    const isDirectory =
      /\/\s*$/.test(firstChildTextContent) ||
      cleanedComment.some(child => child.type === "element" && child.tagName === "ul");
    const hasSubtree = cleanedComment.some(
      child => child.type === "element" && child.tagName === "ul"
    );
    const otherChildren = hasSubtree
      ? cleanedComment.filter(c => c.type === "element" && c.tagName === "ul")
      : [];
    const inlineComment = hasSubtree
      ? cleanedComment.filter(c => !(c.type === "element" && c.tagName === "ul"))
      : cleanedComment;

    const isPlaceholder = /^\s*(\.{3}|…)\s*$/.test(firstChildTextContent);
    const isHighlighted = firstChild?.type === "element" && firstChild.tagName === "strong";
    const icon = h("span", isDirectory ? folderIcon : getFileIcon(firstChildTextContent));
    if (isDirectory) icon.children.unshift(h("span", { class: "sr-only" }, directoryLabel));
    node.properties.class = isDirectory ? "directory" : "file";
    if (isPlaceholder) node.properties.class += " empty";

    const treeEntryChildren = [
      h("span", { class: isHighlighted ? "highlight" : "" }, [
        isPlaceholder ? null : icon,
        firstChild,
      ]),
    ];
    if (inlineComment.length > 0) {
      treeEntryChildren.push(makeText(" "), h("span", { class: "comment" }, ...inlineComment));
    }

    const actions = [];
    const codeBtn = makeExtractionCodeButton(extractionCode, labels);
    if (codeBtn) actions.push(codeBtn);
    const actionBtn = makeActionButton({
      href: linkHref,
      target: linkTarget,
      isDownload: isDownloadVariant && Boolean(linkHref),
      providerName: provider?.name || "",
      labels,
    });
    if (actionBtn) actions.push(actionBtn);
    if (actions.length > 0) {
      treeEntryChildren.push(h("span", { class: "folio-ft-inline-actions" }, actions));
    }

    const treeEntry = h("span", { class: "tree-entry" }, ...treeEntryChildren);
    if (isDirectory) {
      const hasContents = otherChildren.length > 0;
      node.children = [
        h("details", { open: hasContents }, [
          h("summary", treeEntry),
          ...(hasContents ? otherChildren : [h("ul", h("li", "…"))]),
        ]),
      ];
      return CONTINUE;
    }
    node.children = [treeEntry, ...otherChildren];
    return SKIP;
  });
  return toHtml(tree);
}

/**
 * Process declarative `<FileTreeFolder>` / `<FileTreeFile>` slot HTML at build time:
 * resolves inherited `variant` / `provider` / `links`, injects action/meta nodes,
 * sets `--folio-ft-depth`, and removes build-time `data-folio-ft-meta` payloads.
 */
function processStructuredFileTree(html, options = {}) {
  const labels = resolveLabels(options);
  const rootVariant =
    options.variant === "download" || Boolean(options.provider) ? "download" : "default";
  const rootProvider = options.provider ?? null;
  const rootLinks = options.links ?? null;
  const tree = htmlToHast(html, { fragment: true });

  function walkNodes(children, depth, inheritedProvider, inheritedLinks) {
    if (!Array.isArray(children)) return;
    for (const node of children) {
      if (!node || node.type !== "element") continue;
      const nodeType = node.properties?.dataFolioFtNode;
      if (nodeType === "folder" || nodeType === "file") {
        const rawMeta = node.properties?.dataFolioFtMeta;
        let meta = {};
        if (typeof rawMeta === "string" && rawMeta) {
          try {
            meta = JSON.parse(rawMeta);
          } catch {
            meta = {};
          }
        }
        delete node.properties.dataFolioFtMeta;
        delete node.properties.dataFolioFtNode;

        const prevStyle = typeof node.properties.style === "string" ? node.properties.style : "";
        node.properties.style = `${prevStyle ? `${prevStyle.replace(/;?\s*$/, ";")}` : ""}--folio-ft-depth:${depth}`;

        const itemProvider = resolveCloudProvider(meta.provider) ?? inheritedProvider;
        const itemLinks = meta.links ?? inheritedLinks;
        const linkOverride = resolveFileTreeDownloadLink(itemProvider, itemLinks);
        const resolvedHref = (linkOverride?.href ?? meta.href) || "";
        const resolvedCode = linkOverride?.extractionCode ?? meta.extractionCode ?? "";
        const resolvedSize = linkOverride?.size ?? meta.size ?? "";
        const resolvedBadge = meta.badge ?? "";
        const resolvedDesc = linkOverride?.description ?? meta.description ?? "";
        const resolvedTarget = linkOverride?.target || meta.target || "";
        const isDownload = rootVariant === "download" && Boolean(resolvedHref);
        const providerLabel = itemProvider?.name || "";

        const bodyEl = findDescendantByDataAttr(node, "dataFolioFtBody");
        if (bodyEl) {
          delete bodyEl.properties.dataFolioFtBody;
          const headlineEl = findDescendantByDataAttr(bodyEl, "dataFolioFtHeadline");
          if (headlineEl) {
            delete headlineEl.properties.dataFolioFtHeadline;
            const labelEl = findDescendantByDataAttr(headlineEl, "dataFolioFtLabel");
            if (labelEl) {
              delete labelEl.properties.dataFolioFtLabel;
              if (resolvedBadge) {
                labelEl.children.push(h("span", { class: "folio-ft-badge" }, resolvedBadge));
              }
              if (resolvedSize) {
                labelEl.children.push(h("span", { class: "folio-ft-size" }, resolvedSize));
              }
            }
            const actionBtn = makeActionButton({
              href: resolvedHref,
              target: resolvedTarget,
              isDownload,
              providerName: providerLabel,
              labels,
            });
            if (actionBtn) {
              headlineEl.children.push(h("span", { class: "folio-ft-actions" }, [actionBtn]));
            }
          }

          if (resolvedDesc || resolvedCode) {
            const metaChildren = [];
            if (resolvedDesc) {
              metaChildren.push(
                h("span", { class: "folio-ft-desc", title: resolvedDesc }, resolvedDesc)
              );
            }
            const codeBtn = makeExtractionCodeButton(resolvedCode, labels);
            if (codeBtn) metaChildren.push(codeBtn);
            bodyEl.children.push(h("span", { class: "folio-ft-meta" }, metaChildren));
          }
        }

        if (nodeType === "folder") {
          const groupEl = findDescendantByDataAttr(node, "dataFolioFtGroup");
          if (groupEl) {
            delete groupEl.properties.dataFolioFtGroup;
            walkNodes(groupEl.children, depth + 1, itemProvider, itemLinks);
          }
        }
      } else {
        walkNodes(node.children, depth, inheritedProvider, inheritedLinks);
      }
    }
  }

  walkNodes(tree.children, 0, rootProvider, rootLinks);
  return toHtml(tree);
}

function findDescendantByDataAttr(root, attrName) {
  if (!root || !Array.isArray(root.children)) return null;
  for (const child of root.children) {
    if (!child || child.type !== "element") continue;
    if (attrName in (child.properties ?? {})) return child;
    if (child.properties?.dataFolioFtNode) continue;
    const found = findDescendantByDataAttr(child, attrName);
    if (found) return found;
  }
  return null;
}

/** Return inline HTML string for a Seti file icon matching `fileName`. */
function getFileIconHtml(fileName) {
  return toHtml(getFileIcon(fileName));
}

/** Make a text node with the pass string as its contents. */
function makeText(value = "") {
  return { type: "text", value };
}

/** Make a node containing an SVG icon from the passed HTML string. */
function makeSVGIcon(svgString) {
  return s(
    "svg",
    {
      width: 16,
      height: 16,
      class: "tree-icon",
      "aria-hidden": "true",
      viewBox: "0 0 24 24",
    },
    htmlToHast(svgString, { fragment: true, space: "svg" }).children
  );
}

/** Return the icon for a file based on its file name. */
function getFileIcon(fileName) {
  const name = getFileIconName(fileName);
  if (!name) return defaultFileIcon;
  if (name in Icons) return makeSVGIcon(Icons[name]);
  return defaultFileIcon;
}

/** Return the icon name for a file based on its file name. */
function getFileIconName(fileName) {
  let icon = definitions.files[fileName];
  if (icon) return icon;
  icon = getFileIconTypeFromExtension(fileName);
  if (icon) return icon;
  for (const [partial, partialIcon] of Object.entries(definitions.partials)) {
    if (fileName.includes(partial)) return partialIcon;
  }
  return icon;
}

function getFileIconTypeFromExtension(fileName) {
  const firstDotIndex = fileName.indexOf(".");
  if (firstDotIndex === -1) return;
  let extension = fileName.slice(firstDotIndex);
  while (extension !== "") {
    const icon = definitions.extensions[extension];
    if (icon) return icon;
    const nextDotIndex = extension.indexOf(".", 1);
    if (nextDotIndex === -1) return;
    extension = extension.slice(nextDotIndex);
  }
}

/** Validate that the user provided HTML for a file tree is valid. */
function validateFileTree(tree) {
  const rootElements = tree.children.filter(isElementNode);
  const [rootElement] = rootElements;
  if (rootElements.length === 0)
    throwFileTreeValidationError(
      "The `<FileTree>` component expects its content to be a single unordered list but found no child elements."
    );
  if (rootElements.length !== 1)
    throwFileTreeValidationError(
      `The \`<FileTree>\` component expects its content to be a single unordered list but found multiple child elements: ${rootElements.map(element => `\`<${element.tagName}>\``).join(" - ")}.`
    );
  if (!rootElement || rootElement.tagName !== "ul")
    throwFileTreeValidationError(
      `The \`<FileTree>\` component expects its content to be an unordered list but found the following element: \`<${rootElement?.tagName}>\`.`
    );
  if (!select("li", rootElement))
    throwFileTreeValidationError(
      "The `<FileTree>` component expects its content to be an unordered list with at least one list item."
    );
}

function isElementNode(node) {
  return node.type === "element";
}

function throwFileTreeValidationError(message) {
  throw new AstroError(
    message,
    "To learn more about the `<FileTree>` component, see https://starlight.astro.build/components/file-tree/"
  );
}
//#endregion

export { processFileTree, processStructuredFileTree, getFileIconHtml };

import fs from "node:fs";
import path from "node:path";
import {
  cleanMarkdownBody,
  collectIndexedDocs,
  demoteHeadings,
  flattenCategories,
  resolveRestrictedPolicy,
  type FlatCategorySummary,
  type IndexedDoc,
} from "./content-index.js";
import type { BuildLogger } from "./optimize-svg.js";
import type { ResolvedFolioOptions } from "../options.js";

export interface GenerateLlmsResult {
  docsCount: number;
  slicesCount: number;
  llmsTxtPath: string;
  llmsFullPath: string;
}

export interface LlmsSlicePlanEntry {
  /** Relative `.txt` file path under `llms/`, or `""` for a plain (non-emitted) group header. */
  file: string;
  name: string;
  count: number;
  bytes: number;
  depth: number;
  fullPath: string;
  /** Rendered slice content (empty string for group headers). */
  content: string;
}

const MAX_SLICE_DEPTH = 32;

/**
 * Plans per-category `.txt` slices. When `maxSliceBytes > 0`, slices exceeding the byte budget
 * with child categories are split recursively into non-overlapping subtree shards; the split
 * parent itself is represented as a plain group header (`file === ""`). Direct posts on a split
 * parent go into their own `<fullPath>.txt` shard (disjoint from every child subtree).
 */
export function planLlmsSlices(
  topLevels: FlatCategorySummary[],
  allCategories: FlatCategorySummary[],
  docs: IndexedDoc[],
  maxSliceBytes: number,
  renderSlice: (nodeName: string, sliceDocs: IndexedDoc[]) => string,
  warn?: (message: string) => void
): LlmsSlicePlanEntry[] {
  const plan: LlmsSlicePlanEntry[] = [];

  const pushShard = (
    node: FlatCategorySummary,
    sliceDocs: IndexedDoc[],
    depth: number,
    file: string
  ): void => {
    const content = renderSlice(node.name, sliceDocs);
    const bytes = Buffer.byteLength(content, "utf8");
    plan.push({
      file,
      name: node.name,
      count: sliceDocs.length,
      bytes,
      depth,
      fullPath: node.fullPath,
      content,
    });
  };

  const emitNode = (node: FlatCategorySummary, depth: number) => {
    const sliceDocs = docs.filter(
      d => d.cata === node.fullPath || d.cata.startsWith(`${node.fullPath}/`)
    );
    if (!sliceDocs.length) return;

    const rendered = renderSlice(node.name, sliceDocs);
    const bytes = Buffer.byteLength(rendered, "utf8");
    const children = allCategories.filter(c => c.parent === node.fullPath);

    if (
      maxSliceBytes <= 0 ||
      bytes <= maxSliceBytes ||
      !children.length ||
      depth >= MAX_SLICE_DEPTH
    ) {
      const file = depth === 1 ? `${node.path}.txt` : `${node.fullPath}.txt`;
      plan.push({
        file,
        name: node.name,
        count: sliceDocs.length,
        bytes,
        depth,
        fullPath: node.fullPath,
        content: rendered,
      });
      if (maxSliceBytes > 0 && bytes > maxSliceBytes) {
        warn?.(
          `[folio/llms] Slice llms/${file} is ${bytes} bytes (${(bytes / 1024 / 1024).toFixed(2)} MB), exceeding maxSliceBytes=${maxSliceBytes} with no child categories to split further.`
        );
      }
      return;
    }

    plan.push({
      file: "",
      name: node.name,
      count: sliceDocs.length,
      bytes,
      depth,
      fullPath: node.fullPath,
      content: "",
    });
    const direct = sliceDocs.filter(d => d.cata === node.fullPath);
    if (direct.length) {
      pushShard(node, direct, depth, `${node.fullPath}.txt`);
    }
    for (const child of children) emitNode(child, depth + 1);
  };

  for (const top of topLevels) emitNode(top, 1);
  return plan;
}

/**
 * Removes stale `.txt` slice files previously written under `slicesDir` (which are not in
 * `keepFiles`), pruning empty subdirectories while never touching non-`.txt` files.
 */
function cleanStaleSliceFiles(slicesDir: string, keepFiles: Set<string>): void {
  if (!fs.existsSync(slicesDir)) return;

  const visit = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        visit(full);
        if (fs.readdirSync(full).length === 0) fs.rmdirSync(full);
      } else if (entry.isFile() && entry.name.endsWith(".txt")) {
        const rel = path.relative(slicesDir, full).split(path.sep).join("/");
        if (!keepFiles.has(rel)) fs.unlinkSync(full);
      }
    }
  };

  visit(slicesDir);
}

const isoDate = (d: Date): string => d.toISOString().slice(0, 10);

function pushPolicyBlock(lines: string[], summary: string[]): void {
  lines.push("## Content Usage Policy (AI / Agent Notice)", "");
  for (const item of summary) lines.push(`- ${item}`);
  lines.push("");
}

function renderGroup(
  groupName: string,
  docs: IndexedDoc[],
  siteOrigin: string,
  restrictedNotice: string,
  authorContact: string,
  rootDir: string,
  mindmapDataDir: string
): string[] {
  const lines: string[] = [];
  lines.push(`## ${groupName} (${docs.length})`, "");
  for (const doc of docs) {
    lines.push(`### ${doc.title}`, "");
    lines.push(`- URL: ${siteOrigin}${doc.url}`);
    if (doc.pubDatetime) lines.push(`- Published: ${isoDate(doc.pubDatetime)}`);
    if (doc.modDatetime) lines.push(`- Updated: ${isoDate(doc.modDatetime)}`);
    if (doc.tags.length) lines.push(`- Tags: ${doc.tags.join(", ")}`);
    lines.push("");
    if (doc.description) {
      lines.push(doc.description, "");
    }
    lines.push("---", "");
    if (doc.restricted) {
      lines.push("> **Restricted Content (copying / printing disabled)**", ">");
      for (const line of restrictedNotice.split("\n")) lines.push(`> ${line}`);
      if (authorContact) lines.push("", `> Contact: ${authorContact}`);
      lines.push("");
    } else {
      lines.push(
        demoteHeadings(
          cleanMarkdownBody(doc.body, {
            siteUrl: siteOrigin,
            lang: doc.lang,
            rootDir,
            mindmapDataDir,
          }).trim()
        ),
        ""
      );
    }
  }
  return lines;
}

/**
 * Generates `/llms.txt`, optional `/llms-full.txt`, and per-category `/llms/{category}.txt`
 * into the built `outDir` (typically `dist/`).
 *
 * `mcpServedUrl` optionally supplies a live MCP Streamable HTTP endpoint URL to advertise when
 * `geo.mcp` is served dynamically without an explicit `geo.mcp.endpoint` override.
 */
export function generateLlmsFiles(
  rootDir: string,
  outDir: string,
  siteUrl: string,
  options: ResolvedFolioOptions,
  logger?: BuildLogger,
  mcpServedUrl?: string
): GenerateLlmsResult | null {
  const llmsCfg = options.geo.llms;
  if (!llmsCfg) return null;

  const siteOrigin = siteUrl.replace(/\/+$/, "");
  const siteName = llmsCfg.siteName || options.site.title || "Starlight Folio";
  const tagline = llmsCfg.tagline || options.site.description || `${siteName} documentation.`;
  const categories = flattenCategories(options);
  const topLevels = categories.filter(c => c.depth === 1);
  const docs = collectIndexedDocs(rootDir, options, llmsCfg.contentPrefix, llmsCfg.extraSources);
  const generatedAt = isoDate(new Date());
  const { notice: restrictedNotice, summary: policySummary } = resolveRestrictedPolicy(options);
  const includeFull = llmsCfg.full !== false;
  const maxSliceBytes = llmsCfg.maxSliceBytes ?? 0;

  const author = options.geo.author;
  const authorContact = [author.email, author.github, author.url].filter(Boolean).join(" · ");

  const mindmapDataDir = "src/content/mindmaps";
  const renderSlice = (name: string, sliceDocs: IndexedDoc[]): string => {
    const sliceLines: string[] = [
      `# ${siteName} — ${name}`,
      "",
      `> Full export of published documents under "${name}" on ${siteOrigin}/ (generated ${generatedAt}). Collapsible answer blocks are expanded; restricted entries omit body text.`,
      "",
    ];
    pushPolicyBlock(sliceLines, policySummary);
    sliceLines.push(
      ...renderGroup(
        name,
        sliceDocs,
        siteOrigin,
        restrictedNotice,
        authorContact,
        rootDir,
        mindmapDataDir
      )
    );
    return sliceLines.join("\n");
  };

  const slicesDir = path.join(outDir, "llms");
  fs.mkdirSync(slicesDir, { recursive: true });
  const plan = planLlmsSlices(topLevels, categories, docs, maxSliceBytes, renderSlice, msg =>
    logger?.warn(msg)
  );

  const keepFiles = new Set<string>();
  for (const entry of plan) {
    if (!entry.file) continue;
    const target = path.join(slicesDir, entry.file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, entry.content, "utf8");
    keepFiles.add(entry.file);
  }
  cleanStaleSliceFiles(slicesDir, keepFiles);
  const emittedSliceCount = keepFiles.size;

  const indexLines: string[] = [`# ${siteName}`, "", `> ${tagline}`, ""];
  if (llmsCfg.summary) {
    indexLines.push(llmsCfg.summary, "");
  }
  if (llmsCfg.whenToUse?.length) {
    indexLines.push("## When to use", "");
    for (const item of llmsCfg.whenToUse) indexLines.push(`- ${item}`);
    indexLines.push("");
  }
  if (llmsCfg.notFor) {
    indexLines.push(`Not suitable for: ${llmsCfg.notFor}`, "");
  }
  if (options.geo.rawMarkdown) {
    indexLines.push(
      'Clean raw Markdown for each document is available at `/raw/{docId}.md` (advertised via `<link rel="alternate" type="text/markdown">`). Restricted documents return a policy notice instead of body text.',
      ""
    );
  }
  if (options.geo.mcp) {
    const mcpEndpoint = options.geo.mcp.endpoint?.trim() || mcpServedUrl?.trim() || "";
    if (mcpEndpoint) {
      const mcpDocUrl = `${siteOrigin}${options.geo.mcp.docHref}`;
      indexLines.push(
        `MCP-compatible agents can connect to \`${mcpEndpoint}\` (Streamable HTTP, read-only tools: \`search_posts\`, \`get_post\`, \`list_categories\`, \`get_llms_index\`). Connection guide: ${mcpDocUrl}`,
        ""
      );
    }
  }

  pushPolicyBlock(indexLines, policySummary);

  const navLinks = llmsCfg.navLinks ?? [
    { label: "Home", href: "/" },
    ...(options.categories
      ? [{ label: "Categories", href: options.categories.basePath || "/categories" }]
      : []),
    ...(options.search === "page" ? [{ label: "Search", href: "/search" }] : []),
  ];
  if (navLinks.length) {
    indexLines.push("## Navigation", "");
    for (const link of navLinks) {
      const href = /^https?:\/\//i.test(link.href) ? link.href : `${siteOrigin}${link.href}`;
      indexLines.push(`- [${link.label}](${href})`);
    }
    indexLines.push("");
  }

  if (topLevels.length && options.categories) {
    const basePath = options.categories.basePath || "/categories";
    indexLines.push("## Categories", "");
    for (const top of topLevels) {
      const children = categories.filter(c => c.parent === top.fullPath);
      if (children.length) {
        indexLines.push(`### ${top.name}`, "");
        for (const child of children) {
          indexLines.push(`- [${child.name}](${siteOrigin}${basePath}/${child.fullPath}/)`);
        }
        indexLines.push("");
      } else {
        indexLines.push(`- [${top.name}](${siteOrigin}${basePath}/${top.fullPath}/)`);
      }
    }
    if (indexLines[indexLines.length - 1] !== "") indexLines.push("");
  }

  const recent = docs.slice(0, llmsCfg.recentLimit);
  if (recent.length) {
    indexLines.push("## Recent Updates", "");
    for (const doc of recent) {
      const flag = doc.restricted ? " · restricted" : "";
      indexLines.push(`- [${doc.title}](${siteOrigin}${doc.url}) — ${isoDate(doc.date)}${flag}`);
    }
    indexLines.push("");
  }

  indexLines.push("## Full Exports", "");
  if (includeFull) {
    indexLines.push(`- [llms-full.txt](${siteOrigin}/llms-full.txt) — Complete document export`);
  } else if (plan.length) {
    indexLines.push(
      "Full content is exported in the per-category slices listed below (each document appears in exactly one `.txt` file):"
    );
  } else {
    indexLines.push(`- [llms.txt](${siteOrigin}/llms.txt) — Site index and document links`);
  }
  if (plan.length) indexLines.push("");
  for (const entry of plan) {
    const indent = "  ".repeat(Math.max(0, entry.depth - 1));
    if (!entry.file) {
      indexLines.push(`${indent}- ${entry.name} (${entry.count} docs)`);
      continue;
    }
    indexLines.push(
      `${indent}- [llms/${entry.file}](${siteOrigin}/llms/${entry.file}) — ${entry.name} (${entry.count} docs)`
    );
  }
  indexLines.push("");

  const llmsTxtPath = path.join(outDir, "llms.txt");
  const llmsFullPath = path.join(outDir, "llms-full.txt");
  const llmsTxt = indexLines.join("\n");

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(llmsTxtPath, llmsTxt, "utf8");

  if (includeFull) {
    const order = categories.map(c => c.fullPath);
    const byPath = new Map<string, FlatCategorySummary>(categories.map(c => [c.fullPath, c]));
    const groups: Array<{ name: string; docs: IndexedDoc[] }> = [];
    for (const fullPath of order) {
      const matched = docs.filter(d => d.cata === fullPath);
      if (matched.length) {
        groups.push({ name: byPath.get(fullPath)?.name ?? fullPath, docs: matched });
      }
    }
    const leftover = docs.filter(d => !order.includes(d.cata));
    if (leftover.length) groups.push({ name: "Other", docs: leftover });

    const fullLines: string[] = [
      `# ${siteName} — Full Export`,
      "",
      `> Full text export of published documents on ${siteOrigin}/ (generated ${generatedAt}). Collapsible answer blocks are expanded; restricted entries omit body text.`,
      "",
    ];
    pushPolicyBlock(fullLines, policySummary);
    for (const group of groups) {
      fullLines.push(
        ...renderGroup(
          group.name,
          group.docs,
          siteOrigin,
          restrictedNotice,
          authorContact,
          rootDir,
          mindmapDataDir
        )
      );
    }
    fs.writeFileSync(llmsFullPath, fullLines.join("\n"), "utf8");
  } else {
    fs.rmSync(llmsFullPath, { force: true });
  }

  logger?.info(
    includeFull
      ? `[folio/llms] ${docs.length} docs → llms.txt (${(Buffer.byteLength(llmsTxt, "utf8") / 1024).toFixed(1)} KB), llms-full.txt (${(fs.statSync(llmsFullPath).size / 1024).toFixed(1)} KB), ${emittedSliceCount} category slice files`
      : `[folio/llms] ${docs.length} docs → llms.txt (${(Buffer.byteLength(llmsTxt, "utf8") / 1024).toFixed(1)} KB), ${emittedSliceCount} category slice files`
  );

  return {
    docsCount: docs.length,
    slicesCount: emittedSliceCount,
    llmsTxtPath,
    llmsFullPath,
  };
}

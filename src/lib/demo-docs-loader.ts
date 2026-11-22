/**
 * Custom Astro Content Layer loader for the demo site.
 *
 * Combines Starlight's standard `docsLoader()` (reading `src/content/docs/**`)
 * with a direct 1:1 mount of the repository's `docs/**` directory so demo docs
 * stay single-sourced from `main` without duplicating Markdown files.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { docsLoader } from "@astrojs/starlight/loaders";
import type { Loader, LoaderContext } from "astro/loaders";

const SKIP_BASENAMES = new Set(["DEMO-ROADMAP.md", "DEMO-ROADMAP.en.md"]);

async function walkMarkdownFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await walkMarkdownFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith(".md") && !SKIP_BASENAMES.has(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function toRouteSlug(relNoExt: string): string {
  const normalized = relNoExt.replaceAll("\\", "/").toLowerCase();
  if (normalized === "index" || normalized === "readme") return "";
  if (normalized.endsWith("/index")) return normalized.slice(0, -"/index".length);
  if (normalized.endsWith("/readme")) return normalized.slice(0, -"/readme".length);
  return normalized;
}

function rewriteDocLinks(body: string, currentRelDir: string, isEnglish: boolean): string {
  const prefix = isEnglish ? "/docs" : "/zh/docs";
  return body.replace(/\]\(([^)#]+)(#[^)]+)?\)/g, (full, rawTarget: string, hash = "") => {
    if (/^(?:https?:|mailto:|\/|#)/.test(rawTarget)) return full;
    if (!rawTarget.endsWith(".md")) return full;
    const resolved = path.posix.normalize(path.posix.join(currentRelDir, rawTarget));
    if (resolved.startsWith("..")) {
      // Links pointing outside docs/ (e.g. ../AGENTS.md, ../CONTRIBUTING.md)
      return `](https://github.com/starlight-theme-folio/starlight-theme-folio/blob/main/${resolved.replace(/^(\.\.\/)+/, "")}${hash})`;
    }
    const stripped = resolved.replace(/\.en\.md$/, "").replace(/\.md$/, "");
    const slug = toRouteSlug(stripped);
    const href = slug ? `${prefix}/${slug}/` : `${prefix}/`;
    return `](${href}${hash})`;
  });
}

function extractDocParts(raw: string): {
  title: string;
  description?: string;
  body: string;
} {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  let title = "Documentation";
  let description: string | undefined;
  let idx = 0;

  while (idx < lines.length && lines[idx].trim() === "") idx++;

  if (idx < lines.length && /^#\s+/.test(lines[idx])) {
    title = lines[idx].replace(/^#\s+/, "").trim();
    idx++;
  }

  // Strip optional leading blockquote summary (use first line as description) and bilingual switcher line
  const bodyLines: string[] = [];
  let passedPreamble = false;
  for (; idx < lines.length; idx++) {
    const line = lines[idx];
    const trimmed = line.trim();
    if (!passedPreamble) {
      if (trimmed === "") continue;
      if (!description && /^>\s+/.test(trimmed)) {
        description = trimmed
          .replace(/^>\s+/, "")
          .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
          .replace(/`/g, "")
          .trim();
        continue;
      }
      if (
        /^English\s*\|\s*\[中文\]/.test(trimmed) ||
        /^\[English\]\([^)]+\)\s*\|\s*中文$/.test(trimmed)
      ) {
        continue;
      }
      passedPreamble = true;
    }
    bodyLines.push(line);
  }

  return { title, description, body: bodyLines.join("\n") };
}

export function folioDemoDocsLoader(): Loader {
  const baseLoader = docsLoader();

  return {
    name: "folio-demo-docs-loader",
    async load(context: LoaderContext) {
      await baseLoader.load(context);

      const rootPath = fileURLToPath(context.config.root);
      const docsDir = path.join(rootPath, "docs");
      let files: string[];
      try {
        files = await walkMarkdownFiles(docsDir);
      } catch {
        return;
      }

      for (const absPath of files) {
        const rel = path.relative(docsDir, absPath).replaceAll("\\", "/");
        const isEnglish = rel.endsWith(".en.md");
        const relNoExt = isEnglish ? rel.slice(0, -".en.md".length) : rel.slice(0, -".md".length);
        const slug = toRouteSlug(relNoExt);
        const id = isEnglish
          ? slug
            ? `docs/${slug}`
            : "docs"
          : slug
            ? `zh/docs/${slug}`
            : "zh/docs";

        const raw = await fs.readFile(absPath, "utf8");
        const { title, description, body } = extractDocParts(raw);
        const relDir = path.posix.dirname(rel);
        const rewritten = rewriteDocLinks(body, relDir === "." ? "" : relDir, isEnglish);
        const filePath = path.relative(rootPath, absPath).replaceAll("\\", "/");

        const data = await context.parseData({
          id,
          data: {
            title,
            ...(description ? { description } : {}),
            pagefind: false,
          },
          filePath,
        });

        const rendered = await context.renderMarkdown(rewritten, {
          fileURL: pathToFileURL(absPath),
        });

        context.store.set({
          id,
          data,
          body: rewritten,
          rendered,
          digest: context.generateDigest(raw),
          filePath,
        });
      }
    },
  };
}

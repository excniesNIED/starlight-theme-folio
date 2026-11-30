// Frontmatter `description` quality checker (AGENTS §5, aligned with BrushUp §5.8).
//
// Flags meta-narrative / transcription boilerplate in frontmatter `description` fields.
// Emits hints by default; pass `--strict` to fail with exit code 1.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCAN_DIRS = ["src/content/docs", "docs"];
const SKIP_DIRS = new Set(["node_modules", "dist", ".astro", ".git"]);
const STRICT = process.argv.includes("--strict");

const BANNED_PATTERNS = [
  { re: /1:1\s*转写|逐页转写|完整复刻|转写为\s*Markdown|留空默写/i, label: "转写/加工动作词" },
  {
    re: /^(本页|本文|这篇文档|该页面)(主要)?(介绍|展示|演示|总结|汇总|梳理)/,
    label: "空洞元叙述开头",
  },
  {
    re: /^This (page|doc|document|guide) (covers|shows|demonstrates|introduces)/i,
    label: "meta-narrative opener",
  },
];

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (name.endsWith(".md") || name.endsWith(".mdx")) out.push(full);
  }
  return out;
}

function extractDescription(raw) {
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return null;
  const fm = fmMatch[1];
  const single = fm.match(/^description:\s*(?!>|[\|])(.+)$/m);
  if (single) return single[1].trim().replace(/^['"]|['"]$/g, "");
  const block = fm.match(/^description:\s*[>|]-?\r?\n((?:[ \t]+.+\r?\n?)+)/m);
  if (block)
    return block[1]
      .replace(/^[ \t]+/gm, "")
      .replace(/\r?\n/g, " ")
      .trim();
  return null;
}

const hints = [];
for (const dir of SCAN_DIRS) {
  for (const file of walk(join(ROOT, dir)).sort()) {
    const rel = relative(ROOT, file).replaceAll("\\", "/");
    const desc = extractDescription(readFileSync(file, "utf8"));
    if (!desc) continue;
    for (const { re, label } of BANNED_PATTERNS) {
      if (re.test(desc)) {
        hints.push(`${rel}: description matches ${label} -> "${desc.slice(0, 72)}"`);
      }
    }
  }
}

if (hints.length > 0) {
  const prefix = STRICT ? "Description check failed" : "Description hints";
  console.warn(`${prefix} (${hints.length}):`);
  for (const h of hints) console.warn(`  - ${h}`);
  if (STRICT) process.exit(1);
} else {
  console.log("Description check passed.");
}

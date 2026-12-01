// Zero native <select> validator (AGENTS §4).
//
// Ensures no runtime source file introduces native `<select>` elements or
// `HTMLSelectElement` usage instead of `SelectDropdown.astro` / `lib/select-dropdown.ts`.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCAN_DIRS = ["packages/starlight-theme-folio", "src"];
const SKIP_DIRS = new Set(["node_modules", "dist", ".astro", ".git", "assets"]);
const EXTS = new Set([".astro", ".ts", ".tsx", ".js", ".mjs", ".jsx"]);
const ALLOW_COMMENT_ONLY = new Set([
  "packages/starlight-theme-folio/components/kit/SelectDropdown.astro",
  "packages/starlight-theme-folio/components/LanguageSelect.astro",
  "packages/starlight-theme-folio/lib/select-dropdown.ts",
]);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if ([...EXTS].some(ext => name.endsWith(ext))) out.push(full);
  }
  return out;
}

function stripComments(source) {
  return source
    .replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, " "))
    .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " "))
    .replace(/^\s*\/\/.*$/gm, "");
}

const violations = [];
for (const dir of SCAN_DIRS) {
  for (const file of walk(join(ROOT, dir)).sort()) {
    const rel = relative(ROOT, file).replaceAll("\\", "/");
    const raw = readFileSync(file, "utf8");
    const cleaned = ALLOW_COMMENT_ONLY.has(rel) ? stripComments(raw) : stripComments(raw);
    const lines = cleaned.split("\n");
    lines.forEach((line, idx) => {
      if (/<select(?=[\s>])/i.test(line) || /\bHTMLSelectElement\b/.test(line)) {
        violations.push(`${rel}:${idx + 1} native <select> / HTMLSelectElement forbidden`);
      }
    });
  }
}

if (violations.length > 0) {
  console.error(`Zero-<select> check failed (${violations.length}):`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}
console.log("Zero-<select> check passed.");

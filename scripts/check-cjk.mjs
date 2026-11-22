// 中文排版检查（零依赖）。
//
// 检查对象：中文为主文件的 .md（跳过 .en.md 与生成目录）。
// 规则：
//   1. 中文相邻的半角引号（" 或 '）——必须用全角 “ ” ‘ ’。
//   2. 中文散文中的半角标点 , ; : ? !——必须用全角 ，；：？！。
// 豁免：围栏代码块、行内代码、HTML 标签与属性、front matter、URL、纯 ASCII 行。

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP_DIRS = new Set(["node_modules", "dist", ".astro", "temp", ".git", "assets"]);
const ZH = /[\u4e00-\u9fff]/;
const HITS = [
  { re: /[\u4e00-\u9fff]["']|["'][\u4e00-\u9fff]/g, rule: "半角引号", fix: "改用全角 “ ” ‘ ’" },
  {
    re: /[\u4e00-\u9fff][,;:?!]|[,;:?!][\u4e00-\u9fff]/g,
    rule: "半角标点",
    fix: "改用全角 ，；：？！",
  },
];

function collect(root = ROOT, out = []) {
  for (const name of readdirSync(root)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(root, name);
    if (statSync(full).isDirectory()) collect(full, out);
    else if (name.endsWith(".md") && !name.endsWith(".en.md")) out.push(full);
  }
  return out;
}

/** 掩码：front matter、围栏代码块、行内代码、HTML 标签、URL 与链接目标。 */
function mask(text) {
  const lines = text.split("\n");
  let inFence = false;
  let inFrontMatter = lines[0]?.trim() === "---";
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (inFrontMatter) {
      if (i > 0 && line.trim() === "---") inFrontMatter = false;
      out.push("");
      continue;
    }
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      out.push("");
      continue;
    }
    if (inFence) {
      out.push("");
      continue;
    }
    line = line.replace(/`[^`]*`/g, "");
    line = line.replace(/<[^>]*>/g, "");
    line = line.replace(/\]\([^)]*\)/g, "]");
    line = line.replace(/https?:\/\/\S+/g, "");
    out.push(line);
  }
  return out;
}

const problems = [];
for (const file of collect().sort()) {
  const rel = relative(ROOT, file);
  const lines = mask(readFileSync(file, "utf8"));
  lines.forEach((line, idx) => {
    if (!ZH.test(line)) return;
    for (const { re, rule, fix } of HITS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(line))) {
        problems.push(`${rel}:${idx + 1} ${rule} “${m[0]}” — ${fix}`);
      }
    }
  });
}

if (problems.length) {
  console.error(`中文排版检查失败（${problems.length} 项）：`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log("中文排版检查通过。");

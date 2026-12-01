// 答案泄漏检查（零依赖）。
//
// 扫描 src/content/docs 与 docs 下的 .md，规则：
//   1. 裸 <details>：没有 data-answer，样式不会生效。
//   2. 手写控件块：data-collapse-controls / data-collapse-state（应由顶栏按钮接管）。
//   3. 可见答案：<details> 之外的「答案：X」「答案:X」。
//   4. 题面泄密片段：<details> 之外的「（A）」「（√）」「【C】」这类答案痕。
// 围栏代码块内全部豁免。

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ROOTS = ["src/content/docs", "docs"];
const SKIP_DIRS = new Set(["node_modules", "dist", ".astro", "temp", ".git", "assets"]);
const LEAK = [
  /答案\s*[:：]\s*[A-DＡ-Ｄ√×对错]/,
  /[（(]\s*[A-D]{1,2}\s*[）)]/,
  /[（(]\s*[√×]\s*[）)]/,
  /【\s*[A-D]\s*】/,
];

function collect(root, out = []) {
  if (!existsSync(root)) return out;
  for (const name of readdirSync(root)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(root, name);
    if (statSync(full).isDirectory()) collect(full, out);
    else if (name.endsWith(".md") || name.endsWith(".mdx")) out.push(full);
  }
  return out;
}

const problems = [];
const files = ROOTS.flatMap(r => collect(join(ROOT, r))).sort();

for (const file of files) {
  const rel = relative(ROOT, file);
  const lines = readFileSync(file, "utf8").split("\n");
  let inFence = false;
  let inDetails = false;
  lines.forEach((line, idx) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;

    const probe = line.replace(/`[^`]*`/g, "");

    if (/<details\b/.test(probe)) {
      if (!/data-answer/.test(probe))
        problems.push(`${rel}:${idx + 1} 裸 <details>，需加 data-answer`);
      inDetails = !/<\/details>/.test(probe);
      return;
    }
    if (/<\/details>/.test(probe)) {
      inDetails = false;
      return;
    }
    if (inDetails) return;

    if (/data-collapse-controls|data-collapse-state/.test(probe))
      problems.push(`${rel}:${idx + 1} 手写折叠控件，应由顶栏按钮接管`);

    for (const re of LEAK) {
      if (re.test(probe)) {
        problems.push(`${rel}:${idx + 1} 疑似答案泄漏：${line.trim().slice(0, 60)}`);
        break;
      }
    }
  });
}

if (problems.length) {
  console.error(`答案泄漏检查失败（${problems.length} 项）：`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`答案泄漏检查通过（扫描 ${files.length} 个文件）。`);

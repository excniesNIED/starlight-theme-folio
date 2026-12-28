// 中文排版检查（零依赖）。
//
// 检查对象：中文为主文件的 .md 与 .mdx（跳过 .en.md / .en.mdx 与生成目录）。
// 规则：
//   1. 中文相邻的半角引号（" 或 '）——必须用全角 “ ” ‘ ’。
//   2. 中文散文中的半角标点 , ; : ? !——必须用全角 ，；：？！。
//   3. 中文词之间夹空格的中点分隔符 ` · ` / ` ・ `——禁止用作并列/属性分隔符（AGENTS §2）。
// 豁免：围栏代码块、行内代码、多行 JSX 属性（如 code={`...`}）、HTML/JSX 标签、
//       front matter、URL、LaTeX 公式与纯 ASCII 行。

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
  {
    re: /[\u4e00-\u9fff]\s+[·・]\s+[\u4e00-\u9fff]/g,
    rule: "中点分隔符",
    fix: "改用全角括号、顿号「、」、斜杠 `/` 或空格（AGENTS §2）",
  },
];

function isChineseDocPath(relPath) {
  const normalized = relPath.replaceAll("\\", "/");
  if (normalized.endsWith(".en.md") || normalized.endsWith(".en.mdx")) return false;
  if (normalized === "README.md") return false; // 根 README 默认英文
  if (normalized.startsWith("readme/"))
    return normalized === "readme/zh-CN.md" || normalized === "readme/zh-TW.md";
  if (!normalized.endsWith(".md") && !normalized.endsWith(".mdx")) return false;
  // On demo branch, `src/content/docs/` root is English; `zh/` and `zh-tw/` are Chinese.
  if (
    normalized.startsWith("src/content/docs/") &&
    !normalized.startsWith("src/content/docs/zh/") &&
    !normalized.startsWith("src/content/docs/zh-tw/")
  ) {
    return false;
  }
  return true;
}

function collect(dir = ROOT, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) collect(full, out);
    else if (isChineseDocPath(relative(ROOT, full))) out.push(full);
  }
  return out;
}

/** 掩码：front matter、围栏代码块、多行 JSX 模板属性、行内代码、数学公式、HTML/JSX 标签、URL。 */
function scanJsxTagLine(line, state) {
  for (let idx = 0; idx < line.length; idx++) {
    const ch = line[idx];
    if (state.quote) {
      if (ch === "\\" && idx + 1 < line.length) {
        idx++;
        continue;
      }
      if (ch === state.quote) state.quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      state.quote = ch;
    } else if (ch === "{") {
      state.braceDepth++;
    } else if (ch === "}") {
      state.braceDepth = Math.max(0, state.braceDepth - 1);
    } else if (ch === ">" && state.braceDepth === 0) {
      state.inTag = false;
      return;
    }
  }
}

function mask(text, isMdx) {
  const lines = text.split("\n");
  let inFence = false;
  let fenceChar = "";
  let inFrontMatter = lines[0]?.trim() === "---";
  let inDisplayMath = false;
  let inJsxTemplateProp = false;
  const jsxTagState = { inTag: false, braceDepth: 0, quote: "" };
  const out = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    if (inFrontMatter) {
      if (i > 0 && line.trim() === "---") inFrontMatter = false;
      out.push("");
      continue;
    }

    const fenceMatch = line.match(/^\s*(```+|~~~+)/);
    if (fenceMatch) {
      const ch = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = ch;
      } else if (ch === fenceChar) {
        inFence = false;
        fenceChar = "";
      }
      out.push("");
      continue;
    }
    if (inFence) {
      out.push("");
      continue;
    }

    if (/^\s*\$\$\s*$/.test(line)) {
      inDisplayMath = !inDisplayMath;
      out.push("");
      continue;
    }
    if (inDisplayMath) {
      out.push("");
      continue;
    }

    if (isMdx) {
      if (/^\s*(import|export)\s+/.test(line)) {
        out.push("");
        continue;
      }
      if (inJsxTemplateProp) {
        if (/`\s*\}/.test(line)) inJsxTemplateProp = false;
        out.push("");
        continue;
      }
      // Multiline JSX template-literal prop or expression (e.g. code={`...`}, {`...`})
      if (
        (/\b[a-zA-Z_][\w-]*\s*=\s*\{\s*`/.test(line) || /^\s*\{\s*`/.test(line)) &&
        !/`\s*\}/.test(line)
      ) {
        inJsxTemplateProp = true;
        out.push("");
        continue;
      }
      // Multiline JSX opening tag spanning lines (tracks quotes & { ... } so `Array<string>` never ends tag early)
      if (jsxTagState.inTag) {
        scanJsxTagLine(line, jsxTagState);
        out.push("");
        continue;
      }
      if (/^\s*<[A-Za-z][A-Za-z0-9._-]*(\s|$)/.test(line)) {
        jsxTagState.inTag = true;
        jsxTagState.braceDepth = 0;
        jsxTagState.quote = "";
        scanJsxTagLine(line, jsxTagState);
        if (jsxTagState.inTag) {
          out.push("");
          continue;
        }
      }
    }

    line = line.replace(/`[^`]*`/g, "");
    line = line.replace(/\$\$[\s\S]*?\$\$/g, "");
    line = line.replace(/\$[^$\n]+\$/g, "");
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
  const lines = mask(readFileSync(file, "utf8"), file.endsWith(".mdx"));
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

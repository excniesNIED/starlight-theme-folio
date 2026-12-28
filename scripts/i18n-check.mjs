// i18n 文档配对门禁（零依赖）。
//
// 约定：每篇文档三件套，中文为主文件。
//   docs/user/index.md        中文（默认）
//   docs/user/index.en.md     英文
//   docs/user/index.i18n.yaml 一致性记录（本脚本生成，不要手改）
//
// 用法：
//   node scripts/i18n-check.mjs --write   重新生成全部 .i18n.yaml
//   node scripts/i18n-check.mjs --check   校验（CI / 提交前）
//
// 校验项：配对文件存在、切换链接存在、标题层级序列一致、围栏代码块数量一致、
// 分节哈希与 .i18n.yaml 记录一致（只改了译文没更新记录时失败）。

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP_DIRS = new Set(["node_modules", "dist", ".astro", "temp", ".git"]);

/** 列出需要配对的中文主文件（排除 .en.md 与生成的 yaml）。 */
function collect(root = ROOT, out = []) {
  for (const name of readdirSync(root)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(root, name);
    const st = statSync(full);
    if (st.isDirectory()) collect(full, out);
    else if (name.endsWith(".md") && !name.endsWith(".en.md")) out.push(full);
  }
  return out;
}

/** 按 ATX 标题切分：返回 [{ heading, level, body }]。 */
function sections(md) {
  const lines = md.split("\n");
  const out = [];
  let cur = { heading: null, level: 0, body: [] };
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const m = !inFence && /^(#{1,6})\s+(.*)$/.exec(line);
    if (m) {
      out.push(cur);
      cur = { heading: m[2].trim(), level: m[1].length, body: [] };
    } else {
      cur.body.push(line);
    }
  }
  out.push(cur);
  return out;
}

/** 去围栏代码块与注释后取哈希文本。 */
function hashText(body) {
  const kept = [];
  let inFence = false;
  for (const line of body) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence || /^\s*<!--/.test(line)) continue;
    kept.push(line.replace(/\s+$/, ""));
  }
  return createHash("sha256").update(kept.join("\n").trim()).digest("hex").slice(0, 16);
}

function fenceCount(md) {
  return (md.match(/^\s*(```|~~~)/gm) || []).length;
}

function readYaml(file) {
  if (!existsSync(file)) return null;
  const text = readFileSync(file, "utf8");
  const rec = { source: "zh", en: "", sections: {} };
  let key = null;
  for (const line of text.split("\n")) {
    const m = /^\s{2}(s\d+):\s*$/.exec(line);
    if (m) {
      key = m[1];
      rec.sections[key] = {};
      continue;
    }
    const kv = /^\s{2}(source|en):\s*"?(.*?)"?\s*$/.exec(line);
    if (!key && kv) {
      rec[kv[1]] = kv[2];
      continue;
    }
    const leaf = /^\s{4}([a-zA-Z-]+):\s*"?([0-9a-f]{16})"?\s*$/.exec(line);
    if (key && leaf) rec.sections[key][leaf[1]] = leaf[2];
  }
  return rec;
}

function renderYaml(srcKey, srcName, enName, srcSecs, enSecs, targetKey = "en") {
  const out = [
    "# 由 scripts/i18n-check.mjs --write 生成，不要手改。",
    `source: ${srcKey}`,
    `en: ${enName}`,
    "sections:",
  ];
  const n = Math.max(srcSecs.length, enSecs.length);
  for (let i = 0; i < n; i++) {
    out.push(`  s${i}:`);
    out.push(`    ${srcKey}: "${hashText(srcSecs[i]?.body ?? [])}"`);
    out.push(`    ${targetKey}: "${hashText(enSecs[i]?.body ?? [])}"`);
  }
  return out.join("\n") + "\n";
}

/** 根 README 默认英文，非主 README 放 readme/<locale>.md；每份译文旁生成 .i18n.yaml。 */
const README_SWITCH_LABELS = [
  { code: "en", label: "English", file: "README.md" },
  { code: "zh-CN", label: "简体中文", file: "readme/zh-CN.md" },
  { code: "zh-TW", label: "繁體中文", file: "readme/zh-TW.md" },
  { code: "fr", label: "Français", file: "readme/fr.md" },
  { code: "es", label: "Español", file: "readme/es.md" },
  { code: "pt", label: "Português", file: "readme/pt.md" },
  { code: "ru", label: "Русский", file: "readme/ru.md" },
  { code: "de", label: "Deutsch", file: "readme/de.md" },
  { code: "ja", label: "日本語", file: "readme/ja.md" },
  { code: "ko", label: "한국어", file: "readme/ko.md" },
];

function collectReadmePairs() {
  const enFile = join(ROOT, "README.md");
  return README_SWITCH_LABELS.filter(item => item.code !== "en").map(item => {
    const targetFile = join(ROOT, item.file);
    return {
      srcKey: "en",
      targetKey: item.code,
      zhFile: enFile,
      enFile: targetFile,
      yamlFile: targetFile.replace(/\.md$/, ".i18n.yaml"),
      requireSwitchLinks: false,
      readmeSelfLabel: item.label,
    };
  });
}

/** 校验 README 封面在上、H1 居中、十语言切换条居中且互链完整。 */
function checkReadmeChrome(text, label, selfLabel, problems) {
  const h1Idx = text.indexOf('<h1 align="center">');
  const imgIdx = text.indexOf("<img");
  if (imgIdx === -1 || h1Idx === -1 || imgIdx > h1Idx)
    problems.push(`${label}: 封面图缺失或不在一级标题上方`);
  const centerBlocks = [...text.matchAll(/<p align="center">([\s\S]*?)<\/p>/g)];
  const switchBlock = centerBlocks.find(m => m[1].includes(`<strong>${selfLabel}</strong>`));
  if (!switchBlock)
    problems.push(
      `${label}: 缺少含当前语言 <strong>${selfLabel}</strong> 的居中切换条 <p align="center">`
    );
  else if (h1Idx !== -1 && switchBlock.index < h1Idx)
    problems.push(`${label}: 语言切换条应位于一级标题下方`);
  const fileDir = join(ROOT, label.startsWith("readme/") ? "readme" : "");
  for (const item of README_SWITCH_LABELS) {
    if (item.label === selfLabel) continue;
    const relHref = relative(fileDir, join(ROOT, item.file)).replaceAll("\\", "/");
    if (!text.includes(`href="${relHref}"`) && !text.includes(`href="./${relHref}"`))
      problems.push(`${label}: 切换条缺少指向 ${item.file} 的链接 ${relHref}`);
  }
}

/** 演示站多语言页面：每个 locale 目录下每篇 .md/.mdx 与英文根镜像配对，yaml 记录放在译文旁。 */
const DEMO_LOCALES = ["zh", "zh-tw", "fr", "es", "pt", "ru", "de", "ja", "ko"];
function collectDemoContentPairs() {
  const pairs = [];
  const enRoot = join(ROOT, "src/content/docs");
  for (const locale of DEMO_LOCALES) {
    const localeRoot = join(enRoot, locale);
    const walk = dir => {
      if (!existsSync(dir)) return;
      for (const name of readdirSync(dir).sort()) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) {
          walk(full);
          continue;
        }
        if (!name.endsWith(".md") && !name.endsWith(".mdx")) continue;
        const rel = relative(localeRoot, full);
        pairs.push({
          srcKey: locale,
          zhFile: full,
          enFile: join(enRoot, rel),
          yamlFile: full.replace(/\.(md|mdx)$/, ".i18n.yaml"),
          requireSwitchLinks: false,
        });
      }
    };
    walk(localeRoot);
  }
  return pairs;
}

/** 剥离 YAML front matter，避免标题与字段顺序干扰分节对比。 */
function stripFrontMatter(md) {
  const normalized = md.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return normalized;
  const end = normalized.indexOf("\n---\n", 4);
  return end === -1 ? normalized : normalized.slice(end + 5);
}

function main() {
  const write = process.argv.includes("--write");
  const files = collect().sort();
  const problems = [];
  let pairs = 0;

  const entries = [];
  for (const zhFile of files) {
    const rel = relative(ROOT, zhFile);
    if (
      rel === "AGENTS.md" ||
      rel === "docs/AGENTS.md" ||
      rel === "CONTRIBUTING.md" ||
      rel === "THIRD-PARTY-LICENSES.md"
    )
      continue; // 单语规则或法务文件
    if (rel.startsWith("src/")) continue; // 演示站普通页面由下方规则单独收集
    if (rel.startsWith(".github/") || rel.startsWith(".changeset/")) continue; // 模板与变更集不参与配对
    if (rel.startsWith("packages/")) continue; // npm 包内英文自述不参与配对
    if (rel === "README.md" || rel.startsWith("readme/")) continue; // README 由专用十语言规则处理
    entries.push({
      srcKey: "zh",
      zhFile,
      enFile: zhFile.replace(/\.md$/, ".en.md"),
      yamlFile: zhFile.replace(/\.md$/, ".i18n.yaml"),
      requireSwitchLinks: true,
    });
  }

  entries.push(...collectReadmePairs());
  entries.push(...collectDemoContentPairs());

  for (const {
    srcKey,
    targetKey = "en",
    zhFile,
    enFile,
    yamlFile,
    requireSwitchLinks,
    readmeSelfLabel,
  } of entries) {
    const rel = relative(ROOT, zhFile);
    if (!existsSync(zhFile)) {
      problems.push(`${relative(ROOT, enFile)}: 缺少 ${rel}`);
      continue;
    }
    if (!existsSync(enFile)) {
      problems.push(`${rel}: 缺少 ${relative(ROOT, enFile)}`);
      continue;
    }
    pairs++;
    const zh = stripFrontMatter(readFileSync(zhFile, "utf8"));
    const en = stripFrontMatter(readFileSync(enFile, "utf8"));
    const zhSecs = sections(zh);
    const enSecs = sections(en);

    if (requireSwitchLinks) {
      if (!zh.includes(`](${relative(join(zhFile, ".."), enFile).replaceAll("\\", "/")})`))
        problems.push(`${rel}: 缺少指向英文版的切换链接`);
      if (!en.includes(`](${relative(join(enFile, ".."), zhFile).replaceAll("\\", "/")})`))
        problems.push(`${relative(ROOT, enFile)}: 缺少指回中文版的切换链接`);
    }
    if (readmeSelfLabel) {
      checkReadmeChrome(zh, relative(ROOT, zhFile), "English", problems);
      checkReadmeChrome(en, relative(ROOT, enFile), readmeSelfLabel, problems);
    }
    if (zhSecs.length !== enSecs.length)
      problems.push(`${rel}: 分节数 ${zhSecs.length} ≠ ${targetKey} ${enSecs.length}`);
    if (fenceCount(zh) !== fenceCount(en))
      problems.push(`${rel}: 代码围栏 ${fenceCount(zh)} ≠ ${targetKey} ${fenceCount(en)}`);
    for (let i = 0; i < Math.min(zhSecs.length, enSecs.length); i++) {
      if (zhSecs[i].level !== enSecs[i].level)
        problems.push(`${rel}: 第 ${i} 节标题层级 ${zhSecs[i].level} ≠ ${enSecs[i].level}`);
    }

    const expected = renderYaml(
      srcKey,
      relative(ROOT, zhFile),
      relative(ROOT, enFile),
      zhSecs,
      enSecs,
      targetKey
    );
    if (write) {
      writeFileSync(yamlFile, expected);
      continue;
    }
    const actual = readYaml(yamlFile);
    if (!actual) {
      problems.push(`${relative(ROOT, yamlFile)}: 缺少一致性记录`);
      continue;
    }
    const want = renderYaml(
      srcKey,
      relative(ROOT, zhFile),
      relative(ROOT, enFile),
      zhSecs,
      enSecs,
      targetKey
    );
    const wantSections = readYamlText(want);
    const sectionKeys = new Set([
      ...Object.keys(actual.sections),
      ...Object.keys(wantSections.sections),
    ]);
    for (const k of sectionKeys) {
      const a = actual.sections[k] ?? {};
      const b = wantSections.sections[k] ?? {};
      if (a[srcKey] !== b[srcKey] || a[targetKey] !== b[targetKey])
        problems.push(`${relative(ROOT, yamlFile)}: ${k} 哈希过期（改文档后跑 --write）`);
    }
  }

  if (write) {
    console.log(`已写入 ${pairs} 组配对记录。`);
    return;
  }
  if (problems.length) {
    console.error(`配对检查失败（${problems.length} 项）：`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`配对检查通过：${pairs} 组。`);
}

/** 把生成的 yaml 文本解析回结构，避免二次计算。 */
function readYamlText(text) {
  const rec = { source: "zh", sections: {} };
  let key = null;
  for (const line of text.split("\n")) {
    const m = /^\s{2}(s\d+):\s*$/.exec(line);
    if (m) {
      key = m[1];
      rec.sections[key] = {};
      continue;
    }
    const leaf = /^\s{4}([a-zA-Z-]+):\s*"?([0-9a-f]{16})"?\s*$/.exec(line);
    if (key && leaf) rec.sections[key][leaf[1]] = leaf[2];
  }
  return rec;
}

main();

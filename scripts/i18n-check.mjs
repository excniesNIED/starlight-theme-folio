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
    const leaf = /^\s{4}(zh|en):\s*"?([0-9a-f]{16})"?\s*$/.exec(line);
    if (key && leaf) rec.sections[key][leaf[1]] = leaf[2];
  }
  return rec;
}

function renderYaml(zhName, enName, zhSecs, enSecs) {
  const out = [
    "# 由 scripts/i18n-check.mjs --write 生成，不要手改。",
    "source: zh",
    `en: ${enName}`,
    "sections:",
  ];
  const n = Math.max(zhSecs.length, enSecs.length);
  for (let i = 0; i < n; i++) {
    out.push(`  s${i}:`);
    out.push(`    zh: "${hashText(zhSecs[i]?.body ?? [])}"`);
    out.push(`    en: "${hashText(enSecs[i]?.body ?? [])}"`);
  }
  return out.join("\n") + "\n";
}

/** 收集需要配对校验的演示站双语页面（Kit 示例 MDX、组件索引与中英文变更记录）。 */
function collectDemoContentPairs() {
  const pairs = [];
  const kitZhDir = join(ROOT, "src/content/docs/zh/examples/kit");
  if (existsSync(kitZhDir)) {
    for (const name of readdirSync(kitZhDir).sort()) {
      if (!name.endsWith(".mdx")) continue;
      pairs.push({
        zhFile: join(kitZhDir, name),
        enFile: join(ROOT, "src/content/docs/examples/kit", name),
        yamlFile: join(kitZhDir, name.replace(/\.mdx$/, ".i18n.yaml")),
        requireSwitchLinks: false,
      });
    }
  }
  const indexZh = join(ROOT, "src/content/docs/zh/examples/components.mdx");
  const indexEn = join(ROOT, "src/content/docs/examples/components.mdx");
  if (existsSync(indexZh) || existsSync(indexEn)) {
    pairs.push({
      zhFile: indexZh,
      enFile: indexEn,
      yamlFile: indexZh.replace(/\.mdx$/, ".i18n.yaml"),
      requireSwitchLinks: false,
    });
  }
  const changelogZh = join(ROOT, "src/content/docs/zh/changelog.md");
  const changelogEn = join(ROOT, "src/content/docs/changelog.md");
  if (existsSync(changelogZh) || existsSync(changelogEn)) {
    pairs.push({
      zhFile: changelogZh,
      enFile: changelogEn,
      yamlFile: changelogZh.replace(/\.md$/, ".i18n.yaml"),
      requireSwitchLinks: false,
    });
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
    entries.push({
      zhFile,
      enFile: zhFile.replace(/\.md$/, ".en.md"),
      yamlFile: zhFile.replace(/\.md$/, ".i18n.yaml"),
      requireSwitchLinks: true,
    });
  }

  entries.push(...collectDemoContentPairs());

  for (const { zhFile, enFile, yamlFile, requireSwitchLinks } of entries) {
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
    if (zhSecs.length !== enSecs.length)
      problems.push(`${rel}: 分节数 ${zhSecs.length} ≠ 英文 ${enSecs.length}`);
    if (fenceCount(zh) !== fenceCount(en))
      problems.push(`${rel}: 代码围栏 ${fenceCount(zh)} ≠ 英文 ${fenceCount(en)}`);
    for (let i = 0; i < Math.min(zhSecs.length, enSecs.length); i++) {
      if (zhSecs[i].level !== enSecs[i].level)
        problems.push(`${rel}: 第 ${i} 节标题层级 ${zhSecs[i].level} ≠ ${enSecs[i].level}`);
    }

    const expected = renderYaml(relative(ROOT, zhFile), relative(ROOT, enFile), zhSecs, enSecs);
    if (write) {
      writeFileSync(yamlFile, expected);
      continue;
    }
    const actual = readYaml(yamlFile);
    if (!actual) {
      problems.push(`${relative(ROOT, yamlFile)}: 缺少一致性记录`);
      continue;
    }
    const want = renderYaml(relative(ROOT, zhFile), relative(ROOT, enFile), zhSecs, enSecs);
    const wantSections = readYamlText(want);
    const sectionKeys = new Set([
      ...Object.keys(actual.sections),
      ...Object.keys(wantSections.sections),
    ]);
    for (const k of sectionKeys) {
      const a = actual.sections[k] ?? {};
      const b = wantSections.sections[k] ?? {};
      if (a.zh !== b.zh || a.en !== b.en)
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
    const leaf = /^\s{4}(zh|en):\s*"?([0-9a-f]{16})"?\s*$/.exec(line);
    if (key && leaf) rec.sections[key][leaf[1]] = leaf[2];
  }
  return rec;
}

main();

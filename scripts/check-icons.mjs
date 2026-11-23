#!/usr/bin/env node
/**
 * Icon asset integrity gate for starlight-theme-folio.
 *
 * Ensures every SVG icon under packages/starlight-theme-folio/assets/icons/:
 * 1. Has a root <svg xmlns="http://www.w3.org/2000/svg" id="i" viewBox="...">;
 * 2. Explicitly declares fill and stroke on every drawable element (or its
 *    enclosing <g>) so external <use href="...#i"> never produces invisible or
 *    solid-black silhouettes regardless of caller attributes;
 * 3. Uses currentColor (never hardcoded black/hex colors);
 * 4. Is registered in assets/icons/index.ts with no orphan files or missing entries;
 * 5. Is never rendered via <img src={iconHref(...)}> (which breaks currentColor).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ICONS_DIR = path.join(ROOT, "packages/starlight-theme-folio/assets/icons");
const INDEX_FILE = path.join(ICONS_DIR, "index.ts");
const PKG_DIR = path.join(ROOT, "packages/starlight-theme-folio");

const errors = [];

const svgFiles = fs
  .readdirSync(ICONS_DIR)
  .filter(f => f.endsWith(".svg"))
  .sort();

const indexSource = fs.readFileSync(INDEX_FILE, "utf8");
const registered = new Set();
for (const match of indexSource.matchAll(/import\s+\w+\s+from\s+["']\.\/([^"']+\.svg)\?url["']/g)) {
  registered.add(match[1]);
}

for (const file of svgFiles) {
  if (!registered.has(file)) {
    errors.push(`${file}: not imported/registered in assets/icons/index.ts`);
  }
}
for (const file of registered) {
  if (!svgFiles.includes(file)) {
    errors.push(`assets/icons/index.ts: imports missing file ${file}`);
  }
}

const SHAPE_TAGS = new Set(["path", "circle", "rect", "line", "polyline", "polygon", "ellipse"]);

/**
 * Lightweight XML tag walker tracking inherited fill/stroke/stroke-width from
 * ancestor <g> elements inside <svg id="i">.
 */
function checkSvg(file, raw) {
  const rootMatch = raw.match(/<svg\b([^>]*)>/);
  if (!rootMatch) {
    errors.push(`${file}: missing <svg> root element`);
    return;
  }
  const rootAttrs = parseAttrs(rootMatch[1]);
  if (rootAttrs.xmlns !== "http://www.w3.org/2000/svg") {
    errors.push(`${file}: <svg> must set xmlns="http://www.w3.org/2000/svg"`);
  }
  if (rootAttrs.id !== "i") {
    errors.push(`${file}: <svg> must set id="i" for <use href="...#i">`);
  }
  if (!rootAttrs.viewBox || !/^\d+\s+\d+\s+\d+\s+\d+$/.test(rootAttrs.viewBox.trim())) {
    errors.push(`${file}: <svg> must define a numeric viewBox`);
  }

  // Check hardcoded colors anywhere in the SVG.
  if (/(?:fill|stroke)\s*=\s*["'](?:#[0-9a-fA-F]{3,8}|black|white|rgb\()/i.test(raw)) {
    errors.push(`${file}: uses hardcoded color instead of currentColor / none`);
  }

  // Walk tags inside <svg> ... </svg>
  const stack = [{ fill: null, stroke: null, strokeWidth: null }];
  let shapeCount = 0;

  const tagRe = /<(\/?)([a-zA-Z][\w:-]*)\b([^>]*?)(\/?)>/g;
  for (const m of raw.matchAll(tagRe)) {
    const [, closing, tag, attrStr, selfClosing] = m;
    if (tag === "svg" || tag === "title" || tag === "desc") continue;

    if (closing) {
      if (tag === "g" && stack.length > 1) stack.pop();
      continue;
    }

    const attrs = parseAttrs(attrStr);
    const parent = stack[stack.length - 1];
    const effective = {
      fill: attrs.fill ?? parent.fill,
      stroke: attrs.stroke ?? parent.stroke,
      strokeWidth: attrs["stroke-width"] ?? parent.strokeWidth,
    };

    if (tag === "g") {
      if (!selfClosing) stack.push(effective);
      continue;
    }

    if (SHAPE_TAGS.has(tag)) {
      shapeCount += 1;
      if (!effective.fill || !effective.stroke) {
        errors.push(
          `${file}: <${tag}> lacks explicit fill (${effective.fill ?? "missing"}) or stroke (${effective.stroke ?? "missing"}) inside #i`
        );
      } else if (effective.fill === "none" && effective.stroke === "none") {
        errors.push(`${file}: <${tag}> has both fill="none" and stroke="none" (invisible)`);
      } else if (effective.stroke !== "none" && !effective.strokeWidth) {
        errors.push(`${file}: stroked <${tag}> lacks explicit stroke-width`);
      }
    }
  }

  if (shapeCount === 0) {
    errors.push(`${file}: contains no drawable SVG geometry`);
  }
}

function parseAttrs(str) {
  const out = {};
  for (const m of str.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)) {
    out[m[1]] = m[2];
  }
  return out;
}

for (const file of svgFiles) {
  checkSvg(file, fs.readFileSync(path.join(ICONS_DIR, file), "utf8"));
}

// Scan theme source files for <img src={iconHref(...)}> anti-pattern.
function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full));
    else if (/\.(astro|tsx?|jsx?)$/.test(entry.name)) results.push(full);
  }
  return results;
}

for (const file of walkFiles(PKG_DIR)) {
  const src = fs.readFileSync(file, "utf8");
  if (/<img\b[^>]*iconHref\(/s.test(src)) {
    errors.push(
      `${path.relative(ROOT, file)}: renders iconHref() via <img>; use <svg><use href={iconHref(...)} /></svg> instead`
    );
  }
}

if (errors.length > 0) {
  console.error(
    `Icon integrity check failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`
  );
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`check-icons: OK (${svgFiles.length} self-contained SVG icons verified).`);

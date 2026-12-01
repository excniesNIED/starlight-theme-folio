#!/usr/bin/env node
/**
 * Starlight Folio MindMap offline multi-format conversion CLI.
 *
 * Usage:
 *   bun scripts/convert-mindmap.mjs <input> [-o <output>]
 *     [--from md|xmind|freemind|freeplane|mindmanager|opml|drawio|json]
 *     [--to json|md|xmind|freemind|freeplane|mmap|opml|html]
 *     [--structure <id>] [--theme <id>] [--lang en|zh] [--check-assets]
 */

import fs from "node:fs";
import path from "node:path";
import {
  STRUCTURE_OPTIONS,
  THEME_OPTIONS,
} from "../packages/starlight-theme-folio/lib/mindmap/types.ts";
import {
  fastXmlOrderToXmlNode,
  setNodeXmlParser,
} from "../packages/starlight-theme-folio/lib/mindmap/import/xml-adapter.ts";
import { importMindMapFile } from "../packages/starlight-theme-folio/lib/mindmap/import/parsers.ts";
import {
  exportToFreeMind,
  exportToFreeplane,
  exportToJson,
  exportToMarkdown,
  exportToMindManager,
  exportToOpml,
  exportToXMind,
} from "../packages/starlight-theme-folio/lib/mindmap/export/formats.ts";
import { exportToHtmlAsync } from "../packages/starlight-theme-folio/lib/mindmap/export/html.ts";
import { resolveThemeTokens } from "../packages/starlight-theme-folio/lib/mindmap/themes.ts";

const VALID_STRUCTURES = new Set(STRUCTURE_OPTIONS.map(o => o.value));
const VALID_THEMES = new Set(THEME_OPTIONS.map(o => o.value));
const BINARY_INPUT_EXTS = new Set(["xmind", "mmap"]);
const REJECTED_IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "svg", "pdf", "webp", "gif"]);

function printUsage() {
  console.log(`Usage:
  bun scripts/convert-mindmap.mjs <input> [options]

Options:
  -o, --output <path>     Output file path (text formats write to stdout when omitted)
  --from <format>         Input format: md | xmind | freemind | freeplane | mindmanager | opml | drawio | json
  --to <format>           Output format: json | md | xmind | freemind | freeplane | mmap | opml | html
  --structure <id>        Override layout structure (mindmap, logic-right, org-down, fishbone-left, etc.)
  --theme <id>            Override theme (auto | classic | fresh | business | rainbow | sketch | night)
  --lang <en|zh>          Offline HTML viewer UI language (default: en)
  --check-assets          Check referenced local image paths and idb:// assets
  -h, --help              Show this help`);
}

function parseArgs(argv) {
  const opts = {
    input: "",
    output: "",
    from: "",
    to: "",
    structure: "",
    theme: "",
    lang: "en",
    checkAssets: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else if (arg === "--check-assets") {
      opts.checkAssets = true;
    } else if (arg === "-o" || arg === "--output") {
      opts.output = argv[++i] ?? "";
    } else if (arg === "--from") {
      opts.from = argv[++i] ?? "";
    } else if (arg === "--to") {
      opts.to = argv[++i] ?? "";
    } else if (arg === "--structure") {
      opts.structure = argv[++i] ?? "";
    } else if (arg === "--theme") {
      opts.theme = argv[++i] ?? "";
    } else if (arg === "--lang") {
      opts.lang = argv[++i] === "zh" ? "zh" : "en";
    } else if (!arg.startsWith("-") && !opts.input) {
      opts.input = arg;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function inferOutputFormat(outputPath, explicitTo) {
  const raw = (explicitTo || path.extname(outputPath).slice(1) || "json").toLowerCase().trim();
  if (raw === "markdown") return "md";
  if (raw === "mindmanager") return "mmap";
  return raw;
}

function collectAssets(doc) {
  const assets = [];
  const walk = node => {
    if (node.image?.src) {
      assets.push({ nodeId: node.id, topic: node.topic, src: node.image.src });
    }
    if (node.nestedMap?.doc) {
      walk(node.nestedMap.doc.root);
    }
    for (const child of node.children ?? []) {
      walk(child);
    }
  };
  walk(doc.root);
  for (const fn of doc.floatingNodes ?? []) {
    walk(fn);
  }
  return assets;
}

function checkAndWarnAssets(doc, inputPath, strictCheck, logToStderr) {
  const logInfo = logToStderr ? console.error : console.log;
  const assets = collectAssets(doc);
  if (assets.length === 0) {
    if (strictCheck) {
      logInfo("[assets] No image references found.");
    }
    return { missingCount: 0, idbCount: 0 };
  }

  const baseDir = path.dirname(path.resolve(inputPath));
  let missingCount = 0;
  let idbCount = 0;

  for (const asset of assets) {
    const { src, topic } = asset;
    if (src.startsWith("idb://")) {
      idbCount += 1;
      console.warn(
        `[assets] Node "${topic}" references browser-local IndexedDB image (${src}); export from the browser workbench or replace with a URL.`
      );
    } else if (!/^https?:\/\//i.test(src) && !/^data:/i.test(src)) {
      const resolved = path.resolve(baseDir, src);
      if (!fs.existsSync(resolved)) {
        missingCount += 1;
        console.warn(
          `[assets] Node "${topic}" references missing local image: ${src} (resolved: ${resolved})`
        );
      }
    }
  }

  if (strictCheck) {
    logInfo(
      `[assets] Scanned ${assets.length} image(s): ${idbCount} idb://, ${missingCount} missing local file(s).`
    );
  }

  return { missingCount, idbCount };
}

async function ensureNodeXmlParser() {
  try {
    const { XMLParser } = await import("fast-xml-parser");
    const xmlParser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
      preserveOrder: true,
      trimValues: false,
      parseTagValue: false,
      parseAttributeValue: false,
      cdataPropName: "#cdata",
      commentPropName: "#comment",
    });
    setNodeXmlParser(xml => fastXmlOrderToXmlNode(xmlParser.parse(xml)));
  } catch {
    // Only required when importing XML-based formats in Node CLI
  }
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    printUsage();
    process.exit(1);
  }

  if (opts.help || !opts.input) {
    printUsage();
    process.exit(opts.help ? 0 : 1);
  }

  const inputExt = path.extname(opts.input).slice(1).toLowerCase();
  const fromHint = opts.from.toLowerCase().trim();

  if (REJECTED_IMAGE_EXTS.has(inputExt) || REJECTED_IMAGE_EXTS.has(fromHint)) {
    console.error(
      `Error: cannot import image/PDF file (${opts.input}). Provide .md / .json / .xmind / .mm / .mmap / .opml / .drawio.`
    );
    process.exit(1);
  }

  if (!fs.existsSync(opts.input)) {
    console.error(`Error: input file not found: ${opts.input}`);
    process.exit(1);
  }

  if (opts.structure && !VALID_STRUCTURES.has(opts.structure)) {
    console.error(
      `Error: invalid structure "${opts.structure}". Valid values: ${[...VALID_STRUCTURES].join(", ")}`
    );
    process.exit(1);
  }

  if (opts.theme && !VALID_THEMES.has(opts.theme)) {
    console.error(
      `Error: invalid theme "${opts.theme}". Valid values: ${[...VALID_THEMES].join(", ")}`
    );
    process.exit(1);
  }

  await ensureNodeXmlParser();

  const effectiveFrom = fromHint || inputExt;
  const isBinaryInput = BINARY_INPUT_EXTS.has(effectiveFrom) || BINARY_INPUT_EXTS.has(inputExt);
  const rawData = isBinaryInput
    ? new Uint8Array(fs.readFileSync(opts.input))
    : fs.readFileSync(opts.input, "utf8");

  let doc;
  try {
    doc = importMindMapFile(opts.input, rawData, opts.from || undefined);
  } catch (err) {
    console.error(`Import failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  if (opts.structure) doc.structure = opts.structure;
  if (opts.theme) doc.theme = opts.theme;

  const assetReport = checkAndWarnAssets(doc, opts.input, opts.checkAssets, !opts.output);
  if (opts.checkAssets && !opts.output && !opts.to) {
    process.exit(assetReport.missingCount > 0 ? 1 : 0);
  }

  const outFmt = inferOutputFormat(opts.output, opts.to);
  let outputData;
  let isBinaryOut = false;

  if (outFmt === "json") {
    outputData = exportToJson(doc);
  } else if (outFmt === "md") {
    outputData = exportToMarkdown(doc);
  } else if (outFmt === "xmind") {
    outputData = exportToXMind(doc);
    isBinaryOut = true;
  } else if (outFmt === "freemind" || outFmt === "mm") {
    outputData = exportToFreeMind(doc);
  } else if (outFmt === "freeplane") {
    outputData = exportToFreeplane(doc);
  } else if (outFmt === "mmap") {
    outputData = exportToMindManager(doc);
    isBinaryOut = true;
  } else if (outFmt === "opml") {
    outputData = exportToOpml(doc);
  } else if (outFmt === "html") {
    outputData = await exportToHtmlAsync(doc, resolveThemeTokens(doc.theme), undefined, {
      lang: opts.lang,
    });
  } else {
    console.error(
      `Error: unsupported output format "${outFmt}" (supported: json / md / xmind / freemind / freeplane / mmap / opml / html).`
    );
    process.exit(1);
  }

  if (opts.output) {
    const absOut = path.resolve(opts.output);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, outputData, isBinaryOut ? undefined : "utf8");
    console.log(`Converted: ${opts.input} -> ${opts.output} (${outFmt})`);
  } else if (isBinaryOut) {
    const stem = path.basename(opts.input, path.extname(opts.input));
    const fallbackOut = `${stem}.${outFmt}`;
    fs.writeFileSync(fallbackOut, outputData);
    console.log(`Converted: ${opts.input} -> ${fallbackOut} (${outFmt})`);
  } else {
    process.stdout.write(outputData);
  }
}

void main();

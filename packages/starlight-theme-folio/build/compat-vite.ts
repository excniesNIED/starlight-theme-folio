/**
 * Vite plugin for Folio legacy CSS compatibility:
 * - `color-mix()` fallback declarations + channel companion custom properties
 * - viewport unit fallback (`dvh`/`svh`/`lvh` -> `vh`, `dvw`/`svw`/`lvw` -> `vw`)
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import type { Declaration } from "postcss";

/** Structural Vite plugin contract (avoids importing transitive `vite` types). */
export interface FolioCompatVitePlugin {
  name: string;
  enforce?: "pre" | "post";
  configResolved?(): void;
  buildStart?(): void;
  transform?(code: string, id: string): { code: string; map?: undefined } | null;
}
import {
  applyColorMixFallback,
  collectNeededVars,
  collectNeededVarsFromCss,
} from "./color-mix-fallback.js";

export interface FolioCompatCssPluginOptions {
  /** Default: true. When false the plugin is a no-op. */
  enabled?: boolean;
  /** Project root directory (defaults to `process.cwd()`). */
  rootDir?: string;
  /** Additional directories/files to pre-scan for `color-mix()` variables. */
  scanDirs?: string[];
  /** Extra custom property names that always get channel companions when defined. */
  extraNeededVars?: string[];
}

/** Folio package directories containing CSS custom properties and `color-mix()`. */
export function getFolioPackageCompatDirs(): string[] {
  return [
    fileURLToPath(new URL("../styles/", import.meta.url)),
    fileURLToPath(new URL("../components/", import.meta.url)),
  ];
}

/**
 * Best-effort resolution of Starlight's bundled CSS style directory
 * (`@astrojs/starlight/dist/style`), handling `exports` restrictions on `package.json`.
 */
export function resolveStarlightStylesDir(): string | undefined {
  const req = createRequire(import.meta.url);
  for (const subpath of [
    "@astrojs/starlight/style/markdown.css",
    "@astrojs/starlight/style/props.css",
  ]) {
    try {
      return path.dirname(req.resolve(subpath));
    } catch {
      // Try next resolution strategy.
    }
  }
  try {
    const metaResolve = (import.meta as ImportMeta & { resolve?: (s: string) => string }).resolve;
    if (typeof metaResolve === "function") {
      const url = metaResolve("@astrojs/starlight/style/markdown.css");
      if (url && url.startsWith("file:")) return path.dirname(fileURLToPath(url));
    }
  } catch {
    // Fall through to Starlight entry/package.json resolution.
  }
  try {
    const entryPath = req.resolve("@astrojs/starlight");
    // Search upward for dist/style relative to the package entry.
    let dir = path.dirname(entryPath);
    for (let i = 0; i < 6; i++) {
      const candidate = path.join(dir, "style");
      if (fs.existsSync(path.join(candidate, "props.css"))) return candidate;
      const next = path.dirname(dir);
      if (next === dir) break;
      dir = next;
    }
  } catch {
    // Optional dependency unavailable — skip Starlight pre-scan.
  }
  return undefined;
}

const VIEWPORT_UNIT_RE = /(\d(?:\.\d+)?)(?:d|s|l)(vh|vw)\b/gi;

/** Add a preceding `vh`/`vw` fallback clone for dynamic/small/large viewport units. */
export function applyViewportUnitFallback(root: postcss.Root): number {
  const decls: Declaration[] = [];
  root.walkDecls(decl => {
    if (/(\d(?:\.\d+)?)(?:d|s|l)(vh|vw)\b/i.test(decl.value)) decls.push(decl);
  });

  let added = 0;
  for (const decl of decls) {
    const fallback = decl.value.replace(
      VIEWPORT_UNIT_RE,
      (_match, num: string, axis: string) => `${num}${axis.toLowerCase()}`
    );
    if (fallback === decl.value) continue;
    const prev = decl.prev();
    if (
      prev &&
      prev.type === "decl" &&
      prev.prop === decl.prop &&
      prev.value.trim() === fallback.trim()
    ) {
      continue;
    }
    decl.before(
      postcss.decl({
        prop: decl.prop,
        value: fallback,
        important: decl.important,
      })
    );
    added += 1;
  }
  return added;
}

/** Apply both color-mix and viewport-unit fallbacks to a CSS string. */
export function applyFolioCompatCss(
  css: string,
  needed: ReadonlySet<string>
): { css: string; fallbacks: number; companions: number; viewports: number } {
  const colorMix = applyColorMixFallback(css, needed);
  if (!/(\d(?:\.\d+)?)(?:d|s|l)(vh|vw)\b/i.test(colorMix.css)) {
    return { ...colorMix, viewports: 0 };
  }
  const root = postcss.parse(colorMix.css);
  const viewports = applyViewportUnitFallback(root);
  return {
    css: viewports > 0 ? root.toString() : colorMix.css,
    fallbacks: colorMix.fallbacks,
    companions: colorMix.companions,
    viewports,
  };
}

function isTargetRequest(id: string): boolean {
  const cleanId = id.split("?")[0] ?? "";
  if (/\.css$/i.test(cleanId)) return true;
  return cleanId.endsWith(".astro") && /[?&]type=style(?:&|$)/.test(id);
}

/**
 * Vite plugin factory (`enforce: "pre"`) for Folio's `color-mix` and viewport-unit
 * fallbacks across `.css` modules and `.astro` bundled `<style>` virtual modules.
 */
export function createFolioCompatCssPlugin(
  opts: FolioCompatCssPluginOptions = {}
): FolioCompatVitePlugin {
  const enabled = opts.enabled ?? true;
  const rootDir = opts.rootDir ?? process.cwd();
  const extraNeeded = new Set(opts.extraNeededVars ?? []);

  let needed: Set<string> = new Set(extraNeeded);
  let preScanned = false;
  const ensurePreScan = (): void => {
    if (preScanned) return;
    preScanned = true;
    const scanDirs = [
      path.join(rootDir, "src"),
      ...getFolioPackageCompatDirs(),
      fileURLToPath(new URL("../routes/", import.meta.url)),
      fileURLToPath(new URL("../lib/", import.meta.url)),
      ...(opts.scanDirs ?? []),
    ];
    const starlightStyles = resolveStarlightStylesDir();
    if (starlightStyles) {
      scanDirs.push(starlightStyles);
      const starlightComponents = path.resolve(starlightStyles, "..", "components");
      scanDirs.push(starlightComponents);
    }
    needed = collectNeededVars(scanDirs);
    for (const name of extraNeeded) needed.add(name);
    // EC inline border overrides and Starlight surfaces rely on these channels even
    // when expressed only via `rgba(var(--x-r), ...)` outside `color-mix()`.
    for (const base of ["--sl-color-fg", "--sl-color-bg"]) needed.add(base);
  };

  return {
    name: "starlight-theme-folio:compat-css",
    enforce: "pre",
    configResolved() {
      if (!enabled) return;
      ensurePreScan();
    },
    buildStart() {
      if (!enabled) return;
      ensurePreScan();
    },
    transform(code, id) {
      if (!enabled || typeof code !== "string") return null;
      if (!isTargetRequest(id)) return null;

      ensurePreScan();
      const hasMix = code.includes("color-mix(");
      if (hasMix) collectNeededVarsFromCss(code, needed);

      const hasViewport = /(\d(?:\.\d+)?)(?:d|s|l)(vh|vw)\b/i.test(code);
      const hasNeededDef =
        code.includes("--") &&
        (code.includes("color-mix(") || [...needed].some(name => code.includes(`${name}:`)));
      if (!hasMix && !hasViewport && !hasNeededDef) return null;

      const result = applyFolioCompatCss(code, needed);
      if (result.fallbacks === 0 && result.companions === 0 && result.viewports === 0) {
        return null;
      }
      return { code: result.css, map: undefined };
    },
  };
}

/**
 * Independent CJK and Latin font switcher registry and CSS generator.
 *
 * Contract (docs/subsystems/fonts.md):
 * - Two independent groups (cjk / latin) composed into:
 *     --sl-font: var(--folio-font-latin), var(--folio-font-cjk), <generic fallback>
 * - Code blocks and <kbd> always use --folio-font-mono regardless of Latin selection.
 * - Any configured `woff2` path must end with `.woff2` (validated at startup).
 * - System stacks cost zero bytes; bundled/configured woff2 faces load on demand.
 */

export interface FontChoice {
  id: string;
  label: string;
  translations?: Record<string, string>;
  stack: string;
  family?: string;
  woff2?: string | string[];
  weight?: string;
  unicodeRange?: string;
}

export interface FontsUserConfig {
  default?: {
    cjk?: string;
    latin?: string;
  };
  cjk?: FontChoice[];
  latin?: FontChoice[];
}

export interface ResolvedFontsConfig {
  default: {
    cjk: string;
    latin: string;
  };
  cjk: FontChoice[];
  latin: FontChoice[];
}

export const FONT_CJK_KEY = "folio-font-cjk";
export const FONT_LATIN_KEY = "folio-font-latin";

export const DEFAULT_CJK_FONTS: readonly FontChoice[] = [
  {
    id: "song",
    label: "Songti (System)",
    translations: { "zh-CN": "宋体" },
    stack: "'Songti SC', 'SimSun', 'Noto Serif CJK SC', serif",
  },
  {
    id: "zhi-song",
    label: "LXGW Neo ZhiSong",
    translations: { "zh-CN": "霞鹜新致宋" },
    family: "Folio ZhiSong",
    stack: "'Folio ZhiSong', 'Songti SC', 'SimSun', serif",
  },
  {
    id: "hei",
    label: "Heiti (System)",
    translations: { "zh-CN": "黑体" },
    stack: "'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif",
  },
  {
    id: "maple-cn",
    label: "Maple CN",
    translations: { "zh-CN": "Maple CN" },
    family: "Folio Maple CN",
    stack: "'Folio Maple CN', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  },
  {
    id: "wen-kai",
    label: "LXGW WenKai",
    translations: { "zh-CN": "霞鹜文楷" },
    family: "Folio WenKai",
    stack: "'Folio WenKai', 'Kaiti SC', 'KaiTi', serif",
  },
];

export const DEFAULT_LATIN_FONTS: readonly FontChoice[] = [
  {
    id: "serif",
    label: "Serif",
    translations: { "zh-CN": "衬线" },
    stack: "Georgia, 'Times New Roman', serif",
  },
  {
    id: "sans",
    label: "Sans-serif",
    translations: { "zh-CN": "无衬线" },
    stack: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  {
    id: "mono",
    label: "Monospace",
    translations: { "zh-CN": "等宽" },
    family: "Folio Maple Mono",
    stack: "'Folio Maple Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
];

export function validateWoff2Path(fontId: string, woff2: string | string[] | undefined): void {
  if (!woff2) return;
  const list = Array.isArray(woff2) ? woff2 : [woff2];
  for (const item of list) {
    const clean = item.split("?")[0]?.split("#")[0] ?? "";
    if (!clean.toLowerCase().endsWith(".woff2")) {
      throw new Error(
        `[starlight-theme-folio] Font "${fontId}" specifies a non-woff2 file "${item}". Only .woff2 font files are allowed.`
      );
    }
  }
}

export function resolveFontsConfig(user?: FontsUserConfig): ResolvedFontsConfig {
  const cjk = (user?.cjk?.length ? user.cjk : DEFAULT_CJK_FONTS).map(f => ({ ...f }));
  const latin = (user?.latin?.length ? user.latin : DEFAULT_LATIN_FONTS).map(f => ({ ...f }));

  for (const entry of [...cjk, ...latin]) {
    validateWoff2Path(entry.id, entry.woff2);
  }

  const defaultCjk =
    user?.default?.cjk && cjk.some(f => f.id === user.default?.cjk)
      ? user.default.cjk
      : (cjk[0]?.id ?? "song");
  const defaultLatin =
    user?.default?.latin && latin.some(f => f.id === user.default?.latin)
      ? user.default.latin
      : (latin[0]?.id ?? "serif");

  return {
    default: { cjk: defaultCjk, latin: defaultLatin },
    cjk,
    latin,
  };
}

function primaryFamilyFromStack(entry: FontChoice): string {
  if (entry.family) return entry.family;
  const first = entry.stack.split(",")[0]?.trim() ?? entry.id;
  return first.replace(/^['"]|['"]$/g, "");
}

/**
 * Generates CSS rules for configured CJK/Latin font stacks and any custom `.woff2` `@font-face` rules.
 * Output is served via a virtual CSS module or inline `<style>` so screen and print shells match.
 */
export function buildFontsCss(config: ResolvedFontsConfig): string {
  const lines: string[] = [];

  for (const entry of [...config.cjk, ...config.latin]) {
    if (!entry.woff2) continue;
    const files = Array.isArray(entry.woff2) ? entry.woff2 : [entry.woff2];
    const family = primaryFamilyFromStack(entry);
    const weight = entry.weight ?? "400 700";
    for (const file of files) {
      const range = entry.unicodeRange ? `\n  unicode-range: ${entry.unicodeRange};` : "";
      lines.push(
        `@font-face {\n  font-family: ${JSON.stringify(family)};\n  src: url(${JSON.stringify(file)}) format("woff2");\n  font-weight: ${weight};\n  font-style: normal;\n  font-display: swap;${range}\n}`
      );
    }
  }

  const defCjk = config.cjk.find(f => f.id === config.default.cjk) ?? config.cjk[0];
  const defLatin = config.latin.find(f => f.id === config.default.latin) ?? config.latin[0];
  if (defCjk || defLatin) {
    lines.push(
      `:root {\n  --folio-font-cjk: ${defCjk?.stack ?? "'Songti SC', serif"};\n  --folio-font-latin: ${defLatin?.stack ?? "Georgia, serif"};\n}`
    );
  }

  for (const entry of config.cjk) {
    lines.push(
      `:root[data-folio-font-cjk=${JSON.stringify(entry.id)}] {\n  --folio-font-cjk: ${entry.stack};\n}`
    );
  }
  for (const entry of config.latin) {
    lines.push(
      `:root[data-folio-font-latin=${JSON.stringify(entry.id)}] {\n  --folio-font-latin: ${entry.stack};\n}`
    );
  }

  return lines.join("\n\n") + "\n";
}

export function resolveFontLabel(entry: FontChoice, lang?: string): string {
  if (lang && entry.translations) {
    if (entry.translations[lang]) return entry.translations[lang];
    const lower = lang.toLowerCase();
    for (const [k, v] of Object.entries(entry.translations)) {
      if (k.toLowerCase() === lower || lower.startsWith(k.toLowerCase().split("-")[0])) {
        return v;
      }
    }
  }
  return entry.label;
}

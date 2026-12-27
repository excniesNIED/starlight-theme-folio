/**
 * Independent CJK and Latin font switcher registry and CSS generator.
 *
 * Architecture:
 * - Strict codepoint isolation via `unicode-range`:
 *   Every built-in Latin choice (`serif`, `sans`, `mono`) is backed by `@font-face`
 *   rules scoped strictly to `LATIN_UNICODE_RANGE` (excluding CJK punctuation
 *   U+2000-206F), with ZERO generic family keywords in `--folio-font-latin`.
 *   Therefore:
 *   1. Switching Latin NEVER alters any CJK character or CJK punctuation.
 *   2. Switching CJK (even to WebFonts that also ship Latin slices) NEVER alters
 *      any Latin character because `--folio-font-latin` claims Latin codepoints first.
 * - Lighthouse-optimal on-demand WebFonts:
 *   Default CJK (`hei`) is a zero-byte system stack and default Latin (`mono`) uses
 *   the bundled Latin-only WOFF2, so initial loads make ZERO external font requests.
 *   Remote CJK WebFonts (`smiley`, `wen-kai`, `sarasa`, `siyuanhei`, `siyuansong`, `zhi-song`,
 *   `xi-hei`, `maple-cn`) use `cn-font-split` unicode-range sliced stylesheets (`font-display: swap`)
 *   injected on demand only when selected.
 * - Startup resource validation:
 *   Every choice declaring a custom WebFont `family` (outside the 3 built-in Latin
 *   families) MUST provide either `.woff2` files or a `stylesheet` URL.
 */

export const LATIN_UNICODE_RANGE =
  "U+0000-00FF, U+0100-024F, U+02B0-02FF, U+1E00-1EFF, U+20AC, U+2122, U+2190-21FF";

const BUILTIN_LATIN_FAMILIES = new Set([
  "Folio Latin Serif",
  "Folio Latin Sans",
  "Folio Maple Mono",
]);

export interface FontChoice {
  id: string;
  label: string;
  translations?: Record<string, string>;
  stack: string;
  family?: string;
  /** Local or remote `.woff2` file(s) emitted as `@font-face` rules. */
  woff2?: string | string[];
  /** On-demand sliced WebFont CSS URL (e.g. `cn-font-split` `result.css`), loaded only when selected. */
  stylesheet?: string;
  /** Explicit fallback stack if `stylesheet` / `woff2` fails to load. */
  fallbackStack?: string;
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

export interface FontRuntimeEntry {
  id: string;
  family?: string;
  stylesheet?: string;
  hasWoff2?: boolean;
  label: string;
}

export interface FontRuntimeManifest {
  defaultCjk: string;
  defaultLatin: string;
  cjk: Record<string, FontRuntimeEntry>;
  latin: Record<string, FontRuntimeEntry>;
}

export const FONT_CJK_KEY = "folio-font-cjk";
export const FONT_LATIN_KEY = "folio-font-latin";

/** Explicit built-in defaults (decoupled from candidate array index). */
export const DEFAULT_FONT_CJK_ID = "hei";
export const DEFAULT_FONT_LATIN_ID = "mono";

export const DEFAULT_CJK_FONTS: readonly FontChoice[] = [
  {
    id: "hei",
    label: "Heiti (System)",
    translations: { "zh-CN": "黑体" },
    stack:
      '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", "WenQuanYi Micro Hei", sans-serif',
  },
  {
    id: "song",
    label: "Songti (System)",
    translations: { "zh-CN": "宋体" },
    stack:
      '"Songti SC", "SimSun", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "AR PL UMing CN", serif',
  },
  {
    id: "kai",
    label: "Kaiti (System)",
    translations: { "zh-CN": "楷体" },
    stack: '"Kaiti SC", "KaiTi", "STKaiti", "AR PL UKai CN", "Noto Serif CJK SC", serif',
  },
  {
    id: "fangsong",
    label: "FangSong (System)",
    translations: { "zh-CN": "仿宋" },
    stack: '"FangSong", "STFangsong", "FangSong_GB2312", "Noto Serif CJK SC", serif',
  },
  {
    id: "smiley",
    label: "Smiley Sans",
    translations: { "zh-CN": "得意黑" },
    family: "Smiley Sans Oblique",
    stylesheet: "https://fontsapi.zeoseven.com/92/main/result.css",
    stack:
      '"Smiley Sans Oblique", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif',
    fallbackStack:
      '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif',
  },
  {
    id: "wen-kai",
    label: "LXGW WenKai",
    translations: { "zh-CN": "霞鹜文楷" },
    family: "LXGW WenKai",
    stylesheet: "https://fontsapi.zeoseven.com/292/main/result.css",
    stack: '"LXGW WenKai", "Kaiti SC", "KaiTi", "STKaiti", "AR PL UKai CN", serif',
    fallbackStack: '"Kaiti SC", "KaiTi", "STKaiti", "AR PL UKai CN", serif',
  },
  {
    id: "sarasa",
    label: "Sarasa Gothic SC",
    translations: { "zh-CN": "更纱黑体" },
    family: "Sarasa Gothic SC",
    stylesheet: "https://fontsapi.zeoseven.com/161/main/result.css",
    stack:
      '"Sarasa Gothic SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif',
    fallbackStack:
      '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif',
  },
  {
    id: "siyuanhei",
    label: "Noto Sans CJK",
    translations: { "zh-CN": "思源黑体" },
    family: "Noto Sans CJK",
    stylesheet: "https://fontsapi.zeoseven.com/69/main/result.css",
    weight: "250 900",
    stack:
      '"Noto Sans CJK", "Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    fallbackStack:
      '"Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
  },
  {
    id: "siyuansong",
    label: "Noto Serif CJK",
    translations: { "zh-CN": "思源宋体" },
    family: "Noto Serif CJK",
    stylesheet: "https://fontsapi.zeoseven.com/285/main/result.css",
    stack:
      '"Noto Serif CJK", "Source Han Serif SC", "Songti SC", "SimSun", "STSong", "AR PL UMing CN", serif',
    fallbackStack:
      '"Source Han Serif SC", "Songti SC", "SimSun", "STSong", "AR PL UMing CN", serif',
  },
  {
    id: "zhi-song",
    label: "LXGW Neo ZhiSong",
    translations: { "zh-CN": "霞鹜新致宋" },
    family: "LXGW Neo ZhiSong",
    stylesheet: "https://fontsapi.zeoseven.com/22/main/result.css",
    stack:
      '"LXGW Neo ZhiSong", "Songti SC", "SimSun", "Noto Serif CJK SC", "AR PL UMing CN", serif',
    fallbackStack: '"Songti SC", "SimSun", "Noto Serif CJK SC", "AR PL UMing CN", serif',
  },
  {
    id: "xi-hei",
    label: "LXGW Neo XiHei",
    translations: { "zh-CN": "霞鹜新晰黑" },
    family: "LXGW Neo XiHei",
    stylesheet: "https://fontsapi.zeoseven.com/19/main/result.css",
    stack:
      '"LXGW Neo XiHei", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", "WenQuanYi Micro Hei", sans-serif',
    fallbackStack:
      '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", "WenQuanYi Micro Hei", sans-serif',
  },
  {
    id: "maple-cn",
    label: "Maple CN",
    translations: { "zh-CN": "Maple CN" },
    family: "Maple Mono NF CN",
    stylesheet: "https://fontsapi.zeoseven.com/442/main/result.css",
    stack:
      '"Maple Mono NF CN", "Noto Sans Mono CJK SC", "PingFang SC", "Microsoft YaHei", monospace',
    fallbackStack: '"Noto Sans Mono CJK SC", "PingFang SC", "Microsoft YaHei", monospace',
  },
];

export const DEFAULT_LATIN_FONTS: readonly FontChoice[] = [
  {
    id: "mono",
    label: "Monospace",
    translations: { "zh-CN": "等宽" },
    family: "Folio Maple Mono",
    stack: '"Folio Maple Mono"',
    unicodeRange: LATIN_UNICODE_RANGE,
  },
  {
    id: "sans",
    label: "Sans-serif",
    translations: { "zh-CN": "无衬线" },
    family: "Folio Latin Sans",
    stack: '"Folio Latin Sans"',
    unicodeRange: LATIN_UNICODE_RANGE,
  },
  {
    id: "serif",
    label: "Serif",
    translations: { "zh-CN": "衬线" },
    family: "Folio Latin Serif",
    stack: '"Folio Latin Serif"',
    unicodeRange: LATIN_UNICODE_RANGE,
  },
  {
    id: "inter",
    label: "Inter",
    family: "Inter",
    stylesheet: "https://fontsapi.zeoseven.com/gh/main/result.css",
    stack: '"Inter"',
    fallbackStack: '"Folio Latin Sans"',
    weight: "100 900",
  },
  {
    id: "geist",
    label: "Geist",
    family: "Geist",
    woff2: "https://fontsapi.zeoseven.com/469/main.woff2",
    stack: '"Geist"',
    fallbackStack: '"Folio Latin Sans"',
    weight: "100 900",
  },
  {
    id: "jetbrains",
    label: "JetBrains Mono",
    family: "JetBrains Mono",
    woff2: "https://fontsapi.zeoseven.com/hk/main.woff2",
    stack: '"JetBrains Mono"',
    fallbackStack: '"Folio Maple Mono"',
    weight: "100 800",
  },
  {
    id: "firamono",
    label: "Fira Mono",
    family: "Fira Mono",
    woff2: "https://fontsapi.zeoseven.com/2325/main.woff2",
    stack: '"Fira Mono"',
    fallbackStack: '"Folio Maple Mono"',
    weight: "400",
  },
  {
    id: "sourceserif",
    label: "Source Serif",
    family: "Source Serif",
    woff2: "https://fontsapi.zeoseven.com/2421/main.woff2",
    stack: '"Source Serif"',
    fallbackStack: '"Folio Latin Serif"',
    weight: "200 900",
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

export function validateStylesheetUrl(fontId: string, stylesheet: string | undefined): void {
  if (!stylesheet) return;
  const trimmed = stylesheet.trim();
  if (!/^(?:https?:\/\/|\/)/i.test(trimmed)) {
    throw new Error(
      `[starlight-theme-folio] Font "${fontId}" specifies an invalid stylesheet "${stylesheet}". Expected an https:// URL or root-relative path.`
    );
  }
}

function validateFontResourceIntegrity(entry: FontChoice): void {
  validateWoff2Path(entry.id, entry.woff2);
  validateStylesheetUrl(entry.id, entry.stylesheet);

  if (
    entry.family &&
    !BUILTIN_LATIN_FAMILIES.has(entry.family) &&
    !entry.woff2 &&
    !entry.stylesheet
  ) {
    throw new Error(
      `[starlight-theme-folio] Font "${entry.id}" declares custom family "${entry.family}" without any \`woff2\` or \`stylesheet\` resource.`
    );
  }
}

export function resolveFontsConfig(user?: FontsUserConfig): ResolvedFontsConfig {
  const cjk = (user?.cjk?.length ? user.cjk : DEFAULT_CJK_FONTS).map(f => ({ ...f }));
  const latin = (user?.latin?.length ? user.latin : DEFAULT_LATIN_FONTS).map(f => ({ ...f }));

  for (const entry of [...cjk, ...latin]) {
    validateFontResourceIntegrity(entry);
  }

  const defaultCjk =
    user?.default?.cjk && cjk.some(f => f.id === user.default?.cjk)
      ? user.default.cjk
      : (cjk.find(f => f.id === DEFAULT_FONT_CJK_ID)?.id ?? cjk[0]?.id ?? DEFAULT_FONT_CJK_ID);
  const defaultLatin =
    user?.default?.latin && latin.some(f => f.id === user.default?.latin)
      ? user.default.latin
      : (latin.find(f => f.id === DEFAULT_FONT_LATIN_ID)?.id ??
        latin[0]?.id ??
        DEFAULT_FONT_LATIN_ID);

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

/** Builds a compact runtime manifest for on-demand stylesheet loading and validation. */
export function buildFontRuntimeManifest(config: ResolvedFontsConfig): FontRuntimeManifest {
  const toMap = (list: FontChoice[]): Record<string, FontRuntimeEntry> =>
    Object.fromEntries(
      list.map(item => [
        item.id,
        {
          id: item.id,
          ...(item.family ? { family: item.family } : {}),
          ...(item.stylesheet ? { stylesheet: item.stylesheet } : {}),
          ...(item.woff2 ? { hasWoff2: true } : {}),
          label: item.label,
        },
      ])
    );

  return {
    defaultCjk: config.default.cjk,
    defaultLatin: config.default.latin,
    cjk: toMap(config.cjk),
    latin: toMap(config.latin),
  };
}

/**
 * Generates CSS rules for configured CJK/Latin font stacks and any custom `.woff2` `@font-face` rules.
 * Single source of truth served via `virtual:starlight-theme-folio/fonts.css` for both screen and print.
 */
export function buildFontsCss(config: ResolvedFontsConfig): string {
  const lines: string[] = [];

  for (const entry of config.cjk) {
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

  for (const entry of config.latin) {
    if (!entry.woff2) continue;
    const files = Array.isArray(entry.woff2) ? entry.woff2 : [entry.woff2];
    const family = primaryFamilyFromStack(entry);
    const weight = entry.weight ?? "400 700";
    // Always isolate custom Latin WOFF2 faces to Latin codepoints unless explicitly overridden.
    const range = entry.unicodeRange ?? LATIN_UNICODE_RANGE;
    for (const file of files) {
      lines.push(
        `@font-face {\n  font-family: ${JSON.stringify(family)};\n  src: url(${JSON.stringify(file)}) format("woff2");\n  font-weight: ${weight};\n  font-style: normal;\n  font-display: swap;\n  unicode-range: ${range};\n}`
      );
    }
  }

  const defCjk = config.cjk.find(f => f.id === config.default.cjk) ?? config.cjk[0];
  const defLatin = config.latin.find(f => f.id === config.default.latin) ?? config.latin[0];
  const defCjkStack =
    defCjk?.stack ??
    '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  if (defCjk || defLatin) {
    lines.push(
      `:root {\n  --folio-font-cjk: ${defCjkStack};\n  --folio-font-latin: ${defLatin?.stack ?? '"Folio Maple Mono"'};\n}`
    );
  }

  // Script-specific system fallbacks for locales the bundled SC-oriented CJK faces cover poorly.
  const LANG_CJK_FALLBACKS: Record<string, string> = {
    ja: '"Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", "Meiryo"',
    ko: '"Apple SD Gothic Neo", "Noto Sans CJK KR", "Malgun Gothic", "Source Han Sans KR"',
    "zh-TW":
      '"PingFang TC", "Hiragino Sans CNS", "Noto Sans CJK TC", "Source Han Sans TC", "Microsoft JhengHei"',
  };
  const withLangFallback = (stack: string, lang: string): string =>
    stack.replace(/,\s*(sans-serif|serif)\s*$/, `, ${LANG_CJK_FALLBACKS[lang]}, $1`);
  for (const [lang, fallback] of Object.entries(LANG_CJK_FALLBACKS)) {
    if (!fallback) continue;
    lines.push(
      `:root[lang=${JSON.stringify(lang)}] {\n  --folio-font-cjk: ${withLangFallback(defCjkStack, lang)};\n}`
    );
  }

  for (const entry of config.cjk) {
    lines.push(
      `:root[data-folio-font-cjk=${JSON.stringify(entry.id)}] {\n  --folio-font-cjk: ${entry.stack};\n}`
    );
    for (const lang of Object.keys(LANG_CJK_FALLBACKS)) {
      lines.push(
        `:root[lang=${JSON.stringify(lang)}][data-folio-font-cjk=${JSON.stringify(entry.id)}] {\n  --folio-font-cjk: ${withLangFallback(entry.stack, lang)};\n}`
      );
    }
    if (entry.fallbackStack) {
      lines.push(
        `:root[data-folio-font-cjk=${JSON.stringify(entry.id)}][data-folio-font-failed-cjk=${JSON.stringify(entry.id)}] {\n  --folio-font-cjk: ${entry.fallbackStack};\n}`
      );
      for (const lang of Object.keys(LANG_CJK_FALLBACKS)) {
        lines.push(
          `:root[lang=${JSON.stringify(lang)}][data-folio-font-cjk=${JSON.stringify(entry.id)}][data-folio-font-failed-cjk=${JSON.stringify(entry.id)}] {\n  --folio-font-cjk: ${withLangFallback(entry.fallbackStack, lang)};\n}`
        );
      }
    }
  }
  for (const entry of config.latin) {
    lines.push(
      `:root[data-folio-font-latin=${JSON.stringify(entry.id)}] {\n  --folio-font-latin: ${entry.stack};\n}`
    );
    if (entry.fallbackStack) {
      lines.push(
        `:root[data-folio-font-latin=${JSON.stringify(entry.id)}][data-folio-font-failed-latin=${JSON.stringify(entry.id)}] {\n  --folio-font-latin: ${entry.fallbackStack};\n}`
      );
    }
  }

  return lines.join("\n\n") + "\n";
}

export function resolveFontLabel(entry: FontChoice, lang?: string): string {
  if (lang && entry.translations) {
    if (entry.translations[lang]) return entry.translations[lang];
    const lower = lang.toLowerCase();
    const baseLang = lower.split("-")[0];
    for (const [k, v] of Object.entries(entry.translations)) {
      if (k.toLowerCase() === lower) return v;
    }
    for (const [k, v] of Object.entries(entry.translations)) {
      const kLower = k.toLowerCase();
      if (kLower === baseLang || kLower.startsWith(`${baseLang}-`)) {
        return v;
      }
    }
  }
  return entry.label;
}

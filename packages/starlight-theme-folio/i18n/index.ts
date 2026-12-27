import { en, type FolioTranslationKey } from "./en.js";
import { zhCN } from "./zh-cn.js";
import { zhTW } from "./zh-tw.js";
import { fr } from "./fr.js";
import { es } from "./es.js";
import { pt } from "./pt.js";
import { ru } from "./ru.js";
import { de } from "./de.js";
import { ja } from "./ja.js";
import { ko } from "./ko.js";

export type { FolioTranslationKey };
export { en, zhCN, zhTW, fr, es, pt, ru, de, ja, ko };

export const folioTranslations: Record<string, Record<string, string>> = {
  en,
  "zh-CN": zhCN,
  zh: zhCN,
  "zh-TW": zhTW,
  fr,
  es,
  pt,
  ru,
  de,
  ja,
  ko,
};

/**
 * Resolves a translation table for standalone injected routes (`/search`, `/print/...`, `/categories`)
 * that render outside Starlight's normal localized route middleware.
 */
export function getFolioLabels(lang?: string): Record<FolioTranslationKey, string> {
  const normalized = (lang ?? "en").toLowerCase();
  if (normalized === "zh-tw" || normalized === "zh-hant") return zhTW;
  if (normalized === "zh" || normalized.startsWith("zh-")) return zhCN;
  const table: Record<string, Record<FolioTranslationKey, string>> = {
    fr,
    es,
    pt,
    ru,
    de,
    ja,
    ko,
  };
  return table[normalized] ?? en;
}

/**
 * Helper for Starlight components using `Astro.locals.t` with safe fallback to `getFolioLabels`.
 */
export function folioT(
  locals: { t?: (key: string) => string; starlightRoute?: { lang?: string } } | undefined,
  key: FolioTranslationKey,
  fallbackLang?: string
): string {
  try {
    if (typeof locals?.t === "function") {
      const value = locals.t(key);
      if (value && value !== key) return value;
    }
  } catch {
    // Fall back to bundled dictionary when key is missing or rendered outside Starlight routes.
  }
  let lang = fallbackLang;
  if (!lang) {
    try {
      lang = locals?.starlightRoute?.lang;
    } catch {
      lang = undefined;
    }
  }
  return getFolioLabels(lang)[key];
}

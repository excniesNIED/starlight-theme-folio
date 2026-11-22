import { en, type FolioTranslationKey } from "./en.js";
import { zhCN } from "./zh-cn.js";

export type { FolioTranslationKey };
export { en, zhCN };

export const folioTranslations: Record<string, Record<string, string>> = {
  en,
  "zh-CN": zhCN,
  zh: zhCN,
};

/**
 * Resolves a translation table for standalone injected routes (`/search`, `/print/...`, `/categories`)
 * that render outside Starlight's normal localized route middleware.
 */
export function getFolioLabels(lang?: string): Record<FolioTranslationKey, string> {
  const normalized = (lang ?? "en").toLowerCase();
  if (normalized === "zh" || normalized.startsWith("zh-")) return zhCN;
  return en;
}

/**
 * Helper for Starlight components using `Astro.locals.t` with safe fallback to `getFolioLabels`.
 */
export function folioT(
  locals: { t?: (key: string) => string; starlightRoute?: { lang?: string } } | undefined,
  key: FolioTranslationKey
): string {
  try {
    if (typeof locals?.t === "function") {
      const value = locals.t(key);
      if (value && value !== key) return value;
    }
  } catch {
    // Fall back to bundled dictionary when key is missing in custom i18n setups.
  }
  return getFolioLabels(locals?.starlightRoute?.lang)[key];
}

import { createHash } from "node:crypto";
import type { APIRoute } from "astro";
import folioConfig from "virtual:starlight-theme-folio/config";
import {
  getSidebarFromConfig,
  starlightUserConfig,
} from "virtual:starlight-theme-folio/sidebar-nav";
import { buildSidebarJsonPayload } from "../lib/sidebar-data.js";

export const prerender = true;

export interface SidebarBuildPayload {
  /** Compact JSON string for `/sidebar-data.json`. */
  json: string;
  /** Full SHA-256 hex digest of `json` (used for cache-busting `?v=` and `ETag`). */
  version: string;
}

let cachedBuildPayload: SidebarBuildPayload | null = null;

/**
 * Builds (and caches in production) the compact full root/default sidebar payload
 * using Starlight's own `getSidebarFromConfig` over `virtual:starlight/user-config`
 * so group/link ordering and labels match SSR's sidebar tree by construction.
 */
export async function getSidebarBuildPayload(): Promise<SidebarBuildPayload> {
  if (cachedBuildPayload && !import.meta.env.DEV) return cachedBuildPayload;

  const locales = folioConfig.site.locales ?? {};
  const defaultLocale = folioConfig.site.defaultLocale || "root";
  // Matches Starlight's `slugToLocale`: unprefixed slugs map to `undefined` when a
  // root locale exists, otherwise to `defaultLocale` (falling back to `locale` for
  // non-English default locale keys where Starlight keys locales by config key).
  const locale = locales.root ? undefined : defaultLocale !== "root" ? defaultLocale : undefined;
  const fullSidebar = getSidebarFromConfig(
    starlightUserConfig.sidebar,
    "/__folio_sidebar_json__/",
    locale
  );

  const compact = buildSidebarJsonPayload(fullSidebar);
  const json = JSON.stringify(compact);
  const version = createHash("sha256").update(json).digest("hex");
  const payload: SidebarBuildPayload = { json, version };
  if (!import.meta.env.DEV) cachedBuildPayload = payload;
  return payload;
}

const CACHE_CONTROL = "public, max-age=3600, stale-while-revalidate=86400";

export const GET: APIRoute = async ({ request }) => {
  const { json, version } = await getSidebarBuildPayload();
  const etag = `"${version}"`;
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: etag,
        "Cache-Control": CACHE_CONTROL,
      },
    });
  }
  return new Response(json, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ETag: etag,
      "Cache-Control": CACHE_CONTROL,
    },
  });
};

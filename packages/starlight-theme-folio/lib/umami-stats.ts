/**
 * Deferred Umami tracking & footer counter runtime for Starlight Folio.
 *
 * Lifecycle & performance guarantees:
 * - Zero first-paint network cost: BOTH tracking script injection and Umami
 *   share-API stats queries are deferred until after `window.load` + browser
 *   idle (`requestIdleCallback`, with `setTimeout` fallback).
 * - Honors `localStorage.getItem("umami.disabled") === "1"` for BOTH script
 *   injection and stats API requests.
 * - Single `AbortController` + idle-handle lifecycle torn down cleanly on
 *   `astro:before-swap` and `pagehide`.
 * - Configurable TTL cache (memory + `sessionStorage`, default 60s) eliminates
 *   redundant 3-request bursts across View Transitions.
 * - 6s fetch timeout and Umami v2 (`{ value }`) / v3 (number) response
 *   compatibility, falling back cleanly to the stable `"—"` placeholder.
 */

type UmamiShareResponse = {
  shareId?: unknown;
  websiteId?: unknown;
  token?: unknown;
};

type UmamiStatsResponse = {
  pageviews?: unknown;
  visitors?: unknown;
};

interface CachedStats {
  pageviews: string;
  online: string;
  ts: number;
}

const ROOT_SELECTOR = "[data-folio-analytics]";
const PAGEVIEWS_SELECTOR = "[data-umami-pageviews]";
const ONLINE_SELECTOR = "[data-umami-online]";
const HOUR_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 6_000;
const IDLE_TIMEOUT_MS = 2_500;
const FALLBACK_DELAY_MS = 1_200;
const PLACEHOLDER = "—";
const CACHE_PREFIX = "folio-umami:";

const memoryCache = new Map<string, CachedStats>();
let lifecycleBound = false;
let cleanupCurrent: (() => void) | undefined;

export function isAnalyticsDisabled(): boolean {
  try {
    return window.localStorage.getItem("umami.disabled") === "1";
  } catch {
    return false;
  }
}

export function extractUmamiMetric(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (raw && typeof raw === "object" && "value" in raw) {
    const val = (raw as { value?: unknown }).value;
    if (typeof val === "number" && Number.isFinite(val)) return val;
  }
  return null;
}

export function formatCompactCount(value: unknown): string {
  const num = extractUmamiMetric(value);
  if (num === null) return "";
  if (num === 0) return "0";

  const suffixes = ["", "k", "m", "b", "t"];
  let scaled = Math.abs(num);
  let suffixIndex = 0;

  while (scaled >= 1000 && suffixIndex < suffixes.length - 1) {
    scaled /= 1000;
    suffixIndex += 1;
  }

  const decimalsForScaled = (n: number) => (n >= 100 ? 0 : n >= 10 ? 1 : 2);
  let decimals = decimalsForScaled(scaled);
  let rounded = Number(scaled.toFixed(decimals));

  if (rounded >= 1000 && suffixIndex < suffixes.length - 1) {
    scaled = rounded / 1000;
    suffixIndex += 1;
    decimals = decimalsForScaled(scaled);
    rounded = Number(scaled.toFixed(decimals));
  }

  let formatted = decimals
    ? rounded.toFixed(decimals).replace(/\.?0+$/, "")
    : String(Math.round(rounded));

  if (!formatted) formatted = "0";
  if (formatted.length > 4) formatted = String(Math.round(rounded));
  if (num < 0) formatted = `-${formatted}`;

  return `${formatted}${suffixes[suffixIndex]}`;
}

function readCache(key: string, ttlMs: number): CachedStats | null {
  if (ttlMs <= 0) return null;
  const now = Date.now();
  const mem = memoryCache.get(key);
  if (mem && now - mem.ts < ttlMs) return mem;

  try {
    const raw = window.sessionStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedStats>;
    if (
      typeof parsed.pageviews === "string" &&
      typeof parsed.online === "string" &&
      typeof parsed.ts === "number" &&
      now - parsed.ts < ttlMs
    ) {
      const entry: CachedStats = {
        pageviews: parsed.pageviews,
        online: parsed.online,
        ts: parsed.ts,
      };
      memoryCache.set(key, entry);
      return entry;
    }
  } catch {
    // Ignore storage read failures (private browsing / quota).
  }
  return null;
}

function writeCache(key: string, entry: CachedStats, ttlMs: number): void {
  if (ttlMs <= 0) return;
  memoryCache.set(key, entry);
  try {
    window.sessionStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage write failures.
  }
}

function parseScripts(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((s): s is string => typeof s === "string" && s.length > 0);
  } catch {
    return [];
  }
}

function injectTrackingScripts(scripts: string[], websiteId: string): void {
  if (scripts.length === 0 || isAnalyticsDisabled()) return;

  for (const src of scripts) {
    const alreadyPresent = Array.from(document.scripts).some(
      el => el.dataset.folioAnalyticsSrc === src || el.src === src
    );
    if (alreadyPresent) continue;

    const script = document.createElement("script");
    script.defer = true;
    script.src = src;
    script.dataset.folioAnalyticsSrc = src;
    if (websiteId) {
      script.dataset.websiteId = websiteId;
    }
    document.head.appendChild(script);
  }
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

async function fetchJson<T>(
  url: string,
  signal: AbortSignal,
  headers: HeadersInit = {}
): Promise<T> {
  const response = await fetch(url, { headers, signal });
  if (!response.ok) {
    throw new Error(`Umami request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

function scheduleAfterLoadAndIdle(task: () => void): () => void {
  let cancelled = false;
  let idleHandle: number | undefined;
  let timeoutHandle: number | undefined;

  const w = window as Window & {
    requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  const runTask = () => {
    if (cancelled) return;
    task();
  };

  const enqueueIdle = () => {
    if (cancelled) return;
    if (typeof w.requestIdleCallback === "function") {
      idleHandle = w.requestIdleCallback(runTask, { timeout: IDLE_TIMEOUT_MS });
    } else {
      timeoutHandle = window.setTimeout(runTask, FALLBACK_DELAY_MS);
    }
  };

  if (document.readyState === "complete") {
    enqueueIdle();
  } else {
    window.addEventListener("load", enqueueIdle, { once: true });
  }

  return () => {
    cancelled = true;
    window.removeEventListener("load", enqueueIdle);
    if (idleHandle !== undefined && typeof w.cancelIdleCallback === "function") {
      w.cancelIdleCallback(idleHandle);
      idleHandle = undefined;
    }
    if (timeoutHandle !== undefined) {
      window.clearTimeout(timeoutHandle);
      timeoutHandle = undefined;
    }
  };
}

export function mountFolioFooterAnalytics(root: HTMLElement): () => void {
  const analyticsOrigin = (root.dataset.analyticsOrigin ?? "").replace(/\/+$/, "");
  const shareSlug = (root.dataset.shareSlug ?? "").trim();
  const configuredWebsiteId = (root.dataset.websiteId ?? "").trim();
  const scripts = parseScripts(root.dataset.analyticsScripts);
  const ttlRaw = Number(root.dataset.cacheTtl);
  const cacheTtlMs = Number.isFinite(ttlRaw) ? Math.max(0, ttlRaw) : 60_000;

  const pageviewsEl = root.querySelector<HTMLElement>(PAGEVIEWS_SELECTOR);
  const onlineEl = root.querySelector<HTMLElement>(ONLINE_SELECTOR);

  if (isAnalyticsDisabled()) {
    root.dataset.analyticsState = "disabled";
    return () => {};
  }

  const controller = new AbortController();
  let fetchTimeoutId: number | undefined;

  const applyCounters = (viewsText: string, onlineText: string): void => {
    if (pageviewsEl) pageviewsEl.textContent = viewsText || PLACEHOLDER;
    if (onlineEl) onlineEl.textContent = onlineText || PLACEHOLDER;
  };

  const run = async () => {
    if (controller.signal.aborted || !root.isConnected) return;
    if (isAnalyticsDisabled()) {
      root.dataset.analyticsState = "disabled";
      return;
    }

    // 1. Inject configured tracking scripts (if websiteId is already known or scripts need none).
    if (scripts.length > 0 && (configuredWebsiteId || !shareSlug)) {
      injectTrackingScripts(scripts, configuredWebsiteId);
    }

    // 2. Fetch and populate footer stats when shareUrl is configured and counters exist.
    if (!pageviewsEl && !onlineEl) {
      root.dataset.analyticsState = "scripts-only";
      return;
    }

    if (!analyticsOrigin || !shareSlug) {
      applyCounters(PLACEHOLDER, PLACEHOLDER);
      root.dataset.analyticsState = "unconfigured";
      return;
    }

    const cacheKey = `${analyticsOrigin}|${shareSlug}|${configuredWebsiteId}`;
    const cached = readCache(cacheKey, cacheTtlMs);
    if (cached) {
      applyCounters(cached.pageviews, cached.online);
      root.dataset.analyticsState = "cached";
      return;
    }

    fetchTimeoutId = window.setTimeout(() => {
      controller.abort();
    }, FETCH_TIMEOUT_MS);

    try {
      const share = await fetchJson<UmamiShareResponse>(
        `${analyticsOrigin}/api/share/${encodeURIComponent(shareSlug)}`,
        controller.signal
      );

      const token = typeof share.token === "string" ? share.token : "";
      const shareId = typeof share.shareId === "string" ? share.shareId : "";
      const resolvedWebsiteId =
        configuredWebsiteId || (typeof share.websiteId === "string" ? share.websiteId : "");

      if (scripts.length > 0 && !configuredWebsiteId && resolvedWebsiteId) {
        injectTrackingScripts(scripts, resolvedWebsiteId);
      }

      if (!token || !shareId || !resolvedWebsiteId) {
        throw new Error("Invalid Umami share response");
      }

      const headers: HeadersInit = {
        "x-umami-share-token": token,
        "x-umami-share-context": JSON.stringify({ shareId, shareType: 1 }),
      };

      const now = Date.now();
      const hourAgo = now - HOUR_MS;

      const totalPromise = pageviewsEl
        ? fetchJson<UmamiStatsResponse>(
            `${analyticsOrigin}/api/websites/${encodeURIComponent(resolvedWebsiteId)}/stats?startAt=0&endAt=${now}`,
            controller.signal,
            headers
          )
        : Promise.resolve(null);

      const hourlyPromise = onlineEl
        ? fetchJson<UmamiStatsResponse>(
            `${analyticsOrigin}/api/websites/${encodeURIComponent(resolvedWebsiteId)}/stats?startAt=${hourAgo}&endAt=${now}`,
            controller.signal,
            headers
          )
        : Promise.resolve(null);

      const [totalResult, hourlyResult] = await Promise.allSettled([totalPromise, hourlyPromise]);

      if (controller.signal.aborted || !root.isConnected) return;

      const total = totalResult.status === "fulfilled" ? totalResult.value : null;
      const hourly = hourlyResult.status === "fulfilled" ? hourlyResult.value : null;

      const viewsText = formatCompactCount(total?.pageviews) || PLACEHOLDER;
      const onlineText = formatCompactCount(hourly?.visitors) || PLACEHOLDER;

      applyCounters(viewsText, onlineText);

      const hasAnyRealValue =
        (pageviewsEl && viewsText !== PLACEHOLDER) || (onlineEl && onlineText !== PLACEHOLDER);
      if (hasAnyRealValue) {
        writeCache(
          cacheKey,
          { pageviews: viewsText, online: onlineText, ts: Date.now() },
          cacheTtlMs
        );
        root.dataset.analyticsState = "loaded";
      } else {
        root.dataset.analyticsState = "unavailable";
      }
    } catch (error) {
      if (isAbortError(error) || controller.signal.aborted) {
        if (root.isConnected && !root.dataset.analyticsState) {
          applyCounters(PLACEHOLDER, PLACEHOLDER);
          root.dataset.analyticsState = "timeout";
        }
        return;
      }
      applyCounters(PLACEHOLDER, PLACEHOLDER);
      root.dataset.analyticsState = "error";
    } finally {
      if (fetchTimeoutId !== undefined) {
        window.clearTimeout(fetchTimeoutId);
        fetchTimeoutId = undefined;
      }
    }
  };

  const cancelSchedule = scheduleAfterLoadAndIdle(() => {
    void run();
  });

  return () => {
    cancelSchedule();
    if (fetchTimeoutId !== undefined) {
      window.clearTimeout(fetchTimeoutId);
      fetchTimeoutId = undefined;
    }
    controller.abort();
  };
}

export function initFolioFooterAnalytics(): void {
  const teardown = () => {
    cleanupCurrent?.();
    cleanupCurrent = undefined;
  };

  const mount = () => {
    teardown();
    const root = document.querySelector<HTMLElement>(ROOT_SELECTOR);
    if (root) {
      cleanupCurrent = mountFolioFooterAnalytics(root);
    }
  };

  if (!lifecycleBound) {
    lifecycleBound = true;
    document.addEventListener("astro:page-load", mount);
    document.addEventListener("astro:before-swap", teardown);
    window.addEventListener("pagehide", teardown);
  }

  mount();
}

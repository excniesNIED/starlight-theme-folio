/**
 * AudioPlayer client runtime (components/kit/AudioPlayer.astro).
 *
 * Capabilities:
 * - Fetches and caches audio as an in-memory Blob URL before playback (falls back to streaming on CORS failure)
 * - Playlist playback / prev / next / loop modes (list, one, none)
 * - Seek forward/back and draggable scrubber with hover time preview
 * - 0.1x–3.0x continuous rate slider + 0.5x preset chips in a viewport-clamped `position: fixed` popover
 * - Volume slider and mute persistence in localStorage (`folio-audio-*` keys)
 * - Runtime fallback probing for `"auto"` cover and LRC lyrics
 * - LRC sync highlight, bilingual translation, click-to-seek, manual-scroll protection; hides lyrics controls when none exist
 */

import { notifyPopoverOpen, registerPopover } from "../popover-manager.js";

export interface NormalizedAudioTrack {
  src: string;
  title: string;
  artist?: string;
  album?: string;
  duration?: string;
  /** string = explicit cover URL; "auto" = probe same-name image; false = always show music icon */
  cover: string | false;
  /** Inline LRC containing `[mm:ss`, external `.lrc` URL, `"auto"`, or `false` */
  lyrics: string | false;
}

export interface AudioPlayerConfig {
  variant: "full" | "compact";
  seekStep: number;
  loop: "list" | "one" | "none";
  defaultLyricsOpen: boolean;
  defaultPlaylistOpen: boolean;
  tracks: NormalizedAudioTrack[];
}

interface ParsedLyricLine {
  time: number;
  text: string;
  trans: string;
}

interface CacheEntry {
  status: "caching" | "cached";
  blobUrl?: string;
  promise?: Promise<{ url: string; cached: boolean }>;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const RATE_TICKS = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0] as const;
const RATE_MIN = 0.1;
const RATE_MAX = 3.0;
const STORAGE_RATE_KEY = "folio-audio-rate";
const STORAGE_VOL_KEY = "folio-audio-vol";
const STORAGE_MUTED_KEY = "folio-audio-muted";

const audioBlobCache = new Map<string, CacheEntry>();
const autoCoverCache = new Map<string, string | false>();
const autoLyricsCache = new Map<string, string>();
const activeAudios = new Set<HTMLAudioElement>();
const mountedFigures = new Set<HTMLElement>();
const instances = new WeakMap<HTMLElement, () => void>();
const audioElements = new WeakMap<HTMLElement, HTMLAudioElement>();

export function getAudioElement(figure: HTMLElement | null): HTMLAudioElement | null {
  return figure ? (audioElements.get(figure) ?? null) : null;
}

function readStorageNumber(key: string, fallback: number): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  } catch {
    return fallback;
  }
}

function readStorageString(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* ignore quota or privacy mode errors */
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function createUseSvg(href: string, className?: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  if (className) svg.setAttribute("class", className);
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", href);
  svg.appendChild(use);
  return svg;
}

function setButtonUseHref(button: HTMLElement, href: string): void {
  const use = button.querySelector("use");
  if (use) use.setAttribute("href", href);
}

function stripExtAndQuery(url: string): string | null {
  if (!url || url.startsWith("data:") || url.startsWith("blob:")) return null;
  const qIdx = url.search(/[?#]/);
  const clean = qIdx >= 0 ? url.slice(0, qIdx) : url;
  const dot = clean.lastIndexOf(".");
  const slash = clean.lastIndexOf("/");
  return dot > slash ? clean.slice(0, dot) : clean;
}

function probeImageUrl(url: string): Promise<boolean> {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

async function resolveCover(src: string, cover: string | false): Promise<string | null> {
  if (cover === false || cover === "") return null;
  if (cover !== "auto") return cover;
  const base = stripExtAndQuery(src);
  if (!base) return null;
  if (autoCoverCache.has(base)) {
    const cached = autoCoverCache.get(base);
    return cached ? cached : null;
  }
  for (const ext of [".webp", ".jpg", ".png"]) {
    const candidate = `${base}${ext}`;
    if (await probeImageUrl(candidate)) {
      autoCoverCache.set(base, candidate);
      return candidate;
    }
  }
  autoCoverCache.set(base, false);
  return null;
}

async function fetchLrcText(url: string): Promise<string> {
  try {
    const res = await fetch(url);
    if (!res.ok) return "";
    return await res.text();
  } catch {
    return "";
  }
}

async function resolveLyrics(src: string, lyrics: string | false): Promise<string> {
  if (lyrics === false || lyrics === "") return "";
  if (lyrics !== "auto") {
    if (/\[\d{1,2}:\d{2}/.test(lyrics)) return lyrics;
    return await fetchLrcText(lyrics);
  }
  const base = stripExtAndQuery(src);
  if (!base) return "";
  if (autoLyricsCache.has(base)) return autoLyricsCache.get(base) ?? "";
  for (const ext of [".lrc", ".txt"]) {
    const text = await fetchLrcText(`${base}${ext}`);
    if (text && /\[\d{1,2}:\d{2}/.test(text)) {
      autoLyricsCache.set(base, text);
      return text;
    }
  }
  autoLyricsCache.set(base, "");
  return "";
}

function parseLrc(lrcText: string): ParsedLyricLine[] {
  if (!lrcText) return [];
  const map = new Map<number, ParsedLyricLine>();
  const timeRe = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  for (const rawLine of lrcText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const times: number[] = [];
    let m: RegExpExecArray | null;
    timeRe.lastIndex = 0;
    while ((m = timeRe.exec(line)) !== null) {
      const min = Number.parseInt(m[1], 10);
      const sec = Number.parseInt(m[2], 10);
      const ms = Number.parseInt((m[3] || "0").padEnd(3, "0").slice(0, 3), 10);
      times.push(min * 60 + sec + ms / 1000);
    }
    if (!times.length) continue;
    const text = line.replace(timeRe, "").trim();
    if (!text) continue;
    for (const t of times) {
      const key = Math.round(t * 1000);
      const existing = map.get(key);
      if (!existing) {
        map.set(key, { time: t, text, trans: "" });
      } else {
        existing.trans = existing.trans ? `${existing.trans} · ${text}` : text;
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => a.time - b.time);
}

async function fastCacheAudio(
  src: string,
  onProgress?: (pct: number, state: "caching" | "cached" | "stream") => void
): Promise<{ url: string; cached: boolean }> {
  if (!src || src.startsWith("data:") || src.startsWith("blob:")) {
    onProgress?.(1, "cached");
    return { url: src, cached: true };
  }

  const hit = audioBlobCache.get(src);
  if (hit?.blobUrl) {
    onProgress?.(1, "cached");
    return { url: hit.blobUrl, cached: true };
  }
  if (hit?.promise) {
    return hit.promise;
  }

  const task = (async () => {
    try {
      onProgress?.(0, "caching");
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const total = Number(res.headers.get("content-length")) || 0;
      if (!res.body) {
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        audioBlobCache.set(src, { status: "cached", blobUrl });
        onProgress?.(1, "cached");
        return { url: blobUrl, cached: true };
      }

      const reader = res.body.getReader();
      const chunks: BlobPart[] = [];
      let loaded = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          loaded += value.byteLength;
          const pct = total > 0 ? Math.min(0.99, loaded / total) : Math.min(0.9, loaded / 262144);
          onProgress?.(pct, "caching");
        }
      }
      const mime = res.headers.get("content-type") || "audio/mpeg";
      const blobUrl = URL.createObjectURL(new Blob(chunks, { type: mime }));
      audioBlobCache.set(src, { status: "cached", blobUrl });
      onProgress?.(1, "cached");
      return { url: blobUrl, cached: true };
    } catch {
      audioBlobCache.delete(src);
      onProgress?.(0, "stream");
      return { url: src, cached: false };
    }
  })();

  audioBlobCache.set(src, { status: "caching", promise: task });
  return task;
}

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const s = Math.floor(sec);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function fmtRate(rate: number): string {
  const n = Math.round(rate * 100) / 100;
  return `${n}x`;
}

function mountSingleAudioPlayer(figure: HTMLElement): () => void {
  const cfgScript = figure.querySelector<HTMLScriptElement>("script[data-folio-audio-config]");
  if (!cfgScript) return () => {};

  let config: AudioPlayerConfig;
  try {
    config = JSON.parse(cfgScript.textContent || "{}") as AudioPlayerConfig;
  } catch {
    return () => {};
  }

  const tracks = Array.isArray(config.tracks) ? config.tracks : [];
  if (!tracks.length) return () => {};

  const data = figure.dataset;
  const labels = {
    defaultTitle: data.labelDefaultTitle || "Audio",
    play: data.labelPlay || "Play",
    pause: data.labelPause || "Pause",
    prev: data.labelPrev || "Previous track",
    next: data.labelNext || "Next track",
    mute: data.labelMute || "Mute",
    unmute: data.labelUnmute || "Unmute",
    rate: data.labelRate || "Playback speed",
    loop: data.labelLoop || "Loop mode",
    lyrics: data.labelLyrics || "Lyrics",
    playlist: data.labelPlaylist || "Playlist",
    volume: data.labelVolume || "Volume",
    seek: data.labelSeek || "Playback position",
    resync: data.labelResync || "Sync to current line",
  };
  const iconHrefs = {
    music: data.iconMusic || "",
    play: data.iconPlay || "",
    pause: data.iconPause || "",
    volHigh: data.iconVolHigh || "",
    volLow: data.iconVolLow || "",
    volMute: data.iconVolMute || "",
    loopList: data.iconLoop || "",
    loopOne: data.iconLoopOne || "",
  };

  const seekStep = config.seekStep || 10;
  const isCompact = config.variant === "compact";

  let currentIdx = 0;
  let rate = Math.max(RATE_MIN, Math.min(RATE_MAX, readStorageNumber(STORAGE_RATE_KEY, 1)));
  let volume = Math.max(0, Math.min(1, readStorageNumber(STORAGE_VOL_KEY, 0.8)));
  let muted = readStorageString(STORAGE_MUTED_KEY) === "1";
  let loopMode: "list" | "one" | "none" = config.loop ?? "list";
  let showLyrics = Boolean(config.defaultLyricsOpen);
  let showPlaylist = Boolean(config.defaultPlaylistOpen);
  let parsedLyrics: ParsedLyricLine[] = [];
  let activeLyricIdx = -1;
  let userScrollingLyrics = false;
  let scrollReleaseTimer = 0;
  let loadSerial = 0;
  let destroyed = false;

  const audio = new Audio();
  audio.preload = "metadata";
  audio.volume = volume;
  audio.muted = muted;
  audio.defaultPlaybackRate = rate;
  audio.playbackRate = rate;
  activeAudios.add(audio);
  mountedFigures.add(figure);
  audioElements.set(figure, audio);

  const elPlay = figure.querySelector<HTMLButtonElement>("[data-folio-audio-play]");
  const elBack = figure.querySelector<HTMLButtonElement>("[data-folio-audio-back]");
  const elFwd = figure.querySelector<HTMLButtonElement>("[data-folio-audio-fwd]");
  const elPrev = figure.querySelector<HTMLButtonElement>("[data-folio-audio-prev]");
  const elNext = figure.querySelector<HTMLButtonElement>("[data-folio-audio-next]");
  const elLoop = figure.querySelector<HTMLButtonElement>("[data-folio-audio-loop]");
  const elLoopLabel = figure.querySelector<HTMLElement>("[data-folio-audio-loop-label]");
  const elCover = figure.querySelector<HTMLElement>("[data-folio-audio-cover]");
  const elTitle = figure.querySelector<HTMLElement>("[data-folio-audio-title]");
  const elSub = figure.querySelector<HTMLElement>("[data-folio-audio-subtitle]");
  const elIdxPill = figure.querySelector<HTMLElement>("[data-folio-audio-index]");
  const elPeek = figure.querySelector<HTMLElement>("[data-folio-audio-lyric-peek]");
  const elCur = figure.querySelector<HTMLElement>("[data-folio-audio-cur]");
  const elDur = figure.querySelector<HTMLElement>("[data-folio-audio-dur]");
  const elScrub = figure.querySelector<HTMLElement>("[data-folio-audio-scrubber]");
  const elFill = figure.querySelector<HTMLElement>("[data-folio-audio-fill]");
  const elThumb = figure.querySelector<HTMLElement>("[data-folio-audio-thumb]");
  const elBuf = figure.querySelector<HTMLElement>("[data-folio-audio-buffered]");
  const elTip = figure.querySelector<HTMLElement>("[data-folio-audio-tip]");
  const elMute = figure.querySelector<HTMLButtonElement>("[data-folio-audio-mute]");
  const elVol = figure.querySelector<HTMLInputElement>("[data-folio-audio-vol]");
  const elRateBtn = figure.querySelector<HTMLButtonElement>("[data-folio-audio-rate-btn]");
  const elLyricsToggle = figure.querySelector<HTMLButtonElement>(
    "[data-folio-audio-lyrics-toggle]"
  );
  const elLyricsPanel = figure.querySelector<HTMLElement>("[data-folio-audio-lyrics-panel]");
  const elLyricsBox = figure.querySelector<HTMLElement>("[data-folio-audio-lyrics-box]");
  const elResync = figure.querySelector<HTMLButtonElement>("[data-folio-audio-resync]");
  const elListToggle = figure.querySelector<HTMLButtonElement>("[data-folio-audio-list-toggle]");
  const elListLabel = figure.querySelector<HTMLElement>("[data-folio-audio-list-label]");
  const elListPanel = figure.querySelector<HTMLElement>("[data-folio-audio-list-panel]");
  const elPlaylist = figure.querySelector<HTMLElement>("[data-folio-audio-playlist]");

  if (
    !elPlay ||
    !elBack ||
    !elFwd ||
    !elCover ||
    !elCur ||
    !elDur ||
    !elScrub ||
    !elFill ||
    !elThumb ||
    !elBuf ||
    !elTip ||
    !elMute ||
    !elVol ||
    !elRateBtn ||
    !elLyricsToggle ||
    !elLyricsPanel ||
    !elLyricsBox
  ) {
    activeAudios.delete(audio);
    mountedFigures.delete(figure);
    audioElements.delete(figure);
    return () => {};
  }

  // Apply localizable labels to SSR elements that use English fallbacks.
  elScrub.setAttribute("aria-label", labels.seek);
  elVol.setAttribute("aria-label", labels.volume);
  if (elResync) elResync.textContent = labels.resync;
  if (elListLabel) elListLabel.textContent = `${labels.playlist} (${tracks.length})`;

  // Fixed rate popover mounted on <body> to escape any ancestor overflow clipping.
  const ratePopover = document.createElement("div");
  ratePopover.className = "folio-audio__rate-popover not-content";
  ratePopover.hidden = true;
  ratePopover.setAttribute("role", "dialog");
  ratePopover.setAttribute("aria-label", labels.rate);
  ratePopover.setAttribute("data-folio-popover", "");

  const rateHead = document.createElement("div");
  rateHead.className = "folio-audio__rate-pop-head";
  const rateHeadLabel = document.createElement("span");
  rateHeadLabel.textContent = labels.rate;
  const rateVal = document.createElement("span");
  rateVal.className = "folio-audio__rate-pop-val";
  rateVal.textContent = fmtRate(rate);
  rateHead.append(rateHeadLabel, rateVal);

  const rateSlider = document.createElement("input");
  rateSlider.type = "range";
  rateSlider.className = "folio-audio__range-input folio-audio__rate-range";
  rateSlider.min = String(RATE_MIN);
  rateSlider.max = String(RATE_MAX);
  rateSlider.step = "0.01";
  rateSlider.value = String(rate);
  rateSlider.setAttribute("aria-label", labels.rate);

  const rateTicks = document.createElement("div");
  rateTicks.className = "folio-audio__rate-ticks";
  rateTicks.setAttribute("role", "radiogroup");
  rateTicks.setAttribute("aria-label", labels.rate);

  ratePopover.append(rateHead, rateSlider, rateTicks);
  document.body.appendChild(ratePopover);

  const applyRate = (newRate: number, persist: boolean) => {
    rate = Math.max(RATE_MIN, Math.min(RATE_MAX, Math.round(newRate * 100) / 100));
    audio.defaultPlaybackRate = rate;
    try {
      audio.playbackRate = rate;
    } catch {
      /* ignore unsupported browser bounds */
    }
    if (persist) writeStorage(STORAGE_RATE_KEY, String(rate));
    const label = fmtRate(rate);
    elRateBtn.textContent = label;
    rateVal.textContent = label;
    rateSlider.value = String(rate);
    const pct = ((rate - RATE_MIN) / (RATE_MAX - RATE_MIN)) * 100;
    rateSlider.style.setProperty("--range-pct", `${pct.toFixed(2)}%`);
    rateTicks.querySelectorAll<HTMLButtonElement>(".folio-audio__rate-tick").forEach((chip, i) => {
      chip.setAttribute("aria-checked", String(Math.abs(RATE_TICKS[i] - rate) < 0.005));
    });
  };

  RATE_TICKS.forEach(p => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "folio-audio__rate-tick";
    chip.setAttribute("role", "radio");
    chip.textContent = `${p}x`;
    chip.addEventListener("click", () => applyRate(p, true));
    rateTicks.appendChild(chip);
  });

  const positionRatePopover = () => {
    if (ratePopover.hidden) return;
    const rect = elRateBtn.getBoundingClientRect();
    const popRect = ratePopover.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const margin = 8;
    const gap = 6;
    const popH = popRect.height || 150;
    const popW = popRect.width || Math.min(376, vw - margin * 2);

    const spaceAbove = rect.top - gap - margin;
    const spaceBelow = vh - rect.bottom - gap - margin;
    let top: number;
    if (popH > spaceBelow && spaceAbove >= spaceBelow) {
      top = Math.max(margin, rect.top - gap - popH);
    } else {
      top = Math.min(Math.max(margin, vh - margin - popH), rect.bottom + gap);
    }

    let left = rect.right - popW;
    if (left < margin) left = margin;
    if (left + popW > vw - margin) left = Math.max(margin, vw - margin - popW);

    ratePopover.style.top = `${Math.round(top)}px`;
    ratePopover.style.left = `${Math.round(left)}px`;
  };

  const closeRatePopover = (restoreFocus = false) => {
    if (ratePopover.hidden) return;
    ratePopover.hidden = true;
    elRateBtn.setAttribute("aria-expanded", "false");
    if (restoreFocus && elRateBtn.isConnected) elRateBtn.focus();
  };

  const unregisterPopover = registerPopover({
    root: ratePopover,
    menu: ratePopover,
    close: restoreFocus => closeRatePopover(Boolean(restoreFocus)),
  });

  const onRateSliderInput = () => applyRate(Number(rateSlider.value), true);
  const onRateBtnClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (ratePopover.hidden) {
      notifyPopoverOpen(ratePopover);
      ratePopover.hidden = false;
      elRateBtn.setAttribute("aria-expanded", "true");
      positionRatePopover();
    } else {
      closeRatePopover(false);
    }
  };
  const onPopoverClick = (e: MouseEvent) => e.stopPropagation();
  const onDocClick = (e: MouseEvent) => {
    if (!(e.target instanceof Node) || !ratePopover.contains(e.target)) {
      closeRatePopover(false);
    }
  };
  const onViewportMove = () => positionRatePopover();
  const onDocKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !ratePopover.hidden) {
      e.preventDefault();
      closeRatePopover(true);
    }
  };

  rateSlider.addEventListener("input", onRateSliderInput);
  elRateBtn.addEventListener("click", onRateBtnClick);
  ratePopover.addEventListener("click", onPopoverClick);
  document.addEventListener("click", onDocClick);
  window.addEventListener("scroll", onViewportMove, { passive: true });
  window.addEventListener("resize", onViewportMove);
  document.addEventListener("keydown", onDocKeyDown);

  const updateCacheVisual = (pct: number, state: "idle" | "caching" | "cached" | "stream") => {
    if (state === "caching") {
      elBuf.style.width = `${Math.round(pct * 100)}%`;
      elPlay.dataset.folioCaching = "true";
    } else if (state === "cached") {
      elBuf.style.width = "100%";
      delete elPlay.dataset.folioCaching;
    } else {
      elBuf.style.width = "0%";
      delete elPlay.dataset.folioCaching;
    }
  };

  const createBadge = (): HTMLSpanElement => {
    const badge = document.createElement("span");
    badge.className = "folio-audio__cover-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.append(
      document.createElement("i"),
      document.createElement("i"),
      document.createElement("i")
    );
    return badge;
  };

  const renderCoverIcon = () => {
    elCover.replaceChildren(createUseSvg(iconHrefs.music, "folio-audio__cover-icon"));
    if (!isCompact) elCover.appendChild(createBadge());
  };

  const renderCover = (coverUrl: string | null, titleText: string) => {
    elCover.textContent = "";
    if (coverUrl) {
      const img = document.createElement("img");
      img.src = coverUrl;
      img.alt = titleText || labels.defaultTitle;
      img.addEventListener("error", () => renderCoverIcon(), { once: true });
      elCover.appendChild(img);
      if (!isCompact) elCover.appendChild(createBadge());
    } else {
      renderCoverIcon();
    }
  };

  const renderVolumeUI = () => {
    const eff = muted ? 0 : volume;
    elVol.value = String(eff);
    elVol.style.setProperty("--range-pct", `${Math.round(eff * 100)}%`);
    setButtonUseHref(
      elMute,
      eff === 0 ? iconHrefs.volMute : eff < 0.5 ? iconHrefs.volLow : iconHrefs.volHigh
    );
    elMute.setAttribute("aria-label", eff === 0 ? labels.unmute : labels.mute);
    elMute.title = eff === 0 ? labels.unmute : labels.mute;
    elMute.setAttribute("aria-pressed", String(muted || volume === 0));
  };

  const renderLoopUI = () => {
    const modeShort = loopMode === "one" ? "1" : loopMode === "list" ? labels.playlist : "Off";
    const modeLabel = `${labels.loop}: ${modeShort}`;
    if (elLoop) {
      setButtonUseHref(elLoop, loopMode === "one" ? iconHrefs.loopOne : iconHrefs.loopList);
      elLoop.setAttribute("aria-pressed", String(loopMode !== "none"));
      elLoop.title = modeLabel;
      elLoop.setAttribute("aria-label", labels.loop);
    }
    if (elLoopLabel) elLoopLabel.textContent = modeLabel;
  };

  const updateProgressUI = (overridePct?: number) => {
    const dur = audio.duration || 0;
    const pct =
      typeof overridePct === "number"
        ? Math.max(0, Math.min(1, overridePct))
        : dur > 0
          ? audio.currentTime / dur
          : 0;
    const pctStr = `${(pct * 100).toFixed(3)}%`;
    elFill.style.width = pctStr;
    elThumb.style.left = pctStr;
    elCur.textContent = fmtTime(typeof overridePct === "number" ? pct * dur : audio.currentTime);
    elDur.textContent = fmtTime(dur);
    elScrub.setAttribute("aria-valuenow", String(Math.round(pct * 100)));
  };

  const syncLyricHighlight = (forceCenter = false) => {
    if (!parsedLyrics.length) return;
    const ct = audio.currentTime;
    let found = -1;
    for (let i = 0; i < parsedLyrics.length; i += 1) {
      if (ct + 0.08 >= parsedLyrics[i].time) found = i;
      else break;
    }
    if (found !== activeLyricIdx || forceCenter) {
      const prevEl = elLyricsBox.querySelector(".folio-audio__lyric-line.is-active");
      if (prevEl) prevEl.classList.remove("is-active");
      activeLyricIdx = found;
      if (elPeek) {
        elPeek.textContent =
          found >= 0
            ? `♪ ${parsedLyrics[found].text}`
            : parsedLyrics[0]?.text
              ? `♪ ${parsedLyrics[0].text}`
              : "";
      }
      if (found >= 0) {
        const curEl = elLyricsBox.querySelector<HTMLElement>(
          `.folio-audio__lyric-line[data-folio-idx="${found}"]`
        );
        if (curEl) {
          curEl.classList.add("is-active");
          if (!userScrollingLyrics || forceCenter) {
            const targetTop =
              curEl.offsetTop - elLyricsBox.clientHeight / 2 + curEl.clientHeight / 2;
            elLyricsBox.scrollTo({
              top: Math.max(0, targetTop),
              behavior: prefersReducedMotion() ? "auto" : "smooth",
            });
          }
        }
      }
    }
  };

  const ensurePlayReady = async (): Promise<boolean> => {
    const t = tracks[currentIdx];
    const serial = loadSerial;
    const hit = audioBlobCache.get(t.src);
    if (hit?.blobUrl && audio.src === hit.blobUrl) return true;
    const res = await fastCacheAudio(t.src, (pct, state) => {
      if (!destroyed && serial === loadSerial) updateCacheVisual(pct, state);
    });
    if (destroyed || serial !== loadSerial) return false;
    if (audio.src !== res.url) {
      audio.src = res.url;
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;
      await new Promise<void>(resolve => {
        if (audio.readyState >= 1) {
          resolve();
          return;
        }
        audio.addEventListener("loadedmetadata", () => resolve(), { once: true });
        audio.addEventListener("error", () => resolve(), { once: true });
      });
    }
    return !destroyed && serial === loadSerial;
  };

  const playCurrent = async () => {
    activeAudios.forEach(other => {
      if (other !== audio && !other.paused) other.pause();
    });
    const ok = await ensurePlayReady();
    if (!ok || destroyed) return;
    audio.defaultPlaybackRate = rate;
    try {
      audio.playbackRate = rate;
    } catch {
      /* ignore */
    }
    audio.play().catch(() => {});
  };

  const renderLyricsList = () => {
    elLyricsBox.textContent = "";
    activeLyricIdx = -1;
    const hasLyrics = parsedLyrics.length > 0;
    elLyricsToggle.hidden = !hasLyrics;
    if (!hasLyrics) {
      elLyricsPanel.hidden = true;
      if (elPeek) {
        elPeek.hidden = true;
        elPeek.textContent = "";
      }
      return;
    }
    elLyricsPanel.hidden = !showLyrics;
    elLyricsToggle.setAttribute("aria-pressed", String(showLyrics));
    if (elPeek) elPeek.hidden = false;

    parsedLyrics.forEach((line, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "folio-audio__lyric-line";
      btn.dataset.folioIdx = String(idx);

      const tsSpan = document.createElement("span");
      tsSpan.className = "folio-audio__lyric-ts";
      tsSpan.textContent = fmtTime(line.time);

      const textWrap = document.createElement("span");
      textWrap.className = "folio-audio__lyric-text";
      const mainSpan = document.createElement("span");
      mainSpan.textContent = line.text;
      textWrap.appendChild(mainSpan);
      if (line.trans) {
        const transSpan = document.createElement("span");
        transSpan.className = "folio-audio__lyric-trans";
        transSpan.textContent = line.trans;
        textWrap.appendChild(transSpan);
      }

      btn.append(tsSpan, textWrap);
      btn.addEventListener("click", async () => {
        await ensurePlayReady();
        if (destroyed) return;
        audio.currentTime = line.time + 0.01;
        if (audio.paused) void playCurrent();
      });
      elLyricsBox.appendChild(btn);
    });
  };

  const renderPlaylist = async (serial: number) => {
    if (!elPlaylist) return;
    const resolvedCovers = await Promise.all(tracks.map(t => resolveCover(t.src, t.cover)));
    if (destroyed || serial !== loadSerial || !elPlaylist.isConnected) return;
    elPlaylist.textContent = "";
    tracks.forEach((t, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `folio-audio__track-item${i === currentIdx ? " is-current" : ""}`;

      const numSpan = document.createElement("span");
      numSpan.className = "folio-audio__track-num";
      numSpan.textContent = String(i + 1);

      const thumbSpan = document.createElement("span");
      thumbSpan.className = "folio-audio__track-thumb";
      const cUrl = resolvedCovers[i];
      if (cUrl) {
        const img = document.createElement("img");
        img.src = cUrl;
        img.alt = "";
        img.addEventListener(
          "error",
          () => {
            thumbSpan.replaceChildren(createUseSvg(iconHrefs.music));
          },
          { once: true }
        );
        thumbSpan.appendChild(img);
      } else {
        thumbSpan.appendChild(createUseSvg(iconHrefs.music));
      }

      const infoSpan = document.createElement("span");
      infoSpan.className = "folio-audio__track-info";
      const nameSpan = document.createElement("span");
      nameSpan.className = "folio-audio__track-name";
      nameSpan.textContent = t.title;
      const artistSpan = document.createElement("span");
      artistSpan.className = "folio-audio__track-artist";
      artistSpan.textContent = t.artist || labels.defaultTitle;
      infoSpan.append(nameSpan, artistSpan);

      const durSpan = document.createElement("span");
      durSpan.className = "folio-audio__track-dur";
      durSpan.textContent = t.duration || "";

      btn.append(numSpan, thumbSpan, infoSpan, durSpan);
      btn.addEventListener("click", () => void loadTrack(i, true));
      elPlaylist.appendChild(btn);
    });
  };

  const loadTrack = async (idx: number, autoPlay = false) => {
    loadSerial += 1;
    const serial = loadSerial;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    currentIdx = (idx + tracks.length) % tracks.length;
    const t = tracks[currentIdx];
    figure.dispatchEvent(
      new CustomEvent("folio:audio-track", {
        bubbles: true,
        detail: { index: currentIdx, track: t },
      })
    );

    if (elTitle) elTitle.textContent = t.title;
    if (elSub) {
      const subText = [t.artist, t.album].filter(Boolean).join(" · ");
      elSub.textContent = subText;
      elSub.hidden = !subText;
    }
    if (elIdxPill) {
      elIdxPill.textContent = tracks.length > 1 ? `${currentIdx + 1} / ${tracks.length}` : "1";
    }

    const cached = audioBlobCache.get(t.src);
    updateCacheVisual(cached?.blobUrl ? 1 : 0, cached?.blobUrl ? "cached" : "idle");
    updateProgressUI(0);

    const [resolvedCover, resolvedLrc] = await Promise.all([
      resolveCover(t.src, t.cover),
      resolveLyrics(t.src, t.lyrics),
    ]);
    if (destroyed || serial !== loadSerial) return;

    renderCover(resolvedCover, t.title);
    parsedLyrics = parseLrc(resolvedLrc);
    renderLyricsList();
    void renderPlaylist(serial);
    syncLyricHighlight(true);

    if (autoPlay) void playCurrent();
  };

  const pauseAutoScroll = () => {
    userScrollingLyrics = true;
    if (elResync) elResync.hidden = false;
    window.clearTimeout(scrollReleaseTimer);
    scrollReleaseTimer = window.setTimeout(() => {
      userScrollingLyrics = false;
      if (elResync) elResync.hidden = true;
    }, 3200);
  };

  const onResyncClick = () => {
    userScrollingLyrics = false;
    if (elResync) elResync.hidden = true;
    syncLyricHighlight(true);
  };

  elLyricsBox.addEventListener("wheel", pauseAutoScroll, { passive: true });
  elLyricsBox.addEventListener("touchmove", pauseAutoScroll, { passive: true });
  elResync?.addEventListener("click", onResyncClick);

  elPlay.addEventListener("click", () => {
    if (audio.paused) void playCurrent();
    else audio.pause();
  });

  elBack.addEventListener("click", async () => {
    await ensurePlayReady();
    if (destroyed) return;
    audio.currentTime = Math.max(0, audio.currentTime - seekStep);
    updateProgressUI();
    syncLyricHighlight();
  });

  elFwd.addEventListener("click", async () => {
    await ensurePlayReady();
    if (destroyed) return;
    const dur = audio.duration || 0;
    audio.currentTime = dur
      ? Math.min(dur, audio.currentTime + seekStep)
      : audio.currentTime + seekStep;
    updateProgressUI();
    syncLyricHighlight();
  });

  if (elPrev) elPrev.addEventListener("click", () => void loadTrack(currentIdx - 1, !audio.paused));
  if (elNext) elNext.addEventListener("click", () => void loadTrack(currentIdx + 1, !audio.paused));

  if (elLoop) {
    elLoop.addEventListener("click", () => {
      loopMode = loopMode === "list" ? "one" : loopMode === "one" ? "none" : "list";
      renderLoopUI();
    });
  }

  elMute.addEventListener("click", () => {
    muted = !muted;
    if (!muted && volume === 0) volume = 0.6;
    audio.muted = muted;
    audio.volume = volume;
    writeStorage(STORAGE_MUTED_KEY, muted ? "1" : "0");
    writeStorage(STORAGE_VOL_KEY, String(volume));
    renderVolumeUI();
  });

  elVol.addEventListener("input", () => {
    volume = Number(elVol.value);
    muted = volume === 0;
    audio.volume = volume;
    audio.muted = muted;
    writeStorage(STORAGE_VOL_KEY, String(volume));
    writeStorage(STORAGE_MUTED_KEY, muted ? "1" : "0");
    renderVolumeUI();
  });

  elLyricsToggle.addEventListener("click", () => {
    showLyrics = !showLyrics;
    elLyricsPanel.hidden = !showLyrics;
    elLyricsToggle.setAttribute("aria-pressed", String(showLyrics));
    if (showLyrics) syncLyricHighlight(true);
  });

  if (elListToggle && elListPanel) {
    elListToggle.addEventListener("click", () => {
      showPlaylist = !showPlaylist;
      elListPanel.hidden = !showPlaylist;
      elListToggle.setAttribute("aria-pressed", String(showPlaylist));
    });
  }

  let dragging = false;
  const pctFromEvent = (e: PointerEvent) => {
    const rect = elScrub.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1)));
  };

  elScrub.addEventListener("pointermove", e => {
    const pct = pctFromEvent(e);
    elTip.style.left = `${pct * 100}%`;
    elTip.textContent = fmtTime(pct * (audio.duration || 0));
    if (dragging) updateProgressUI(pct);
  });

  elScrub.addEventListener("pointerdown", e => {
    dragging = true;
    elScrub.dataset.folioDragging = "true";
    elScrub.setPointerCapture(e.pointerId);
    updateProgressUI(pctFromEvent(e));
  });

  elScrub.addEventListener("pointerup", async e => {
    if (!dragging) return;
    dragging = false;
    delete elScrub.dataset.folioDragging;
    const pct = pctFromEvent(e);
    await ensurePlayReady();
    if (destroyed) return;
    if (audio.duration) audio.currentTime = pct * audio.duration;
    updateProgressUI();
    syncLyricHighlight();
  });

  elScrub.addEventListener("keydown", async e => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      await ensurePlayReady();
      if (destroyed) return;
      audio.currentTime = Math.max(0, audio.currentTime - seekStep);
      updateProgressUI();
      syncLyricHighlight();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      await ensurePlayReady();
      if (destroyed) return;
      audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + seekStep);
      updateProgressUI();
      syncLyricHighlight();
    }
  });

  audio.addEventListener("play", () => {
    activeAudios.forEach(other => {
      if (other !== audio && !other.paused) other.pause();
    });
    figure.dataset.folioPlaying = "true";
    setButtonUseHref(elPlay, iconHrefs.pause);
    elPlay.setAttribute("aria-label", labels.pause);
    elPlay.title = labels.pause;
  });

  audio.addEventListener("pause", () => {
    figure.dataset.folioPlaying = "false";
    setButtonUseHref(elPlay, iconHrefs.play);
    elPlay.setAttribute("aria-label", labels.play);
    elPlay.title = labels.play;
  });

  audio.addEventListener("loadedmetadata", () => updateProgressUI());
  audio.addEventListener("timeupdate", () => {
    if (!dragging) updateProgressUI();
    syncLyricHighlight();
  });
  audio.addEventListener("ended", () => {
    if (loopMode === "one") {
      audio.currentTime = 0;
      void playCurrent();
    } else if (loopMode === "list" && tracks.length > 1) {
      void loadTrack(currentIdx + 1, true);
    } else if (currentIdx + 1 < tracks.length) {
      void loadTrack(currentIdx + 1, true);
    }
  });

  const onExternalSelect = (e: Event) => {
    const detail = (e as CustomEvent<{ index?: number; autoPlay?: boolean }>).detail;
    if (typeof detail?.index !== "number" || !Number.isFinite(detail.index)) return;
    void loadTrack(detail.index, Boolean(detail.autoPlay));
  };

  const onExternalSeek = async (e: Event) => {
    const detail = (e as CustomEvent<{ time?: number; autoPlay?: boolean }>).detail;
    if (typeof detail?.time !== "number" || !Number.isFinite(detail.time)) return;
    const ok = await ensurePlayReady();
    if (!ok || destroyed) return;
    const dur = audio.duration || 0;
    audio.currentTime = dur ? Math.max(0, Math.min(dur, detail.time)) : Math.max(0, detail.time);
    updateProgressUI();
    syncLyricHighlight();
    if (detail.autoPlay && audio.paused) void playCurrent();
  };

  figure.addEventListener("folio:audio-select", onExternalSelect);
  figure.addEventListener("folio:audio-seek", onExternalSeek);

  applyRate(rate, false);
  renderVolumeUI();
  renderLoopUI();
  void loadTrack(0, false);

  return () => {
    destroyed = true;
    window.clearTimeout(scrollReleaseTimer);
    audio.pause();
    audio.removeAttribute("src");
    try {
      audio.load();
    } catch {
      /* ignore teardown load errors */
    }
    activeAudios.delete(audio);
    mountedFigures.delete(figure);
    audioElements.delete(figure);
    unregisterPopover();
    figure.removeEventListener("folio:audio-select", onExternalSelect);
    figure.removeEventListener("folio:audio-seek", onExternalSeek);
    elLyricsBox.removeEventListener("wheel", pauseAutoScroll);
    elLyricsBox.removeEventListener("touchmove", pauseAutoScroll);
    elResync?.removeEventListener("click", onResyncClick);
    rateSlider.removeEventListener("input", onRateSliderInput);
    elRateBtn.removeEventListener("click", onRateBtnClick);
    ratePopover.removeEventListener("click", onPopoverClick);
    document.removeEventListener("click", onDocClick);
    window.removeEventListener("scroll", onViewportMove);
    window.removeEventListener("resize", onViewportMove);
    document.removeEventListener("keydown", onDocKeyDown);
    ratePopover.remove();
  };
}

/** Initializes all `<figure data-folio-audio>` players in the document (idempotent). */
export function initAudioPlayers(): void {
  document.querySelectorAll<HTMLElement>("[data-folio-audio]").forEach(figure => {
    if (instances.has(figure)) return;
    instances.set(figure, mountSingleAudioPlayer(figure));
  });
}

/** Tears down players, timers, and body-level rate popovers before view transitions. */
export function destroyAudioPlayers(): void {
  for (const figure of Array.from(mountedFigures)) {
    const cleanup = instances.get(figure);
    if (cleanup) cleanup();
    instances.delete(figure);
    mountedFigures.delete(figure);
  }
}

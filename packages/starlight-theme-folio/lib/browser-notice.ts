/**
 * Client dialog controller for Folio's legacy-browser and in-app WebView notice.
 *
 * All labels are read from `data-label-*` attributes rendered by
 * `components/BrowserNotice.astro` (with English fallbacks); icon SVGs are cloned
 * from `<template data-folio-browser-icon="...">` sprite references so no string
 * markup or user-supplied HTML is ever injected.
 */
import { detectBrowser, type BrowserInfo } from "./browser-detector.js";
import { browserDownloadNote, browserDownloads } from "./browser-downloads.js";

export type FolioBrowserNoticeKind = "in-app" | "outdated";

export interface FolioUaRisk {
  kind: FolioBrowserNoticeKind;
  info: BrowserInfo;
  appLabel?: string;
}

const IGNORE_PREFIX = "folio-ua-risk-ignored:";
const DIALOG_SELECTOR = "dialog[data-folio-browser-dialog]";
const BACKDROP_SELECTOR = "[data-folio-browser-backdrop]";

const IN_APP_RULES: ReadonlyArray<{ pattern: RegExp; name: string }> = [
  { pattern: /MicroMessenger/i, name: "WeChat" },
  { pattern: /\bQQ\/|QQTheme|\bTIM\/|MQQBrowser.*TBS\//i, name: "QQ / TIM" },
  { pattern: /BiliApp|bilibili/i, name: "Bilibili" },
  { pattern: /Weibo|__weibo__/i, name: "Weibo" },
  { pattern: /DingTalk/i, name: "DingTalk" },
  { pattern: /Feishu|Lark/i, name: "Lark / Feishu" },
  { pattern: /baiduboxapp/i, name: "Baidu App" },
  { pattern: /BytedanceWebview|NewsArticle|ToutiaoMicroApp/i, name: "Douyin / Toutiao" },
  { pattern: /AlipayClient/i, name: "Alipay" },
];

const sessionDismissed = new Set<FolioBrowserNoticeKind>();
const rootCleanups = new WeakMap<HTMLElement, () => void>();

function isPrintPath(pathname: string): boolean {
  return pathname.startsWith("/print/") || pathname.includes("/print/");
}

/** Detect in-app WebView wrapper or outdated engine risk from UA + path. */
export function detectUaRisk(ua: string, pathname: string, maxTouchPoints = 0): FolioUaRisk | null {
  if (!ua || isPrintPath(pathname)) return null;
  const info = detectBrowser(ua, maxTouchPoints);

  for (const rule of IN_APP_RULES) {
    if (rule.pattern.test(ua)) {
      return { kind: "in-app", info, appLabel: rule.name };
    }
  }
  if (info.warn) {
    return { kind: "outdated", info };
  }
  return null;
}

function isPersistedIgnored(kind: FolioBrowserNoticeKind): boolean {
  try {
    return window.localStorage.getItem(`${IGNORE_PREFIX}${kind}`) === "1";
  } catch {
    return false;
  }
}

function isDismissed(kind: FolioBrowserNoticeKind): boolean {
  return sessionDismissed.has(kind) || isPersistedIgnored(kind);
}

function persistIgnore(kind: FolioBrowserNoticeKind): void {
  try {
    window.localStorage.setItem(`${IGNORE_PREFIX}${kind}`, "1");
  } catch {
    // Private mode / storage disabled — session dismissal still applies.
  }
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy execCommand path.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.opacity = "0";
    (document.body || document.documentElement).appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function makeEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

interface NoticeLabels {
  title: string;
  inAppTitle: string;
  body: string;
  inAppBody: string;
  downloads: string;
  copyUrl: string;
  copied: string;
  dismiss: string;
  neverRemind: string;
  close: string;
}

function readLabels(root: HTMLElement): NoticeLabels {
  const attr = (name: string, fallback: string) => root.getAttribute(name) || fallback;
  return {
    title: attr("data-label-title", "Update your browser for a better experience"),
    inAppTitle: attr("data-label-in-app-title", "Open in a full browser"),
    body: attr(
      "data-label-body",
      "This site uses modern layout and math features. If styling or formulas look broken, update or switch your browser."
    ),
    inAppBody: attr(
      "data-label-in-app-body",
      "In-app browsers may limit scripts, storage, or downloads. Copy the link and open it in your system browser."
    ),
    downloads: attr("data-label-downloads", "Recommended downloads"),
    copyUrl: attr("data-label-copy-url", "Copy page URL"),
    copied: attr("data-label-copied", "Copied"),
    dismiss: attr("data-label-dismiss", "Not now"),
    neverRemind: attr("data-label-never-remind", "Don't remind me again"),
    close: attr("data-label-close", "Close"),
  };
}

function cloneIcon(root: HTMLElement, key: string): SVGSVGElement | null {
  const safeKey = /^[a-z0-9-]+$/i.test(key) ? key : "browser";
  const tpl =
    root.querySelector<HTMLTemplateElement>(`template[data-folio-browser-icon="${safeKey}"]`) ??
    root.querySelector<HTMLTemplateElement>('template[data-folio-browser-icon="browser"]');
  if (!tpl) return null;
  const frag = tpl.content.cloneNode(true) as DocumentFragment;
  return frag.querySelector("svg");
}

/**
 * Mount browser compatibility notice controller on a rendered root element.
 * Returns an idempotent cleanup function (also called on `astro:before-swap` if
 * the root is disconnected by ClientRouter).
 */
export function initFolioBrowserNotice(root: HTMLElement): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  const existing = rootCleanups.get(root);
  if (existing) return existing;

  const labels = readLabels(root);
  const isZh = (root.getAttribute("data-lang") || "").toLowerCase().startsWith("zh");
  let dialog: HTMLDialogElement | null = null;
  let backdrop: HTMLElement | null = null;
  let currentKind: FolioBrowserNoticeKind | null = null;
  let copyTimer: number | undefined;
  let disposed = false;
  const cleanups: Array<() => void> = [];

  const isEligibleEnvironment = (): boolean => {
    if (disposed || !root.isConnected) return false;
    if (isPrintPath(window.location.pathname)) return false;
    try {
      if (window.self !== window.top) return false;
    } catch {
      return false;
    }
    return true;
  };

  const removeDomNodes = () => {
    if (dialog && dialog.parentNode) dialog.remove();
    if (backdrop && backdrop.parentNode) backdrop.remove();
    dialog = null;
    backdrop = null;
  };

  const closeDialog = () => {
    if (!dialog) return;
    if (currentKind) sessionDismissed.add(currentKind);
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    }
    if (backdrop) {
      backdrop.remove();
      backdrop = null;
    }
  };

  const buildDialog = (risk: FolioUaRisk): HTMLDialogElement => {
    removeDomNodes();
    const info = risk.info;
    const dlg = document.createElement("dialog");
    dlg.className = "folio-browser-dialog not-content";
    dlg.setAttribute("data-folio-browser-dialog", "");
    dlg.setAttribute("aria-labelledby", "folio-browser-dialog-title");

    const inner = makeEl("div", "folio-browser-dialog-body");
    const head = makeEl("header", "folio-browser-dialog-head");
    const iconWrap = makeEl("div", "folio-browser-dialog-icon");
    const iconSvg =
      cloneIcon(root, risk.kind === "in-app" && info.icon === "chrome" ? "browser" : info.icon) ??
      cloneIcon(root, "browser");
    if (iconSvg) iconWrap.appendChild(iconSvg);

    const titleWrap = makeEl("div", "folio-browser-dialog-heading");
    const title = makeEl(
      "h2",
      "folio-browser-dialog-title",
      risk.kind === "in-app" ? labels.inAppTitle : labels.title
    );
    title.id = "folio-browser-dialog-title";
    const identityText = [
      `${info.browser}${info.version ? ` ${info.version}` : ""}`,
      info.os !== "Unknown OS" ? info.os : "",
    ]
      .filter(Boolean)
      .join(" · ");
    const identity = makeEl("p", "folio-browser-dialog-identity", identityText);
    titleWrap.append(title, identity);

    const closeBtn = makeEl("button", "folio-browser-dialog-close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", labels.close);
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", closeDialog);

    head.append(iconWrap, titleWrap, closeBtn);

    const bodyText = makeEl(
      "p",
      "folio-browser-dialog-text",
      risk.kind === "in-app" ? labels.inAppBody : labels.body
    );
    inner.append(head, bodyText);

    const downloads = browserDownloads(info.osKey, info.browser, isZh);
    if (downloads.length > 0) {
      const section = makeEl("section", "folio-browser-dialog-downloads");
      section.appendChild(makeEl("h3", "folio-browser-dialog-subtitle", labels.downloads));
      const noteText = browserDownloadNote(info.osKey, isZh);
      if (noteText) {
        section.appendChild(makeEl("p", "folio-browser-dialog-note", noteText));
      }
      const list = makeEl("ul", "folio-browser-dialog-download-list");
      for (const entry of downloads) {
        const li = makeEl("li", "folio-browser-dialog-download-item");
        const a = makeEl("a", "folio-browser-dialog-download-link");
        a.href = entry.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";

        const iconHolder = makeEl("span", "folio-browser-dialog-download-icon");
        const dlIcon = cloneIcon(root, entry.icon) ?? cloneIcon(root, "download");
        if (dlIcon) iconHolder.appendChild(dlIcon);

        const textWrap = makeEl("span", "folio-browser-dialog-download-text");
        textWrap.appendChild(makeEl("span", "folio-browser-dialog-download-label", entry.label));
        if (entry.note) {
          textWrap.appendChild(makeEl("small", "folio-browser-dialog-download-hint", entry.note));
        }

        a.append(iconHolder, textWrap);
        li.appendChild(a);
        list.appendChild(li);
      }
      section.appendChild(list);
      inner.appendChild(section);
    }

    const footer = makeEl("footer", "folio-browser-dialog-footer");
    const copyBtn = makeEl("button", "folio-browser-btn", labels.copyUrl);
    copyBtn.type = "button";
    copyBtn.setAttribute("data-folio-browser-action", "copy");
    copyBtn.addEventListener("click", () => {
      void copyTextSafe(window.location.href).then(ok => {
        if (!ok || copyTimer) return;
        copyBtn.textContent = labels.copied;
        copyBtn.dataset.copied = "true";
        copyTimer = window.setTimeout(() => {
          copyTimer = undefined;
          copyBtn.textContent = labels.copyUrl;
          delete copyBtn.dataset.copied;
        }, 1500);
      });
    });

    const rightGroup = makeEl("div", "folio-browser-dialog-footer-group");
    const neverBtn = makeEl(
      "button",
      "folio-browser-btn folio-browser-btn-muted",
      labels.neverRemind
    );
    neverBtn.type = "button";
    neverBtn.setAttribute("data-folio-browser-action", "never");
    neverBtn.addEventListener("click", () => {
      if (currentKind) {
        sessionDismissed.add(currentKind);
        persistIgnore(currentKind);
      }
      closeDialog();
    });

    const dismissBtn = makeEl(
      "button",
      "folio-browser-btn folio-browser-btn-primary",
      labels.dismiss
    );
    dismissBtn.type = "button";
    dismissBtn.setAttribute("data-folio-browser-action", "dismiss");
    dismissBtn.addEventListener("click", closeDialog);

    rightGroup.append(neverBtn, dismissBtn);
    footer.append(copyBtn, rightGroup);
    inner.appendChild(footer);
    dlg.appendChild(inner);

    // Backdrop click closes only when pointerdown AND click both land on <dialog>.
    let pointerDownOnBackdrop = false;
    dlg.addEventListener("pointerdown", e => {
      pointerDownOnBackdrop = e.target === dlg;
    });
    dlg.addEventListener("click", e => {
      if (pointerDownOnBackdrop && e.target === dlg) closeDialog();
      pointerDownOnBackdrop = false;
    });
    dlg.addEventListener("close", () => {
      if (currentKind) sessionDismissed.add(currentKind);
      if (backdrop) {
        backdrop.remove();
        backdrop = null;
      }
    });
    dlg.addEventListener("cancel", () => {
      if (currentKind) sessionDismissed.add(currentKind);
    });

    return dlg;
  };

  const openDialog = (risk: FolioUaRisk): void => {
    if (!isEligibleEnvironment()) return;
    currentKind = risk.kind;
    const dlg = buildDialog(risk);
    dialog = dlg;
    document.body.appendChild(dlg);

    if (typeof dlg.showModal === "function") {
      try {
        dlg.showModal();
        return;
      } catch {
        // Fall back to non-modal open below.
      }
    }
    dlg.classList.add("folio-browser-dialog--nonmodal");
    dlg.setAttribute("open", "");
    backdrop = makeEl("div", "folio-browser-backdrop");
    backdrop.setAttribute("data-folio-browser-backdrop", "");
    backdrop.addEventListener("click", closeDialog);
    document.body.appendChild(backdrop);
    document.addEventListener("keydown", onEscapeKeydown);
  };

  const onEscapeKeydown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && dialog?.hasAttribute("open")) closeDialog();
  };

  const evaluate = () => {
    if (!isEligibleEnvironment()) return;
    const risk = detectUaRisk(
      navigator.userAgent,
      window.location.pathname,
      navigator.maxTouchPoints || 0
    );
    root.toggleAttribute("data-folio-browser-warn", Boolean(risk));
    if (!risk || isDismissed(risk.kind)) return;
    if (dialog?.isConnected && dialog.hasAttribute("open")) return;
    openDialog(risk);
  };

  const fallbackBtn = root.querySelector<HTMLElement>("[data-folio-browser-fallback]");
  const onFallbackClick = (e: Event) => {
    e.preventDefault();
    const risk = detectUaRisk(
      navigator.userAgent,
      window.location.pathname,
      navigator.maxTouchPoints || 0
    ) ?? { kind: "outdated" as const, info: detectBrowser(navigator.userAgent) };
    openDialog(risk);
  };
  if (fallbackBtn) {
    fallbackBtn.addEventListener("click", onFallbackClick);
    cleanups.push(() => fallbackBtn.removeEventListener("click", onFallbackClick));
  }

  const onBeforeSwap = () => {
    closeDialog();
    removeDomNodes();
    document
      .querySelectorAll(`${DIALOG_SELECTOR}, ${BACKDROP_SELECTOR}`)
      .forEach(el => el.remove());
  };
  const onPageLoad = () => {
    if (!root.isConnected) {
      cleanup();
      return;
    }
    evaluate();
  };
  document.addEventListener("astro:before-swap", onBeforeSwap);
  document.addEventListener("astro:page-load", onPageLoad);
  cleanups.push(() => {
    document.removeEventListener("astro:before-swap", onBeforeSwap);
    document.removeEventListener("astro:page-load", onPageLoad);
  });

  cleanups.push(() => {
    clearTimeout(copyTimer);
    document.removeEventListener("keydown", onEscapeKeydown);
    removeDomNodes();
  });

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    for (const fn of cleanups.splice(0)) fn();
    rootCleanups.delete(root);
  };

  rootCleanups.set(root, cleanup);
  evaluate();
  return cleanup;
}

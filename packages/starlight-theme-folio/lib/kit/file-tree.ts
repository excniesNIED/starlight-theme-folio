/**
 * FileTree client runtime: one-click extraction-code copy (with global Toast feedback)
 * and external/download action buttons inside `<summary>` rows.
 * Delegated once on `document`; idempotent across Astro View Transitions.
 */

import { iconHref, type FolioIconName } from "../../assets/icons/index.js";
import { initGlobalToast, addToast } from "./toast.js";

const COPY_SELECTOR = "[data-folio-ft-copy-code]";
const OPEN_SELECTOR = "[data-folio-ft-open-href]";

interface FileTreeLabels {
  copied: string;
  copyFailed: string;
}

const DEFAULT_LABELS: FileTreeLabels = {
  copied: "Extraction code copied",
  copyFailed: "Failed to copy extraction code",
};

function readLabels(target: HTMLElement): FileTreeLabels {
  const host = target.closest<HTMLElement>(".folio-ft-wrap");
  return {
    copied: host?.dataset.folioLabelCopied || DEFAULT_LABELS.copied,
    copyFailed: host?.dataset.folioLabelCopyFailed || DEFAULT_LABELS.copyFailed,
  };
}

/** Build an inline `<svg><use>` icon element from a Folio icon key (never raw path strings). */
export function createFileTreeIconSvg(
  name: FolioIconName,
  className = "folio-ft-svg-icon"
): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", iconHref(name));
  svg.appendChild(use);
  return svg;
}

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand below.
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function initFileTrees(): void {
  if (typeof document === "undefined") return;
  initGlobalToast();
  if (document.documentElement.dataset.folioFileTreeInit === "1") return;
  document.documentElement.dataset.folioFileTreeInit = "1";

  document.addEventListener("click", event => {
    const target = event.target as HTMLElement | null;
    if (!target || typeof target.closest !== "function") return;

    const copyBtn = target.closest<HTMLButtonElement>(COPY_SELECTOR);
    if (copyBtn) {
      event.preventDefault();
      event.stopPropagation();
      const code = copyBtn.getAttribute("data-folio-ft-copy-code")?.trim() ?? "";
      if (!code) return;
      const labels = readLabels(copyBtn);
      void copyText(code).then(copied => {
        if (!copyBtn.isConnected) return;
        if (copied) {
          copyBtn.classList.add("is-copied");
          window.setTimeout(() => copyBtn.classList.remove("is-copied"), 1400);
          addToast({ title: labels.copied, color: "success", timeout: 3600 });
        } else {
          addToast({ title: labels.copyFailed, color: "warning", timeout: 3600 });
        }
      });
      return;
    }

    const openBtn = target.closest<HTMLElement>(OPEN_SELECTOR);
    if (openBtn) {
      event.preventDefault();
      event.stopPropagation();
      const href = openBtn.getAttribute("data-folio-ft-open-href")?.trim() ?? "";
      if (!href) return;
      const linkTarget = openBtn.getAttribute("data-folio-ft-open-target") || "";
      if (linkTarget === "_blank") {
        window.open(href, "_blank", "noopener,noreferrer");
      } else {
        window.location.assign(href);
      }
    }
  });
}

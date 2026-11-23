/**
 * Shared client runtime for `.folio-code` / `[data-folio-code]` code blocks
 * (both `<CodeBlock />` Kit components and Markdown `<!-- folio-code-tabs -->` blocks).
 */

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      textarea.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const copyTimers = new WeakMap<HTMLElement, number>();

function flashCopy(btn: HTMLElement): void {
  const prevTimer = copyTimers.get(btn);
  if (prevTimer) window.clearTimeout(prevTimer);
  btn.classList.add("is-copied");
  const timer = window.setTimeout(() => {
    btn.classList.remove("is-copied");
    copyTimers.delete(btn);
  }, 1200);
  copyTimers.set(btn, timer);
}

function extractCopyText(pre: HTMLElement): string {
  const raw = pre.getAttribute("data-folio-copy-text");
  if (raw !== null) return raw;
  const lines = pre.querySelectorAll<HTMLElement>(".folio-code-line");
  if (lines.length > 0) {
    return Array.from(lines, el => el.textContent ?? "").join("\n");
  }
  return pre.textContent ?? "";
}

export function initCodeBlocks(): void {
  document.querySelectorAll<HTMLElement>("[data-folio-code]:not([data-code-init])").forEach(fig => {
    fig.dataset.codeInit = "1";
    fig.addEventListener("click", event => {
      const target = event.target as HTMLElement;
      const lnBtn = target.closest<HTMLElement>("[data-folio-code-ln]");
      if (lnBtn) {
        fig.classList.toggle("folio-code-linenumbers");
        return;
      }
      const trigger = target.closest<HTMLElement>("[data-folio-code-tab]");
      if (trigger) {
        const value = trigger.dataset.value;
        if (!value) return;
        fig.querySelectorAll<HTMLElement>("[data-folio-code-tab]").forEach(t => {
          const active = t.dataset.value === value;
          t.dataset.active = active ? "true" : "false";
          t.setAttribute("aria-selected", String(active));
        });
        fig.querySelectorAll<HTMLElement>("[data-folio-code-panel]").forEach(panel => {
          panel.dataset.active = panel.dataset.value === value ? "true" : "false";
        });
        return;
      }
      const copy = target.closest<HTMLElement>("[data-folio-copy]");
      if (copy) {
        const pre =
          fig.querySelector<HTMLElement>("[data-folio-code-pre]") ??
          fig.querySelector<HTMLElement>('[data-folio-code-panel][data-active="true"]');
        if (pre) {
          void copyText(extractCopyText(pre)).then(ok => {
            if (ok) flashCopy(copy);
          });
        }
      }
    });
  });
}

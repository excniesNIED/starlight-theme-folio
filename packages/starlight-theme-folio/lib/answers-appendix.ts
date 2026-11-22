/**
 * Dynamic end-of-page reference answers appendix (active when `folio-answers-default === "end"`).
 *
 * Reads bilingual labels from the document locale, collects `details[data-answer]` items,
 * and mounts an idempotent `.not-content` section at the bottom of `.sl-markdown-content`.
 */

import { getFolioLabels } from "../i18n/index.js";
import {
  PREFS_EVENT,
  readAnswers,
  readPrintAutoMcq,
  readPrintPairs,
  type PrefsChangeDetail,
} from "./reader-prefs.js";

const APPENDIX_ID = "folio-answers-appendix";
const CONTENT_SELECTOR = ".sl-markdown-content";
const PAIRS_MAX = 5;

export type AnswerItem = {
  num: string;
  label: string;
  answer: string;
  key: string;
  type: "single" | "multi" | "judge" | "essay";
};

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function findQuestionLabel(details: HTMLElement, index: number): string {
  const cached = details.getAttribute("data-print-label");
  if (cached) return cached;
  let el = details.previousElementSibling;
  let hops = 0;
  while (el && hops < 8) {
    if (/^H[1-6]$/.test(el.tagName)) {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (text) {
        details.setAttribute("data-print-label", text);
        return text;
      }
    }
    el = el.previousElementSibling;
    hops += 1;
  }
  const fallback = String(index);
  details.setAttribute("data-print-label", fallback);
  return fallback;
}

function extractQuestionNumber(label: string, index: number): string {
  const s = String(label || "").trim();
  const m =
    s.match(/(?:题目|第|Question)\s*([0-9]+(?:\s*[-–—]\s*[0-9]+)?)\s*题?/i) ||
    s.match(/^([0-9]+(?:\s*[-–—]\s*[0-9]+)?)\s*[.．、:：)]\s*/) ||
    s.match(/^([0-9]+)$/) ||
    s.match(/^[Qq]\s*([0-9]+)/);
  if (m) return m[1].replace(/\s+/g, "");
  return String(index);
}

function getAnswerText(details: HTMLElement): string {
  const parts: string[] = [];
  for (let n = details.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1 && (n as Element).tagName === "SUMMARY") continue;
    const t = (n.textContent || "").replace(/\s+/g, " ").trim();
    if (t) parts.push(t);
  }
  return parts.join(" ");
}

export function normalizeObjectiveKey(
  raw: string,
  isZh = false
): { key: string; kind: "judge" | "single" | "multi" | null } {
  let s = String(raw || "")
    .replace(/\u00a0/g, " ")
    .replace(/[*_~`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!s) return { key: "", kind: null };
  s = s.replace(/^(?:(?:参考)?答案|Answer)\s*[:：]\s*/i, "");
  s = s.replace(/^[-•·]\s*/, "");

  const judge =
    s.match(/^(正确|错误|对|错|是|否|√|×|✔|✘|T|F|True|False)\b/i) ||
    s.match(/^(正确|错误|对|错)(?=[。．.!！\s]|$)/);
  if (judge) {
    const rawVal = judge[1];
    const jl = rawVal.toLowerCase();
    const truthy =
      jl === "t" ||
      jl === "true" ||
      rawVal === "√" ||
      rawVal === "✔" ||
      rawVal === "正确" ||
      rawVal === "对" ||
      rawVal === "是";
    return { key: isZh ? (truthy ? "正确" : "错误") : truthy ? "True" : "False", kind: "judge" };
  }

  const multiSep = s.match(/^([A-Ga-g])(?:\s*[,，、/|\s]\s*([A-Ga-g])){1,7}\b/);
  if (multiSep) {
    const letters = (s.match(/[A-Ga-g]/g) || []).slice(0, 8).map(x => x.toUpperCase());
    const uniq = Array.from(new Set(letters));
    const key = uniq.join("");
    return { key, kind: key.length > 1 ? "multi" : "single" };
  }

  const compact = s.match(/^([A-Ga-g]{2,8})\b/);
  if (compact) return { key: compact[1].toUpperCase(), kind: "multi" };

  const single = s.match(/^([A-Ga-g])(?:\s*[.．、:：)\]]\s*|\s+)[\s\S]*/);
  if (single) return { key: single[1].toUpperCase(), kind: "single" };
  const only = s.match(/^([A-Ga-g])\s*$/);
  if (only) return { key: only[1].toUpperCase(), kind: "single" };
  return { key: "", kind: null };
}

function typeFromLabel(label: string): "judge" | "multi" | "single" | null {
  const s = String(label || "");
  if (/判断|true\s*\/\s*false/i.test(s)) return "judge";
  if (/多选|多项选择|不定项|multiple\s+choice/i.test(s)) return "multi";
  if (/单选|单项选择|single\s+choice/i.test(s)) return "single";
  if (/选择/.test(s) && !/多选/.test(s)) return "single";
  return null;
}

function classifyItem(label: string, answer: string, isZh: boolean): AnswerItem["type"] {
  const fromLabel = typeFromLabel(label);
  const norm = normalizeObjectiveKey(answer, isZh);
  if (fromLabel === "judge" || norm.kind === "judge") {
    if (norm.kind === "judge") return "judge";
    const n2 = normalizeObjectiveKey((answer || "").split(/[。．.!！]/)[0], isZh);
    if (n2.kind === "judge") return "judge";
  }
  if (norm.kind === "single" || norm.kind === "multi") {
    if (fromLabel === "multi" || norm.key.length > 1) return "multi";
    if (fromLabel === "single" && norm.key.length === 1) return "single";
    return norm.key.length > 1 ? "multi" : "single";
  }
  return "essay";
}

function collectItems(content: HTMLElement, isZh: boolean): AnswerItem[] {
  const nodes = Array.from(content.querySelectorAll<HTMLElement>("details[data-answer]"));
  return nodes.map((details, i) => {
    const label = findQuestionLabel(details, i + 1);
    const answer = getAnswerText(details);
    const num = extractQuestionNumber(label, i + 1);
    const type = classifyItem(label, answer, isZh);
    const norm = normalizeObjectiveKey(answer, isZh);
    return { num, label, answer, key: norm.key || answer, type };
  });
}

function buildListHtml(items: AnswerItem[]): string {
  return items
    .map(
      it =>
        `<p class="folio-appendix-item"><span class="folio-appendix-q">${escapeHtml(it.label)}.</span> ` +
        `<span class="folio-appendix-a">${escapeHtml(it.answer)}</span></p>`
    )
    .join("");
}

function buildTableHtml(items: AnswerItem[], pairs: number, colQ: string, colA: string): string {
  const n = items.length;
  if (!n) return "";
  const pairCount = Math.max(1, Math.min(PAIRS_MAX, Math.min(pairs, n)));
  const rows = Math.ceil(n / pairCount);
  const qPct = ((100 / (pairCount * 2)) * 0.62).toFixed(2);
  const aPct = ((100 / (pairCount * 2)) * 1.38).toFixed(2);
  let colgroup = "<colgroup>";
  let thead = "<thead><tr>";
  for (let p = 0; p < pairCount; p += 1) {
    colgroup += `<col style="width:${qPct}%"><col style="width:${aPct}%">`;
    thead +=
      `<th class="folio-at-q" scope="col">${escapeHtml(colQ)}</th>` +
      `<th class="folio-at-a" scope="col">${escapeHtml(colA)}</th>`;
  }
  colgroup += "</colgroup>";
  thead += "</tr></thead>";
  let body = "<tbody>";
  for (let r = 0; r < rows; r += 1) {
    body += "<tr>";
    for (let c = 0; c < pairCount; c += 1) {
      const idx = r * pairCount + c;
      if (idx < n) {
        const it = items[idx];
        body +=
          `<td class="folio-at-q">${escapeHtml(it.num)}</td>` +
          `<td class="folio-at-a">${escapeHtml(it.key)}</td>`;
      } else {
        body += '<td class="folio-at-q is-empty"></td><td class="folio-at-a is-empty"></td>';
      }
    }
    body += "</tr>";
  }
  body += "</tbody>";
  return `<div class="folio-appendix-table-wrap"><table class="folio-appendix-table">${colgroup}${thead}${body}</table></div>`;
}

function sectionTable(
  title: string,
  items: AnswerItem[],
  pairs: number,
  colQ: string,
  colA: string
): string {
  if (!items.length) return "";
  return (
    `<section class="folio-appendix-section"><h3 class="folio-appendix-section-title">${escapeHtml(title)}</h3>` +
    buildTableHtml(items, pairs, colQ, colA) +
    "</section>"
  );
}

export function syncAnswersAppendix(): void {
  const content = document.querySelector<HTMLElement>(CONTENT_SELECTOR);
  if (!content) return;

  const isEnd = readAnswers() === "end";
  const inlineHidden = document.documentElement.classList.contains("answers-hidden");
  const existing = document.getElementById(APPENDIX_ID);

  if (!isEnd || !inlineHidden) {
    existing?.remove();
    return;
  }

  const lang = document.documentElement.lang || "en";
  const isZh = lang.toLowerCase().startsWith("zh");
  const labels = getFolioLabels(lang);

  const items = collectItems(content, isZh);
  const autoMcq = readPrintAutoMcq();
  const pairs = readPrintPairs();
  if (!items.length) {
    existing?.remove();
    return;
  }

  const sig = `${lang}:${items.length}:${autoMcq ? 1 : 0}:${pairs}`;
  let host = existing as HTMLElement | null;
  if (!host) {
    host = document.createElement("section");
    host.id = APPENDIX_ID;
    host.className = "folio-answers-appendix not-content";
    host.setAttribute("aria-label", labels["folio.answers.appendixTitle"]);
    content.appendChild(host);
  }
  if (host.getAttribute("data-sig") === sig) return;

  let html = "";
  if (autoMcq) {
    const single = items.filter(it => it.type === "single");
    const multi = items.filter(it => it.type === "multi");
    const judge = items.filter(it => it.type === "judge");
    const essays = items.filter(it => it.type === "essay");
    const colQ = labels["folio.answers.colQuestion"];
    const colA = labels["folio.answers.colAnswer"];
    html += sectionTable(labels["folio.answers.groupSingle"], single, pairs, colQ, colA);
    html += sectionTable(labels["folio.answers.groupMulti"], multi, pairs, colQ, colA);
    html += sectionTable(labels["folio.answers.groupJudge"], judge, pairs, colQ, colA);
    if (essays.length) {
      html +=
        `<div class="folio-appendix-essay"><h3 class="folio-appendix-section-title">${escapeHtml(labels["folio.answers.groupEssay"])}</h3>` +
        buildListHtml(essays) +
        "</div>";
    }
  } else {
    html = buildListHtml(items);
  }

  host.setAttribute("data-sig", sig);
  host.innerHTML =
    `<h2 class="folio-appendix-title">${escapeHtml(labels["folio.answers.appendixTitle"])}</h2>` +
    `<div class="folio-appendix-body">${html}</div>`;
}

let started = false;
export function initAnswersAppendix(): void {
  if (started) return;
  started = true;

  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      syncAnswersAppendix();
    });
  };

  const mo = new MutationObserver(schedule);
  const observeRoot = () => {
    mo.disconnect();
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  };
  observeRoot();

  document.addEventListener("astro:page-load", () => {
    observeRoot();
    schedule();
  });
  document.addEventListener("folio:content-unlocked", schedule);
  document.addEventListener(PREFS_EVENT, e => {
    const detail = (e as CustomEvent<PrefsChangeDetail>).detail;
    if (
      !detail ||
      detail.kind === "answers" ||
      detail.kind === "printAutoMcq" ||
      detail.kind === "printPairs"
    ) {
      schedule();
    }
  });

  schedule();
}

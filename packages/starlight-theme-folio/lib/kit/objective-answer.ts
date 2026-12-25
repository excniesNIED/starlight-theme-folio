/**
 * Pure objective-question answer-key parser (judge / single / multi).
 * No site imports and no global DOM access — pass a string to `normalizeObjectiveKey` or a
 * DOM `<details>` element (any DOM-compatible node implementing `firstChild`, `nodeType`,
 * `nodeValue`, `tagName`, `children`, `nextSibling`) to `extractObjectiveKeyFromDetails`.
 */

export type ObjectiveKind = "judge" | "single" | "multi";

export interface ObjectiveKeyResult {
  key: string;
  kind: ObjectiveKind | null;
}

const OPTION_PREFIX_RE = /^([A-Ga-g])(?:\s*[.．、:：)\]]|\s+(?=\S)|$)/;
const ANSWER_PREFIX_RE = /^(?:参考)?答案\s*[:：]\s*/i;

function cleanLine(raw: string): string {
  return String(raw || "")
    .replace(/\u00a0/g, " ")
    .replace(/[*_~`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeSingleLineKey(rawLine: string): ObjectiveKeyResult {
  let s = cleanLine(rawLine);
  if (!s) return { key: "", kind: null };

  s = s.replace(ANSWER_PREFIX_RE, "");
  s = s.replace(/^[-•·]\s*/, "").trim();
  if (!s) return { key: "", kind: null };

  const judge =
    s.match(/^(正确|错误|对|错|是|否)(?=$|[。．.!！,，;；\s])/) ||
    s.match(/^([√×✔✘])(?=$|[\s。．.!！,，;；])/) ||
    s.match(/^(T|F|True|False)\b/i);
  if (judge) {
    let j = judge[1];
    const jl = j.toLowerCase();
    if (jl === "t" || jl === "true") j = "正确";
    if (jl === "f" || jl === "false") j = "错误";
    if (j === "√" || j === "✔") j = "正确";
    if (j === "×" || j === "✘") j = "错误";
    if (j === "对" || j === "是") j = "正确";
    if (j === "错" || j === "否") j = "错误";
    return { key: j, kind: "judge" };
  }

  // multiSep: match only the letter/separator prefix so following English prose is never swallowed.
  const multiSep =
    s.match(/^([A-Ga-g])(?:\s*[,，、/|]\s*([A-Ga-g])){1,7}(?![A-Za-z0-9])/) ||
    s.match(/^([A-G])(?:\s+([A-G])){1,7}(?=$|[\s,，、。．.!！;；)）(（【\[:：])/);
  if (multiSep) {
    const letters = (multiSep[0].match(/[A-Ga-g]/g) || []).slice(0, 8).map(x => x.toUpperCase());
    const uniq = Array.from(new Set(letters));
    const key = uniq.join("");
    return { key, kind: key.length > 1 ? "multi" : "single" };
  }

  const compact = s.match(/^([A-Ga-g]{2,8})(?![A-Za-z0-9])/);
  if (compact) return { key: compact[1].toUpperCase(), kind: "multi" };

  const single = s.match(/^([A-Ga-g])(?:\s*[.．、:：)\]]\s*|\s+)[\s\S]*/);
  if (single) return { key: single[1].toUpperCase(), kind: "single" };
  const only = s.match(/^([A-Ga-g])\s*$/);
  if (only) return { key: only[1].toUpperCase(), kind: "single" };
  return { key: "", kind: null };
}

function matchAscendingOptionLines(lines: string[]): ObjectiveKeyResult | null {
  if (lines.length < 2) return null;
  const letters: string[] = [];
  let prev = "";
  for (const line of lines) {
    const cleaned = cleanLine(line).replace(/^[-•·]\s*/, "");
    const m = cleaned.match(OPTION_PREFIX_RE);
    if (!m) break;
    const letter = m[1].toUpperCase();
    if (letter <= prev) break;
    prev = letter;
    letters.push(letter);
  }
  if (letters.length >= 2) {
    return { key: letters.join(""), kind: "multi" };
  }
  return null;
}

/** Normalize a raw text block into an objective key (`normalizeObjectiveKey(raw: string)`). */
export function normalizeObjectiveKey(raw: string): ObjectiveKeyResult {
  const lines = String(raw || "")
    .split(/\r?\n/)
    .map(cleanLine)
    .filter(Boolean);
  if (lines.length === 0) return { key: "", kind: null };

  const firstNoBullet = lines[0].replace(/^[-•·]\s*/, "").trim();
  if (ANSWER_PREFIX_RE.test(firstNoBullet)) {
    const rest = firstNoBullet.replace(ANSWER_PREFIX_RE, "").trim();
    if (rest) return normalizeSingleLineKey(rest);
    if (lines.length > 1) {
      const tail = lines.slice(1);
      return matchAscendingOptionLines(tail) ?? normalizeSingleLineKey(tail[0]);
    }
    return { key: "", kind: null };
  }

  return matchAscendingOptionLines(lines) ?? normalizeSingleLineKey(lines[0]);
}

function extractTextWithBreaks(node: Node): string {
  if (node.nodeType === 3) return node.nodeValue || "";
  if (node.nodeType !== 1) return "";
  const elem = node as Element;
  const tag = elem.tagName;
  if (tag === "SUMMARY") return "";
  if (tag === "BR") return "\n";
  let out = "";
  for (let c = elem.firstChild; c; c = c.nextSibling) {
    out += extractTextWithBreaks(c);
  }
  if (/^(P|DIV|LI|TR|H[1-6]|BLOCKQUOTE)$/.test(tag)) out += "\n";
  return out;
}

function extractFirstBlock(details: HTMLElement): { el: Element | null; text: string } {
  let inlineBuf = "";
  let sawBlankPrefix = false;

  for (let n = details.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 8) continue;
    if (n.nodeType === 1) {
      const el = n as Element;
      if (el.tagName === "SUMMARY") continue;
      if (inlineBuf.trim()) return { el: null, text: inlineBuf };
      if (el.tagName === "BR") continue;
      const isBlock = /^(P|DIV|UL|OL|TABLE|PRE|BLOCKQUOTE|H[1-6]|SECTION|DETAILS)$/.test(
        el.tagName
      );
      if (!isBlock) {
        inlineBuf += extractTextWithBreaks(el);
        continue;
      }
      const text = extractTextWithBreaks(el);
      const cleaned = cleanLine(text);
      if (!cleaned) continue;
      if (ANSWER_PREFIX_RE.test(cleaned) && !cleaned.replace(ANSWER_PREFIX_RE, "").trim()) {
        sawBlankPrefix = true;
        continue;
      }
      return { el, text };
    }
    if (n.nodeType === 3) {
      const val = n.nodeValue || "";
      if (!val.trim()) continue;
      inlineBuf += val;
    }
  }

  if (inlineBuf.trim()) {
    const cleaned = cleanLine(inlineBuf);
    if (
      sawBlankPrefix ||
      !ANSWER_PREFIX_RE.test(cleaned) ||
      cleaned.replace(ANSWER_PREFIX_RE, "").trim()
    ) {
      return { el: null, text: inlineBuf };
    }
  }
  return { el: null, text: "" };
}

function nextElement(node: Node | null): Element | null {
  let cur = node ? node.nextSibling : null;
  while (cur) {
    if (cur.nodeType === 1) return cur as Element;
    cur = cur.nextSibling;
  }
  return null;
}

/**
 * Extract objective answer key from a `<details data-answer>` element
 * (`extractObjectiveKeyFromDetails(details: HTMLElement)`).
 */
export function extractObjectiveKeyFromDetails(details: HTMLElement): ObjectiveKeyResult {
  const first = extractFirstBlock(details);
  if (first.el && (first.el.tagName === "UL" || first.el.tagName === "OL")) {
    const items = Array.from(first.el.children).filter(c => c.tagName === "LI");
    if (items.length >= 2) {
      const letters: string[] = [];
      let prev = "";
      let allMatch = true;
      for (const li of items) {
        const line = extractTextWithBreaks(li).split(/\r?\n/).map(cleanLine).find(Boolean) || "";
        const m = line.match(OPTION_PREFIX_RE);
        if (!m) {
          allMatch = false;
          break;
        }
        const letter = m[1].toUpperCase();
        if (letter <= prev) {
          allMatch = false;
          break;
        }
        prev = letter;
        letters.push(letter);
      }
      if (allMatch && letters.length >= 2) {
        let sib = nextElement(first.el);
        while (sib && sib.tagName === "P") {
          const lines = extractTextWithBreaks(sib).split(/\r?\n/).map(cleanLine).filter(Boolean);
          if (lines.length === 0) {
            sib = nextElement(sib);
            continue;
          }
          let appended = false;
          for (const ln of lines) {
            const noBullet = ln.replace(/^[-•·]\s*/, "");
            if (/^([A-Ga-g])(?:\s*[,，、/|]\s*[A-Ga-g])+/.test(noBullet)) break;
            const lm = noBullet.match(/^([A-Ga-g])(?:\s*[.．:：)\]]|\s+(?=\S))/);
            if (!lm) break;
            const letter = lm[1].toUpperCase();
            if (letter <= prev) break;
            prev = letter;
            letters.push(letter);
            appended = true;
          }
          if (!appended) break;
          sib = nextElement(sib);
        }
        return { key: letters.join(""), kind: "multi" };
      }
    }
    if (items.length >= 1) {
      const firstLiText = extractTextWithBreaks(items[0]);
      return normalizeObjectiveKey(firstLiText);
    }
  }

  return normalizeObjectiveKey(first.text);
}

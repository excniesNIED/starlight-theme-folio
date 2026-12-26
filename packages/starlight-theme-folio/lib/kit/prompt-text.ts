/**
 * Shared CopyPrompt text helpers used by both `<CopyPrompt>` and the
 * ```` ```prompt ```` fence so their DOM and clipboard output stay identical.
 */

/** Splits prompt text on blank lines into paragraphs while preserving intra-paragraph line breaks. */
export function splitPromptParagraphs(text: string): string[] {
  const normalized = text.replace(/\r\n?/g, "\n");
  const paragraphs = normalized.split(/\n[ \t]*\n+/).filter(para => para.trim().length > 0);
  return paragraphs.length > 0 ? paragraphs : [""];
}

/** Extracts plain text from a prompt body, joining paragraph elements with a blank line (`\n\n`). */
export function extractPromptPlainText(container: Element): string {
  const paras = Array.from(container.children).filter(el =>
    el.classList.contains("folio-copy-prompt-p")
  );
  if (paras.length > 0) {
    return paras.map(p => p.textContent ?? "").join("\n\n");
  }
  return container.textContent ?? "";
}

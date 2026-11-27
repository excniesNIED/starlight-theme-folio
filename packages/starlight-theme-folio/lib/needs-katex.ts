/**
 * Detects whether a document or print page needs the KaTeX stylesheet.
 *
 * Checks rendered HTML for `.katex` markup first, and falls back to scanning
 * raw Markdown/MDX (excluding fenced and inline code blocks) for unescaped `$`
 * delimiters when rendering is deferred.
 */
export function needsKatexStylesheet(
  renderedOrRaw: string,
  body?: string,
  filePath?: string
): boolean {
  if (renderedOrRaw.includes('class="katex"') || renderedOrRaw.includes("<math")) return true;
  if (!body) return false;
  const isMdx = Boolean(filePath?.endsWith(".mdx"));
  if (!isMdx && process.env.CONTENT_DEFER !== "1") return false;
  const proseOnly = body.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, "").replace(/`+[^`\n]*`+/g, "");
  return /(?<!\\)\$/.test(proseOnly);
}

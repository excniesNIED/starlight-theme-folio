import aiClaude from "./ai-claude.svg?url";
import aiClaudecode from "./ai-claudecode.svg?url";
import aiCodex from "./ai-codex.svg?url";
import aiCursor from "./ai-cursor.svg?url";
import aiDeepseek from "./ai-deepseek.svg?url";
import aiDevin from "./ai-devin.svg?url";
import aiGithubcopilot from "./ai-githubcopilot.svg?url";
import aiGrok from "./ai-grok.svg?url";
import aiMcp from "./ai-mcp.svg?url";
import aiOpenai from "./ai-openai.svg?url";
import aiOpencode from "./ai-opencode.svg?url";
import aiQoder from "./ai-qoder.svg?url";
import alertTriangle from "./alert-triangle.svg?url";
import answerCircle from "./answer-circle.svg?url";
import answerMinus from "./answer-minus.svg?url";
import answerPlus from "./answer-plus.svg?url";
import arrowRight from "./arrow-right.svg?url";
import arrowUp from "./arrow-up.svg?url";
import bilibili from "./bilibili.svg?url";
import caretRight from "./caret-right.svg?url";
import caret from "./caret.svg?url";
import categories from "./categories.svg?url";
import checkAlt from "./check-alt.svg?url";
import check from "./check.svg?url";
import chevronDownAlt from "./chevron-down-alt.svg?url";
import chevronDown from "./chevron-down.svg?url";
import chevronLeft from "./chevron-left.svg?url";
import chevronsUp from "./chevrons-up.svg?url";
import close from "./close.svg?url";
import columns from "./columns.svg?url";
import copyAlt from "./copy-alt.svg?url";
import copy from "./copy.svg?url";
import copyright from "./copyright.svg?url";
import dots from "./dots.svg?url";
import download from "./download.svg?url";
import expand from "./expand.svg?url";
import github from "./github.svg?url";
import home from "./home.svg?url";
import info from "./info.svg?url";
import keyboard from "./keyboard.svg?url";
import languages from "./languages.svg?url";
import list from "./list.svg?url";
import mail from "./mail.svg?url";
import menu from "./menu.svg?url";
import microphone from "./microphone.svg?url";
import monitor from "./monitor.svg?url";
import palette from "./palette.svg?url";
import paperclip from "./paperclip.svg?url";
import printer from "./printer.svg?url";
import qq from "./qq.svg?url";
import rss from "./rss.svg?url";
import search from "./search.svg?url";
import sendArrow from "./send-arrow.svg?url";
import sitemap from "./sitemap.svg?url";
import sliders from "./sliders.svg?url";
import sparkle from "./sparkle.svg?url";
import swapHorizontal from "./swap-horizontal.svg?url";
import swapVertical from "./swap-vertical.svg?url";
import tag from "./tag.svg?url";
import user from "./user.svg?url";
import x from "./x.svg?url";

export const folioIcons = {
  "ai-claude": aiClaude,
  "ai-claudecode": aiClaudecode,
  "ai-codex": aiCodex,
  "ai-cursor": aiCursor,
  "ai-deepseek": aiDeepseek,
  "ai-devin": aiDevin,
  "ai-githubcopilot": aiGithubcopilot,
  "ai-grok": aiGrok,
  "ai-mcp": aiMcp,
  "ai-openai": aiOpenai,
  "ai-opencode": aiOpencode,
  "ai-qoder": aiQoder,
  "alert-triangle": alertTriangle,
  "answer-circle": answerCircle,
  "answer-minus": answerMinus,
  "answer-plus": answerPlus,
  "arrow-right": arrowRight,
  "arrow-up": arrowUp,
  bilibili,
  caret,
  "caret-right": caretRight,
  categories,
  check,
  "check-alt": checkAlt,
  "chevron-down": chevronDown,
  "chevron-down-alt": chevronDownAlt,
  "chevron-left": chevronLeft,
  "chevrons-up": chevronsUp,
  close,
  columns,
  copy,
  "copy-alt": copyAlt,
  copyright,
  dots,
  download,
  expand,
  github,
  home,
  info,
  keyboard,
  languages,
  list,
  mail,
  menu,
  microphone,
  monitor,
  palette,
  paperclip,
  printer,
  qq,
  rss,
  search,
  "send-arrow": sendArrow,
  sitemap,
  sliders,
  sparkle,
  "swap-horizontal": swapHorizontal,
  "swap-vertical": swapVertical,
  tag,
  user,
  x,
} as const;

export type FolioIconName = keyof typeof folioIcons;

/** Returns the external SVG fragment URL (`<url>#i`) for `<use href>`. */
export function iconHref(name: FolioIconName): string {
  return `${folioIcons[name]}#i`;
}

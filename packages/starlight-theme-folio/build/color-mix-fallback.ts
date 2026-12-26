/**
 * `color-mix()` legacy fallback (Chrome < 111 / Safari < 16.2 / Firefox < 113).
 *
 * Companion channel custom properties (`--x-r` / `--x-g` / `--x-b`, plus `--x-a`
 * when alpha < 1) are emitted alongside color custom property definitions, and
 * `color-mix()` declarations are rewritten into a cascade-safe fallback pair:
 * - values containing `var()` get their fallback value in place and the original
 *   `color-mix()` rule cloned into a sibling
 *   `@supports (color: color-mix(in srgb, red, red))` block inside the same parent
 *   at-rule (legacy engines fail at computed-value time on `var()` declarations,
 *   which would otherwise beat a preceding fallback declaration);
 * - pure-static `color-mix()` values get a plain fallback declaration inserted
 *   before the original (dropped at parse time by legacy engines).
 */
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import type { AtRule, Declaration, Node, Rule } from "postcss";

const CHANNELS = ["r", "g", "b"] as const;
const SUPPORTS_PARAMS = "(color: color-mix(in srgb, red, red))";
const MIX_SPACES = /^in\s+(srgb|srgb-linear|oklab|oklch|lab|lch|hwb|xyz|xyz-d50|xyz-d65)$/;

const NAMED: Record<string, [number, number, number, number]> = {
  transparent: [0, 0, 0, 0],
  aliceblue: [240, 248, 255, 1],
  antiquewhite: [250, 235, 215, 1],
  aqua: [0, 255, 255, 1],
  aquamarine: [127, 255, 212, 1],
  azure: [240, 255, 255, 1],
  beige: [245, 245, 220, 1],
  bisque: [255, 228, 196, 1],
  black: [0, 0, 0, 1],
  blanchedalmond: [255, 235, 205, 1],
  blue: [0, 0, 255, 1],
  blueviolet: [138, 43, 226, 1],
  brown: [165, 42, 42, 1],
  burlywood: [222, 184, 135, 1],
  cadetblue: [95, 158, 160, 1],
  chartreuse: [127, 255, 0, 1],
  chocolate: [210, 105, 30, 1],
  coral: [255, 127, 80, 1],
  cornflowerblue: [100, 149, 237, 1],
  cornsilk: [255, 248, 220, 1],
  crimson: [220, 20, 60, 1],
  cyan: [0, 255, 255, 1],
  darkblue: [0, 0, 139, 1],
  darkcyan: [0, 139, 139, 1],
  darkgoldenrod: [184, 134, 11, 1],
  darkgray: [169, 169, 169, 1],
  darkgreen: [0, 100, 0, 1],
  darkgrey: [169, 169, 169, 1],
  darkkhaki: [189, 183, 107, 1],
  darkmagenta: [139, 0, 139, 1],
  darkolivegreen: [85, 107, 47, 1],
  darkorange: [255, 140, 0, 1],
  darkorchid: [153, 50, 204, 1],
  darkred: [139, 0, 0, 1],
  darksalmon: [233, 150, 122, 1],
  darkseagreen: [143, 188, 143, 1],
  darkslateblue: [72, 61, 139, 1],
  darkslategray: [47, 79, 79, 1],
  darkslategrey: [47, 79, 79, 1],
  darkturquoise: [0, 206, 209, 1],
  darkviolet: [148, 0, 211, 1],
  deeppink: [255, 20, 147, 1],
  deepskyblue: [0, 191, 255, 1],
  dimgray: [105, 105, 105, 1],
  dimgrey: [105, 105, 105, 1],
  dodgerblue: [30, 144, 255, 1],
  firebrick: [178, 34, 34, 1],
  floralwhite: [255, 250, 240, 1],
  forestgreen: [34, 139, 34, 1],
  fuchsia: [255, 0, 255, 1],
  gainsboro: [220, 220, 220, 1],
  ghostwhite: [248, 248, 255, 1],
  gold: [255, 215, 0, 1],
  goldenrod: [218, 165, 32, 1],
  gray: [128, 128, 128, 1],
  green: [0, 128, 0, 1],
  greenyellow: [173, 255, 47, 1],
  grey: [128, 128, 128, 1],
  honeydew: [240, 255, 240, 1],
  hotpink: [255, 105, 180, 1],
  indianred: [205, 92, 92, 1],
  indigo: [75, 0, 130, 1],
  ivory: [255, 255, 240, 1],
  khaki: [240, 230, 140, 1],
  lavender: [230, 230, 250, 1],
  lavenderblush: [255, 240, 245, 1],
  lawngreen: [124, 252, 0, 1],
  lemonchiffon: [255, 250, 205, 1],
  lightblue: [173, 216, 230, 1],
  lightcoral: [240, 128, 128, 1],
  lightcyan: [224, 255, 255, 1],
  lightgoldenrodyellow: [250, 250, 210, 1],
  lightgray: [211, 211, 211, 1],
  lightgreen: [144, 238, 144, 1],
  lightgrey: [211, 211, 211, 1],
  lightpink: [255, 182, 193, 1],
  lightsalmon: [255, 160, 122, 1],
  lightseagreen: [32, 178, 170, 1],
  lightskyblue: [135, 206, 250, 1],
  lightslategray: [119, 136, 153, 1],
  lightslategrey: [119, 136, 153, 1],
  lightsteelblue: [176, 196, 222, 1],
  lightyellow: [255, 255, 224, 1],
  lime: [0, 255, 0, 1],
  limegreen: [50, 205, 50, 1],
  linen: [250, 240, 230, 1],
  magenta: [255, 0, 255, 1],
  maroon: [128, 0, 0, 1],
  mediumaquamarine: [102, 205, 170, 1],
  mediumblue: [0, 0, 205, 1],
  mediumorchid: [186, 85, 211, 1],
  mediumpurple: [147, 112, 219, 1],
  mediumseagreen: [60, 179, 113, 1],
  mediumslateblue: [123, 104, 238, 1],
  mediumspringgreen: [0, 250, 154, 1],
  mediumturquoise: [72, 209, 204, 1],
  midnightblue: [25, 25, 112, 1],
  mintcream: [245, 255, 250, 1],
  mistyrose: [255, 228, 225, 1],
  moccasin: [255, 228, 181, 1],
  navajowhite: [255, 222, 173, 1],
  navy: [0, 0, 128, 1],
  oldlace: [253, 245, 230, 1],
  olive: [128, 128, 0, 1],
  olivedrab: [107, 142, 35, 1],
  orange: [255, 165, 0, 1],
  orangered: [255, 69, 0, 1],
  orchid: [218, 112, 214, 1],
  palegoldenrod: [238, 232, 170, 1],
  palegreen: [152, 251, 152, 1],
  paleturquoise: [175, 238, 238, 1],
  palevioletred: [219, 112, 147, 1],
  papayawhip: [255, 239, 213, 1],
  peachpuff: [255, 218, 185, 1],
  peru: [205, 133, 63, 1],
  pink: [255, 192, 203, 1],
  plum: [221, 160, 221, 1],
  powderblue: [176, 224, 230, 1],
  purple: [128, 0, 128, 1],
  rebeccapurple: [102, 51, 153, 1],
  red: [255, 0, 0, 1],
  rosybrown: [188, 143, 143, 1],
  royalblue: [65, 105, 225, 1],
  saddlebrown: [139, 69, 19, 1],
  salmon: [250, 128, 114, 1],
  sandybrown: [244, 164, 96, 1],
  seagreen: [46, 139, 87, 1],
  seashell: [255, 245, 238, 1],
  sienna: [160, 82, 45, 1],
  silver: [192, 192, 192, 1],
  skyblue: [135, 206, 235, 1],
  slateblue: [106, 90, 205, 1],
  slategray: [112, 128, 144, 1],
  slategrey: [112, 128, 144, 1],
  snow: [255, 250, 250, 1],
  springgreen: [0, 255, 127, 1],
  steelblue: [70, 130, 180, 1],
  tan: [210, 180, 140, 1],
  teal: [0, 128, 128, 1],
  thistle: [216, 191, 216, 1],
  tomato: [255, 99, 71, 1],
  turquoise: [64, 224, 208, 1],
  violet: [238, 130, 238, 1],
  wheat: [245, 222, 179, 1],
  white: [255, 255, 255, 1],
  whitesmoke: [245, 245, 245, 1],
  yellow: [255, 255, 0, 1],
  yellowgreen: [154, 205, 50, 1],
};

export interface StaticRgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface StaticOperand extends StaticRgba {
  kind: "static";
}

interface VarOperand {
  kind: "var";
  name: string;
  fallback: Operand | null;
}

interface MixOperand {
  kind: "mix";
  mix: ParsedMix;
}

type Operand = StaticOperand | VarOperand | MixOperand;

interface ParsedMix {
  operands: Array<[Operand, number]>;
}

interface ChannelExpr {
  num?: number;
  css?: string;
  complete?: boolean;
}

export interface MixCallRange {
  start: number;
  end: number;
  text: string;
}

export interface ColorMixFallbackResult {
  css: string;
  fallbacks: number;
  companions: number;
}

function fmt(n: number): string {
  return String(Number(n.toFixed(4)));
}

function splitTopLevel(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of text) {
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    if (ch === "," && depth === 0) {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  return parts;
}

/** Find balanced `color-mix(...)` spans in a CSS value or text block. */
export function findMixCalls(text: string): MixCallRange[] {
  const calls: MixCallRange[] = [];
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf("color-mix(", i);
    if (start < 0) break;
    let depth = 0;
    let end = -1;
    for (let j = start + 9; j < text.length; j++) {
      if (text[j] === "(") depth += 1;
      else if (text[j] === ")") {
        depth -= 1;
        if (depth === 0) {
          end = j + 1;
          break;
        }
      }
    }
    if (end < 0) break;
    calls.push({ start, end, text: text.slice(start, end) });
    i = end;
  }
  return calls;
}

function isCall(text: string, name: string): boolean {
  const prefix = `${name}(`;
  if (!text.startsWith(prefix) || !text.endsWith(")")) return false;
  let depth = 0;
  for (let j = prefix.length - 1; j < text.length - 1; j++) {
    if (text[j] === "(") depth += 1;
    else if (text[j] === ")") {
      depth -= 1;
      if (depth === 0) return false;
    }
  }
  return depth === 1;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let rgb: [number, number, number];
  if (hp < 1) rgb = [c, x, 0];
  else if (hp < 2) rgb = [x, c, 0];
  else if (hp < 3) rgb = [0, c, x];
  else if (hp < 4) rgb = [0, x, c];
  else if (hp < 5) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const m = l - c / 2;
  return [rgb[0], rgb[1], rgb[2]].map(v => (v + m) * 255) as [number, number, number];
}

function channelNumber(tok: string, scale: number): number | null {
  const t = tok.trim();
  if (t.endsWith("%")) {
    const n = Number.parseFloat(t);
    return Number.isFinite(n) ? (n / 100) * scale : null;
  }
  const n = Number.parseFloat(t);
  return Number.isFinite(n) ? n : null;
}

function hueNumber(tok: string): number | null {
  const t = tok.trim().toLowerCase();
  const n = Number.parseFloat(t);
  if (!Number.isFinite(n)) return null;
  if (t.endsWith("turn")) return n * 360;
  if (t.endsWith("rad")) return (n * 180) / Math.PI;
  if (t.endsWith("grad")) return n * 0.9;
  return n;
}

/** Parse static color: hex, rgb()/rgba(), hsl()/hsla(), or named CSS colors. */
export function parseColor(raw: string): StaticRgba | null {
  const s = raw.trim();
  const lower = s.toLowerCase();
  if (lower in NAMED) {
    const [r, g, b, a] = NAMED[lower]!;
    return { r, g, b, a };
  }
  if (s[0] === "#") {
    const h = s.slice(1);
    if (!/^[0-9a-f]+$/i.test(h)) return null;
    const short = h.length === 3 || h.length === 4;
    if (!short && h.length !== 6 && h.length !== 8) return null;
    const comp = (i: number) =>
      short ? Number.parseInt(h[i]! + h[i]!, 16) : Number.parseInt(h.slice(i * 2, i * 2 + 2), 16);
    return {
      r: comp(0),
      g: comp(1),
      b: comp(2),
      a: h.length === 4 ? comp(3) / 255 : h.length === 8 ? comp(6) / 255 : 1,
    };
  }
  const m = lower.match(/^(rgba?|hsla?)\(([\s\S]*)\)$/);
  if (!m) return null;
  const parts = (m[2]!.includes(",") ? m[2]!.split(",") : m[2]!.replace(/\//g, " / ").split(/\s+/))
    .map(p => p.trim())
    .filter(p => p && p !== "/");
  if (parts.length < 3 || parts.length > 4) return null;
  let rgb: number[];
  if (m[1]!.startsWith("rgb")) {
    const nums = parts.slice(0, 3).map(p => channelNumber(p, 255));
    if (nums.some(n => n === null)) return null;
    rgb = nums as number[];
  } else {
    const h = hueNumber(parts[0]!);
    const sPct = channelNumber(parts[1]!, 1);
    const lPct = channelNumber(parts[2]!, 1);
    if (h === null || sPct === null || lPct === null) return null;
    rgb = hslToRgb(h, sPct, lPct);
  }
  const a = parts.length === 4 ? channelNumber(parts[3]!, 1) : 1;
  if (a === null) return null;
  return { r: rgb[0]!, g: rgb[1]!, b: rgb[2]!, a };
}

function splitPercent(part: string): { text: string; p: number | null } {
  const s = part.trim();
  const tail = s.match(/^([\s\S]*?)\s+([\d.]+)%$/);
  if (tail) return { text: tail[1]!, p: Number.parseFloat(tail[2]!) };
  const head = s.match(/^([\d.]+)%\s+([\s\S]*)$/);
  if (head) return { text: head[2]!, p: Number.parseFloat(head[1]!) };
  return { text: s, p: null };
}

function parseOperand(text: string): Operand | null {
  const s = text.trim();
  if (isCall(s, "var")) {
    const inner = s.slice(4, -1);
    const ci = inner.indexOf(",");
    const name = (ci < 0 ? inner : inner.slice(0, ci)).trim();
    if (!/^--[\w-]+$/.test(name)) return null;
    if (ci < 0) return { kind: "var", name, fallback: null };
    const fallback = parseOperand(inner.slice(ci + 1));
    return fallback ? { kind: "var", name, fallback } : null;
  }
  if (isCall(s, "color-mix")) {
    const mix = parseMix(s);
    return mix ? { kind: "mix", mix } : null;
  }
  const c = parseColor(s);
  return c ? { kind: "static", ...c } : null;
}

function parseMix(text: string): ParsedMix | null {
  if (!isCall(text, "color-mix")) return null;
  const parts = splitTopLevel(text.slice(10, -1));
  if (parts.length !== 3) return null;
  if (!MIX_SPACES.test(parts[0]!.trim().toLowerCase())) return null;
  const a = splitPercent(parts[1]!);
  const b = splitPercent(parts[2]!);
  let p1 = a.p ?? 100 - (b.p ?? 50);
  let p2 = b.p ?? 100 - (a.p ?? 50);
  if (p1 < 0 || p2 < 0) return null;
  const sum = p1 + p2;
  if (sum <= 0) return null;
  if (sum > 100) {
    p1 = (p1 / sum) * 100;
    p2 = (p2 / sum) * 100;
  }
  const c1 = parseOperand(a.text);
  const c2 = parseOperand(b.text);
  if (!c1 || !c2) return null;
  return {
    operands: [
      [c1, p1 / 100],
      [c2, p2 / 100],
    ],
  };
}

function channelExpr(op: Operand, k: number): ChannelExpr | null {
  if (op.kind === "static") return { num: [op.r, op.g, op.b][k] };
  if (op.kind === "var") {
    const base = `var(${op.name}-${CHANNELS[k]}`;
    if (!op.fallback) return { css: `${base})` };
    const fb = channelExpr(op.fallback, k);
    if (!fb) return null;
    return { css: `${base}, ${fb.css ?? fmt(fb.num!)})` };
  }
  if (op.kind === "mix") return mixChannel(op.mix, k);
  return null;
}

function alphaExpr(op: Operand): ChannelExpr | null {
  if (op.kind === "static") return { num: op.a };
  if (op.kind === "var") {
    const base = `var(${op.name}-a`;
    if (!op.fallback) return { css: `${base}, 1)` };
    const fb = alphaExpr(op.fallback);
    if (!fb) return null;
    return { css: `${base}, ${fb.css ?? fmt(fb.num!)})` };
  }
  if (op.kind === "mix") return mixAlpha(op.mix);
  return null;
}

function combine(terms: ChannelExpr[]): ChannelExpr {
  if (terms.length === 0) return { num: 0 };
  if (terms.every(t => t.num !== undefined)) {
    return { num: terms.reduce((a, b) => a + b.num!, 0) };
  }
  if (terms.length === 1 && terms[0]!.complete) return { css: terms[0]!.css };
  return {
    css: `calc(${terms.map(t => (t.num !== undefined ? fmt(t.num) : t.css)).join(" + ")})`,
  };
}

function weighted(expr: ChannelExpr, w: number): ChannelExpr {
  if (expr.num !== undefined) return { num: expr.num * w };
  return w === 1 ? { css: expr.css, complete: true } : { css: `${expr.css} * ${fmt(w)}` };
}

function mixChannel(mix: ParsedMix, k: number): ChannelExpr | null {
  const active = mix.operands.filter(([op, w]) => w > 0 && !(op.kind === "static" && op.a === 0));
  if (active.length === 1) return channelExpr(active[0]![0], k);
  const terms: ChannelExpr[] = [];
  for (const [op, w] of active) {
    const e = channelExpr(op, k);
    if (!e) return null;
    terms.push(weighted(e, w));
  }
  return combine(terms);
}

function mixAlpha(mix: ParsedMix): ChannelExpr | null {
  const terms: ChannelExpr[] = [];
  for (const [op, w] of mix.operands) {
    if (w <= 0 || (op.kind === "static" && op.a === 0)) continue;
    const e = alphaExpr(op);
    if (!e) return null;
    terms.push(weighted(e, w));
  }
  return combine(terms);
}

/** Compute fallback `rgb()` / `rgba()` string for one `color-mix(...)` call. */
export function mixFallback(text: string): string | null {
  const mix = parseMix(text);
  if (!mix) return null;
  const ch = [0, 1, 2].map(k => mixChannel(mix, k));
  const alpha = mixAlpha(mix);
  if (ch.some(c => !c) || !alpha) return null;
  const channels = ch.map(c => (c!.num !== undefined ? String(Math.round(c!.num)) : c!.css));
  if (alpha.num !== undefined && alpha.num >= 1) return `rgb(${channels.join(", ")})`;
  const a = alpha.num !== undefined ? fmt(alpha.num) : alpha.css;
  return `rgba(${channels.join(", ")}, ${a})`;
}

/** Replace every `color-mix(...)` in a declaration value, or return null. */
export function fallbackValue(value: string): string | null {
  let out = "";
  let i = 0;
  for (const call of findMixCalls(value)) {
    const fb = mixFallback(call.text);
    if (!fb) return null;
    out += value.slice(i, call.start) + fb;
    i = call.end;
  }
  return out + value.slice(i);
}

/** Channel companion declarations for a custom property value. */
export function companionDecls(
  prop: string,
  value: string
): Array<{ prop: string; value: string }> | null {
  const op = parseOperand(value.replace(/!important\s*$/, "").trim());
  if (!op) return null;
  const out: Array<{ prop: string; value: string }> = [];
  for (let k = 0; k < 3; k++) {
    const e = channelExpr(op, k);
    if (!e) return null;
    out.push({
      prop: `${prop}-${CHANNELS[k]}`,
      value: e.num !== undefined ? String(Math.round(e.num)) : e.css!,
    });
  }
  const a = alphaExpr(op);
  if (!a) return null;
  if (a.num === undefined || a.num < 1) {
    out.push({ prop: `${prop}-a`, value: a.num !== undefined ? fmt(a.num) : a.css! });
  }
  return out;
}

function isCompanionProp(prop: string): boolean {
  return /-(?:r|g|b|a)$/.test(prop);
}

function isInsideKeyframes(node: Node): boolean {
  let cur: Node | undefined = node.parent;
  while (cur) {
    if (cur.type === "atrule" && /keyframes$/i.test((cur as AtRule).name)) return true;
    cur = cur.parent;
  }
  return false;
}

/**
 * Add channel companion variables and `color-mix()` fallbacks to CSS.
 * Never flattens `@layer` / `@media` — clones stay in their original parent at-rule.
 */
export function applyColorMixFallback(
  css: string,
  needed: ReadonlySet<string>
): ColorMixFallbackResult {
  const root = postcss.parse(css);
  let fallbacks = 0;
  let companions = 0;

  const rules: Rule[] = [];
  root.walkRules(rule => {
    rules.push(rule);
  });

  for (const rule of rules) {
    if (isInsideKeyframes(rule)) continue;
    const decls = (rule.nodes ?? []).filter((n): n is Declaration => n.type === "decl");

    for (const decl of [...decls]) {
      if (!decl.prop.startsWith("--") || !needed.has(decl.prop) || isCompanionProp(decl.prop)) {
        continue;
      }
      const comps = companionDecls(decl.prop, decl.value);
      if (!comps) continue;
      let ref: Node = decl;
      for (const c of comps) {
        const node = postcss.decl({ prop: c.prop, value: c.value });
        ref.after(node);
        ref = node;
        companions += 1;
      }
    }

    const mixDecls = decls.filter(d => d.value.includes("color-mix("));
    if (mixDecls.length === 0) continue;

    const firstIndex = rule.nodes.indexOf(mixDecls[0]!);
    const needsSupports = mixDecls.some(d => d.value.includes("var("));
    const tail = needsSupports ? rule.nodes.slice(firstIndex).map(n => n.clone()) : [];

    for (const decl of mixDecls) {
      const fb = fallbackValue(decl.value);
      if (!fb) continue;
      if (needsSupports) {
        decl.value = fb;
      } else {
        decl.before(postcss.decl({ prop: decl.prop, value: fb, important: decl.important }));
      }
      fallbacks += 1;
    }

    if (tail.length > 0) {
      const clone = rule.clone({ nodes: [] });
      for (const node of tail) clone.append(node);
      rule.after(postcss.atRule({ name: "supports", params: SUPPORTS_PARAMS, nodes: [clone] }));
    }
  }

  return { css: root.toString(), fallbacks, companions };
}

/* ---------- Needed variable collection ---------- */

function walkFiles(dir: string, test: (name: string) => boolean, out: string[] = []): string[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) {
        continue;
      }
      walkFiles(full, test, out);
    } else if (test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function collectVarNames(op: Operand, out: Set<string>): void {
  if (op.kind === "var") {
    out.add(op.name);
    if (op.fallback) collectVarNames(op.fallback, out);
  } else if (op.kind === "mix") {
    for (const [inner] of op.mix.operands) collectVarNames(inner, out);
  }
}

const CUSTOM_PROP_DEF_RE = /(--[\w-]+)\s*:\s*([^;{}]+)[;}]/g;
const VAR_REF_RE = /var\(\s*(--[\w-]+)/g;

function scanTextForVars(text: string, needed: Set<string>, defs: Map<string, string[]>): void {
  if (text.includes("color-mix(")) {
    for (const call of findMixCalls(text)) {
      const mix = parseMix(call.text);
      if (!mix) continue;
      for (const [op] of mix.operands) collectVarNames(op, needed);
    }
  }
  for (const m of text.matchAll(CUSTOM_PROP_DEF_RE)) {
    const list = defs.get(m[1]!);
    if (list) list.push(m[2]!);
    else defs.set(m[1]!, [m[2]!]);
  }
}

function closeAliasChain(needed: Set<string>, defs: Map<string, string[]>): void {
  let grew = true;
  while (grew) {
    grew = false;
    for (const name of [...needed]) {
      for (const value of defs.get(name) ?? []) {
        for (const m of value.matchAll(VAR_REF_RE)) {
          if (!needed.has(m[1]!)) {
            needed.add(m[1]!);
            grew = true;
          }
        }
      }
    }
  }
}

/**
 * Incrementally collect `color-mix()` variable names (plus their alias chain) from
 * one CSS string into `needed`. Used by the Vite plugin when unseen CSS modules are
 * transformed during dev/build.
 */
export function collectNeededVarsFromCss(css: string, needed: Set<string>): number {
  const defs = new Map<string, string[]>();
  scanTextForVars(css, needed, defs);
  const before = needed.size;
  closeAliasChain(needed, defs);
  return needed.size - before;
}

/**
 * Scan `.css` and `.astro` files under the given directories (or individual file
 * paths) for `color-mix()` variable references and follow `var(--x)` alias chains
 * through custom property definitions to closure.
 */
export function collectNeededVars(scanDirs: Iterable<string> | string): Set<string> {
  const dirs = typeof scanDirs === "string" ? [scanDirs] : [...scanDirs];
  const files: string[] = [];
  for (const entry of dirs) {
    if (!entry) continue;
    const clean = entry.replace(/\/\*\*?\/?.*$/, "");
    let stat: fs.Stats | undefined;
    try {
      stat = fs.statSync(clean);
    } catch {
      continue;
    }
    if (stat.isDirectory()) {
      walkFiles(clean, name => /\.(?:css|astro)$/.test(name), files);
    } else if (stat.isFile() && /\.(?:css|astro)$/.test(clean)) {
      files.push(clean);
    }
  }

  const needed = new Set<string>();
  const defs = new Map<string, string[]>();
  for (const file of files) {
    let text: string;
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    scanTextForVars(text, needed, defs);
  }
  closeAliasChain(needed, defs);
  return needed;
}

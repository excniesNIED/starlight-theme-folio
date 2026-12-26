/**
 * Pure, Node-testable user-agent detector for Folio's browser compatibility notice.
 * Ported from BrushUp `public/browser-detect.js`.
 */

export const BROWSER_ICON_KEYS = [
  "browser",
  "chrome",
  "edge",
  "firefox",
  "safari",
  "brave",
  "vivaldi",
  "360-browser",
  "helium",
  "supermium",
  "ie",
  "qq-browser",
  "wechat-browser",
] as const;

export type BrowserIconKey = (typeof BROWSER_ICON_KEYS)[number];

export interface BrowserInfo {
  browser: string;
  version: string;
  engine: string;
  engineVersion: string;
  os: string;
  osKey: string;
  icon: string;
  warn: boolean;
}

type OsTuple = readonly [string, string];

const WINDOWS_NT: Record<string, OsTuple> = {
  "5.1": ["Windows XP", "win-xp"],
  "5.2": ["Windows XP 64-bit / Server 2003", "win-xp"],
  "6.0": ["Windows Vista", "win-vista"],
  "6.1": ["Windows 7", "win-7"],
  "6.2": ["Windows 8", "win-8"],
  "6.3": ["Windows 8.1", "win-8.1"],
  "10.0": ["Windows 10 / 11", "win-10"],
};

interface ProductRule {
  name: string;
  icon: BrowserIconKey;
  pattern: RegExp;
}

const PRODUCTS: readonly ProductRule[] = [
  { name: "WeChat", icon: "wechat-browser", pattern: /\bMicroMessenger(?:\/([\d.]+))?\b/i },
  {
    name: "QQ WebView",
    icon: "qq-browser",
    pattern: /\b(?:QQ|TIM)\/([\d.]+)|\bQQTheme\b|\bMQQBrowser\/.*\bTBS\//i,
  },
  {
    name: "QQ Browser",
    icon: "qq-browser",
    pattern: /\b(?:MQQBrowser|QQBrowser)(?:\/([\d.]+))?\b/i,
  },
  {
    name: "360 Extreme Browser",
    icon: "360-browser",
    pattern: /\b(?:360Chrome|360EE)(?:\/([\d.]+))?\b/i,
  },
  {
    name: "360 Safe Browser",
    icon: "360-browser",
    pattern: /\b(?:360SE|QihooBrowser)(?:\/([\d.]+))?\b/i,
  },
  { name: "Supermium", icon: "supermium", pattern: /\bSupermium(?:\/([\d.]+))?\b/i },
  { name: "Helium", icon: "helium", pattern: /\bHelium\/([\d.]+)/i },
  { name: "Microsoft Edge", icon: "edge", pattern: /\b(?:Edge|Edg|EdgA|EdgiOS)\/([\d.]+)/i },
  { name: "Vivaldi", icon: "vivaldi", pattern: /\bVivaldi\/([\d.]+)/i },
  { name: "Opera", icon: "browser", pattern: /\b(?:OPR|OPiOS)\/([\d.]+)/i },
  { name: "Brave", icon: "brave", pattern: /\bBrave\/([\d.]+)/i },
  { name: "Samsung Internet", icon: "browser", pattern: /\bSamsungBrowser\/([\d.]+)/i },
  { name: "UC Browser", icon: "browser", pattern: /\bUCBrowser\/([\d.]+)/i },
  { name: "Quark", icon: "browser", pattern: /\bQuark\/([\d.]+)/i },
  { name: "Firefox", icon: "firefox", pattern: /\b(?:Firefox|FxiOS|Fennec)\/([\d.]+)/i },
  { name: "Chrome", icon: "chrome", pattern: /\bCriOS\/([\d.]+)/i },
];

function value(ua: string, pattern: RegExp): string {
  const match = pattern.exec(ua);
  return match?.[1] ?? "";
}

function olderThan(version: string, major: number, minor: number): boolean {
  if (!version) return false;
  const parts = version.split(".");
  const actualMajor = Number(parts[0]);
  return (
    Number.isFinite(actualMajor) &&
    (actualMajor < major || (actualMajor === major && Number(parts[1]) < minor))
  );
}

function normalizeIcon(key: string): BrowserIconKey {
  return (BROWSER_ICON_KEYS as readonly string[]).includes(key)
    ? (key as BrowserIconKey)
    : "browser";
}

/** Detect browser, rendering engine, OS and whether modern CSS support is at risk. */
export function detectBrowser(ua: string, maxTouchPoints = 0): BrowserInfo {
  const source = typeof ua === "string" ? ua : "";
  let os = "Unknown OS";
  let osKey = "unknown";
  let iosVersion = "";
  const isMac = /\bMacintosh\b|\bMac OS X\b/i.test(source);
  const isIPad = /\biPad\b/i.test(source) || (isMac && maxTouchPoints > 1);
  const android = /\bAndroid\b/i.test(source);
  const nt = value(source, /\bWindows NT (\d+\.\d+)/i);

  if (isIPad || /\b(?:iPhone|iPod)\b/i.test(source)) {
    iosVersion = (value(source, /\bOS ([\d_.]+) like Mac OS X/i) || "").replace(/_/g, ".");
    os = `${isIPad ? "iPadOS" : "iOS"}${iosVersion ? ` ${iosVersion}` : ""}`;
    osKey = "ios";
  } else if (/\bWindows Phone\b/i.test(source)) {
    os = "Windows Phone";
  } else if (nt && WINDOWS_NT[nt]) {
    [os, osKey] = WINDOWS_NT[nt]!;
  } else if (/\bWindows XP\b/i.test(source)) {
    os = "Windows XP";
    osKey = "win-xp";
  } else if (/\bWindows\b/i.test(source)) {
    os = "Windows";
  } else if (isMac) {
    const macVersion = (value(source, /\bMac OS X ([\d_.]+)/i) || "").replace(/_/g, ".");
    // Many browsers freeze 10.15.7 in reduced UA strings.
    os = `macOS${macVersion && macVersion !== "10.15.7" ? ` ${macVersion}` : ""}`;
    osKey = olderThan(macVersion, 10, 12)
      ? "mac-older"
      : olderThan(macVersion, 10, 15)
        ? "mac-old"
        : macVersion && !olderThan(macVersion, 13, 0)
          ? "mac-modern"
          : "mac-intermediate";
  } else if (android) {
    const androidVersion = value(source, /\bAndroid ([\d.]+)/i);
    os = `Android${androidVersion && !/\bAndroid 10; K\b/i.test(source) ? ` ${androidVersion}` : ""}`;
    osKey = "android";
  } else if (/\bCrOS\b/i.test(source)) {
    os = "ChromeOS";
    osKey = "chromeos";
  } else if (/\bLinux\b/i.test(source)) {
    os = "Linux";
    osKey = /\b(?:i[3-6]86|armv[5-8]l|riscv64|ppc64le|loongarch64|s390x)\b/i.test(source)
      ? "linux-other-arch"
      : "linux";
  }

  const edgeHtml = value(source, /\bEdge\/([\d.]+)/i);
  const trident = value(source, /\bTrident\/(\d+)/i);
  const msie = value(source, /\bMSIE ([\d.]+)/i);
  const chromium = value(source, /\b(?:Chrome|Chromium)\/([\d.]+)/i);
  const firefox = value(source, /\b(?:Firefox|Fennec)\/([\d.]+)/i);
  const rv = value(source, /\brv:([\d.]+)/i);
  const appleWebKit = value(source, /\bAppleWebKit\/([\d.]+)/i);
  const safariVersion = /\bSafari\//i.test(source) ? value(source, /\bVersion\/([\d.]+)/i) : "";
  let engine = "unknown";
  let engineVersion = "";
  let warn = false;

  if (edgeHtml) {
    engine = "edgehtml";
    engineVersion = edgeHtml;
    warn = true;
  } else if (trident || msie) {
    engine = "ie";
    engineVersion = trident && Number(trident) >= 4 ? rv || `${Number(trident) + 4}.0` : msie;
    warn = true;
  } else if (osKey === "ios" && (appleWebKit || /\b(?:CriOS|FxiOS|EdgiOS)\//i.test(source))) {
    engine = "webkit";
    engineVersion = iosVersion || safariVersion;
    warn = olderThan(engineVersion, 16, 2);
  } else if (chromium || /\b(?:Edg|EdgA|OPR|Vivaldi)\//i.test(source)) {
    engine = "chromium";
    engineVersion = chromium;
    warn = olderThan(engineVersion, 111, 0);
  } else if (firefox || /\bGecko\/\d/i.test(source)) {
    engine = "firefox";
    engineVersion = rv || firefox;
    warn = olderThan(engineVersion, 113, 0);
  } else if (appleWebKit) {
    engine = "webkit";
    engineVersion = !android && osKey.indexOf("linux") !== 0 ? safariVersion : "";
    warn = olderThan(engineVersion, 16, 2);
  }

  let browser = "Unknown Browser";
  let version = "";
  let icon: BrowserIconKey = "browser";
  for (const product of PRODUCTS) {
    const match = product.pattern.exec(source);
    if (!match) continue;
    browser = product.name;
    icon = product.icon;
    version = match[1] || "";
    break;
  }

  if (browser === "Unknown Browser") {
    if (engine === "ie") {
      browser = "Internet Explorer";
      version = engineVersion;
      icon = "ie";
    } else if (chromium) {
      const webView = osKey === "android" && /;\s*wv\b/i.test(source);
      browser = webView ? "Android WebView" : /\bChromium\//i.test(source) ? "Chromium" : "Chrome";
      version = chromium;
      icon = webView ? "browser" : "chrome";
    } else if (engine === "webkit" && engineVersion && safariVersion) {
      browser = "Safari";
      version = safariVersion;
      icon = "safari";
    } else if (engine === "webkit" && android && safariVersion) {
      browser = "Android Browser";
      version = safariVersion;
      icon = "browser";
    }
  }

  return {
    browser,
    version,
    engine,
    engineVersion,
    os,
    osKey,
    icon: normalizeIcon(icon),
    warn,
  };
}

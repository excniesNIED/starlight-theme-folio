/**
 * Browser download catalog for Folio's compatibility notice.
 * Adapted from BrushUp `src/lib/browser-downloads.ts` with bilingual notes so
 * English pages never render untranslated Chinese strings.
 */

export interface LocalizedText {
  en: string;
  zh: string;
}

interface CatalogDownload {
  label: string;
  href: string;
  icon: string;
  note?: LocalizedText;
}

export interface BrowserDownload {
  label: string;
  href: string;
  icon: string;
  note?: string;
}

/** Pick localized string from a `{ en, zh }` pair. */
export function pickNote(text: LocalizedText | undefined, isZh: boolean): string | undefined {
  if (!text) return undefined;
  return isZh ? text.zh : text.en;
}

const chrome: CatalogDownload = {
  label: "Google Chrome",
  href: "https://www.google.cn/chrome/",
  icon: "chrome",
};
const edge: CatalogDownload = {
  label: "Microsoft Edge",
  href: "https://www.microsoft.com/zh-cn/edge/download",
  icon: "edge",
};
const firefox: CatalogDownload = {
  label: "Firefox",
  href: "https://www.firefox.com/zh-CN/download/all/",
  icon: "firefox",
};
const vivaldi: CatalogDownload = {
  label: "Vivaldi",
  href: "https://vivaldi.com/zh-hans/download/",
  icon: "vivaldi",
};
const brave: CatalogDownload = {
  label: "Brave",
  href: "https://brave.com/zh/download/",
  icon: "brave",
};
const browser360Legacy: CatalogDownload = {
  label: "360 Extreme Browser",
  href: "https://browser.360.cn/eex/",
  icon: "360-browser",
};
const helium: CatalogDownload = {
  label: "Helium",
  href: "https://helium.computer/download",
  icon: "helium",
};
const supermiumRelease: CatalogDownload = {
  label: "Supermium (GitHub releases)",
  href: "https://github.com/win32ss/supermium/releases",
  icon: "supermium",
};
const supermiumMirror: CatalogDownload = {
  label: "Supermium (SourceForge mirror)",
  href: "https://sourceforge.net/projects/supermium.mirror/files/",
  icon: "supermium",
  note: {
    en: "Third-party SourceForge mirror; useful if GitHub is slow. Choose the installer matching your Windows version and 32/64-bit architecture.",
    zh: "非官方 SourceForge 镜像；访问 GitHub 较慢时可试。请从文件列表选择与系统版本和位数匹配的安装包。",
  },
};
const supermiumSite: CatalogDownload = {
  label: "Supermium official site",
  href: "https://www.win32subsystem.live/supermium.html",
  icon: "supermium",
  note: {
    en: "Windows XP requires SP3; pick the build matching your Windows version and architecture.",
    zh: "Windows XP 须装 SP3；请选与你的 Windows 版本和位数匹配的安装包。",
  },
};
const macUpgrade: CatalogDownload = {
  label: "Apple: Update macOS",
  href: "https://support.apple.com/zh-cn/108382",
  icon: "download",
};
const linuxMirror: CatalogDownload = {
  label: "TUNA Open Source Mirror",
  href: "https://mirrors.tuna.tsinghua.edu.cn/",
  icon: "download",
  note: {
    en: "Tsinghua mirror for distribution software repositories (Ubuntu, Debian, Fedora, etc.).",
    zh: "可在此查本发行版软件源镜像配置，如 Ubuntu、Debian、Fedora。",
  },
};

function platformDownloads(osKey: string): CatalogDownload[] {
  switch (osKey) {
    case "win-xp":
    case "win-vista":
    case "win-7":
    case "win-8":
    case "win-8.1":
      return [supermiumRelease, browser360Legacy, supermiumMirror, supermiumSite];
    case "win-10":
    case "win-11":
      return [chrome, edge, firefox, vivaldi, brave, helium];
    case "mac-older":
      return [macUpgrade];
    case "mac-old":
      return [
        {
          label: "Firefox 115 ESR on macOS",
          href: "https://support.mozilla.org/en-US/kb/firefox-users-macos-1012-1013-1014-moving-to-extended-support",
          icon: "firefox",
        },
        macUpgrade,
      ];
    case "mac-intermediate":
      return [firefox, macUpgrade];
    case "mac-modern":
      return [chrome, edge, firefox, vivaldi, brave, helium];
    case "linux":
      return [
        firefox,
        chrome,
        edge,
        vivaldi,
        { ...brave, href: "https://brave.com/linux/" },
        {
          ...helium,
          note: {
            en: "For x86-64 or ARM64 systems; Debian, Ubuntu and Fedora packages on the official site.",
            zh: "适用于兼容的 x86-64 或 ARM64 系统；官网提供 Debian、Ubuntu、Fedora 等安装方式。",
          },
        },
        linuxMirror,
      ];
    case "linux-other-arch":
      return [firefox, linuxMirror];
    case "ios":
      return [
        {
          label: "Apple: Update iOS / iPadOS",
          href: "https://support.apple.com/zh-cn/118575",
          icon: "download",
        },
      ];
    case "android":
      return [];
    case "chromeos":
      return [
        {
          label: "Google: Update Chromebook",
          href: "https://support.google.com/chromebook/answer/177889?hl=zh-Hans",
          icon: "chrome",
        },
      ];
    default:
      return [];
  }
}

/** Fresh localized download entries for an OS key (optionally prioritizing current browser). */
export function browserDownloads(
  osKey: string,
  browserName?: string,
  isZh = false
): BrowserDownload[] {
  const entries = platformDownloads(osKey).map(entry => ({
    label: entry.label,
    href: entry.href,
    icon: entry.icon,
    ...(entry.note ? { note: pickNote(entry.note, isZh) } : {}),
  }));
  if (browserName) {
    const needle = browserName.toLowerCase();
    entries.sort((a, b) => {
      const am = a.label.toLowerCase().includes(needle) ? 0 : 1;
      const bm = b.label.toLowerCase().includes(needle) ? 0 : 1;
      return am - bm;
    });
  }
  return entries;
}

/** Localized platform-level upgrade note for an OS key. */
export function browserDownloadNote(osKey: string, isZh = false): string {
  const pair = ((): LocalizedText => {
    switch (osKey) {
      case "win-xp":
      case "win-vista":
      case "win-7":
      case "win-8":
      case "win-8.1":
        return {
          en: "If you cannot upgrade Windows yet, try Supermium first. Changing browsers does not restore OS security updates, so upgrade Windows when possible.",
          zh: "暂时不能升级 Windows，可以先试 Supermium。换浏览器不能让旧系统恢复安全更新，能升级时还是建议升级。",
        };
      case "win-10":
      case "win-11":
        return {
          en: "Installed browsers can usually update from their About page. Chrome or Edge are convenient alternatives.",
          zh: "已安装的浏览器通常可以在「关于」里更新。不方便下载时，可先试 Chrome 或 Edge。",
        };
      case "mac-older":
        return {
          en: "This macOS version is too old for current Firefox. Update macOS first, or use a device that still receives OS updates.",
          zh: "这版 macOS 太旧，装不了现在的 Firefox。请先升级 macOS；如果这台 Mac 不支持升级，建议换一台仍有系统更新的设备。",
        };
      case "mac-old":
        return {
          en: "macOS 10.12–10.14 can check Firefox 115 ESR compatibility. Prefer upgrading macOS first.",
          zh: "macOS 10.12 至 10.14 可查 Firefox 115 ESR 的兼容说明。请优先升级 macOS，再更新浏览器。",
        };
      case "mac-intermediate":
        return {
          en: "Check your macOS version in About This Mac. Firefox needs macOS 10.15+; Helium needs macOS 13+.",
          zh: "在「关于本机」查看实际 macOS 版本。Firefox 需要 macOS 10.15 或更新版本；Helium 需要 macOS 13 或更新版本。",
        };
      case "mac-modern":
        return {
          en: "Download the build matching your Mac (Apple silicon or Intel). Safari updates with macOS.",
          zh: "在官网下载适合本机的版本（Apple 芯片或 Intel）。Safari 随 macOS 更新。",
        };
      case "linux":
      case "linux-other-arch":
        return {
          en: "Update Firefox or Chromium through your distribution's package manager first; check OS mirrors if downloads are slow.",
          zh: "优先用本发行版的软件源更新 Firefox 或 Chromium；下载较慢时可查软件源镜像。",
        };
      case "ios":
        return {
          en: "Update iOS / iPadOS in Settings -> General -> Software Update. Third-party browsers on iOS still use system WebKit.",
          zh: "请在「设置 → 通用 → 软件更新」升级 iOS 或 iPadOS。多数浏览器在 iOS 上仍使用系统 WebKit。",
        };
      case "android":
        return {
          en: "Update your browser from your app store, and check system updates if no new browser version is offered.",
          zh: "请在应用商店更新浏览器。若收不到新版，可以先查看系统是否有更新。",
        };
      case "chromeos":
        return {
          en: "Chrome on a Chromebook updates with ChromeOS.",
          zh: "Chromebook 的 Chrome 随 ChromeOS 更新。",
        };
      default:
        return {
          en: "Operating system was not recognized. Confirm your OS version before choosing a browser installer.",
          zh: "未能识别系统。请先确认系统版本，再选择对应的浏览器安装包。",
        };
    }
  })();
  return isZh ? pair.zh : pair.en;
}

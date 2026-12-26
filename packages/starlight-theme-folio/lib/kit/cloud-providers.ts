/**
 * Cloud / netdisk provider registry and download-link override resolution for FileTree.
 * All icon references are resolved through `iconHref` (Folio's icon sprite URLs).
 */

import { iconHref } from "../../assets/icons/index.js";

export const GENERIC_CLOUD_PROVIDER_ICON = iconHref("download");

export interface CloudProviderDefinition {
  alias: string;
  name: string;
  /** Icon sprite URL (`iconHref(...)`) or custom external SVG fragment URL. */
  icon: string;
  aliases: string[];
  /** Whether this provider uses a multi-color brand mark. */
  brandColor?: boolean;
}

export interface ResolvedCloudProvider extends CloudProviderDefinition {
  matchedBy: string;
  custom?: boolean;
}

export type FileTreeDownloadLinkOverride =
  | string
  | null
  | false
  | {
      href?: string;
      target?: string;
      extractionCode?: string;
      description?: string;
      size?: string;
    };

export type FileTreeDownloadLinks = Record<string, FileTreeDownloadLinkOverride>;

export interface ResolvedFileTreeDownloadLink {
  href?: string;
  target?: string;
  extractionCode?: string;
  description?: string;
  size?: string;
}

const CLOUD_PROVIDER_DEFINITIONS: CloudProviderDefinition[] = [
  {
    alias: "115",
    name: "115",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["115", "115pan", "115网盘"],
  },
  {
    alias: "123pan",
    name: "123Pan",
    icon: iconHref("pan123"),
    aliases: ["123", "123pan", "123网盘"],
    brandColor: true,
  },
  {
    alias: "mobile",
    name: "China Mobile Cloud",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["mobile", "chinamobile", "中国移动云盘", "移动云盘"],
  },
  {
    alias: "ecloud",
    name: "eCloud",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["ecloud", "189cloud", "天翼云盘"],
  },
  {
    alias: "aliyundrive",
    name: "Aliyun Drive",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["aliyundrive", "alipan", "阿里云盘"],
  },
  {
    alias: "openlist",
    name: "OpenList",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["openlist", "alist", "OpenList", "AList"],
  },
  {
    alias: "baidu",
    name: "Baidu Netdisk",
    icon: iconHref("baidu"),
    aliases: ["baidu", "百度", "百度网盘", "百度云盘"],
    brandColor: true,
  },
  {
    alias: "album",
    name: "Yike Album",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["album", "yike", "一刻相册"],
  },
  {
    alias: "doubao",
    name: "Doubao",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["doubao", "doubaoshare", "豆包分享", "豆包"],
  },
  {
    alias: "gdrive",
    name: "Google Drive",
    icon: iconHref("cloud-gdrive"),
    aliases: ["gdrive", "googledrive", "google-drive", "google drive", "Google Drive"],
  },
  {
    alias: "lanzou",
    name: "Lanzou Cloud",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["lanzou", "lanzouyun", "蓝奏云", "蓝奏"],
  },
  {
    alias: "mseconds",
    name: "MSeconds",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["mseconds", "fenmiaozhen", "分秒帧"],
  },
  {
    alias: "mega",
    name: "MEGA",
    icon: iconHref("cloud-mega"),
    aliases: ["mega", "Mega"],
  },
  {
    alias: "onedrive",
    name: "OneDrive",
    icon: iconHref("cloud-onedrive"),
    aliases: ["onedrive", "OneDrive", "microsoftonedrive"],
  },
  {
    alias: "pikpak",
    name: "PikPak",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["pikpak", "PikPak"],
  },
  {
    alias: "quark",
    name: "Quark",
    icon: iconHref("quark"),
    aliases: ["quark", "夸克", "夸克网盘"],
    brandColor: true,
  },
  {
    alias: "smb",
    name: "SMB",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["smb", "SMB"],
  },
  {
    alias: "teambition",
    name: "Teambition",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["teambition", "Teambition"],
  },
  {
    alias: "terabox",
    name: "TeraBox",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["terabox", "TeraBox", "Terabox"],
  },
  {
    alias: "xunlei",
    name: "Xunlei",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["xunlei", "thunder", "迅雷"],
  },
  {
    alias: "uc",
    name: "UC",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["uc", "ucpan", "UC", "UC网盘"],
  },
  {
    alias: "unicom",
    name: "Unicom Cloud",
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: ["unicom", "chinaunicom", "联通云盘"],
  },
  {
    alias: "github",
    name: "GitHub",
    icon: iconHref("github"),
    aliases: ["github", "GitHub"],
  },
  {
    alias: "icloud",
    name: "iCloud",
    icon: iconHref("cloud-icloud"),
    aliases: ["icloud", "iCloud", "appleicloud"],
  },
];

function normalizeProviderToken(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[_\s-]+/g, "");
}

function sanitizeCustomAlias(value: string): string {
  const normalized = normalizeProviderToken(value).replace(/[^\da-z\u4e00-\u9fa5]+/g, "");
  return normalized || "download";
}

const CLOUD_PROVIDER_LOOKUP = new Map<string, CloudProviderDefinition>();

for (const definition of CLOUD_PROVIDER_DEFINITIONS) {
  for (const alias of definition.aliases) {
    CLOUD_PROVIDER_LOOKUP.set(normalizeProviderToken(alias), definition);
  }
}

export const CLOUD_PROVIDERS = CLOUD_PROVIDER_DEFINITIONS.map(definition => ({ ...definition }));

export function resolveCloudProvider(input?: string | null): ResolvedCloudProvider | null {
  if (!input?.trim()) return null;

  const matchedBy = normalizeProviderToken(input);
  const definition = CLOUD_PROVIDER_LOOKUP.get(matchedBy);

  if (definition) {
    return {
      ...definition,
      aliases: [...definition.aliases],
      matchedBy: input,
    };
  }

  return {
    alias: sanitizeCustomAlias(input),
    name: input.trim(),
    icon: GENERIC_CLOUD_PROVIDER_ICON,
    aliases: [input.trim()],
    matchedBy: input,
    custom: true,
  };
}

export function resolveFileTreeDownloadLink(
  provider: ResolvedCloudProvider | null,
  links?: FileTreeDownloadLinks | null
): ResolvedFileTreeDownloadLink | null {
  if (!provider || !links) return null;

  const directKeys = [provider.alias, ...provider.aliases].map(normalizeProviderToken);
  const matchedEntry = Object.entries(links).find(([key]) =>
    directKeys.includes(normalizeProviderToken(key))
  );

  if (!matchedEntry) return null;

  const override = matchedEntry[1];
  if (override === false || override === null) {
    return { href: "" };
  }

  if (typeof override === "string") {
    return { href: override };
  }

  return {
    href: override.href,
    target: override.target,
    extractionCode: override.extractionCode,
    description: override.description,
    size: override.size,
  };
}

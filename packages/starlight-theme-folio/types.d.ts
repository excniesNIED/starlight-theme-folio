declare module "*.svg?url" {
  const src: string;
  export default src;
}

declare module "*.svg?raw" {
  const src: string;
  export default src;
}

declare module "*.css?url" {
  const src: string;
  export default src;
}

declare module "*.woff2?url" {
  const src: string;
  export default src;
}

declare module "virtual:starlight-theme-folio/config" {
  const config: import("./options.js").ResolvedFolioOptions;
  export default config;
}

declare module "virtual:starlight-theme-folio/fonts.css" {}

declare module "virtual:starlight-theme-folio/sidebar-nav" {
  export function getSidebarFromConfig(
    sidebarConfig: unknown,
    pathname: string,
    locale: string | undefined
  ): import("./lib/sidebar-data.js").FolioSidebarEntry[];
  export const starlightUserConfig: { sidebar?: unknown };
}

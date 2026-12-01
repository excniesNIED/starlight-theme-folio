import type { FolioCategoryNode } from "starlight-theme-folio";

export const demoCategories: FolioCategoryNode[] = [
  {
    path: "docs",
    name: "Documentation",
    translations: { "zh-CN": "文档" },
    children: [
      { path: "user", name: "User Guide", translations: { "zh-CN": "用户指南" } },
      { path: "reference", name: "Reference", translations: { "zh-CN": "参考手册" } },
      { path: "subsystems", name: "Subsystems", translations: { "zh-CN": "子系统契约" } },
      { path: "develop", name: "Development", translations: { "zh-CN": "开发者文档" } },
      { path: "i18n", name: "Internationalization", translations: { "zh-CN": "双语协作" } },
    ],
  },
  {
    path: "examples",
    name: "Examples",
    translations: { "zh-CN": "交互示例" },
    children: [{ path: "kit", name: "Kit Components", translations: { "zh-CN": "组件库指南" } }],
  },
  {
    path: "use-mcp",
    name: "MCP Guide",
    translations: { "zh-CN": "MCP 接入" },
  },
  {
    path: "about",
    name: "About",
    translations: { "zh-CN": "关于" },
  },
  {
    path: "changelog",
    name: "Changelog",
    translations: { "zh-CN": "变更记录" },
  },
];

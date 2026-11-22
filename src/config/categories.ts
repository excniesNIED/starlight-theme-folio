import type { FolioCategoryNode } from "starlight-theme-folio";

export const demoCategories: FolioCategoryNode[] = [
  {
    path: "examples",
    name: "Examples",
    translations: { "zh-CN": "交互示例" },
  },
  {
    path: "docs",
    name: "Documentation",
    translations: { "zh-CN": "主题文档" },
    children: [
      { path: "user", name: "User Guide", translations: { "zh-CN": "用户指南" } },
      { path: "reference", name: "Reference", translations: { "zh-CN": "参考手册" } },
      { path: "subsystems", name: "Subsystems", translations: { "zh-CN": "子系统契约" } },
      { path: "develop", name: "Development", translations: { "zh-CN": "开发者文档" } },
      { path: "i18n", name: "Internationalization", translations: { "zh-CN": "双语协作" } },
    ],
  },
];

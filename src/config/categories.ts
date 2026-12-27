import type { FolioCategoryNode } from "starlight-theme-folio";

export const demoCategories: FolioCategoryNode[] = [
  {
    path: "getting-started",
    name: "Getting Started",
    translations: { "zh-CN": "开始使用" },
    children: [
      {
        path: "configuration",
        name: "Configuration",
        translations: { "zh-CN": "配置" },
      },
    ],
  },
  { path: "writing", name: "Writing Content", translations: { "zh-CN": "内容写作" } },
  { path: "reading", name: "Reading Experience", translations: { "zh-CN": "阅读体验" } },
  { path: "features", name: "Site Features", translations: { "zh-CN": "站点功能" } },
  { path: "ai", name: "AI & MCP", translations: { "zh-CN": "AI 与 MCP" } },
  {
    path: "components",
    name: "Kit Components",
    translations: { "zh-CN": "组件库" },
    children: [
      { path: "cards", name: "Cards & Inline", translations: { "zh-CN": "卡片与内联" } },
      {
        path: "containers",
        name: "Containers & Gates",
        translations: { "zh-CN": "容器与门控" },
      },
      { path: "code", name: "Code & Files", translations: { "zh-CN": "代码与文件" } },
      { path: "media", name: "Media", translations: { "zh-CN": "媒体" } },
      { path: "data", name: "Tables & Diagrams", translations: { "zh-CN": "表格与图示" } },
    ],
  },
  { path: "reference", name: "Reference", translations: { "zh-CN": "参考" } },
  { path: "changelog", name: "Changelog", translations: { "zh-CN": "变更记录" } },
  { path: "about", name: "About", translations: { "zh-CN": "关于" } },
];

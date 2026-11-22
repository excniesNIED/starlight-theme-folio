import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { unified } from "@astrojs/markdown-remark";
import folio from "starlight-theme-folio";
import { demoCategories } from "./src/config/categories";

export default defineConfig({
  site: "https://folio.hxcn.dev",
  scopedStyleStrategy: "where",
  markdown: {
    processor: unified({}),
  },
  integrations: [
    starlight({
      title: "Starlight Folio",
      description:
        "A paper-and-ink reading theme for Starlight: four accent schemes, reader settings, answer folding, and print export.",
      favicon: "/favicon.svg",
      disable404Route: true,
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        zh: { label: "简体中文", lang: "zh-CN" },
      },
      components: {
        Footer: "./src/components/DemoFooter.astro",
      },
      sidebar: [
        {
          label: "Documentation",
          translations: { "zh-CN": "文档" },
          items: [
            { label: "Overview", translations: { "zh-CN": "概览" }, slug: "docs/user" },
            {
              label: "Installation",
              translations: { "zh-CN": "安装" },
              slug: "docs/user/installation",
            },
            {
              label: "Configuration",
              translations: { "zh-CN": "配置" },
              slug: "docs/user/configuration",
            },
            {
              label: "MCP Deployment",
              translations: { "zh-CN": "MCP 自建部署" },
              slug: "docs/user/mcp-deployment",
            },
            {
              label: "Options Reference",
              translations: { "zh-CN": "选项参考" },
              slug: "docs/reference/options",
            },
            {
              label: "Design Tokens",
              translations: { "zh-CN": "设计令牌" },
              slug: "docs/reference/tokens",
            },
            {
              label: "Subsystems",
              translations: { "zh-CN": "子系统契约" },
              slug: "docs/subsystems",
            },
            {
              label: "Development",
              translations: { "zh-CN": "开发者文档" },
              slug: "docs/develop",
            },
            { label: "Roadmap", translations: { "zh-CN": "路线图" }, slug: "docs/roadmap" },
          ],
        },
        {
          label: "Examples",
          translations: { "zh-CN": "交互示例" },
          items: [
            { label: "Overview", translations: { "zh-CN": "示例总览" }, slug: "examples" },
            { label: "Typography", translations: { "zh-CN": "排版" }, slug: "examples/typography" },
            { label: "Code Blocks", translations: { "zh-CN": "代码块" }, slug: "examples/code" },
            {
              label: "Kit Components",
              translations: { "zh-CN": "组件库" },
              slug: "examples/components",
            },
            {
              label: "Markdown Extensions",
              translations: { "zh-CN": "Markdown 扩展" },
              slug: "examples/markdown",
            },
            {
              label: "Collapsible Answers",
              translations: { "zh-CN": "折叠答案" },
              slug: "examples/answers",
            },
            {
              label: "Asides & Callouts",
              translations: { "zh-CN": "提示框" },
              slug: "examples/asides",
            },
            {
              label: "Math & Diagrams",
              translations: { "zh-CN": "公式与图表" },
              slug: "examples/math",
            },
            {
              label: "Font Switcher",
              translations: { "zh-CN": "字体切换" },
              slug: "examples/fonts",
            },
            {
              label: "Print Export",
              translations: { "zh-CN": "打印导出" },
              slug: "examples/print",
            },
          ],
        },
        {
          label: "MCP Guide",
          translations: { "zh-CN": "MCP 接入" },
          slug: "use-mcp",
        },
        {
          label: "Changelog",
          translations: { "zh-CN": "变更记录" },
          slug: "changelog",
        },
      ],
      plugins: [
        folio({
          accents: ["gray", "green", "cream", "dark"],
          prefs: true,
          answers: true,
          print: true,
          encrypted: true,
          search: "page",
          langPref: true,
          categories: {
            tree: demoCategories,
          },
          nav: [
            { href: "/docs/user/", label: "Docs", translations: { "zh-CN": "文档" } },
            { href: "/examples/", label: "Examples", translations: { "zh-CN": "示例" } },
            { href: "/categories/", label: "Categories", translations: { "zh-CN": "分类" } },
            { href: "/changelog/", label: "Changelog", translations: { "zh-CN": "变更" } },
          ],
          footer: {
            brand: { label: "Starlight Folio", href: "/" },
            links: [
              {
                href: "/docs/user/",
                label: "Docs",
                translations: { "zh-CN": "文档" },
                icon: "home",
              },
              {
                href: "/examples/",
                label: "Examples",
                translations: { "zh-CN": "示例" },
                icon: "sparkle",
              },
              {
                href: "/categories/",
                label: "Categories",
                translations: { "zh-CN": "分类" },
                icon: "categories",
              },
              {
                href: "/changelog/",
                label: "Changelog",
                translations: { "zh-CN": "变更" },
                icon: "list",
              },
            ],
            relatedPosts: true,
            rss: true,
            sitemap: true,
          },
          seo: {
            homeTitle: "Starlight Folio — Paper-and-Ink Reading Theme for Starlight",
            jsonLd: {
              organizationName: "Starlight Folio",
              authorName: "Starlight Folio Contributors",
              sameAs: ["https://github.com/excniesNIED/starlight-theme-folio"],
            },
          },
          geo: {
            rawMarkdown: true,
            llms: {
              siteName: "Starlight Folio",
              summary:
                "Starlight Folio is a warm paper-and-ink reading theme for Astro Starlight featuring four accent palettes, CJK/Latin font switching, collapsible answers, standalone print export, and 20 zero-framework MDX Kit components.",
              whenToUse: [
                "Installing and configuring starlight-theme-folio in an Astro Starlight project",
                "Exploring Folio subsystems: chrome, ThemeSelect, ReaderPrefs, fonts, categories, search, answers, print, Markdown plugins, Kit components, and SEO/GEO",
                "Self-hosting a remote MCP Streamable HTTP endpoint across Cloudflare, Vercel, Netlify, EdgeOne, Fly.io, Railway, Render, DigitalOcean, AWS Amplify, Coolify, Dokku, or GitHub Pages",
              ],
            },
            mcp: {
              endpoint: "https://folio.hxcn.dev/mcp",
              docHref: "/use-mcp",
            },
          },
          perf: {
            prosePatch: "apply",
          },
        }),
      ],
    }),
  ],
});

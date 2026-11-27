import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { unified } from "@astrojs/markdown-remark";
import folio from "starlight-theme-folio";
import { demoCategories } from "./src/config/categories";

export default defineConfig({
  site: "https://folio.hxcn.dev",
  scopedStyleStrategy: "where",
  redirects: {
    "/docs/roadmap": "/changelog/",
    "/zh/docs/roadmap": "/zh/changelog/",
  },
  markdown: {
    processor: unified({}),
  },
  integrations: [
    starlight({
      title: "Starlight Folio",
      description:
        "Paper-and-ink long-form reading theme and high-performance docs framework for Astro Starlight: four palettes, isolated 6 CJK + 3 Latin fonts, Pagefind 1.6 search, print export, SEO/GEO, and 22 Kit components.",
      favicon: "/favicon.svg",
      disable404Route: true,
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        zh: { label: "简体中文", lang: "zh-CN" },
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
              items: [
                {
                  label: "Overview",
                  translations: { "zh-CN": "组件索引" },
                  slug: "examples/components",
                },
                {
                  label: "Cards & Inline",
                  translations: { "zh-CN": "内容卡片与内联" },
                  slug: "examples/kit/cards",
                },
                {
                  label: "Interactive Containers",
                  translations: { "zh-CN": "交互容器与门控" },
                  slug: "examples/kit/containers",
                },
                {
                  label: "Media & Repos",
                  translations: { "zh-CN": "媒体与仓库卡片" },
                  slug: "examples/kit/media",
                },
                {
                  label: "Code & Files",
                  translations: { "zh-CN": "代码块与文件树" },
                  slug: "examples/kit/code-and-files",
                },
                {
                  label: "Timeline",
                  translations: { "zh-CN": "时间线" },
                  slug: "examples/kit/timeline",
                },
              ],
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
            onUncategorized: "error",
          },
          nav: [
            { href: "/docs/user/", label: "Docs", translations: { "zh-CN": "文档" } },
            { href: "/examples/", label: "Examples", translations: { "zh-CN": "示例" } },
            { href: "/categories/", label: "Categories", translations: { "zh-CN": "分类" } },
            { href: "/changelog/", label: "Changelog", translations: { "zh-CN": "变更" } },
          ],
          footer: {
            copyright: "Copyright © 2026 Churnie HXCN All rights reserved.",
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
            socials: [
              {
                href: "https://github.com/excniesNIED/starlight-theme-folio",
                label: "GitHub",
                icon: "github",
                external: true,
              },
              {
                href: "https://qm.qq.com/cgi-bin/qm/qr?k=L_5nTaWr9hCupgFlntG9dJvVOYryFvv_&jump_from=webapi&authKey=dMK7Hy64j/qHufvU/SiTkzq1BCI2rAFXvNqNV57WFiQ/9nQUF5OP/ZSNQlSQuura",
                label: "QQ",
                icon: "qq",
                external: true,
              },
              {
                href: "https://space.bilibili.com/3494377156511978",
                label: "Bilibili",
                icon: "bilibili",
                external: true,
              },
              {
                href: "mailto:hxcn@cnies.org",
                label: "Email",
                translations: { "zh-CN": "邮箱" },
                icon: "mail",
                external: false,
              },
            ],
            relatedPosts: {
              limit: 6,
              pathAliases: {
                "/docs/old-user": "docs/user",
              },
            },
            rss: true,
            sitemap: true,
            analytics: {
              websiteId: "fc1878a2-6a44-411b-ba46-0dcafa7e58d8",
              shareUrl: "https://analytics.hxcn.dev/share/KrsPyYvePwFgkGok",
              scripts: [
                "https://analytics.hxcn.dev/recorder.js",
                "https://analytics.hxcn.dev/script.js",
              ],
            },
          },
          seo: {
            homeTitle:
              "Starlight Folio — Paper-and-Ink Reading & High-Performance Starlight Framework",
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
                "Starlight Folio is a paper-and-ink reading theme and high-performance documentation framework for Astro 7 and Starlight 0.43+, featuring four accent palettes, unicode-isolated 6 CJK + 3 Latin font switching, locale-isolated Pagefind 1.6 search, multi-level categories, collapsible answers, white-paper print export, 22 zero-framework MDX Kit components, large-document performance optimizations, and built-in SEO/GEO/MCP support.",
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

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
        "Paper-and-ink reading theme and high-performance docs framework for Astro Starlight: four palettes, 12 zero-JS Shiki code themes, isolated 6 CJK + 3 Latin fonts, zero-JS native MathML, SVG MindMap workbench, unified watermarks, Pagefind 1.6 search, print export, SEO/GEO, and 30 Kit components.",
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
            {
              label: "Long-Doc TOC",
              translations: { "zh-CN": "长文目录与压缩" },
              slug: "examples/toc",
            },
            {
              label: "Code & Themes",
              translations: { "zh-CN": "代码与高亮主题" },
              slug: "examples/code",
            },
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
                  label: "RichTable & Nesting",
                  translations: { "zh-CN": "富表格与嵌套" },
                  slug: "examples/kit/rich-layout",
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
              label: "MindMap & Fullscreen",
              translations: { "zh-CN": "思维导图与全屏" },
              slug: "examples/mindmap",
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
          label: "About",
          translations: { "zh-CN": "关于" },
          slug: "about",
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
          watermark: {
            title: "Starlight Folio",
            description: "https://folio.hxcn.dev",
          },
          encrypted: true,
          search: "page",
          archives: true,
          tags: true,
          mindmap: true,
          langPref: true,
          categories: {
            tree: demoCategories,
            onUncategorized: "error",
          },
          nav: [
            { href: "/docs/user/", label: "Docs", translations: { "zh-CN": "文档" } },
            { href: "/examples/", label: "Examples", translations: { "zh-CN": "示例" } },
            { href: "/categories/", label: "Categories", translations: { "zh-CN": "分类" } },
            { href: "/archives/", label: "Archives", translations: { "zh-CN": "归档" } },
            { href: "/tags/", label: "Tags", translations: { "zh-CN": "标签" } },
            { href: "/mindmap/", label: "MindMap", translations: { "zh-CN": "思维导图" } },
            { href: "/about/", label: "About", translations: { "zh-CN": "关于" } },
          ],
          footer: {
            brand: {
              label: "Starlight Folio",
              href: "/",
            },
            poweredBy: true,
            links: [
              {
                href: "/docs/user/",
                label: "Docs",
                translations: { "zh-CN": "文档" },
                icon: "home",
              },
              {
                href: "/categories/",
                label: "Categories",
                translations: { "zh-CN": "分类" },
                icon: "categories",
              },
              {
                href: "/archives/",
                label: "Archives",
                translations: { "zh-CN": "归档" },
                icon: "list",
              },
              {
                href: "/tags/",
                label: "Tags",
                translations: { "zh-CN": "标签" },
                icon: "bookmark",
              },
              {
                href: "/mindmap/",
                label: "MindMap",
                translations: { "zh-CN": "思维导图" },
                icon: "sparkle",
              },
              {
                href: "/about/",
                label: "About",
                translations: { "zh-CN": "关于" },
                icon: "info",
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
                href: "https://x.com/excniesHXCN",
                label: "X",
                icon: "x",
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
                "https://analytics.hxcn.dev/script.js",
                "https://analytics.hxcn.dev/recorder.js",
              ],
              cacheTtlMs: 0,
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
                "Starlight Folio is a paper-and-ink reading theme and high-performance documentation framework for Astro 7 and Starlight 0.43+, featuring four accent palettes, 12 zero-JS Shiki code themes, unicode-isolated 6 CJK + 3 Latin font switching, zero-JS native MathML math with bundled Latin Modern Math, pure-SVG MindMap workbench, unified configurable watermarks, locale-isolated Pagefind 1.6 search, multi-level categories, archives, tags, collapsible answers, white-paper print export, 30 zero-framework MDX Kit components, large-document performance optimizations, and built-in SEO/GEO/MCP support.",
              whenToUse: [
                "Installing and configuring starlight-theme-folio in an Astro Starlight project",
                "Exploring Folio subsystems: chrome, ThemeSelect, 12 Shiki code themes, ReaderPrefs, fonts, categories, archives, tags, search, answers, print, watermarks, MindMap workbench, Markdown plugins, 30 Kit components, and SEO/GEO",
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

import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { unified } from "@astrojs/markdown-remark";
import folio from "starlight-theme-folio";
import { demoCategories } from "./src/config/categories";

const githubDocs = "https://github.com/excniesNIED/starlight-theme-folio/tree/main/docs";

/** Legacy routes from the pre-rewrite docs mount and examples gallery. */
const legacyRedirects = {
  "/docs": "/getting-started/introduction/",
  "/docs/user": "/getting-started/introduction/",
  "/docs/user/installation": "/getting-started/installation/",
  "/docs/user/configuration": "/getting-started/configuration/",
  "/docs/user/mcp-deployment": "/ai/self-host/",
  "/docs/reference/options": "/getting-started/configuration/",
  "/getting-started/options": "/getting-started/configuration/",
  "/docs/reference/tokens": "/reference/tokens/",
  "/docs/subsystems": `${githubDocs}/subsystems`,
  "/docs/subsystems/answers": "/writing/callouts-answers/",
  "/docs/subsystems/markdown": "/writing/markdown/",
  "/docs/subsystems/kit": "/components/",
  "/docs/subsystems/print": "/reading/print-watermark/",
  "/docs/subsystems/theme-select": "/reading/themes/",
  "/docs/subsystems/fonts": "/reading/fonts/",
  "/docs/subsystems/categories": "/features/navigation/",
  "/docs/subsystems/chrome": "/features/navigation/",
  "/docs/subsystems/search": "/features/search/",
  "/docs/subsystems/seo-geo": "/features/seo-geo/",
  "/docs/subsystems/build-perf": "/getting-started/configuration/performance-build/",
  "/docs/subsystems/plugin": "/getting-started/configuration/",
  "/docs/develop": `${githubDocs}/develop`,
  "/docs/develop/repo-map": `${githubDocs}/develop`,
  "/docs/develop/testing": `${githubDocs}/develop`,
  "/docs/i18n": `${githubDocs}/i18n`,
  "/docs/i18n/terminology": `${githubDocs}/i18n`,
  "/docs/i18n/translation-rules": `${githubDocs}/i18n`,
  "/docs/roadmap": "/changelog/",
  "/examples": "/components/",
  "/examples/typography": "/reading/fonts/",
  "/examples/toc": "/reading/reader-settings/",
  "/examples/code": "/writing/code-blocks/",
  "/examples/components": "/components/",
  "/examples/kit/cards": "/components/cards/link-card/",
  "/examples/kit/containers": "/components/containers/tabs/",
  "/examples/kit/rich-layout": "/components/data/rich-table/",
  "/examples/kit/media": "/components/media/github-card/",
  "/examples/kit/code-and-files": "/components/code/code-block/",
  "/examples/kit/timeline": "/components/data/timeline/",
  "/examples/mindmap": "/writing/mindmap/",
  "/examples/markdown": "/writing/markdown/",
  "/examples/answers": "/writing/callouts-answers/",
  "/examples/asides": "/writing/callouts-answers/",
  "/examples/math": "/writing/math/",
  "/examples/fonts": "/reading/fonts/",
  "/examples/print": "/reading/print-watermark/",
  "/use-mcp": "/ai/connect/",
};

const redirects = Object.fromEntries(
  Object.entries(legacyRedirects).flatMap(([from, to]) => [
    [from, to],
    [`/zh${from}`, to.startsWith("https://") ? to : `/zh${to}`],
  ])
);

const page = (slug, label, zh) => ({ label, translations: { "zh-CN": zh }, slug });
const kitGroup = (dir, entries) =>
  entries.map(([slug, label, zh]) => page(`components/${dir}/${slug}`, label, zh));

export default defineConfig({
  site: "https://folio.hxcn.dev",
  scopedStyleStrategy: "where",
  redirects,
  markdown: {
    processor: unified({}),
  },
  integrations: [
    starlight({
      title: "Starlight Folio",
      description:
        "Reading-friendly: paper palettes and isolated fonts, adjustable typography and print. High-performance: zero-JS math and code highlighting, smooth large-document scrolling. Component-rich: dozens of zero-framework MDX components, plus a MindMap workbench.",
      favicon: "/favicon.svg",
      disable404Route: true,
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        zh: { label: "简体中文", lang: "zh-CN" },
      },
      sidebar: [
        {
          label: "Getting Started",
          translations: { "zh-CN": "开始使用" },
          items: [
            page("getting-started/introduction", "Introduction", "介绍"),
            page("getting-started/installation", "Installation", "安装"),
            page("getting-started/quickstart", "Quickstart", "快速上手"),
            {
              label: "Configuration",
              translations: { "zh-CN": "配置" },
              items: [
                page("getting-started/configuration", "Recipes & Overview", "方案与总览"),
                page(
                  "getting-started/configuration/appearance",
                  "Appearance & Fonts",
                  "外观与字体"
                ),
                page(
                  "getting-started/configuration/reading-output",
                  "Answers, Print & Watermark",
                  "答案、打印与水印"
                ),
                page(
                  "getting-started/configuration/navigation",
                  "Navigation & Search",
                  "导航与搜索"
                ),
                page(
                  "getting-started/configuration/content",
                  "Markdown & Front Matter",
                  "Markdown 与 Front Matter"
                ),
                page(
                  "getting-started/configuration/performance-build",
                  "Build & Performance",
                  "构建与性能"
                ),
                page(
                  "getting-started/configuration/discoverability",
                  "SEO, GEO & AdSense",
                  "SEO、GEO 与 AdSense"
                ),
              ],
            },
          ],
        },
        {
          label: "Writing Content",
          translations: { "zh-CN": "内容写作" },
          items: [
            page("writing/markdown", "Markdown & Syntax", "Markdown 与语法"),
            page("writing/code-blocks", "Code Blocks", "代码块"),
            page("writing/math", "Math & Diagrams", "公式与图表"),
            page("writing/tables", "Tables", "表格"),
            page("writing/callouts-answers", "Callouts & Answers", "提示与折叠答案"),
            page("writing/mindmap", "MindMap", "思维导图"),
          ],
        },
        {
          label: "Reading Experience",
          translations: { "zh-CN": "阅读体验" },
          items: [
            page("reading/themes", "Themes & Palettes", "主题与配色"),
            page("reading/fonts", "Fonts & Typography", "字体与排版"),
            page("reading/reader-settings", "Reader Settings & TOC", "阅读设置与目录"),
            page("reading/print-watermark", "Print & Watermark", "打印与水印"),
          ],
        },
        {
          label: "Site Features",
          translations: { "zh-CN": "站点功能" },
          items: [
            page("features/navigation", "Navigation & Categories", "导航与分类"),
            page("features/search", "Search", "搜索"),
            page("features/archives-tags", "Archives & Tags", "归档与标签"),
            page("features/i18n", "Internationalization", "多语言"),
            page("features/analytics", "Analytics", "统计"),
            page("features/seo-geo", "SEO & GEO", "SEO 与 GEO"),
          ],
        },
        {
          label: "AI & MCP",
          translations: { "zh-CN": "AI 与 MCP" },
          items: [
            page("ai/connect", "Connect an Agent", "接入 Agent"),
            page("ai/self-host", "Self-Host /mcp", "自建 /mcp"),
          ],
        },
        {
          label: "Kit Components",
          translations: { "zh-CN": "组件库" },
          items: [
            page("components", "Overview", "组件总览"),
            {
              label: "Cards & Inline",
              translations: { "zh-CN": "卡片与内联" },
              items: kitGroup("cards", [
                ["card", "Card", "卡片"],
                ["card-grid", "CardGrid", "卡片网格"],
                ["link-card", "LinkCard", "链接卡片"],
                ["layer-card", "LayerCard", "层叠卡片"],
                ["badge", "Badge", "徽标"],
                ["icon", "Icon", "图标"],
                ["kbd", "Kbd", "按键"],
                ["preview", "Preview", "预览"],
              ]),
            },
            {
              label: "Containers & Gates",
              translations: { "zh-CN": "容器与门控" },
              items: kitGroup("containers", [
                ["tabs", "Tabs", "标签页"],
                ["accordion", "Accordion", "手风琴"],
                ["steps", "Steps", "步骤"],
                ["columns", "Columns", "分栏"],
                ["callout", "Callout", "提示框"],
                ["select-dropdown", "SelectDropdown", "下拉选择"],
                ["encrypted-content", "EncryptedContent", "加密内容"],
                ["fuse-button", "FuseButton", "引信按钮"],
                ["button-group", "ButtonGroup", "按钮组"],
                ["mcp-example", "McpExample", "MCP 示例"],
              ]),
            },
            {
              label: "Code & Files",
              translations: { "zh-CN": "代码与文件" },
              items: kitGroup("code", [
                ["code-block", "CodeBlock", "代码块"],
                ["copy-prompt", "CopyPrompt", "复制提示词"],
                ["file-tree", "FileTree", "文件树"],
                ["props-table", "PropsTable", "参数表"],
              ]),
            },
            {
              label: "Media",
              translations: { "zh-CN": "媒体" },
              items: kitGroup("media", [
                ["github-card", "GitHubCard", "GitHub 卡片"],
                ["bilibili-card", "BilibiliCard", "Bilibili 卡片"],
                ["bilibili-video", "BilibiliVideo", "Bilibili 视频"],
                ["youtube-video", "YouTubeVideo", "YouTube 视频"],
                ["audio-player", "AudioPlayer", "音频播放器"],
              ]),
            },
            {
              label: "Tables & Diagrams",
              translations: { "zh-CN": "表格与图示" },
              items: kitGroup("data", [
                ["rich-table", "RichTable", "富表格"],
                ["timeline", "Timeline", "时间线"],
                ["mind-map", "MindMap", "思维导图"],
              ]),
            },
          ],
        },
        {
          label: "Reference",
          translations: { "zh-CN": "参考" },
          items: [
            page("reference/frontmatter", "Front Matter", "Front Matter"),
            page("reference/tokens", "Design Tokens", "设计令牌"),
          ],
        },
        {
          label: "Resources",
          translations: { "zh-CN": "资源" },
          items: [
            page("changelog", "Changelog", "变更记录"),
            page("about", "About & FAQ", "关于与常见问题"),
          ],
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
            {
              href: "/getting-started/introduction/",
              label: "Docs",
              translations: { "zh-CN": "文档" },
            },
            { href: "/components/", label: "Components", translations: { "zh-CN": "组件" } },
            { href: "/categories/", label: "Categories", translations: { "zh-CN": "分类" } },
            { href: "/archives/", label: "Archives", translations: { "zh-CN": "归档" } },
            { href: "/tags/", label: "Tags", translations: { "zh-CN": "标签" } },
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
                href: "/getting-started/introduction/",
                label: "Docs",
                translations: { "zh-CN": "文档" },
                icon: "home",
              },
              {
                href: "/components/",
                label: "Components",
                translations: { "zh-CN": "组件" },
                icon: "sparkle",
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
                "Starlight Folio is a paper-and-ink reading theme and high-performance documentation framework for Astro 7 and Starlight 0.43+, featuring four accent palettes, 12 zero-JS Shiki code themes, unicode-isolated 12 CJK + 8 Latin font switching, zero-JS native MathML math with bundled Latin Modern Math, pure-SVG MindMap workbench, unified configurable watermarks, locale-isolated Pagefind 1.6 search, multi-level categories, archives, tags, collapsible answers, white-paper print export, 37 zero-framework MDX Kit components, large-document performance optimizations, and built-in SEO/GEO/MCP support.",
              whenToUse: [
                "Installing and configuring starlight-theme-folio in an Astro Starlight project",
                "Writing Folio content: Markdown extensions, zero-JS MathML, code themes, tables, callouts, collapsible answers, MindMap, and the 37 Kit MDX components",
                "Customizing the reading experience: palettes, fonts, reader settings, TOC, print export, and watermarks",
                "Self-hosting a remote MCP Streamable HTTP endpoint across Cloudflare, Vercel, Netlify, EdgeOne, Fly.io, Railway, Render, DigitalOcean, AWS Amplify, Coolify, Dokku, or GitHub Pages",
              ],
            },
            mcp: {
              endpoint: "https://folio.hxcn.dev/mcp",
              docHref: "/ai/connect",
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

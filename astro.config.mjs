import { defineConfig } from "astro/config";
import { existsSync, readFileSync } from "node:fs";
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

const LOCALE_PREFIXES = ["zh", "zh-tw", "fr", "es", "pt", "ru", "de", "ja", "ko"];
const redirects = Object.fromEntries(
  Object.entries(legacyRedirects).flatMap(([from, to]) => [
    [from, to],
    ...LOCALE_PREFIXES.map(prefix => [
      `/${prefix}${from}`,
      to.startsWith("https://") ? to : `/${prefix}${to}`,
    ]),
  ])
);

/** Sidebar label translations for the eight added locales, read from page titles at config time. */
const ADDED_LOCALES = ["zh-tw", "fr", "es", "pt", "ru", "de", "ja", "ko"];
const localeTitle = (slug, code) => {
  for (const ext of [".mdx", ".md"]) {
    const file = `src/content/docs/${code}/${slug}${ext}`;
    if (!existsSync(file)) continue;
    const fm = /^---\n([\s\S]*?)\n---/.exec(readFileSync(file, "utf8"));
    const title = fm && /^title:\s*(.+)$/m.exec(fm[1]);
    if (title) return title[1].trim().replace(/^["']|["']$/g, "");
  }
  return undefined;
};
const T = (zh, tw, fr, es, pt, ru, de, ja, ko) => ({
  "zh-CN": zh,
  "zh-TW": tw,
  fr,
  es,
  pt,
  ru,
  de,
  ja,
  ko,
});
const page = (slug, label, zh) => ({
  label,
  translations: {
    "zh-CN": zh,
    ...Object.fromEntries(
      ADDED_LOCALES.flatMap(code => {
        const title = localeTitle(slug, code);
        return title ? [[code, title]] : [];
      })
    ),
  },
  slug,
});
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
      title: "Folio",
      description:
        "Reading-friendly: paper palettes and isolated fonts, adjustable typography and print. High-performance: zero-JS math and code highlighting, smooth large-document scrolling. Component-rich: dozens of zero-framework MDX components, plus a MindMap workbench.",
      favicon: "/favicon.svg",
      disable404Route: true,
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        zh: { label: "简体中文", lang: "zh-CN" },
        "zh-tw": { label: "繁體中文", lang: "zh-TW" },
        fr: { label: "Français", lang: "fr" },
        es: { label: "Español", lang: "es" },
        pt: { label: "Português", lang: "pt" },
        ru: { label: "Русский", lang: "ru" },
        de: { label: "Deutsch", lang: "de" },
        ja: { label: "日本語", lang: "ja" },
        ko: { label: "한국어", lang: "ko" },
      },
      sidebar: [
        {
          label: "Getting Started",
          translations: T(
            "开始使用",
            "開始使用",
            "Premiers pas",
            "Primeros pasos",
            "Primeiros passos",
            "Начало работы",
            "Erste Schritte",
            "スタートガイド",
            "시작하기"
          ),
          items: [
            page("getting-started/introduction", "Introduction", "介绍"),
            page("getting-started/installation", "Installation", "安装"),
            page("getting-started/quickstart", "Quickstart", "快速上手"),
            {
              label: "Configuration",
              translations: T(
                "配置",
                "設定",
                "Configuration",
                "Configuración",
                "Configuração",
                "Настройка",
                "Konfiguration",
                "設定",
                "구성"
              ),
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
          translations: T(
            "内容写作",
            "內容寫作",
            "Rédaction",
            "Redacción",
            "Escrita",
            "Написание",
            "Schreiben",
            "執筆",
            "작성"
          ),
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
          translations: T(
            "阅读体验",
            "閱讀體驗",
            "Lecture",
            "Lectura",
            "Leitura",
            "Чтение",
            "Lesen",
            "読書",
            "읽기"
          ),
          items: [
            page("reading/themes", "Themes & Palettes", "主题与配色"),
            page("reading/fonts", "Fonts & Typography", "字体与排版"),
            page("reading/reader-settings", "Reader Settings & TOC", "阅读设置与目录"),
            page("reading/print-watermark", "Print & Watermark", "打印与水印"),
          ],
        },
        {
          label: "Site Features",
          translations: T(
            "站点功能",
            "站點功能",
            "Fonctionnalités",
            "Funciones",
            "Recursos",
            "Возможности",
            "Funktionen",
            "機能",
            "기능"
          ),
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
          translations: T(
            "AI 与 MCP",
            "AI 與 MCP",
            "IA et MCP",
            "IA y MCP",
            "IA e MCP",
            "ИИ и MCP",
            "KI und MCP",
            "AI と MCP",
            "AI 및 MCP"
          ),
          items: [
            page("ai/connect", "Connect an Agent", "接入 Agent"),
            page("ai/self-host", "Self-Host /mcp", "自建 /mcp"),
          ],
        },
        {
          label: "Kit Components",
          translations: T(
            "组件库",
            "元件庫",
            "Composants",
            "Componentes",
            "Componentes",
            "Компоненты",
            "Komponenten",
            "コンポーネント",
            "컴포넌트"
          ),
          items: [
            page("components", "Overview", "组件总览"),
            {
              label: "Cards & Inline",
              translations: T(
                "卡片与内联",
                "卡片與內聯",
                "Cartes et inline",
                "Tarjetas e inline",
                "Cartões e inline",
                "Карточки и inline",
                "Karten und Inline",
                "カードとインライン",
                "카드와 인라인"
              ),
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
              translations: T(
                "容器与门控",
                "容器與門控",
                "Conteneurs et portes",
                "Contenedores y puertas",
                "Contêineres e portas",
                "Контейнеры и шлюзы",
                "Container und Gates",
                "コンテナとゲート",
                "컨테이너와 게이트"
              ),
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
              translations: T(
                "代码与文件",
                "程式碼與檔案",
                "Code et fichiers",
                "Código y archivos",
                "Código e arquivos",
                "Код и файлы",
                "Code und Dateien",
                "コードとファイル",
                "코드와 파일"
              ),
              items: kitGroup("code", [
                ["code-block", "CodeBlock", "代码块"],
                ["copy-prompt", "CopyPrompt", "复制提示词"],
                ["file-tree", "FileTree", "文件树"],
                ["props-table", "PropsTable", "参数表"],
              ]),
            },
            {
              label: "Media",
              translations: T(
                "媒体",
                "媒體",
                "Médias",
                "Medios",
                "Mídia",
                "Медиа",
                "Medien",
                "メディア",
                "미디어"
              ),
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
              translations: T(
                "表格与图示",
                "表格與圖示",
                "Tableaux et diagrammes",
                "Tablas y diagramas",
                "Tabelas e diagramas",
                "Таблицы и диаграммы",
                "Tabellen und Diagramme",
                "テーブルと図表",
                "표와 다이어그램"
              ),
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
          translations: T(
            "参考",
            "參考",
            "Référence",
            "Referencia",
            "Referência",
            "Справочник",
            "Referenz",
            "リファレンス",
            "참조"
          ),
          items: [
            page("reference/frontmatter", "Front Matter", "Front Matter"),
            page("reference/tokens", "Design Tokens", "设计令牌"),
          ],
        },
        {
          label: "Resources",
          translations: T(
            "资源",
            "資源",
            "Ressources",
            "Recursos",
            "Recursos",
            "Ресурсы",
            "Ressourcen",
            "リソース",
            "리소스"
          ),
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
              translations: T(
                "文档",
                "文件",
                "Documentation",
                "Documentación",
                "Documentação",
                "Документация",
                "Dokumentation",
                "ドキュメント",
                "문서"
              ),
            },
            {
              href: "/components/",
              label: "Components",
              translations: T(
                "组件",
                "元件",
                "Composants",
                "Componentes",
                "Componentes",
                "Компоненты",
                "Komponenten",
                "コンポーネント",
                "컴포넌트"
              ),
            },
            {
              href: "/categories/",
              label: "Categories",
              translations: T(
                "分类",
                "分類",
                "Catégories",
                "Categorías",
                "Categorias",
                "Категории",
                "Kategorien",
                "カテゴリ",
                "카테고리"
              ),
            },
            {
              href: "/about/",
              label: "About",
              translations: T(
                "关于",
                "關於",
                "À propos",
                "Acerca de",
                "Sobre",
                "О проекте",
                "Über",
                "このサイトについて",
                "소개"
              ),
            },
          ],
          footer: {
            brand: {
              label: "Folio",
              href: "/",
            },
            poweredBy: true,
            links: [
              {
                href: "/getting-started/introduction/",
                label: "Docs",
                translations: T(
                  "文档",
                  "文件",
                  "Documentation",
                  "Documentación",
                  "Documentação",
                  "Документация",
                  "Dokumentation",
                  "ドキュメント",
                  "문서"
                ),
                icon: "home",
              },
              {
                href: "/archives/",
                label: "Archives",
                translations: T(
                  "归档",
                  "歸檔",
                  "Archives",
                  "Archivos",
                  "Arquivos",
                  "Архив",
                  "Archiv",
                  "アーカイブ",
                  "아카이브"
                ),
                icon: "list",
              },
              {
                href: "/tags/",
                label: "Tags",
                translations: T(
                  "标签",
                  "標籤",
                  "Étiquettes",
                  "Etiquetas",
                  "Tags",
                  "Теги",
                  "Tags",
                  "タグ",
                  "태그"
                ),
                icon: "bookmark",
              },
              {
                href: "/about/",
                label: "About",
                translations: T(
                  "关于",
                  "關於",
                  "À propos",
                  "Acerca de",
                  "Sobre",
                  "О проекте",
                  "Über",
                  "このサイトについて",
                  "소개"
                ),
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

# Starlight Folio

> 纸与墨的 Starlight 阅读主题：四档配色、阅读设置面板、折叠答案与打印导出。

[English](README.en.md) | 中文

**状态：设计与骨架阶段。** 主题包尚未发布，仓库里目前只有 Astro + Starlight 的最小脚手架和文档。实现进度见 [`docs/ROADMAP.md`](docs/ROADMAP.md)。

## 包含什么

- **四档配色 + 跟随系统**：灰、绿、米、深，`ThemeSelect` 是项目风格下拉菜单，不是原生 `<select>`。
- **阅读设置**：正文宽度、栏位、字号、段落间距，偏好持久化。
- **字体切换**：中文五档（宋体 / 新致宋 / 黑体 / Maple CN / 文楷）与西文三档（衬线 / 无衬线 / 等宽），全部 woff2，按需加载。
- **折叠答案**：`<details data-answer>` 契约、顶栏三态按钮、文末汇总。
- **打印导出**：独立打印壳，屏幕预览跟随主题，导出 PDF 恒白底黑字。
- **组件库**：Tabs、Steps、FileTree、卡片、时间线等 20 个 MDX 组件。
- **双语**：主题自带 en / zh-CN 文案，语言切换复用 Starlight 内置 `LanguageSelect`。

## 仓库结构

```text
.
├── AGENTS.md            # 协作与代码强制约定（中文）
├── astro.config.mjs     # 演示站配置
├── docs/                # 文档（中文主文件 + 英文镜像）
│   ├── i18n/            # 配对契约、翻译规则、术语
│   ├── user/            # 安装、配置、主题用法
│   ├── develop/         # 仓库地图、构建与验证
│   ├── reference/       # 选项与 CSS token
│   ├── subsystems/      # 子系统索引
│   └── ROADMAP.md       # 设计与实施计划
├── scripts/             # 文档门禁（i18n 配对）
└── src/                 # 演示站内容与主题源码（建设中）
```

## 本地验证

```bash
bun install
bunx astro build
bun run check:docs
```

`check:docs` 串起三条门禁：双语配对、中文排版、答案泄漏。

## 文档

- 第一次接触： [`docs/user/index.md`](docs/user/index.md)
- 要改代码： [`docs/develop/index.md`](docs/develop/index.md)
- 要查选项： [`docs/reference/options.md`](docs/reference/options.md)
- 要改某个面： [`docs/subsystems/index.md`](docs/subsystems/index.md)
- 文档协作： [`docs/i18n/README.md`](docs/i18n/README.md)
- 参与贡献： [`CONTRIBUTING.md`](CONTRIBUTING.md)

## 许可

MIT。第三方资产（Maple Mono 字体、图标、从 Starlight 取用的组件）单独列在 `THIRD-PARTY-LICENSES.md`。

# 双语文档

> 本仓库文档由人与智能体共同维护，中文为主文件、英文为镜像。本文定义配对契约、门禁与收录范围；翻译细则见 [`translation-rules.md`](translation-rules.md)，术语以 [`terminology.md`](terminology.md) 为准。

[English](README.en.md) | 中文

## 1. 配对契约

- 每篇文档三件套：`foo.md`（中文，默认）、`foo.en.md`（英文）、`foo.i18n.yaml`（一致性记录），同目录并列。
- **README 例外**：根目录 `README.md` 默认英文（英文主源），其余九种语言译文放在 `readme/<locale>.md`（`zh-CN`、`zh-TW`、`fr`、`es`、`pt`、`ru`、`de`、`ja`、`ko`），一致性记录为同目录 `readme/<locale>.i18n.yaml`。每份 README 顶部依次为居中的封面图、`<h1 align="center">` 一级标题与 `<p align="center">` 十语言切换条，不保留根目录 `README.en.md` 与 `README.i18n.yaml`。
- 两种语言地位相等：先写哪边都可以，另一边据其翻译；约束是两边必须同义。
- `.i18n.yaml` 由 `node scripts/i18n-check.mjs --write` 生成，禁止手改；记录每节两侧文本的哈希。
- 中文文件在 H1 之后写 `[English](foo.en.md) | 中文`；英文写 `English | [中文](foo.md)`。
- 新增或改名文件时，三件套一次提交，不拆开。

## 2. 门禁

`node scripts/i18n-check.mjs --check` 校验：

1. 配对文件与一致性记录都存在。
2. 两侧切换链接都存在。
3. 分节数相同、标题层级序列相同。
4. 围栏代码块数量相同。
5. 每节哈希与记录一致。

任一失败即 exit 1。改了文档先跑 `--write`，再跑 `--check`。

## 3. 收录范围

- 收录：`docs/**/*.md` 按中文主文件三件套配对；根 `README.md` 与 `readme/*.md` 按英文主源加九语言译文规则配对；`changelog/*.md`（如存在）按中文主文件三件套配对。
- 例外：`AGENTS.md`、`docs/AGENTS.md`、`CONTRIBUTING.md`、`THIRD-PARTY-LICENSES.md`，以及 `.github/`、`.changeset/`、`packages/` 下的单语文件不配对。
- 不收录：`dist/`、`node_modules/`、`temp/`、构建产物。

## 4. 代码与链接

- 围栏代码块两侧内容必须逐字相同（命令、配置、示例）。
- 相对链接指向当前语言的对应文件：中文指 `foo.md`，英文指 `foo.en.md`。
- 指向仓库外或图片的链接保持原样。

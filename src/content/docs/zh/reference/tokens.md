---
title: 设计令牌
description: 主题以“纸与墨”为视觉基调，所有颜色、圆角、动效曲线与高度均通过 CSS 变量暴露，命名前缀 --folio-。改主题优先覆写变量，不要改选择器。
pubDatetime: 2026-12-27T00:00:00Z
tags: [参考, 设计令牌]
printable: true
---

## 颜色

| 变量 | 用途 | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | 页面底色 | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | 卡片、面板、代码块底 | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | 主文字 | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | 次级文字 | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | 边框与分隔线 | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | 链接、当前项、强调 | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | 强调色上的文字 | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

四档 accent 通过 `html[data-theme]` 切换，同时映射至 `--sl-color-*`；亮色三档共享 `html[data-mode="light"]`，统一亮色滚动条、导航底与行内代码底；深色模式额外定义 `--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}` 八色半透荧光底色与高对比度 `::selection`（亮色模式对应粉彩荧光色）。

## 圆角、动效与尺寸

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | 行内代码、kbd |
| `--folio-radius-sm` | `6px` | 按钮、输入、菜单项 |
| `--folio-radius-md` | `8px` | 卡片、下拉面板、表格 |
| `--folio-radius-lg` | `12px` | 大卡片、答案块 |
| `--folio-radius-xl` | `16px` | 弹层容器与大图框 |
| `--folio-radius-full` | `9999px` | 胶囊标签与圆形发送钮 |
| `--folio-radius-control` | `8px` | 顶栏控件统一圆角（阅读设置、配色、语言、搜索、抽屉） |
| `--folio-radius-menu` | `8px` | 下拉菜单容器圆角 |
| `--folio-radius-menu-item` | `6px` | 下拉菜单内嵌选项圆角（与 8px 外框协调） |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | 展开与滑块过渡 |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | 双向切换动效 |
| `--folio-ctrl-h` | `2.25rem`（手机 `1.875rem`） | 顶栏控件统一高度 |
| `--folio-doc-font-size` | `12pt` | 正文字号档位 |
| `--folio-doc-line-height` | `2.05` | 正文默认行高 |
| `--folio-doc-block-gap` | `1.3em` | 段落间距档位（索引 `5`） |

## 阴影、胶囊边框与纯文本链接悬停

胶囊与卡片共用同一套纸面阴影令牌，在 `:root`（暗色默认）与 `:root[data-mode="light"]` 下分别定义：

| 变量 | 暗色默认（`:root`） | 亮色三档（`:root[data-mode="light"]`） | 用途 |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)`（随亮色 `--sl-color-gray-5` 派生） | 胶囊与分类卡片边框色（如 `CategoryCard` 分类瓦片、标签胶囊） |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | 胶囊与按钮级轻阴影：独立按钮（`.folio-q-btn`）、`ButtonGroup`（`.folio-btn-group`）与分类小胶囊 |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)`（继承亮色覆写后的值） | 卡片级表面阴影别名，供卡片容器与折叠块统一引用 |

`--folio-card-shadow` 作用范围包括：

- Kit 卡片与容器：`.folio-card`（`Card`、`LayerCard` 等）、链接卡（`a.folio-github-card`、`a.folio-bili-card`、`LinkCard` 的 `.sl-link-card`）、手风琴项 `.kit-accordion-item`、`.folio-card-surface` 共享卡片基元，以及 `CategoryCard` / `CategorySubTree` 中的卡片瓦片。
- 提示框与折叠答案：`styles/callout.css` 的 `.folio-callout`（含 Starlight `aside` 提示框）与 `styles/answers.css` 的答案块。
- 内容列表与导航卡片：`PostRows.astro` 的行卡片、上一篇/下一篇分页框 `.pagination-links`（`styles/chrome.css`）、相关推荐面板 `.folio-related__card`（`RelatedPosts.astro`）与 404 分类卡框 `.folio-404-cats__grid-card`。
- `ButtonGroup` 内部子按钮的独立阴影会被显式清零（`box-shadow: none !important`），只保留外层组框的 `--folio-pill-shadow`，避免阴影叠加发脏。
- **打印去阴影**：`@media print` 下 `.folio-card`、`.folio-callout`、`.kit-accordion-item`、上述链接卡、答案块、`.folio-q-btn` 与 `.folio-btn-group`、`.pagination-links`、`.folio-related__card`、`.folio-404-cats__grid-card` 以及 `.folio-table-box` 表格框全部强制 `box-shadow: none !important`，纸面输出纯平无投影。

纯文本链接悬停约定（`styles/chrome.css`）：文本型导航与目录链接在 `:hover` 时使用强调墨色 `color: var(--sl-color-text-accent)` 加虚线下划线 `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px`，背景保持 `transparent`。

- 覆盖选择器：`.folio-site-nav a`、`.sidebar-content a`、非激活 `.folio-toc-item` 与 `.folio-htoc-list a`、`a.folio-footer-link`、`a.folio-footer-brand`。
- 卡片型链接（相关推荐 `.folio-related__link`、404 分类链接 `.folio-404-cats__link`）只在悬停时对内部文字节点 `.folio-related__name` / `.folio-404-cats__name` 加同样的虚线下划线（偏移 `4px`），整卡外框不加下划线。
- **排除范围**：当前页链接（`[aria-current="page"]` 或 `.current`）、激活态目录项（`[data-folio-active="true"]` / `[aria-current="true"]`）、按钮与图标按钮、胶囊/标签以及行内图标链接一律不套用该纯文本悬停样式。改悬停样式优先覆写 `--folio-accent` 等颜色令牌，不要破坏 `4px` 偏移与虚线线型的统一性。

## 插画

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--art-field` | 视卡片色族而定 | 满版色底，暗色压深一档（明度降低 8–12 点） |
| `--art-carrier` | `#faf9f5` | 象牙白承载形（占画布面积 55–80%） |
| `--art-ink` | `#141413` | 近黑线条与实心点 |

插画严格遵循三层几何规范：满版色底 `--art-field` + 象牙白载体 `--art-carrier` + 墨色线条 `--art-ink`；仅使用 `path`、`rect`、`circle` 与三档线宽，不引入外部位图或硬编码色值，所有颜色通过 `var(--art-*)` 绑定以适配暗色模式。

## 字体

| 变量 | 用途 |
| --- | --- |
| `--folio-font-cjk` | 当前中文字体栈 |
| `--folio-font-latin` | 当前西文字体栈（严格拉丁 `unicode-range` 隔离，不含通用回退） |
| `--folio-font-mono` | 等宽栈，代码与 kbd 固定使用 |
| `--sl-font` | 组合结果：`var(--folio-font-latin), var(--folio-font-cjk), 通用回退` |
| `--folio-print-font-body` | 打印页正文字体角色（派生自当前中西文偏好） |
| `--folio-print-font-heading` | 打印页标题字体角色 |
| `--folio-print-font-ui` | 打印页设置面板与元信息 UI 字体角色 |
| `--folio-print-font-mono` | 打印页代码块与 `<kbd>` 等宽角色 |

## 状态属性

| 属性 | 取值 | 作用 |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | 决定配色 |
| `html[data-mode]` | `light` / `dark` | 派生亮暗语义，组件不得硬编码 |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | 栏位布局 |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | 顶部标题与封面可见性 |
| `html[data-folio-width]` | `wide` / `full` | 正文宽度 |
| `html[data-folio-columns]` | `left right` / `left` / `right` / 空 | 当前可见栏位 |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / 空 | 隐藏但保留占位的栏位 |
| `html[data-folio-drawer]` | `yes` | 左栏隐藏时启用桌面原生 popover 抽屉 |
| `html[data-folio-mobile-nav]` | `open` | 窄屏（`<50rem`）移动抽屉展开态（绕开 iOS Safari Popover 兼容问题） |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | 正文三态表格显示模式（默认 `wrap`） |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | 中文字体，共 12 档（默认 `hei`） |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | 西文字体，共 8 档（默认 `mono`） |
| `html.answers-hidden` | 布尔类 | 隐藏正文答案详情 |
| `html.folio-sidebar-collapsed` | 布尔类 | 桌面端左侧栏收起态 |

## 存储键

| 键 | 取值 | 用途 |
| --- | --- | --- |
| `folio-theme` | 同 `data-theme`，可加 `system` | 主题选择 |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | 栏位布局 |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | 顶部区域 |
| `folio-reader-width` | `default` / `wide` / `full` | 正文宽度 |
| `folio-reader-font` | `0`–`9` | 正文字号档位索引 |
| `folio-reader-gap` | `0`–`9` | 段落间距档位索引（默认 `5` = `1.3em`） |
| `folio-table-mode` | `wrap` / `full` / `scroll` | 表格显示模式（自适应 / 拉伸铺满 / 左右滑动） |
| `folio-font-cjk` | 字体 id | 中文字体选择 |
| `folio-font-latin` | 字体 id | 西文字体选择 |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | 答案默认态 |
| `folio-print-auto-mcq` | `0` / `1` | 汇总与打印页自动客观题分表 |
| `folio-print-table-pairs` | `1`–`5` | 汇总与打印页并排组数 |
| `folio-print-img-size` | `compact` / `auto` / `full` | 打印页三档图片尺寸偏好 |
| `folio-sidebar-collapsed` | `0` / `1` | 左侧栏折叠状态 |
| `folio-toc-folded` | `0` / `1` | 右栏 TOC 折叠状态 |
| `folio-search-back` | URL（sessionStorage） | 顶栏搜索回到上次结果 |
| `folio-lang` | locale 码（如 `en` / `zh`） | 语言偏好（仅显式选择时写） |
| `umami.disabled` | `"1"` | 禁用页脚 Umami 脚本注入与访问量接口请求 |

键名一经发布视为公开契约；改名需提供迁移说明。

# 设计令牌

> 主题所有颜色、圆角、高度都经 CSS 变量暴露，命名前缀 `--folio-`。改主题优先覆写变量，不要改选择器。

[English](tokens.en.md) | 中文

## 颜色

| 变量 | 用途 |
| --- | --- |
| `--folio-canvas` | 页面底色 |
| `--folio-surface` | 卡片、面板、代码块底 |
| `--folio-fg` | 主文字 |
| `--folio-muted` | 次级文字 |
| `--folio-border` | 边框与分隔线 |
| `--folio-accent` | 链接、当前项、强调 |
| `--folio-accent-fg` | 强调色上的文字 |

四档 accent 通过 `html[data-theme]` 切换，不新增变量名。

## 圆角与尺寸

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--folio-radius-xs` | 4px | 行内代码、kbd |
| `--folio-radius-sm` | 6px | 按钮、输入、菜单项 |
| `--folio-radius-md` | 8px | 卡片、下拉面板、表格 |
| `--folio-radius-lg` | 12px | 大卡片、答案块 |
| `--folio-radius-full` | 9999px | 胶囊、图标钮 |
| `--folio-ctrl-h` | 2.25rem（手机 1.875rem） | 顶栏控件统一高度 |
| `--folio-doc-font-size` | 12pt | 正文字号档位 |
| `--folio-doc-block-gap` | 0.85em | 段落间距档位 |

## 插画

| 变量 | 用途 |
| --- | --- |
| `--art-field` | 满版色底，暗色压深一档 |
| `--art-carrier` | 象牙白承载形 |
| `--art-ink` | 近黑线条与实心点 |

## 字体

| 变量 | 用途 |
| --- | --- |
| `--folio-font-cjk` | 当前中文字体栈 |
| `--folio-font-latin` | 当前西文字体栈 |
| `--folio-font-mono` | 等宽栈，代码与 kbd 固定使用 |
| `--sl-font` | 组合结果：`latin, cjk, 通用回退` |

## 状态属性

| 属性 | 取值 | 作用 |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | 决定配色 |
| `html[data-mode]` | `light` / `dark` | 派生亮暗语义，组件不得硬编码 |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | 栏位布局 |
| `html[data-folio-width]` | `wide` / `full` | 正文宽度 |
| `html[data-folio-font-cjk]` | 字体 id（`song` / `zhi-song` / `hei` / `maple-cn` / `wen-kai`） | 中文字体 |
| `html[data-folio-font-latin]` | 字体 id（`serif` / `sans` / `mono`） | 西文字体 |
| `html.answers-hidden` | 布尔类 | 隐藏正文答案详情 |

## 存储键

| 键 | 取值 | 用途 |
| --- | --- | --- |
| `folio-theme` | 同 `data-theme`，可加 `system` | 主题选择 |
| `folio-reader-*` | 档位索引 | 字号、间距、宽度、布局 |
| `folio-font-cjk` | 字体 id | 中文字体选择 |
| `folio-font-latin` | 字体 id | 西文字体选择 |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | 答案默认态 |
| `folio-search-back` | URL | 顶栏搜索回到上次结果 |
| `folio-lang` | `en` / `zh` | 语言偏好（仅显式选择时写） |

键名一经发布视为公开契约；改名需提供迁移说明。

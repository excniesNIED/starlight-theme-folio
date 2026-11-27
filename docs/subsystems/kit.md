# 组件库（Kit）

> 状态：已定。全量导出 22 个 MDX 组件，统一从 `starlight-theme-folio/kit` 引入。

[English](kit.en.md) | 中文

## 职责

提供面向技术文档、课程笔记与交互演示的 22 个 Astro / MDX 组件，统一纸墨视觉语言、共享 `.folio-card-surface` 卡片基元、无障碍键盘交互与打印兼容。

## 组件清单（22 个）

| 分组 | 组件 | 说明 |
| --- | --- | --- |
| 布局与导航 | `Tabs`、`TabItem`、`Steps`、`Accordion`、`AccordionItem`、`Timeline`、`CardGrid`、`SelectDropdown` | 共享 `.tab-glider` 滑动指示器、固定视口防裁切自动翻转下拉框、列式自适应卡片网格与键盘导航 |
| 代码与文件 | `CodeBlock`、`FileTree`、`Preview`、`PropsTable` | 多文件切换（含 `compact` 紧凑形态）、目录树图标、代码预览与属性表 |
| 内联与链接 | `Badge`、`Kbd`、`Icon`、`LinkCard` | 语义徽章（含 `variant="ink"` 高对比墨色胶囊）、快捷键、内置图标与支持 `icon` 属性/插槽的伸展链接卡 |
| 媒体与外部卡片 | `GitHubCard`、`BilibiliCard`、`BilibiliVideo`、`YouTubeVideo` | 轻量卡片与点击激活视频占位 |
| 高级与按需 | `EncryptedContent`、`McpExample` | AES-256-GCM 静态加密门（`encrypted` 选项门控）与可定制交互示例 |

## 对外契约

```mdx
import { Tabs, TabItem, Steps, Badge, Kbd, SelectDropdown } from "starlight-theme-folio/kit";
```

- **`.not-content` 隔离**：每个组件根节点均带 `not-content` 类，内部按钮、标签、标题归零 `margin`，避免 Starlight prose 规则撑坏排版。
- **共享滑动指示器**：`Tabs`、`CodeBlock` 与 `SelectDropdown` 均使用 `data-sliding-tabs` + `data-glider-active` + `.tab-glider`；`SelectDropdown` 面板采用 `position: fixed` 视口定位、底部空间不足自动上翻与完整键盘导航（`ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter` / `Space` / `Escape`），并通过 `lib/select-dropdown.ts` 暴露编程控制 API。
- **徽章与链接卡增强**：`Badge` 支持 `variant="ink"`（随亮暗模式自动切换高对比实心墨色胶囊，用于「最新」「最可能」等标注）；`LinkCard` 支持直接传入内置图标名或 `<slot name="icon" />`。
- **加密门控**：`EncryptedContent` 在 `encrypted: true` 时启用客户端解锁运行时；页面级密码通过 `./schema` 的 `contentPassword` 提供，不进入静态 HTML。
- **去站点化**：`McpExample` 默认提供通用演示提示词，不硬编码私有站点域名或文章清单；所有组件默认文案支持参数覆写。

## 依赖

- `styles/kit-base.css`、`styles/kit.css`、`styles/select-dropdown.css`、`lib/sliding-indicator.ts`、`lib/select-dropdown.ts`、`lib/kit/*`。
- `FileTree`、`Steps`、`Tabs` 处理器依赖 `hast-util-from-html`、`hast-util-to-html` 等 HAST 工具。

## 失败模式

- **漏加 `.not-content`**：组件内部标题或列表项会继承 Starlight `margin-top: var(--sl-content-gap-y)`，导致按钮与标签错位。
- **缺少 `kit.css`**：组件样式按需或由主题自动注入；若消费方手动禁用并直接引用组件，卡片与手风琴会失去边框与圆角。

## 验收

- 演示站 `/examples/components` 渲染主要交互组件，中英切换、四色主题切换与窄屏布局下无溢出或虚线下划线。
- 代码块复制按钮原地切换对勾，按钮尺寸无跳动，无浮层文字。

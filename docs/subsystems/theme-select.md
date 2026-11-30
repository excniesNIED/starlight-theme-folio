# 主题选择与阅读设置

> 状态：已定。拆分 `ThemeSelect` 下拉菜单与 `ReaderPrefs` 阅读设置面板两个组件，共用 `lib/reader-prefs.ts` 状态源。

[English](theme-select.en.md) | 中文

## 职责

- **ThemeSelect**：覆写 Starlight `ThemeSelect`，提供项目风格自定义下拉菜单（`system` 恒在首位，其余条目由 `accents` 决定），并内嵌可折叠「代码高亮主题」分区（默认与 `palette.css` 对齐的 `folio` 及 11 套精选 Shiki 主题，纯 CSS 变量切换，零客户端 JS 重渲染）。
- **ReaderPrefs**：在 `prefs: true` 时渲染阅读设置面板，提供页面布局、正文宽度、顶部区域、三态表格显示、中/西文字体切换、代码高亮主题、字号与段落间距滑块，以及可选的答案默认态与打印分表设置；全站弹层接入 `lib/popover-manager.ts` 实现互斥开启与平滑位姿过渡。
- **ThemeProvider**：空模板覆写，阻止 Starlight 原生仅认 `light | dark` 的脚本覆盖四色主题。
- **状态同步**：`lib/reader-prefs.ts` 作为唯一事实来源，统一驱动预绘制脚本、`astro:before-swap` 视图过渡、窗口缩放与打印壳。

## 对外契约

### ThemeSelect 菜单契约

- 触发钮：`button[aria-haspopup="menu"][aria-expanded]`，沿用 `--folio-ctrl-h` 与 `--folio-radius-control`（8px 圆角）。
- 菜单：`ul[role="menu"]`（8px 圆角、1px 边框），每项 `button[role="menuitemradio"][aria-checked]`，左侧 14px 配色色块，与语言和字体下拉共用 `.folio-menu-option` 激活指示器（左侧 2.5px 主题色竖条导轨 + 柔和底色与前景强调，无右侧对勾）。
- 键盘：支持 `ArrowUp` / `ArrowDown` / `Home` / `End` 移动焦点、`Enter` / `Space` 选中、`Escape` 与点击外部关闭。
- 状态：`folio-theme` 可存 `system | gray | green | cream | dark`；`system` 按 `prefers-color-scheme` 解析为 `gray`（亮）或 `dark`（暗）并实时监听变化；同时写 `html[data-theme]` 与 `html[data-mode]`（`light | dark`）。
- 切换动效：支持时使用 View Transition 对角擦除，命中 `prefers-reduced-motion` 时直接切换。

### ReaderPrefs 面板契约

- 分组：布局（`all | no-toc | no-nav | clean`，无侧栏页面由 `data-has-sidebar` 自动门控）、正文宽度（`default | wide | full`，受断点与布局门控）、顶部区域（`show-all | hide-title | hide-cover | hide-both`）、表格显示（`wrap` 自适应 / `full` 拉伸铺满 / `scroll` 左右滑动）、字体（中文 / 西文两个项目定制 `listbox` 下拉菜单，全站零原生 `<select>`）、字号（10 档 `8pt`–`20pt`）、段落间距（10 档 `0.25em`–`2.5em`，默认档位 `5` = `1.3em`）；启用 `answers` 时追加答案默认态与文末汇总分表设置。
- 统一事件：变更时派发 `folio:prefs-changed`，联动 TOC、滑动指示器与答案附录。
- 重置按钮清空布局、表格、排版、字体与答案偏好并恢复默认值（同步触发 `answers` 变更事件）。

## 依赖

- `styles/palette.css`、`styles/layout.css`、`lib/reader-prefs.ts`、`lib/fonts.ts`、`lib/sliding-indicator.ts`。

## 失败模式

- **亮色主题回落暗色控件**：若 `gray` / `green` / `cream` 未同时写 `html[data-mode="light"]` 及 Starlight 亮色衍生变量，滚动条与行内代码底会错误继承暗色值。
- **View Transition 丢主题**：若未在 `astro:before-swap` 包装 `event.swap` 并写回 `data-theme` 与 `data-mode`，跨页跳转会出现明暗闪屏。

## 验收

- 五项（跟随系统 / 灰 / 绿 / 米 / 深）逐一切换，滚动条、代码块、行内代码底与系统配色联动正确。
- 仅靠键盘可完整打开菜单、选择主题与调节阅读设置；刷新与换页后偏好保持。
- 桌面与平板切换隐藏栏位并选 `wide` / `full` 时，不出现横向滚动条。

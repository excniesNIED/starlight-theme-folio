# 主题选择与阅读设置

> 状态：已定。拆分 `ThemeSelect` 下拉菜单与 `ReaderPrefs` 阅读设置面板两个组件，共用 `lib/reader-prefs.ts` 状态源；主题切换采用可打断的 420ms 对角擦除扫过动效。

[English](theme-select.en.md) | 中文

## 职责

- **ThemeSelect**：覆写 Starlight `ThemeSelect` 为纸墨配色菜单（`system` 恒在首位，其余条目由 `accents` 决定）并内嵌可折叠「代码高亮主题」分区（与 `palette.css` 对齐的默认 `folio` 主题加 11 套精选 Shiki 主题，共 12 套，通过 CSS 变量和根属性切换，无重渲染 JS）。纸色切换使用带 `abortActiveTransition` 打断保护的 View Transition 对角擦除。
- **ReaderPrefs**：在 `prefs: true` 时渲染阅读设置面板，提供页面布局、正文宽度、顶部区域、三态表格显示、中/西文字体切换、代码高亮主题、字号与段落间距滑块，以及可选的答案默认态与打印分表设置；面板按「布局」「表格」「字体与代码」「答案与打印」四组可折叠手风琴组织（`PrefsGroup.astro` + `lib/prefs-accordion.ts`，字体组默认收起，摘要镜像组内当前值并随展开平滑位移）；全站浮层通过 `lib/popover-manager.ts` 协调互斥开启与平滑位姿/尺寸过渡（`animatePopoverBounds`）。
- **ThemeProvider**：空模板覆写，阻止 Starlight 原生仅认 `light | dark` 的脚本覆盖四色纸墨主题属性。
- **状态同步**：`lib/reader-prefs.ts` 作为运行时唯一事实来源，统一驱动 `Head.astro` 预绘制脚本、`astro:before-swap`/`astro:after-swap` 视图过渡同步、窗口缩放与打印壳；布局属性的 CSS 生效与 `data-folio-prefs-ready` 门控联动（详见 [Chrome](chrome.md)）。

## 对外契约

### ThemeSelect 菜单契约

- **根与触发钮**：外层 `<div class="folio-theme-select not-content" data-folio-theme-select>`；触发按钮为 `<button type="button" class="folio-theme-trigger" data-folio-theme-trigger aria-haspopup="menu" aria-expanded="false">`（带 `aria-label` 与 `title`），尺寸沿用 `--folio-ctrl-h`（默认 2.25rem）与 `--folio-radius-control`（8px 圆角），仅显示调色盘 SVG 图标。
- **菜单容器**：当前源码使用 `<div class="folio-theme-menu" role="menu" hidden data-folio-theme-menu data-folio-popover="">`（不是 `<ul role="menu">`），内部包含：
  - `<ul class="folio-theme-list" role="none">`：每个 `<li role="none">` 内是 `button[role="menuitemradio"][aria-checked][data-folio-theme-option]`，左侧 14px 配色色块（`system` 项显示显示器 SVG 图标而非色块），共享 `.folio-menu-option` 激活指示器（左侧 2.5px 主题色竖条导轨 + 柔和强调色底与前景强调，无右侧对勾）。
  - `<div class="folio-theme-divider" role="separator">` 与 `.folio-theme-code-section`：折叠按钮 `button.folio-theme-code-toggle[aria-expanded]` 显示「代码高亮主题」标签、当前代码主题名与 caret，下方是 `<ul class="folio-theme-code-list" role="group" hidden data-folio-code-list>`，内含 12 个 `button[role="menuitemradio"][data-folio-code-option]`（每个带三枚小色点色板与名称）。
- **浮层协调与定位**：菜单通过 `registerPopover({ root, menu, close: closeMenu })` 接入全局互斥，打开时调用 `closeAllMenus(root)` 与 `notifyPopoverOpen(root)`。`positionThemeMenu` 根据上下剩余空间决定原地下展开或设置 `data-flip="up"` 向上翻转；窗口缩放时若菜单处于打开状态，用 `animatePopoverBounds` 平滑更新位置。每个根节点以 `data-folio-theme-init="1"` 防止重复绑定监听器。
- **键盘与焦点**：触发钮点击切换菜单开合（打开后聚焦当前 `aria-checked="true"` 的纸色项，没有则第一项）；触发钮按 `ArrowDown`、`Enter` 或 `Space` 聚焦当前选中项打开，按 `ArrowUp` 打开并聚焦最后一个可聚焦项（含代码主题折叠按钮与展开后的代码主题项）。菜单内 `ArrowDown`/`ArrowUp` 在可聚焦项间循环移动焦点，`Home`/`End` 跳到首/末项，`Escape` 关闭并归还焦点给触发钮，`Tab` 关闭但不强抢焦点；点击菜单外部关闭所有菜单。关闭菜单时同时收起代码高亮子列表。
- **纸色状态**：菜单项为 `system` 加 `accents` 配置中的纸色项，而 `ThemeChoice` 类型支持 `system | gray | green | cream | dark`（`isThemeChoice` 也按这五个值校验，非法存储值回退 `system`；`Head.astro` 引导脚本对历史存储值 `light` 额外做了映射为 `cream` 的兼容）。`resolveTheme("system")` 按 `prefers-color-scheme` 返回 `gray`（亮）或 `dark`（暗）；全局 `darkMq` `change` 监听仅在当前选择仍为 `system` 时调用 `applyThemeOnly(document)` 并派发 `PREFS_EVENT`。
- **属性与存储写入**：`applyThemeOnly(doc)` 写入 `html[data-theme]` 与 `html[data-mode]`（`gray`/`green`/`cream` 为 `light`，`dark` 为 `dark`），并把 `meta[name="theme-color"]` 更新为对应纸色值。`setPref("theme", next)` 持久化到 `localStorage["folio-theme"]` 后调用 `applyAll` 并派发 `folio:prefs-changed`（detail 为 `{ kind: "theme", value: next }`）。
- **代码高亮主题切换**：点击 `[data-folio-code-option]` 直接调用 `setPref("codeTheme", nextCode)` 与 `syncThemeMenus()`，**不经过纸色 View Transition 扫过动画**。存储键为 `folio-code-theme`，`applyCodeThemeOnly` 对默认 `folio` 移除 `html[data-folio-code-theme]` 属性、对其他 11 套写入对应 id，由 `styles/code-themes.css` 中的 CSS 变量规则即时生效。

### 主题扫过动效

对应 BrushUp `598f3c1c` 的扫过时长与可打断性收敛，运行时逻辑在 `ThemeSelect.astro`，视觉层在 `styles/base.css`：

- **触发入口**：用户点击纸色菜单项后先 `closeMenu(true)`，再执行 `runThemeTransition(() => setPref("theme", next))`。代码高亮主题切换、窗口 resize 和 `system` 配色监听变化不调用 `runThemeTransition`（后两者直接无动画应用主题）。
- **降级与立即应用**：当浏览器不支持 `document.startViewTransition` 或命中 `prefers-reduced-motion: reduce`（`reducedMotion()`）时，`runThemeTransition` 先调用 `abortActiveTransition()` 清理可能存在的旧主题过渡，再立即执行 `apply()`，不添加 `theme-transition` 类。
- **启动与序列号守卫**：支持且未要求减少动态时，先调用 `abortActiveTransition()` 终止上一次未完成扫过，再给 `document.documentElement` 添加 `theme-transition` 类，执行 `const seq = ++transitionSeq`，并调用 `startVT.call(document, apply)`。返回的 `ThemeViewTransition` 存到模块级 `activeTransition`；其 `finished` Promise 经过 `.catch(() => undefined).finally(...)` 收尾时，**只有 `seq === transitionSeq` 才清空 `activeTransition` 并移除 `theme-transition` 类**。旧过渡被新过渡取代后，即使旧 `finished` 稍后 settle，也绝不会把新扫过正在使用的类剥掉。
- **CSS 时长与遮罩（`styles/base.css`）**：
  - `html.theme-transition::view-transition-group(root)`：`animation-duration: 420ms`（由旧的 1000ms/1s 缩短）、`animation-timing-function: var(--folio-ease-out)`。
  - `html.theme-transition::view-transition-new(root)`：使用内联 SVG 线性渐变三角形 `mask`（锚定 `top right`、初始尺寸 `0`、无重复），动画为 `animation: folio-theme-mask-scale 420ms var(--folio-ease-out) both`；`@keyframes folio-theme-mask-scale` 的终点把 `mask-size` 扩到 `200vmax`，以对角渐变边缘擦出新纸面。
  - `html.theme-transition::view-transition-old(root)`：`animation: none; z-index: -1`，旧快照静止垫底供新层揭开。
- **快照不拦截输入**：全局对 `::view-transition`、`::view-transition-group(*)`、`::view-transition-image-pair(*)`、`::view-transition-old(*)`、`::view-transition-new(*)` 五类伪元素统一设置 `pointer-events: none !important`（`html.theme-transition::view-transition` 也重复该声明）。因此扫过进行中任何位置的点击、悬停和触摸都穿透快照直达真实 DOM。
- **非主题导航的 root 交叉淡入淡出关闭**：`html:not(.theme-transition)::view-transition-group(root)`、`html:not(.theme-transition)::view-transition-old(root)` 与 `html:not(.theme-transition)::view-transition-new(root)` 设置 `animation: none !important; animation-duration: 0s !important; mix-blend-mode: normal`，消除普通换页根快照的默认淡入淡出重影。规则严格只针对 `root` 的 group/old/new，**不影响带 `view-transition-name` 的具名元素 morph**（例如标题的 `folio-vt-*` 过渡名），具名元素继续使用自身过渡动画。

### 打断与防重入生命周期

`abortActiveTransition()` 与全局输入监听保证扫过动画永远不会“卡死”或挡住下一次操作：

- **幂等早退**：当 `activeTransition` 为空且根元素也没有 `theme-transition` 类时直接返回；否则调用 `activeTransition?.skipTransition?.()`，置空 `activeTransition`，递增 `transitionSeq`（使所有旧 `finally` 回调失效），并移除 `theme-transition` 类。被 `skipTransition()` 终止的旧过渡会 reject 其 `finished` Promise，由前置 `.catch()` 吞掉，不抛未处理异常。
- **单次绑定守卫**：全局监听器集中在 `bindGlobalThemeListeners()` 中，由 `let globalBound = false` 守卫只注册一次（不会随 `astro:page-load` 或菜单重初始化累积）：
  - `document` 上 `pointerdown`：`{ capture: true, passive: true }`；
  - 仅在 `!("PointerEvent" in window)` 时才注册的 `document` `touchstart`：`{ capture: true, passive: true }`（支持 PointerEvent 的现代浏览器不重复绑 touchstart）；
  - `document` 上 `keydown`：`{ capture: true, passive: true }`（不拦截按键默认行为，只终止过渡）；
  - `document` 上 `astro:before-preparation`（客户端导航准备开始时终止未完成的扫过，无额外事件选项）。
- **捕获阶段优先**：上述输入事件都在捕获阶段触发 `abortActiveTransition`，保证随后的同一次 `pointerdown`/`click` 命中干净、可交互的真实页面元素；菜单开合监听仍保持原有行为（用户点击外部时先中断扫过再关闭菜单）。

### ReaderPrefs 面板契约

- 挂载条件：`prefs: true` 时渲染 `.folio-prefs-popover[data-folio-popover]` 浮层；非触发控件行（分组按钮）使用 `data-pref-group` / `data-pref` 标记并按组同步 `aria-checked` 或选中态。
- 分组与档位：
  - 布局（`all | no-toc | no-nav | clean`，无侧栏页面由 `data-has-sidebar` 门控）、正文宽度（`default | wide | full`，受断点与布局门控）、顶部区域（`show-all | hide-title | hide-cover | hide-both`）、表格显示（`wrap` 自适应换行 / `full` 拉伸铺满 / `scroll` 左右滑动，后两者分别写 `data-folio-table` 属性，默认 `wrap` 移除该属性）。
  - 中文字体、西文字体与代码高亮主题三个下拉全部使用 Folio 自定义 `<SelectDropdown>`（触发钮 `aria-haspopup="listbox"`，弹层 `role="listbox"`、选项 `role="option"`，浮层 `position: fixed` 防裁剪），全站零原生 `<select>`。字体候选来自 `fonts.cjk`/`fonts.latin`（默认 12 中 / 8 西文，见 [字体切换](fonts.md)）。
  - 字号：10 档 `FONT_PRESETS`（`8pt`、`9pt`、`10pt`、`11pt`、`12pt`、`13pt`、`14pt`、`16pt`、`18pt`、`20pt`），默认索引 `DEFAULT_FONT_IDX = 4`（`12pt`）；段落间距：10 档 `GAP_PRESETS`（`0.25em`–`2.5em` 预设序列），默认索引 `DEFAULT_GAP_IDX = 5`（`1.3em`）。滑块 `input[type="range"]` 驱动预设索引并实时显示当前值。
  - 启用 `answers` 时追加答案默认态四个 `role="radio"` 档位 `expanded | collapsed | end | hidden`（类型 `AnswerMode`，默认 `DEFAULT_ANSWERS = "collapsed"`，存于 `folio-answers-default`；`applyAll` 在模式为 `hidden` 或 `end` 时给 `<html>` 加上 `answers-hidden` 类）与打印分表相关设置（`folio-print-auto-mcq`、`folio-print-table-pairs`，默认组数 `DEFAULT_PRINT_PAIRS = 3`）。
- **可折叠分组**：四个 `details.folio-prefs-group[data-folio-prefs-group]`（`layout` / `table` / `font` / `answers`，`answers` 组仅在启用答案时渲染）由 `PrefsGroup.astro` 渲染，`layout`、`table`、`answers` 默认展开、`font` 默认收起。摘要右侧镜像组内当前选中值（`data-folio-prefs-to` 指向选中单选钮、下拉标签或字号读数），展开时摘要文字经 WAAPI 平移到对应控件并淡出、收起时反向合并；`lib/prefs-accordion.ts` 的 `togglePrefsGroup` 与 `smooth-details.ts` 共享 `DETAILS_MOTION`（280ms）时间线，快速连点从当前位置折返，遵循 `prefers-reduced-motion`。浮层高度为 `auto`，随分组动画逐帧平滑变化；展开落定后对该组重新调用 `initSlidingIndicators` 复位滑动指示器。
- **统一事件**：`setPref` 变更时调用 `applyAll` 并派发 `CustomEvent(PREFS_EVENT)`，即 `folio:prefs-changed`，`detail` 为 `{ kind, value }`（字体滑块等通过对应 `kind` 传递），联动 TOC、滑动指示器与答案附录。
- **重置按钮**：`data-prefs-reset` 按钮调用 `resetAll()`，清空代码主题、布局、表头、表格模式、正文宽度、字号索引、间距索引、中/西文字体、答案默认态与打印答案设置的存储键并恢复默认值，然后执行 `applyAll` 并依次派发 `{ kind: "reset", value: "all" }` 与 `{ kind: "answers", value: readAnswers() }` 两次 `folio:prefs-changed` 事件。注意 `resetAll()` 的清理列表**不包含 `folio-theme`**，因此纸色主题选择不会被「重置阅读设置」清掉（重置的是代码高亮主题而非纸色）。

## 状态同步与切页交换

- `ThemeSelect.astro` 内的 `astro:before-swap` 监听做三件事：若存在 `event.newDocument`，先从当前 `document.documentElement` 补齐字体默认/合法列表四个 `data-folio-*` 元属性（仅目标文档缺失时复制），并调用 `applyAll(event.newDocument, window.innerWidth)`；若 `event.swap` 是函数，则包装为执行 `origSwap()` 后立即 `applyAll(document, window.innerWidth)`。
- `astro:after-swap` 对当前 `document` 执行 `applyAll(document, window.innerWidth)` 并重新运行 `initThemeSelect()`；`astro:page-load` 执行 `applyViewport` 和 `initThemeSelect()`。`data-folio-theme-init` 保证持久 DOM 不会重复绑定事件，新替换进来的菜单节点则会完成初始化。
- 同时 `Head.astro` 的内联 `bootstrapScript` 也在首屏、`astro:before-swap`（对 `event.newDocument`）与 `astro:after-swap`（对 `document`）执行 `applyPrefs`，并设置 `data-folio-prefs-ready="1"`（详见 [Chrome 的阅读布局门控与切页同步](chrome.md)）。慢网络下即使模块脚本尚未完成加载或事件顺序错开，新文档也不会闪回暗色或默认布局。
- 当前菜单的 `aria-checked` 与代码主题当前标签通过模块级 `PREFS_EVENT`（`folio:prefs-changed`）监听调用 `syncThemeMenus()` 实时同步，ReaderPrefs 与 ThemeSelect 两处修改同一偏好时不会互相失步。

## 依赖

- `styles/palette.css`、`styles/code-themes.css`、`styles/layout.css`、`styles/base.css`。
- `lib/reader-prefs.ts`、`lib/fonts.ts`、`lib/code-themes.ts`、`lib/sliding-indicator.ts`、`lib/popover-manager.ts`、`lib/locale.ts`。
- `components/kit/SelectDropdown.astro` 与 `lib/select-dropdown.ts`（阅读设置中的下拉菜单）。
- `components/PrefsGroup.astro` 与 `lib/prefs-accordion.ts`（阅读设置可折叠分组与摘要镜像动画）。

## 失败模式

- **亮色主题继承暗色控件**：若 `gray`、`green` 或 `cream` 未同时写 `html[data-mode="light"]` 与亮色衍生变量，滚动条与行内代码底色会错误继承暗色值；必须走 `applyThemeOnly`/`applyAll`，不可只手改 `data-theme`。
- **旧 `finished.finally` 剥掉新过渡类**：缺少 `transitionSeq` 比对时，被 `skipTransition` 的旧过渡收尾晚于新过渡启动，会把新过渡的 `theme-transition` 类提前移除，导致遮罩动画中途消失。
- **重复绑定 `keydown` 或打断监听**：去掉 `kbdBound`/`globalBound` 守卫会让每次换页多挂一份全局监听器；打断监听注册本身不需要 `{ once: true }`（它必须在整页会话内持续响应每次新打断），防重复靠的是 `globalBound` 布尔守卫。
- **把非主题 `animation: none` 写成通配符**：对 `::view-transition-group(*)` 或 `::view-transition-old(*)` 无差别写 `animation: none !important` 会同时杀掉标题等具名元素的 morph 动画；`animation: none` 只能限定在 `html:not(.theme-transition)` 的 `root` 伪元素上。
- **绕过包装直接替换菜单 DOM**：外部脚本若重写 `[data-folio-theme-select]` 而不调用 `initThemeSelect()` 或清除 `data-folio-theme-init`，菜单可能失去键盘与点击绑定。
- **View Transition 丢主题**：若自定义换页逻辑剥掉 `astro:before-swap` 的 `event.swap` 包装且未写回 `data-theme`、`data-mode`，跨页会出现明暗闪屏。

## 验收

- 依次切换 `system`、`gray`、`green`、`cream`、`dark`：滚动条、代码块、行内代码底与 `meta[name="theme-color"]` 同步正确，`html[data-mode]` 与纸面明暗一致。
- 主题扫过在支持 View Transition 的桌面浏览器中约 420ms 完成，新纸面以对角渐变遮罩从右上角展开，旧层静止垫底；在扫过尚未结束时连续快速点击其他纸色、点击页面空白、按键盘或触发客户端导航，旧扫过立即终止且最新选择最终生效，不会残留 `theme-transition` 类。
- 开启系统 `prefers-reduced-motion: reduce` 后切换纸色立即生效、无遮罩扫过；普通文章间导航的根快照交叉淡入淡出被禁用，而带 `transition:name` 的标题元素平滑 morph 动画仍保留。
- 切换代码高亮主题立即通过 CSS 变量改变高亮配色且不播放纸色擦除动画；「重置」恢复默认代码主题和排版/布局偏好，但保留当前纸色 `folio-theme`。
- 仅靠键盘可完整打开 ThemeSelect 菜单、在纸色项和代码主题项之间导航、选中、按 `Escape` 关闭并归还焦点，也可完成 ReaderPrefs 各组与滑块调节；刷新、慢网络换页及浏览器前进后退后偏好保持且无布局/暗色闪回。
- 桌面与平板切换隐藏栏位并选 `wide`/`full` 时，正文宽度正常伸展且不出现横向滚动条；SSR 裸 HTML 在 JS 执行前不会隐藏侧栏。

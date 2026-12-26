# 组件库（Kit）

> 状态：已定。全量导出 37 个 MDX 组件，统一从 `starlight-theme-folio/kit` 引入。

[English](kit.en.md) | 中文

## 职责

提供面向技术文档、课程笔记与交互演示的 37 个 Astro / MDX 组件，统一纸墨视觉语言、共享 `.folio-card-surface` 卡片基元、任意容器嵌套（`.folio-prose-slot` 与 `folio:container-reveal`）、无障碍键盘交互与打印兼容。全局 Toast、平滑折叠动画、行优先等高卡片网格与目录树复制交互由统一的 Kit 运行时驱动，并在非网页出口自动降级为纯文本。

## 组件清单（37 个）

| 分组 | 组件 | 说明 |
| --- | --- | --- |
| 布局与导航 | `Tabs`、`TabItem`、`Steps`、`Accordion`、`AccordionItem`、`Timeline`、`CardGrid`、`Columns`、`Column`、`SelectDropdown` | 共享 `.tab-glider` 滑动指示器、`<Tabs>` 支持 URL `#hash` 直达与嵌套显隐广播、平滑位姿自动翻转下拉框、行优先等距或瀑布流 `CardGrid`、手风琴互斥嵌套与键盘导航 |
| 富内容容器 | `RichTable`、`Row`、`Cell`、`Callout`、`Card`、`LayerCard` | 多列块级表格（支持跨行跨列、代码块/公式/卡片嵌套与统一列宽求解）、7 语义 Lucide 图标提示框、统一纸面卡片与双层叠面卡片 |
| 代码、文件与动作 | `CodeBlock`、`FileTree`、`FileTreeFolder`、`FileTreeFile`、`Preview`、`PropsTable`、`CopyPrompt`、`FuseButton`、`ButtonGroup` | 多文件代码切换（含 `compact`）、支持链接/提取码/网盘头部的目录树与结构化节点、代码预览与属性表、一键复制提示词卡、倒计时撤销按钮与连体按钮组 |
| 内联与链接 | `Badge`、`Kbd`、`Icon`、`LinkCard` | 语义徽章（含 `variant="ink"` 高对比墨色胶囊）、跨平台快捷键键帽、136 枚内置图标与支持 `icon` 属性/插槽的伸展链接卡 |
| 媒体与外部卡片 | `AudioPlayer`、`GitHubCard`、`BilibiliCard`、`BilibiliVideo`、`YouTubeVideo` | 支持播放列表、倍速弹层与 LRC 双语歌词的音频播放器，轻量仓库/视频卡片与点击激活视频占位 |
| 高级与按需 | `MindMap`、`EncryptedContent`、`McpExample` | 纯 SVG 交互思维导图（14 布局、统一水印、保真多格式导出）、AES-256-GCM 静态加密门与可定制交互示例 |

## 对外契约

```mdx
import {
  Tabs,
  TabItem,
  Steps,
  Badge,
  Kbd,
  SelectDropdown,
  AudioPlayer,
  LayerCard,
  CopyPrompt,
  FuseButton,
  ButtonGroup,
  FileTree,
  FileTreeFolder,
  FileTreeFile,
} from "starlight-theme-folio/kit";
```

- **`.not-content` 隔离**：每个组件根节点均带 `not-content` 类，内部按钮、标签、标题归零 `margin`，避免 Starlight prose 规则撑坏排版。
- **共享滑动指示器**：`Tabs`、`CodeBlock` 与 `SelectDropdown` 均使用 `data-sliding-tabs` + `data-glider-active` + `.tab-glider`；`SelectDropdown` 面板采用 `position: fixed` 视口定位、底部空间不足自动上翻与完整键盘导航（`ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter` / `Space` / `Escape`），并通过 `lib/select-dropdown.ts` 暴露编程控制 API。
- **徽章与链接卡增强**：`Badge` 支持 `variant="ink"`（随亮暗模式自动切换高对比实心墨色胶囊，用于「最新」「最可能」等标注）；`LinkCard` 支持直接传入内置图标名或 `<slot name="icon" />`。
- **加密门控**：`EncryptedContent` 在 `encrypted: true` 时启用客户端解锁运行时；页面级密码通过 `./schema` 的 `contentPassword` 提供，不进入静态 HTML。
- **去站点化**：`McpExample` 默认提供通用演示提示词，不硬编码私有站点域名或文章清单；所有组件默认文案支持参数覆写。

### AudioPlayer 音频播放器

`AudioPlayer` 提供完整音频播放、播放列表、进度拖拽（悬停时间预览）、变速、音量与同步歌词面板。

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `src` | `string` | 单曲地址；当 `tracks` 缺省或为空数组时作为唯一音轨。`src` 与 `tracks` 二者至少提供一个，否则构建期抛错 |
| `title` / `artist` / `album` | `string` | 标题与元信息；未传 `title` 时回退为文件名去扩展名，再回退到本地化默认标题 |
| `duration` | `string` | 初始显示时长文本（元数据加载后由音频自身时长刷新） |
| `cover` | `string \| false`，默认 `"auto"` | 封面 URL、`"auto"`（同名探测）、`"none"` 或 `false`（始终显示音符图标） |
| `lyrics` / `lrc` | `string \| false` | 内联 LRC 文本（含 `[mm:ss`）、`.lrc` 地址、`"auto"` 或 `false`（关闭歌词）；`lrc` 是 `lyrics` 未传时的别名 |
| `tracks` | `AudioTrackInput[]` | 播放列表，每项含 `src` 及可选 `title`、`artist`、`album`、`duration`、`cover`、`lyrics`/`lrc`；多于 1 首且非紧凑形态时显示播放列表面板 |
| `variant` | `"full" \| "compact"`，默认 `"full"` | `compact` 为紧凑单行形态（不渲染底部播放列表栏） |
| `layout` | `"full" \| "center" \| "half"`，默认 `"full"` | 外层 `.kit-card-layout` 宽度布局档位，与 `rehype-card-grid` 的半宽分组兼容 |
| `seekStep` | `number`，默认 `10` | 快退/快进按钮步长（秒） |
| `defaultLyricsOpen` / `defaultPlaylistOpen` | `boolean`，默认 `false` | 初始是否展开歌词面板 / 播放列表面板；无可用歌词时自动隐藏歌词开关 |
| `loop` | `"list" \| "one" \| "none"`，默认 `"list"` | 初始循环模式（列表循环、单曲循环、不循环），界面循环钮可继续切换 |
| `class` | `string` | 附加到 `<figure class="folio-audio">` 根节点的自定义类名 |

运行时行为与事件：

- **先缓存后播放**：首次播放某音轨前通过 `fetch` 拉取并带进度提示写入内存 Blob URL 缓存（同一 `src` 跨实例复用）；跨域 CORS 受限或网络拉取失败时自动回退为直接流式播放。`astro:before-swap` 自动停止播放并销毁实例。
- **倍速弹层**：0.1x–3.0x 连续滑杆（步长 `0.01`）加 `0.5` / `1.0` / `1.5` / `2.0` / `2.5` / `3.0` 预设档位，弹层挂载到 `<body>` 并使用 `position: fixed` 视口限位，避免祖先 `overflow` 裁剪。
- **偏好持久化**：倍速、音量、静音分别写入 `localStorage` 的 `folio-audio-rate`（0.1–3.0，默认 `1`）、`folio-audio-vol`（0–1，默认 `0.8`）与 `folio-audio-muted`（`"1"` 表示静音）。
- **自动封面与歌词发现**：SSG 构建期对站点内 `/...` 路径直接查找 `public/` 下的同名封面（`.webp`、`.avif`、`.jpg`、`.jpeg`、`.png`、`.svg`）与同名 `.lrc` / `.txt` 歌词，歌词不超过 64 KiB 时直接内联进 HTML，否则保留 URL；非本地路径或未命中项在客户端回退探测（封面 `.webp` / `.jpg` / `.png`，歌词 `.lrc` / `.txt`）。显式传入本地 `.lrc` 路径且不超过 64 KiB 时同样在构建期内联。
- **LRC 双语与点词跳转**：相同时间戳的多行文本合并为原文加译文（`trans`）并同步高亮；点击歌词行跳转到对应时间；用户滚轮或触摸滚动时暂停自动跟随，点击「回到当前行」按钮恢复同步。
- **对外事件**：切换曲目时在 `<figure data-folio-audio>` 上派发冒泡事件 `folio:audio-track`，`detail` 为 `{ index, track }`（`track` 为规范化后的 `NormalizedAudioTrack`）。
- **外部控制事件**：向目标播放器所在的 `<figure data-folio-audio>` 元素（而非 `document`）派发 `CustomEvent`：
  - `folio:audio-select`：`detail: { index: number; autoPlay?: boolean }`，切到指定下标曲目（下标越界按列表长度取模）。
  - `folio:audio-seek`：`detail: { time: number; autoPlay?: boolean }`，跳到指定秒数；`autoPlay` 为真且处于暂停态时自动开始播放。

```mdx
<AudioPlayer
  src="/audio/intro.mp3"
  title="Episode 01"
  artist="Folio Lab"
  seekStep={15}
  defaultLyricsOpen
/>

<AudioPlayer
  variant="compact"
  loop="one"
  tracks={[
    { src: "/audio/one.mp3", title: "First", cover: false },
    { src: "/audio/two.mp3", title: "Second", lyrics: "/audio/two.lrc" },
  ]}
/>
```

外部脚本控制示例：

```js
const player = document.querySelector("figure[data-folio-audio]");
player?.dispatchEvent(new CustomEvent("folio:audio-select", { detail: { index: 1, autoPlay: true } }));
player?.dispatchEvent(new CustomEvent("folio:audio-seek", { detail: { time: 42, autoPlay: true } }));
player?.addEventListener("folio:audio-track", (event) => {
  console.log(event.detail.index, event.detail.track.src);
});
```

### LayerCard 与 CopyPrompt

`LayerCard` 是基于 `Card` 的双层叠面封装：外层浅色底框加内层带边框主体（`.folio-layer-card`、`.folio-layer-card--{orientation}`）。

- 属性：`title?: string`（转发给底层 `Card`）、`orientation?: "vertical" | "horizontal"`（默认 `"vertical"`，控制头部方向）、`class?: string`。
- 插槽：默认插槽 `<slot />` 放入主体内容；若提供 `<slot name="header" />`，会以 `slot="header"` 转发给 `Card` 的头部插槽。

`CopyPrompt` 渲染带头部标签与纯文本复制按钮的提示词卡片（`.folio-copy-prompt.folio-code.not-content`）：

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `text` | `string`（必填） | 要展示的提示词纯文本，按空行拆分为多个 `<p class="folio-copy-prompt-p">` 放入 `.folio-copy-prompt-text` 容器（段内换行保留），不解析内部 Markdown |
| `label` | `string`，默认 `"Prompt"` | 头部标题文字（旁侧带提示词图标） |
| `copyable` | `boolean`，默认 `true` | 是否渲染右上角复制按钮；按钮默认始终可见，点击复制纯文本并原地切换对勾反馈 |

配套的 ```` ```prompt ```` 围栏由 `remark-prompt` 编译为与 `<CopyPrompt>` 完全相同的 DOM 结构（纯 mdast `data.hName` / `data.hProperties` / `data.hChildren` 输出，`.md` 与 `.mdx` 均可用，无需 `rehype-raw`）。围栏元信息支持 `label="..."` 或 `title="..."`（引号包裹或裸值均可）覆写默认标签 `"Prompt"`；围栏输出始终带复制按钮。卡片字号与段落间距绑定阅读设置的 `--folio-doc-font-size` 与 `--folio-doc-block-gap`（打印壳固定纸面字号与 1.65 行高）；点击复制由共享的 `lib/kit/code-copy.ts` 通过 `lib/kit/prompt-text.ts` 的 `extractPromptPlainText` 将各段文本以 `\n\n` 拼接，与视觉段落一一对应。

```prompt label="Code review prompt"
Review the following diff for correctness, edge cases, and missing tests.
Return findings ordered by severity with file and line references.
```

```mdx
<LayerCard title="Quick start" orientation="horizontal">
  <p>Inner body content</p>
</LayerCard>

<CopyPrompt
  label="System prompt"
  text="Summarize the article in three bullet points."
/>
```

### FuseButton 与 ButtonGroup

`FuseButton` 是带纯 CSS 倒计时环的延迟确认按钮，适合删除、清空等需要防误触的操作：

- 属性：`label: string`（必填）、`seconds?: number`（默认 `5`，向下钳制到不小于 `1` 秒）、`variant?: "default" | "danger"`（默认 `"danger"`）、`doneLabel?: string`（确认后短暂闪现的文案，闪现约 1.6 秒后恢复，未传则立即恢复）、`undoLabel?: string`（倒计时态文案，默认取本地化文案，中文为「撤销」，英文为 `"Undo"`）、`id?: string`、`class?: string`、`type?: "button" | "submit"`（默认 `"button"`）。
- 首次点击进入预备（armed）态：原按钮内容移入隐藏的原位占位节点并锁定精确像素宽高（`width` / `height`），外框尺寸零跳动；纯 CSS 圆环动画负责进度，JS 每 250ms 仅刷新整数秒数字。
- 倒计时内再次点击按钮或按 `Escape` 均执行取消（撤销），立即恢复原节点与尺寸；点击监听器默认阻止表单提交与冒泡。
- 倒计时自然结束时派发冒泡自定义事件 `folio:fuse-confirm`，`detail` 为 `{ id }`（取自按钮的 `id` 属性，建议显式传入 `id` 以便区分动作），随后若提供 `doneLabel` 则短暂闪现该文案。
- 路由切换（`astro:before-swap`）或按钮被移出 DOM / 设为 `disabled` 时自动取消未完成的倒计时。编程式 API 见 `starlight-theme-folio/lib/kit/fuse-button.ts`（`initFuseButtons`、`fuseClick`、`bindFuseButton`、`cancelFuse`、`isFuseArmed`）。

`ButtonGroup` 将多个相关按钮包裹为 `.folio-btn-group.not-content`（带 `role="group"`）：

- 外框独占 1px 边框、`--folio-radius-md` 圆角与 `var(--folio-pill-shadow)` 阴影；子按钮去掉各自的外边框、圆角、阴影与外边距，相邻按钮之间用 `1px solid var(--sl-color-hairline)` 细分隔线区隔。
- 组内按钮统一 2rem 外框高度（内框 `calc(2rem - 2px)`）与 `0.8125rem` 字号，不换行且悬停、激活或引信态均不改变尺寸。

```mdx
<ButtonGroup>
  <button type="button" class="folio-q-btn">Preview</button>
  <FuseButton
    id="clear-cache"
    label="Clear cache"
    seconds={5}
    variant="danger"
    undoLabel="Undo"
    doneLabel="Cleared"
  />
</ButtonGroup>

<script>
  document.addEventListener("folio:fuse-confirm", (event) => {
    if (event.detail.id === "clear-cache") console.log("Confirmed clear-cache");
  });
</script>
```

### FileTree 与结构化节点

`FileTree` 同时支持经典 `<ul><li>` 列表语法与 `<FileTreeFolder>` / `<FileTreeFile>` 结构化子组件。只要插槽 HTML 中出现 `data-folio-ft-node`（即使用了结构化节点）即走结构化处理管线，否则走经典管线并保留 `<starlight-file-tree>` 元素。

根组件属性：

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `label` / `dirLabel` | `string` | `<ul>` / 树的 `aria-label` 与目录无障碍标签（默认取 Starlight `fileTree.directory`） |
| `variant` | `"default" \| "download"`，默认 `"default"` | 传入有效 `provider` 时自动升级为 `"download"` 模式 |
| `provider` | `string`，默认 `""` | 网盘服务商 id 或别名（如 `baidu`、`quark`、`pan123`（别名 `123pan`）、`aliyundrive`、`115`、`gdrive`、`icloud`、`mega`、`onedrive`、`github` 等，或自定义名称） |
| `providerName` / `providerIcon` | `string` | 自定义服务商显示名与图标（内置图标名或 SVG 片段 URL，如 `.../icons.svg#i`） |
| `showHeader` | `boolean`，默认 `true` | 下载模式下是否显示顶部下载信息栏（图标、标题、服务商名与别名） |
| `title` / `description` | `string` | 下载栏标题（默认本地化「下载」文案）与描述副标题（有已识别服务商时副标题优先显示服务商名与别名） |
| `links` | `FileTreeDownloadLinks` | 服务商到下载链接的映射，键匹配服务商别名，值支持 URL 字符串、`null` / `false`（隐藏该覆盖）或 `{ href?, target?, extractionCode?, description?, size? }`；会继承给结构化子节点并覆盖节点自身的同名信息 |
| `labels` | `{ openLink?: string; copyCode?: string; downloadFrom?: string }` | 行内打开、复制提取码与下载按钮文案覆写 |
| `class` | `string` | 外层 `<section class="folio-ft-wrap">` 附加类名 |

经典 `<ul><li>` 语法升级：

- 目录以名称末尾带 `/` 或包含子 `<ul>` 判定；首个子节点或注释区中的 `<a href="...">`（或 Markdown 链接首节点）会提取为行内打开/下载动作按钮，外部 `http(s)://` 链接未指定 `target` 时默认 `_blank`。
- 注释文本或 HTML 注释中的 `提取码：abcd` / `[提取码: abcd]`（匹配 2–32 位字母、数字、下划线或连字符）会被提取为「提取码」复制徽章，不污染可见备注文字。

结构化子组件属性：

- `FileTreeFolder`：`name: string`（必填），`icon?: string`、`openIcon?: string`、`closedIcon?: string`（内置图标名或 SVG 片段 URL；展开/收起图标缺省回退到 `openIcon`/`icon` 与 `closedIcon`/`icon`）、`href?: string`、`target?: string`、`defaultOpen?: boolean` 与别名 `open?: boolean`（二者取 `open ?? defaultOpen ?? true`）、`size?: string`、`badge?: string`、`description?: string` 与别名 `comment?: string`、`provider?: string`、`extractionCode?: string`、`links?: FileTreeDownloadLinks`。通过原生 `<details>` 折叠。
- `FileTreeFile`：`name: string`（必填），`icon?: string`（缺省时按文件名自动生成 Seti 图标）、`href?: string`、`target?: string`、`size?: string`、`badge?: string`、`description?: string` / `comment?: string`、`provider?: string`、`extractionCode?: string`、`links?: FileTreeDownloadLinks`。

点击任一提取码徽章会通过全局 `addToast` 弹出反馈（成功 `color: "success"`，失败 `color: "warning"`，超时 `3600ms`），文案取本地化「已复制提取码」/「复制失败」。整个目录树区域带 `data-pagefind-ignore`，不进入 Pagefind 索引。

```mdx
<FileTree provider="quark" title="Course resources" links={{ quark: { extractionCode: "xy12" } }}>
  <FileTreeFolder name="week-01" defaultOpen description="Slides and datasets" size="42 MB">
    <FileTreeFile name="slides.pdf" href="https://pan.example.com/s/abc" extractionCode="abcd" badge="PDF" />
    <FileTreeFile name="notes.zip" provider="quark" extractionCode="q7k9" />
  </FileTreeFolder>
</FileTree>

<FileTree variant="download" provider="baidu">
  <ul>
    <li>
      dataset.zip
      <a href="https://pan.baidu.com/s/example">Download</a> 提取码：abcd
      <ul>
        <li>readme.md</li>
      </ul>
    </li>
  </ul>
</FileTree>
```

### Kbd 与 CardGrid 增强

`Kbd` 用于平台自适应的快捷键键帽显示：

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `keys` | `string \| string[]`，默认 `""` | `+` 分隔的快捷键字符串（如 `"Ctrl+Shift+P"`）或按键数组 |
| `keyName` | `string`，默认 `""` | `keys` 为空时使用的单键或组合键别名（如 `<Kbd keyName="Mod+K" />`） |
| `platform` | `"auto" \| "win" \| "linux" \| "mac"`，默认 `"auto"` | `auto` 在 SSR 阶段先按 `win` 渲染，客户端按 `navigator.userAgent` 重新解析 |
| `size` | `"sm" \| "md" \| "lg"`，默认 `"md"` | 键帽尺寸档位（`.is-size-*`） |
| `separator` | `string`，默认 `"+"` | 键帽之间的分隔符文本 |

- `mod`（以及 `meta`、`cmd`、`win`、`super` 等别名）在 macOS 解析为带图标的 `Cmd`（Command），在 Windows 解析为 `Win` 图标键，在 Linux 解析为 `Super` 图标键；`Ctrl`（Mac 图标）、`Option`/`Alt`、`Shift`、`Enter`、`Tab`、`Backspace` 等也配有矢量图标。
- 客户端重渲染对插入 HTML 的文本与属性统一做 `&`、`<`、`>`、`"`、`'` 转义，并同步更新根节点与每个 `<kbd>` 的 `aria-label` / `title`。

`CardGrid` 提供显式 CSS Grid 卡片容器：

- `columns?: 2 | 3`（默认 `2`）与 `flow?: "row" | "column"`（默认 `"row"`）。
- `flow="row"` 保持 DOM 从左到右、从上到下顺序（1 左 2 右、3 左 4 右），由 `initCardGrids()`（`lib/kit/card-grid.ts`）为每行卡片计算负 `margin-top`，使同一列内后一张卡紧贴上一张卡下方并严格保持统一的 `rowGap`（等距行优先布局），避免传统 grid 同行最高卡撑出的空洞，同时 DOM 顺序不扭曲阅读顺序与无障碍顺序。`flow="column"` 加 `.folio-card-grid--flow-column`，切换为 CSS 多列瀑布流。
- 内容页由 `MarkdownContent.astro` 自动调用 `initFolioKitEnhancements()` 完成 `initCardGrids` 初始化（内部经 `ResizeObserver`、`folio:container-reveal`、`astro:page-load` 与字体加载完成触发重排，打印上下文自动清除负边距）。

```mdx
<CardGrid columns={2} flow="row">
  <LinkCard title="Short card" href="/docs/a" />
  <LinkCard title="Taller card" description="More detail lines here for uneven height." href="/docs/b" />
  <LinkCard title="Third card" href="/docs/c" />
</CardGrid>

<p>
  Press <Kbd keyName="mod+k" /> to open search, or <Kbd keys="Ctrl+Shift+P" platform="win" /> on Windows.
</p>
```

### 全局运行时工具与纯文本降级

主题包根入口 `starlight-theme-folio` 直接导出全局 Toast 与平滑折叠的运行时函数：

```ts
import {
  addToast,
  emitToast,
  initGlobalToast,
  getToastEventName,
  initSmoothDetails,
  animateDetailsOpen,
  animateDetailsClose,
  type ToastOptions,
  type ToastColor,
} from "starlight-theme-folio";

addToast({
  title: "Link copied",
  description: "Share it anywhere",
  color: "success",
  timeout: 3600,
});

const details = document.querySelector<HTMLDetailsElement>("details[data-answer]");
if (details) animateDetailsOpen(details);
```

- **Toast**：`ToastOptions` 为 `{ title: string; description?: string; color?: ToastColor; timeout?: number }`，`ToastColor` 为 `"default" | "primary" | "success" | "warning" | "danger"`（默认 `"default"`）。语义色必须由调用方显式传入 `color`，不做任何中文关键词正则猜测。`emitToast` 与 `addToast` 是同一函数（`emitToast` 亦可直接收字符串简写）；事件总线为 `window` 上的 `folio-toast:add`（`getToastEventName()` 返回该名），并暴露 `window.__folioToast` 命令式句柄。默认停留 `5000ms`（最短 `1200ms`），最多同时堆叠 5 条，支持悬停/聚焦暂停倒计时、纯 CSS `scaleX` 进度条、`popover="manual"` Top Layer 提升（不支持时回退固定高 `z-index`）以及 `astro:after-swap` 视图切换后重新挂载。
- **平滑折叠**：`initSmoothDetails()` 以 `document` 事件委托作用于 `details[data-answer]`、`details.kit-accordion-item` 与 `details.folio-callout`，使用 WAAPI 执行 280ms（缓动 `cubic-bezier(0.22, 1, 0.36, 1)`）开合动画；不改动 `<details>` 内部 DOM 结构（答案检测与文末汇总不受影响），展开后派发冒泡 `folio:container-reveal` 以触发 Mermaid、思维导图与卡片网格重排。互斥手风琴（`ul.kit-accordion-exclusive`）中兄弟项的关闭同样走动画关闭；遵循 `prefers-reduced-motion: reduce` 与不支持 `element.animate` 的环境并直接切换 `open`。`animateDetailsOpen` / `animateDetailsClose` 可编程调用。
- **子路径模块**：其余运行时可通过包 `package.json` 的 `./lib/*` 导出访问，例如 `starlight-theme-folio/lib/kit/card-grid.ts`（`initCardGrids`、`layoutCardGrid`）、`lib/kit/enhance-init.ts`（`initFolioKitEnhancements`，统一初始化 Toast、平滑折叠、卡片网格与目录树交互）、`lib/kit/fuse-button.ts` 与 `lib/kit/audio-player.ts`（`initAudioPlayers`、`destroyAudioPlayers`、`getAudioElement`）。
- **正文页自动初始化**：`components/MarkdownContent.astro` 在客户端加载与 `astro:page-load` 时调用 `initFolioKitEnhancements()`，因此普通文档页开箱即用；在非 Starlight 正文的自定义页面中使用上述组件时，自行调用一次对应的 `init*` 函数即可（全部幂等）。

非网页出口（`/raw/*.md`、`llms.txt` 系列与 MCP 语料）由 `build/mdx-degrade.ts` 自动降级新组件，保证纯文本消费者不丢失信息：

| 组件 | 降级结果 |
| --- | --- |
| `AudioPlayer` | 按曲目输出 Markdown 列表（标题与音频 URL 链接，跳过 `data:`/`blob:` 内联源） |
| `LayerCard` | 与 `Card` 相同的标题加正文纯文本块（保留 `header` 或正文内容） |
| `CopyPrompt` | 将 `text` 原样包入 `text` 代码围栏 |
| `FuseButton` | 输出按钮的纯文本 `label` |
| `ButtonGroup` | 递归降级内部子节点内容并合并 |
| `FileTree`（经典或含 `FileTreeFolder`/`FileTreeFile`） | 树形缩进文本代码块（含 `├──` 分支符号）加收集到的下载/外链 Markdown 链接列表（附提取码） |

## 依赖

- `styles/kit-base.css`、`styles/kit.css`、`styles/kit-buttons.css`、`styles/select-dropdown.css`、`lib/sliding-indicator.ts`、`lib/select-dropdown.ts`、`lib/kit/*`（含 `toast.ts`、`smooth-details.ts`、`card-grid.ts`、`audio-player.ts`、`fuse-button.ts`、`file-tree.ts`、`code-copy.ts`）。
- `FileTree`、`Steps`、`Tabs` 处理器依赖 `hast-util-from-html`、`hast-util-to-html` 等 HAST 工具；音频播放与平滑折叠在客户端分别依赖 `Audio` 元素与 WAAPI（均有降级路径）。

## 失败模式

- **漏加 `.not-content`**：组件内部标题或列表项会继承 Starlight `margin-top: var(--sl-content-gap-y)`，导致按钮与标签错位（内置组件根节点均已内置该类，自行封装新容器时不要遗漏）。
- **缺少 `kit.css`**：组件样式按需或由主题自动注入；若消费方手动禁用并直接引用组件，卡片与手风琴会失去边框与圆角。
- **`AudioPlayer` 缺少音源或外部控制发错目标**：既无 `src` 又无 `tracks` 会在构建期直接抛错；外部 `folio:audio-select` / `folio:audio-seek` 若派发到 `window` 而非具体 `<figure data-folio-audio>` 元素上不会被接收。
- **跨域音频未开 CORS**：预缓存 `fetch` 失败时会回退流式播放，功能仍可用，但失去缓存进度条与秒开体验。
- **误用 `FuseButton` 原生提交**：`FuseButton` 在点击时调用 `preventDefault()`，即使 `type="submit"` 也不会直接提交表单，表单动作应监听 `folio:fuse-confirm` 事件执行。

## 验收

- 演示站 `/examples/components` 渲染主要交互组件，中英切换、四色主题切换与窄屏布局下无溢出或虚线下划线。
- 代码块复制按钮与 `CopyPrompt` 复制按钮原地切换对勾，按钮尺寸无跳动，无浮层文字。
- `FuseButton` 倒计时期间按钮宽高不变，`Escape` 或二次点击撤销后不派发 `folio:fuse-confirm`；`AudioPlayer` 在无歌词时不显示歌词按钮，关闭 CORS 的远程音频仍能流式播放。

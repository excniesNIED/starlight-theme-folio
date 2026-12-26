# 字体切换

> 状态：已定。实现落在 `lib/fonts.ts`、`lib/font-loader.ts`、`styles/fonts.css`、生成的 `virtual:starlight-theme-folio/fonts.css`、ReaderPrefs 的字体下拉，以及打印壳专用字体层。默认中文字体扩充至 12 档、西文字体扩充至 8 档，默认选择保持黑体 + 等宽不变。

[English](fonts.en.md) | 中文

## 职责

- 提供中文（CJK）与西文（Latin）两组独立选择，通过 `unicode-range` 码位隔离与 `--folio-font-latin` 在前的栈顺序组合成正文栈；控件位于阅读设置面板的字体分区（中文、西文各一个 `<SelectDropdown>`）。
- 支持三类资源：纯系统字体栈、CSS 中声明的 `.woff2` 字体文件（本地路径或远程 `.woff2` URL），以及按需切片 WebFont `stylesheet`（zeoseven FontsAPI 上的 `cn-font-split` `result.css`）。默认 `hei` 中文为纯系统栈，`mono` 西文为随包本地 Maple Mono WOFF2。
- 内置中文字体从早期 6 档扩充为 **12 档**（新增 `kai`、`fangsong` 两个纯系统中文栈，以及 `smiley`、`sarasa`、`siyuanhei`、`siyuansong` 四个 zeoseven 远程字体），西文从早期 3 档扩充为 **8 档**（新增 `inter`、`geist`、`jetbrains`、`firamono`、`sourceserif` 五个远程字体）。
- 所有新增远程字体只引用 zeoseven FontsAPI URL，**字体二进制不打包进 npm tarball**；只有读者实际选中对应字体时才产生对 zeoseven 的网络请求。打印壳与屏幕读取同一组偏好并派生 `--folio-print-font-{body,heading,ui,mono}` 四类角色。

## 选项与解析

- `fonts.default`：`{ cjk?, latin? }`，指定首访默认 id。解析结果默认回退到 `DEFAULT_FONT_CJK_ID = "hei"` 与 `DEFAULT_FONT_LATIN_ID = "mono"`；若配置数组中不存在指定默认 id，则回退到 `"hei"`/`"mono"`（若仍在数组中）或对应数组第一项。
- `fonts.cjk` / `fonts.latin`：`FontChoice[]` 数组。`FontChoice` 字段为：
  - 必填：`id`、`label`、`stack`（完整 CSS `font-family` 列表字符串，直接赋给 `--folio-font-cjk` 或 `--folio-font-latin`）。
  - 可选：`translations?: Record<string, string>`（本地化标签，如 `{ "zh-CN": "黑体" }`，由 `resolveFontLabel(entry, lang)` 解析）、`family?: string`（主 WebFont family 名，用于 `@font-face` 和 `document.fonts.load()` 校验）、`woff2?: string | string[]`（本地或远程 `.woff2` 路径/URL 列表）、`stylesheet?: string`（单条切片 WebFont CSS URL，如 `cn-font-split` 的 `result.css`）、`fallbackStack?: string`、`weight?: string`（自定义 `woff2` 的 `@font-face` `font-weight`，缺省为 `"400 700"`）、`unicodeRange?: string`。
- **整体替换而非合并**：`resolveFontsConfig` 对非空用户数组直接采用 `user.cjk`/`user.latin` 替换 `DEFAULT_CJK_FONTS`/`DEFAULT_LATIN_FONTS`；空数组或未传才使用完整默认表。因此站点若只写一两个自定义字体又想保留内置选项，必须把需要保留的内置项一并写进数组（默认字体也可通过 `fonts.default` 在自定义数组中选择已有 id）。
- **启动期资源校验**（`validateFontResourceIntegrity`）：
  - `woff2` 无论字符串还是数组元素，去掉 `?query` 和 `#hash` 后都必须以 `.woff2` 结尾，否则抛出错误（支持 `https://` 远程 `.woff2` URL，因为校验只看路径后缀）。
  - `stylesheet` 若提供，trim 后必须匹配 `http(s)://` 或以 `/` 开头的根相对路径，否则抛错。
  - 声明了 `family` 且该 `family` 不属于三个内置西文名（`Folio Latin Serif`、`Folio Latin Sans`、`Folio Maple Mono`）时，必须提供 `woff2` 或 `stylesheet` 至少其一，否则启动期立即报错；纯系统栈（如 `kai`/`fangsong`）省略 `family`、`woff2`、`stylesheet` 即可合法存在。
- `label` 通过 `translations` 或 `FontChoice.label` 提供，`ReaderPrefs` 按当前 locale 解析显示文案，不在组件内写死。

## 默认字体注册表

默认值常量保持 `DEFAULT_FONT_CJK_ID = "hei"`、`DEFAULT_FONT_LATIN_ID = "mono"`；对应 `localStorage` 键常量为 `FONT_CJK_KEY = "folio-font-cjk"` 与 `FONT_LATIN_KEY = "folio-font-latin"`。

### 12 档中文字体

`DEFAULT_CJK_FONTS` 的精确顺序如下（4 个系统栈在前，8 个远程切片 stylesheet 在后）：

| `id` | 英文 `label` | 中文 `zh-CN` 标签 | `family` | 资源 URL、字重与说明 |
| --- | --- | --- | --- | --- |
| `hei` | `Heiti (System)` | `黑体` | 省略 | 纯系统栈（`PingFang SC`、`Hiragino Sans GB`、`Microsoft YaHei`、`Noto Sans CJK SC`、`Source Han Sans SC`、`WenQuanYi Micro Hei`、`sans-serif`），零远程请求 |
| `song` | `Songti (System)` | `宋体` | 省略 | 纯系统宋体栈（`Songti SC`、`SimSun`、`STSong`、`Noto Serif CJK SC`、`Source Han Serif SC` 等） |
| `kai` | `Kaiti (System)` | `楷体` | **省略（无 `family`）** | **纯系统楷体栈**（`Kaiti SC`、`KaiTi`、`STKaiti`、`AR PL UKai CN`、`Noto Serif CJK SC` 等），无 `family`、无 `stylesheet`、无 `woff2`，不发起任何远程字体请求 |
| `fangsong` | `FangSong (System)` | `仿宋` | **省略（无 `family`）** | **纯系统仿宋栈**（`FangSong`、`STFangsong`、`FangSong_GB2312`、`Noto Serif CJK SC` 等），同样没有 `family` 和任何远程资源字段 |
| `smiley`（新增） | `Smiley Sans` | `得意黑` | `Smiley Sans Oblique` | `stylesheet: "https://fontsapi.zeoseven.com/92/main/result.css"`；`fallbackStack` 回退黑体系统栈 |
| `wen-kai` | `LXGW WenKai` | `霞鹜文楷` | `LXGW WenKai` | `stylesheet: "https://fontsapi.zeoseven.com/292/main/result.css"`；`fallbackStack` 回退楷体系统栈 |
| `sarasa`（新增） | `Sarasa Gothic SC` | `更纱黑体` | `Sarasa Gothic SC` | `stylesheet: "https://fontsapi.zeoseven.com/161/main/result.css"`；`fallbackStack` 回退黑体系统栈 |
| `siyuanhei`（新增） | `Noto Sans CJK` | `思源黑体` | `Noto Sans CJK` | `stylesheet: "https://fontsapi.zeoseven.com/69/main/result.css"`；配置 `weight: "250 900"`，`fallbackStack` 回退 Noto/思源黑体系统栈 |
| `siyuansong`（新增） | `Noto Serif CJK` | `思源宋体` | `Noto Serif CJK` | `stylesheet: "https://fontsapi.zeoseven.com/285/main/result.css"`；`fallbackStack` 回退思源宋体/宋体系统栈 |
| `zhi-song` | `LXGW Neo ZhiSong` | `霞鹜新致宋` | `LXGW Neo ZhiSong` | `stylesheet: "https://fontsapi.zeoseven.com/22/main/result.css"`；`fallbackStack` 回退宋体系统栈 |
| `xi-hei` | `LXGW Neo XiHei` | `霞鹜新晰黑` | `LXGW Neo XiHei` | `stylesheet: "https://fontsapi.zeoseven.com/19/main/result.css"`；`fallbackStack` 回退黑体系统栈 |
| `maple-cn` | `Maple CN` | `Maple CN` | `Maple Mono NF CN` | `stylesheet: "https://fontsapi.zeoseven.com/442/main/result.css"`；注意其 `family` 是 `"Maple Mono NF CN"`，而非本地西文的 `"Folio Maple Mono"` |

对于 `stylesheet` 型条目，`weight` 字段不会生成额外 `@font-face`（远程 `result.css` 自带 `@font-face` 规则，`siyuanhei` 的 `"250 900"` 记录其上游可变字重范围）；`buildFontsCss` 会为每个条目输出 `:root[data-folio-font-cjk="<id>"] { --folio-font-cjk: <stack> }` 选择器。

### 8 档西文字体

`DEFAULT_LATIN_FONTS` 的精确顺序与前 3 个内置本地/系统映射条目 + 5 个远程条目如下：

| `id` | 英文 `label` | 中文标签（`zh-CN`） | 加载资源（精确 URL） | `weight` 与回退栈 |
| --- | --- | --- | --- | --- |
| `mono`（默认） | `Monospace` | `等宽` | 内置 `family: "Folio Maple Mono"`；由 `styles/fonts.css` 提供本地随包 WOFF2（Regular `400` 与 Bold `700`） | `styles/fonts.css` 中 `400`/`700`；`unicodeRange` 为 `LATIN_UNICODE_RANGE` |
| `sans` | `Sans-serif` | `无衬线` | 内置 `family: "Folio Latin Sans"`；`styles/fonts.css` 用 `src: local("Inter"), local("Helvetica Neue"), ...` 映射本机字体，不下载文件 | `local()` 规则声明 `400` 与 `700`（含 italic）；默认 `LATIN_UNICODE_RANGE` |
| `serif` | `Serif` | `衬线` | 内置 `family: "Folio Latin Serif"`；`src: local("Georgia"), local("Times New Roman"), ...` 本机字体映射 | `local()` 规则声明 `400` 与 `700`（含 italic）；默认 `LATIN_UNICODE_RANGE` |
| `inter`（新增） | `Inter` | `Inter`（无 `translations`，两语言共用 `label`） | `stylesheet: "https://fontsapi.zeoseven.com/gh/main/result.css"` | `weight: "100 900"`，`fallbackStack: '"Folio Latin Sans"'` |
| `geist`（新增） | `Geist` | `Geist`（同上） | `woff2: "https://fontsapi.zeoseven.com/469/main.woff2"` | `weight: "100 900"`，`fallbackStack: '"Folio Latin Sans"'` |
| `jetbrains`（新增） | `JetBrains Mono` | `JetBrains Mono`（同上） | `woff2: "https://fontsapi.zeoseven.com/hk/main.woff2"` | `weight: "100 800"`，`fallbackStack: '"Folio Maple Mono"'` |
| `firamono`（新增） | `Fira Mono` | `Fira Mono`（同上） | `woff2: "https://fontsapi.zeoseven.com/2325/main.woff2"` | `weight: "400"` 静态单字重，`fallbackStack: '"Folio Maple Mono"'` |
| `sourceserif`（新增） | `Source Serif` | `Source Serif`（同上） | `woff2: "https://fontsapi.zeoseven.com/2421/main.woff2"` | `weight: "200 900"`，`fallbackStack: '"Folio Latin Serif"'` |

西文远程字体的精确资源契约：

- **Inter 只能用切片 `result.css`**：`inter` 必须保持 `https://fontsapi.zeoseven.com/gh/main/result.css`，**绝不能改成 `https://fontsapi.zeoseven.com/gh/main.woff2`**——后者在 zeoseven FontsAPI 上返回 404（该编号为 `cn-font-split` 字体包而非单文件 WOFF2 包）。其他四个新西文字体（`469`、`hk`、`2325`、`2421`）才是直接 `.woff2` 文件。
- `buildFontsCss` 对带 `woff2` 的西文条目生成 `@font-face`：`src: url("<url>") format("woff2")`、`font-display: swap`、`font-weight: <entry.weight>` 和 `unicode-range: <entry.unicodeRange ?? LATIN_UNICODE_RANGE>`。因此这 4 个远程 `.woff2` 的 URL 虽出现在生成的虚拟 CSS 文本中，但浏览器只在对应 `font-family` 被激活栈实际使用时才下载字体二进制。
- `firamono` 的 `weight` 故意固定为 `"400"` 而非范围：它指向的是静态 Fira Mono 字重文件，固定声明 `font-weight: 400` 后页面需要 `700` 粗体时由浏览器按静态字体常规合成粗体，不会把它误当成覆盖多字重的可变字体。
- 后 5 个西文远程条目都没有写 `unicodeRange` 字段，因此统一继承 `buildFontsCss` 默认的 `LATIN_UNICODE_RANGE`，不会抢占汉字码位；它们的 `fallbackStack` 分别回落到本地 `"Folio Latin Sans"`、`"Folio Maple Mono"` 或 `"Folio Latin Serif"`。

## 字体栈组合规则

- 正文 `--sl-font: var(--folio-font-latin), var(--folio-font-cjk), "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"`：西文字体栈排在中国字体栈**之前**，中文栈负责兜住未被西文 `unicode-range` 覆盖的汉字与中文标点。
- `LATIN_UNICODE_RANGE` 为 `U+0000-00FF, U+0100-024F, U+02B0-02FF, U+1E00-1EFF, U+20AC, U+2122, U+2190-21FF`，刻意排除通用标点区 `U+2000-206F`（因此中文弯引号等落在该区间的标点不会错误套用西文字体），同时保留欧元符号、商标符号与箭头区间。
- 三个内置西文 `family`（`Folio Maple Mono`、`Folio Latin Sans`、`Folio Latin Serif`）自身的 `stack` 不含通用关键字或中文回退（例如 `mono.stack` 就是 `"Folio Maple Mono"`），所以汉字能干净地穿透到 `--folio-font-cjk`。自定义西文字体（如 Inter）若把 `"Inter"` 单独作为 stack，未被其切片覆盖的汉字同样回落到第二个变量 `--folio-font-cjk`。
- **代码块字体策略保持不变**：`styles/fonts.css` 中 `--folio-font-mono` 固定为以 `"Folio Maple Mono"` 为首的等宽栈（后跟 `ui-monospace`、Menlo、Consolas 与中文无衬线回退），`--sl-font-mono: var(--folio-font-mono)`，并对 `code, pre, kbd, samp` 直接设置 `font-family: var(--folio-font-mono)`。切换西文阅读字体（例如 Inter 或 Source Serif）**不会改变代码块与 kbd 字体**。打印壳 `--folio-print-font-mono` 也定义为 `var(--folio-font-mono, "Folio Maple Mono", ...)` 并赋给 `--sl-font-mono`、`--folio-print-font-mono` 与 Expressive Code 变量，打印代码字体同样锁定 Maple Mono。
- 打印角色：`--folio-print-font-body` 由 `--folio-font-latin` + `--folio-font-cjk` 组成，`--folio-print-font-heading` 等于 body，`--folio-print-font-ui` 以 `"Folio Latin Sans"` + `--folio-font-cjk` 组合保证设置面板等界面文字清晰。

## 状态

- `html[data-folio-font-cjk]` 与 `html[data-folio-font-latin]` 记录当前生效的字体 id；`html[data-folio-default-cjk]`、`[data-folio-default-latin]`、`[data-folio-valid-cjk]`、`[data-folio-valid-latin]` 由预绘制脚本写入供运行时校验。
- `localStorage` 键为 `"folio-font-cjk"` 与 `"folio-font-latin"`；刷新、跨页导航和打印壳都读取这两个键。非法 id 通过 `sanitizeFontId` 回落到清单中的默认 id，不抛异常并把根属性改回合法默认 id。
- 默认首访不会提前把默认字体写入本地存储：`applyAll` 只在 `<html>` 上设置属性，只有用户在 ReaderPrefs 中主动切换才由 `setPref` 写入 `localStorage`。

## 按需加载与失败回退

默认（`hei` + `mono`）首访对 `fontsapi.zeoseven.com` 的请求数为 **0**（浏览器只从本站同源拉取 preload 的本地 Maple Mono Regular WOFF2）。远程字体的加载链路如下：

1. **CSS 选择器先行**：`virtual:starlight-theme-folio/fonts.css` 由 `buildFontsCss` 生成，只包含各字体的 `@font-face`（若有 `woff2`）和按 `data-folio-font-*` 属性切换 `--folio-font-*` 的 `:root` 规则。`stylesheet` 型远程字体不在这里内联 `@font-face`，也不写入 HTML 静态 `<head>` 全量预载。
2. **预绘制脚本提前挂已保存的选择**：`Head.astro` 的 `bootstrapScript` 为所有配置了 `stylesheet` 的条目建立 `fontCssMap`，首屏若 `localStorage` 中已保存远程字体 id（或默认配置本身是远程字体），立即 `injectFontCss` 创建 `<link rel="stylesheet" crossorigin="anonymous" media="print" data-folio-font-css="<id>">`，待 `onload` 后切为 `media="all"` 并标记 `data-folio-font-loaded="1"`——既不阻塞首屏渲染，又让刷新后已选字体尽早开始加载。只写入了 `woff2` 而没有 `stylesheet` 的西文远程字体不在 `fontCssMap` 中，靠 CSS `@font-face` 在属性命中后按需拉取。
3. **`font-loader.ts` 运行时补齐与验证**：`lib/font-loader.ts` 的 `ensureActiveFontsLoaded(manifest)` 同时检查当前 `data-folio-font-cjk` 与 `data-folio-font-latin`：
   - 纯系统条目（无 `stylesheet` 且无 `woff2`，如 `hei`、`kai`、`fangsong`；内置本地 `mono` 在清单中也因无 `woff2`/`stylesheet` 字段走此分支）立即返回 `true` 并清除失败属性，不请求网络、不触发 `document.fonts.load()`。
   - 带 `stylesheet` 的条目通过 `injectNonBlockingStylesheet` 注入同样的非阻塞 `<link media="print">`（`crossOrigin = "anonymous"`）：若 `document.head` 已有预绘制脚本创建的相同 `data-folio-font-css` 链接则复用并监听其 load/error，按 `href` 在模块级 `loadedStylesheets` Map 中去重 Promise，避免重复插入。加载超时为 `LOAD_TIMEOUT_MS = 8000` ms，成功后把 `media` 提升为 `all`。
   - 若条目有 `family`，紧接着用 `document.fonts.load('400 16px "<family>"', sample)` 验证字形确实加载完成（CJK 样例为 `永和九年中文排版测试`，西文样例为 `AaBbCc123`），同样带 8 秒超时竞态保护；对于只有远程 `woff2` 的西文条目，这一步会触发浏览器按需下载该 WOFF2。
   - **触发时机**：`Header.astro` 在初始执行和 `astro:page-load` 时调用 `syncActiveFonts()`，并在 `PREFS_EVENT` 的 `kind` 为 `fontCjk`、`fontLatin`、`reset` 或 detail 为空时同步；另外监听 `window` 的 `storage` 事件（跨标签页修改字体键或清空存储时同步）。`lib/print-shell.ts` 在打印壳初始化时同样调用 `ensureActiveFontsLoaded(manifest)`，确保独立 `/print/...` 页面上的选中远程字体也会加载并验证。
4. **显式失败回退**：任一步失败时给 `<html>` 设置 `data-folio-font-failed-cjk="<id>"` 或 `data-folio-font-failed-latin="<id>"` 并输出一条包含字体 id、`family` 与 `stylesheet` URL 的 `console.warn` 诊断。`buildFontsCss` 已为提供 `fallbackStack` 的条目生成组合属性选择器（例如 `:root[data-folio-font-cjk="smiley"][data-folio-font-failed-cjk="smiley"]`），在失败期间自动把栈切换为 `fallbackStack`；后续重新加载成功会移除失败属性恢复主字体。失败结果在 `loadedStylesheets` Promise 缓存与 `data-folio-font-loaded="0"` 中标记，不会在同一页面会话里无限重试刷屏。

**无提前请求承诺**：只要读者没有选中任何 zeoseven 远程字体（例如默认 `hei` + `mono`，或仅切到 `kai`/`fangsong` 系统中文），页面不会对 `fontsapi.zeoseven.com` 发出任何字体或 CSS 请求。只有激活 `data-folio-font-*` 指向带远程资源的条目时，对应的 `result.css` 或其切片 WOFF2、远程 `.woff2` 才会被拉取；切片字体的实际分片请求量取决于页面出现的汉字码位。所有新远程字体及其 `LICENSE` 文本本身都不作为字体二进制打包进 npm 包。

## 许可

仓库根目录与 `packages/starlight-theme-folio/` 下的 `THIRD-PARTY-LICENSES.md` 均已登记字体的来源、许可证与分发义务：

- **随包字体**：Maple Mono NL（`Folio Maple Mono`）为 SIL OFL 1.1，随包分发 Regular 与 Bold WOFF2 及 `LICENSE.txt`（不得单独售卖字体文件，修改字形需改名）；西文 `sans`/`serif` 只引用用户本机 `local()` 字体，不分发第三方字体文件。
- **霞鹜系列**：霞鹜新致宋（`zhi-song`）与霞鹜新晰黑（`xi-hei`）为 **IPA Font License 1.0**（上游也走 zeoseven 远程切片或站点自建子集，不随 npm 打包字体二进制）；子集化视为修改，需附带完整 IPA 1.0 条款并说明是修改版本。霞鹜文楷（`wen-kai`）为 **SIL OFL 1.1**（含保留字体名 RFN 与 Web 子集附加许可；自行重托管子集须附 `OFL.txt`）。
- **Maple CN**（`maple-cn`，远程 `"Maple Mono NF CN"`）：SIL OFL 1.1（随包内置的 Maple Mono NL 许可证与远程 Maple CN 区分记录）。
- **新增 zeoseven 远程字体**（Smiley Sans、Sarasa Gothic SC、思源黑体 Noto Sans CJK、思源宋体 Noto Serif CJK、Inter、Geist、JetBrains Mono、Fira Mono、Source Serif）：全部登记为 **SIL OFL 1.1**，在许可清单中标注为仅通过外部 `stylesheet` 或远程 `.woff2` 按需加载、绝不随 npm tarball 打包字体二进制。站点若把字体或子集下载后自行重托管，需一并附带上游 `OFL.txt` 并遵守修改字体的保留字体名要求。

## 验收

- 默认配置首访 `<html>` 上为 `data-folio-font-cjk="hei"`、`data-folio-font-latin="mono"`，`localStorage` 中未提前写入字体键，Network 面板对 `fontsapi.zeoseven.com` 零请求，只有本站同源的 Maple Mono WOFF2。
- 12 个中文与 8 个西文候选逐个切换：`id` 和属性选择器匹配上表，选中 `kai`/`fangsong` 与四个系统栈时无任何远程请求；选中任意 zeoseven `stylesheet` 或远程 `.woff2` 条目后才开始拉取对应资源，切到其他字体不会卸载已加载 CSS 但会立即切换 CSS 变量栈。
- `inter` 网络请求地址为 `https://fontsapi.zeoseven.com/gh/main/result.css`（HTTP 200，绝不请求会 404 的 `/gh/main.woff2`）；`geist`、`jetbrains`、`sourceserif` 使用对应可变 WOFF2 且粗体区间正常，`firamono` 以 `font-weight: 400` 加载静态文件并在粗体文本上正常合成粗体。
- 切换任意西文或中文字体时，代码块 `<pre>`、行内 `<code>` 和 `<kbd>` 的计算 `font-family` 仍以 `"Folio Maple Mono"` 开头；中英文混排下汉字保持中文字体、CJK 弯引号不被西文字体抢占，切换无明显 CLS。
- 自定义配置传入非 `.woff2` 扩展名、非法 `stylesheet` 协议、或为非内置 `family` 缺少 `woff2`/`stylesheet` 时，启动期立即抛错；传入非空 `fonts.cjk`/`fonts.latin` 数组时确认其整体替换默认列表且 `fonts.default` 按数组存在性回退。
- 模拟拦截或断网阻断某个远程字体 URL 超过 8 秒或返回失败时，控制台出现明确 `[starlight-theme-folio]` `console.warn`，`<html>` 带对应 `data-folio-font-failed-*` 属性且正文回落到配置的 `fallbackStack`，恢复网络后重选可恢复主字体；打印壳 `/print/...` 中已选字体同样完成加载验证。

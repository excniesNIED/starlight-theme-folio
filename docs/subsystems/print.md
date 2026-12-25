# 打印导出

> 状态：已定。默认关闭（`print: false`）；开启后由插件通过 `injectRoute` 注入 `/print/[...slug]` 独立打印壳，并在 `@media print` 下与站点主样式协同保证表格、卡片与答案附录不丢块、不带阴影。

[English](print.en.md) | 中文

## 职责

- 为 front matter 声明 `printable: true`（且未设 `contentPassword`、非 `draft`）的文档生成独立 HTML 打印页 `/print/[...slug]`（含多语言路径映射由 `printSlugFromDocId` 处理）。
- 屏幕预览同步当前纸色方案与中/西文字体偏好，提供字号、段落间距、分栏（1/2/3 栏）、三档图片尺寸（紧凑 `compact` / 适中 `auto` / 原宽 `full`）、答案模式（展开、收起、文末汇总）与并排分表组数设置抽屉。
- 导出 PDF（`@media print`）时强制白底黑字（`--pp-paper`、`--pp-fg` 等纸面令牌重置为 `#ffffff`/`#000000`），进入打印页与点击打印前自动将 `loading="lazy"` 图片提升为 `loading="eager"` / `decoding="sync"` 并等待解码（`waitForPrintImages`，8s 超时保护与防重入按钮加载态），消除 PDF 空白图片；同时关闭 `content-visibility`（改为 `visible !important`）与 `contain`、单栏时使用 `column-count: auto`、表格全宽 `border-collapse: collapse`、标题与答案 summary 用 `break-after: avoid` 而长表格/答案块本体用 `break-inside: auto` 避免跨页大块空白，复用 `callout.css` 与按需数学样式（`mathml.css` 或 KaTeX CSS），隐藏 Mermaid 工具条并修正 Steps 双序号。
- 表格包装结构（`.folio-table-box`）在独立打印壳的全局断页规则、引导语识别和打印宽度规则中被一等支持；屏幕浏览器打印则由全局注入的 `styles/tables.css` 的 `@media print` 规则接管。
- 屏幕 `end` 答案汇总与打印壳共用 `lib/answers-appendix.ts`（共享纯解析器 `lib/kit/objective-answer.ts`）提取客观题答案键并分类排版，保证两种入口对同一份答案得到一致的客观题键、题型判断与判定题中英文映射。

## 对外契约

- **入口与路由**：`print: true` 时注入 `/print/[...slug]`，并在满足条件时于 `PageTitle` 显示打印入口；非打印页永不拦截浏览器默认 `Ctrl+P`。
- **路由冲突检测**：配置期扫描站点 `src/pages/print*`，若已存在同名路由直接抛错中止，不静默覆盖。
- **共享存储键**：打印壳独立于 Starlight 布局，但与主站读取同一组 `localStorage` 键：`folio-theme`、`folio-font-cjk`、`folio-font-latin`、`folio-reader-font`、`folio-reader-gap`、`folio-answers-default`、`folio-print-auto-mcq`、`folio-print-table-pairs`、`folio-print-img-size`（另支持 URL `?img=compact|auto|full` 覆盖图片尺寸档位）。代码高亮主题也跟随 `folio-code-theme`（或根属性）保持一致。
- **样式加载自给**：`routes/print.astro` 直接 import `./styles/fonts.css`（含本地 Maple Mono）、`virtual:starlight-theme-folio/fonts.css`、`code-themes.css` 与 `./styles/print.css`，并链接 `kit-base.css`；只有当正文命中 kit 特征正则时才链接 `kit.css`（`printNeedsKit`）。**独立 `/print/...` 路由本身并不全局加载 `styles/tables.css` 或 `styles/kit-enhance.css`**，所以打印壳对 `.folio-table-box` 与 `.folio-card-grid` 的规则分别写在 `print.css` 和 `print.astro` 内联 `<style is:global>` 中，自包含不依赖 `tables.css` 是否被加载。普通 Starlight 页面则由插件把 `tables.css`、`kit-enhance.css` 等放进全局 `customCss`。
- **双语支持**：独立路由不依赖 Starlight 页面 locals 完整上下文，依据文档路径前缀解析 locale 并加载对应 `en` / `zh-CN` 词条（经 SSR 数据属性下发给 `lib/print-shell.ts`）。
- **样式变量自给**：`./print.css` 定义中性纸面 `--sl-*` 调色、`--folio-print-font-*` 字体角色、`--pp-border` 边框色与卡片/引用块规则；屏幕预览的纸张 `.print-sheet` 也保持白纸深墨（主题四色只影响外壳面板），导出 PDF 时进一步强制纯白底黑字。

## 表格与 CardGrid 的打印排版

### `.folio-table-box` 容器、断页组与引导语

Folio 表格统一结构（Markdown 表格、`RichTable`、table 代码块解析结果等）为 `.folio-table-box > .folio-table-wrap | .folio-rich-table-wrap > table`。屏幕上外层 `.folio-table-box` 是 `container: folio-table / inline-size` 容器查询盒，用于窄档列宽与字号收缩计算；打印时必须解除这个容器上下文。

**1. 主站普通页面浏览器打印（`styles/tables.css` 的 `@media print`，随插件 `folioCss` 全局生效）**

- `html .folio-table-box`：`container-type: normal !important`（直接关闭 inline-size 容器查询上下文，使依赖 `@container` 的窄档列宽/字号规则不再命中）、`box-sizing: border-box !important`、`width: 100% !important`、`max-width: 100% !important`、`margin-inline: 0 !important`、`overflow: visible !important`、`box-shadow: none !important`。
- `html .folio-table-box > :is(.folio-table-wrap, .folio-rich-table-wrap)`：同样 `width: 100% !important`、`max-width: 100% !important`、`margin-block: 0.6em !important`、`margin-inline: 0 !important`、`overflow: visible !important`（去掉横向滚动框）和 `box-shadow: none !important`。
- `html .folio-table-box table`：强制 `width: 100% !important; min-width: 0 !important; max-width: 100% !important`，字号为纸面基准表达式 `font-size: max(11px, calc(var(--print-font-size, var(--folio-doc-font-size, 12pt)) - 2px)) !important`——它是与纸张字号挂钩的全宽基准，不是窄容器 `@container` 收缩规则，因此不会因容器查询档位触发二次缩小。
- 宽度与换行清理：`html .folio-table-box table[data-folio-t] > colgroup > col` 设为 `width: auto !important`（丢弃窄档求解器写死的 `<col>` 宽度覆盖），`:is(th, td)[data-folio-nowrap]` 以及含 `[style*="nowrap"]`、`[style*="white-space"]` 的单元格统一改回 `white-space: normal !important` 允许自然折行。
- 屏幕预览下若位于 `.print-doc-body` 中，`tables.css` 的预览补充规则把外层 `.folio-table-box` 设为 `width: auto; max-width: 100%; margin-block: 0`（不叠加第二重外边距或滚动框），内层 wrap 负责 `0.6em` 上下间距。

**2. 独立 `/print/...` 壳（`styles/print.css` + `routes/print.astro` 内联 `<style is:global>`）**

- 屏幕预览与基础表格样式来自 `print.css`：`.print-doc-body .folio-table-wrap` 为 `width: 100%`、`max-width: 100%`、`overflow-x: auto`（屏幕预览允许横向看超宽表，导出时会被覆盖）、圆角边框框；`.folio-table-wrap > table` 与未包裹兜底表（`table:not(.folio-table-wrap > table):not(.print-answers-table)`）默认字号为 `max(11px, calc(var(--print-font-size, 12pt) - 2px))`、`min-width: 0 !important`。
- 断页规则位于 `print.astro` 的全局样式块（对屏幕多栏预览和打印分页同时生效）：
  - 标题组 `.print-doc-body h1, h2, h3, h4` 与 `details[data-answer] > summary` 设置 `break-after: avoid` / `page-break-after: avoid`。
  - **允许跨页的组**：`.print-doc-body details[data-answer]`、`.print-doc-body .folio-table-box`、`.print-doc-body .folio-table-wrap` 与 `.print-doc-body table` 一起列入 `break-inside: auto; page-break-inside: auto` 分组——本轮把外层 `.folio-table-box` 显式加入该组，避免包装器上的 avoid 规则把整个长表推下一页造成大片空白。
  - 重复表头与行保护：`table thead { display: table-header-group; }` 让表头跨页重复；`table tr { break-inside: avoid; page-break-inside: avoid; }` 保证单行不拦腰截断；`pre`、`figure`、`img` 同样 `break-inside: avoid`。
- 导出 `@media print`（`print.astro` 内联样式 `@media print` 块）的表格全宽覆盖：
  - `.print-doc-body .folio-table-box` 强制 `box-sizing: border-box !important; container-type: normal !important; width: 100% !important; max-width: 100% !important; margin: 0 !important; box-shadow: none !important`，消除屏幕容器属性与阴影。
  - `.print-doc-body .folio-table-wrap` 强制 `width: 100% !important; max-width: 100% !important; overflow: visible !important; border: 0 !important; border-radius: 0 !important; background: transparent !important`（外框装饰在纸上剥离，由单元格边框接管）。
  - 所有打印表（`.print-doc-body .folio-table-wrap > table` 与 `table:not(.print-answers-table)`）统一 `box-sizing: border-box !important; width: 100% !important; min-width: 0 !important; max-width: 100% !important; border-collapse: collapse !important; border-spacing: 0 !important`，`th`/`td` 边框统一为 `1px solid var(--pp-border, #999999) !important`（避免分离边框在右缘被裁掉）。
  - 不折行覆盖扩展到包装器：`[style*="nowrap"]`、`.folio-table-box table :is(th, td)[data-folio-nowrap]`、`.folio-table-box table [style*="nowrap"]`、`.folio-table-box table [style*="white-space"]` 全部 `white-space: normal !important`。

**3. 引导语（lead-in）与图片块 `closest`/`matches` 选择器（`lib/print-shell.ts`）**

`refreshPrintLayoutHints()` 在图片分类后更新引导语标记，避免「如下表：」孤零零留在上一页底部：

- **图片分类与块标记中的 `closest` 规则**：`classifyPrintImage(img)` 先用 `img.closest(".folio-bili-card-cover, .folio-github-card, .not-content, td, th")` 排除封面图、卡片、非正文组件与表格单元格内的图片；再用 `img.closest("p, li, blockquote, dd")` 找外层文本容器——容器内非空白文字长度大于 0 或含多张图时标记图片为 `data-print-img-kind="inline"`；若容器是纯图 `<p>` 则给该 `<p>` 设置 `data-print-img-block="1"`，再按原图宽高与宽高比分类为 `small`/`wide`/`square`/`portrait`/`tall`。
- **引导语相邻匹配规则**：遍历 `p:not([data-print-img-block])`，仅当紧邻的 `p.nextElementSibling` 满足 `next.matches('[data-print-img-block="1"], figure, .folio-figure, .folio-mermaid, .folio-table-box, .folio-table-wrap, table')` 时检查文本（本轮选择器新增 `.folio-table-box`，同时保留 `.folio-table-wrap` 与裸 `table` 兼容旧结构）。段落压缩空白后的字符数必须在 `1–85` 之间且以半角 `:` 或全角 `：` 结尾，才设置 `data-print-leadin="1"`。
- `styles/print.css` 对 `.print-doc-body [data-print-leadin="1"]` 应用 `break-after: avoid; page-break-after: avoid;`，让这段短引导语与紧随的表格盒/图片块保持在同一页（栏）内。

### CardGrid 的行流/列流打印回退

打印环境中 **不是** 所有 CardGrid 都简单退化为单列；实际行为是「关闭 JS 行优先重排 + 改回 CSS 多栏列流 + 外层多栏时降为 1 列避免嵌套分栏」，具体由三处代码共同决定：

- **`lib/kit/card-grid.ts` 跳过打印**：`isPrintContext(grid)` 在 `grid.closest("#print-root, .print-doc-body")` 命中或 `matchMedia("print").matches` 为真时返回真；`layoutCardGrid` 对 `--flow-column`、打印上下文或零宽元素直接清除子元素内联 `margin-top` 后返回，不写入行优先负边距。`beforeprint` 事件遍历所有行流 `.folio-card-grid:not(.folio-card-grid--flow-column)` 移除子元素内联 `margin-top`，`afterprint` 再恢复屏幕布局。因此行优先（DOM 顺序先行后列、JS 负 margin 拉齐）在打印预览前已经清干净，不会把卡片拉乱进错误的打印列。
- **主站屏幕页面浏览器打印（`styles/kit-enhance.css` 的 `@media print`）**：`.folio-card-grid` 从 CSS grid 回退为 `display: block` 加 **`column-count: 2`**（`.folio-card-grid--cols-3` 为 `column-count: 3`）的列流布局，子项 `margin: 0 0 0.75rem !important; break-inside: avoid;`。`--flow-column` 类本身在屏幕上就是 `column-count` 多栏流，打印时也按多栏流动。
- **独立打印壳（`styles/print.css`）**：`.print-doc-body .folio-card-grid` 固定为 `display: block; column-count: 2; column-gap: 0.75rem`（`--cols-3` 为 `column-count: 3`），子项 `margin: 0 0 0.75rem; inline-size: 100%; max-width: 100%; break-inside: avoid; page-break-inside: avoid`。为避免「外层 2/3 栏纸面里再套 2/3 栏卡片」产生过窄碎块，规则 `#print-root[data-print-columns="2"] .print-doc-body .folio-card-grid` 与 `#print-root[data-print-columns="3"] .print-doc-body .folio-card-grid` 把卡片网格的 `column-count` 降为 **`1`**。也就是说，只有外层打印纸设置为 2 栏或 3 栏分栏时，CardGrid 才回退到单列卡片流；外层为 1 栏时保持 2（或 3）列卡片列流。

## 打印去阴影与引用块样式

屏幕卡片微阴影由 `--folio-card-shadow` 提供（见 [Chrome 视觉统一](chrome.md)），打印时多处样式表分别清理各自管辖的选择器，保证白纸输出干净：

- **独立打印壳 `styles/print.css` 的 `@media print`**：
  - `.print-doc-body :is(blockquote, .folio-card, .folio-callout, .kit-accordion-item, .sl-link-card, .folio-github-card, .folio-bili-card, details[data-answer], aside.starlight-aside)` 统一 `box-shadow: none !important`，覆盖引用块、普通 Card、Callout 容器、折叠手风琴、三类链接卡片、答案折叠块与 callout `aside`。同时 `input[type="checkbox"]` 与 `input[type="radio"]` 保留 `print-color-adjust: exact` 使勾选状态在 PDF 中可辨。
  - `print.astro` 内联 `@media print` 再对 `.print-doc-body .folio-table-box` 设置 `box-shadow: none !important`（`.folio-table-wrap` 在打印态本身无边框无背景）。
- **普通页面样式表的打印去阴影**（供非 `/print/` 路由直接浏览器打印，以及组件自身防御）：`styles/kit.css` 的 `@media print` 对 `.folio-card`、`.folio-callout`、`.kit-accordion-item`、`a.folio-github-card`、`a.folio-bili-card`、`.sl-link-card` 设置 `box-shadow: none !important`；`styles/answers.css` 对 `details[data-answer]` 去掉阴影；`styles/tables.css` 去掉 `.folio-table-box` 和内外 wrap 的阴影；`CategoryCard`、`CategorySubTree`（L2 summary、重定向行、文章格）、`PostRows`、`Pagination`、RelatedPosts 和 404 分类卡也都在各自组件样式里清掉打印阴影（后四者见 [多级分类](categories.md) 与 [Chrome](chrome.md)）。
- **打印壳引用块 callout 盒（`styles/print.css`）**：本轮 `.print-doc-body blockquote` 从旧的「3px 左侧粗竖线 + 无背景盒」升级为纸面友好的圆角引用卡：
  - 屏幕预览与普通全局态：`position: relative; margin-inline: 0; margin-block: calc(var(--print-block-gap, 1.3em) * 0.85)`，内边距 `0.65em 0.95em 0.65em 1.15em`（逻辑属性保持四边均匀 1px 边框 `border: 1px solid var(--border)`，`border-inline-start-width: 1px`），圆角 `8px`，浅中性灰蓝底 `rgba(15, 23, 42, 0.03)`，文字色 `var(--muted-foreground)`，`box-shadow: none`，`box-sizing: border-box`，以及 `break-inside: avoid` / `page-break-inside: avoid`（短引用块整体不跨页撕裂）。
  - 左侧装饰条改为伪元素 `.print-doc-body blockquote::before`：绝对定位在 `inset-inline-start: 0.34rem`、`inset-block: 0.65em`，宽 `2px`、圆角 `2px`、背景 `rgba(100, 116, 139, 0.6)`，与 `callout.css` 的内嵌竖条风格一致而不撑破外边框。首末子元素上下 margin 清零，避免盒内多余空边。普通段落的 `orphans: 3; widows: 3` 同样作用于 `p, li, blockquote`。
  - 导出 `@media print` 下：`.print-doc-body blockquote` 强制中性白纸安全色 `background: #ffffff !important; border-color: #b8b8b8 !important` 并去掉阴影（包含在上面 `box-shadow: none !important` 列表中），使屏幕预览的极淡底色不会变成 PDF 灰底；`.print-doc-body blockquote::before` 竖条仍提供视觉层次。

## 共享客观题答案键提取

纯解析器位于 `lib/kit/objective-answer.ts`（无站点导入、无全局 DOM 访问，不依赖 `window`），从 DOM `<details>` 或原始字符串两个入口提取客观题键：

- `extractObjectiveKeyFromDetails(details: HTMLElement): ObjectiveKeyResult`：直接读取 `<details data-answer>` 节点结构；`extractTextWithBreaks` 跳过 `<summary>`，把 `<br>` 转为换行、块级标签（`P`/`DIV`/`LI`/`TR`/标题/`BLOCKQUOTE` 等）追加换行，并清理空白与 Markdown 强调标记（星号、下划线、波浪线和反引号）。
- `normalizeObjectiveKey(raw: string): ObjectiveKeyResult`：接收纯文本块（支持一行或先写 `答案：`/`参考答案：` 再换行的格式）返回统一结构 `{ key: string, kind: "judge" | "single" | "multi" | null }`。这两个符号从包根入口 `index.ts` 导出；`starlight-theme-folio/answers` 子路径则从 `lib/answers-appendix.ts` 导出封装后的 `normalizeObjectiveKey(raw, isZh)`（带 `isZh` 第二参数和本地化判定值）与 `collectAnswerItems`、`renderAppendixHtml` 等（见 `lib/answers.ts`）。注意两个同名 `normalizeObjectiveKey` 的签名不同：纯核心版在 `lib/kit/objective-answer.ts`（根入口导出的也是它），`answers-appendix.ts` 版额外接受 `isZh` 并在核心解析失败时回退解析英文 `Answer:` 标签与兼容宽松分隔符。

**本轮客观题键解析的三项关键修复与规则**（都在 `lib/kit/objective-answer.ts`）：

1. **`multiSep` 前缀切片，不吞后文英文**：带分隔符多选的 `multiSep` 只匹配开头的「字母 + 分隔符」片段：
   - 分隔符分支匹配 `^([A-Ga-g])(?:\s*[,，、/|]\s*([A-Ga-g])){1,7}(?![A-Za-z0-9])`（分隔符为逗号、中文逗号、顿号、斜杠或竖线，不再把任意 `\s` 混进标点分支的贪婪字符类）。
   - 纯空格分隔分支单独匹配 `^([A-G])(?:\s+([A-G])){1,7}(?=$|[\s,，、。．.!！;；)）(（【\[:：])`，要求后续边界为空白或明确标点，避免普通英文句子的连续大写首字母被误判为选项序列。
   - 提取字母时只对正则匹配到的**前缀片段 `multiSep[0]`** 执行 `.match(/[A-Ga-g]/g)`（上限 8 个，转大写、去重保持首次出现顺序后用 `""` 连接），**绝不**对整行字符串提取所有 `A–G` 字母。因此像 `A、C 后接一段英文解析……` 或 `A, C. Because ...` 这类以分隔符连接的多选答案，后面解析文字里出现的任何 `A`、`B`、`C`–`G` 单词首字母都不会被吞进答案键，只会得到 `AC`、`multi`。
2. **判断题符号 `√`/`×` 的边界守卫**：判断题正则分为三支——中文判断词 `^(正确|错误|对|错|是|否)(?=$|[。．.!！,，;；\s])`；符号 `^([√×✔✘])(?=$|[\s。．.!！,，;；])`；英文 `^(T|F|True|False)\b`（忽略大小写）。`√`、`×`（以及 `✔`、`✘`）后面必须是行尾、空白或明确句读标点，不能紧贴后续英文字母，避免公式或英文词中误命中；符号值统一映射（`√`/`✔` 与 `对`/`是` → `正确`，`×`/`✘` 与 `错`/`否` → `错误`）。随后 `answers-appendix.ts` 的 `localizeJudgeKey` 按 `isZh` 把核心键本地化为中文「正确/错误」或英文 `True`/`False`。
3. **首块与列表选项提取**：`extractFirstBlock` 跳过空注释节点、`<summary>` 和前置 `<br>`，支持「独立一段 `答案：`，下一行/下一段才写键值」的布局（`sawBlankPrefix` 状态）以及行内未包块标签的前缀文本；当首块为 `<ul>`/`<ol>` 且至少有 2 个严格递增的选项字母行（`A.`、`B、` 等，按 `OPTION_PREFIX_RE` 且字母必须严格大于前一项）时，合并这些首字母为多选键，并继续向后查看相邻 `<p>` 行补入递增后续选项（遇到新的 `A、C` 式分隔键或不再递增时停止），不混入解析正文。其他紧凑多选（如 `AC`）、单选（`A.`/`A、`/`A：`/`A `）和唯一字母也按明确边界规则识别。

**同一模块在两个入口复用，不维护两份答案表**：

- `lib/answers-appendix.ts` 的 `collectAnswerItems(container, isZh)` 是共同收集入口：遍历 `ANSWER_BLOCK_SELECTOR`（`details[data-answer]`），生成题号 `num`、题目标签 `label`（查找前置题目标题等）、完整答案文本 `answer`，然后调用 `extractObjectiveKeyFromDetails(details)`；若核心提取出判定键则先用 `localizeJudgeKey` 本地化，有字母键则直接采用，只有为空时才回退到本文件的宽松 `normalizeObjectiveKey(answer, isZh)`。`classifyItem` 再结合题目 label 关键词（判断、多选/多项、单选或英文标签）与解析出的 `kind`/键长度把题目归入 `single | multi | judge | essay`。
- **屏幕 `end` 文末汇总**：`lib/answers-appendix.ts` 的 `syncAnswersAppendix()`（由 Header 动态 import 初始化与 `folio:prefs-changed`/`answers` 偏好变更联动）在 `readAnswers() === "end"` 且根带 `answers-hidden` 时，对正文容器调用 `collectAnswerItems(content, isZh)`，并用 `renderAppendixHtml` 以 `classPrefix: "folio"` 渲染到 `#folio-answers-appendix`（非文末模式或无答案块时移除该节点）。
- **打印壳汇总**：`lib/print-shell.ts` 直接 import 同一个 `collectAnswerItems` 和 `renderAppendixHtml`。`showAppendix()` 缓存并复用同一批 `collectAnswerItems(article, isZh)` 结果，按当前字号计算 `maxTablePairsForFontPt(currentFontPt)` 对并排组数封顶，调用 `renderAppendixHtml` 时传 `classPrefix: "print"`，并设置 `data-format="table"`（开启客观题自动分表且存在非论述题时）或 `"list"`。无答案块时隐藏附录且绝不输出空白的「参考答案」尾页。因此同一道题在网页文末表格和 PDF 答案页中得到的答案字母序列与客观题类型完全一致。

## 依赖

- `styles/print.css`（import `./callout.css` 与 `./scrollbar.css`）、`styles/fonts.css`、`virtual:starlight-theme-folio/fonts.css`、`styles/code-themes.css`、按需链接的 `styles/kit.css`（`kitCssUrl`）、`styles/mathml.css` 或 KaTeX CSS、`styles/mindmap.css`。
- `routes/print.astro`、`print/index.ts`（`isPrintableEntry`、`printSlugFromDocId`）、`lib/print-shell.ts`、`lib/answers-appendix.ts`、`lib/kit/objective-answer.ts`、`lib/answers-detect.ts`、`lib/fonts.ts`、`lib/reader-prefs.ts`、`lib/font-loader.ts`、`i18n/index.ts`。
- 主站直接浏览器打印另依赖全局注入的 `styles/tables.css`、`styles/kit-enhance.css`、`styles/answers.css` 与 `styles/callout.css`。
- 站点需在 `src/content.config.ts` 接入 `folioSchema`（`docsSchema({ extend: folioSchema })` 等）以保留 `printable` 字段。

## 失败模式

- **漏接 `folioSchema`**：`printable: true` 被剥离，导致 `/print/...` 零路由生成。
- **屏外内容缺漏**：若在 `@media print` 未重置 `content-visibility: visible`，长文后半段会在 PDF 中丢失；主题已在 `print.astro` 和 `print.css` 中强制重置，自定义全局样式不应覆盖回 `auto`。
- **加密页误暴露**：`getStaticPaths` 必须始终排除声明了 `contentPassword` 或 `draft: true` 的页面。
- **把 `.folio-table-box` 留在 `container-type: inline-size`**：会让窄档 `@container` 字号与列宽规则继续作用于纸面；独立打印壳与 `tables.css` 已用 `container-type: normal !important` 覆盖，自定义打印 CSS 不要提高其特异性盖回容器模式。
- **CardGrid 残留 JS 负 margin**：在 `beforeprint` 前移除 `card-grid.ts` 或在打印中强行改回 `display: grid` 会混入行优先内联 margin；打印态保持 `display: block` 多栏规则并遵循 `beforeprint` 清理。
- **混淆两个 `normalizeObjectiveKey` 签名**：`lib/kit/objective-answer.ts`（根入口导出）只接收 `raw` 字符串且不直接做中文 `True/False` 本地化；要拿本地化判定键应传 `isZh` 调 `answers-appendix` 版，或直接对 DOM 使用 `extractObjectiveKeyFromDetails`。
- **用整行正则匹配多选字母**：若自定义样式或站点脚本改写答案键提取逻辑，用整行扫描 `A`–`G` 会把英文解析首字母混进答案；必须像 `multiSep[0]` 一样只截取匹配前缀。

## 验收

- 开启 `print: true` 后，标记 `printable: true` 的普通文档可打开 `/print/...`，屏幕预览与主站选中字体、纸色一致；手建同名 `src/pages/print` 路由会在配置阶段明确报错。
- 对含窄屏 `data-folio-table` 列宽和 `[data-folio-nowrap]` 单元格的长 Markdown 表格、以及 RichTable 外层 `.folio-table-box`：在 PDF 预览下外层盒和 wrap 均为 `container-type: normal`、宽度 100%、无阴影，`th`/`td` 可自然换行，`thead` 跨页重复且单行不被拦腰断开；正文「如下表：」引导语后紧跟表格时不与表格分离到两页。
- CardGrid 在打印预览中无残留负 `margin-top`：单栏打印纸下 2 列（或 3 列修饰）以 CSS 列流排布；外层打印纸设为 2 栏或 3 栏时卡片回退为单卡片列流且不出现卡片内部被截断。
- 打印 PDF 中引用块为白底浅灰边框圆角盒（无屏幕浅底色块阴影），普通 Card、Callout、链接卡、手风琴、答案块、分类卡片、分页与推荐卡片均无阴影；Toast 与 Mermaid 工具栏不进入 PDF。
- 对答案文本为 `答案：A、C`（或 `A, C`）紧跟一段含多个英文大写首字母解析段落的 `<details data-answer>`，网页 `end` 附录和 `/print/...` 的答案汇总都给出键 `AC`（不吞解析中的 B、D 等字母），分类为 `multi` 并可正常分表；对 `√ 因为……` 与 `× 错误原因……`（符号后带空格/标点）正确识别为判断题并按语言显示「正确/错误」或 `True/False`，而 `√` 后紧连非边界字符时不误判。

# 折叠答案

> 状态：已定。按需启用（`answers: true`），依赖正文使用 `<details data-answer>` 契约。

[English](answers.en.md) | 中文

## 职责

- 为 `<details data-answer>` 提供统一描边、圆角、折叠箭头与隐藏态样式（`./answers.css`）。
- 在含答案页的顶栏提供三态快捷控制（收起 / 展开 / 隐藏），并在阅读设置面板提供四态全局默认（`expanded | collapsed | end | hidden`）。
- 在 `end`（文末汇总）模式下动态生成 `#folio-answers-appendix` 附录，支持客观题自动识别与多列并排分表。
- 可选为声明 `foldQuestionHeadings: true` 的页面折叠题目标题下的题干区域（`hidden="until-found"`）。

## 对外契约

### 内容契约

```html
<details data-answer>
  <summary>查看解析</summary>

  答案正文与推导过程。
</details>
```

- 正文折叠答案必须带 `data-answer` 属性，禁止裸 `<details>`。
- 正文禁止手写折叠控件块，统一由顶栏按钮接管；题面可见处不得出现答案痕。

### 四态全局默认与三态顶栏按钮

| 模式 | 存储值 | 行为 |
| --- | --- | --- |
| 展开 | `expanded` | 页面加载时全部 `<details data-answer>` 展开 |
| 收起 | `collapsed` | 默认；全部答案块收起 |
| 汇总 | `end` | 隐藏行内答案块（`html.answers-hidden`），文末动态渲染参考答案附录 |
| 隐藏 | `hidden` | 隐藏全部答案块，不生成附录 |

- 顶栏按钮只影响当前页，不改写 `localStorage["folio-answers-default"]`。
- 批量展开或收起通过 `isBulkToggling` 与 `requestAnimationFrame` 合批更新计数，避免在万级节点页面触发逐块重排。

## 依赖

- `styles/answers.css`、`lib/reader-prefs.ts`、`lib/answers-appendix.ts`、`lib/question-fold.ts`。
- 内容门禁脚本 `scripts/check-answers.mjs`。

## 失败模式

- **正文漏写 `data-answer`**：答案块无法被顶栏按钮控制，且会被 `check-answers.mjs` 拦下。
- **未关 `content-visibility` 打印**：屏外答案在打印导出时会被裁掉；`answers.css` 仅在 `@media screen` 启用 `content-visibility: auto`。

## 验收

- 含 `<details data-answer>` 的页面顶栏出现三态按钮，不含答案的页面不显示。
- 切换 `end` 时正文答案隐藏且文末生成附录；在顶栏临时切回 `expanded` 时附录自动移除。
- `bun run check:answers` 对文档与示例页零报错。

# 搜索

> 状态：已定。`search: 'page'` 时注入独立搜索页；`native` 回退 Starlight 内置搜索。

[English](search.en.md) | 中文

## 页面

- 独立路由 `/search`，Pagefind 1.6 直连索引，不引入默认 UI 包。
- 顶栏入口与页面必须同批发布；只搬按钮会得到 404。
- 页面本体 `pagefind: false`，不进自己的索引。

## DOM 契约

```text
#folio-search-root
├── form.folio-search-form
│   ├── input.folio-search-input
│   └── button.folio-search-clear
└── .folio-search-layout
    ├── #folio-search-filters
    └── .folio-search-main
        ├── #folio-search-status[aria-live="polite"]
        ├── ol#folio-search-results
        ├── #folio-search-empty
        └── button#folio-search-more
```

结果项：`li.folio-search-result` 内含标题链接与摘要；摘要高亮用 Pagefind 返回的 `<mark>`，已转义，直接插入。

## 查询与状态

- 输入防抖 220ms；提交立即搜索；`Esc` 清空并重搜；清除按钮同一路径。
- 每次搜索递增 token，异步结果返回时 token 不一致就丢弃，避免快速输入被旧结果覆盖。
- 分页每页 10 条，「加载更多」追加当前切片，全部展示后隐藏。
- 非空查询写入 `?q=`；同时把当前位置写入 `sessionStorage['folio-search-back']`，顶栏入口优先回到该结果。
- 零结果显示空状态；索引失败显示「搜索暂时不可用」。

## 分类筛选

- 初始化读一次 `filters()`，得到分组与计数；无结果时隐藏整个筛选面板。
- chip 多选，`aria-pressed` 同步；搜索时把选中值按分组传入。
- 窄屏把筛选放进 `<details>` 折叠；宽屏左侧栏 sticky。
- 折叠态必须显式隐藏筛选容器，避免组件样式压过原生 `details`。

## 样式

- 动态生成的节点没有 scoped 属性，样式必须 `is:global`，类名全部 `folio-search-*`。
- 入口按钮沿用顶栏控件高度变量；结果卡片圆角与描边走设计令牌。

## 验收

- 连续快速输入 10 次，最终结果与最后一次输入一致。
- `?q=` 预填、`Esc` 清空、顶栏入口回到上次结果三条路径都可用。
- 窄屏筛选折叠、宽屏 sticky 正常；键盘可完成筛选与翻页。

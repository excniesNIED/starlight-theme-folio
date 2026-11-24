# 多级分类

> 状态：已定。主题提供分类页与 sidebar 分组能力，分类数据本身属于站点。

[English](categories.en.md) | 中文

## 数据形状

站点维护一份树，最多三级；`path` 与内容目录同名：

```ts
export type CategoryNode = {
  name?: string;
  path: string;
  children?: CategoryNode[];
};
```

## 路由

| URL | 内容 |
| --- | --- |
| `/categories` | 一级分类卡片总览 |
| `/categories/{l1}` | 该分类的子分类折叠区块 + 直属文章 |
| `/categories/{l1}/{l2}` | 同上，逐级下钻 |
| `/categories/{l1}/{l2}/{l3}` | 叶子分类文章列表 |

## 生成规则

- 文章归属由文档 id 的目录段做**最长前缀匹配**得到，与 front matter 无关。
- 每个分类页按子分类优先渲染，直属文章放「其他文章」区。
- 叶子分类直接展示文章列表：时间 + 标题。
- 分类页不进搜索索引（`pagefind: false`），也不进 sitemap 之外的重复入口。

## Sidebar

- 分组由同一棵树生成，可折叠；条目排序按 `pubDatetime` 降序，缺失视作 0 排最后。
- 跳过 `_` 前缀、`draft: true`、空分类。
- 分组与条目文案走 `t()` 或站点的 `translations`，主题不写死中文。

## 约束

- 主题不内置任何具体分类名或站点路由；`categories` 选项接收站点导出的树。
- 分类页与 sidebar 必须用同一份树，禁止两处各写一份。
- 旧路径重定向由站点负责，主题不生成重定向表。

## 验收

- 三级分类各建一页，面包屑与高亮正确。
- 同篇文章只出现在一个分类下。
- 分类页 HTML 里无 `data-pagefind-body`。

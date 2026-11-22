# 配置

> 全部选项与默认值见 [`../reference/options.md`](../reference/options.md)。

[English](configuration.en.md) | 中文

## 最小配置

```ts
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  integrations: [
    starlight({
      title: "Docs",
      plugins: [folio({})],
    }),
  ],
});
```

## 选项分组

| 分组 | 关键项 | 作用 |
| --- | --- | --- |
| 外观 | `accents` | 四档配色：gray / green / cream / dark |
| 阅读设置 | `prefs` | 宽度、栏位、字号、段落间距 |
| 折叠答案 | `answers` | `data-answer` 样式与顶栏三态按钮 |
| 打印 | `print` | 注入 `/print/...` 路由 |
| 搜索 | `search` | `page`（默认）/ `modal` / `native` |
| 导航 | `nav` | 顶栏条目；缺省沿用 Starlight sidebar |
| 语言 | `langPref` | 仅按用户显式选择重定向 |
| Markdown | `markdown` | include / 高亮 / 缩写 / 图片放大 |
| 构建增强 | `build` | OG、正文 CSS 补丁、SVG 优化 |

## 多语言

```ts
starlight({
  defaultLocale: "root",
  locales: {
    root: { label: "English", lang: "en" },
    zh: { label: "简体中文", lang: "zh-CN" },
  },
  plugins: [folio({ langPref: true })],
});
```

主题自带 en / zh-CN 词条；内容镜像与 sidebar 的 `translations` 由站点负责。

## 字体

中文与西文分开选，入口在调色板面板的「字体」分组；默认 `{ cjk: 'song', latin: 'serif' }`。随包字体必须是 woff2：

```ts
folio({
  fonts: {
    default: { cjk: "song", latin: "serif" },
    cjk: [{ id: "zhi-song", label: "霞鹜新致宋", stack: "'Folio ZhiSong', 'Songti SC', serif", woff2: "assets/fonts/zhi-song.woff2" }],
    latin: [{ id: "mono", label: "等宽", stack: "'Folio Maple Mono', ui-monospace, monospace", woff2: "assets/fonts/maple-mono.woff2" }],
  },
});
```

- 不装随包字体时删掉 `woff2` 字段，只走系统栈，零额外字节。
- 代码块与 kbd 恒用等宽，不跟随西文选择。
- 每个 `woff2` 路径都必须以 `.woff2` 结尾，否则启动报错。

## 构建增强

三个开关默认关闭，按需开启：

```ts
folio({
  build: {
    og: { outDir: "dist/og", scale: 0.75, concurrency: 8 },
    prosePerfPatch: true,
    optimizeSvg: true,
  },
});
```

## 路由与冲突

`/search` 与 `/print/...` 由 `injectRoute` 注入。站点已有同名路由时构建会报错，不会静默覆盖；先改名或关掉对应开关。

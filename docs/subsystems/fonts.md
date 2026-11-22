# 字体切换

> 状态：计划。本文定契约；实现落在 `fonts.css`、`ThemeSelect` 旁的两组下拉，以及打印壳。

[English](fonts.en.md) | 中文

## 职责

- 提供中文与西文两组独立选择，组合成正文栈；控件在调色板面板的「字体」分组。
- 只接受 woff2；系统字体栈零字节，随包字体按需加载。
- 打印壳与屏幕使用同一组偏好。

## 选项

- `fonts.default`：`{ cjk, latin }`，决定首访。
- `fonts.cjk` / `fonts.latin`：`{ id, label, stack, woff2?, unicodeRange? }` 数组。
- `woff2` 必须以 `.woff2` 结尾，否则启动报错；省略表示只用系统栈。
- `label` 走 `t()` 或直接由配置提供，不写死在组件里。

## 组合规则

- `--sl-font: var(--folio-font-latin), var(--folio-font-cjk), 通用回退`。
- 代码块与 kbd 用 `--folio-font-mono`，不跟随西文选择。
- 中英混排：西文字形由西文栈命中，汉字回落到中文栈；标点跟随所在语言。

## 状态

- `html[data-folio-font-cjk]` / `[data-folio-font-latin]` 记录当前 id。
- 存储键 `folio-font-cjk` / `folio-font-latin`；换页与打印壳都读这两个键。
- 非法 id 回落到 `default`，不报错、不静默换字族。

## 加载

- `@font-face` 统一 `font-display: swap`；可选 `unicode-range` 切片。
- 系统栈不产生任何请求；随包字体只在被选中时由浏览器拉取。
- 只 preload 拉丁等宽一份；CJK 切片不 preload。
- 切片按 GB2312 + 常用标点排序，单族 4–6 MB 封顶。

## 许可

- 霞鹜新致宋：IPA Font License 1.0，子集化视为修改，需在 `THIRD-PARTY-LICENSES.md` 标注。
- 霞鹜文楷：SIL OFL 1.1，含保留字体名与 Web 子集附加许可。
- Maple Mono NL / CN：SIL OFL 1.1。

## 验收

- 五档中文、三档西文逐个切换，正文 / 标题 / 代码块 / 打印一致。
- 切换不产生可见 CLS；未加载到随包字体时控制台有明确报错。
- 关闭全部随包字体后，构建产物不含字体请求。

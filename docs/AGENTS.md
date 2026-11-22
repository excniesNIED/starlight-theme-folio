# 文档工作规则

> 单语文件，不参与配对。文档整体契约见 [`i18n/README.md`](i18n/README.md)。

## 改文档的固定流程

1. 改中文主文件（`foo.md`）。
2. 同步改英文镜像（`foo.en.md`），保持分节与代码块一致。
3. `node scripts/i18n-check.mjs --write` 重新生成 `.i18n.yaml`。
4. `node scripts/i18n-check.mjs --check` 必须通过。
5. 三件套同一次提交，提交信息用 `docs(scope): ...`。

## 新增一篇文档

1. 先判断归属：`user/`（使用）、`develop/`（开发）、`reference/`（选项与令牌）、`subsystems/`（子系统）。
2. 建 `foo.md`、`foo.en.md` 两个文件，两边都写语言切换链接。
3. 跑 `--write` 生成记录，再跑 `--check`。
4. 在对应分区的 `index.md` / `index.en.md` 里加入口；不要建孤立文档。

## 写作口径

- 先结论后细节，一段说一件事；不写“本文将……”。
- 命令、路径、选项名、变量名一律代码化，不翻译。
- 截图与图片里不得出现私有内容；新增图片放 `docs/assets/`，两边引用同一文件。
- 链接用相对路径，指向对应语言的镜像文件。

## 禁止

- 手改 `.i18n.yaml`。
- 只提交一侧语言。
- 在 `docs/` 里复制 BrushUp 的文章、真题、配图或密钥。

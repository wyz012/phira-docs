# Pezeditor 文档

[阅读新版](https://docs.pezeditor.de/) · [阅读旧版](https://docs.pezeditor.de/old/)

[PCS 语法规范](https://docs.pezeditor.de/pcs-spec/) 使用独立的 `pcs-spec/book.toml` 和 `pcs-spec/src/SUMMARY.md`。规范各章只记录语言规则。练习、客户端操作与示例仍在 `src/pcs/`。

教程中标记为 `pcs-run` 的围栏只接受独立语句。完整站点构建需要相邻的 `../phi-collab-server/web-studio` 工作树及该项目已安装的 esbuild。`playground/build.mjs` 将 Web PCS 解析器和执行器打包到独立 Worker，`playground/worker.test.mjs` 直接读取教程并核对输出。调整示例时同步更新测试。单独使用 `mdbook serve` 仅预览正文，联调请在完整构建后以 `book/` 为站点根目录提供 HTTP 服务。

本仓库 fork 自 [TeamFlos/phira-docs](https://github.com/TeamFlos/phira-docs)，增补了 `src/pcs/` 和 `src/editor/`。保留原文档的署名与 CC BY 4.0 许可证。

- 日常预览新版可用 mdBook 0.5.4 运行 `mdbook serve`。新章节同时登记在 `src/SUMMARY.md`。
- 完整站点请在发布机上运行 `./deploy-docs.ps1`。它会构建当前书，按固定提交 `743f0d0` 另建 `book/old/`，执行路由测试，再放入站点 Worker。需要 Python 3、Node、Git 和含该提交的仓库历史。构建缺少旧版时会停止发布。
- `/old/` 仅从 Pages 静态资源读取，使用自己的目录、图片和搜索索引，不加载在线编辑入口。请勿把当前书复制过去。在线发布只更新现行正文。

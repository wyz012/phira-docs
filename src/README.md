# Pezeditor 与 Phira 文档

[English · Start charting](editor/english.md) · [桌面版切换语言](editor/workflow.md#language)

[编辑器入门](editor/workflow.md) · [PCS 教程](pcs/index.md) · **[PCS 语法规范](/pcs-spec/)** · [语言索引](languages.md) · [谱面格式](chart-standard/chart-format/index.md)

[Pezeditor 使用指南](editor/workflow.md)从导入 Phigros 教程曲《Introduction》开始，一步步放好四种音符，再导出 `.pez` 试玩。

给谱面加交互，可以[用积木搭一个循环](pcs/block-project.md#从空谱搭一个计数循环)，也可以[用 PCS 写开场回调](pcs/index.md)。两种方式共用一份脚本。

## 我已经有谱了

| 任务 | 相关章节 |
| --- | --- |
| 打开别人的谱，留一份自己的副本 | [导入已有谱面](editor/projects.md#导入已有谱面) · [保存与备份](editor/export.md) |
| 对齐音乐，查为什么越播越偏 | [调 BPM 和音乐偏移](editor/projects.md#从自己的音乐开始) |
| 改一颗音符，或者让一条线动起来 | [音符和事件网格](editor/charting.md) · [让判定线运动](editor/charting.md#让判定线运动) |
| 用浏览器改谱或试玩 | [网页操作图解](editor/web.md) · [在线编辑](https://edit.pezeditor.de/) · [公开试玩](https://preview.pezeditor.de/) |
| 找一个脚本例子，查一个函数怎么用 | [按用途找例子](pcs/tasks.md) · [PCS 语法规范](/pcs-spec/) · [语法速查](pcs/reference.md) · [方法和属性](pcs/members.md) |
| 脚本没反应，想看哪里出错 | [按现象排查](pcs/debug.md) · [运行草稿和权限](editor/script-preview.md) |

[下载桌面版](https://download.pezeditor.de/)。在线编辑须登录并已获授权，试玩仍可直接进入。用手机时请横屏。

## 旧版与资料

[打开旧版文档](/old/)可以按以前的目录、页名和截图查找内容。旧版保留了自己的搜索，只读，不随新版更新。

查文件字段可从[谱面信息](chart-standard/chartinfo.md)、[RPE 格式](chart-standard/chart-format/rpe/index.md)或[资源包](respack/index.md)进入。准备发布作品时看[谱面上传指南](chart-management/upload-guide.md)。

本站在 TeamFlos 的 [Phira-Docs](https://github.com/TeamFlos/phira-docs) 基础上增补并改写 Pezeditor 和 PCS 章节，调整了首页和目录。原文档采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，也提供[英文版](https://teamflos.github.io/phira-docs/en/)。

编写教程和参考页时，请看[文档规范](standards.md)。参与翻译可以参考 [mdbook-i18n-helpers 指引](https://github.com/google/mdbook-i18n-helpers/blob/main/i18n-helpers/USAGE.md)和 [comprehensive-rust 示例](https://github.com/google/comprehensive-rust/blob/main/TRANSLATIONS.md)。提交翻译的 `.po` 文件时，在 `.github/mdbook.yml` 的 `env` 下给 `LANGUAGES` 添加对应的 [ISO 639 语言代码](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes)。

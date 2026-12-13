# 第一个 PCS 回调

在浏览器试玩时，只有部分 PCS 功能可用。请先看[网页能运行哪些脚本](../editor/web.md#网页能运行哪些脚本)，再对照试玩页的「PCS」记录。

PCS 是给谱面添加交互和定时动作的脚本语言。可以先[拖一个积木事件](block-project.md)，也可以照以下步骤手写开场日志。需要先建立谱面时，见[Pezeditor 使用指南](../editor/workflow.md)。

这一入门使用 Windows Pezeditor `2026.12.04-alpha.21` 和配套 Phira-Pro `2026.12.04-alpha.6` 的实验 PCS V4。不同版本能用的功能和权限有所不同。

使用 2026 年 12 月 10 日验收的 Windows 开发版时，也可在工作台预览正在写的脚本。 [脚本预览与权限](../editor/script-preview.md)

## 写一条开场日志

在 Pezeditor 打开一份可以正常播放的项目，点顶栏「脚本」（部分版本显示「PCS 工作台」），再选「PCS 源码与配置 → PCS 源码」。在练习项目中填入下例。

```pcs
plugin Intro {
    override void OnScriptRunStart(RunEvent e) {
        Log.Info("脚本实例开始运行");
    }
}
```

1. 点「解析类型」，确认没有行列诊断。切到「实例和输入」，选 `Intro`，模式用「新建实体」，点「添加独立实例」。列表里应有 `Intro`。写好类型后要完成这一步，才会有实例收到启动通知。
2. 点「保存 V4 配置」，再保存项目。从「文件 → 另存 / 导出」保存 `.pez`，用已启用 PCS V4 的 Phira-Pro [导入并游玩](../editor/playtest.md#把第一份-pez-导入-phira-pro)。使用需要环境变量的 Windows 开发版时，从设置了 `$env:PHIRA_EXPERIMENTAL_V4 = '1'` 的 PowerShell 启动；配套包也可能提供 `Launch-PCS-Alpha.cmd`。
3. 在游戏的脚本运行日志中找「脚本实例开始运行」。若没有日志，先确认打开的是刚导出的 PEZ、实例列表里有 `Intro`，并确认当前游戏构建已启用 V4。编辑器的解析、流程图和视频导出可检视作者配置；运行时结果在游戏里确认。

想让这句话在第 6 拍出现，可把方法声明改成 `at beat(6) override void AtSix(TimerEvent e)`。保留方法体和已创建的实例，再保存、导出、试玩。这个回调跟随谱面的 BPM 表。[分数拍、秒与定时](time.md)

## 下一步

| 需要 | 从这里查 |
| --- | --- |
| 看懂实例、局部变量和条件 | [读懂第一段源码](language.md) |
| 从想做的效果找示例 | [常见脚本任务](tasks.md) |
| 查写法、回调参数或对象成员 | [语法参考](reference.md) · [回调签名](callbacks.md) · [成员签名](members.md) |
| 手头有旧脚本 | [旧稿迁移](legacy.md) |

# 回调与自动补全

要区分按钮按下、抬起、点按与拖动，可用独立的 `Button X { override OnPress {} }` 声明。[按钮、触点和限轴拖动](touch.md)

在 V4 编辑器的类型体内输入 `On`，按 **Ctrl+空格** 可手动打开列表。选中后按 Enter 或 Tab，编辑器插入参数和函数体。已经输入 `void`、`async Task` 或 `override JudgeDecision` 时，候选会保留已写的部分。

| 回调 | 类型 | 参数 | 支持的形式 |
| --- | --- | --- | --- |
| OnStart | plugin | RunEvent | void、async Task、override EventFlow |
| OnStop | plugin | RunEvent | void、override EventFlow |
| OnAttach、OnDetach | line、note、noise、block | BindingEvent | void、override EventFlow |
| OnActivate、OnDeactivate | 全部五类 | ActivationEvent | void、override EventFlow |
| OnUpdate | 全部五类 | FrameEvent | void、async Task、override EventFlow |
| OnJudged | plugin、line、note、block | JudgedEvent | void、async Task、override EventFlow |
| OnJudge | note | JudgeContext | override JudgeDecision |
| OnStatsChanged | plugin | StatsChangedEvent | void |

```pcs
note DefaultJudge {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        return base.OnJudge(ctx);
    }
}
```

`OnJudge` 参与判定决策，上面的实现将原始上下文交回基础判定。`OnJudged` 接收判定完成后的通知。两者的用途、参数和返回类型不同。

显式处理函数的名称由作者选择。编辑器还提供定时器、按钮点击、文本变化、窗口关闭、标签文本绑定、查询谓词、音乐替换准备和音频编辑的签名示例。插入方法后要在相应的定时声明、事件绑定或调用参数中使用它。补全覆盖语言登记的签名；具体回调的派发取决于所用 Phira-Pro 构建和绑定。

旧方言 V1 使用 `[At(...)]`、`[AtSeconds(...)]` 和 `[OnNoteJudged(...)]` 事件属性。在 V1 类型中输入 `[` 可选择这些属性。

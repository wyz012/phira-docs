# 回调与自动补全

要区分按钮按下、抬起、点按与拖动，可用独立的 `Button X { override OnPress {} }` 声明。[按钮、触点和限轴拖动](touch.md)

在「脚本 → 源码与高级配置」的类型体内输入 `On`，按 **Ctrl+空格** 可打开补全。宿主回调统一声明 `override`，包括定时、布局绑定处理器和补丁。普通辅助函数沿用现行声明。

| 回调 | 类型 | 参数 | 支持的形式 |
| --- | --- | --- | --- |
| OnChartLoad | 全部五类 | RunEvent | override void、override Task、override async Task |
| OnPauseMenuEnter、OnPauseMenuExit | 全部五类 | RunEvent | override void |
| InPauseMenu | 全部五类 | FrameEvent | override void |
| OnScriptRunStart | 全部五类 | RunEvent | override void、override Task、override async Task、override EventFlow |
| OnStop | 全部五类 | RunEvent | override void、override EventFlow |
| OnAttach、OnDetach | 全部五类 | BindingEvent | override void、override EventFlow |
| OnActivate、OnDeactivate | 全部五类 | ActivationEvent | override void、override EventFlow |
| OnUpdate | 全部五类 | FrameEvent | override void、override Task、override async Task、override EventFlow |
| OnJudged | 全部五类 | JudgedEvent | override void、override Task、override async Task、override EventFlow |
| OnJudge | note | JudgeContext | override JudgeDecision |
| OnStatsChanged | 全部五类 | StatsChangedEvent | override void |

`plugin MyRules` 中的 `MyRules` 是作者自取的类名。五类声明都可使用表中的公开通知。唯一限定接收者的回调是 `note` 的 `OnJudge`。可声明的回调在实例启用且宿主确有对应事件时触发；判定后通知 `OnJudged` 按已有宿主关系派发。

### 加载谱面与暂停菜单

`OnChartLoad` 在新谱面会话成功进入时执行一次，适合只为这份谱面做一次的初始化。`OnScriptRunStart` 在脚本实例开始一轮运行时执行，首次进入时排在 `OnChartLoad` 之后。重开和跳转会开启新一轮脚本运行，后绑定的音符行为在就绪时运行自己的 `OnScriptRunStart`。

可挂起的通知中，`override Task` 与 `override async Task` 都能 `await`。`override Task` 遇到未完成的等待便让同次派发的后续接收者开始。`override async Task` 则让同次派发的后续接收者等这一组完成。两种模式在等待期间都允许主线程和谱面时钟继续。同步判定、暂停菜单和补丁等入口保有同步约束。 [积木等待示例](block-project.md)

当前 Phira-Pro 向已启动的插件和已绑定的音符行为派发 `OnScriptRunStart`。插件还可用 `override EventFlow` 延续或停止插件的启动处理链。

定时器按预定谱时派发。同一时刻用拍和秒声明的处理器归入同一批；`override async Task` 只让同批后续处理器等当前组。修饰符依次写 `override`、`async`、`Task`。可照着[两个同刻定时器的示例](time.md)观察日志顺序。

旧名 `OnStart` 已退役。迁移时使用 `OnScriptRunStart`，覆写尾调用写为 `return base.OnScriptRunStart(e);`。

玩家打开暂停菜单时触发一次 `OnPauseMenuEnter`。菜单显示期间，每个界面渲染帧触发一次 `InPauseMenu`，`e.Time.Seconds` 保持暂停时的谱面时间。继续、重开或返回会让原实例收到一次 `OnPauseMenuExit`。这三个菜单通知写作 `override void`。普通脚本任务在玩家打开原生菜单时挂起。`Main.Pause()` 只暂停谱面播放，脚本任务可继续。 [用脚本暂停谱面](session-pause.md)

需要跳转谱面时间时，在 `OnScriptRunStart` 或普通玩法回调中调用 `Playback.SeekSeconds`、`Playback.SeekBeat`。在上述四个生命周期通知里直接调用会触发脚本错误。暂停通知出错时，原生菜单仍可操作。

```pcs
plugin MenuStatus {
    override void OnChartLoad(RunEvent e) { Log.Info("谱面已加载"); }
    override void OnPauseMenuEnter(RunEvent e) { Log.Info("打开暂停菜单"); }
    override void InPauseMenu(FrameEvent e) { }
    override void OnPauseMenuExit(RunEvent e) { Log.Info("离开暂停菜单"); }
}
```

在类型体内输入 `InP` 可以补全逐帧通知。编辑 `OnJudge(JudgeContext ctx)` 时，输入 `ctx.` 可查看 `Point`、`Note`、`Consume()`、`Dispose()`、`Reject()`、`Resolve(result)` 和 `ResolveNow(result)`。先判断 `ctx.Point != null` 再读取 `ctx.Point.Position`。[成员与方法签名索引](members.md)

Pezeditor 的「流程图」读取当前源码。语法错误会在代码页标红，点击「定位到出错处」可跳到对应行、列。改动已配置的字段名时，解析提示会列出旧声明、输入 ID、实例值和参数轨道的引用数量。选择「关联改名后的输入」后保存，即可沿用这些值和轨道。未被使用的示例类可以直接换成自己的类名；已有实例或控件回调的类改名时，选择「关联改名后的类」即可保留原配置。

```pcs
note DefaultJudge {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        return base.OnJudge(ctx);
    }
}
```

`OnJudge` 参与判定决策，上面的实现将原始上下文交回基础判定。`OnJudged` 接收判定完成后的通知。要选择接收这次事件的音符，见[筛选和绑定目标](note-selection.md)。要选择普通覆写、立即结算或消费触点，见[候选顺序与判定时序](judgement.md)。

显式处理函数的名称由作者选择。编辑器还提供定时器、按钮点击、文本变化、窗口关闭、标签文本绑定、查询谓词、音乐替换准备和音频编辑的签名示例。插入方法后要在相应的定时声明、事件绑定或调用参数中使用它。补全覆盖语言登记的签名；具体回调的派发取决于所用 Phira-Pro 构建和绑定。

旧方言的事件属性已退役。现行定时声明例如 `at beat(8) override void Tick(TimerEvent e)`。

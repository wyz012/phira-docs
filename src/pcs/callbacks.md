# 回调与自动补全

宿主回调统一声明 `override`，包括定时、布局绑定处理器和补丁。普通辅助函数使用自己的名称和返回类型。下表的五类是 `plugin`、`line`、`note`、`noise`、`block`，表示编辑器允许的声明类型。

| 回调 | 类型 | 参数 | 支持的形式 |
| --- | --- | --- | --- |
| OnChartLoad | 全部五类 | RunEvent | override void、override Task、override async Task |
| OnPauseMenuEnter、OnPauseMenuExit | 全部五类 | RunEvent | override void |
| InPauseMenu | 全部五类 | FrameEvent | override void |
| OnBeat | 全部五类 | BeatEvent | override void |
| OnSeeked | 全部五类 | SeekEvent | override void |
| OnBroadcast | 全部五类 | BroadcastDetails | override void、override Task、override async Task |
| OnScriptRunStart | 全部五类 | RunEvent | override void、override Task、override async Task、override EventFlow |
| OnStop | 全部五类 | RunEvent | override void、override EventFlow |
| OnAttach、OnDetach | 全部五类 | BindingEvent | override void、override EventFlow |
| OnActivate、OnDeactivate | 全部五类 | ActivationEvent | override void、override EventFlow |
| OnUpdate | 全部五类 | FrameEvent | override void、override Task、override async Task、override EventFlow |
| OnJudged | 全部五类 | JudgedEvent | override void、override Task、override async Task、override EventFlow |
| OnJudge | note | JudgeContext | override JudgeDecision |
| OnStatsChanged | 全部五类 | StatsChangedEvent | override void |

`OnJudge` 限定为 `note`。表中允许声明的形式需要游戏宿主事件及已激活的接收实例。编译通过后，还要在目标构建里验证 `OnStop`、`OnAttach`、`OnDetach`、`OnActivate`、`OnDeactivate`、`OnUpdate` 对实际对象的派发。`OnJudged` 只沿[绑定音符或显式订阅](note-selection.md)发送。`OnJudge` 的运行条件见[触点判定](judgement.md)。

### 加载谱面与暂停菜单

`OnChartLoad` 在新谱面会话成功进入时执行一次，适合只为这份谱面做一次的初始化。`OnScriptRunStart` 在脚本实例开始一轮运行时执行，首次进入时排在 `OnChartLoad` 之后。重开和跳转会开启新一轮脚本运行，后绑定的音符行为在就绪时运行自己的 `OnScriptRunStart`。

当前 Phira-Pro 向已启动的插件和已绑定的音符行为派发 `OnScriptRunStart`。插件还可用 `override EventFlow` 延续或停止插件的启动处理链。

玩家打开暂停菜单时触发一次 `OnPauseMenuEnter`。菜单显示期间，每个界面渲染帧触发一次 `InPauseMenu`，`e.Time.Seconds` 保持暂停时的谱面时间。继续、重开或返回会让原实例收到一次 `OnPauseMenuExit`。这三个菜单通知写作 `override void`。任务在两种暂停下的运行规则见[脚本暂停谱面](session-pause.md#判定与原生菜单)。

需要跳转谱面时间时，在 `OnScriptRunStart` 或普通玩法回调中调用 `Playback.SeekSeconds`、`Playback.SeekBeat`。在上述四个生命周期通知里直接调用会触发脚本错误。暂停通知出错时，原生菜单仍可操作。

```pcs
plugin MenuStatus {
    override void OnChartLoad(RunEvent e) { Log.Info("谱面已加载"); }
    override void OnPauseMenuEnter(RunEvent e) { Log.Info("打开暂停菜单"); }
    override void InPauseMenu(FrameEvent e) { }
    override void OnPauseMenuExit(RunEvent e) { Log.Info("离开暂停菜单"); }
}
```

## 同次派发和等待

允许挂起的回调可声明为 `override Task` 或 `override async Task`，两种都能 `await`。普通 `override Task` 遇到未完成的等待时，后续接收者可以接着执行。`override async Task` 使同次派发的后续接收者等这一组完成。等待期间游戏继续更新，谱时正常流逝，其他批次可继续派发。修饰符依次写 `override`、`async`、`Task`。同步判定、暂停菜单通知和补丁仍应同步完成。[积木等待示例](block-project.md#用两个事件观察等待) · [同刻定时器示例](time.md#同一拍有两个回调)

定时器按预定谱面时间从早到晚派发。用拍和秒声明的回调换算后同刻，归入同一批。实例顺序见[Order 与加载顺序](preprocessing.md#文件顺序和实例顺序)。

## 整拍、跳转与广播

`OnBeat(BeatEvent e)` 报告正常播放跨过的非负整数拍，`FirstBeat` 与 `LastBeat` 均包含在内。正常从零开始时，实例启动后的首次玩法更新会报告 Beat 0。暂停、同刻更新以及因跳转略过的拍子不补发；倒回后实际重播的拍子可再次报告。

成功跳到不同位置后，新一轮实例先运行同步启动，再收到 `OnSeeked(SeekEvent e)`。`From` 和 `To` 是起点和落点，`Time` 是落点的快照。重开、初次打开、位置不变或失败时不派发。`OnSeeked` 直接或经同步方法链递归跳转会被拒绝。

`OnBroadcast(BroadcastDetails e)` 的消息字段为 `Name`、`SenderId`、`Data`。发送方式、数据范围和实例投递规则见[宿主消息接口](host.md#实例间广播)。

## 流程图、补全与诊断

在「脚本 → PCS 源码与配置」的类型体内输入 `On` 或按 **Ctrl+空格** 查看回调。输入 `InP` 可定位逐帧暂停通知，`ctx.` 可查 `JudgeContext` 的[成员](members.md#judgecontext)。

先选当前方法再打开「流程图」。语法错误会在代码页标红，点「定位到出错处」可跳到行列。Enter 先确认打开的补全，再按 Enter 换行。在 `{}` 中间按 Enter 会展开代码块，左侧三角可折叠。脚本窗口有独立的 Ctrl+Z 与 Ctrl+Shift+Z。改动已配置的字段名时，解析提示会列出旧声明、输入 ID、实例值和参数轨道的引用数量。点「关联改名后的输入」可保留这些配置；类别改名时用「关联改名后的类」保存已有实例和控件回调。

```pcs
note DefaultJudge {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        return base.OnJudge(ctx);
    }
}
```

`OnJudge` 参与判定决策，上面的实现将原始上下文交回基础判定。`OnJudged` 接收判定完成后的通知。要选择接收这次事件的音符，见[筛选和绑定目标](note-selection.md)。要选择普通覆写、立即结算或消费触点，见[候选顺序与判定时序](judgement.md)。

显式处理函数的名称由作者选择。编辑器还提供定时器、按钮点击、文本变化、窗口关闭、标签文本绑定、查询谓词、音乐替换准备和音频编辑的签名示例。插入方法后要在相应的定时声明、事件绑定或调用参数中使用它。补全覆盖语言登记的签名；具体回调的派发取决于所用 Phira-Pro 构建和绑定。

定时、布局绑定等只在对应入口配置后被调用。具名按钮的隐式参数见[按钮与拖动](touch.md)。旧名及事件属性的改法见[旧稿迁移](legacy.md)。

# 回调与自动补全

想在开局时做一件事，可以先试下面的插件。把它加到「实例和输入」，在脚本预览中启动，再重开一次。输出里应当有两次「开场」，只有一次「准备」和「就绪」。

```pcs
plugin FirstRun {
    override BeforeChartLoad { Log.Info("准备"); }
    override AfterChartLoad { Log.Info("就绪"); }
    override OnChartStart { Log.Info("开场"); }
}
```

### 加载谱面与暂停菜单

- **准备**　权限决定后，`BeforeChartLoad` 可以查谱面选项、元数据和 BPM。此时判定线、音符还没有建立。
- **就绪**　需要拿音符或绑判定线的初始化写在 `AfterChartLoad`。
- **开场**　每次正式开局触发 `OnChartStart`。重开会清掉旧实例、静态字段、动态控件、计时器、任务和分数。把每局都要做的事放在这里。
- **回溯**　例如 10 秒的音符在 10.07 秒才打中，回到 10.05 秒时这次判定撤回，窗口内还能再打。若在 10.05 秒就已生效，回到这一刻仍保留。用 `OnChartSeek` 处理跳转，不会重发开场，也不会逐条重放历史命中。

`Main.Pause()` 停谱面时钟。打开玩家暂停菜单是另一个动作。菜单打开时触发 `OnPauseMenuEnter`，显示期间触发 `OnPauseMenuUpdate`，退出时只触发一次 `OnPauseMenuExit`。三个事件共用 `PauseMenuEvent e`。在退出事件读 `e.Action`，区分继续、重开、退出和没有动作。进入时允许等待，菜单关闭会取消还没做完的菜单任务。更多例子见[脚本暂停谱面](session-pause.md#判定与原生菜单)。

`BeforeChartSeek` 和 `BeforeChartExit` 返回 false 能拦下脚本请求。玩家的退出、重开和撤销授权始终可用。同步决定结算用 `BeforeChartFinish`。判定完成后用 `AfterJudge`，后续改判和撤销看 `OnJudgementChanged`，重打命中才再次收到判定通知。

## 省略括号后，参数叫什么？

以下简写从 Pezeditor Alpha.89 和 Phira-Pro Alpha.46 起使用一致的参数名和返回类型规则。

使用浏览器制谱时，请看[网页端 Tab 补全和改判授权](../editor/web.md#callback-tab)及[旧回调迁移](../editor/web.md#migrate-callbacks)。

开场时只输出一句话，可以把方法体写在箭头后。下面的 `Lesson` 输出 `ok`。把 `TapDemo` 绑定到音符后，它会把判定交给下一位处理者。

```pcs
plugin Lesson {
    override OnChartStart => Log.Info("ok");
}

note TapDemo {
    override OnJudge => base.OnJudge(ctx);
}
```

`OnJudge` 只能写在 `note` 中。省略括号或写成 `OnJudge()` 时，用 `ctx` 读取判定上下文。写成 `override OnJudge(JudgeContext e) => base.OnJudge(e);` 时，方法体就用你写的 `e`。其他已登记的行为回调省略参数时用 `e`。

想在判定完成后收到通知，可以直接用 `AfterJudge`。若只想订阅某个音符，在同一个插件实例里调用 `n.HookJudged("WhenJudged")`。输入 `override void WhenJ`，按 **Ctrl+空格** 后选中 `WhenJudged`，编辑器会补出 `override void WhenJudged(JudgedEvent e)`。这个名字可以换，订阅时的字符串要跟着改。只写方法不会收到通知。参见[按音符订阅](note-selection.md)。

如果报错标在方法名上，先对照下面的表检查声明位置、参数和返回类型。`OnClosed(CloseEvent e)` 没有可绑定的事件。定时器要另起名字，不能借用 `OnChartStart` 等回调名。

旧谱里如果还有 `void OnStart(RunEvent e)`，请把开局逻辑移到 `override void OnChartStart(RunEvent e)`。只去掉 `override` 仍会报错。自己调用的 `void OnStart(int value)` 可以保留。其他旧名称见[迁移对照表](legacy.md)。

## 回调表

每个回调都写 `override`。下面列出可声明的签名，实际收到通知还要看宿主、绑定和授权。「全部」指 plugin、line、note、noise 和 block。参数不用时可省略。写等待时建议明写 `Task`。同一事件的处理顺序可用 `[Priority(-0.5)]` 提前，数值小的先执行，未写时为 0，同值按注册顺序。这与判定的 JudgePriority 分开。

| 回调 | 可声明的位置 | 参数类型 | 返回形式 |
| --- | --- | --- | --- |
| `OnChartPause` | plugin | RunEvent | void |
| `OnChartResume` | plugin | RunEvent | void |
| `OnChartFinish` | plugin | RunEvent | void |
| `OnChartExit` | plugin | RunEvent | void |
| `OnNoteHit` | plugin | JudgedEvent | void |
| `OnNoteMissed` | plugin | JudgedEvent | void |
| `OnJudgementChanged` | plugin | JudgedEvent | void |
| `OnLineCreated` | plugin | ChartObjectEvent | void |
| `OnLineDestroyed` | plugin | ChartObjectEvent | void |
| `OnNoteCreated` | plugin | ChartObjectEvent | void |
| `OnNoteDestroyed` | plugin | ChartObjectEvent | void |
| `OnWindowShown` | plugin | WindowEvent | void |
| `OnWindowHidden` | plugin | WindowEvent | void |
| `OnControlClick` | plugin | TouchEvent | void |
| `OnControlDrag` | plugin | TouchEvent | void |
| `OnTouchDown` | plugin | TouchEvent | void |
| `OnTouchMove` | plugin | TouchEvent | void |
| `OnTouchUp` | plugin | TouchEvent | void |
| `OnTouchCancel` | plugin | TouchEvent | void |
| `OnTouchCancelled` | plugin | TouchEvent | void（兼容旧名） |
| `OnFlickStart` | plugin | TouchEvent | void |
| `OnFlick` | plugin | TouchEvent | void |
| `OnFlickEnd` | plugin | TouchEvent | void |
| `OnKeyDown` | plugin | KeyEvent | void |
| `OnKeyUp` | plugin | KeyEvent | void |
| `BeforeChartLoad` | plugin | RunEvent | void |
| `AfterChartLoad` | 全部 | RunEvent | void、Task、async Task |
| `OnPauseMenuEnter` | 全部 | PauseMenuEvent | void、Task、async Task |
| `OnPauseMenuUpdate` | 全部 | PauseMenuEvent | void |
| `OnPauseMenuExit` | 全部 | PauseMenuEvent | void |
| `OnBeat` | 全部 | BeatEvent | void |
| `OnChartSeek` | 全部 | SeekEvent | void |
| `OnBroadcast` | 全部 | BroadcastDetails | void、Task、async Task |
| `OnStatsChanged` | 全部 | StatsChangedEvent | void |
| `OnChartStart` | 全部 | RunEvent | void、Task、EventFlow、async Task |
| `OnStop` | 全部 | RunEvent | void、EventFlow |
| `OnAttach` | 全部 | BindingEvent | void、EventFlow |
| `OnDetach` | 全部 | BindingEvent | void、EventFlow |
| `OnActivate` | 全部 | ActivationEvent | void、EventFlow |
| `OnDeactivate` | 全部 | ActivationEvent | void、EventFlow |
| `OnUpdate` | 全部 | FrameEvent | void、Task、EventFlow、async Task |
| `AfterJudge` | plugin、note | JudgedEvent | void、Task、EventFlow、async Task |
| `OnJudge` | note | JudgeContext | JudgeDecision |
| `OnOptionsChanged` | plugin | OptionsEvent | void |
| `OnPermissionChanged` | plugin | PermissionEvent | void |
| `BeforeChartSeek` | plugin | SeekEvent | bool |
| `BeforeChartExit` | plugin | RunEvent | bool |
| `BeforeChartFinish` | plugin | RunEvent | bool |

## 同次派发和等待

允许挂起的回调可声明为 `override Task` 或 `override async Task`，两种都能 `await`。普通 `override Task` 遇到未完成的等待时，后续接收者可以接着执行。`override async Task` 使同次派发的后续接收者等这一组完成。等待期间游戏继续更新，谱时正常流逝，其他批次可继续派发。修饰符依次写 `override`、`async`、`Task`。判定决策、菜单更新和菜单退出必须同步完成。[积木等待示例](block-project.md#用两个事件观察等待) · [同刻定时器示例](time.md#同一拍有两个回调)

定时器按预定谱面时间从早到晚派发。用拍和秒声明的回调换算后同刻，归入同一批。实例顺序见[Order 与加载顺序](preprocessing.md#文件顺序和实例顺序)。

## 整拍、跳转与广播

`OnBeat(BeatEvent e)` 报告正常播放跨过的非负整数拍，`FirstBeat` 与 `LastBeat` 均包含在内。正常从零开始时，实例启动后的首次玩法更新会报告 Beat 0。暂停、同刻更新以及因跳转略过的拍子不补发；倒回后实际重播的拍子可再次报告。

成功跳到不同位置后，宿主先恢复判定记录，再发出 `OnChartSeek(SeekEvent e)`。`From` 和 `To` 是起点和落点，`Time` 是落点的快照。`e.Affected` 按撤销顺序列出受影响的记录。用 `LineIndex` 和 `SourceIndex` 找到音符，`OldValue` 是回退前的判定，`NewValue` 是恢复后的判定。没有判定时对应值为 `null`。例如撤回一次命中时，新值为 `null`。重开、初次打开、位置不变或失败时不派发。`OnChartSeek` 直接或经同步方法链递归跳转会被拒绝。

`OnBroadcast(BroadcastDetails e)` 的消息字段为 `Name`、`SenderId`、`Data`。发送方式、数据范围和实例投递规则见[宿主消息接口](host.md#实例间广播)。

## 流程图、补全与诊断

在「PCS 编辑 → 源码」的类型体内输入 `On` 或按 **Ctrl+空格** 查看回调。输入 `OnPauseMenuU` 可定位逐帧暂停通知，`ctx.` 可查 `JudgeContext` 的[成员](members.md#judgecontext)。

Windows Alpha.82 起，编辑器会根据光标所在的回调识别省略的参数。试着在 `override OnUpdate { }` 的花括号里输入 `e.Ti`，选中 `Time` 后可继续输入 `.Seconds` 读取谱面秒数。若写成 `override OnUpdate(FrameEvent tick)`，就用 `tick.Time.Seconds`。进入下一个方法后，`tick` 不再是可用参数。

在 `note` 的 `override OnJudge` 里，省略参数时用 `ctx.Note` 取当前音符，用 `base.OnJudge(ctx)` 调用原判定。给声明加上 `[Global]` 时，候选只保留可以从子谱上送的回调。切换条件编译分支后，当前分支没有声明的回调会重新出现在列表中。

跳到长文件的另一处时，编辑器先为可见行着色。停下输入和滚动后，编辑器才逐帧缓存附近行的颜色。切走窗口会暂停这项工作。

查看噪域的源编号时，用 `NoiseArea` 对象的只读成员 `SourceIndex`。如果通过方法名绑定控件事件，`ClickEvent` 和 `ChangeEvent<string>` 处理方法写在 `plugin` 里。直接在控件内写的 `override OnClick` 仍然可用。

想给手写脚本添一句暂停指令，可以直接用「积木」页的流程图。

1. 在顶部下拉框选要修改的方法。例如，要在收到广播时暂停，就选 `OnBroadcast`。还没写这个回调时，点「添加『当收到广播时』」。
2. 在右侧「语句属性 / 插入位置」选「函数末尾」，在筛选框输入 `Main.Pause`，点「＋ 添加语句到所选位置」并选「暂停内容」。
3. 新语句会出现在「当收到广播时」下面。已有 `return` 时，把暂停语句放到它前面。在「积木」里点「撤销」或「重做」，筛选词和分栏宽度会保留。切回「源码」能看到 `Main.Pause();`。

![手写脚本的积木页，当前选中 Demo.OnBroadcast。在右侧按 Main.Pause 筛选后选择暂停内容](images/pcs-flow-pause.png)

如果看到的是带「积木库」的自由画布，请按[积木工程的操作方法](block-project.md)拖入指令。含条件编译的手写脚本能否修改，见[文件头先处理](preprocessing.md#文件头先处理)。

「源码」里按 Enter 先接受补全，再按一次才换行。在 `{}` 中间按 Enter 可展开代码块，左侧三角可折叠。脚本窗口有独立的 Ctrl+Z 和 Ctrl+Shift+Z。遇到语法错误，点底栏「问题」，再点带行列号的提示，光标会跳到出错位置。

修改已配置的字段名时，解析提示会列出旧声明、输入 ID、实例值和参数轨道的引用数量。点「关联改名后的输入」可保留这些配置。类别改名时用「关联改名后的类」保存已有实例和控件回调。

```pcs
note DefaultJudge {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        return base.OnJudge(ctx);
    }
}
```

`OnJudge` 参与判定决策，上面的实现将原始上下文交回基础判定。`AfterJudge` 接收判定完成后的通知。要选择接收这次事件的音符，见[筛选和绑定目标](note-selection.md)。要选择普通覆写、立即结算或消费触点，见[候选顺序与判定时序](judgement.md)。

显式处理函数的名称由作者选择。编辑器还提供定时器、按钮点击、文本变化、窗口关闭、标签文本绑定、查询谓词、音乐替换准备和音频编辑的签名示例。插入方法后要在相应的定时声明、事件绑定或调用参数中使用它。补全覆盖语言登记的签名；具体回调的派发取决于所用 Phira-Pro 构建和绑定。

定时、布局绑定等只在对应入口配置后被调用。具名按钮的隐式参数见[按钮与拖动](touch.md)。旧名及事件属性的改法见[旧稿迁移](legacy.md)。

# PCS V4 宿主接口

在 Pezeditor 里写的 PCS 由 Phira-Pro 游戏宿主执行。下面的表按对象组织，适用于启用了相应功能的 V4 开发构建。时间都以谱面为基准。有些写法能通过语言解析，但当前游戏没有对应对象或调度入口，详见本页末节。

启动处理函数在新源码里写 `OnScriptRunStart(RunEvent e)`。覆写时的尾调用写作 `base.OnScriptRunStart(e)`。

按类型查完整的点号补全和参数，见[成员与方法签名索引](members.md)。例如用 `JudgeContext` 查当前触点的方法，用 `Note` 查音符句柄的方法。

## 时钟、播放、计分

| 接口 | 用法 |
| --- | --- |
| `Time.Now`、`Time.Seconds` | 读取当前谱面时刻或秒数。`e.Time.Seconds` 读取事件发生时的快照。在暂停菜单的逐帧通知中，谱面时间保持冻结。 |
| `Time.BaseBeat`、`Time.BaseSeconds` | 读取基于原谱时间轴的拍数与秒。用 `Time.Now in beats(a,b)` 或 `Time.Now in seconds(a,b)` 判断区间，拍数按基础 BPM 映射。 |
| `Time.SecondsAtBeat(b)`、`Time.BeatAtSeconds(s)` | 显式在拍数与秒数之间换算。`beat(b)`、`second(s)` 构造保留单位的时间点。混合区间使用原谱 BPM 表。[变速谱示例](time.md) |
| `await Time.Sleep(seconds)` | 在允许挂起的处理函数里等待。`at beat(…)`、`at sec(…)` 把事件安排在谱面时间轴上。 |
| `Main.Pause()`、`Main.Resume()` | 设置或解除当前谱面会话的共用暂停。音乐、时钟和游玩判定暂停，控件和脚本任务继续。 [用脚本暂停谱面](session-pause.md) |
| `Playback.SeekBeat(b)`、`Playback.SeekSeconds(s)` | 跳到有效谱面位置，进入新一轮运行。跳转前完成所需写入，跳转后重新取得对象。四个加载/暂停生命周期通知中的限制见[回调表](callbacks.md)。 |
| `Auto.On()`、`Auto.Off()` | 切换自动演奏。 |
| `Stats.Score`、`Stats.Combo`、`Stats.Accuracy` | 当前分数、连击与实时准度。分数范围 0～1,000,000，连击为非负 32 位有符号整数，准度是 0～1 的有限数值。直接调整统计不会生成某个音符的判定。 |
| `OnStatsChanged(StatsChangedEvent e)` | `e.Before`、`e.After` 是包含上述三项的只读快照，还可读 `e.Time`、`e.Reason`。处理这一通知时写统计不会递归触发自身。 |
| `Log.Info(text)` | 记录脚本运行信息。 |

## 判定线、音符与区块

| 接口 | 用法 |
| --- | --- |
| `Main.GetLine(index)`、`Main.GetNotes()`、`line.GetNotes()` | 按源编号取线、枚举全谱、枚举该线当前所属音符。[绑定目标和遍历示例](note-selection.md) |
| `n.SourceLine`、`n.SourceIndex`、`n.Parent` | 读源编号或当前父线。脱离父线后 `Parent` 可为空。 |
| `this` | 在已绑定的 `note` 行为方法中取得当前游戏音符，等同于 `OnJudge` 内的 `ctx.Note`。[用 this 操作绑定音符](note-selection.md#用-this-操作已经绑定的音符) |
| `n.Time`、`n.EndTime`、`n.OffsetTime` | 前两项为头、尾时刻；写 `OffsetTime` 相对加载时的原始判定时刻平移，以秒为单位。Hold 头尾一起平移。 |
| `n.Pos` / `n.pos`、`OffsetX`、`OffsetY`、`Width`、`Height` | `Pos` 写绝对坐标，1350×900 逻辑画布中心为原点，右、上为正。`OffsetX/Y` 为切向/法向位移，宽高为倍率。写 `Pos`、`OffsetY`、`OffsetTime` 会脱离判定线和事件。 |
| `n.HookJudged(handler)`、`OnJudged(JudgedEvent e)` | 订阅判定后的结果。快照包括 `e.Note.SourceLine`、`e.Note.SourceIndex`、`e.Note.Time`、`e.Result`、`e.Offset`、`e.AccuracyEligible` 和 `e.Time`。 |
| `n.Resolve(result)`、`n.ResolveNow(result)` | 对一个有效的游戏 Note 提交普通/立即覆写。与 `ctx.Consume()` 的关系、适用版本见[触点判定](judgement.md)。 |
| `Main.GetBlock(id)`、`block.GetLines()`、`block.GetNotes()`、`block.GetNoises()` | 读取已声明对象组与成员快照。可读 `block.Id`、`Name`、`StartBeat`、`EndBeat`。 |
| `Main.GetElement(id).GetBlock(name)`、`Main.ReplaceBlock(target, replacement)` | 从已导入的 Element 取内容副本，向主谱目标 Block 提交结构替换。在原生安全点校验对象、依赖和时间；已经开始的对象不可当作未来对象替换。 |
| `Geometry.SameSide(a, b, origin, angle[, epsilon])` | 三个位置传 `Vec2`，角度用度，返回两点是否在同侧的布尔值。 |

## 控件、触摸和着色

工作台先配置控件和 ID，再用 `UI.Get("title")` 取真实控件。常用属性为 `Text`、`Position`、`Size`、`Rotation`、`Opacity`、`Visible`、`Enabled`、`Parent`、`DragAxis` 和 `DisplayLayer`。顶层控件以画布为基准，子控件的位置相对父窗口。暂停菜单的保留按钮使用独立的状态与操作规则。 [控件显示层](display-layer.md) · [控件事件和拖动](touch.md) · [暂停按钮与备用退出](pause-menu.md)

Note 或 Line 的 `FragmentShader` 绑定在工作台声明的对象片元 ID，赋 `null` 清除。用 `SetShaderUniform(name, value)` 传有限标量、`Vec2` 或四个分量的数值数组；值的形状需匹配已声明的 uniform。对象片元使用当前对象的贴图，`Model`、`Projection`、`Texture` 与 `gl_` 前缀由渲染器保留。

## 文件、资源与宿主支持

- 通过公开成员清单查询、读取和写入判定线，见[受控反射](reflection.md)。
- `File.ReadText/WriteText`、`ReadBase64/WriteBase64`、`Exists`、`List` 和 `Json.Parse` 的声明与玩家授权见[文件权限](files.md)和 [JSON 节点](json.md)。
- `Image`、`AudioClip`、`MediaResult`、`MusicEditContext`、`AudioEditor` 等类型可以出现在语言合约中。资源输入使用谱面内相对路径。解析器可表达 `image("ui/icon.png")`、`Music.Replace(...)`、`clip.Edit(...)`、泛型绑定、`Scope.Line(...)` 以及接受谓词的选择器；能否执行取决于宿主接线。上面的音符筛选示例使用已经有游戏入口的形式。
- 五种类型都可以声明公开通知。`OnJudge` 限定 `note`。定义类型或通过补全插入签名，并不会创建实例、选中音符或订阅整个谱面。现行脚本和已退役语法的替代写法见 [Traverse 与调用补丁](reflection.md)。

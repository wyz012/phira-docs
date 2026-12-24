# V4 成员与方法签名索引

在编辑器中输入对象名和点号，例如 `ctx.Note.`。此页列出这版 Pezeditor 补全器为内置对象提供的成员和重载。表中 `(只读)`、`(无触点时为 null)` 是编辑器提示。判断调用的时机、权限与宿主支持范围，请对照[宿主接口](host.md)、[触点判定](judgement.md)和[回调表](callbacks.md)。

以 `JudgeContext` 为例，`ctx.ResolveNow(result)` 返回可从 `OnJudge` 传出的决策；`ctx.Note.ResolveNow(result)` 返回 `void`。对 `ctx.Point.Position` 取坐标前要先检查 `ctx.Point != null`。

## 谱面与判定

### `Main`

Windows Pezeditor Alpha.35 和 Phira-Pro Android Alpha.17 新增 `Exit`、`Finish`、`Restart`。积木、简写、计分和重试限制见[退出游玩、结束并结算与重新开始](session-pause.md#退出游玩结束并结算与重新开始)。

| 成员 | 补全签名 |
| --- | --- |
| `Exit` | `void Exit()` |
| `Finish` | `void Finish()` |
| `GetBlock` | `Block GetBlock(string id)` |
| `GetElement` | `Element GetElement(string id)` |
| `GetLine` | `Line GetLine(int index)` |
| `GetNotes` | `Note[] GetNotes()` |
| `GetJudgedNotes` | [`Note[] GetJudgedNotes()`](judgement.md#改判与撤销) |
| `Pause` | `void Pause()` |
| [`CallBlock`](layers.md) | `BlockResult CallBlock(Block b, bool notifyParent = false)` |
| [`ReturnToBlock`](layers.md#一次返回指定的-block) | `BlockResult ReturnToBlock()` 或 `BlockResult ReturnToBlock(Block b, bool notifyParent = false)` |
| `QuitBlock` | `BlockResult QuitBlock()` |
| `ReplaceBlock` | `BlockResult ReplaceBlock(Block b)` |
| `ReplaceGroup` | `void ReplaceGroup(Block target, Block source)` |
| [`AddLine`](construction.md) | `Line AddLine()`、`Line AddLine(Line item)` |
| `GetImage` | `ChartImage GetImage(string path)` |
| `CreateChart` | `Block CreateChart(double bpm, string music, ChartImage art)` |
| `CopyChart` | `Block CopyChart()` |
| `GetShader` / `CreateShader` | `Shader GetShader(string id)`、`Shader CreateShader(string id)` |
| `AddShader` | `void AddShader(Shader shader)` |
| `Restart` | `void Restart()` |
| `Resume` | `void Resume()` |

### `Line`

| 成员 | 补全签名 |
| --- | --- |
| `FragmentShader` | `string FragmentShader` |
| `GetNotes` | `Note[] GetNotes()` |
| `Rotation` | `double Rotation` |
| `SetShaderUniform` | `void SetShaderUniform(string name, double value)` |
| 同名重载 | `void SetShaderUniform(string name, Vec2 value)` |
| 同名重载 | `void SetShaderUniform(string name, double[] rgba)` |
| `WorldRotation` | `double WorldRotation (只读)` |

### `Note`

| 成员 | 补全签名 |
| --- | --- |
| `Above` | `bool Above` |
| `EndTime` | `double EndTime (只读)` |
| `FragmentShader` | `string FragmentShader` |
| `Height` | `double Height` |
| `HitEffectScaleX` | [`double HitEffectScaleX`](#打击特效投影) |
| `HitEffectScaleY` | [`double HitEffectScaleY`](#打击特效投影) |
| `HitEffectRotation` | [`double HitEffectRotation`](#打击特效投影) |
| `HookJudged` | `bool HookJudged(string handler)` |
| `OffsetTime` | `double OffsetTime` |
| `OffsetX` | `double OffsetX` |
| `OffsetY` | `double OffsetY` |
| `Parent` | `Line Parent (只读)` |
| `Pos` | `Vec2 Pos` |
| `Resolve` | `void Resolve(JudgeResult result)` |
| `ResolveNow` | `void ResolveNow(JudgeResult result)` |
| `IsJudged` | `bool IsJudged`，只读 |
| `GetJudgement` | `JudgeResult GetJudgement()`，须已终判 |
| `Rejudge` | `void Rejudge(JudgeResult result)` 或 `void Rejudge(JudgeResult result, float offsetMs)` |
| `ResetJudgement` | `void ResetJudgement()`、`void ResetJudgement(Beat atTime)` 或 `void ResetJudgement(Seconds atTime)` |
| `SetShaderUniform` | `void SetShaderUniform(string name, double value)` |
| 同名重载 | `void SetShaderUniform(string name, Vec2 value)` |
| 同名重载 | `void SetShaderUniform(string name, double[] rgba)` |
| `SourceIndex` | `int SourceIndex (只读)` |
| `SourceLine` | `int SourceLine (只读)` |
| `Time` | `double Time (只读)` |
| `Width` | `double Width` |
| `pos` | `Vec2 pos` |

### `Block`

| 成员 | 补全签名 |
| --- | --- |
| `EndBeat` | `double EndBeat (只读)` |
| `GetLines` | `Line[] GetLines()` |
| `GetNoises` | `NoiseArea[] GetNoises()` |
| `GetNotes` | `Note[] GetNotes()` |
| `Id` | `string Id (只读)` |
| `Name` | `string Name (只读)` |
| `StartBeat` | `double StartBeat (只读)` |

### `Element`

| 成员 | 补全签名 |
| --- | --- |
| `GetBlock` | `Block GetBlock(string name)` |

### `JudgeContext`

| 成员 | 补全签名 |
| --- | --- |
| `Consume` | `void Consume()` |
| `ConsumeSlide` | `void ConsumeSlide()` |
| `ConsumeHold` | `void ConsumeHold()` |
| `Dispose` | `void Dispose()` |
| `Note` | `Note Note (只读)` |
| `Point` | `Touch Point (无触点时为 null)` |
| `Reject` | `JudgeDecision Reject()` |
| `Resolve` | `JudgeDecision Resolve(JudgeResult result)` |
| `ResolveNow` | `JudgeDecision ResolveNow(JudgeResult result)` |

### `JudgePoint`

「指定候选」可以提供一个只有下表三项的模拟点。进入 `OnJudge` 的实际触点另见 [Touch](#touch)。没有位置的候选可能返回 `null`。

| 成员 | 补全签名 |
| --- | --- |
| `ClickConsumed` | `bool ClickConsumed (只读)` |
| `SlideConsumed` | `bool SlideConsumed (只读)` |
| `Position` | `Vec2 Position (只读)` |

### `JudgeResult`

| 成员 | 补全签名 |
| --- | --- |
| `Bad` | `JudgeResult Bad` |
| `Good` | `JudgeResult Good` |
| `Miss` | `JudgeResult Miss` |
| `Perfect` | `JudgeResult Perfect` |
| `PerfectPlus` | `JudgeResult PerfectPlus` |
| `RestrictPerfect` | `JudgeResult RestrictPerfect` |

### `JudgedEvent`

| 成员 | 补全签名 |
| --- | --- |
| `AccuracyEligible` | `bool AccuracyEligible (只读)` |
| `Note` | `JudgedNoteSnapshot Note (只读)` |
| `Offset` | `double Offset (只读)` |
| `Result` | `JudgeResult Result (只读)` |
| `Time` | `ChartTime Time (只读)` |

### `JudgedNoteSnapshot`

| 成员 | 补全签名 |
| --- | --- |
| `SourceIndex` | `int SourceIndex (只读)` |
| `SourceLine` | `int SourceLine (只读)` |
| `Time` | `double Time (只读)` |

## 时间、播放与统计

### `Time`

| 成员 | 补全签名 |
| --- | --- |
| `BaseBeat` | `double BaseBeat` |
| `BaseSeconds` | `double BaseSeconds` |
| `Now` | `ChartTime Now (只读)` |
| `Seconds` | `double Seconds` |
| `SecondsAtBeat` | `double SecondsAtBeat(double beat)` |
| `BeatAtSeconds` | `double BeatAtSeconds(double seconds)` |
| `Sleep` | `Task Sleep(number seconds)` |

按[分数拍、秒与定时](time.md)中的变速谱，`Time.SecondsAtBeat(6)` 得到 `4.0`，`Time.BeatAtSeconds(3)` 得到 `5.0`。

### `ChartTime`

| 成员 | 补全签名 |
| --- | --- |
| `Seconds` | `double Seconds (只读)` |

### `Playback`

| 成员 | 补全签名 |
| --- | --- |
| `SeekBeat` | `void SeekBeat(double beat)` |
| `SeekSeconds` | `void SeekSeconds(double seconds)` |

### `Auto`

| 成员 | 补全签名 |
| --- | --- |
| `Off` | `void Off()` |
| `On` | `void On()` |

### `Stats`

普通满分是 1,000,000。脚本写入的 `Stats.Score` 必须是 0 到 4,294,967,295 之间的整数。游戏分数栏、结算页和选谱页的本地记录最多显示 9,999,999。写入 12,345,678 后，脚本仍能读到 12,345,678。分数显示上限不改变准确率和连击数。

含 PCS 的谱面不会把本局成绩写入永久最佳记录或提交到官方榜。结算后点「继续」，选谱详情会暂时显示本局记录。离开详情再打开时，显示的是原来保存的记录。

| 成员 | 补全签名 |
| --- | --- |
| `Accuracy` | `double Accuracy` |
| `Combo` | `int Combo` |
| `Score` | `int Score` |

### `StatsChangedEvent`

| 成员 | 补全签名 |
| --- | --- |
| `After` | `StatsSnapshot After (只读)` |
| `Before` | `StatsSnapshot Before (只读)` |
| `Reason` | `string Reason (只读)` |
| `Time` | `ChartTime Time (只读)` |

### `StatsSnapshot`

| 成员 | 补全签名 |
| --- | --- |
| `Accuracy` | `double Accuracy (只读)` |
| `Combo` | `int Combo (只读)` |
| `Score` | `int Score (只读)` |

### `RunEvent`

| 成员 | 补全签名 |
| --- | --- |
| `Time` | `ChartTime Time (只读)` |

### `FrameEvent`

| 成员 | 补全签名 |
| --- | --- |
| `Time` | `ChartTime Time (只读)` |

### `TimerEvent`

| 成员 | 补全签名 |
| --- | --- |
| `Time` | `ChartTime Time (只读)` |

### `BeatEvent`

| 成员 | 补全签名 |
| --- | --- |
| `FirstBeat` | `int FirstBeat (只读)` |
| `LastBeat` | `int LastBeat (只读)` |
| `Time` | `ChartTime Time (只读)` |

### `SeekEvent`

| 成员 | 补全签名 |
| --- | --- |
| `From` | `ChartTime From (只读)` |
| `Time` | `ChartTime Time (只读)` |
| `To` | `ChartTime To (只读)` |

### `BroadcastDetails`

| 成员 | 补全签名 |
| --- | --- |
| `Data` | `object Data (只读)` |
| `Name` | `string Name (只读)` |
| `SenderId` | `string SenderId (只读)` |

### `Log`

| 成员 | 补全签名 |
| --- | --- |
| `Info` | `void Info(string message)` |

## 控件与触点

### `UI`

| 成员 | 补全签名 |
| --- | --- |
| `Get` | `UIControl Get(string id)` |

### `UIControl`

| 成员 | 补全签名 |
| --- | --- |
| `DisplayLayer` | `double DisplayLayer` |
| `DragAxis` | `DragAxis DragAxis` |
| `Enabled` | `bool Enabled` |
| `Opacity` | `double Opacity` |
| `Parent` | `UIControl Parent (只读)` |
| `Position` | `Vec2 Position` |
| `Rotation` | `double Rotation` |
| `Size` | `Vec2 Size` |
| `Text` | `string Text` |
| `Visible` | `bool Visible` |

### `Window`

| 成员 | 补全签名 |
| --- | --- |
| `Enabled` | `bool Enabled` |
| `Opacity` | `double Opacity` |
| `Parent` | `Window Parent (只读)` |
| `Position` | `Vec2 Position` |
| `Rotation` | `double Rotation` |
| `Size` | `Vec2 Size` |
| `Text` | `string Text` |
| `Visible` | `bool Visible` |

### `Input`

| 成员 | 补全签名 |
| --- | --- |
| `Touches` | `Touch[] Touches (只读)` |
| `RealTouches` | `Touch[] RealTouches (只读)` |
| `VirtualTouches` | `Touch[] VirtualTouches (只读)` |
| `CreateTouch` | `Touch CreateTouch(Vec2 position)` |

### `Judge`

[判定窗口示例](judgement.md#把早按和晚按分开判) · [回溯锁定示例](judgement.md#回到锁定和结算之间)

| 对象 | 成员 | 用法 |
| --- | --- | --- |
| `Judge` | `Mode`、`IsChallenge` | 选择 `JudgeMode.PhiraPro` 或 `JudgeMode.Phigros`，切换课题开关 |
| `Judge` 和 `Note` | `Perfect`、`Good`、`Bad` | 加 `Early` 或 `Late` 指定一侧，单位秒。`Base` 前缀读取基础值 |
| `Judge` | `FlickMinDistance`、`FlickSpeed`、`FlickDirectionThreshold` | 滑动最小位移、速度基准和方向阈值 |
| `Judge` | `FlickRange`、`ResetFlickRange()` | 固定秒数或恢复按 Perfect 计算 |
| `Note` | `GetOffset()`、`GetDistance(point)` | 早负晚正的偏差秒数、沿线横距 |
| `Note` | `CanJudge(point)`、`GetNativeResult(point)` | 用当前触点查询候选，不消耗触点。没有候选时后者为 `null` |


`bool VirtualTouchesEnabled` 控制虚拟触点能否参加音符判定，默认关闭，写入从下一帧生效。创建和控制触点需 `Permission.TouchControl`，操作示例见[触点控制](touch.md)。

### `Touch`

| 成员 | 补全签名 |
| --- | --- |
| `Delta` | `Vec2 Delta (只读)` |
| `Id` | `int Id (只读)` |
| `Phase` | `TouchPhase Phase (只读)` |
| `Position` | `Vec2 Position (只读)` |
| `Velocity` | `Vec2 Velocity (只读)` |
| `Speed` | `double Speed (只读)` |
| `Direction` | `Vec2 Direction (只读)` |
| `IsVirtual` | `bool IsVirtual (只读)` |
| `IsRecycled` | `bool IsRecycled (只读)` |
| `LastState` | `TouchState LastState (只读)` |
| `IsNewFlick` | `bool IsNewFlick (只读)` |
| `IsFlick` | `bool IsFlick (只读)` |
| `IsFlickEnd` | `bool IsFlickEnd (只读)` |
| `ClickConsumed` | `bool ClickConsumed (只读)` |
| `SlideConsumed` | `bool SlideConsumed (只读)` |
| `JudgePosition` | `Vec2 JudgePosition` |
| `JudgeVelocity` | `Vec2 JudgeVelocity` |
| `JudgeDirection` | `Vec2 JudgeDirection` |
| `JudgeSpeed` | `double JudgeSpeed` |
| `ReleaseForJudge` | `void ReleaseForJudge()`，真实手指退出音符判定 |
| `MoveTo` | `void MoveTo(Vec2 position)`，移动虚拟手指 |
| `Release` | `void Release()`，抬起虚拟手指 |
| `Consume` | `void Consume()`，消耗本次点击 |
| `ConsumeSlide` | `void ConsumeSlide()`，消耗滑动 |
| `Dispose` | `void Dispose()`，停止本次接触的音符匹配 |

### `TouchState`

`LastState` 保存取值当时的状态，字段与上表相同，去掉 `IsRecycled`、`LastState` 和全部方法。快照里的判定坐标和速度也只读。

### `TouchEvent`

| 成员 | 补全签名 |
| --- | --- |
| `Target` | `UIControl Target (只读)` |
| `Time` | `ChartTime Time (只读)` |
| `Touch` | `Touch Touch (只读)` |

### `ClickEvent`

| 成员 | 补全签名 |
| --- | --- |
| `Target` | `UIControl Target (只读)` |
| `Time` | `ChartTime Time (只读)` |

### `ChangeEvent<string>`

| 成员 | 补全签名 |
| --- | --- |
| `Target` | `UIControl Target (只读)` |
| `Time` | `ChartTime Time (只读)` |
| `Value` | `string Value (只读)` |

### `TouchPhase`

| 成员 | 补全签名 |
| --- | --- |
| `Cancelled` | `TouchPhase Cancelled` |
| `Ended` | `TouchPhase Ended` |
| `Moved` | `TouchPhase Moved` |
| `Started` | `TouchPhase Started` |
| `Stationary` | `TouchPhase Stationary` |

### `DragAxis`

| 成员 | 补全签名 |
| --- | --- |
| `Both` | `DragAxis Both` |
| `None` | `DragAxis None` |
| `X` | `DragAxis X` |
| `Y` | `DragAxis Y` |

### `Vec2`

| 成员 | 补全签名 |
| --- | --- |
| `X` | `double X` |
| `Y` | `double Y` |

## 文件与 JSON

### `File`

| 成员 | 补全签名 |
| --- | --- |
| `Exists` | `bool Exists(string path)` |
| `List` | `string[] List(string path)` |
| `ReadBase64` | `string ReadBase64(string path)` |
| `ReadText` | `string ReadText(string path)` |
| `WriteBase64` | `void WriteBase64(string path, string base64)` |
| `WriteText` | `void WriteText(string path, string text)` |

### `Json`

| 成员 | 补全签名 |
| --- | --- |
| `Parse` | `JsonObject Parse(string text)` |

### `JsonObject`

用字符串键或数组下标访问一个节点时返回 `JsonObject`，转换与报错规则见 [JSON 节点](json.md)。

| 成员 | 补全签名 |
| --- | --- |
| `ContainsKey` | `bool ContainsKey(string key)` |
| `Count` | `int Count` |
| `Keys` | `string[] Keys` |

## 打击特效投影

在 Windows Pezeditor Alpha.47 的[草稿预览](../editor/script-preview.md#联动谱面预览)中，可以让同一套皮肤的命中特效和粒子沿两个方向分别缩放，再按顺时针角度旋转。`HitEffectScaleX` 和 `HitEffectScaleY` 默认都是 1，取值须大于 0 且不超过 8。`HitEffectRotation` 默认是 0 度，负值表示逆时针。这三项不改变打击音效、分数或判定范围。`Height` 单独调整音符本体高度。

下面的示例用于第 0 条线有至少一颗普通 Tap 的谱面。启动后，第一颗音符高度变为原来的 75%，命中特效横向拉宽、纵向压扁，再逆时针旋转 18 度。

```csharp
plugin Effects {
    override void OnChartStart(RunEvent e) {
        var n = Main.GetLine(0).GetNotes()[0];
        n.Height = 0.75;
        n.HitEffectScaleX = 1.2;
        n.HitEffectScaleY = 0.45;
        n.HitEffectRotation = -18.0;
    }
}
```

Phira-Pro Android Alpha.19 尚不支持这三个投影字段。向使用旧版游戏的玩家发谱时，请另备不依赖这些字段的版本。

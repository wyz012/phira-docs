# Note 音符筛选与绑定

## 指定某条线、某一拍的音符（V4）

想先让一颗音符变宽，可以从[四音练习](flow.md#在画面里把第三颗音符变宽)开始。要在玩家打中某颗音符时收到通知，才需要给这颗音符绑定行为。

在「PCS 源码」里定义一个 `note` 行为。以下回调在绑定音符完成判定后记录它的源编号。

```pcs
note WatchChord {
    override void OnJudged(JudgedEvent e) {
        int index = e.Note.SourceIndex;
        Log.Info("和弦中的音符 {index} 已结算");
    }
}
```

点「更多 → 检查源码」，在「更多 → 实例和输入」选中 `WatchChord`，切到「绑定已有对象」，添加实例。将下面一行粘贴到**绑定目标栏**，点「应用绑定目标」，然后点右上角「保存」。

```text
{Line: 0, JudgeTime: beat(4), MaxMatch: 2}
```

| 字段 | 可填的值 | 匹配规则 |
| --- | --- | --- |
| `Line`（必填） | 从 0 开始的非负整数 | 原谱的判定线编号，0 是第一条线。 |
| `JudgeTime`（必填） | `beat(4)`、`beat(4.5)` 或 `sec(12.345)` | 用原谱 BPM 表换算，与原始音符头的时间比较，容差为 1 微秒。Hold 按头部匹配。 |
| `MaxMatch` | 1～256 的整数，省略为 1 | 多个候选按源顺序取前 N 个。上例最多绑定两个实际音符。 |

字段顺序自由。字段重复、未知字段、缺少必填项或不合法的数值会报错。没有候选时跳过该绑定。绑定后沿用对象身份，修改该音符的判定时间不会把回调移交给另一颗音符。`MaxMatch` 决定创建哪些绑定；真正游戏中哪个触点先试哪个音符，见[触点判定](judgement.md)。

## 用 this 操作已经绑定的音符

在已绑定的 `note` 行为方法里，`this` 是当前这颗音符的 `Note` 句柄。绑定选中多颗音符时，每颗音符有自己的行为实例和 `this`。在 Pezeditor 输入 `this.` 可补全 `Width`、`SourceIndex`、`ResolveNow(...)` 等成员。

```pcs
#request Permission.Score

note FocusNote {
    override void OnScriptRunStart(RunEvent e) {
        this.Width = 1.25;
    }

    override JudgeDecision OnJudge(JudgeContext ctx) {
        Note n = this;
        if (n.SourceIndex == 0) return ctx.Resolve(JudgeResult.Perfect);
        return base.OnJudge(ctx);
    }
}
```

在 `OnJudge` 里，`this` 和 `ctx.Note` 指向同一颗音符。需要查看判定结束时的快照时，用 `OnJudged` 里的 `e.Note`。需要只显式结算这颗音符时，可在持有绑定的方法中调用 `this.ResolveNow(result)`，返回 `void`。要从 `OnJudge` 传回一个决策，写 `return ctx.ResolveNow(result);`。

行为自身的字段可以用裸名，`this.Helper()` 优先调用行为中同名的脚本方法。插件可从 `Main.GetNotes()` 或 `Main.GetLine(0).GetNotes()` 取得音符。使用 `this` 需要含绑定音符句柄的实验性 V4 游戏构建。

## 按条件遍历（V4）

在脚本函数中用 `Main.GetNotes()` 遍历全谱，用 `Main.GetLine(0).GetNotes()` 遍历当前归属于指定线的音符。下面把区间 `[12, 16)` 秒内的音符加宽。包含 12 秒，排除 16 秒。

```pcs
plugin WidenPhrase {
    override void OnScriptRunStart(RunEvent e) {
        foreach (Note n in Main.GetLine(0).GetNotes()) {
            if (n.Time >= 12.0 && n.Time < 16.0) {
                n.Width = 1.25;
            }
        }
    }
}
```

`n.Time`、`n.EndTime` 是当时的头尾谱面秒。要选特定源对象，可比较 `n.SourceLine` 与 `n.SourceIndex`。即使对象后来脱离父线，它仍保留源编号，用全谱枚举可以继续找到它。需要从插件动态订阅时，调用 `n.HookJudged("AfterHit")`，并在**同一实例**声明 `override void AfterHit(JudgedEvent e)`。重复登记同一音符、实例、方法会返回 `false`。重开或跳转后需要重新登记。处理方法取得的是[判定结果快照](members.md#judgedevent)。

## 复用一组源音符（V4）

「Block对象组」可以保存整条源线、个别源音符和噪域。以下是配置中一个块的示例，选第 1 条线（源编号 0）上的第 2、4 个音符。

```json
{"id":"intro","name":"intro","notes":[{"line":0,"indices":[1,3]}],"lines":[],"noise":[]}
```

脚本中用 `Main.GetBlock("intro").GetNotes()` 取成员。Block 保存的是选定的源身份，`range` 只提供时间锚点。若需求是每次按实时条件选择，请在函数中枚举和判断。

## 旧 PCS V1 的 Query 谓词

历史 `Query` 示例和迁移方法见[旧稿迁移](legacy.md#旧-pcs-v1-的-query-谓词)。

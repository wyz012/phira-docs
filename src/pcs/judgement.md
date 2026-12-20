# 触点判定、结果覆写与消费

**选中一个音符、结算这个音符、消耗当前触点，是三件独立的事。** 把 `OnJudge` 写在 `note` 行为中，再把行为[绑定到目标音符](note-selection.md)。普通插件也可以用有效的 Note 句柄提交结果。下表是这一版的作者接口。

在支持该功能的 Phira-Pro 中启用实验性 V4，用本地普通或无重试模式试玩。要让 `OnJudge`、`JudgePriority` 和主动结算生效，源码头声明 `#request Permission.Score`，并让玩家在原生界面批准。[文件头权限](preprocessing.md#权限提示) 自动播放的常规命中使用原生流程；显式调用 Note 方法仍按下表的安全点提交。

在已绑定的 `note` 行为中，`this` 指向当前音符。在 `OnJudge` 中可以用 `this.Width` 或 `ctx.Note.Width` 访问同一属性，判定决策和触点控制仍使用 `ctx`。[当前绑定音符的示例](note-selection.md#用-this-操作已经绑定的音符)

| 写法 | 音符 | 触点 |
| --- | --- | --- |
| `return ctx.Resolve(result);` | 为当前候选音符登记普通覆写，在普通 Perfect 晚侧窗口结束后结算。 | 不自动消费。 |
| `return ctx.ResolveNow(result);` | 显式提交立即结果，在本次可安全提交的位置终结当前音符。 | 不自动消费。 |
| `return ctx.Reject();` | 放过本次候选，音符仍可参加后续判定。不会将它记为 Miss。 | 不自动消费。 |
| `return base.OnJudge(ctx);` | 把原上下文交给同音符的下一位处理者，链末走原生判定。 | 可在委托前显式消费。 |
| `ctx.Consume();` | 本身不命中、删除或计分。 | 标记当前手指已用于点击。后续滑动和持续接触仍可参与判定。 |
| `ctx.ConsumeSlide();` | 保留当前候选的处理方式。 | 阻止这根手指之后再接新的 Drag 或 Flick。点击与长按不受影响。 |
| `ctx.ConsumeHold();` | 不打断已接住的 Hold。 | 清掉当前触点后续的脚本长按候选队列，涉及 Hold 头、Drag 和 Flick。 |
| `ctx.Dispose();` | 本身不改变音符结果。 | 从游戏判定移除这根手指，直到抬起或取消；其他手指照常参与。 |
| `n.Resolve(result);`、`n.ResolveNow(result);` | 在持有有效 Note 的 PCS 函数中提交普通或立即覆写；这两个方法返回 `void`。 | 没有隐含的“当前手指”，不会消耗任何触点。 |

### 谁先收到触点

1. **先选音符。** 匹配器按本次输入、音符类型、时间窗、命中区域和当前状态筛选候选，再按音符的判定优先级从小到大选择。已经最终结算的音符出队。配置里的 `MaxMatch` 只限定哪些音符绑定脚本。
2. **再运行该音符上的处理器。** 同一颗音符绑定多个 `OnJudge` 时，按有效 `Order` 升序、脚本 `#load_order` 升序、最后按稳定注册次序。前一处理器写 `return base.OnJudge(ctx);` 才将当前候选交给下一位；返回 `Resolve`、`ResolveNow` 或 `Reject` 就结束这颗音符的处理链。`Order` 不会让远处的另一颗音符插到当前候选前面。
3. **然后决定哪些候选还能使用这根手指。** 手指还未用于点击时，可以继续尝试同一次按下的下一颗候选。`ctx.Consume()` 结束其后续点击匹配，滑动和持续接触仍然有效；后续处理器可以读取 `ctx.Point.ClickConsumed`。普通 Drag 命中默认保留触点。如果要让后续 Tap、Drag、Flick 和 Hold 的接触检测都跳过这根手指，调用 `ctx.Dispose()`。点击和滑动标记都只跟随本次接触。

### 只消耗滑动

适用于 Pezeditor Windows Alpha.31 与 Phira-Pro Android Alpha.15。假设同一根手指先碰到 Drag A，再划过 Flick B。把下面的脚本只绑定到 A，并批准「判定和分数」。

```pcs
#request Permission.Score

note SlideGate {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        if (ctx.Point == null) return base.OnJudge(ctx);
        ctx.ConsumeSlide();
        return base.OnJudge(ctx);
    }
}
```

A 仍交给下一位处理者或原生规则判定。即使 B 在同一帧出现，这根手指也不能再锁定 B。另一根手指仍可接 B。若把最后一行改成 `return ctx.Reject();`，本次也放过 A。消耗本身不加分，已经锁定或结算的音符保持原结果。

- `ctx.Point.SlideConsumed` 和 `ctx.Point.ClickConsumed` 都只读。检查前先排除 `ctx.Point == null`。标记后重新读 `ctx.Point`，不要沿用之前保存的快照。
- 只调 `ConsumeSlide()` 仍能点 Tap、接 Hold 头和续按。只调 `Consume()` 仍能滑动。两者可一起用，重复调用同一个方法只标记一次。已接住的 Hold 不会因此中断。要连续按也屏蔽，用 `Dispose()`。
- 松手、取消、重新按下、重新开始或跳转时间后，旧触点的标记失效。普通 Drag 不自动消耗滑动。界面和 `Input.Touches` 仍可读到物理触摸。

在「PCS 积木」的源码积木工作台中选中 `OnJudge` 语句，搜索「滑动」。用「消耗滑动」添加操作，用「条件 · 滑动已消耗」读取状态。想检查这一次回调的返回值和消耗标记，可用[脚本预览的试判定](../editor/script-preview.md#试判定)。跨帧匹配和多指游玩需在 Phira-Pro 中验证。

### 设置音符的判定优先级

Drag 和 Hold 默认是 `0`，Tap 是 `1`，Flick 在可参与的匹配阶段默认也是 `1`。只在同一输入阶段有资格竞争的候选之间比较数值。例如，一次点按同时能命中 Hold 和 Tap，默认先试 Hold。单纯按住不动不会因为把 Flick 设成负数就变成一次划动。

```pcs
#request Permission.Score

note EarlierTap {
    override float JudgePriority = -0.5f;
    override JudgeDecision OnJudge(JudgeContext ctx) {
        return base.OnJudge(ctx);
    }
}
```

将这个行为绑定给 Tap，它会排在默认值为 `0` 的候选之前。换成 `0.5f`，就排在默认的 Hold 和 Tap 之间。可写正数、零、负数或科学记数法；初值必须是一个有限数字。每个 `note` 类型最多声明一次。未声明时沿用音符种类的默认值。绑定了多个行为时，按这颗音符的处理器顺序取第一个显式声明的优先级。`JudgePriority` 比较不同音符；`Order` 决定同一颗音符上多个处理器的先后。

### 同优先级的原生规则

默认 Phigros 匹配器先按输入流顺序处理本帧所有新按下，再处理符合划动条件的触点。候选必须先过时间与空间门槛；同优先级下，在保护间隔允许竞争时，空间度量更近的合格头部优先，划动阶段只选 Flick。随后原生状态更新还要处理持续接触。例如，点击匹配和 Drag 的持续检测可以使用同一根手指。

旧 Phira-Pro 匹配器按触点逐个处理，对每个按下或划动机会重新挑候选。普通候选使用综合时间偏差与横向距离的原生权重；相同权重保留先扫描到的普通候选。启用 Drag/Flick 的点击保护时，受保护候选另按时间判断是否拦截早按的 Tap/Hold 头。它沿用自己的保护间隔和原谱遍历次序。切换算法后，空间或时间接近的两个音符可能互换优先级。

在 PCS 判定路径中，本帧有平台触摸事件的手指依输入事件顺序进入，剩余触点按稳定的触点 ID 打破并列。排序依据是原生输入快照；UI 中按钮的创建顺序和 PCS 文件名都不决定手指的先后。

两颗普通候选连优先级、判定时刻和空间距离都相同时，默认匹配器按线序、线内实际音符顺序保留先选中的头判；旧匹配器在综合权重相同时也保留先扫描到的普通候选。纯点击保护候选有自己的规则，两套匹配器在完全同刻且满足保护条件时都可选中后扫描到的保护候选。即使关闭 Drag 的点击保护，只要它满足持续判定的时间窗和命中区域，仍可在按下时与其它候选比较优先级。同一帧内，同一手指与同一 Drag 的组合最多交给脚本一次。

例如，手指 1 点中 Tap A，后面还有同位置的 Tap B 和 Drag C。A 返回 `ctx.ResolveNow(JudgeResult.Good)` 时，B 仍有机会使用这次点击。A 先调用 `ctx.Consume()` 时，B 无法再用这个点击，C 仍可使用持续接触，此后划动还可以触发 Flick。A 先调用 `ctx.Dispose()` 时，B、C 都要等其它可用触点。手指 2 始终独立。

如果整条处理链都委托给原生判定，成功的普通 Tap、Hold 头、Flick 或点击保护会按照相应匹配器的规则结束这次匹配阶段。PCS 路径中的原生 Drag 默认放过触点。判定中的 `ctx.Dispose()` 只作用于玩法输入；UI 的 `Input.Touches` 仍表示物理触摸快照。

### 普通 Perfect 的结算时间

“大 P”在这个接口中指**普通 Perfect**。宿主按当前算法、速度和判定配置使用实际的晚侧界限。Perfect+ 的精判窗口、课题大 P 的资格以及早侧窗宽都不能拿来当这个截止点。

在同一谱面时钟上，晚侧界限为 `音符判定时刻 + (普通 Perfect 晚侧窗宽 + 晚侧补偿) × 速度`。Phigros 使用开边界，到达界限就可以结算；旧 Phira-Pro 使用闭边界，恰好等于界限仍在窗内，要等到下一次超出界限。实际窗口使用当前有效设置，包括该算法已经启用的补偿。

例如，假设某个音符在 10.000 秒，当前配置下其普通 Perfect 晚侧窗口在 10.080 秒结束。9.900 秒调用 `Resolve(Good)`，10.020 秒再调用 `Resolve(Perfect)`，窗口结束时只提交最后的 `Perfect`。如果 10.040 秒显式调用 `ResolveNow(Bad)`，立即结果在当前安全点终结音符，先前待办取消。这个例子中的 80 毫秒只用来说明先后关系。

| 提交时机 | 普通 `Resolve` | 显式 `ResolveNow` |
| --- | --- | --- |
| 在窗口开始前，或仍在普通 Perfect 窗内 | 暂存并保留该音符，原生判定不会抢先结算它 | 在本次安全点结算 |
| 已越过普通 Perfect 的晚侧边界 | 在本次安全点结算 | 在本次安全点结算 |
| 同音符已有普通待办 | 更新待办结果 | 取消待办并结算一次 |

实际生效发生在游戏处理判定的安全点。等待期间不发最终 `AfterJudge`，也不提前加分或连击。每个音符只允许一个最终结果；重开或跳转进入新运行代后，旧请求与旧句柄不能结算新运行代的音符。

### 让 Drag 通过，或只让一个音符命中

以下处理器只绑定给想允许共享触点的音符。它决定当前结果，保留触点继续尝试后面候选的机会。

```pcs
#request Permission.Score

note ShareContact {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        if (ctx.Point == null) return base.OnJudge(ctx);
        return ctx.Resolve(JudgeResult.Perfect);
    }
}
```

以下写法标记点击已用，并立即结算当前音符，允许这根手指继续滑动。将 `ctx.Consume();` 换成 `ctx.Dispose();` 就能屏蔽这次接触剩余的全部玩法判定。若要把点击用掉并跳过当前音符，可以在 `ctx.Consume();` 后返回 `ctx.Reject()`。

```pcs
#request Permission.Score

note ClickOnly {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        if (ctx.Point == null) return base.OnJudge(ctx);
        ctx.Consume();
        return ctx.ResolveNow(JudgeResult.Perfect);
    }
}
```

在定时器或其他方法中，直接操作已经取得的 Note。例如下面的例子只选择源线 0 的第一个源音符。调用的是 `void` 方法，不需要伪造 `JudgeContext`。

```pcs
#request Permission.Score

plugin ScheduledResult {
    at beat(2) override void SetResult(TimerEvent e) {
        foreach (Note n in Main.GetLine(0).GetNotes()) {
            if (n.SourceIndex == 0) {
                n.Resolve(JudgeResult.Good);
                break;
            }
        }
    }
}
```

在普通 Tap/Drag 上，“消耗音符”表示这个音符已经完成，之后不会重复参加判定。对 Hold 显式给出最终结果会结束整颗 Hold。启用头尾分别计分时，已记过头判只补尾判；头尾都待判时将该结果用于两个计分位置。希望继续执行原生头部、持续与尾部流程时，使用 `base.OnJudge(ctx)`。

两个触点方法都可重复调用。回调报错时，宿主放弃这个候选里暂存的触点和结果改动，回退原生判定。键盘候选的 `ctx.Point` 为 `null`，对虚拟键盘槽的消费或禁用限于该帧。玩家点击 UI 按钮产生的 `TouchEvent` 可查 [UI 触点和拖动](touch.md)。

## 改判与撤销

适用于 Windows Pezeditor Alpha.36 和 Android Phira-Pro Alpha.18 的普通 PCS。用 `Main.GetJudgedNotes()` 按本局结算先后取得已判音符。假音符、仅预约判定的音符和还没结束的 Hold 不在其中。数组是取用时的快照，修改数组不会改分。要看最新顺序，再取一次。

例如，在一个按钮里把最近完成的一颗 Miss 改为 Good。谱面需要声明相应权限，玩家也要在操作发生时仍然批准。请把按钮绑定到这段行为。

```pcs
#request Permission.UI
#request Permission.Score
Button FixLast {
    override OnPress {
        var notes = Main.GetJudgedNotes();
        if (notes.Length > 0) {
            var n = notes[notes.Length - 1];
            if (n.IsJudged && n.GetJudgement() == JudgeResult.Miss) {
                n.Rejudge(JudgeResult.Good);
            }
        }
    }
}
```

在普通音符列表里，先看 `n.IsJudged` 再读 `n.GetJudgement()`。直接读还没完成的音符会报错。不同线上的第 0 颗音符是不同对象。要操作指定音符，可以从对应的线取得它。首次指定判定仍用 `Resolve` 或 `ResolveNow`。

| 想做什么 | 写法和效果 |
| --- | --- |
| 改判并保留原先的有效偏差 | `n.Rejudge(JudgeResult.Perfect)`。原来没有偏差时按 0 处理。Miss 不分早晚。 |
| 同时指定偏差 | `n.Rejudge(JudgeResult.Good, offsetMs = -25)`。负数为早，正数为晚，单位毫秒。偏差不会改变指定的等级。 |
| 不移动音符，撤销这次判定 | `n.ResetJudgement()`。还在判定窗内就可以重打，错过后正常记 Miss。调用时已经过窗就从本局有效总数里排除，曲尾和 `Main.Finish()` 都不会再补这个 Miss。 |
| 在指定时刻重打 | `n.ResetJudgement(beat(24))` 或 `n.ResetJudgement(atTime = sec(12.5))`。这是绝对拍点或秒数。也可以把已排除的音符放回有效总数。新时间已过窗或超出谱面会报错，原判定保留。 |

改判保留原先的结算位置，重新计算分数、准确率、连击和最大连击。撤销后再次打中，才会按新顺序登记。重算不会重播打击音或再次触发旧的 `AfterJudge`。例如 40 颗计分音符中有一颗已过窗的 Miss，撤销它后已判 39 颗、有效总数 39，谱面原来的 40 颗音符仍在。

如果再给它指定一个可打的未来时间，有效总数就回到 40。此时调用 [`Main.Finish()`](session-pause.md#退出游玩结束并结算与重新开始)，尚未重打的这颗会在结算中补一次 Miss。补记只影响结算统计，不会触发新的判定回调，也不会打断结束前的连击。全部计分音符都被排除时得分为 0。

### 读取已判数量和指定音符

如果每帧只关心已判数量或其中一颗，可以直接取长度或下标。先检查池中有音符，再读第一颗。下标从 0 开始，顺序按实际结算时间排列。

```pcs
int count = Main.GetJudgedNotes().Length;
if (count > 0) {
    var first = Main.GetJudgedNotes()[0];
    int source = first.SourceIndex;
}
```

从 Windows Pezeditor Alpha.43 的脚本预览和 Android Phira-Pro Alpha.19 起，直接取长度或固定下标时，运行器可以省去整份数组的构造。数组越界仍会报错。不同判定线可能有相同的 `SourceIndex`，需要操作音符时请保留音符对象。

### 同一批音符，读一次就够了

比如要比较最早和最近判完的两颗音符，可以把它们从同一份数组里取出来。只有一颗时，首尾就是同一颗。

```pcs
var notes = Main.GetJudgedNotes();
if (notes.Length > 0) {
    var first = notes[0];
    var last = notes[notes.Length - 1];
}
```

假设先打中 A，再打中 B，保存的 `notes` 里就是 A、B。撤销 A 的判定并重新打中后，原数组仍是 A、B，再调一次 `Main.GetJudgedNotes()` 才会得到 B、A。

数组记住的是**哪些音符、什么顺序**。里面的 `Note` 仍指向本局那颗音符。想比较改判前后的档位，要在改判前单独存下 `first.GetJudgement()` 的结果。脚本跳转后请重新查询，旧对象已经失效。

从 Windows Pezeditor Alpha.49 的脚本预览和 Android Phira-Pro Alpha.20 起，如果上一份数组已经用完，下一次读取可以复用它占用的内存。保留两份数组时，两份仍各自独立。`foreach` 每次都要执行循环体，大谱上别在每一帧遍历全部已判音符。只想响应新判定时，用 `AfterJudge`。

## 跳回判定发生前

脚本用 `Playback.SeekSeconds(10.05)` 或 `Playback.SeekBeat(...)` 往回跳时，按判定实际发生的谱面时间截断记录。**落点当时已经生效的结果保留。** 以从 15 秒回到 10.05 秒、目标音符在 10 秒为例。

| 回跳前 | 回到 10.05 秒后 |
| --- | --- |
| 5 秒已经打中，10 秒又打中 | 两次成绩都保留，不能重复计分。 |
| 目标在 10.07 秒才打中，或后来才 Miss | 撤回目标的判定，保留 5 秒的成绩。仍在判定窗内时，可以重新按下。没打中就按正常规则判一次 Miss。 |
| 目标在 10 秒判为 Good，12 秒才改成 Perfect | 恢复 Good。之前那次改判不会在再次经过 12 秒时自动补做。 |

恰好跳到实际命中的时刻会保留这次判定，跳到它之前才撤回。提前打中的音符也遵守这条规则。改判时填写的偏差不会改变判定生效时刻。

回溯撤回未来判定不会扣有效总数。只有主动撤销过窗音符才会排除它。若跳回主动撤销或重新安排时间之前，音符也会恢复当时的判定和时间。跳转后请重新取得音符，不要沿用旧的引用、触点或等待任务。重开清空本局记录。

编辑器普通时间轴用于试听，画面里的进度不能当作手打成绩。联调时的回放另有自己的记录。要在桌面上核对脚本跳转，请用[脚本预览](../editor/script-preview.md#核对已判音符和回溯)。

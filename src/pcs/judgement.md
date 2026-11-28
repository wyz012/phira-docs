# 触点判定、结果覆写与消费

**选中一个音符、结算这个音符、消耗当前触点，是三件独立的事。** 把 `OnJudge` 写在 `note` 行为中，再把行为[绑定到目标音符](note-selection.md)。普通插件也可以用有效的 Note 句柄提交结果。下表是这一版的作者接口。

运行这些覆写需要含 PCS 触点判定接线的 Phira-Pro，并启用实验性 V4。上一版「PCS公开回调与编辑器诊断」只提供了 `OnJudge` 语法与补全。Pezeditor 本地预览不执行谱面判定脚本。

| 写法 | 音符 | 触点 |
| --- | --- | --- |
| `return ctx.Resolve(result);` | 为当前候选音符登记普通覆写，在普通 Perfect 晚侧窗口结束后结算。 | 不自动消费。 |
| `return ctx.ResolveNow(result);` | 显式提交立即结果，在本次可安全提交的位置终结当前音符。 | 不自动消费。 |
| `return ctx.Reject();` | 放过本次候选，音符仍可参加后续判定。不会将它记为 Miss。 | 不自动消费。 |
| `return base.OnJudge(ctx);` | 把原上下文交给同音符的下一位处理者，链末走原生判定。 | 可在委托前显式消费。 |
| `ctx.Consume();` | 本身不命中、删除或计分。 | 请求消耗当前触点机会；不影响其他手指。 |
| `n.Resolve(result);`、`n.ResolveNow(result);` | 在持有有效 Note 的 PCS 函数中提交普通或立即覆写；这两个方法返回 `void`。 | 没有隐含的“当前手指”，不会消耗任何触点。 |

### 谁先收到触点

1. **先选音符。** 原生匹配器按本帧输入、音符类型、时间窗、命中区域和当前状态筛选候选。已经最终结算的音符出队。配置里的 `MaxMatch` 只限定哪些音符绑定脚本。
2. **再运行该音符上的处理器。** 同一颗音符绑定多个 `OnJudge` 时，按有效 `Order` 升序、脚本 `#load_order` 升序、最后按稳定注册次序。前一处理器写 `return base.OnJudge(ctx);` 才将当前候选交给下一位；返回 `Resolve`、`ResolveNow` 或 `Reject` 就结束这颗音符的处理链。`Order` 不会让远处的另一颗音符插到当前候选前面。
3. **然后决定是否尝试下一颗。** 有效决策未消费触点时，同一次匹配可以尝试下一颗尚未访问的候选。显式调用 `ctx.Consume()` 后，本帧这根手指不再进入后面的候选和匹配阶段；另一根手指照常参与。下一帧仍按物理状态识别持续接触，不会凭空生成新按下。Drag 的普通命中默认允许触点继续传递。

默认 Phigros 匹配器先按输入流顺序处理本帧所有新按下，再处理符合划动条件的触点。按下阶段会考虑 Tap/Hold 头和已启用保护的 Drag/Flick。候选必须先过时间与空间门槛；在保护间隔允许竞争时，空间度量更近的合格头部优先，划动阶段只选 Flick。随后各音符的原生状态依 Tap、Drag、Hold、Flick 顺序更新。这是两个不同阶段，例如不能从更新顺序推断任何 Tap 都必然抢在任何 Drag 前面。

旧 Phira-Pro 匹配器按触点逐个处理，对每个按下或划动机会重新挑候选。普通候选使用综合时间偏差与横向距离的原生权重；相同权重保留先扫描到的普通候选。启用 Drag/Flick 的点击保护时，受保护候选另按时间判断是否拦截早按的 Tap/Hold 头。它沿用自己的保护间隔和原谱遍历次序。切换算法后，空间或时间接近的两个音符可能互换优先级。

在 PCS 判定路径中，本帧有平台触摸事件的手指依输入事件顺序进入，剩余触点按稳定的触点 ID 打破并列。排序依据是原生输入快照；UI 中按钮的创建顺序和 PCS 文件名都不决定手指的先后。

假设匹配器已经为手指 1 选出候选 A，之后还有合格候选 B。若 A 返回 `ctx.ResolveNow(JudgeResult.Good)`，A 当帧结算一次，B 仍有机会收到手指 1。若 A 先 `ctx.Consume()` 再返回同一结果，B 不能再使用这次触点。两种写法都不妨碍手指 2 命中 B。单纯返回 `ctx.Reject()` 时，A 保持未完成，B 仍可接受匹配。

如果整条处理链都委托给原生判定，成功的普通 Tap、Hold 头、Flick 或点击保护会按照相应匹配器的规则结束这次匹配阶段。PCS 路径中的原生 Drag 默认放过触点。想把本帧这根手指的后续机会也一并消耗，需要显式调用 `ctx.Consume()`。

### 普通 Perfect 的结算时间

“大 P”在这个接口中指**普通 Perfect**。宿主按当前算法、速度和判定配置使用实际的晚侧界限。Perfect+ 的精判窗口、课题大 P 的资格以及早侧窗宽都不能拿来当这个截止点。

在同一谱面时钟上，晚侧界限为 `音符判定时刻 + (普通 Perfect 晚侧窗宽 + 晚侧补偿) × 速度`。Phigros 使用开边界，到达界限就可以结算；旧 Phira-Pro 使用闭边界，恰好等于界限仍在窗内，要等到下一次超出界限。实际窗口使用当前有效设置，包括该算法已经启用的补偿。

例如，假设某个音符在 10.000 秒，当前配置下其普通 Perfect 晚侧窗口在 10.080 秒结束。9.900 秒调用 `Resolve(Good)`，10.020 秒再调用 `Resolve(Perfect)`，窗口结束时只提交最后的 `Perfect`。如果 10.040 秒显式调用 `ResolveNow(Bad)`，立即结果在当前安全点终结音符，先前待办取消。这个例子中的 80 毫秒只用来说明先后关系。

| 提交时机 | 普通 `Resolve` | 显式 `ResolveNow` |
| --- | --- | --- |
| 在窗口开始前，或仍在普通 Perfect 窗内 | 暂存并保留该音符，原生判定不会抢先结算它 | 在本次安全点结算 |
| 已越过普通 Perfect 的晚侧边界 | 在本次安全点结算 | 在本次安全点结算 |
| 同音符已有普通待办 | 更新待办结果 | 取消待办并结算一次 |

实际生效发生在游戏处理判定的安全点。等待期间不发最终 `OnJudged`，也不提前加分或连击。每个音符只允许一个最终结果；重开或跳转进入新运行代后，旧请求与旧句柄不能结算新运行代的音符。

### 让 Drag 通过，或只让一个音符命中

以下处理器只绑定给想允许共享触点的音符。它决定当前结果，保留触点继续尝试后面候选的机会。

```pcs
note ShareContact {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        if (ctx.Point == null) return base.OnJudge(ctx);
        return ctx.Resolve(JudgeResult.Perfect);
    }
}
```

以下写法同时完成两个动作：消耗触点机会，并立即结算音符。若只想消耗触点而放过该音符，可以在 `ctx.Consume();` 后返回 `ctx.Reject()`。

```pcs
note ExclusiveHit {
    override JudgeDecision OnJudge(JudgeContext ctx) {
        if (ctx.Point == null) return base.OnJudge(ctx);
        ctx.Consume();
        return ctx.ResolveNow(JudgeResult.Perfect);
    }
}
```

在定时器或其他方法中，直接操作已经取得的 Note。例如下面的例子只选择源线 0 的第一个源音符。调用的是 `void` 方法，不需要伪造 `JudgeContext`。

```pcs
plugin ScheduledResult {
    at beat(2) void SetResult(TimerEvent e) {
        foreach (Note n in Main.GetLine(0).GetNotes()) {
            if (n.SourceIndex == 0) {
                n.Resolve(JudgeResult.Good);
                break;
            }
        }
    }
}
```

在普通 Tap/Drag 上，“消耗音符”表示这个音符已经完成，之后不会重复参加判定。对 Hold 显式给出最终结果会结束整颗 Hold；希望继续执行原生头部、持续与尾部流程时，使用 `base.OnJudge(ctx)`。消耗一次触点机会不会制造一次物理抬手。玩家点在一个 UI 按钮上产生的 `TouchEvent` 与音符的 `JudgeContext` 属于不同事件。[UI 触点和拖动](touch.md)

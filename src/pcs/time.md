# 分数拍、秒与定时

`at beat(6)` 指定在第 6 拍执行回调。用下面的代码替换 `Lesson`，点「运行草稿」，在底部「脚本预览」中点「播放」。到第 6 拍时，「输出」里会出现 `进入乐句`。

```pcs
plugin Lesson {
    at beat(6) override void Enter(TimerEvent e) {
        Log.Info("进入乐句");
    }
}
```

[四音练习谱](../editor/examples/four-notes.pez)的速度是 120 BPM，每拍半秒，第 6 拍落在第 3 秒。`Enter` 是自定义的方法名，`TimerEvent e` 接收定时通知。定时器不能使用 `OnBeat` 等[已登记的回调名](callbacks.md#回调表)，也不能添加 `[Priority(...)]`。

如果改成 `at second(6)`，日志要到第 6 秒才出现。`second(6)` 也可以写成 `sec(6)`。

| 想让动作发生在 | 写法 | 改 BPM 后 |
| --- | --- | --- |
| 音乐走到第 6 拍 | `at beat(6)` | 跟着这一拍移动 |
| 音乐走到第 6 秒 | `at second(6)` | 仍在第 6 秒 |
| 上一句执行一会儿之后 | `await Time.Sleep(0.25);` | 等待四分之一秒，写在能等待的 `Task` 方法内 |

变速谱要分段算。例如前 4 拍是 120 BPM，从第 4 拍起改为 60 BPM。前 4 拍用 2 秒，后 2 拍也用 2 秒，第 6 拍便落在第 4 秒。下文的混合区间沿用这张变速谱。

## 三分之二拍与重复次数

整数相除保留精确分数。`var p = 2/3;` 之后，`beat(p)`、`beat(4/6)` 和 `beat(0, 2, 3)` 都指向三分之二拍。`1/10 + 2/10 == 3/10` 成立。编写分数拍时可以直接输入分子和分母，游戏在调度播放时才投影到媒体时钟的精度。

| 写法 | 结果 |
| --- | --- |
| `var p = 3/2;` | 保留精确分数 `3/2`。把 `p` 传给 `beat(p)` 得到一拍半。 |
| `int n = 2/3;` | `1`。赋给整数时按最近整数取整。 |
| `int a = 1/2;`、`int b = -1/2;` | 分别是 `1`、`-1`。恰在中间时向远离零的方向取整。 |
| 把 `2/3` 接到「重复指定次数」的次数槽 | 重复 1 次。该槽要求整数。 |

传给 `int` 参数、从 `int` 方法返回、写入 `int[]` 元素时也按这条规则转换。浮点数进入整数位置采用相同的舍入方向。分母为零或转换结果超出可表示范围时会报错。

## 从第 6 拍到第 8 秒

`seconds(beat(6), 8)` 的起点固定在第 6 拍，终点固定在第 8 秒。`seconds` 中的裸数字按秒解释，`beats` 中的裸数字按拍解释。带单位的时间点保留原本的含义，两端按这张谱的原始分段 BPM 换算。可以用 `Time.Now in seconds(beat(6), 8)` 判断当前是否处于这个区间。

仍用上面的变速谱。所有区间都包含起点、排除终点。

| 表达式 | 在这张谱上的结果 |
| --- | --- |
| `beats(second(3), 8)` | 第 3 秒对应第 5 拍，覆盖第 `[5, 8)` 拍。 |
| `seconds(beat(6), 8)` | 第 6 拍对应第 4 秒，覆盖第 `[4, 8)` 秒。到第 8 秒已离开区间。 |
| `seconds(beat(6), second(4))` | 两端都在第 4 秒，得到空区间。 |
| `seconds(beat(6), second(3))` | 起点在第 4 秒，晚于第 3 秒的终点，区间反向。 |

遇到反向区间，先核对谱面的 BPM 变更点，再核对两个端点的单位。Pezeditor 能静态确定端点时，会定位到参数并显示换算值。使用运行时变量的区间由 Phira-Pro 在取得实际值时检查。

## 同一拍有两个回调

在 120 BPM 的练习谱里，第 2 拍和第 1 秒重合。下面的 A 和 B 同时触发。A 打印 `A1` 后等待 0.25 秒，再打印 `A2`。B 只打印 `B1`。

从头播放到 1.5 秒，比较两种写法的日志顺序。

```pcs
plugin Lesson {
    at beat(2) override Task A(TimerEvent e) {
        Log.Info("A1");
        await Time.Sleep(0.25);
        Log.Info("A2");
    }
    at second(1) override void B(TimerEvent e) {
        Log.Info("B1");
    }
}
```

- `override Task` 输出 `A1 → B1 → A2`。A 等待时，B 可以继续执行。
- 把 A 的声明改为 `at beat(2) override async Task A(TimerEvent e)`，输出变为 `A1 → A2 → B1`。同批排在 A 后面的 B 会等 A 完成。

两种写法都能使用 `await`。等待期间音乐继续，其他预定时刻的定时器仍可派发。

## 为什么等待语句会报错

Pezeditor Alpha .90 和 Phira-Pro Alpha .47 会检查等待语句所在的函数。读到等待相关的错误时，先检查返回类型、`await` 和时长这三处。

| 写法 | 原因 | 改法 |
| --- | --- | --- |
| `override void OnChartStart { await Time.Sleep(1); }` | `void` 表示这个回调同步结束 | 把这里的 `void` 改为 `Task` |
| `Time.Sleep(1);` | 缺少 `await` | 在允许等待的回调中写 `await Time.Sleep(1);` |
| `await Time.Sleep();` | 缺少等待时长 | 传入秒数，例如 `await Time.Sleep(0.25);` |

判断回调能否等待时，先找到这条 `await` 所在的函数。下面的 `await` 在匿名函数 `fn` 内。外层回调只创建了 `fn`，没有调用它，所以开场时立即输出 `ready`。省略外层的 `void` 也不会把它推断成 `Task`。

```pcs
plugin Lesson {
    override void OnChartStart {
        var fn = async () => { await Time.Sleep(0.05); };
        Log.Info("ready");
    }
}
```

反过来，即使外层写了 `Task`，内层匿名函数要等待也得写 `async`。`OnJudge` 等必须当场返回结果的回调不能等待，详见[回调签名](callbacks.md)。

拍与秒的显式换算见 [`Time` 成员](members.md#time)，整拍和跳转通知分别见 [`OnBeat` 与 `OnChartSeek`](callbacks.md#整拍跳转与广播)。同刻分批和排序见[回调等待规则](callbacks.md#同次派发和等待)。

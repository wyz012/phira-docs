# 判断和循环 {#判断和循环数一数谱面上的音符}

下面四个练习可以直接改代码，点「编译运行」查看结果。每段代码独立运行，不需要加载谱面。

## 用 if 选择一条消息

先运行一次，再把 `count` 改成 0。每次只有一个分支输出文字。

```pcs-run
int count = 4;
if (count == 0) {
    Log.Info("空线");
} else {
    Log.Info("共 {count} 个音符");
}
```

## 用 for 累加

`i` 从 1 走到 4，`total` 依次变成 1、3、6、10。把日志移到花括号内，可以看到每一轮的结果。

```pcs-run
int total = 0;
for (int i = 1; i <= 4; i++) {
    total += i;
}
Log.Info(total);
```

## 用 while 倒数

先输出剩余次数，再减 1。把初值改成 0 时，循环体一次也不会执行。

```pcs-run
int left = 3;
while (left > 0) {
    Log.Info(left);
    left--;
}
```

## 用 foreach 逐个读取

数组有三个元素，输出就有三行。给数组末尾加一个 `8`，再运行一次。

```pcs-run
int[] marks = [2, 4, 6];
foreach (var n in marks) {
    Log.Info("第 {n} 拍");
}
```

## 空线也能安全读取

接下来的例子需要加载[四音练习谱](../editor/workflow.md)。它的 4 颗音符都放在第 0 条判定线上。下面先读出这条线的音符数量，再取第一颗的编号。

```pcs
plugin Lesson {
    override void OnChartStart(RunEvent e) {
        var notes = Main.GetLine(0).GetNotes();
        int count = notes.Length;
        if (count == 0) {
            Log.Info("这条线还没有音符");
        } else {
            var first = notes[0];
            var id = first.SourceIndex;
            Log.Info("共 {count} 颗，第一颗的编号是 {id}");
        }
    }
}
```

[下载四音练习谱](../editor/examples/four-notes.pez)并[导入桌面版](../editor/projects.md#导入已有谱面)。谱里已经有上面的脚本。点「PCS 源码 → 运行草稿」，输出为 `共 4 颗，第一颗的编号是 0`。

`Main.GetLine(0)` 取第 0 条判定线，`GetNotes()` 返回这条线上的音符数组。`notes.Length` 是数组的长度。下标从 0 开始，所以这 4 颗音符依次是 `notes[0]` 到 `notes[3]`。

如果这条线存在但还没放音符，直接读 `notes[0]` 就会越界。这里用 `if (count == 0)` 判断数量是否为零。空线只打印 `这条线还没有音符`，有音符才进入 `else` 分支读取第一颗。

`SourceIndex` 是音符在原判定线上的编号。筛选后，数组里的第一颗可能是原来的第八颗。跨线查找还要核对线号，见[选取指定音符](note-selection.md)。

## 用 switch 切换菜单页 {#switch}

假设主界面是第 0 页，第 1、2 页都打开选曲。把下面的脚本放进空白 PCS，给 `SwitchDemo` 添加启动实例，运行草稿。输出里会先出现 `menu songs 1`，然后是 `story`。

```csharp
enum Menu { Home, Songs, Story = 6 }
namespace Global { int MenuID = 1; }
plugin SwitchDemo {
    int calls = 0;
    int Page() {
        calls++;
        return Global.MenuID;
    }
    override OnChartStart {
        string title = "none";
        switch (Page()) {
            case 0:
                title = "home";
                break;
            case 1:
            case 2:
                title = "songs";
                break;
            default:
                title = "other";
                break;
        }
        Log.Info("menu {title} {calls}");
        Menu page = Menu.Story;
        switch (page) {
            case Menu.Story:
                Log.Info("story");
                break;
            default:
                return;
        }
    }
}
```

试着把 `MenuID` 改成 `0` 或 `9` 再运行。第一行会变成 `menu home 1` 或 `menu other 1`。最后的 `1` 是调用次数。即使有很多个分支，`Page()` 也只算一次。

- `case 1:` 和 `case 2:` 连着写，共用下面的一组动作。都没匹配时走 `default:`。不写默认分支也可以。
- `break;` 离开最近的一层 `switch` 或循环。循环里的 `switch` 可以用 `continue;` 直接开始下一轮循环。`return;` 会离开整个方法。
- 每组动作都要明确结束。忘记写 `break;` 时，编辑器会在下一处标签或右花括号报错，先回头看上一组的最后一行。
- 标签可用整数、无插值的字符串、布尔值或同一枚举的成员。第二个 `switch` 比较的是 `Menu`，要写 `case Menu.Story:`，即使它的编号是 6 也不能写 `case 6:`。

在桌面端打开「PCS 积木 → 流程控制」，拖入「按值选择」，填入要判断的值，再把「匹配」和「其他情况」放进去。每组动作末尾会自动补上退出分支的语句。让前一个匹配块留空，两个值就能共用后一组动作。

桌面编辑器 Alpha.62 和 Phira-Pro Alpha.29 起可用。

## 用 foreach 遍历音符 {#每颗音符都看一遍}

只统计数量用 `.Length`。逐颗读取属性用 `foreach`。

```pcs
plugin Lesson {
    override void OnChartStart(RunEvent e) {
        int count = 0;
        foreach (Note n in Main.GetLine(0).GetNotes()) {
            count += 1;
            var id = n.SourceIndex;
            Log.Info("第 {count} 颗，源编号 {id}");
        }
        Log.Info("一共 {count} 颗");
    }
}
```

循环里的 `n` 依次指向每一颗音符。每处理一颗，`count` 加一，同时打印它的源编号。最后一行在循环外，只打印一次。空线会跳过循环，直接输出 `一共 0 颗`。

这里数的是音符对象。要看这一局已经完成的判定，请读[已判音符池](judgement.md#读取已判数量和指定音符)。

## 调整第三颗音符的宽度 {#在画面里把第三颗音符变宽}

四音练习谱里，第 3 拍偏右的 Flick 对应 `notes[2]`。把它的 `Width` 设为 `1.5`，其余三颗保留原宽。

```pcs
plugin Lesson {
    override void OnChartStart(RunEvent e) {
        var notes = Main.GetLine(0).GetNotes();
        if (notes.Length >= 3) {
            var targetNote = notes[2];
            targetNote.Width = 1.5;
            Log.Info("第三颗已加宽");
        }
    }
}
```

1. 回到制谱窗口按 F1 打开预览。回到 PCS 窗口点「运行草稿」，确认「输出」有 `第三颗已加宽`。
2. 在底部点「脚本预览 → 权限与输入」，勾上「联动谱面预览」。从头播放到第 3 拍，观察右边滑动音符的宽度。需要慢慢看时可以暂停并步进。
3. 停止后把 `1.5` 改成 `0.75`，重新运行并联动。第一遍是原宽的 1.5 倍，第二遍只有原宽的四分之三。

`notes.Length >= 3` 用来防止音符不足三颗时访问越界。联动预览从 Windows Alpha.47 起可用，点「停止」后显示原谱的宽度。[预览与原谱的区别](../editor/script-preview.md#联动谱面预览)

## 重复固定次数

```pcs
plugin Lesson {
    override void OnChartStart(RunEvent e) {
        for (int i = 1; i <= 3; i++) {
            Log.Info("第 {i} 次");
        }
    }
}
```

`i` 从 1 开始，每轮结束时加一。条件 `i <= 3` 包含 3，所以会打印三次。换成 `i < 3` 就只打印两次。

这三条日志会在同一次回调中连续输出。需要间隔时用[定时和等待](time.md)。循环查询当前时间会耗尽执行预算。

## 零和空值有什么区别

```pcs
plugin Lesson {
    override void OnChartStart(RunEvent e) {
        int? best = 0;
        if (var value = best) {
            Log.Info("已有记录 {value}");
        } else {
            Log.Info("还没有记录");
        }
    }
}
```

第一次看到 `已有记录 0`。把 `0` 换成 `null`，再运行才会显示 `还没有记录`。`if (var value = best)` 只取一次值，取到非空值时给它一个临时名字 `value`，只在这个分支里能用。`false` 和空字符串也都有值。

[方法、参数和返回值](methods.md)

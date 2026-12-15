# 判断和循环，数一数谱面上的音符

这一次读取你谱里的第 0 条判定线。用[四音练习谱](../editor/workflow.md)时，这条线上应有 4 颗音符。也可以用一张只有空线的谱，检查另一条分支。

## 空线也能安全读取

```pcs
plugin Lesson {
    override void OnScriptRunStart(RunEvent e) {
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

[下载这段代码和四颗音符组成的练习谱](../editor/examples/four-notes.pez)，[导入桌面版](../editor/projects.md#导入已有谱面)，打开「PCS 源码」，点「运行草稿」后看「输出」。

在新建的四音练习里，依次放好四颗音符，第一颗的源编号为 0 时，输出是 `共 4 颗，第一颗的编号是 0`。删光这条线上的音符，再运行会看到 `这条线还没有音符`。试完可撤销删除。

把第一行拆成三个动作来看。

1. `Main.GetLine(0)` 找到第 0 条判定线。这里假定这条线存在。
2. `.GetNotes()` 拿到这条线上的音符，放在名为 `notes` 的数组里。数组就像一张按顺序排好的名单。
3. `notes.Length` 是名单的长度。`notes[0]` 取第一项，`notes[1]` 取第二项。有 4 颗时，最后一项是 `notes[3]`。

`if` 问一个能回答「是」或「否」的问题。`count == 0` 用两个等号问「数量等于零吗」。如果是，就运行第一对花括号里的代码。否则，运行 `else` 后面的代码。把 `notes[0]` 放在这里，空名单就不会越界。

> `SourceIndex` 是音符在来源线上的编号。筛选后名单的第 0 项也可能来自原来的第 8 颗。跨线查找时还要认准是哪条线。[选取指定音符](note-selection.md)

## 每颗音符都看一遍

只想知道数量，用 `.Length` 就够了。想看每一颗的编号，再用 `foreach`。

```pcs
plugin Lesson {
    override void OnScriptRunStart(RunEvent e) {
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

每轮，`n` 指向这次拿到的音符。花括号里的两条赋值和一条日志会执行一次。走完全部音符后，最下面的汇总只打印一次。空线会直接打印 `一共 0 颗`。

这里数的是音符对象。要看这一局已经完成的判定，请读[已判音符池](judgement.md#读取已判数量和指定音符)。

## 在画面里把第三颗音符变宽

之前的例子只读数据。现在换成这段，试着改一次玩家能看到的东西。请使用上面的四音练习谱，第三颗是偏右的 Flick。

```pcs
plugin Lesson {
    override void OnScriptRunStart(RunEvent e) {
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

`notes[2]` 为什么取到第三颗？第一颗的下标是 0。这就是条件里先检查至少有三颗的原因。联动从 Windows Alpha.47 起可用。点「停止」后，原谱里的宽度保持不变。[预览与原谱的区别](../editor/script-preview.md#联动谱面预览)

## 重复固定次数

```pcs
plugin Lesson {
    override void OnScriptRunStart(RunEvent e) {
        for (int i = 1; i <= 3; i++) {
            Log.Info("第 {i} 次");
        }
    }
}
```

这一段连续打印第 1、2、3 次。`i = 1` 决定从哪里开始，`i <= 3` 决定什么时候还能继续，`i++` 让每一轮结束后把数字加一。把 `<=` 改成 `<` 就只打印两次。

循环会在同一次回调里接着执行。要让三句话隔一段时间再出现，用[定时和等待](time.md)。不要写一个不停查看当前时间的循环，那会耗尽本次执行的预算。

## 零和空值有什么区别

```pcs
plugin Lesson {
    override void OnScriptRunStart(RunEvent e) {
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

下一课：[用方法把一段代码写一次、用多次](methods.md)。

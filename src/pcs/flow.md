# 判断和循环 {#判断和循环数一数谱面上的音符}

[四音练习谱](../editor/workflow.md)的 4 颗音符都放在第 0 条判定线上。下面先读出这条线的音符数量，再取第一颗的编号。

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

[下载四音练习谱](../editor/examples/four-notes.pez)并[导入桌面版](../editor/projects.md#导入已有谱面)。谱里已经有上面的脚本。点「PCS 源码 → 运行草稿」，输出为 `共 4 颗，第一颗的编号是 0`。

`Main.GetLine(0)` 取第 0 条判定线，`GetNotes()` 返回这条线上的音符数组。`notes.Length` 是数组的长度。下标从 0 开始，所以这 4 颗音符依次是 `notes[0]` 到 `notes[3]`。

如果这条线存在但还没放音符，直接读 `notes[0]` 就会越界。这里用 `if (count == 0)` 判断数量是否为零。空线只打印 `这条线还没有音符`，有音符才进入 `else` 分支读取第一颗。

`SourceIndex` 是音符在原判定线上的编号。筛选后，数组里的第一颗可能是原来的第八颗。跨线查找还要核对线号，见[选取指定音符](note-selection.md)。

## 用 foreach 遍历音符 {#每颗音符都看一遍}

只统计数量用 `.Length`。逐颗读取属性用 `foreach`。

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

循环里的 `n` 依次指向每一颗音符。每处理一颗，`count` 加一，同时打印它的源编号。最后一行在循环外，只打印一次。空线会跳过循环，直接输出 `一共 0 颗`。

这里数的是音符对象。要看这一局已经完成的判定，请读[已判音符池](judgement.md#读取已判数量和指定音符)。

## 调整第三颗音符的宽度 {#在画面里把第三颗音符变宽}

四音练习谱里，第 3 拍偏右的 Flick 对应 `notes[2]`。把它的 `Width` 设为 `1.5`，其余三颗保留原宽。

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

`notes.Length >= 3` 用来防止音符不足三颗时访问越界。联动预览从 Windows Alpha.47 起可用，点「停止」后显示原谱的宽度。[预览与原谱的区别](../editor/script-preview.md#联动谱面预览)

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

`i` 从 1 开始，每轮结束时加一。条件 `i <= 3` 包含 3，所以会打印三次。换成 `i < 3` 就只打印两次。

这三条日志会在同一次回调中连续输出。需要间隔时用[定时和等待](time.md)。循环查询当前时间会耗尽执行预算。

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

[方法、参数和返回值](methods.md)

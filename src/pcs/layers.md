# 从主谱进入另一段谱面

假设选曲菜单在主谱里。玩家点了「练习」，你希望他打完四小节，再回到刚才那一页。先把练习段做成一份能单独编辑的谱面区块，取名 `Verse`。主谱负责进入和返回，练习段可以有自己的 BPM、音乐、按钮和脚本。

## 新建 Verse

1. 在 Windows 编辑器打开主谱，进入「PCS 编辑」，点「谱面区块 (Block)」。有现成的 PEZ 就选「导入…」。从头做一段，点「新建」。
2. 新窗口里先放两颗 Tap，再给判定线加一条移动事件。你可以把它拖到副屏。切回主窗，主谱的选区、撤销记录和没保存的源码都还在。
3. 在子窗口按 Ctrl+S，输入 `Verse`。名字不能和已有区块重复。第一次保存后再按 Ctrl+S 会更新同一项。取消命名会留下草稿，原谱的列表里不会出现空项。
4. 回主窗看区块列表，再保存主谱。要给别人游玩，导出包含素材的 PEZ。子窗显示「已更新原谱」时，修改还在主谱的编辑会话里。

要换主谱，先处理仍开着的子窗口。如果原谱撤销或删除了目标区块，保存会停下来，子窗草稿仍可用。没有音乐的区块用静音计时，最后一个音符或视觉事件结束后再留一秒。填了音乐路径却缺文件时，应把音乐补齐。

## 等练习结束再继续

在主谱的「源码」中创建下面的插件，把 `Menu` 加到开场实例。运行草稿后看「输出」。如果练习段有音乐，打开「区块音乐」并播放。

```pcs
plugin Menu {
    override Task OnChartStart {
        var verse = Main.GetElement("Verse").GetBlock("<Main>");
        Log.Info("开始练习");
        var result = await Main.CallBlock(verse);
        if (result == BlockResult.Completed) { Log.Info("练习结束"); }
        if (result == BlockResult.Quit) { Log.Info("提前返回"); }
        if (result == BlockResult.Busy) { Log.Info("这一帧已切换"); }
    }
}
```

`Verse` 是导入项的名字。`"<Main>"` 指这份区块的整张谱面。直接写 `Main.GetBlock("<Main>")` 会取当前谱自身，递归调用时要留出口。

用积木时，在「流程」里把「调用 Block 并等待返回」接到开场下面，名称填 `Verse`，再接一条日志。想让下面的动作立刻执行，选「调用 Block」。没有 `await` 时，返回值是 `Started` 或 `Busy`。同一帧只接受第一次有效切换。

练习段想提前回去，调用 `Main.QuitBlock()`。根层没有可返回的父谱，直接调用会报错。可以用 `Environment.IsBlock` 判断当前是否在子谱中。退出整局用 `Main.Exit()`。

## 回到哪一秒

子谱自然结束时，没打中的音符按 Miss 计。用 `Main.QuitBlock()` 提前返回时只保留已经结算的成绩。

主谱播到第 2 秒进入练习，练习播放了 8 秒。回来时主谱还在第 2 秒，音乐、画面、控件和变量接着用。进入时还剩 2 秒的等待，回来仍要等 2 秒。你可以对照预览中的三个时钟。

| 读数 | 含义 |
| --- | --- |
| `Time.Seconds` | 当前谱面播放位置，受暂停、倍速和跳转影响 |
| `Time.LocalSeconds`、`Time.LocalDelta` | 所属实例活动了多久、本帧活动了多久。子谱在播放时父层增量为零 |
| `Time.RealSeconds`、`Time.RealDelta` | 从本局开始累计的活动时间和帧差。`Main.Pause()` 时继续，原生暂停菜单和后台不累计。回溯不倒退，重开归零 |

`Playback.SeekSeconds(5)` 按走过的路径跳转。上例会落到练习段第 3 秒。`Playback.SeekBeat` 使用当前层的 BPM。回溯重建普通脚本变量，改走别的路线后，原来那段未来记录会被舍弃。

A 调 B，B 又调 A 时，同时有三个实例。最后一个 A 退出只回到 B。事件的 `SourceDepth` 从 0 起算，`SourceInstance` 用于区分同一张谱的不同实例。最多同时保留 32 层。父层仍能处理上送的更新，写 `Main.CallBlock(verse, notifyParent = false)` 可截断上送。子层的具体按钮、音符和开场回调留在子层。

## 直接切到结尾

若玩家选了另一条结局，后面不再回到菜单，用 `Main.ReplaceBlock(verse)`。旧的返回路径、任务和动画一起结束。已经打出的成绩保留，截去的未结算音符不计入分母。

把开场插件换成下面这段试试。运行后等两秒，播放器会从 `Verse` 第 0 拍继续。练习结束后进入结算。

```pcs
plugin Menu {
    override Task OnChartStart {
        await Time.Sleep(real(2));
        var verse = Main.GetElement("Verse").GetBlock("<Main>");
        Main.ReplaceBlock(verse);
    }
}
```

旧稿里用两份对象组互换内容的 `Main.ReplaceBlock(target, source)` 要改为 `Main.ReplaceGroup(target, source)`。请保留两个参数。

下一步可以试试[脚本添加音符、裁图和动画](construction.md)。

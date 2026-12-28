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

### 分清当前谱、模板和草稿 {#which-block}

在源码页把光标放到变量名后的点号处，按 Ctrl+空格。先看对象从哪里来，再选要做的操作。

| 取得对象的写法 | 可以做什么 |
| --- | --- |
| `Main.GetBlock("<Main>")` | 用 `GetNotes()`、`GetLines()` 查看当前谱。可以修改可写的音符属性，例如 `Width`。取回的数组本身只读。 |
| `Main.GetElement("Verse").GetBlock("<Main>")` | 查看导入的模板。可以读音符的 `SourceIndex` 和 `Time`，不能在模板记录上改宽度或改判。 |
| `Main.CopyChart()` | 得到独立草稿。可用 `AddLine()`、`AddNoiseArea()` [继续组装](construction.md#在空谱里组装下一段)。需要遍历原谱时，在复制前从当前谱读取。 |

`var copy = verse;` 只给同一对象换了一个名字。若 `verse` 是模板，`copy` 也只能读模板记录。

## 回到哪一秒

子谱自然结束时，没打中的音符按 Miss 计。用 `Main.QuitBlock()` 提前返回时只保留已经结算的成绩。

主谱播到第 2 秒进入练习，练习播放了 8 秒。回来时主谱还在第 2 秒，音乐、画面、控件和变量接着用。进入时还剩 2 秒的等待，回来仍要等 2 秒。你可以对照预览中的三个时钟。

| 读数 | 含义 |
| --- | --- |
| `Time.Seconds` | 当前谱面播放位置，受暂停、倍速和跳转影响 |
| `Time.LocalSeconds`、`Time.LocalDelta` | 所属实例活动了多久、本帧活动了多久。子谱在播放时父层增量为零 |
| `Time.RealSeconds`、`Time.RealDelta` | 从本局开始累计的活动时间和帧差。`Main.Pause()` 时继续，原生暂停菜单和后台不累计。回溯不倒退，重开归零 |

`Playback.SeekSeconds(5)` 按走过的路径跳转。上例会落到练习段第 3 秒。`Playback.SeekBeat` 使用当前层的 BPM。回溯重建普通脚本变量，改走别的路线后，原来那段未来记录会被舍弃。

A 调 B，B 又调 A 时，同时有三个实例。最后一个 A 调用 `Main.QuitBlock()` 只回到 B。事件的 `SourceDepth` 从 0 起算，`SourceInstance` 用于区分同一张谱的不同实例。最多同时保留 32 层。

## 只让一个回调穿透子谱

从 Pezeditor Alpha.66、Phira-Pro Alpha.33 起，`Main.CallBlock(verse)` 默认关闭父层回调。以前依赖父层继续接收事件的谱，可以显式传 `notifyParent = true`。如果只想让父层记一次练习进度，就在负责计数的回调上写 `[Global]`。

用下面这个插件替换上面的 `Menu`，保持主谱中已导入的 `Verse`。运行后等练习段播放完，在「输出」查看结果。

```pcs
plugin Menu {
    int frames = 0;

    override Task OnChartStart {
        var verse = Main.GetElement("Verse").GetBlock("<Main>");
        await Main.CallBlock(verse);
        if (frames > 0) { Log.Info("练习段更新过"); }
    }

    [Global]
    override void OnUpdate(FrameEvent e) {
        if (e.SourceDepth > 0) { frames += 1; }
    }
}
```

输出应出现一次「练习段更新过」。删掉 `[Global]` 再运行，这句就消失了。再把调用改成 `await Main.CallBlock(verse, notifyParent = true);`，这句又会出现。

| 写法 | 运行子谱时，父层收到什么 |
| --- | --- |
| 省略参数或传 `false` | 父层普通回调不执行 |
| 传 `true` | 允许向上一层传递能共享的事件。多层调用时，每一层都要打开 |
| 回调上写 `[Global]` | 只有这一个回调能跨过关闭的层。另一个插件的同名回调仍遵守普通规则 |

标签随声明它的实例生效，实例退出或被替换后随即失效。可以和 `[Priority(...)]` 叠放。父层的定时器和动画仍会暂停。

可标注的回调有 `OnUpdate`、`OnBeat`、`OnChartPause`、`OnChartResume`、`OnChartFinish`、`OnChartExit`、`OnKeyDown`、`OnKeyUp`、`OnOptionsChanged` 和 `OnPermissionChanged`。按键仍受 UI 权限限制。开场、具体按钮和音符的专属回调不能标注。

## 一次返回指定的 Block

假设从主菜单进入选曲，再进入练习。只想回到选曲时用 `Main.QuitBlock()`。想从练习直接回到主菜单时，把下面的插件放进练习谱，给它建一个独立实例。

```pcs
plugin Back {
    override Task OnChartStart {
        await Time.Sleep(1);
        Main.ReturnToBlock();
    }
}
```

练习一秒后直接回到栈底。主菜单里等待子谱的调用会得到 `BlockResult.Quit`，跳过的选曲层不会继续执行。单独启动练习谱时没有父层，无参数调用会报错。

若想指定目标，在上面的回调里把最后一行换成下面两行。目标名要能从当前谱找到，例如已导入的区块 ID 或祖先谱名。

```pcs
var menu = Main.GetElement("Menu").GetBlock("<Main>");
Main.ReturnToBlock(menu);
```

程序从栈底向上找，排除当前活动层。路径为 `Menu → Song → Menu → Verse` 时，返回最早的 `Menu`，原有变量和播放位置都保留。目标存在但不在返回栈中时，按 `Main.CallBlock(menu)` 新开一层。此时也可传 `notifyParent = true` 或用 `await` 等待。若名字本身写错，`GetElement` 会先报错。

用积木时，选「流程控制 → 返回指定 Block」填写名称，或选「回到最底层 Block」。在「调用 Block」上勾选「通知父层」可打开普通回调传递。只让某一个事件穿透，在它的事件帽下勾选「穿透子 Block」。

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

# 按钮、触点和限轴拖动

## 在谱面中央放一个按钮

在「PCS 编辑 → 源码」的空白稿中输入下面的代码。打开「编辑 UI」，选中 `X`，可以看到它的文字、位置和大小。把宽度从 270 改成 320，再回到源码，`Size` 的第一个数也会变成 320。

```pcs
#request Permission.UI

namespace UI {
    Button X {
        Position = vec2(0, 0);
        Size = vec2(270, 90);
        Text = "按一下";
        DragAxis = DragAxis.X;
        NoteInput = NoteInput.BlockClick;
        override OnPress { Log.Info("按下"); }
        override OnClick { Log.Info("完成点按"); }
    }
}
```

运行草稿，批准 UI 权限。在按钮内按下、松开，输出应依次出现「按下」「完成点按」。向左右拖动它，检查按钮是否只沿水平方向移动。拒绝 UI 权限后，这个按钮不会显示或接收输入。

新建控件时，编辑器会把定义写进 `namespace UI`。导出谱包时，位置和大小就从这里读取。旧谱里已有的布局和顶层 `Button X` 仍可读取。迁移前先另存一份谱，检查同名控件和原有回调。

| 想改什么 | 在控件内填写 |
| --- | --- |
| 类型 | `Window`、`Panel`、`Button`、`TextBox`、`Label`、`Image`、`ProgressBar` |
| 位置与外观 | `Position`、`Size`、`Anchor`、`Rotation`、`Text`、`Visible`、`Opacity`、`Progress` |
| 层次与裁剪 | `DisplayLayer`、`ZIndex`、`ClipChildren` |
| 操作 | `Enabled`、`DragAxis`、`LongPressMs`、`NoteInput` |
| 跟随 | `Parent`、`ParentAnchor`、`ParentLostAction`、`FollowRotation`、`FollowScale`、`FollowAlpha`、`FollowVisibility` |

控件的 ID 仍然是 `X`。运行时用 `UI.Get("X")` 找它。给另一个控件写 `Parent = UI.Get("X");` 就能让它跟随按钮。也可以在声明中用 `Line(0)`、`Note(0, 16)` 或 `Noise(0)` 指定判定线、音符或噪域，编号从 0 开始。

## 把回调写到控件外面

在桌面版手写稿中，进入「编辑 UI」，选中按钮，在「附加回调」里选事件。已有的事件会直接跳到源码。也可以手动添加。保留上面的按钮，在 `namespace UI` 的右花括号之后追加下面这段。现在松开按钮时还会输出「松开」。

```pcs
Button UI.X {
    override OnRelease { Log.Info("松开"); }
}
```

这里的 `Button` 必须和原声明的控件类型相同。外部块只能追加回调，不能改位置、大小或拖动方向。同一事件只能绑定一次。比如上面的 `OnClick` 已经写在按钮里，再追加一份就会报错。不同 PCS 文件必须登记在同一谱包的脚本配置中才会一起加载。主谱最多登记 16 份源码，每份最多 256 KiB。打开多文件谱后，在桌面源码页左侧的「文件符号」下选文件，切换前先保存。附加回调不能借用另一份文件的触点控制权限。要新建触点，在附加回调所在文件声明 `#request Permission.TouchControl` 并取得玩家批准。

普通脚本也可以分组。写成 `namespace Demo.Tools { plugin Lesson {} }` 后，绑定时使用全名 `Demo.Tools.Lesson`。分开写两层 `namespace Demo` 和 `namespace Tools` 效果相同。`UI` 专门放控件，普通插件写在其他命名空间或顶层。

## 按下、拖动与松开

每个处理器都有隐式事件参数 `e`，可读 `e.Time`、`e.Target` 和 `e.Touch`。处理器同步执行，返回类型为 `void`。同一按钮每种事件最多声明一次。若在此处声明 `OnClick`，应清除布局中同一按钮的 `onClick` 绑定。

| 操作 | 回调顺序 |
| --- | --- |
| 在按钮内按下并抬起 | `OnPress` → `OnRelease` → `OnClick` |
| 移出后在按钮外抬起，未开始拖动 | `OnPress` → `OnRelease` |
| 开始拖动后抬起 | `OnPress` → `OnDragStart` → `OnDrag` → `OnDragEnd` → `OnRelease`。移动可多次触发 `OnDrag`。 |
| 触点被取消 | `OnCancel` 结束本次手势。 |

默认关闭拖动。`DragAxis.X` 固定 Y，只沿父组件的 X 轴移动；`DragAxis.Y` 固定 X；`Both` 开放两轴；`None` 关闭拖动。运行时可写 `UI.Get("X").DragAxis = DragAxis.Y;`。拖动时会保留按下位置相对控件的偏移。

在 Pezeditor 的「PCS 编辑 → 编辑 UI」也可以设置「游戏内拖动」。窗口、按钮、标签和文本框都可选关闭、水平、垂直或自由拖动。父窗口旋转时，锁定方向随父窗口旋转。文本框的点按仍用于编辑，拖动则用于移动。布局和 `Button X` 都给出方向时，使用源码声明的方向。

要观察全部活跃触点，读取只读快照 `Input.Touches`。`Id` 只在这一次接触期间有效。下一次按下可以复用同一个编号。`Position` 和 `Delta` 使用谱面坐标，分别表示位置和本次位移，`Phase` 记录按下、移动、停留、抬起或取消。已抬起或取消的手指会从活跃列表移除，对应回调仍可通过 `e.Touch` 读取最后的位置。

```pcs
plugin Fingers {
    override void OnChartStart(RunEvent e) {
        foreach (var finger in Input.Touches) {
            Vec2 pos = finger.Position;
        }
    }
}
```

宿主暂停菜单有独立的组件配置与备用退出规则。[编辑暂停菜单](pause-menu.md)

遮挡、层顺序和拖动期间的事件归属见[控件显示层与噪域](display-layer.md)。

## 点按钮时，要不要同时打到音符？

选中「编辑 UI」里的按钮，打开右侧属性，找到「音符判定」。把按钮放在一个 Tap 正上方，分别试下面三种设置。

| 设置 | 这根手指能否打到 Tap 或按住新的 Hold | 能否接着按已有的 Hold | 能否打 Drag 和 Flick |
| --- | --- | --- | --- |
| 穿透 `PassThrough` | 能 | 能 | 能 |
| 阻止点击 `BlockClick` | 不能 | 能 | 能 |
| 阻止全部 `BlockAll` | 不能 | 不能 | 不能 |

三种设置都允许操作控件。表中的「能」表示这一项设置没有阻止判定，还需要满足时机、位置和手势条件。已经消耗掉的输入不会恢复。

新按钮、面板和窗口默认阻止点击，文本框和允许拖动的控件默认阻止全部。文字、图片、进度条默认穿透。手动选择优先于自动值。旧布局按原有拦截行为转换，别用新控件的默认值推断旧谱。

按下时由最上方命中的控件决定策略。手指移出去或控件被隐藏，这一次按下也不会突然补出一个 Tap。抬手再按才重新判断。默认按住半秒触发一次 `OnLongPress`，之后抬手触发 `OnRelease`，不再触发短按的 `OnClick`。

普通控件用 `Permission.UI`。在回调里调用 `e.Touch.Consume()` 消耗点击，`ConsumeSlide()` 消耗滑动，`Dispose()` 停用这根手指的音符判定。这三个动作只在当前触点的同步回调中使用，无须额外批准触点控制。

## 让按钮照常响应，但不打到下面的音符

适用于 Windows Alpha.63 和 Phira-Pro Android Alpha.30。只想让某个按钮挡住 Tap 时，直接设 `NoteInput = NoteInput.BlockClick;`。如果要在按下后根据位置决定这根手指是否继续判定，用 `ReleaseForJudge()`。它只结束这根真实手指的音符判定，按钮仍能收到拖动和抬手，原始触点仍在列表中。

下面做一次对照。放一颗 1 秒时到达中央的 Tap。在谱面上挂载这个插件，批准「控制判定触点」。在 0.99 秒按住中心，原手指只负责按住，下一帧出现的虚拟手指负责打音符。松开原手指时，脚本也会松开虚拟手指。

```pcs
#request Permission.TouchControl
plugin Mirror {
    Touch copy = null;
    int owner = -1;

    override OnChartStart {
        Judge.VirtualTouchesEnabled = true;
    }

    override OnTouchDown(TouchEvent e) {
        if (e.Touch.IsVirtual || owner != -1) return;
        owner = e.Touch.Id;
        e.Touch.ReleaseForJudge();
        copy = Input.CreateTouch(vec2(0, 0));
    }

    void EndCopy(Touch finger) {
        if (finger.IsVirtual || finger.Id != owner) return;
        owner = -1;
        if (copy != null && !copy.IsRecycled) copy.Release();
        copy = null;
    }

    override OnTouchUp(TouchEvent e) { EndCopy(e.Touch); }
    override OnTouchCancel(TouchEvent e) { EndCopy(e.Touch); }
}
```

试着把 `true` 改成 `false` 再运行。虚拟触点照样能按自定义按钮，Tap 不会命中。要移动这根虚拟手指，用 `copy.MoveTo(vec2(100, 0))`。在真实按下时创建的触点从下一帧开始派发。先判断 `IsVirtual` 可以避免虚拟按下又生成新的手指。

- `Input.RealTouches` 和 `Input.VirtualTouches` 分别列出真实与虚拟触点。`Input.Touches` 包含两者。真实输入先经过系统交互和自定义 UI，再进入全局触点回调和音符候选。虚拟触点不能操作系统菜单、备用退出或授权对话框。
- `Judge.VirtualTouchesEnabled` 默认关闭。开关下一帧生效，只控制虚拟触点是否参加音符判定。中途开启不会重放已经发生的按下。
- 创建、移动、释放虚拟触点、修改判定输入和开关都需要声明并获准 `Permission.TouchControl`。自动演奏或菜单权限不能代替它。撤权会立即清掉虚拟触点和未派发的动作，释放按钮捕获，不发取消、抬起或点击。开关回到关闭，真实输入恢复，已结算的分数保留。
- 同时最多 16 根虚拟手指，队列最多 64 个动作。需要记录轨迹时，取出数值保存。回收后只可读 `IsRecycled` 与只读快照 `LastState`，例如 `copy.LastState.Position`。访问已回收触点的 `Position` 会报 `NullReference`。重开、切谱、回溯后重新取触点。

### 怎样分辨一次滑动

在 `OnTouchMove(TouchEvent e)` 中读 `e.Touch.Velocity`，单位为谱面单位每秒。`Speed` 是速率，`Direction` 是方向向量。`OnFlickStart` 在滑动开始时触发，`OnFlick` 在有效帧触发，`OnFlickEnd` 在结束时触发，对应 `IsNewFlick`、`IsFlick`、`IsFlickEnd`。这些回调都接收 `TouchEvent`。

`Position`、`Delta` 和采样速度只读。写 `JudgePosition` 只移动判定位置，不能靠位置跳变伪造滑动。需要控制判定速度时，写 `JudgeVelocity`，或分别写 `JudgeDirection` 和 `JudgeSpeed`。例如 `vec2(3,4)` 的速率是 5。真实触点进入 `OnJudge` 时，`ctx.Point` 引用同一触点。手动指定的候选可能没有触点，或只有位置和两项消费标记。

## 把控件放到指定位置

谱面宽 1350、高 900，中心是 `(0, 0)`，往右 X 增大，往上 Y 增大。以中心为锚点时，右上角是 `(675, 450)`。想把按钮放在右上角往左 100、往下 60 的位置，可以选择右上锚点，偏移填 `(-100, -60)`。

「跟随对象」可以选判定线、音符、噪域或父控件。序号从 0 开始。绑定音符时还要填所属线。音符的局部横坐标和世界位置不同，例如判定线转了 90 度之后，沿线往右移动会改变世界坐标的 Y 值。用 `Line.Pos` 读取局部位置，用 `Line.WorldPos` 和 `Note.Pos` 比较谱面中的位置。

在「更多 → 预览权限与输入」里，把线和音符序号选好，输入坐标，选 `Started` 后点「指定候选」。抬手时保留同一个手指编号，改选 `Ended` 再发送。这里会一起检查控件事件和音符候选。基础判定档位由你指定，实际打击窗口和滑动轨迹还要进游戏试玩。


## 跟随音符或判定线

让按钮跟着长条移动，可以先选「音符」，填线号和音符在该线中的序号，再选择头部、可见部分的中点或尾部。普通音符只有中心。旋转、缩放、透明度和可见性可以分别跟随。只想让文字随音符移动、始终正着显示，取消「跟随旋转」。

`Position` 表示相对父级和锚点的偏移，`WorldPosition` 是实际中心。脚本把 `Parent` 设为 `null` 时保持当前位置。音符判定后暂时消失时，默认跟随的控件也会隐藏。撤销判定或回溯让同一颗音符再次出现时，控件可以重新显示。父对象真正销毁时，`ParentLostAction` 可以选隐藏、解除绑定或一同销毁。

窗口大小看 `Screen.Width` 和 `Screen.Height`，窗口宽高比看 `Screen.AspectRatio`，实际显示谱面的区域看 `Screen.ChartAspectRatio`。有黑边时，两者不一定相等。编辑器放大预览只改变查看比例，控件的谱面坐标不变。

## 改原生暂停按钮

希望玩家按下暂停时写一条日志，可以直接用原生按钮。这里的 `SystemUI.Pause` 不加引号。

```pcs
#request Permission.SystemUI

Button SystemUI.Pause {
    override OnPress { Log.Info("按下暂停"); }
}
```

菜单里的原生按钮还有 `SystemUI.Back`、`SystemUI.Restart`、`SystemUI.Continue`。按钮事件不能阻止玩家退出。观察菜单最终执行的动作请用 [OnPauseMenuExit](callbacks.md#加载谱面与暂停菜单)。

只想换显示文字时，在回调中写 `SystemUI.Score.Text = "练习";`，恢复自动更新写 `SystemUI.Score.ResetText();`。恢复其他显示属性用 `Reset()`。这只改变显示。暂停图标、连击数、连击说明、分数、进度、曲名和难度对应 `Pause`、`Combo`、`ComboText`、`Score`、`Progress`、`Name`、`Level`。调整这七项的显示不需要申请修改成绩或菜单的权限。自动游玩标记和真实结算仍由游戏提供。

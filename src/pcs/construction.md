# 脚本添加音符、裁图和动画

## 让一颗音符跟着判定线移动

打开一份能运行 PCS 的谱，在「源码」里建一个开场插件。运行下面的例子，看第 1 秒的 Tap。在 0 到 2 秒之间，判定线从横坐标 0 加速移到 100。正中间的第 1 秒，它只走了 12.5。

```pcs
plugin Journey {
    override Task OnChartStart {
        var line = Main.AddLine();
        var tap = line.AddNote(NoteKind.Tap, second(1), 0);
        var hold = line.AddNote(NoteKind.Hold, second(3), 150, second(4));
        var move = line.AddEvent(EventKind.MoveX, second(0), second(2),
                                 0, 100, Easing.InCubic);
        var area = Main.AddNoiseArea(vec2(300, 0), vec2(80, 60),
                                     second(0), second(2));
    }
}
```

- `second(1)` 是谱面第 1 秒。Hold 最后一个参数给尾部的绝对时刻。
- `AddNote` 的 X 为线内横坐标。Tap、Hold、Drag、Flick 都属于 `NoteKind`。事件支持 `MoveX`、`MoveY`、`Rotate` 和 `Alpha`。
- 已挂载的对象会在下一次判定前生效。新音符仍在窗口内就能打，过窗后再加不会补 Miss，也不会增加计分分母。事件已经开始时从当前进度显示。
- 这些修改只在本局有效。接入分支前请检查[成绩提示和判定规则](judgement.md)。

想先搭好整条线再放进谱面，把上面回调的内容换成下面这几行。最后一行之前，谱面上还看不到这条线。

```pcs
var line = Main.CreateLine();
var note = Main.CreateNote(NoteKind.Tap, second(1), 0);
line.AddNote(note);
Main.AddLine(line);
```

同样可以先用 `Main.CreateEvent`、`Main.CreateNoiseArea`，再用 `line.AddEvent`、`Main.AddNoiseArea` 挂载。

## 复制原谱的一段运动

假设第 0 条线有一段 X 移动，线上有一颗可判定的 Tap。把这段放进开场回调，新建的线会重复这段运动。原来的线还在。

```pcs
var original = Main.GetLine(0);
var line = Main.AddLine();
var tap = Main.CreateNote(Main.GetNotes()[0]);
line.AddNote(tap);
var move = Main.CreateEvent(original.GetEvents()[0]);
line.AddEvent(move);
```

只想复制整条线，可以用 `Main.AddLine(Main.CreateLine(Main.GetLine(0)));`。这会一起复制可判定音符和常规的 X、Y、旋转、透明度事件。复制音符保留类型、起止时刻和线内 X。新对象有自己的身份，不继承脚本、原绑定和判定成绩。

要直接改原线，拿到对应的事件，再写它的 `Start` 和 `End`。这两个字段是运动的起止值。只读的 `StartTime` 和 `EndTime` 才是起止秒数，`Kind` 用来区分事件类型。

```pcs
var motion = Main.GetLine(0).GetEvents()[0];
var copy = Main.CreateEvent(motion);
Main.AddLine().AddEvent(copy);
await Time.Sleep(1);
motion.Start = 20;
motion.End = 180;
```

假设原事件为 0 到 2 秒的 `MoveX`，使用 `InCubic` 从 0 移到 100。第 1 秒改值后，原线在 X=40，复制的线仍在 X=12.5。停止预览，重新打开谱包，原运动仍从 0 到 100。

噪域复制限静止的加法矩形。带旋转、移动、缩放或减法的区域请保留原件。

## 取图片中间的一半

假设谱包里有一张 320 × 180 的 `probe.jpg`。实作时把示例中的文件名换成自己包内的相对路径。下面把中间一半用作游玩背景，把左侧 80 像素用作本局结算曲绘。

```pcs
var art = Main.GetImage("probe.jpg");
var middle = art.CropNormalized(0.25, 0, 0.5, 1);
Main.Background = middle.CropAspect(1, 1, Anchor.BottomRight);
Main.Illustration = art.Crop(0, 0, 80, 180);
```

`Crop(x, y, w, h)` 从左上角按像素取矩形。比例裁切用 `CropNormalized`。中间的矩形是 160 × 180，再用 `CropAspect` 取最大正方形，得到 160 × 160。省略锚点时居中。再次裁切时坐标从当前小图的左上角起算。越界会标出出错的调用位置。

可读 `Width`、`Height`。图片限包内 JPG、JPEG、PNG、WebP，单图文件不超过 8 MiB，单边不超过 4096 像素，面积不超过 8388608 像素。最多登记 32 张，解码后的像素合计不超过 48 MiB。请在源码中写明文件名，加载阶段按谱包目录登记资源。

已有名为 `Art` 的图片控件时，可以写 `UI.SetImage(UI.Get("Art"), middle);`。控件仍需申请并获得 `Permission.UI`。这些操作不会改选谱页封面。

## 同一份 Shader 用两组参数

想先看效果，可以在开场回调使用内置的 `Grayscale`（灰度）或 `Invert`（反色）。`amount` 从 0 到 1，默认 1。先创建，再挂载。

```pcs
var gray = Main.CreateShader("Grayscale");
gray.SetFloat("amount", 0.75);
Main.AddShader(gray);
```

要试自定义参数，先在工程中登记片段着色器 `pulse`，声明浮点参数 `amount` 和贴图参数 `detail`。在上一个例子的 `middle` 后接着写。

```pcs
var original = Main.GetShader("pulse");
var copy = Main.CreateShader("pulse");
original.SetFloat("amount", 0.25);
copy.SetFloat("amount", 0.75);
copy.SetTexture("detail", middle);
Main.AddShader(copy);
```

最后接入的是参数为 0.75 的实例。改它的参数不会覆盖原实例。创建时传登记名，不能传入一段临时拼接的 Shader 源码。

## 在空谱里组装下一段

```pcs
var art = Main.GetImage("probe.jpg");
var child = Main.CreateChart(160, "Empty.ogg", art);
var line = child.AddLine();
line.AddNote(NoteKind.Tap, second(1), 0);
var result = await Main.CallBlock(child);
```

例子用的是包内音乐 `Empty.ogg` 和 160 BPM。空谱没有开场插件。想沿用当前谱和脚本可以用 `Main.CopyChart()`。先检查 `Environment.IsBlock`，避免子谱开场时又复制自身。详见[区块调用与返回](layers.md)。

## 给浮点值加动画

在可等待的回调里，试着让 `x` 从 1 增长到 9。第 1 秒时它是 2，第 2 秒到达 9。

```pcs
float x = 0.0;
var result = await x.Tween(Easing.InCubic, 2, 1, 9);
if (result == TweenResult.Completed) { Log.Info("完成"); }
```

去掉 `await` 会立刻得到句柄。用 `var job = x.Tween(Easing.Linear, 4, 0, 8);` 启动，再调 `job.Cancel();`，值会停在当时的位置。取消时等待者收到 `Cancelled`。直接赋值会先取消动画，再写入新值。

同一时刻只有一条动画能写同一个位置。两个变量指向同一个数组时，它们的第 0 项是同一处。再启动一条会得到 `Busy`。局部变量、字段、可写属性和数组元素都能作为目标。只读属性和临时计算结果不能作为目标。

| 第二个参数 | 从什么时候开始，走多久 |
| --- | --- |
| `2` | 从现在起走 2 谱秒，受倍速和暂停影响 |
| `beat(4)` | 从现在起走 4 拍，跨 BPM 时按每段换算 |
| `beats(8, 10)` | 从第 8 拍到第 10 拍。迟到时直接取当时的值，也可以分写为 `beat(8), beat(10)` |
| `real(2)` | 走 2 秒实际活动时间，不受倍速和脚本暂停影响 |

最后加上 `ignorePause = true` 可以在 `Main.Pause()` 期间继续随倍速走。父谱调用子谱时，上面所有动画都冻结。`Time.Sleep(2)` 和 `Time.Sleep(real(2))` 都等两秒活动时间。

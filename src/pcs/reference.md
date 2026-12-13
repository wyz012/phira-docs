# PCS V4 语法参考

PCS 使用区分大小写的标识符。一个源文件可以包含多个类型和具名按钮处理块。文件头处理顺序、权限和条件分支见[预处理指令](preprocessing.md)。下面按写代码时出现的位置列出语法。

本页按支持精确分数和混合时间区间的 PCS V4 编写。使用较早的 Windows 开发包时，请先确认 Pezeditor 和 Phira-Pro 都支持所用语法。条件编译的原稿应保留各分支，运行实例使用选中分支的结果。

## 类型、字段、实例与方法

```pcs
plugin Counter {
    property int limit = 4;
    track float strength = 1.0f;
    int hits = 0;
    override int Order = 10;

    bool Reached(int value) => value >= limit;

    override void OnScriptRunStart(RunEvent e) {
        hits = 0;
    }

    at beat(8) override void Report(TimerEvent e) {
        Log.Info("累计 {hits} 次");
    }
}
```

| 放置位置 | 写法与含义 |
| --- | --- |
| 文件顶层 | `plugin T`、`line T`、`note T`、`noise T`、`block T` 后接花括号。T 是作者取的名字。类型名后可加 `when 表达式` 作为激活条件，例如 `note Pulse when active { property Interval active = beats(0, 8); }`。 |
| 具名控件 | `Button X { override OnPress { … } }` 按布局 ID 绑定按钮，隐式提供事件参数 `e`。支持的手势、`DragAxis` 与触点快照见[按钮与拖动](touch.md)。 |
| 类型字段 | `int count = 0;` 保存实例字段。`global int total = 0;` 在本次运行中供同一声明类型的所有实例共享。可在同一声明中写多个同类型名字，例如 `track float x = 0, y = 0;`。 |
| 编辑器输入 | `property T name = 默认值;` 提供实例可覆盖的输入；`track T name = 默认值;` 还可由参数轨道取样。实例配置用稳定 ID 关联值和轨道。 |
| 顺序 | `override int Order = 10;` 给类型设置默认顺序。实例可单独指定 Order，文件还可指定 `#load_order`。同一事件内的排序见[加载顺序](preprocessing.md)。 |
| 音符判定优先级 | 在 `note` 类型体内写 `override float JudgePriority = -0.5f;`。[数值、默认值与并列规则](judgement.md#设置音符的判定优先级) |
| 普通方法 | `int Sum(int a, int b) { return a + b; }` 默认只供同一声明类型的代码调用，也可显式写 `private`。跨类型调用要求 `public`，并且调用方已持有有效的 PCS 行为实例引用。 |
| 当前绑定音符 | 在已绑定的 `note` 行为方法中，`this` 是当前游戏 `Note`。可以写 `this.Width = 1.25;`，也可以赋给 `Note n`。[`this` 和音符绑定](note-selection.md#用-this-操作已经绑定的音符) |
| 表达式方法 | `int Sum(int a, int b) => a + b;`；`void Say() => Log.Info("开始");`。箭头后有分号。 |
| 定时与异步 | `at sec(2) override void Tick(TimerEvent e) { … }` 或 `at beat(8) override Task Tick(TimerEvent e) { await Time.Sleep(0.25); }`。[同批回调的等待规则](callbacks.md#同次派发和等待) |
| 事件覆写 | 通知方法依[回调表](callbacks.md)声明。可覆写的事件用 `override 返回类型 名称(参数)`；`return base.同名方法(原参数);` 尾部委托。只有 `note` 能覆写 `OnJudge`。 |

定义类型后，在工作台「实例和输入」创建启动实例或绑定已有对象。脚本中的对象创建、添加与绑定写法也能形成语法树，例如 `new T { power = 2 }`、`Main.Add(obj)`、`Main.Create(T { power }, order = 2)`、`Main.Bind<T>(target, power = 2)`。具体宿主须实现相应类型与调用，核对方法见[运行接口](host.md)。

### 给方法参数设默认值

从 Windows Pezeditor Alpha.36 和 Android Phira-Pro Alpha.18 起，可以把普通方法中可省略的参数写在必填参数后面。把这两个方法放在同一个类型内，调用 `Check()` 时，三个结果依次为 4、5、7。

```pcs
int Add(int x, int by = 1) { return x + by; }
void Check() {
    int a = Add(3);
    int b = Add(3, 2);
    int c = Add(3, by = 4);
}
```

先写位置参数，再用参数名指定其余项。只有省略才会取默认值。显式传入 `0`、`false`、`""` 或类型允许的 `null` 都会原样参与调用。一个参数只能传一次。

默认值要能在运行前确定，例如数字、分数、字符串、布尔值、可用的枚举值或 `beat(8)`。不要读取本局变量或调用会改变谱面的函数。游戏回调和补丁仍须遵守原签名。

在积木里编辑自定义方法时，参数旁的「默认值」留空表示必填。调用时选「省略 · 用默认值」，生成的源码会保留省略。改判时省略偏差、撤销时省略时刻的含义见[改判与撤销](judgement.md#改判与撤销)。

## 内联 Rust 回调

在支持 Rust 回调的 Windows 编辑器和游玩端中，将 `unsafe void OnBeat()` 或 `unsafe void OnUpdate()` 直接写在 `plugin WasmProbe` 内。使用空括号和花括号函数体，文件头声明 `#request Permission.ExecuteCode`。同一个触发时机只写一次。旧稿里的 `Probe` 对应 `OnBeat`，`Frame` 对应 `OnUpdate`。

```pcs
#request Permission.ExecuteCode
plugin WasmProbe {
    unsafe void OnBeat() {
        let label = r#"节拍 {已到}"#;
        pcs_call("Log.Info", &[PcsValue::String(label.into())]);
    }
}
```

函数体可以包含嵌套块。Rust 字符串、字符和注释里的花括号属于其内容。`#request` 和条件指令写在 PCS 文件头。要写定时、异步、带参或广播处理器，使用对应的普通 PCS 回调。旧稿中同时写了帧或节拍回调和 `unsafe void OnBroadcast()` 时，编辑器会提示 Rust 广播回调不会执行。

批准「运行代码」以后，脚本调用仍由游玩端检查。需要独立权限的操作，例如改判音符，还要批准对应权限。打开另一首谱后，从那一首谱重新获取音符等对象。Phira-Pro Android `2026.12.12-alpha.10` 支持普通 PCS。使用内联 Rust 的谱面可在 Windows Pezeditor 中[检查错误与权限](../editor/script-preview.md)。在同一首谱中[反复运行草稿](../editor/script-preview.md#反复运行同一份草稿)时，即使沿用了编译结果，每次也会重新初始化字段。

### 在 Rust 回调中调用 PCS

以下例子用于 Windows Pezeditor 的脚本预览。将 `WasmProbe` 加入启动实例，批准「运行代码」，在至少有一颗音符的谱面上运行。当列表里第一颗音符的源编号是 0 时，每拍会在日志里写出 `first-note`。每次回调都从当前谱面取对象。

```pcs
#request Permission.ExecuteCode
plugin WasmProbe {
    int Difference(int x, int y) { return x - y; }
    unsafe void OnBeat() {
        let notes = pcs_call("Main.GetNotes", &[]);
        let first = pcs_index(&notes, PcsValue::Int(0));
        let index = pcs_get_on(&first, "SourceIndex");
        let delta = pcs_call_named("this.Difference", &[
            (Some("y"), PcsValue::Int(3)),
            (Some("x"), PcsValue::Int(8))
        ]);
        if let (PcsValue::Int(0), PcsValue::Int(5)) = (index, delta) {
            pcs_call("Log.Info", &[PcsValue::String("first-note".into())]);
        }
    }
}
```

| 要做的事 | Rust 函数体内的写法 |
| --- | --- |
| 调用全局函数或选择重载 | `pcs_call("Sin", &[PcsValue::Int(30)])` 使用角度。传弧度时再给第二个参数 `PcsValue::Bool(true)`。 |
| 调用本实例的同步方法 | `pcs_call("Difference", &[PcsValue::Int(9), PcsValue::Int(4)])` 返回整数 5。上例用参数名调整了传入顺序。 |
| 调用对象的方法 | 先用 `let line = pcs_call("Main.GetLine", &[PcsValue::Int(0)]);` 取第一条判定线，再用 `pcs_call_on(&line, "GetNotes", &[])` 取这条线的音符。 |
| 指定判定结果 | `let grade = pcs_get("JudgeResult.Perfect");` 取枚举值。`pcs_call_on(&first, "ResolveNow", &[grade]);` 会改判，需要另行声明并批准 `Permission.Score`。 |
| 运行独立 PCS 模块 | `pcs_code(r#"plugin Module { void Run() { Log.Info("ok"); } }"#);` 只接受预先检查的源码字面量。 |

**要等待结果时**，把 `await Time.Sleep(...)` 或 `await BroadcastAndWait(...)` 写在允许等待的普通 PCS 回调或 `async Task` 函数中。同步 Rust 回调可以用 `pcs_call("Broadcast", …)` 发送消息，接收者稍后执行。见[广播的派发顺序](host.md#实例间广播)。

**要处理当前触点时**，只有音符的 [`OnJudge` 判定回调](judgement.md) 能拿到这次判定的 `JudgeContext`。它的 `Resolve`、`ResolveNow`、`Consume`、[`ConsumeSlide`](judgement.md#只消耗滑动)、`ConsumeHold`、`Dispose` 和 `Reject` 都依赖这次判定。上表使用的是音符对象自身的 `ResolveNow`。

**调用前检查权限和谱面资源**。读写文件和解析 JSON 需要 `Permission.File`，创建、删除控件或设置图片需要 `Permission.UI`，切换自动演奏需要 `Permission.Autoplay`。[反射操作](reflection.md#traverse-操作)需要 `Permission.ReflectCode`，替换谱面组件还需要 `Permission.Score`。编辑器的普通预览无法加载外部 Element 和 Block 资源。首次运行 Rust 需要编译，频繁执行的逻辑宜放在真正需要的时机，例如按拍更新时使用 `OnBeat`。

## 值、字面量与类型写法

| 类别 | 示例和规则 |
| --- | --- |
| 基本值 | `int`、`float`、`double`、`bool`、`string`，布尔字面量为 `true`、`false`。用 `var x = expr;` 推断类型。 |
| 数字 | 十进制整数、小数、指数。可写 `48_000`、`0.125_000f`、`1e1_0d`。下划线两侧须为同一部分的数字。后缀 `f` 或 `d` 指定浮点类型。 |
| 分数与整数 | `var p = 2/3;` 得到精确分数。转换到 `int` 时，见[分数与取整规则](time.md#三分之二拍与重复次数)。 |
| 空值、数组、泛型 | `int? n = null;`、`int[] xs = [1, 2, 3];`、`xs[0]`、`Selector<Line>`。强类型数组在初始化、经别名或参数写入时都检查元素类型；`xs[0] = "门";` 会在写入处报错。可空变量用 `T?` 指明类型。 |
| 字符串 | 使用双引号，支持 `\n`、`\"`、`\\` 等转义。插值写 `"第 {i} 个"`，字面花括号写 `{{`、`}}`。文件读入的原文与源码字符串的转义层级见 [JSON](json.md)。 |
| 时间与几何 | `beat(2/3)` 构造拍时间点，`second(2.5)` 和 `sec(2.5)` 构造秒时间点。用 `in` 测试[时间区间](time.md#从第-6-拍到第-8-秒)。向量用 `vec2(x, y)`。 |
| 正则 | 操作数位置的 `/^Main_/i` 是正则，表达式中 `a / b` 是除法。可用 `i`、`m`、`s`，同一标志只能出现一次。 |
| 注释、命名 | `// 单行` 和 `/* 多行 */`。名字可用字母、下划线和受支持的中文，后续可含数字。保留字 `in` 不能作循环变量，`index` 可以。 |

脚本还会遇到 `Beat`、`ChartTime`、`Interval`、`Vec2`、`JsonObject`、谱面对象句柄、UI 与事件类型。声明句柄只约束其类型；取得真实对象需要有效实例与对应宿主。

## 语句与作用域

```pcs
plugin Scan {
    int CountPositive(int[] values) {
        int count = 0;
        foreach (value in values) {
            if (value <= 0) continue;
            count++;
        }
        return count;
    }
}
```

| 语句 | 写法 |
| --- | --- |
| 条件 | `if (a) { … } else if (b) { … } else { … }`。单条语句可省花括号，`else` 绑定最近的未配对 `if`。守卫可写 `if not (ready) return;`。 |
| 循环 | `while (条件) { … }`、`while not (done) Step();`、`for (int i = 0; i < 4; i++) { … }`。循环内可用 `break;` 和 `continue;`。 |
| 遍历 | `foreach (Note n in notes)`、`foreach (var n in notes)` 或 `foreach (n in notes)`。后两种都按当前元素推断变量类型，在同步方法和可挂起通知里一致。变量名须避开保留字，例如 `in`、`Task`。 |
| 返回与作用域 | `return;`、`return expr;`。花括号引入语句块，块内可以声明局部变量。当前 V4 对 `using` 语句给出语法诊断。 |
| 写入 | `=`、`+=`、`-=`、`*=`、`/=`、`%=`、`??=`。目标可以是变量、可写成员或可写下标。`++x;`、`x++;`、`--x;`、`x--;` 用于语句和循环步进。 |

### 非空绑定

适用于 Windows Pezeditor Alpha.31 与 Phira-Pro Android Alpha.15 的普通 PCS。把下面的代码放在方法里，试着将 `0` 换成 `null`。

```pcs
int? count = 0;
if (var n = count) {
    Log.Info("连击数 {n}");
} else {
    Log.Info("还没有记录");
}
```

初值为 `0` 时会打印「连击数 0」。只有按 `== null` 判断为空时才进入下一分支，JSON 的空值也遵循这个规则。`false` 和空字符串都会进入成立分支。需要再试另一个值时可接 `else if (var other = backup)`。

右侧在外层作用域求值一次。变量只在成立分支里可用，等待后继续执行也能读到。外层同名变量保持原值。`if (n = count)` 不能声明变量。PCS 暂不支持 `?.`，可写 `if (var n = Pick()) { double w = n.Width; }`，其中 `Pick()` 是本谱返回音符或空值的方法。

字段和普通局部变量在声明时要给初值。遇到 `int 次数;` 末尾的报错，可改为 `int 次数 = 0;`。泛型最多嵌套 32 层，同一条类型路径上的泛型和数组合计最多 64 层。不同参数各自计算。

## 表达式与优先级

以下从高到低，同一行用括号可明确求值顺序。

| 运算 | 示例 |
| --- | --- |
| 成员、下标、调用 | `n.Width`、`data["items"][0]`、`Main.GetLine(0).GetNotes()`、`F<T>(arg)` |
| 前缀 | `!ready`、`-offset`、`+value`、`await F()` |
| 乘除余、加减 | `a * b / c % d`；下一层是 `a + b - c` |
| 关系与范围 | `< <= > >=`、`in`、`not in`、`is null`、`is not null`。范围判断写 `lo <= x && x < hi`。 |
| 相等 | `==`、`!=` |
| 逻辑与、逻辑或 | `&&` 或 `and`，下一层是 `\|\|` 或 `or`。两者均短路。 |
| 空值回退 | `a ?? b` 仅在左值为空时计算右侧，向右结合。 |
| 条件选择 | `cond ? yes : no` 只计算选中的分支，向右结合。 |

### 调用、选择器、匿名函数

位置实参在前，命名实参在后，命名实参用等号，例如 `F(target, order = 2)`。数组元素、调用实参、方法形参和带括号的匿名形参可带一个尾逗号。可空类型 `T?`、回退运算 `??` 与条件表达式 `?:` 各有独立语法。

选择器使用冒号，例如 `{Line: 0, JudgeTime: beat(4)}`。对象初始化使用等号，例如 `new MovingLine { amplitude = 0.5 }`。裸名初始化项 `{ amplitude }` 等价于 `{ amplitude = amplitude }`。`new T()`、`new T {}`、`new T() {}` 都表示无参创建；字段名不能重复。在普通表达式中不能单独写创建描述符 `T { … }` 来代替 `new T`。

匿名函数可写 `n => n.Time`、`(Note n, int i) => i`、`(n, i,) => { return i; }`，以及宿主接受的 `async` 匿名函数。`n => {}` 是空函数体，`n => ({})` 返回空选择器。用 `(await F()).Name` 访问等待结果；用 `(n => n)(1)` 调用整个匿名函数。需要选择谱面对象时，先查[Note 筛选](note-selection.md)，不同接口接受的选择器字段不同。

选择器键也可用双引号，例如 `{"named value": x, "in": y}`。以选择器开头的独立表达式语句写作 `({Name: x});`，与语句块区分。类型参数列表之后接调用的是泛型调用，例如 `F<Note>(n)`；要做一组大小比较时，用 `&&` 分开两个布尔条件。

### 文件、配置与积木的边界

源码保存声明与处理函数。Pezeditor 的项目和导出谱面共用一份 PCS，积木与手写入口编辑同一份脚本。谱面 `extra.json` 的 `scriptEvents` 指向 V4 配置，`scripts[]` 记录 PCS 文件。`types[]` 关联类型和输入的稳定 ID，`startup[]` 保存启动实例，`bindings[]` 将行为绑定到已有对象。编辑器保存时维护这些关联。参数轨道的时基可以是拍或秒，数值事件使用起止位置与起止值，插值按类型可用阶梯、线性或缓动。游戏运行中的实例字段与配置中的默认输入分别保存。

选择器是表达式，`Block` 对象组是谱面配置，方法中的 `{ … }` 是语句块。工作台操作见[流程图、补全与诊断](callbacks.md#流程图补全与诊断)。

## 按任务找语法

查文件头与委托，用[预处理指令](preprocessing.md)。查签名，用[回调表](callbacks.md)或[成员索引](members.md)。需要能照做的范例，从[常见脚本任务](tasks.md)进入。

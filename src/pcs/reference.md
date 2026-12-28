# PCS V4 语法参考

第一次写 PCS，可以先试[开场日志](index.md)。要查一个声明能放在哪里、谁能访问它，见 [PCS 语法规范](/pcs-spec/)。下面按问题查例子。

| 我想知道 | 直接看 |
| --- | --- |
| 同一个计数，为什么换个音符就从头开始？ | [字段、实例和共享数据](#类型字段实例与方法) |
| 方法参数怎么留空？传入 0 会怎样？ | [默认参数](#给方法参数设默认值) |
| 为什么 `2/3` 变成了 `1`？ | [分数、类型和取整](#值字面量与类型写法) |
| 遇到空值、空数组怎么写？ | [非空绑定](#非空绑定) · [短路判断](#表达式与优先级) |
| `{…}` 里什么时候写冒号，什么时候写等号？ | [选择器和对象初始化](#调用选择器匿名函数) |
| 在脚本里拼出的 Rust 怎么运行？ | [Code.Execute](#用-codeexecute-运行-rust) |
| 源码保存了，为什么游戏里没反应？ | [检查实例和绑定](#文件配置与积木的边界) |
| 怎么从桌面 Rust 回调访问音符？ | [内联 Rust](#内联-rust-回调) |

PCS 区分大小写。`Log.Info`、`OnChartStart` 和 `Main.GetNotes` 都要按原样拼写。下文标成「放在回调里」的代码只替换方法花括号内的部分。完整插件可以单独在练习谱里试，打开「更多 → 实例和输入」，选择示例的类型和「新建实体」，点「添加独立实例」。列表里已经有的就不用再添加。

## 类型、字段、实例与方法

把 `Counter` 加入启动实例。开场调用两次 `Count()`，第 8 拍再读一次累计值。

```pcs
plugin Counter {
    int hits = 0;

    void Count() {
        hits++;
    }

    override void OnChartStart(RunEvent e) {
        Count();
        Count();
        Log.Info("开场 {hits}");
    }

    at beat(8) override void Report(TimerEvent e) {
        Log.Info("第八拍 {hits}");
    }
}
```

你会先看到「开场 2」。如果谱面能放到第 8 拍，还会看到「第八拍 2」。这里的两次计数来自你写下的两次方法调用。要记录玩家实际打了哪颗音符，见[绑定音符并接收 AfterJudge](note-selection.md)。

### 插件与对象绑定 {#让谁执行这段代码}

`plugin Counter` 定义了一种行为，`Counter` 是你取的名字。把它加入启动实例，运行时才有一个计数器。再添加一个同类型的实例，它也会从自己的 `0` 开始数。

| 使用场景 | 写在哪里 | 还要做什么 |
| --- | --- | --- |
| 开场提示、全谱定时 | `plugin Counter { … }` | 在「实例和输入」点「添加独立实例」 |
| 某个音符自己的行为 | `note Pulse { … }` | 绑定已有音符。此时 `this` 指向该音符，可以写 `this.Width = 1.25;`，也可以写 `Note n = this;`。[操作绑定音符](note-selection.md#用-this-操作已经绑定的音符) |
| 判定线、噪域、谱面区块 | `line`、`noise`、`block` 后接名称和花括号 | 按类型配置对应对象，核实目标端能否提供这个对象 |
| 按下界面按钮 | `Button Start { override OnPress { … } }` | 让 `Start` 与布局中的按钮 ID 一致，处理块里可以直接读事件参数 `e`。[按钮、手势和拖动轴](touch.md) |

一个文件能放多个类型和多个按钮处理块。需要限定激活时段时，可在类型名后写 `when`。例如 `note Pulse when active { property Interval active = beats(0, 8); }` 只在从第 0 拍开始、到第 8 拍之前的区间激活。绑定和激活要分别检查。

### 变量的作用域与生命周期 {#这个值要记多久}

| 把声明写在这里 | 例子 | 什么时候共用 |
| --- | --- | --- |
| 方法内部 | `int hits = 0;` | 每次执行到这一行都从 0 开始。只在所在的花括号内有效 |
| 类型内、方法外 | `int hits = 0;` | 同一实例的各方法共用，其他实例各记各的 |
| 类型内，前面加 `global` | `global int total = 0;` | 同一声明类型的所有实例在本轮运行中共用 |
| 让作者在编辑器填值 | `property int limit = 4;` | 每个实例都能单独覆盖默认值 |
| 让数值随时间变化 | `track float strength = 1.0f;` | 每个实例还能从自己的参数轨道取值 |

字段和普通局部变量都要写初值。若错误指向 `int 次数;` 的分号，改成 `int 次数 = 0;`。同类型字段可以合写，如 `track float x = 0, y = 0;`。

### 该用普通方法还是回调

- **自己决定何时调用**，写普通方法。`int Sum(int a, int b) { return a + b; }` 可以简写成 `int Sum(int a, int b) => a + b;`。没有返回值时也能写 `void Say() => Log.Info("开始");`。箭头表达式末尾要加分号。
- **等宿主通知**，按[回调表](callbacks.md)写 `override`、返回类型、名称和形参。只有 `note` 可以覆写 `OnJudge`。需要把本次判定交给下一位处理者，写 `return base.OnJudge(ctx);`。
- **等到某个时间**，像上面的 `Report` 一样写 `at beat(8)`，也能换成 `at sec(2)`。定时回调里还要等待时，可写 `at beat(8) override Task Tick(TimerEvent e) { await Time.Sleep(0.25); }`。[同一次通知里谁要等待](callbacks.md#同次派发和等待)

插件的普通方法默认仅供本插件使用，也能显式写 `private`。要让其他插件调用它，声明为 `public`，调用方还得拿到有效的行为实例引用。类的成员可用 `protected` 让派生类访问。嵌套类和枚举的可见范围见[访问修饰符](/pcs-spec/declarations.html#access)。

`override int Order = 10;` 设定同一事件下该类型的默认执行顺序，实例可以单独设置。文件的 `#load_order` 只影响[加载顺序](preprocessing.md)。两颗音符同时匹配一次触摸时，看 `note` 里的 `override float JudgePriority = -0.5f;`，详见[判定优先级和并列规则](judgement.md#设置音符的判定优先级)。

### 给方法参数设默认值

把下面的 `Add` 放在 `plugin` 里面，和 `OnChartStart` 并排。调用时只写一个数，默认加 1。

```pcs
int Add(int x, int by = 1) {
    return x + by;
}
```

| 在回调里调用 | 返回值 | 原因 |
| --- | --- | --- |
| `Add(3)` | 4 | 省略了 `by`，用默认值 1 |
| `Add(3, 2)` | 5 | 第二个位置填入 2 |
| `Add(3, by: 4)` | 7 | 按名字指定 `by` |
| `Add(3, by = 4)` | 7 | 旧稿的等号写法仍可用 |
| `Add(3, 0)` | 3 | 明确传入了 0 |
| `Add(3, 2, by = 4)` | 报错 | 同一参数传了两次 |

声明时先写必填参数，再写可选参数。默认值要能在运行前算出，例如数字、精确分数、常量算术、单个字符串、布尔值、合法的枚举值、`beat(8)` 或 `second(2.5)`。可空类型允许把 `null` 设为默认值。不能读本局的字段、调用自己的方法或执行宿主操作。回调和补丁保留固定签名。

声明默认值用等号，如 `int by = 1`。调用时先按位置传值，再用 `参数名: 值` 指定其余项，可以跳过中间的可选参数。构造函数也能这样调用，如 `new Box(x: 3)`。Pezeditor Alpha.69 和 Phira-Pro Alpha.38 起支持[按参数名传值时写冒号](methods.md#named)，也保留了原来的 `参数名 = 值`。只有省略才使用默认值。类型允许时，`false`、`""`、`null` 也都算明确传入。

在积木里，自定义方法参数旁的「默认值」留空表示必填。调用积木选「省略 · 用默认值」会保留省略。这个写法从 Windows Alpha.36 和 Android Alpha.18 起可用。宿主另有约定，例如 `n.ResetJudgement()` 会保留原时刻，显式给新时刻则会重新安排音符，详见[改判与撤销](judgement.md#改判与撤销)。

## 值、字面量与类型写法

`2/3` 的值取决于接收它的类型。下面三行可以放在同一个回调里。

```pcs
var part = 2/3;
var point = beat(part);
int repeats = part;
```

`part` 保留精确分数，`point` 是三分之二拍这个时间点。`repeats` 必须是整数，按最近整数取整，结果为 1。刚好在两个整数中间时，向远离 0 的一边取整。见[分数拍与重复次数](time.md#三分之二拍与重复次数)。

### 选哪种写法

| 想表示 | 可以这样写 | 容易弄错的地方 |
| --- | --- | --- |
| 整数、带小数的数 | `int n = 48_000;`、`float a = 0.125_000f;`、`double b = 1e1_0d;` | `f` 和 `d` 指定浮点类型。小数点、指数标记和后缀旁边不能紧挨下划线 |
| 开关 | `bool ready = false;` | `true` 和 `false` 不加引号 |
| 一段话 | `string s = "第 {n} 个";` | `{n}` 插入变量值。要显示花括号本身，写 `{{`、`}}` |
| 还没有值 | `int? count = null;` | `?` 放在类型后。数字 0 仍然有值 |
| 一组整数 | `int[] xs = [1, 2, 3];` | 第一个是 `xs[0]`。通过别名或参数写入也会检查类型，`xs[0] = "门";` 会报错 |
| 绝对时刻 | `beat(2/3)`、`second(2.5)`、`sec(2.5)` | 后两种写法等价。`beats`、`seconds` 的复数形式表示[区间](time.md#从第-6-拍到第-8-秒) |
| 二维位置 | `vec2(x, y)` | 先横向，再纵向，形成一个 `Vec2` 值 |
| 正则表达式 | `/^Main_/i` | 表达式需要一个值时可写正则，两个数之间的 `/` 表示除法。标志 `i`、`m`、`s` 各用一次为限 |

换行写 `\n`，双引号写 `\"`，反斜杠写 `\\`。从文件读取 JSON 时，注意区分[文件原文与源码里的字符串](json.md)。

名字可以用字母、下划线和受支持的中文，后面还可以跟数字。`in`、`Task` 等保留字不能用作循环变量，换成 `index` 即可。`//` 注释到行尾，`/* … */` 可以跨行。

`Note[]` 表示音符数组，`Selector<Line>` 表示针对判定线的选择器。遇到 `Beat`、`Seconds`、`ChartTime`、`Interval`、`JsonObject`、控件或事件类型时，查[成员签名](members.md)了解能读哪些值。声明类型只规定变量能装什么，具体音符还得通过绑定或 `Main.GetNotes()` 取得。

泛型最多嵌套 32 层。从最外层到最内层，每条类型路径上的泛型和数组合计最多 64 层，平行的类型参数各算各的。

## 语句与作用域

要数出数组里的正数，可以逐个检查，遇到不合条件的就跳过。把这个方法放到 `plugin` 内，在开场回调里调用 `CountPositive([2, 0, -1, 5])`，结果是 2。

```pcs
int CountPositive(int[] values) {
    int count = 0;
    foreach (value in values) {
        if (value <= 0) continue;
        count++;
    }
    return count;
}
```

`continue;` 只跳过当前元素。换成 `break;` 就会在 0 处退出整个循环，结果变成 1。`return count;` 直接把结果交回调用者，结束整个方法。

| 要解决的问题 | 写法 |
| --- | --- |
| 只在满足条件时执行 | `if (ready) { … } else if (waiting) { … } else { … }`。单条语句可省花括号。嵌套时 `else` 跟最近一个还没有 `else` 的 `if` 配对 |
| 不满足条件就提前结束 | 在 `void` 方法里写 `if not (ready) return;` |
| 需要知道第几次 | `for (int i = 0; i < 4; i++) { … }` 依次取 0、1、2、3 |
| 需要逐个拿到对象 | `foreach (Note n in notes)`、`foreach (var n in notes)`、`foreach (n in notes)` 都可以，后两种从元素推断类型 |
| 满足条件就重复 | `while (count < 4) { count++; }` 或 `while not (done) Step();`。循环体要让条件有机会结束 |
| 修改已有值 | `=`、`+=`、`-=`、`*=`、`/=`、`%=`、`??=` 用于变量、可写成员和可写下标。`++x;`、`x++;`、`--x;`、`x--;` 用于独立语句或循环步进 |

花括号会限定局部变量的使用范围。上例中，循环结束后仍能读 `count`，但不能继续用 `value`。当前 V4 不支持 `using` 语句。

### 非空绑定

`0` 表示有记录且数值为零，`null` 表示还没有记录。把这段放进回调，分别用这两个初值运行。

```pcs
int? count = 0;
if (var n = count) {
    Log.Info("连击数 {n}");
} else {
    Log.Info("还没有记录");
}
```

- 初值是 `0`，输出「连击数 0」。`false` 和空字符串也会进入成立分支。
- 初值是 `null`，输出「还没有记录」。判断沿用 `== null` 的规则，JSON 空值也按此处理。
- 还想试第二个值，可以在 `else` 前加 `else if (var other = backup) { … }`。

右边的表达式只在外层环境算一次。`n` 只在成立分支可用，即使期间执行了 `await`，恢复时仍能读到它。离开分支时，外面同名的变量保留原值。

这个写法从 Windows Alpha.31 和 Android Alpha.15 起可用。`if (n = count)` 不会声明变量。PCS 暂不支持 `?.`。想写 `Pick()?.Width` 时，可以写 `if (var n = Pick()) { double w = n.Width; }`，这里假定你写了一个返回音符或空值的 `Pick()` 方法。

## 表达式与优先级

下例利用 `&&` 的短路规则，只有数组非空才读取第一颗音符。

```pcs
var notes = Main.GetNotes();
if (notes.Length > 0 && notes[0].Above) {
    Log.Info("第一颗音符在上方");
}
```

`&&` 左侧为假就不算右侧，`||` 左侧为真就不算右侧。这叫短路。把上例的左右两项对调，空谱就会先访问一个不存在的音符。

### 四种问号怎么分

| 我想做什么 | 写法 | 会发生什么 |
| --- | --- | --- |
| 允许没有值 | `int? n = null;` | 变量可以是整数或空值 |
| 读不到值时用 4 | `int x = n ?? 4;` | 只给 `x` 赋值，`n` 保持原样 |
| 没有值时填入 4 | `n ??= 4;` | `n` 原来为空时才写入 |
| 根据条件二选一 | `string s = ready ? "开始" : "等待";` | 只计算被选中的一边 |

### 哪一步先算

表中从上到下，优先级逐行降低。想改变顺序就加括号，例如 `(1 + 2) * 3` 得 9，`1 + 2 * 3` 得 7。

| 运算 | 写法 |
| --- | --- |
| 读成员、取下标、调用 | `n.Width`、`data["items"][0]`、`Main.GetLine(0).GetNotes()`、`F<T>(arg)` |
| 前缀 | `!ready`、`-offset`、`+value`、`await F()` |
| 乘、除、取余 | `*`、`/`、`%` |
| 加、减 | `+`、`-` |
| 比大小、查区间、查空值 | `<`、`<=`、`>`、`>=`、`in`、`not in`、`is null`、`is not null` |
| 比相等 | `==`、`!=` |
| 两边都成立 | `&&` 或 `and` |
| 至少一边成立 | `\|\|` 或 `or` |
| 空值回退 | `a ?? b ?? c` 按 `a ?? (b ?? c)` 组合，左边有值就不计算备选项 |
| 按条件选择 | `cond ? yes : no`，嵌套时从右边组合 |

区间比较写 `lo <= x && x < hi`。把它连写成 `lo <= x < hi` 会报错。

### 调用、选择器、匿名函数

花括号在选择器、初始化和方法体中有不同的用法。

| 写法 | 用途 |
| --- | --- |
| `{Line: 0, JudgeTime: beat(4)}` | 选中第 0 条线、第 4 拍的候选音符。筛选条件用冒号。[填到哪里、能填哪些字段](note-selection.md) |
| `new MovingLine { amplitude = 0.5 }` | 创建对象时给字段初值，使用等号。`{ amplitude }` 是 `{ amplitude = amplitude }` 的简写 |
| `n => {}` | 函数体为空，什么也不执行 |
| `n => ({})` | 函数返回一个空选择器 |

选择器的键可以加双引号，如 `{"named value": x, "in": y}`。以选择器开头的独立表达式语句加一层括号，写成 `({Name: x});`，避免被读成语句块。

`F(target, order: 2)` 先写位置参数，再写具名参数。也可以沿用 `F(target, order = 2)`。数组元素、调用参数、方法形参和带括号的匿名形参末尾都可以留一个逗号。`F<Note>(n)` 表示带类型参数的调用。`(await F()).Name` 先等结果，再取成员。

`n => n.Time` 只接一个参数，`(Note n, int i) => i` 接两个。需要多条语句时可写 `(n, i,) => { return i; }`。要立即调用整个匿名函数，写 `(n => n)(1)`。只有接收方支持时才用 `async` 匿名函数。

`new T()`、`new T {}`、`new T() {}` 都表示无参创建，同一个字段只能初始化一次。普通表达式不能省掉 `new` 写成 `T { … }`。在特定调用位置，解析器还认识 `Main.Add(obj)`、`Main.Create(T { power }, order = 2)`、`Main.Bind<T>(target, power = 2)`。使用前要查[目标端的运行接口](host.md)。语法检查通过后，还需在目标版本验证这些接口能否执行。

### 文件、配置与积木的边界

如果保存成功却没有输出，先按顺序检查三处。平常让编辑器维护文件关联即可。

1. **看源码。** 积木和手写视图共用一份 PCS。`extra.json` 的 `scriptEvents` 指向 V4 配置，配置里的 `scripts[]` 指向脚本文件。用了条件编译时，保留完整原稿，运行时只执行被选中的分支。
2. **看实例。** `types[]` 用稳定 ID 关联类型和输入，`startup[]` 保存启动实例，`bindings[]` 负责把行为绑到已有对象。检查是否选错类型、实例是否开启、筛选条件有没有匹配到对象。
3. **看输入。** 确认实例是否覆盖了默认值，是否启用了参数轨道。轨道可以按拍或秒取样。数值事件有起止位置和起止值，按类型可用阶梯、线性或缓动插值。运行中字段的变化不会改写配置中的默认输入。

谱面区块 `Block` 保存一组对象，脚本里的 `{ … }` 可以是语句块，界面上的积木用来编辑脚本。参见[流程图、补全与诊断](callbacks.md#流程图补全与诊断)。

## 用 Code.Execute 运行 Rust

在 Windows 版 Pezeditor 新建一个插件，添加启动实例，然后点「运行草稿」。批准「运行代码」后，下面的例子会在输出区显示 `answer 42`。

```pcs
#request Permission.ExecuteCode
plugin Demo {
    override OnChartStart {
        string code = "let n = 6 * 7; ";
        Code.Execute(code + "println!(\"answer {{}}\", n);");
    }
}
```

`Code.Execute(string source)` 接受一段 Rust 函数体。可以直接写字符串，也可以像上面这样在调用时拼接。它没有返回值，用 `println!` 查看计算结果。

PCS 先计算字符串。字符串中的 `\"` 表示双引号，`{{}}` 表示一对花括号。Rust 最终收到的内容是

```rust
let n = 6 * 7;
println!("answer {}", n);
```

想先验证权限，可以先拒绝运行代码。输出区不会出现 `answer 42`。重新批准并运行草稿，结果才会出现。

### 运行条件

- 文件头声明 `Permission.ExecuteCode`，玩家或预览者还需要批准。撤权后不能继续执行。
- 手机和桌面端都用本机的 rustc 把 Rust 函数体编译为 WebAssembly。代码在独立的 Wasm 实例中运行，不接受宿主函数导入。
- Windows 首次编译会核对随包工具链。校验失败时请修复安装。尽量在开场准备代码，避免每帧拼出不同的程序。判定回调 `OnJudge` 中不能调用这个方法。
- 每段源码最多 16 KiB、512 个词法单元，分组最多嵌套 24 层。每局的每个脚本宿主最多尝试编译 4 次、调用 512 次。同一份代码重复调用可以复用编译结果，两次新编译至少间隔 100 毫秒。
- 每次运行使用新的 Wasm 实例，线性内存上限 4 MiB，执行预算为 500,000 fuel。单次最多输出 32 行，每行不超过 2 KiB，合计不超过 8 KiB。需要保留的状态请放在 PCS 里。
- 旧谱的 `Code.Execute("plugin Module …")` 仍要求直接写入 PCS 模块字面量。它和 [Rust 回调里的 pcs_code](#在-rust-回调中调用-pcs) 都不能运行动态拼接的 PCS 模块。

### 在 Android 上编译运行

Phira-Pro Android Alpha.43 在手机上离线运行 rustc。安装 arm64 版即可，无需 root，也不用单独安装 Rust。旧版 Alpha.42 使用简化的编译器，运行下面的例子前请先升级。

打开含脚本的谱面，选择「开启 PCS」，设置选项，再确认「运行代码」权限。只想检查代码时，可在 Pezeditor Alpha.75 的「脚本预览」里打开「Android Rust」，点击「运行草稿」。预览使用 Windows 版 rustc，按手机端的接口限制执行。切换时会停止当前预览，导出的谱面不变。

如果拒绝了权限，脚本又调用了 `Code.Execute`，游戏会提示调用失败。选择「保留 PCS 脚本」会保留本局脚本开关，不会补授权限或重试这次调用。选择「禁用 PCS 并继续游玩」会关闭本局脚本。想让下面的例子在拒绝时安静地跳过，可以在调用前写 `if (!Granted(Permission.ExecuteCode)) { return; }`。

#### 计算平方和

想让同一段 Rust 程序随玩家的选项改变，可以在开场时读取选项，把数字写进字符串，再调用一次 `Code.Execute`。

```pcs
#request Permission.ExecuteCode
#options ask bool Extra false "计算到 7"
plugin Demo {
    override OnChartStart {
        int n = 5;
        if (Options.Extra) { n = 7; }
        string code = "trait Square {{ fn square(&self) -> i32; }} ";
        code += "struct Num(i32); impl Square for Num {{ fn square(&self) -> i32 {{ self.0*self.0 }} }} ";
        code += "fn total<T: Square>(a: &[T]) -> i32 {{ a.iter().map(|x| x.square()).sum() }} ";
        code += "let n = {n}; let v: Vec<_> = (1..=n).map(Num).collect(); ";
        Code.Execute(code + "println!(\"rustc-{{}}={{}}\", n, total(&v));");
    }
}
```

保持默认选项时，日志输出 `rustc-5=55`。打开「计算到 7」后，日志输出 `rustc-7=140`。

- **PCS 负责拼接。** `{n}` 在编译前变成整数。双写的花括号会还原为 Rust 需要的单个花括号。
- **Rust 负责计算。** `Square` 定义求平方的方法，泛型函数 `total` 接受实现了它的类型。闭包逐项求平方，最后用 `sum()` 求和。
- **到脚本日志看结果。** `println!` 不会自动修改分数或在画面上弹窗。

#### 哪些代码能运行

按 Rust 2021 的函数体语法编写。例如，可以定义局部类型、trait、泛型函数和内联模块，使用闭包、模式匹配、迭代器、标准集合、派生属性和声明宏。变量移动后再使用，仍会收到 Rust 编译错误。先定位到 PCS 的调用行，再检查拼接出的源码。

编译目标是 `wasm32-unknown-unknown`。这里只接收单个函数体，不加载 Cargo 工程、第三方包、外部模块文件、过程宏插件或原生库。沙箱禁止 `unsafe`、外部链接、编译期读取文件或环境，以及文件、联网、进程和线程等系统操作。部分涉及这些能力的名称也受保留字检查。内联 Rust 回调仍只用于桌面。

编译和链接共用 8 秒、512 MiB 的预算。源码里的 `(`、`[` 和 `{` 合计最多出现 128 次，字符串里的也会计入。编译出的 Wasm 文件不能超过 256 KiB。超出限制或隔离环境不可用时，本次调用失败。建议先在开场验证分支，再导出到目标手机上试跑。

## 内联 Rust 回调

如果只需要等待、开场提示、定时或响应按钮，普通 PCS 就能完成。下例面向 **Windows Pezeditor 脚本预览**。Android 端请使用普通 PCS。有关放置代码的位置和各端区别，见[语言索引](../languages.md)。

1. 把 `#request Permission.ExecuteCode` 放在文件头，写在所有类型之前。如果要按条件申请权限，用文件头的 `#if` 和 `#endif` 包住这条请求。
2. 使用固定名称 `plugin WasmProbe`。要从 Rust 调用 PCS，在「实例和输入」中保留一个启用的 `WasmProbe` 独立实例。
3. 运行草稿，审核并批准「运行代码」。下面这份脚本每拍输出「节拍 {已到}」。这里用的是 Rust 原始字符串，花括号属于文字。

```pcs
#request Permission.ExecuteCode
plugin WasmProbe {
    unsafe void OnBeat() {
        let label = r#"节拍 {已到}"#;
        pcs_call("Log.Info", &[PcsValue::String(label.into())]);
    }
}
```

`unsafe void OnBeat()` 每拍执行，`unsafe void OnUpdate()` 每帧执行。每种只写一次，保留空括号和花括号函数体。旧稿里的 `Probe` 对应 `OnBeat`，`Frame` 对应 `OnUpdate`。首次运行需要编译，按拍更新的内容建议放在 `OnBeat`，避免每帧重复计算。

Rust 函数体可以有嵌套块，字符串、字符和注释里的花括号按其内容读取。定时、异步、带参和广播接收用普通 PCS 回调。旧稿的 `unsafe void OnBroadcast()` 不会执行。

即使通过本谱的辅助函数间接调用，目标操作也会检查自己的权限。换谱后重新获取对象。[反复运行同一份草稿](../editor/script-preview.md#反复运行同一份草稿)时，哪怕复用编译结果，字段也会重新初始化。参见[检查错误与权限](../editor/script-preview.md)。

### 在 Rust 回调中调用 PCS

在**至少有一颗音符**的练习谱里，把上例整段换成下例。先取数组中的第一颗音符，再计算 `8 - 3`。如果第一颗的源编号是 0，且差值是 5，每一拍都应见到 `first-note`。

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

这里 `y` 写在 `x` 前面，参数按名字传入，所以结果仍是 `x - y`。`pcs_index` 需要有效下标，空谱不能直接取第 0 颗。

| 想做什么 | Rust 函数体内的写法 |
| --- | --- |
| 用角度计算正弦 | `pcs_call("Sin", &[PcsValue::Int(30)])`。若数字表示弧度，再传第二个参数 `PcsValue::Bool(true)` |
| 按位置调用本实例的同步方法 | `pcs_call("Difference", &[PcsValue::Int(9), PcsValue::Int(4)])` 得到整数 5 |
| 调用对象方法 | 用 `let line = pcs_call("Main.GetLine", &[PcsValue::Int(0)]);` 取第一条线，再用 `pcs_call_on(&line, "GetNotes", &[])` 取这条线上的音符 |
| 给尚未判定的音符指定结果 | `let grade = pcs_get("JudgeResult.Perfect");` 取得枚举值，`pcs_call_on(&first, "ResolveNow", &[grade]);` 提交即时判定。修改判定会提示玩家。已判音符请查[改判与撤销](judgement.md#改判与撤销) |
| 运行独立 PCS 模块 | `pcs_code(r#"plugin Module { void Run() { Log.Info("ok"); } }"#);` 只接受预先检查的源码字面量 |

#### 能调用普通方法，为什么调用这些接口会失败

- **需要等待。** 把 `await Time.Sleep(...)` 或 `await BroadcastAndWait(...)` 放在允许等待的普通 PCS 回调或 `async Task` 方法里。同步 Rust 回调可以用 `pcs_call("Broadcast", …)` 发送消息，接收者稍后执行。见[广播的派发顺序](host.md#实例间广播)。
- **需要当前判定。** 只有音符的 [OnJudge](judgement.md) 能拿到本次 `JudgeContext`。上下文里的 `Resolve`、`ResolveNow`、`Consume`、[ConsumeSlide](judgement.md#只消耗滑动)、`ConsumeHold`、`Dispose` 和 `Reject` 都要依赖这次判定。上表调用的 `ResolveNow` 属于音符对象本身。
- **缺少授权或资源。** 读写文件和解析 JSON 要 `Permission.File`，创建、删除控件或设置图片要 `Permission.UI`，切换自动演奏要 `Permission.Autoplay`。[反射操作](reflection.md#traverse-操作)要 `Permission.ReflectCode`。Rust 不能直接调用 `Input.CreateTouch` 和触点控制方法。需要播放导入的子谱时，使用[普通 PCS 的 Block 调用](layers.md)。

## 按任务找语法

- [预处理指令](preprocessing.md)列出加载顺序、条件编译和事件转交的写法。
- [回调表](callbacks.md)列出事件的触发时机和参数。
- [成员索引](members.md)列出音符等对象的属性和方法。
- [常见脚本任务](tasks.md)有按钮、暂停、改判和读取文件的实例。

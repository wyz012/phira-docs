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
| 音符判定优先级 | 在 `note` 类型体内写 `override float JudgePriority = -0.5f;`。值越小越先匹配。默认 Drag/Hold 为 0，Tap/Flick 为 1。同音符多个处理器的顺序由 `Order` 控制。[比较、并列与触点传递](judgement.md) |
| 普通方法 | `int Sum(int a, int b) { return a + b; }` 默认只供同一声明类型的代码调用，也可显式写 `private`。跨类型调用要求 `public`，并且调用方已持有有效的 PCS 行为实例引用。 |
| 当前绑定音符 | 在已绑定的 `note` 行为方法中，`this` 是当前游戏 `Note`。可以写 `this.Width = 1.25;`，也可以赋给 `Note n`。[`this` 和音符绑定](note-selection.md#用-this-操作已经绑定的音符) |
| 表达式方法 | `int Sum(int a, int b) => a + b;`；`void Say() => Log.Info("开始");`。箭头后有分号。 |
| 定时与异步 | `at sec(2) override void Tick(TimerEvent e) { … }` 或 `at beat(8) override Task Tick(TimerEvent e) { await Time.Sleep(0.25); }`。可挂起的回调也可加 `async`，让同次派发的后续接收者等待本组。 |
| 事件覆写 | 通知方法依[回调表](callbacks.md)声明。可覆写的事件用 `override 返回类型 名称(参数)`；`return base.同名方法(原参数);` 尾部委托。只有 `note` 能覆写 `OnJudge`。 |

定义类型后，在工作台「实例和输入」创建启动实例或绑定已有对象。脚本中的对象创建、添加与绑定写法也能形成语法树，例如 `new T { power = 2 }`、`Main.Add(obj)`、`Main.Create(T { power }, order = 2)`、`Main.Bind<T>(target, power = 2)`。具体宿主须实现相应类型与调用，核对方法见[运行接口](host.md)。

## 值、字面量与类型写法

| 类别 | 示例和规则 |
| --- | --- |
| 基本值 | `int`、`float`、`double`、`bool`、`string`，布尔字面量为 `true`、`false`。用 `var x = expr;` 推断类型。 |
| 数字 | 十进制整数、小数、指数。可写 `48_000`、`0.125_000f`、`1e1_0d`。下划线两侧须为同一部分的数字。后缀 `f` 或 `d` 指定浮点类型。 |
| 分数与整数 | `var p = 2/3;` 得到精确分数。分数或浮点数进入 `int` 位置时按最近整数取整，恰半远离零。例子见[分数拍、秒与定时](time.md)。 |
| 空值、数组、泛型 | `int? n = null;`、`int[] xs = [1, 2, 3];`、`xs[0]`、`Selector<Line>`。强类型数组在初始化、经别名或参数写入时都检查元素类型；`xs[0] = "门";` 会在写入处报错。可空变量用 `T?` 指明类型。 |
| 字符串 | 使用双引号，支持 `\n`、`\"`、`\\` 等转义。插值写 `"第 {i} 个"`，字面花括号写 `{{`、`}}`。文件读入的原文与源码字符串的转义层级见 [JSON](json.md)。 |
| 时间与几何 | `beat(2/3)` 是拍时间点，`second(2.5)` 和 `sec(2.5)` 都是秒时间点。区间可混用端点单位，例如 `Time.Now in seconds(beat(6), 8)`。右端点排除。向量用 `vec2(x, y)`。 |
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

源码保存声明与处理函数。谱面 `extra.json` 的 `scriptEvents` 入口指向 V4 配置，`scripts[]` 列出源文件。配置的 `types[]` 关联类型和输入的稳定 ID，`startup[]` 保存要创建的实例，`bindings[]` 将行为绑定到已有对象。编辑器在保存时维护这些关联。参数轨道的时基可以是拍或秒，数值事件使用起止位置与起止值，插值按类型可用阶梯、线性或缓动。游戏运行中读取的实例字段与配置中的默认输入分别保存。

在工作台先选当前方法再打开流程图。手写代码无法解析时，可以跳到错误行列修正；有效源码即使还在确认输入改名，也可以查看流程图。选择器是表达式，`Block` 对象组是谱面配置，方法中的 `{ … }` 是语句块，这三个位置各有自己的编辑入口。

## 按任务找语法

- [条件分支、定义符号、加载顺序与 base 委托](preprocessing.md)
- [完整回调签名与补全](callbacks.md) · [触点候选、判定覆写、立即结算与消费](judgement.md)
- [按钮、当前触点与限轴拖动](touch.md) · [暂停菜单配置](pause-menu.md)
- [文件权限与读写](files.md) · [JSON 解析、下标、空值与转换](json.md)
- [宿主对象、时钟、控件、计分和资源](host.md) · [V4 成员与方法签名索引](members.md) · [旧稿迁移](legacy.md)

# PCS 语法规范

本页说明一份 `.pcs` 文件能写哪些内容、先写什么、哪些名字能在别处使用。第一次运行脚本，请先看[添加启动实例](index.md#写一条开场日志)。其他语言见[语法规范](../syntax.md)。

| 要查的写法 | 规则 |
| --- | --- |
| 声明怎么排，哪些符号要照写 | [基本写法](#forms) |
| `#options ask`、`#if`、`#request`、`cut` | [文件头和加载顺序](#file) |
| 名字、注释、字符串、数值 | [词法](#tokens) |
| `namespace`、`plugin`、`class`、`enum` | [声明位置](#types) |
| `private`、`protected`、`public`、只读属性 `=>` | [访问修饰符](#access) |
| `var`、`new()`、`List<T>`、`Dictionary<K,V>` | [变量和集合](#values) |
| `??`、`? :`、`+=` | [表达式和赋值](#expressions) |
| `if`、`switch`、`foreach`、`return` | [语句](#statements) |
| `by: 4`、`by = 4` | [具名参数和默认值](#arguments) |
| `override`、`Task`、`await`、`[Global]` | [方法和回调](#methods) |
| `namespace UI`、`Button UI.Start` | [控件和附加回调](#ui) |

## 基本写法 {#forms}

先看一份文件的顺序。文件头写选项和权限，接着声明类型。把开场时要执行的语句放进回调。普通类可以定义在插件前面，也可以写在后面。

左栏的中文表示要填的内容，关键字和标点照写。右栏是写法示例。声明 `BonusSong` 前，请一并保留上一行的 `Song`。

| 写法 | 实例 |
| --- | --- |
| `namespace 名称 { 声明 }` | `namespace Game { int Page = 0; }` |
| `plugin 名称 { 成员 }` | `plugin Lesson { int hits = 0; }` |
| `class 名称 { 成员 }` | `class Song { public int Level = 1; }` |
| `class 名称 : 基类 { 成员 }` | `class BonusSong : Song {}` |
| `interface 名称 { 方法签名 }` | `interface ICounter { int Read(); }` |
| `enum 名称 { 成员, 成员 }` | `enum Mode { Easy, Hard = 3 }` |
| `类型 名称 = 表达式;` | `int hits = 0;` |
| `返回类型 方法名(参数) { 语句 }` | `int Twice(int x) { return x * 2; }` |
| `override 回调名 { 语句 }` | `override OnChartStart { Log.Info("开始"); }` |

`class Song` 定义了一个自用的数据类型。写下 `Song song = new Song();` 才创建对象。此时可以读 `song.Level`，它的值是 1。插件则在编辑器的「实例和输入」中添加启动实例。给一颗音符单独写行为时，用 [`note` 声明和音符绑定](note-selection.md)。

## 文件头和加载顺序 {#file}

文件头用 `#` 开头的指令声明选项、权限和文件顺序。指令独占一行，末尾不写分号。下面的插件根据玩家选择输出不同文字。

```pcs
#options ask bool Hard false "困难模式"

plugin Lesson {
    override OnChartStart {
#if Options.Hard
        Log.Info("困难");
#else
        Log.Info("普通");
#endif
    }
}
```

给 `Lesson` 添加一个启动实例，运行草稿。保持默认值，输出「普通」。重新运行，勾选「困难模式」，输出「困难」。

| 写法 | 生效时间和规则 |
| --- | --- |
| `#options ask bool Hard false "困难模式"` | `Hard` 是名称，`false` 是默认值。玩家开启 PCS 后，带 `ask` 的选项在进谱时询问。去掉 `ask` 仍可读 `Options.Hard` |
| `#group Gameplay "玩法"` / `#endgroup` | 将中间的选项放在同一组，允许嵌套。带总开关时可写 `#group bool Effects true "特效"` |
| `#if 条件` / `#elif 条件` / `#else` / `#endif` | 按本局选项、平台或预定义符号选择分支。先选中的分支生效，不能跨文件配对 |
| `#request Permission.UI` | 向玩家申请界面权限。改为 `#request necessary Permission.UI` 后，如果玩家拒绝，本局回到普通谱面。`Permission.Score` 仅作告知 |
| `#load_order -1` | 设置加载顺序。数值小的文件先加载，缺省为 0，相同值按谱包配置中的顺序加载 |
| `if (条件) cut` | 在预处理和授权后裁切。条件为真，跳过下一条语句、声明或一组花括号中的内容。需要保留另一段时接 `else cut` |
| `[cut(条件)]` | 单独写在声明前。条件为真时跳过该声明。多个标注只要有一个成立就跳过 |

`#if`、`cut` 和普通 `if` 的区别可以用一次权限申请来理解。想让关闭特效的玩家不收到请求，用 `#if` 包住 `#request`。已经申请了权限，想在拒绝后去掉某段代码，用 `if (!Granted(Permission.UI)) cut`。游玩中每次都要根据当时的状态作判断，用普通 `if`。裁切不会撤销已经生效的权限请求。

[选项与条件](options.md) · [预处理与权限](preprocessing.md) · [裁切范围和分支归属](cuts.md)

## 词法 {#tokens}

| 项目 | 规则 | 例子 |
| --- | --- | --- |
| 标识符 | 区分大小写。可以用字母、下划线和受支持的汉字，首字符不能为数字。避开保留字 | `score2`、`_step`、`次数` |
| 注释 | `//` 注释到行末，`/*` 和 `*/` 之间可跨行 | `int n = 2; // 两次` |
| 数值 | 数字之间可加下划线。`f` 表示单精度，`d` 表示双精度 | `48_000`、`0.5f`、`1e2d` |
| 布尔值和空值 | `true`、`false`、`null` 不加引号 | `bool ready = true;` |
| 字符串 | 用双引号包围。`\n` 换行，`\"` 表示双引号，`\\` 表示反斜杠 | `"第一行\n第二行"` |
| 字符串插值 | 用花括号插入变量。两个相同的花括号表示一个字面花括号 | `"第 {n} 拍"`、`"{{n}}"` |

变量声明、赋值、方法调用和 `return` 等语句末尾写半角分号。类、方法或条件分支的代码块以 `}` 结束。要特别留意初始化列表后面的分号，`List<int> a = new() { 1, 2 };` 整行是一条变量声明。

## 哪些声明可以写在一起 {#types}

| 位置 | 可以写的内容 |
| --- | --- |
| 文件顶层和普通 `namespace` | 类、接口、枚举、插件和谱面行为。`public class`、`public enum` 可显式标明公开 |
| 普通命名空间内部 | 还可以直接放有明确类型和初值的共享字段，如 `namespace Global { int MenuID = 0; }` |
| `class`、`interface` | 可嵌套类和枚举。类中还可定义字段、属性、构造函数和方法 |
| `plugin`、`note`、`line`、`noise`、`block` | 定义对应行为的字段、方法、回调，也能嵌套类和枚举 |
| `namespace UI` | 声明界面控件。控件体内可写布局属性、事件处理器、嵌套类和枚举 |
| 方法体、分支和循环的语句块 | 局部变量、局部枚举和执行语句。局部枚举不能加访问修饰符 |

同一命名空间可以分散在多份文件里。已经声明了 `class Menu`，就不能在另一份文件里用 `namespace Menu` 追加内容。需要分组时，改用不同的名字，例如 `namespace Screens`。

同名类型取离使用处最近的声明。类中定义的枚举可以用 `类型名.枚举名.成员名` 访问。若外面还有命名空间，继续加上命名空间名。局部枚举只能在声明它的代码块及其内层使用。

```pcs
enum Page { Home, Songs, Story = 6 }
```

`Home` 的值从 0 开始，`Songs` 是 1。手动指定 `Story = 6` 后，下一个未指定的成员将取 7。名称和数值都不能重复，数值须在有符号 32 位整数范围内。`Page page = 1;` 得到 `Page.Songs`。`Page page = 2;` 会报错，因为上面的声明里没有值为 2 的成员。两个枚举不能因数值相同就互相赋值。

[命名空间字段](dictionary.md#global) · [嵌套类和枚举](objects.md#嵌套类和枚举) · [类和接口](objects.md)

## 访问修饰符 {#access}

在嵌套类型上写 `private`、`protected`，或用 `=>` 简写只读属性，需要 Pezeditor Alpha.69 和 Phira-Pro Alpha.38 或更新版本。

菜单内部要区分「主页」和「选曲」，外面只需要读页码。下面把 `Page` 声明为私有枚举，给外部一个只读属性 `Number` 和一个切换页面的方法 `Open`。

```pcs
class Menu {
    private enum Page { Home, Songs }
    private Page current = Page.Home;

    public int Number => current;

    public void Open() {
        current = Page.Songs;
    }
}

plugin Lesson {
    override OnChartStart {
        Menu m = new();
        m.Open();
        int n = m.Number;
        Log.Info("页码 {n}");
    }
}
```

给 `Lesson` 添加启动实例，运行结果如下。

```output
页码 1
```

先把 `m.Open();` 注释掉，再运行一次。输出会变成「页码 0」。如果在 `Lesson` 中直接写 `Menu.Page.Home`，编辑器会提示访问受限。

如果还有一个 `class PracticeMenu : Menu` 也要用 `Page`，把声明改成 `protected enum Page { Home, Songs }`。此时 `PracticeMenu` 的方法可以用 `Page.Songs`，无关的 `Lesson` 仍无法访问。要让其他插件也能使用它，改成 `public enum`。

| 嵌套类型的声明 | 外层类型及其内部代码 | 派生类及其内部代码 | 其他类型 |
| --- | --- | --- | --- |
| `private enum Page` | 可以 | 不可以 | 不可以 |
| `protected enum Page` | 可以 | 可以 | 不可以 |
| `public enum Page` | 可以 | 可以 | 可以 |
| `enum Page` | 可以 | 可以 | 可以 |

同一张表也适用于嵌套的 `class`。访问全名时，途经的每一级类型都要可见。把私有类里面的枚举标为 `public`，外部仍然不能通过这个私有类访问枚举。完整的派生类例子见[给嵌套类型设置访问范围](objects.md#access)。

PCS 为兼容已有脚本，**未写修饰符的嵌套类和枚举默认公开**。普通类的字段和方法默认私有。`private` 和 `protected` 用于嵌套类型时需要一个外层类型，文件顶层或命名空间下不能直接使用。

`public int Number => current;` 是只读属性，每次读取都计算右侧表达式。把属性写成 `m.Number()` 会被当成方法调用。

`public static` 和 `static public` 在类成员上含义相同。约定先写访问范围，便于查找对外开放的成员。

## 变量和集合 {#values}

显式声明写成 `类型 名称 = 初值;`。用 `var` 时由初值推断类型。普通字段和局部变量需要初值。自动属性可以只写访问器，例如 `public int Count { get; set; }`。

| 写法 | 读取方式 |
| --- | --- |
| `int? best = null;` | `best ?? 0` 在还没有值时取 0 |
| `int[] points = [2, 4];` | `points[0]` 是 2，`points.Length` 是 2 |
| `List<int> beatsList = new() { 2, 4 };` | `beatsList.Add(6);` 后，`beatsList.Count` 是 3 |
| `Dictionary<string,int> hits = new() { "red": 2 };` | `hits["red"]` 是 2。键可能不存在时用 `hits.GetValueOrDefault("red", 0)` |
| `var menu = new Menu();` | 类型由右边的 `Menu` 决定。左侧写了 `Menu` 时，右侧可以简写为 `new()` |

数组和列表的首项下标为 0。字典的键可用 `string`、`int` 或 `bool`。初始化字典时，`"red": 2` 与 `{ "red", 2 }` 都按新增处理，重复键报错。`["red"] = 2` 按写入处理，重复键用最后的值。方括号写法须单独使用。

字段和没有副作用的局部初值可延迟到第一次读取时计算。局部声明中的普通方法调用仍按书写顺序执行。字典在第一次使用时整体初始化，按顺序先算每一项的键，再算它的值。含有副作用的局部字典会在声明时完成这些调用。

[列表操作](objects.md#list) · [字典操作](dictionary.md) · [初值何时计算](objects.md#字段什么时候计算)

## 表达式和赋值 {#expressions}

`int result = 1 + 2 * 3;` 得到 7。要先算加法，写成 `(1 + 2) * 3`。常用运算按以下顺序处理，上面一行的优先级高于下面一行。

| 运算 | 写法 |
| --- | --- |
| 访问和调用 | `item.Value`、`items[i]`、`Read()` |
| 前缀 | `!ready`、`-x`、`+x`、`await Run()` |
| 乘、除、取余 | `*`、`/`、`%` |
| 加、减 | `+`、`-` |
| 比较、区间和空值判断 | `<`、`<=`、`>`、`>=`、`in`、`not in`、`is null`、`is not null` |
| 相等判断 | `==`、`!=` |
| 逻辑与 | `&&`、`and` |
| 逻辑或 | `\|\|`、`or` |
| 空值回退 | `a ?? b` |
| 条件选择 | `ready ? x : y` |

`&&`、`||` 会短路。`a ?? b` 只在 `a` 为空时计算 `b`，`ready ? x : y` 只计算选中的分支。

赋值用 `=`，判断相等用 `==`。可以对变量、可写成员和可写下标使用 `+=`、`-=`、`*=`、`/=`、`%=` 和 `??=`。自增、自减写成单独的语句或循环步进，例如 `i++;`。

时间计算要区分数值和单位。`2/3` 会保留精确分数，`beat(2/3)` 表示三分之二拍，`second(2)` 表示第 2 秒。用 `int` 接收 `2/3` 时会取整为 1。详见[分数与时间](time.md)。

## 语句 {#statements}

| 写法 | 作用 |
| --- | --- |
| `if (ready) { Start(); } else { Wait(); }` | 选择一个分支。普通 `else` 与最近未配对的普通 `if` 配对 |
| `if (var n = Pick()) { … }` | 右侧只求值一次。结果非空时进入分支，`n` 只在分支内有效。0 和空字符串都是有值 |
| `switch (page) { case 0: break; default: return; }` | 选择值只计算一次。相邻标签能共享一段代码，每组动作都要明确退出 |
| `for (int i = 0; i < 3; i++) { … }` | 循环体依次读到 0、1、2 |
| `foreach (var n in items) { … }` | 依次遍历。列表和字典按进入循环时的快照遍历 |
| `while (count > 0) { count--; }` | 每一轮开始前判断条件 |
| `break;` / `continue;` | 前者退出最近的循环或 `switch`，后者进入最近外层循环的下一轮 |
| `return;` / `return value;` | 结束当前方法。需要返回值时写出值 |

`case` 标签可以是整数、无插值的字符串、布尔值或同一枚举的成员。一个 `switch` 只能有一个 `default`，相同的标签不能写两次。分支里能执行到末尾时，补上 `break;`。参见[用 switch 切换菜单页](flow.md#switch)。

## 方法和回调 {#methods}

下例中，`Add` 是插件自己的方法，`OnChartStart` 由运行端在开场时调用。

```pcs
plugin Lesson {
    int Add(int x, int by = 1) {
        return x + by;
    }

    override OnChartStart {
        int a = Add(3);
        int b = Add(3, by: 0);
        Log.Info("{a} {b}");
    }
}
```

运行结果为 `4 3`。第一次省略 `by`，用默认值 1。第二次显式传入 0，保留这个 0。

### 参数名后面写冒号还是等号 {#arguments}

| 写在什么地方 | 写法 | 含义 |
| --- | --- | --- |
| 方法声明 | `int Add(int x, int by = 1)` | 省略 `by` 时用 1。声明默认值用等号 |
| 方法调用 | `Add(3, by: 4)` | 传入 `x = 3`、`by = 4`，结果是 7 |
| 构造函数调用 | `new Box(x: 3)` | 把 3 传给构造函数的形参 `x`，前提是已经声明了对应的 `Box` 构造函数 |
| 旧稿调用 | `Add(3, by = 4)` | 与 `Add(3, by: 4)` 的结果相同 |

声明时先写必填参数，再写有默认值的参数。调用时先写位置参数，再写具名参数。同一参数只能传一次。冒号写法需要 Pezeditor Alpha.69 和 Phira-Pro Alpha.38 或更新版本。

### 选择方法的写法

- **重载**　同名普通方法可以有不同的参数类型。只改返回类型不构成重载。`T Echo<T>(T x) { return x; }` 定义泛型方法，调用时可写 `Echo<int>(3)`。匹配程度相同时，先选非泛型方法，再选需要补入默认值更少的版本。仍然相同就会报歧义。[用一份脚本看重载选择和空值推断](objects.md#choose-overload)。
- **回调**　按[回调表](callbacks.md)写 `override`。可以省略不用的事件形参。例如 `override void OnChartStart(RunEvent e) { … }` 可简写为 `override OnChartStart { … }`。
- **等待**　支持等待的回调可以写 `override Task`，在方法体里用 `await`。`override async Task` 还会让同一次派发中的后续接收者等待。同步判定决策不能等待。
- **标注**　`[Priority(-0.5)]` 调整同组回调次序，数值小的先执行。`[Global]` 让支持穿透的单个回调在子谱运行时继续接收事件。见[父谱与子谱](layers.md#只让一个回调穿透子谱)。

同一个 `=>` 放在不同位置有不同用途。属性名后直接跟 `=>`，方法名后有一对圆括号。

| 写法 | 在哪里使用 | 如何读取或调用 |
| --- | --- | --- |
| `public int Number => current;` | 类中的只读属性 | `m.Number` |
| `int Twice(int x) => x * 2;` | 普通方法 | `Twice(3)` 得到 6 |
| `n => n.Time` | 接受匿名函数的调用位置 | 接收一个音符，返回该音符的时间 |

[按参数名传值](methods.md#named) · [默认值的限制](reference.md#给方法参数设默认值) · [成员签名](members.md)

## 控件和附加回调 {#ui}

在新练习谱的空白脚本中写入以下内容。这个例子不需要插件实例。

```pcs
#request Permission.UI

namespace UI {
    Button Start {
        Position = vec2(0, 0);
        Size = vec2(270, 90);
        Text = "开始";
    }
}

Button UI.Start {
    override OnClick { Log.Info("已点击"); }
}
```

运行草稿，允许画面控件。预览中央会出现一个「开始」按钮，点按后输出「已点击」。

`namespace UI` 内定义控件，外面的 `Button UI.Start` 只追加回调。控件名和类型必须与原声明一致，同一事件只能写一次。访问时用 `UI.Get("Start")`。界面控件的位置以谱面中心为原点，向右和向上为正，逻辑尺寸为 1350 × 900。

[控件属性和触摸](touch.md) · [按任务找示例](tasks.md) · [语法问题速查](reference.md) · [错误定位](debug.md)

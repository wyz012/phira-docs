# 用一个计数器看懂类和接口

适用于 Pezeditor Alpha.57 和 Phira-Pro Alpha.24 起的桌面创作与本地游玩。

希望两个按钮各自记住被按了几次？给每个按钮一个计数器，按下哪一个，就改哪一个计数器里的数字。

```pcs
class Counter {
    private int value = 0;
    public int Add(int step = 1) {
        value = value + step;
        return value;
    }
}

plugin Demo {
    override OnChartStart {
        Counter left = new Counter();
        Counter right = new Counter();
        int a = left.Add();
        int b = left.Add(2);
        int c = right.Add();
        Log.Info("左 {a} → {b}，右 {c}");
    }
}
```

把 `Demo` 加到启动实例后运行草稿。左边先加 1，再加 2，最后是 3。右边只加了 1。每次 `new` 都会创建一个新对象。如果改成 `Counter right = left;`，两个名字指向同一个对象，最后一次加 1 会得到 4。

`private` 让外部代码不能直接改 `value`。调用者只需要知道 `Add` 怎么用。省略参数时它加 1，传入 0 就加 0。

## 同一个调用，换一种算法

把上一段完整替换为下面这份脚本。运行后，输出窗口应该显示 `answer 42`。

```pcs
interface ICounter { int Read(); }
abstract class Counter : ICounter {
    protected int value = 0;
    public Counter(int start) { value = start; }
    public virtual int Read() { return value; }
}
class DoubleCounter : Counter {
    public DoubleCounter(int start) : base(start) {}
    public override int Read() { return base.Read() * 2; }
}
plugin Demo {
    override OnChartStart {
        ICounter counter = new DoubleCounter(21);
        int result = counter.Read();
        Log.Info("answer {result}");
    }
}
```

先看最后四行的调用，再从下往上找实现。

1. `new DoubleCounter(21)` 调用构造函数，`base(start)` 把 21 交给基类保存。
2. 变量的类型是 `ICounter`。这个接口只要求对象提供 `Read()`，不限制它怎样计算结果。
3. `Counter.Read()` 用 `virtual` 允许子类替换实现。`DoubleCounter` 用 `override` 接手，先用 `base.Read()` 读出 21，再乘以 2。

基类写在接口前面，只能有一个。抽象类和接口不能直接用 `new` 创建。字段要写初值。成员默认私有，派生类需要访问时用 `protected`，外部也要访问才用 `public`。静态成员在本次运行中由同一类型的对象共享，重开后重新初始化。

普通类的方法同步执行。需要接收开场或判定回调时，把回调写在插件或相应谱面对象里，再调用自己的类。对象不改变任何宿主授权。

类和接口在源码页编辑。切到积木时，编辑器会保留手写源码，不会把不能表示的类删掉。

## 字段什么时候计算

以下示例适用于 Pezeditor Alpha.60、Phira-Pro Alpha.27 及后续版本。

如果一个字段从来没被读过，就不用计算它的初值。给字段赋值后再去读，读到的是你写入的值。第一次读取成功后，后续读取会复用结果。两个字段不能在计算初值时互相等待。

在方法里，运行时能确认没有副作用的局部表达式也会延后计算。比如写下 `int x = 7; int a = x + 2;`，再把 `x` 改成 10，第一次读 `a` 得到的仍是 9。计算用的是声明那一刻的值。

普通方法调用会保留原来的执行顺序。比如 `int n = Next();` 会调用一次 `Next()`，即使后面没有用到 `n`。如果字典的键或值里有这种调用，走到声明时就会按书写顺序建好整本字典。

延后创建的字典在第一次使用时会一次算完所有键和值。即使只读 `Count`，最后一项中的计算错误也会在这时报告，位置指向原来的表达式。

## 让左侧类型决定 new()

```pcs
Dictionary<string,bool> flags = new() { "":false, "ready":true };
```

这里已经写了键和值的类型。稍后要换成一本新字典，可以直接写 `flags = new();`。如果在声明时用 `var`，就要在右侧写出 `new Dictionary<string,bool>`。左侧类型无法确定时也要写全。

## 属性、重载和泛型方法

`Score { get; set; }` 可以读写。`Name { get; }` 可由当前类的构造函数赋值，别的代码只能读取。

把这个例子单独粘贴到源码页，将 `Test` 加入启动实例。运行后能看到 `red 10 17`。

```pcs
class Box {
    public int Score { get; set; } = 2;
    public string Name { get; }
    public Box(string label) { Name = label; }
    public T Echo<T>(T input) { return input; }
    public int Plus(int n) { return n + Score; }
    public int Plus(string s) { return 17; }
}
plugin Test {
    override OnChartStart {
        Box b = new("red");
        b.Score = 7;
        string name = b.Echo<string>(b.Name);
        int first = b.Plus(3);
        int second = b.Plus("ok");
        Log.Info("{name} {first} {second}");
    }
}
```

`b.Plus(3)` 选中接收整数的版本，取 3 加上当前分值 7。`b.Plus("ok")` 选中接收字符串的版本，直接返回 17。游戏回调仍按固定签名书写，不能拿同名重载代替回调。

方法重载让你用同一个名字接收不同参数。只改返回值或参数名不能区分重载。如果想让同一段逻辑处理不同类型，用泛型方法。例如 `T Pick<T>(T x) { return x; }`，调用 `Pick(4)` 会推断出 `T` 是 `int`，也可以写明 `Pick<int>(4)`。方法体内也可以使用这个类型。例如 `T Copy<T>(T x) { T tmp = Pick<T>(x); return tmp; }`，调用 `Copy("hi")` 时，`tmp` 是字符串。

### 同名方法选中了哪一个 {#choose-overload}

把下面的例子单独放进源码页，将 `Lesson` 加入启动实例，点「运行草稿」。在 Windows Alpha.85 和 Phira-Pro Alpha.44，输出依次为 `2` 和 `7`。

```pcs
enum Mode { A = 0, B = 3 }
plugin Lesson {
    int Pick(Mode mode) { return 3; }
    int Pick(double x) { return 2; }
    int Pair<T>(T? a, T b, int k = 7) { return k; }
    override OnChartStart {
        int first = Pick(1);
        int second = Pair(b = 2, a = null);
        Log.Info("{first}");
        Log.Info("{second}");
    }
}
```

- `Pick(1)` 传入整数。这里两个候选分别接收枚举和小数，PCS 优先把整数扩展为 `double`。想传枚举时写 `Pick(Mode.B)`。如果另有 `Pick(int x)`，整数会直接匹配它。
- `Pair(b = 2, a = null)` 用 `b` 推出 `T` 是 `int`。`a` 允许为空，省略的 `k` 取默认值 `7`。调换两个具名实参的先后，选择结果相同。写成 `Pair(null, null)` 就缺少推断依据。即便显式写了 `Pair<int>`，第二个参数也必须是整数。

有时两个重载同样合适。例如 `Mix(Note a)` 和 `Mix(Touch a)` 都能接收 `null`。编辑器会列出两条签名，点「定位」会选中 `Mix`。可以给这两个操作分别取名，或传入类型明确的音符或触点。调整声明顺序无法消除歧义。

![第 4 行的 Mix(null) 被选中，下方列出接收 Note 和 Touch 的两条签名](../editor/images/pcs-overload-conflict.png)

### 空数组会传给哪个方法 {#typed-empty-array}

下例使用字典，适用于桌面脚本预览和 Phira-Pro。想在浏览器里验证空数组，请看[在网页统计主谱音符数](../editor/web.md#count-notes)。

在 Windows Alpha.87 和 Phira-Pro Alpha.45 中，可以用数组声明的元素类型来区分同名方法。把下面的示例单独放到源码页，将 `Lesson` 加入启动实例，点「运行草稿」。第一行输出应为 `数字 文字 1`。

```pcs
enum Mode { Idle = 0, Up = 3 }

plugin Lesson {
    int calls = 0;
    int[] Read() { calls++; int[] items = []; return items; }
    string Kind(int[] items) { return "数字"; }
    string Kind(string[] items) { return "文字"; }
    string Kind(object item) { return "其他"; }

    override Task OnChartStart {
        var empty = Read();
        Dictionary<string, Mode> actions = new();
        actions.Add("上移", 3);
        var names = actions.Keys;
        actions.Clear();
        string a = Kind(empty);
        string b = Kind(names);
        Log.Info("{a} {b} {calls}");
    }
}
```

- `Read()` 返回空的 `int[]`。用 `var` 接住后，`Kind(empty)` 依然选中接收整数数组的版本。它比接收 `object` 的版本更精确。
- `actions.Keys` 取出当时的字符串键。清空字典后，`names` 仍保留「上移」，`Kind(names)` 会选中 `string[]`。[遍历字典时修改内容](dictionary.md#遍历时修改)
- 把 `var empty = Read();` 这一行删掉，再把 `Kind(empty)` 改为 `Kind(Read())`。重新运行时最后一个数字仍是 `1`。挑选重载不会多执行一次 `Read()`。

## 给属性写自己的读写规则

想把负数自动改成零，可以把检查写在 `set` 里。`value` 代表刚传进来的新值。`get` 决定读取时返回什么。下面的 `Double` 只有 `get`，它直接从当前分数算出两倍，无需再存一份。

```pcs
class Meter {
    private int points = 0;
    public int Score {
        get { return points; }
        set { points = value < 0 ? 0 : value; }
    }
    public int Double { get => points * 2; }
}
plugin LazyDemo {
    override OnChartStart {
        Meter m = new();
        m.Score = -5;
        int low = m.Score;
        m.Score = 4;
        int total = m.Double;
        Log.Info("meter {low} {total}");
    }
}
```

把 `LazyDemo` 加入启动实例再运行。输出为 `meter 0 8`。写了访问器代码，就不能再写自动属性的初值。

## 按顺序保存一组值 {#list}

Pezeditor Alpha.61 和 Phira-Pro Alpha.28 起可用。下面的列表一开始是 `[5, 1, 3]`。在开场回调里逐行看它怎么变。

```csharp
enum Mode { Easy, Hard = 3, Expert, }

plugin ListDemo {
    override OnChartStart {
        List<int> items = new() { 5, 1, 3 };
        items.Add(6);           // [5, 1, 3, 6]
        items.Insert(1, 8);     // [5, 8, 1, 3, 6]
        items[0] += 2;          // [7, 8, 1, 3, 6]
        items.Remove(3);        // 删除值为 3 的第一项
        items.RemoveAt(1);      // 删除下标 1 的 8
        int total = 0;
        foreach (var n in items) {
            total += n;
            items.Add(0);
        }
        int size = items.Count;
        Log.Info("总和 {total}，共 {size} 项");

        List<Mode> modes = new() { Mode.Easy, Mode.Hard };
        modes[0] = Mode.Expert;
        Mode selected = modes[0];
        Log.Info("难度 {selected}");
    }
}
```

输出为「总和 14，共 6 项」和「难度 Expert」。进入 `foreach` 时列表只有 7、1、6，循环按进入时的快照遍历，因此只执行三次。新加的三个 0 会留在原列表里。

这个例子把 `enum` 写在文件顶层。这里 Easy 从 0 开始，Hard 指定为 3，Expert 接着取 4。成员名称和整数值各自唯一，值须在有符号 32 位整数范围内。写 `Mode.Expert` 时可以在 `Mode.` 后按 Ctrl + 空格选成员。枚举和整数能双向转换。例如 `Mode level = 3;` 得到 `Mode.Hard`，`int number = Mode.Expert;` 得到 4。同时有 `Choose(int)` 和 `Choose(Mode)` 时，`Choose(3)` 选整数重载，`Choose(Mode.Hard)` 选枚举重载。写入没有对应成员的整数会报错。常量会在编辑时提示，计算出的值在转换时检查。不同枚举即使数值相同也不能直接互转。

| 想做什么 | 用法 |
| --- | --- |
| 建空表、留容量、复制 | `List<int> a = new();`、`List<int> b = new(8);`、`List<int> c = new(a);`。预留 8 个位置时 Count 仍为 0。直接写 `var b = a;` 会共用同一个列表。 |
| 加入多项 | `AddRange(collection)`、`InsertRange(index, collection)` 接受同类型数组或列表。 |
| 查找 | `Contains(item)` 返回布尔值。`IndexOf(item)` 和 `LastIndexOf(item)` 查找首尾匹配，找不到返回 -1。可再给起点下标和查找数量，后者向前查找。 |
| 删除 | `Remove(item)` 返回是否删到。`RemoveRange(index, count)` 从下标起删指定项数。`Clear()` 清空列表。 |
| 截取和转换 | `GetRange(index, count)` 返回新列表，`ToArray()` 得到数组。 |
| 调整顺序 | `Reverse()`、`Sort()` 原地修改，也能传 `index, count`。默认排序支持数字、布尔、字符串和用户枚举，枚举按声明数值排。 |
| 管理容量 | `Count` 只读。`Capacity` 可读写，不能小于 Count，最多 4096。`TrimExcess()` 用于收回多余容量。 |

下标从 0 开始。改最后一项用 `items[items.Count - 1]`，空表要先检查 Count。输入 `items.` 时，补全会把当前列表的元素类型放进方法签名里。

## 嵌套类和枚举

一个菜单用到的状态，可以直接写在菜单插件里。下面有两个 `Mode`，在 `Demo` 里输入 `Mode.` 可以选 `Expert`，在 `Box` 里只能选 `Idle` 或 `Active`。

```pcs
namespace Game {
    plugin Demo {
        enum Mode { Normal, Expert }
        class Box {
            enum Mode { Idle, Active }
            class Inner { public int Number = 7; }
            public int Read() {
                Inner item = new Inner();
                Mode m = Mode.Active;
                return item.Number;
            }
        }
        override OnChartStart {
            Box b = new Box();
            Mode m = Mode.Expert;
            int n = b.Read();
            Log.Info("{m} {n}");
        }
    }
}
```

把 `Game.Demo` 设为启动实例，会看到 `Expert 7`。从外部访问时写完整名称，例如 `Game.Demo.Mode.Expert` 和 `new Game.Demo.Box()`。声明可以放在使用位置后面。把类写进另一个类型不会自动创建实例。

在普通命名空间、类、接口、`plugin`、`note`、`line`、`noise`、`block` 或 UI 控件体里都能定义类和枚举。嵌套类型省略访问修饰符时仍然公开。普通类里的字段和方法省略访问修饰符时默认为私有。

只在某个回调用到的枚举还可以放在方法内。下面的 `Side` 只在当前代码块中有效。

```pcs
enum Side { Left, Right }
Side side = Side.Right;
if (true) {
    enum Side { Above, Below }
    Side opposite = Side.Below;
    Log.Info("{opposite}");
}
Log.Info("{side}");
```

把这段放进 `OnChartStart`，先输出 `Below`，再输出 `Right`。在需要时按 Ctrl + 空格查看当前可用的成员。嵌套类型和局部枚举需要 Pezeditor Alpha.68 和 Phira-Pro Alpha.37 或更新版本。


## 给嵌套类型设置访问范围 {#access}

菜单基类里有两个枚举。`Rank` 记录难度，子菜单也要用。`Secret` 只在基类里用。把下面的代码粘贴到空白脚本里，给 `Demo` 添加一个启动实例。

```pcs
class Parent {
    protected enum Rank { Low, High }
    protected class Data { public int Number => 5; }
    private enum Secret { Hidden }
}

class Child : Parent {
    public int Read() {
        Rank r = Rank.High;
        Data d = new Data();
        Log.Info("{r}");
        return d.Number;
    }
}

plugin Demo {
    override OnChartStart {
        Child item = new Child();
        int value = item.Read();
        Log.Info("{value}");
    }
}
```

运行草稿，输出两行。

```output
High
5
```

`Child` 继承了 `Parent`，所以 `Read` 能直接使用 `Rank` 和 `Data`。把基类里的 `protected enum Rank` 改成 `private enum Rank`，再试一次。现在 `Read` 不能使用这个枚举了，写成全名 `Parent.Rank` 也不能访问。

`Demo` 没有继承 `Parent`。在它的开场回调里输入 `Parent.`，补全列表不会列出 `Secret`、`Rank` 和 `Data`。要把难度提供给所有插件，把 `Rank` 声明为 `public enum Rank`。

`public int Number => 5;` 定义只读属性。它相当于 `public int Number { get { return 5; } }`。读取时写 `d.Number`，后面不用加括号。给它赋值会报错。

嵌套类型的 `private`、`protected` 和表达式体只读属性需要 Pezeditor Alpha.69 与 Phira-Pro Alpha.38 或更新版本。完整规则见[访问修饰符](/pcs-spec/declarations.html#access)。

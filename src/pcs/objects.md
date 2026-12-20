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

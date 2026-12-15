# 变量和类型，先让数字变起来

上一步打印的文字每次都一样。这次把它改成「还差 3 个」，然后改一个数，让日志自己算出「还差 1 个」。

在[练习谱的源码窗口](index.md#写一条开场日志)里，用下面这段替换上一课的 `Lesson`。**这里的数字由你填写**，下一课再读谱面上的真实音符。

```pcs
plugin Lesson {
    override void OnScriptRunStart(RunEvent e) {
        int goal = 4;
        int placed = 1;
        var left = goal - placed;
        Log.Info("还差 {left} 个");
    }
}
```

点「运行草稿 → 输出」。第一次是 `还差 3 个`。停下来，把 `placed = 1` 改成 `placed = 3` 再运行，就会变成 `还差 1 个`。

## 怎么读一行代码

看 `int goal = 4;`。从左往右读，`int` 说明要记一个整数，`goal` 是给它取的名字，等号右边的 `4` 是一开始的值。这个能用名字反复读取的值叫**变量**。

- `var left = goal - placed;` 先算右边，再把结果放进 `left`。用 `var` 时，PCS 会根据初值决定类型。
- `"还差 {left} 个"` 是一段文字。花括号告诉 PCS 在这里放入 `left` 的值。去掉花括号就会原样打印单词 `left`。
- `left` 记下的是**计算那一刻**的结果。把 `placed` 改了以后，要再执行一次 `left = goal - placed;` 才能得到新的差值。

## 要存的东西是哪一种

| 要记住什么 | 写法 | 常见用途 |
| --- | --- | --- |
| 整数 | `int hits = 0;` | 数量、下标 |
| 带小数的数 | `double width = 1.25;` | 宽度、比例 |
| 是或否 | `bool ready = false;` | 是否允许继续 |
| 文字 | `string label = "开始";` | 文案、日志 |
| 一组同类的值 | `int[] beatsList = [2, 4, 6];` | 依次读取多个拍点 |
| 还没拿到的数 | `int? best = null;` | 区分没记录和记录为零 |

**每个变量都要给初值。** 比如 `int hits;` 会在分号处报错。想从零开始就写 `int hits = 0;`。想表达还没有值就选允许为空的类型，见[非空绑定](reference.md#非空绑定)。

## 一次运行里，哪个数会留下来

下面的脚本连续调用两次 `Count()`。把它当作一个实验，先猜猜第二次会打印几个 2。

```pcs
plugin Lesson {
    int total = 0;

    void Count() {
        int current = 0;
        total += 1;
        current += 1;
        Log.Info("累计 {total}，本次 {current}");
    }

    override void OnScriptRunStart(RunEvent e) {
        Count();
        Count();
    }
}
```

输出依次是 `累计 1，本次 1` 和 `累计 2，本次 1`。

`total` 写在方法外，属于这个实例，叫**字段**。`current` 写在 `Count` 里面，叫**局部变量**，每次调用都从零开始。`+= 1` 是给旧值加一。停止后重新运行，新实例的 `total` 也会从零开始。

下一课：[让脚本根据音符数量做决定](flow.md)。

## PCS V4 语法与消歧

写到一半拿不准某个符号的意思？查[四种问号怎么分](reference.md#四种问号怎么分)、[表达式先算哪一步](reference.md#哪一步先算)或[旧版原文](/old/pcs/language)。

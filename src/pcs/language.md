# 变量和类型 {#变量和类型先让数字变起来}

一段谱计划放 4 颗音符，已经放了 1 颗。用 `goal` 记目标数量，`placed` 记已放数量，两者相减就是还差的数量。这里先手动填写两个数。

点「编译运行」，结果会出现在代码下方。可以直接改代码，按 Ctrl + Enter 再运行。点「重置」恢复原例。

```pcs-run
int goal = 4;
int placed = 1;
var left = goal - placed;
Log.Info("还差 {left} 个");
```

第一次运行会输出 `还差 3 个`。把 `placed = 1` 改为 `placed = 3`，重新运行，结果变成 `还差 1 个`。

网页练习在本机使用 Web PCS 解析器和执行器，每次从头开始。这里只支持基础语句，类型检查和诊断范围有限。含回调、谱面对象或权限的完整脚本请在[练习谱](index.md#写一条开场日志)中运行。把上面的片段放进方法体即可复用。

## 怎么读一行代码

`int goal = 4;` 声明了一个名叫 `goal` 的变量。`int` 表示整数，`4` 是初值。后面的代码可以用 `goal` 读取这个数。

`var left = goal - placed;` 把差值存进 `left`。用 `var` 时，PCS 根据右边的计算结果推断类型。`left` 记住的是声明当时两个数的差值。之后再改 `placed`，要重新执行 `left = goal - placed;` 才能更新差值。

字符串中用 `{left}` 插入变量的值。写成 `"还差 left 个"` 就会原样输出字母 `left`。

## 常用类型 {#要存的东西是哪一种}

`bool` 只记录真或假。把下面的 `hits` 从 3 改为 4，看看输出从哪一次开始变成 `true`。

```pcs-run
int hits = 3;
bool ready = hits >= 4;
Log.Info(ready);
```

| 要记住什么 | 写法 | 常见用途 |
| --- | --- | --- |
| 整数 | `int hits = 0;` | 数量、下标 |
| 带小数的数 | `double width = 1.25;` | 宽度、比例 |
| 是或否 | `bool ready = false;` | 是否允许继续 |
| 文字 | `string label = "开始";` | 文案、日志 |
| 一组同类的值 | `int[] beatsList = [2, 4, 6];` | 依次读取多个拍点 |
| 还没拿到的数 | `int? best = null;` | 区分没记录和记录为零 |

普通局部变量和字段都需要写初值，自动属性可以省略。关于何时计算初值，请看[字段什么时候计算](objects.md#字段什么时候计算)。`int hits;` 会在分号处报错。计数从零开始可以写 `int hits = 0;`。如果要区分「还没有记录」和「记录为零」，用 `int? hits = null;`，读取时见[非空绑定](reference.md#非空绑定)。

## 字段和局部变量 {#一次运行里哪个数会留下来}

下面连续调用两次 `Count()`。`total` 记录累计次数，`current` 只在单次调用里有效。

```pcs
plugin Lesson {
    int total = 0;

    void Count() {
        int current = 0;
        total += 1;
        current += 1;
        Log.Info("累计 {total}，本次 {current}");
    }

    override void OnChartStart(RunEvent e) {
        Count();
        Count();
    }
}
```

输出依次是 `累计 1，本次 1` 和 `累计 2，本次 1`。

`total` 定义在方法外，是实例的字段。第二次调用时它已经是 1，再执行 `+= 1` 就得到 2。`current` 是局部变量，每次进入 `Count()` 都执行 `int current = 0;`，所以两次打印的都是 1。重新运行草稿会创建新实例，`total` 也从零开始。

[从判定线读取实际的音符数量](flow.md)

## PCS V4 语法与消歧

写到一半拿不准某个符号的意思？查 [PCS 语法规范](/pcs-spec/)、[四种问号怎么分](reference.md#四种问号怎么分)、[表达式先算哪一步](reference.md#哪一步先算)或[旧版原文](/old/pcs/language)。

## 一键格式化和保存

在 PCS 窗口切到「源码」，点左侧「格式化」或按 `Ctrl+Shift+F`。没有选区时整理当前文件；选中几行时只整理这些行，缩进仍按外面的花括号计算。按 `Ctrl+Z` 一次撤回整次格式化。只想左右移动选中行时，用 `Tab` 和 `Shift+Tab`。

点「保存」后，按钮会短暂显示「已保存」。这一步把 PCS 应用到当前谱面，回到主窗口还要保存谱面文件。关闭 PCS 窗口时，如果仍有修改，选「保存」提交到谱面，选「只留草稿」留在本机，选「取消」继续编辑。若源码检查失败，窗口会保持打开。

想存一串值可以看[列表和枚举](objects.md#list)，在多个插件之间共享选曲进度可以看[命名空间字段](dictionary.md#global)。

# PCS V4 语法与消歧

查字段与函数声明、控制流、运算符优先级、泛型、匿名函数、正则和对象初始化，见 [V4 完整语法参考](reference.md)。要挑选要判定的音符，见 [Note 筛选与绑定](note-selection.md)。

用 `plugin`、`line`、`note`、`noise` 或 `block` 声明类型。类型内放字段和方法，方法内可以使用条件分支、循环和返回语句。

```pcs
plugin Counter {
    int count = 0;
    override void OnScriptRunStart(RunEvent e) {
        foreach (n in Main.GetNotes()) {
            count = count + 1;
        }
    }
}
```

| 写法 | 规则 |
| --- | --- |
| `foreach (n in xs)` | 等价于 `foreach (var n in xs)`。需要显式元素类型时写 `foreach (Note n in xs)`。 |
| `foreach (int in in xs)` | 编译错误。小写独立单词 `in` 是保留关键字；`index` 可以作名称。 |
| `bool IsPositive(int x) => x > 0;` | 表达式方法将表达式作为返回值，末尾有分号。 |
| `a ?? b` | 仅当左值为空时才求右侧。零、空字符串和 `false` 都是有效值。 |
| `#request Permission.File` | 位于文件头，独占一行，无分号。具体授权范围见[谱面文件权限](files.md)。 |

当条件分支嵌套时，`else` 就近绑定。需要明确外层分支时使用花括号。区间比较写为 `lo < x && x < hi`。字符串和注释中的 `#request` 不声明权限。

需要在编译时裁掉整段源码、给多个脚本排序或显式委托下一处理者时，见[条件编译、加载顺序与覆写](preprocessing.md)。

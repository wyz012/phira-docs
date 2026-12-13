# PCS V4 语法与消歧

沿用[第一个插件](index.md)，把只打印一条消息的示例改为统计当前谱面一条线有多少音符。先在编辑器放几个音符，记下线 0 的数量。

```pcs
plugin Counter {
    override void OnScriptRunStart(RunEvent e) {
        int count = 0;
        foreach (Note n in Main.GetLine(0).GetNotes()) {
            count += 1;
        }
        if (count == 0) { Log.Info("第 0 条线没有音符"); }
        else { Log.Info("第 0 条线有 {count} 个音符"); }
    }
}
```

`plugin Counter` 声明一个作者命名的类型。启动实例后，`OnScriptRunStart` 的花括号内会依次执行。`count` 是本次方法的局部整数，`foreach` 每取得一颗 `Note` 就把它加一。循环结束后，`if` 判断计数，字符串里的 `{count}` 会被换成实际数字。

点击「解析类型」，为 `Counter` 创建独立实例并保存。导出试玩，日志应与线 0 音符数一致。启用 `Counter` 后再增加并导出两颗音符，日志应增加 2。已有连线对象或其他选取条件时，见[Note 筛选与绑定](note-selection.md)。

需要取一次值、判空后再使用时，见[非空绑定](reference.md#非空绑定)。阅读代码遇到其他写法时，从[语句与作用域](reference.md#语句与作用域)、[表达式优先级](reference.md#表达式与优先级)或[回调与补全](callbacks.md)查找。

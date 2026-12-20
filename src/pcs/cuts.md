# 同一份脚本，主谱和子谱各跑一段

适用于 Pezeditor Alpha.57 和 Phira-Pro Alpha.24 起的桌面创作与本地游玩。

假如一份谱既能单独打开，又能放进另一份谱的 Block，你希望它独立游玩时显示标题，嵌入时把位置留给外面的谱。

```pcs
#request Permission.UI

namespace UI {
    [cut(Environment.IsBlock)]
    Label Title {
        Position = vec2(0, 320);
        Size = vec2(400, 70);
        Text = "第一章";
    }
}
```

**条件成立就跳过。** 直接打开这份谱，`Environment.IsBlock` 为 `false`。玩家允许了画面控件，标题会出现。把同一份谱放进 Block，值变成 `true`，加载器跳过整条 `Label Title` 声明。用积木写的主谱仍然是主谱。

打开「PCS 编辑 → 谱面选项」，在「预览 · 主谱」与「预览 · 子 Block」间切换。再看「工程控件」，两次都能找到 Title，点它就能回到声明处。未启用的控件不放到当前画布。这个开关只模拟加载身份，导出时不会把主谱改成子谱。

「工程控件」同时查找主谱工程登记的其他 PCS 文件。附加回调、未启用的声明和 `UI.Create(...)` 的调用位置会单独标记。名称要到运行时才能算出来的控件显示为“动态名称”。列表中的创建语句只说明代码写在这里，是否真正执行要看当时的条件。

## 保留哪一段

```pcs
plugin Intro {
    override OnChartStart {
        if (Environment.IsBlock) cut {
            Log.Info("主谱");
        } else cut {
            Log.Info("子谱");
        }
    }
}
```

| 启动方式 | 跳过 | 实际输出 |
| --- | --- | --- |
| 单独打开 | 第二段 | 主谱 |
| 嵌入 Block | 第一段 | 子谱 |

只需要跳过一条语句或声明时，可以去掉花括号。把目标写在下一行，空行和注释不算。

```pcs
if (!Granted(Permission.UI)) cut
    Log.Info("已允许画面控件");
```

`cut` 后面可以跟起始的 `{` 或注释。包住片段的花括号不产生新作用域。要在多行参数列表中跳过某一段，把相应的逗号一起包住，确保留下的调用仍然合法。

内嵌 Rust 的字符串和注释里可以有 `cut`、`#` 和花括号。要按条件跳过一个 Rust 回调，把标注写在完整的 `unsafe void` 声明前。

普通 `else` 优先和普通 `if` 配对。下面的第一处 `else` 处理游玩中的状态，最后的 `else cut` 才是给子谱的分支。

```pcs
if (Environment.IsBlock) cut
    if (points > 0) { Log.Info("已得分"); }
    else { Log.Info("尚未得分"); }
else cut
    Log.Info("由主谱显示成绩");
```

## 什么时候用标注

`[cut(条件)]` 要独占一行，只修饰紧随其后的一项声明。类、接口、插件、谱面对象、UI 控件、字段、构造函数和方法都可以用。多个标注中任一条件为真，整项声明连同优先级标注都会跳过。

```pcs
plugin Intro {
    [cut(Environment.IsBlock)]
    [cut(Platform.Android)]
    [Priority(-0.5)]
    override OnChartStart {
        Log.Info("桌面或网页主谱");
    }
}
```

标注没有 `else`。函数体内的操作用 `if (条件) cut`。要让两个分支都能在游玩中随时执行，用普通 `if`。

## 为什么控件已经裁掉，仍然申请权限

加载器先处理 [预编译指令](preprocessing.md)，再读取本局选项、平台、预览环境、预定义符号和已声明且获准的权限，最后裁切代码。上面例子的 `#request Permission.UI` 在裁切之前已经生效。如果只想在主谱申请权限，文件头这样写。

```pcs
#if !Environment.IsBlock
#request Permission.UI
#endif
```

条件不能调用用户函数或读取实时分数。运行中撤权会立即限制对应操作，不会重新选择分支。裁掉的代码只检查边界，不注册回调或创建对象。若仍生效的代码依赖被裁掉的声明，请一并处理引用。诊断沿用原始文件的行号和列号。

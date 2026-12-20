# 读取 JSON 对象

在源码里输入 `Dict` 后按 **Ctrl + 空格**，选择 `Dictionary → JsonObject（只读字典）`。实际插入的是 `JsonObject`。可以读 `.Count`、`.Keys`，也可以用 `.ContainsKey("title")` 检查键。这个类型不支持 `Add`、`Remove` 或写入下标。

`Json.Parse(string text)` 从文本读取一个 JSON 对象，返回 `JsonObject`。**每次下标访问也返回一个 `JsonObject` 节点**，无论节点装的是对象、数组、字符串、数字、布尔值还是空值。可以先连续取下标，再由接收变量、参数或返回值的类型决定如何转换。内联和文件读取都需要声明 `#request Permission.File` 并由玩家批准当前谱面版本。[授权、路径和撤销](files.md)

假设谱面内的 `story/intro.json` 内容如下：

```json
{"title":"开场","chapters":[{"name":"序章"}],"credit":null}
```

```pcs
#request Permission.File
plugin Story {
    override void OnChartStart(RunEvent e) {
        JsonObject intro = Json.Parse(File.ReadText("story/intro.json"));
        string title = intro["title"];
        JsonObject firstChapter = intro["chapters"][0];
        string chapter = firstChapter["name"];
        Log.Info(title);
        Log.Info(chapter);
    }
}
```

若数据已经在脚本里，可直接写 `JsonObject options = Json.Parse("{{\"enabled\":true}}");`。PCS 字符串字面量中用双花括号表示一个花括号；从文件读出的 JSON 原文无需转义。传入路径字符串时，解析器会把路径当作 JSON 文本处理。

## 读取字段

| 写法 | 结果 |
| --- | --- |
| `intro["title"]` | 取得字符串节点。赋给 `string title` 时才提取其中的字符串。键按大小写精确匹配。 |
| `intro.ContainsKey("credit")` | 示例中为 `true`，即使该键的值是 `null`。 |
| `intro.Count` | 当前对象的直接成员数，示例中为 3。 |
| `intro.Keys` | 只读的 `string[]`，按 UTF-8 字节升序排列，示例中为 `["chapters","credit","title"]`。 |

对象用字符串键，数组用整数下标。缺键、索引越界或对标量继续取下标会报告运行错误。对于可选字段，先调用 `ContainsKey`；`== null`、`!= null` 和 `??` 可直接处理显式空节点。数组索引从 0 开始。名为 `"Count"`、`"Keys"` 或含句点的键也照常使用方括号读取。

| 节点内容 | 可提取的 PCS 类型 |
| --- | --- |
| 对象、数组 | `JsonObject`、`object[]` |
| 字符串、布尔值、空值 | `string`、`bool`、`null` |
| 无小数点和指数的数 | 有符号 64 位 `int`，越界报错 |
| 带小数点或指数的数 | 有限 `double`，按双精度舍入，溢出报错 |

对象和数组都是深只读快照，包括通过别名取到的子对象。赋给 `JsonObject`、`object` 或 `var` 会保留节点。赋给具体类型、作为具有具体类型的实参或从有返回类型的方法返回时会检查转换。把 JSON 字符串 `"3"` 赋给 `int` 会产生类型错误。

## 在条件中比较字段

对已获文件授权的脚本，下面的条件会记录「节拍器已启用」。下标仍返回节点，`==` 和 `!=` 会按另一侧标量的类型读取它。把节点写在右侧也适用。

```pcs
#request Permission.File
plugin Options {
    override void AfterChartLoad(RunEvent e) {
        JsonObject cfg = Json.Parse("{{\"enabled\":true,\"label\":\"3\"}}");
        if (cfg["enabled"] == true && "3" == cfg["label"]) {
            Log.Info("节拍器已启用");
        }
    }
}
```

如果把第二个比较写成 `3 == cfg["label"]`，游戏会在比较处报告 `$.label` 需要 `int`，实际为 `string`。检查键是否存在请用 `ContainsKey`，检查存在的字段是否为 JSON 空值可用 `== null`。

## 输入错误与边界

根值必须是对象，空对象 `{}` 合法。解析消耗完整输入，接受 JSON 空白，拒绝尾随正文、尾逗号、注释和重复键。键在 JSON 转义解码后比较，例如 `"a"` 和 `"\u0061"` 是同一个键。遇到错误，整次调用失败。JSON 文本语法依据 [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)。

每次解析最多接受 1 MiB 的 UTF-8 输入、32 层容器、16,384 个值。根对象计作第一层和第一个值；键名不占值数。权限检查通过后才会解析正文。使用旧谱中的 `Dictionary<object>` 时，按[旧稿迁移](legacy.md)改为 `JsonObject`。

例如，`int name = intro["chapters"][0]["name"];` 读取到了字符串「序章」。Phira-Pro 的转换诊断应给出当前脚本方法或源码位置、JSON 路径 `$.chapters[0].name`、期望类型 `int` 和实际类型 `string`。缺键和越界分别报告查找失败的位置。

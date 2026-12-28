# 用字典按名称记次数

假设谱面里有红、蓝两个按钮。想知道每个按钮按了几次，可以把按钮名当作**键**，把次数当作**值**。`Dictionary<string,int>` 里的第一个类型管键，第二个管值。

在 Pezeditor Alpha.58 或更新版本打开「PCS 源码」。粘贴下面的脚本，把 `Demo` 加入启动实例，再点「运行草稿」。本地游玩需要 Phira-Pro Alpha.25 或更新版本。

```pcs
plugin Demo {
    override OnChartStart {
        var hits = new Dictionary<string,int>();
        hits.Add("红", 1);
        hits["蓝"] = 2;
        hits["红"] = hits["红"] + 1;
        int red = hits["红"];
        int green = hits.GetValueOrDefault("绿", 0);
        Log.Info("红 {red}，绿 {green}");
        hits.Remove("蓝");
        int count = hits.Count;
        Log.Info("还剩 {count} 条");
    }
}
```

输出窗口依次显示两行。

```output
红 2，绿 0
还剩 1 条
```

查找绿色按钮时用了备用值 0，字典里没有因此多出一条记录。

## 创建字典时填入初值

从 Pezeditor Alpha.59 和 Phira-Pro Alpha.26 起，已知的键值对可以直接写在花括号里。把下面这段放进 `OnChartStart`，输出是 `false`。空字符串也是一个键，字典里有一项。

```pcs
Dictionary<string,bool> a = new Dictionary<string,bool>
{
    "":false,
};
bool flag = a[""];
Log.Info("{flag}");
```

从 Pezeditor Alpha.60 和 Phira-Pro Alpha.27 起，如果左侧写出了类型，也可以用 [`new()` 简写](objects.md#让左侧类型决定-new)，例如 `Dictionary<string,bool> a = new() { "":false };`。

写全类型时，构造函数的 `()` 可以省略，最后一项后面可以留逗号。PCS 也支持 C# 常用的两种初始化写法。

```pcs
var hits = new Dictionary<string,int> { { "红", 1 }, { "蓝", 2 } };
var levels = new Dictionary<string,int> { ["红"] = 1, ["红"] = 3 };
```

- `"红": 1` 和 `{ "红", 1 }` 都相当于调用 `Add`。这两种写法可以混用，遇到重复键就报错。
- `["红"] = 1` 相当于按下标写入。同一个键写两次，后值覆盖前值，所以 `levels["红"]` 是 3。用这种写法时，整本字典的初始化项都要用方括号。

键和值也可以是表达式。脚本按书写顺序逐项处理，每一项先算键，再算值，各算一次。

## 选择合适的写法

| 想做什么 | 写法 | 结果 |
| --- | --- | --- |
| 只添加一个新键 | `hits.Add("红", 1)` | 已有同名键时报错，原值保留 |
| 有同名键就略过 | `hits.TryAdd("红", 1)` | 添加成功返回 `true`，已有键返回 `false` |
| 新增或覆盖 | `hits["红"] = 3;` | 已有键保留原来的遍历位置 |
| 读取已知的键 | `hits["红"]` | 找不到时报告错误位置 |
| 键可能不存在 | `hits.GetValueOrDefault("红", -1)` | 缺失时返回指定值 |
| 检查键或值 | `hits.ContainsKey("红")`、`hits.ContainsValue(3)` | 返回 `bool` |
| 删除一项 | `hits.Remove("红")` | 实际删掉才返回 `true` |
| 全部清空 | `hits.Clear();` | `Count` 变为 0，仍能继续添加 |

省略备用值时，`int`、`float`、`double` 返回零，`bool` 返回 `false`，`string` 返回空串。引用类型可能返回 `null`。如果需要区分“没有这个键”和“存下来的值刚好为零”，先用 `ContainsKey`。

## 遍历时修改

把下面几行放在第一段示例的 `hits.Remove("蓝");` 前面。

```pcs
foreach (var item in hits) {
    string name = item.Key;
    int old = item.Value;
    hits[name] = old + 1;
    Log.Info("{name} 原来是 {old}");
}
```

这里的 `var item` 会推断为 `KeyValuePair<string,int> item`，也可以直接写出这个类型。遍历按插入顺序，先红后蓝。循环开始时已经取好这一轮要看的条目。要改回字典，用 `hits[item.Key]` 赋值。遍历项的 `Key` 和 `Value` 只能读。

`hits.Keys` 和 `hits.Values` 分别取出同一顺序的键数组和值数组。之后清空字典，已经取出的数组仍在。相比之下，`var other = hits;` 让两个变量指向同一本字典，`other.Clear();` 也会清空 `hits`。

如果 `hits` 的类型是 `Dictionary<string, int>`，那么 `hits.Keys` 是 `string[]`，`hits.Values` 是 `int[]`。这两份快照只能读。要给「红」加一分，在字典里写 `hits["红"] = hits["红"] + 1;`。如果把快照传给[同名方法](objects.md#typed-empty-array)，空字典也保留键和值的类型。

## 嵌套字典和补全

键可以用 `string`、`int` 或 `bool`。字符串区分大小写，数字 `7` 和字符串 `"7"` 不能混用。值可以继续放字典。先给外层的键创建内层字典，再写第二层。把下面这段放进 `OnChartStart`，读到的 `title` 是“已点亮”。

```pcs
var labels = new Dictionary<int,Dictionary<bool,string>>();
labels[7] = new Dictionary<bool,string>();
labels[7][true] = "已点亮";
string title = labels[7][true];
```

在源码页输入 `Dic`，按 **Ctrl + 空格** 选择字典，按 **Enter** 或 **Tab** 确认。写到 `labels[7].` 时，补全会显示内层的 `Add(bool key, string value)`。在上面的循环里输入 `item.`，能选 `Key` 或 `Value`。

每本字典最多 4096 项。字符串键的 UTF-8 编码最多 4096 字节。取出全部键、值和遍历都消耗运行预算，反复读取同一项时直接按键查询即可。

字典保存在这次脚本运行的内存中。它本身不要求文件权限，不能用来绕过宿主对象的授权。要从文件读 JSON，请看[读取 JSON 对象](json.md)。旧的 `Dictionary<object>` 仍然不能使用。

## 让多个插件共享选曲状态 {#global}

从 Pezeditor Alpha.61 和 Phira-Pro Alpha.28 起，可直接把带初值的字段写进普通命名空间。比如在主菜单和选曲页之间共享解锁状态。

```csharp
namespace Global {
    Dictionary<string, bool> Unlock = new() {
        "Song_DS": false,
        "Song_A": false
    };
    int MenuID = 0;
}

plugin Menu {
    override OnChartStart {
        Global.Unlock["Song_DS"] = true;
        Global.MenuID++;
        bool unlocked = Global.Unlock["Song_DS"];
        int page = Global.MenuID;
        Log.Info("第 {page} 页，已解锁 {unlocked}");
    }
}
```

第一次开场会显示「第 1 页，已解锁 true」。同一局的其他插件也能用 `Global.Unlock` 和 `Global.MenuID`。重开后字段会重新初始化。要跨局保存进度，需要另外做持久化。

字段必须写出类型和初值。多个 PCS 文件能向同一个命名空间添加不同字段，合并后不能重名。保留 `namespace UI` 给控件使用。需要按顺序遍历歌单时看[列表和枚举](objects.md#list)。

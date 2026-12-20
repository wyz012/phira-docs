# 已退役的 PCS V1

旧稿的替换集中在本页。改好后，用[现行语法参考](reference.md)查声明，用[试玩步骤](index.md#写一条开场日志)检查重新导出的谱包。`#version 1` 无法启用已退役的 V1 清单、类型和计时属性。当前源码可以省略版本行，历史 `#version 4.1` 按当前语法读取。

| 旧稿写法 | 迁移方法 |
| --- | --- |
| `phira-cs1` 清单、`Plugin` 声明 | 在工作台使用小写 `plugin` 声明并新建启动实例。[第一个回调](index.md) |
| 旧计时属性 | 改为方法前的 `at beat(...)` 或 `at second(...)`。[定时示例](time.md) |
| `OnStart(e)`、`base.OnStart(e)` | 改成 `OnChartStart(RunEvent e)` 和 `return base.OnChartStart(e);`。尾调用用于 `EventFlow` 的决定链。[委托规则](preprocessing.md#显式覆写和尾部委托) |
| `OnNoteJudged` | 改为 `AfterJudge(JudgedEvent e)`，再检查接收者是否与音符绑定或订阅。[绑定方式](note-selection.md) |
| `Playback.Pause()`、`Playback.Resume()` | 改为 `Main.Pause()` 与 `Main.Resume()`。[会话暂停](session-pause.md) |
| `#announce necessary Permission.File` | 改为 `#request necessary Permission.File`。[权限声明规则](preprocessing.md#权限提示) |
| `Reflection.HasMember/GetMember/SetMember` | 先取 `Traverse.Create(target).Property(name)`，再分别调用 `Exists()`、`GetValue()`、`SetValue(value)`。[Traverse 示例](reflection.md#traverse-操作) |
| JSON 的 `Dictionary<object>` 别名 | 改用 `JsonObject`，根据读取位置的具体类型提取节点值。[JSON 节点](json.md) |

## 旧 PCS V1 的 Query 谓词

以下是原有两种等价写法。双参数依次为父线和候选音符；单参数形式中 `candidate` 是只读的候选音符。

```text
Main.GetLine(0).GetNotes(Query((parent, n) => n.Time >= 12.0 && n.Time < 16.0))
Main.GetLine(0).GetNotes(Query(parent => candidate.Time >= 12.0 && candidate.Time < 16.0))
```

`Query.Time(startBeat, endBeat)` 在旧稿中按音符头部的拍数取左闭右开区间。迁移时选择编辑器的绑定目标栏，或在脚本中显式枚举并过滤。上面的按秒筛选见[现行遍历示例](note-selection.md#按条件遍历v4)。

## 迁移旧回调

打开「PCS 源码 → 更多 → 迁移旧回调」。先看提示，再确认替换。只处理回调声明和 `base` 委托，保留字符串、注释和自己写的同名普通方法。改完可以按 Ctrl+Z 撤销。用积木写的开场与载入逻辑可以重新生成，导出前看一次生成的源码。

| 旧名称 | 现在的写法 | 需要检查 |
| --- | --- | --- |
| OnChartLoad | AfterChartLoad | 要在创建谱面对象前做的工作单独放进 BeforeChartLoad |
| OnStart、OnScriptRunStart、OnChartStarted | OnChartStart | 跳转不会再触发开场，需要恢复的部分写在 OnChartSeek |
| OnSeeked | OnChartSeek | 先恢复判定记录，再通知脚本 |
| OnJudged、OnNoteJudged | AfterJudge | 改判和撤销看 OnJudgementChanged |
| InPauseMenu | OnPauseMenuUpdate | 菜单进入、更新和退出的参数类型都用 PauseMenuEvent |
| OnChartRetried | 无直接替换 | 每局需要的初始化放到 OnChartStart，不能靠旧局变量识别重开 |

如果条件编译会隐藏一部分旧代码，分别检查各个分支。布局编辑器会按旧格式换算控件尺寸。手写的坐标常量要单独核对，原来用 0.5、0.5 表示画面中心的地方，新坐标是 0、0。

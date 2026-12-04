# 已退役的 PCS V1

当前编辑器和游戏使用同一套 PCS 语法。V1 清单、类型及计时属性已退役，添加 `#version 1` 无法恢复。

正在编写谱面时，请使用 [现行语法](language.md)、[宿主接口](host.md)及 [Traverse 与调用补丁](reflection.md)。

旧稿中的 `Plugin` 类型声明改用小写 `plugin`，并为类型创建启动实例。计时属性改成方法前的 `at beat(...)` 或 `at second(...)`。如果旧稿通过 `Query` 挑选音符，可改用绑定目标栏，或者在脚本里遍历 `Main.GetNotes()`。[第一个回调](index.md) · [分数拍、秒与定时](time.md) · [按条件遍历音符](note-selection.md)

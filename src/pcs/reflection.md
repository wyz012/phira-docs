# PCS V4 受控反射

反射清单第 1 版适用于支持此功能的 PCS V4 本地游玩。先在活动文件头声明 `#request Permission.ReflectCode`。玩家在 Phira-Pro 的原生权限界面确认两次，第二次至少等待 5 秒。拒绝或撤销后，后续反射调用会报告权限错误，已完成的修改保留到本局按原机制重建对象。

| 公开签名 | 作用 |
| --- | --- |
| `bool Reflection.HasMember(object target, string memberName)` | 查询对象是否公开该成员。名称区分大小写。 |
| `object Reflection.GetMember(object target, string memberName)` | 读取公开成员，返回值保留实际类型。 |
| `bool Reflection.SetMember(object target, string memberName, object value)` | 通过游戏原有的 setter 写入公开成员。成功返回 `true`。 |

| 目标类型和成员 | 操作 | 值 |
| --- | --- | --- |
| `Line.Rotation` | 读和写 | `double`，局部角度，顺时针为正 |
| `Line.WorldRotation` | 读 | `double`，世界角度，顺时针为正 |

清单第 1 版公开的是判定线属性。给只读属性赋值、写入未公开名称或传入不兼容的值时，游戏拒绝该调用并保留此前状态。常量名称和已知目标类型可以在编辑时检查。动态字符串在游戏执行时检查，同样只匹配该版本公开的成员。

## 在积木里选成员

在 PCS 工作台选择 V4 的「积木工作台」，用语句面板添加「反射写入成员」。点选积木后，`target` 写对象表达式，例如 `Main.GetLine(0)`。成员下拉框只显示可写属性。选择 `Line.Rotation` 会生成正式名称 `"Rotation"`。如果名称由其它语句决定，选择「运行时表达式」并填写变量名。

```pcs
#version 4.1
#request Permission.ReflectCode

plugin ReflectionDemo {
    at beat(1) void SetFirstAngle(TimerEvent e) {
        Reflection.SetMember(target = Main.GetLine(0), memberName = "Rotation", value = 30.0);
    }

    at beat(4) void SetSecondAngle(TimerEvent e) {
        string member = "Rotation";
        Reflection.SetMember(target = Main.GetLine(0), memberName = member, value = 45.0);
    }
}
```

保存 V4 配置，确认该插件已加入启动实例，再导出 PEZ。用支持清单第 1 版的 Phira-Pro 导入并开启实验 V4。本地游玩验证谱含静态和动态两次旋转，远程 V4 安装仍待开放。

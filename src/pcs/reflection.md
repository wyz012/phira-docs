# PCS Traverse 与调用补丁

`Traverse` 用运行时名字访问公开属性，`#Patches` 为公开调用添加前置或后置处理。两者依赖目标构建的公开清单和玩家批准。本页说明随配套 Windows 构建验证过的本地游玩行为。源码头的声明与条件顺序见[预处理指令](preprocessing.md#文件头先处理)。

## Traverse 操作

用 `Traverse.Create(Main.GetLine(0))` 取得第一条线的 `Traverse` 对象，再调用它的 `Property("Rotation")` 取得 `TraverseProperty`。从 Windows Pezeditor Alpha.25 起，这两个结果可直接传给声明了对应参数类型的 PCS 函数。两种类型不能互换。

在 [Rust 回调](reference.md#在-rust-回调中调用-pcs)中，先用 `pcs_call("Traverse.Create", &[line])` 取得对象，再用 `pcs_call_on(&view, "Property", &[PcsValue::String("Rotation".into())])` 选择属性，其中 `view` 是上一步的返回值。读取属性时对属性对象调用 `GetValue`。执行这些操作还须批准「运行代码」。

先声明 `#request Permission.ReflectCode`。本地游玩时由玩家在 Phira-Pro 原生界面确认两次，两次之间至少等待 5 秒。拒绝、撤销或关闭脚本会阻止后续反射与补丁。

| 签名 | 作用 |
| --- | --- |
| `Traverse Traverse.Create(object target)` | 取得对象的受控反射入口 |
| `TraverseProperty Traverse.Property(string name)` | 选择区分大小写的公开属性 |
| `bool TraverseProperty.Exists()` | 查询属性是否公开 |
| `object TraverseProperty.GetValue()` | 读取属性并保留实际类型 |
| `void TraverseProperty.SetValue(object value)` | 通过游戏原有 setter 写入 |

`Line.Rotation` 支持读写。`Line.WorldRotation` 只读。两者使用顺时针为正的度数。积木可选择公开成员或使用运行时表达式。大小写错误、未公开成员、只读写入和不兼容的值会报告调用位置。

```pcs
#request Permission.ReflectCode

plugin Angles {
    at beat(1) override void Write(TimerEvent e) {
        string member = "Rotation";
        Traverse.Create(target = Main.GetLine(0))
            .Property(name = member).SetValue(value = 30.0);
    }
}
```

## Prefix 与 Postfix

```pcs
#request Permission.ReflectCode

#Patches
{
    [Postfix(Line.Rotation.Getter)] [Order(1)]
    override void VisibleAngle(Line __instance, ref double __return) {
        __return = __instance.original() + 12.0;
    }

    [Postfix(Time.SecondsAtBeat)]
    override void BeatClock(double beat, ref double __return, Function<double,double> __original) {
        __return = __original(beat + 1.0);
    }
}
```

工作台的「添加补丁」按公开清单生成事件帽。处理函数不使用插件 `this`，也不需要创建插件实例。实例入口通过 `__instance` 注入当前对象，目标签名允许修改的参数用 `ref`。公开清单目前包括 `Line.Rotation.Getter`、`Line.Rotation.Setter`、`Line.WorldRotation.Getter` 和 `Time.SecondsAtBeat`。

Prefix 按 `Order`、`#load_order`、注册顺序执行。Postfix 逆序执行。允许跳过时，`bool` Prefix 返回 `false` 可跳过后续 Prefix 与原调用。跳过有返回值的目标前须通过 `ref __return` 写入结果，Postfix 仍会执行。

同对象同入口重入沿当前链继续。Postfix 只在原调用已发生时才能显式重调。实例调用 `__instance.original()`，静态入口声明完整签名的 `Function<…> __original`。无实参表示沿用实际传给原函数的实参。重调绕过当前补丁链，返回的值只有赋给 `__return` 才会替换外层结果。`__original` 只能在当前同步 Postfix 内使用。

这条重入规则也覆盖间接调用。例如，同一条线的 `Rotation` 补丁读取 `WorldRotation`，后者的补丁又读取 `Rotation`，游戏会找到仍在处理这条线的最近一次 `Rotation` 调用，从该位置之后继续补丁链。

补丁错误由原生界面提供继续、重开和退出。继续停用当前故障补丁至本运行代结束，撤销该补丁未提交的参数和结果修改。重开重新注册补丁。

嵌套补丁出错时，继续会恢复等待结果的外层表达式，并保留已求值的操作数、局部变量和调用位置。已经完成的原函数和副作用不会重放。实测中，外层 Prefix 调用 Getter 后遇到内层 Postfix 除零，继续时外层在原位置收到 12°。原 Getter 总计执行一次。

普通协作通知经同步辅助方法触发补丁错误时，也会保留调用位置。假设定时器先记录 `before`，再调用带有故障补丁的方法，最后记录 `after`。玩家选择「继续」后，调用者取得恢复后的结果，两条日志各出现一次。需要当场返回决定的 `OnJudge` 仍按[判定回调](judgement.md)的同步规则处理。

## 退役写法

从旧版 `Reflection`、事件名和语法迁移时，查[旧稿迁移表](legacy.md)。反射与补丁使用本地 Phira-Pro 试玩验证。[Phira-Pro 本地试玩入口](../editor/playtest.md#把第一份-pez-导入-phira-pro)

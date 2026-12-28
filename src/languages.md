# 按语言查教程

查关键字、标点或声明位置，直接看[语言语法速查](syntax.md)。

制谱时最常用的是 **PCS**。先试一次[开场输出](pcs/index.md)，熟悉「运行草稿」和「输出」，再学变量和循环。要改活动页、整屏画面或谱包里的配置时，先看下面的文件和入口。

| 想做什么 | 用什么 | 在哪里写 | 去哪里看结果 |
| --- | --- | --- | --- |
| 数音符、接收按键、控制按钮 | [PCS](pcs/index.md) | Pezeditor 的「PCS 源码」 | 脚本预览的「输出」和预览画面 |
| 编排活动页面的文字、图像和按钮 | [Phira UML](uml/index.html) | 活动的 UML 文件 | 启用活动调试的 Phira 客户端 |
| 给整幅画面叠色、变形或加噪点 | [GLSL 片元着色器](chart-standard/extra/effect/custom-shader.md) | 谱包里的着色器文件，在 `extra.json` 中引用 | 使用该特效的谱面画面 |
| 在运行时拼接 Rust 语句并执行 | [Code.Execute](pcs/reference.md#用-codeexecute-运行-rust) | Windows 或 Android 的 PCS 插件 | 用 rustc 编译为 WebAssembly，参见[手机示例](pcs/reference.md#在-android-上编译运行) |
| 用 Rust 编写整个回调 | [内联 Rust](pcs/reference.md#内联-rust-回调) | Windows 版 Pezeditor 的 `WasmProbe` 插件 | 批准运行代码后看脚本预览的「输出」 |

## PCS 学习顺序

| 顺序 | 课程 | 这一课能做什么 |
| --- | --- | --- |
| 1 | [第一个回调](pcs/index.md) | 看到第一条日志，确认插件已启动 |
| 2 | [变量和类型](pcs/language.md) | 计算还差几个音符 |
| 3 | [判断和循环](pcs/flow.md) | 空线时跳过，逐个读取已有音符 |
| 4 | [方法、参数和返回值](pcs/methods.md) | 把重复计算写成一次调用 |
| 5 | [类、接口和继承](pcs/objects.md) | 给每个计数器保留独立的状态 |
| 6 | [列表和枚举](pcs/objects.md#list) · [字典](pcs/dictionary.md) | 按顺序保存音符，按名字查点击次数 |
| 7 | [拍与秒](pcs/time.md) · [动画](pcs/construction.md) | 按谱面时间改变画面 |
| 8 | [主谱和子谱](pcs/layers.md) | 播放一段练习，再回到原来的位置 |

有现成的脚本时，可以跳到[语法参考](pcs/reference.md)、[回调表](pcs/callbacks.md)或[成员签名](pcs/members.md)。出现错误时先查[脚本排错](pcs/debug.md)。

## 同一个词，在不同文件里怎么读

- **按钮**。谱面里的按钮用 [PCS 控件](pcs/touch.md)。活动页的按钮用 [UML 的 btn 元素](uml/syntax/elements/btn.md)。
- **时间**。PCS 的[拍和秒](pcs/time.md)用于谱面。UML 的 [`t`](uml/syntax/variable.md#内置变量)用于活动页面。GLSL 的 [`time`](chart-standard/extra/effect/custom-shader.md#内置变量)由渲染端传入。
- **坐标**。活动页面按[屏幕宽度 2](uml/syntax/coordinate.md)布置。谱面 UI 使用[谱面坐标](pcs/touch.md)。片元着色器按纹理坐标取色。

## 只要改文件里的值

把歌曲名、难度和谱师写进[谱面信息](chart-standard/chartinfo.md)。查音符和事件字段时，先确认格式是 [RPE](chart-standard/chart-format/rpe/index.md)、[PE](chart-standard/chart-format/pe/index.md) 还是 [Official](chart-standard/chart-format/phi/index.md)。视频、特效和参数动画见[谱面扩展](chart-standard/extra/index.md)。

想补充新教程或查示例里的符号含义，见[文档规范](standards.md)。

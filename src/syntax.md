# 语言语法速查

写谱面脚本，直接看 **[PCS 语法规范](/pcs-spec/)**。想让菜单在开场时显示，查[控件声明](/pcs-spec/bindings.html#ui)。想让一个枚举只在当前类里使用，查[访问修饰符](/pcs-spec/declarations.html#access)。

| 正在编辑的内容 | 语法 | 运行入口 |
| --- | --- | --- |
| `.pcs` 谱面脚本 | [PCS](#pcs) | Pezeditor 的「PCS 源码 → 运行草稿」 |
| `.uml` 活动页面 | [Phira UML](#uml) | 启用活动调试的 Phira 客户端 |
| `.frag` 画面特效 | [GLSL](#glsl) | 在 `extra.json` 引用文件后播放谱面 |
| `.pcs` 里 `unsafe void` 的函数体 | [内联 Rust](#rust) | Windows 版 Pezeditor 的脚本预览 |

## PCS 谱面脚本 {#pcs}

下面的脚本只在开场时运行一次。把它粘贴到空白练习谱，打开「更多 → 实例和输入」，给 `Lesson` 添加一个独立实例。

```pcs
plugin Lesson {
    override OnChartStart {
        int count = 3;
        Log.Info("音符数 {count}");
    }
}
```

点「运行草稿」，在「输出」中能看到这一行。

```output
音符数 3
```

`plugin` 后面是插件名，`OnChartStart` 是开场回调。字符串里的 `{count}` 会换成变量值。改成 `{{count}}` 就会原样输出 `{count}`。

[文件头与声明](/pcs-spec/loading.html#file) · [类和枚举](/pcs-spec/declarations.html#types) · [表达式](/pcs-spec/expressions.html#expressions) · [语句](/pcs-spec/statements.html#statements) · [方法和回调](/pcs-spec/methods.html#methods) · [常见问题](pcs/reference.md)

## Phira UML 活动页面 {#uml}

在[活动调试文件](uml/debugging.md)里写下面两行。

```uml
let left = 0.1
p(x: left, y: 0.2) {欢迎参加}
```

页面左上方会出现「欢迎参加」。把 `left` 改成 `0.5`，文字会往右移。

| 写法 | 规则 |
| --- | --- |
| `let 名称 = 表达式` | 定义变量。后面的元素可以按名称读取它 |
| `元素名(属性名: 值, 属性名: 值)` | 属性用冒号赋值，多项用逗号分隔 |
| `p(…) {文字}` | 段落在花括号里写正文。其他元素的内容用各自的属性指定 |
| `[左, 上, 宽, 高]` | 表示矩形。屏幕宽度为 2，横坐标 1 在屏幕中间 |
| `# 说明` | 注释写在井号后，不能只写一个井号 |

[UML 基础语法](uml/syntax/index.html) · [类型](uml/syntax/type.md) · [表达式](uml/syntax/expression.md) · [元素](uml/syntax/element.md) · [按钮](uml/syntax/elements/btn.md)

## GLSL 片元着色器 {#glsl}

下面的着色器会把画面的每个像素变成红色。在练习谱的根目录新建 `red.frag`，写入以下内容。

```glsl
#version 100
precision mediump float;

void main() {
    gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);
}
```

在同一目录新建 `extra.json`。已有这个文件时，只把下面数组里的对象追加到原来的 `effects` 中。

```json
{
  "effects": [
    {
      "start": [2, 0, 1],
      "end": [4, 0, 1],
      "shader": "/red.frag"
    }
  ]
}
```

在支持自定义着色器的客户端播放练习谱。第 2 拍开始，谱面变成纯红色，到第 4 拍恢复。`vec4` 中的四个数依次表示红、绿、蓝和透明通道。把前两个数交换，画面就会变成绿色。

- 文件使用 GLSL 1.00。`void main()` 是着色器的入口。`gl_FragColor` 是当前像素输出的颜色。
- `shader` 里的路径从谱包根目录开始，首字符要写 `/`。内置特效写名称，不加 `/`。
- 要控制颜色的浓淡，给 `uniform` 参数设置默认值，再从 `extra.json` 传入变化的值。完整例子见[自定义着色器](chart-standard/extra/effect/custom-shader.md#示例)和[参数动画](chart-standard/extra/effect/index.md#示例)。

## PCS 内联 Rust {#rust}

下面是一份完整的 `.pcs` 文件，只有 `OnBeat` 的花括号内部使用 Rust 语法。此例用于 Windows 版 Pezeditor，请先看[内联 Rust 的运行条件](pcs/reference.md#内联-rust-回调)。

```pcs
#request Permission.ExecuteCode

plugin WasmProbe {
    unsafe void OnBeat() {
        let message = "新的一拍";
        pcs_call("Log.Info", &[PcsValue::String(message.into())]);
    }
}
```

为 `WasmProbe` 添加一个独立实例。检查代码并批准「运行代码」后开始播放，每拍会输出一次「新的一拍」。第一次运行要等待编译。

`unsafe void OnBeat()` 按拍调用。换成 `unsafe void OnUpdate()` 就会每帧调用。两种入口都不带参数，每种只写一次。`pcs_call` 的第一个参数是方法名，第二个参数是按顺序排列的参数列表。调用受保护的方法仍然需要对应权限。

[在 Rust 回调中访问音符](pcs/reference.md#在-rust-回调中调用-pcs) · [权限声明](pcs/preprocessing.md#权限提示)

---

想从第一课学起，请看[语言教程](languages.md)。给本站写文章时，示例和参数表的格式见[文档规范](standards.md)。

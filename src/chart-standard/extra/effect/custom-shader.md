# 自行编写着色器

要让画面从第 2 拍开始变红，到第 4 拍恢复原色，需要两个文件。

- `tint.frag` 决定画面颜色。它是一个用 GLSL 1.00 编写的片元着色器。
- `extra.json` 指定特效的起止拍和文件路径。写 `"shader": "/tint.frag"` 时，开头的 `/` 表示从谱包根目录找文件。省略它，播放器就会按内置特效名查找。

先看[完整示例](#示例)，再对照下面的声明查变量。

## 内置变量

播放器会提供以下变量。在着色器里声明需要用到的变量即可。

```glsl
varying vec2 uv; // 材质 UV
uniform vec2 screenSize; // 屏幕大小（注意是整个屏幕，并不只是谱面部分）
uniform sampler2D screenTexture; // 屏幕材质（同样也是整个屏幕的材质）
uniform float time; // 谱面时间，以秒为单位
```

下面三个名字由渲染器使用，定义自己的参数时请避开它们。

```glsl
uniform mat4 Model;
uniform mat4 Projection;
uniform vec2 UVScale;
```

## 着色器变量

想在谱面里调整红色的浓淡，可以声明一个 `uniform` 参数。

```glsl
uniform type name; // %def%
```

把 `type` 换成 `float`、`vec2` 或 `vec4`，把 `name` 换成参数名，在两个百分号之间填默认值。三项都要写。下面的例子把参数取名为 `factor`，默认值为 0.5。

## 示例

把下面的完整代码保存为 `tint.frag`，放在谱包根目录。参数 `factor` 控制红色的强度。

```glsl
#version 100
precision mediump float;

varying lowp vec2 uv;
uniform sampler2D screenTexture;

uniform float factor; // %0.5% 0..1

void main() {
  gl_FragColor = mix(texture2D(screenTexture, uv), vec4(1.0, 0.0, 0.0, 1.0), factor);
}
```

### 把着色器放进谱包

在新练习谱的 `extra.json` 中写入下面的内容。如果已经有 `effects` 数组，只追加里面的特效对象，保留原来的配置。

```json
{
  "effects": [
    {
      "start": [2, 0, 1],
      "end": [4, 0, 1],
      "shader": "/tint.frag"
    }
  ]
}
```

### 运行结果

在支持自定义特效的客户端播放这张谱。从第 2 拍到第 4 拍，谱面画面应叠上一层半透明的红色。把 `%0.5%` 改为 `%0.0%` 后重新加载，画面应保持原色。改为 `%1.0%` 则只剩红色。

### 没有看到效果时

确认播放位置在特效的起止拍之间。再检查谱包根目录下是否有 `tint.frag`，以及配置里的路径是否以 `/` 开头。要让颜色强度随拍点变化，见[用 vars 设置动画](index.md#示例)。

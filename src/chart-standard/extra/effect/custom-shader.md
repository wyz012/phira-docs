# 自行编写着色器

用于特效的着色器是片元着色器。你可以自行编写着色器并将其附加于谱面压缩包中。在 `shader` 字段，你需要填写 `/shader路径`。注意这里的 `/` 是必不可少的，它将内置着色器和自定义着色器区分开来。

为保证兼容性，着色器版本要求为 GLSL 1.00。

## 内置变量

prpr 为着色器内置了如下变量：

```glsl
varying vec2 uv; // 材质 UV
uniform vec2 screenSize; // 屏幕大小（注意是整个屏幕，并不只是谱面部分）
uniform sampler2D screenTexture; // 屏幕材质（同样也是整个屏幕的材质）
uniform float time; // 谱面时间，以秒为单位
```

还有一些变量是虽然存在，但在片元着色器中使用无意义的。在定义自己的变量时，你应该避免与它们重名：

```glsl
uniform mat4 Model;
uniform mat4 Projection;
uniform vec2 UVScale;
```

## 着色器变量

为了在谱面中可以指定参数，你需要这样定义你的着色器 `uniform` 变量：

```glsl
uniform type name; // %def%
```

其中 `type` 为类型，目前支持 `float`、`vec2` 和 `vec4`；`name` 为变量名；`def` 为默认值。三个都是不可缺少的。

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

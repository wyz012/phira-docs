# UML 文档

Phira 的 UML 用来描述活动页面。要在活动介绍里放标题、图片或跳转按钮，就在活动的 UML 文件里写元素。要在游玩时加一个随判定线移动的按钮，去看 [PCS 控件](../pcs/touch.md)。

## 在页面中间写一行字

准备一个启用了 `event_debug` 的 Phira 客户端，按[调试说明](debugging.md)在可执行文件旁创建 `test.uml`。把下面两行保存到文件，进入活动并下滑一屏。

```uml
let middle = 1
p(x: middle, y: 0.3, ax: 0.5, size: 1) {欢迎参加}
```

应能在页面上部看到横向居中的「欢迎参加」。把 `ax` 改为 `0`，文字会从屏幕中线开始向右排。

## 读懂这两行

- `let middle = 1` 定义变量。活动页的宽度为 2，所以中线的横坐标是 1。
- `p` 画一段文字。圆括号里用逗号分隔参数，花括号里放要显示的内容。
- `x` 和 `y` 决定位置，`ax` 决定文字的哪一处对准横坐标。写成 `0.5` 就用文字的中点对齐。
- `size` 控制文字大小。想让标题比正文小一点，可以把它改为 `0.8`。

## 看不到文字时

先核对文件名和[调试开关](debugging.md)。如果能看到活动原有的内容，确认打开的是刚才启用调试的客户端。如果文字在屏幕外，先还原上例的坐标，再检查[坐标原点](syntax/coordinate.md)和[颜色](syntax/elements/p.md)。

## 继续学习

[基础语法](syntax/index.html) · [图片](syntax/elements/img.md) · [按钮](syntax/elements/btn.md) · [页面切换](advanced/page_switch.md) · [活动源码示例](examples/xmas-2024.md)

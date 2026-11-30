# 第一个 PCS 回调

PCS 是谱面脚本语言。下面的例子使用实验方言 `phira-cs4`。在 Pezeditor 打开谱面的脚本面板，选择 V4，在源代码页输入：

```pcs
plugin Intro {
    override void OnScriptRunStart(RunEvent e) {
        Log.Info("脚本实例开始运行");
    }
}
```

点「解析类型」。在 V4 配置中为 `Intro` 创建插件实例，保存配置，再用支持 V4 的 Phira-Pro 运行谱面。只声明类型时，配置中还没有要启动的实例。Pezeditor 的源代码面板可以解析和保存脚本，真实回调由游戏宿主调度。

在 `plugin Intro {` 后另起一行输入 `On`，或按 **Ctrl+空格**，选择适用于插件的回调。若要响应某个音符自己的判定，就在 `note` 类型里定义相应方法，并将该行为绑定到音符。

要指定某条线或某一拍的音符，从 [Note 筛选与绑定](note-selection.md) 开始。要控制一次点按如何传到下一颗音符，或修改最终判定，见[触点判定与覆写](judgement.md)。

按语法查找时，使用 [V4 完整语法参考](reference.md)、[命名回调表](callbacks.md)和[宿主接口](host.md)。旧谱面的 `Plugin`、属性事件与 `Query` 见 [V1 语言参考](legacy.md)。

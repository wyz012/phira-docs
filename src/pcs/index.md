# 第一个 PCS 回调

PCS 是谱面脚本语言。下面的例子使用实验方言 `phira-cs4`。在 Pezeditor 打开谱面的脚本面板，选择 V4，在源代码页输入：

```pcs
plugin Intro {
    void OnStart(RunEvent e) {
        Log.Info("谱面开始");
    }
}
```

点「解析类型」。在 V4 配置中为 `Intro` 创建插件实例，保存配置，再用支持 V4 的 Phira-Pro 运行谱面。只声明类型时，配置中还没有要启动的实例。Pezeditor 的源代码面板可以解析和保存脚本，真实回调由游戏宿主调度。

在 `plugin Intro {` 后另起一行输入 `On`，或按 **Ctrl+空格**，选择适用于插件的回调。若要响应某个音符自己的判定，就在 `note` 类型里定义相应方法，并将该行为绑定到音符。

继续阅读[语法](language.md)、[完整的命名回调表](callbacks.md)和[文件权限](files.md)。

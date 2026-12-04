# 第一个 PCS 回调

PCS 是给谱面添加交互和定时动作的脚本语言。在 Pezeditor 打开谱面，点顶栏「脚本」。可以直接[用积木搭一个开场事件](block-project.md)，也可以在「源码与高级配置」里选择 V4，写下第一个回调。

```pcs
plugin Intro {
    override void OnScriptRunStart(RunEvent e) {
        Log.Info("脚本实例开始运行");
    }
}
```

点「解析类型」。在 V4 配置中为 `Intro` 创建插件实例，保存配置，再用支持 V4 的 Phira-Pro 运行谱面。只声明类型时，配置中还没有要启动的实例。Pezeditor 的源代码面板可以解析和保存脚本，真实回调由游戏宿主调度。

导出 `.pez`，在启用 PCS V4 的 Phira-Pro 中导入并开始游玩。脚本日志中应当出现「脚本实例开始运行」。使用通过环境变量启用 V4 的 Windows 开发版时，在启动游戏的 PowerShell 窗口先设置 `$env:PHIRA_EXPERIMENTAL_V4 = '1'`。

想让这句话在第 6 拍出现？把上例的方法声明改成 `at beat(6) override void AtSix(TimerEvent e)`，保留方法体，再导出试玩。这个回调跟随谱面的 BPM 表。要写三分之二拍，或让一个区间从第 6 拍持续到第 8 秒，见[分数拍、秒与定时](time.md)。

在 `plugin Intro {` 后另起一行输入 `On`，或按 **Ctrl+空格**，选择适用于插件的回调。若要响应某个音符自己的判定，就在 `note` 类型里定义相应方法，并将该行为绑定到音符。

要指定某条线或某一拍的音符，从 [Note 筛选与绑定](note-selection.md) 开始。要控制一次点按如何传到下一颗音符，或修改最终判定，见[触点判定与覆写](judgement.md)。

按语法查找时，使用 [V4 完整语法参考](reference.md)、[命名回调表](callbacks.md)和[宿主接口](host.md)。如果手头示例仍写作 `Plugin` 或使用旧计时属性，见[旧稿迁移](legacy.md)。

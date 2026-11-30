# 用脚本暂停谱面

`void Main.Pause()` 暂停本局的音乐、谱面时钟和游玩判定。`void Main.Resume()` 清除这项暂停。它们都没有参数。当前会话的所有脚本实例共用一个暂停状态，所以一个插件暂停后，另一个插件的按钮调用一次 `Main.Resume()` 即可恢复。重复调用不会叠加暂停，发起暂停的任务结束后也不会自动恢复。

暂停时仍可用谱面控件、触点、拖动和广播。异步任务里的 `await Time.Sleep(0.25)` 继续按现实时间等待，而 `Time.BaseSeconds` 保持在暂停时刻。`at beat(3)` 等定时事件会在恢复后真正播到该拍时触发。

## 用积木添加暂停与继续

1. 打开“代码积木”，在要暂停谱面的事件里加入“暂停内容”。
2. 在控件布局中创建按钮，给按钮绑定一个 `ClickEvent` 处理函数，并在源码文件头声明 `#request Permission.UI`。玩家批准后，谱面可显示这个按钮。
3. 给按钮的处理函数加入“恢复内容”。下例将暂停和继续交给两个插件。

```pcs
#request Permission.UI

plugin ChartFlow {
    at beat(1) override void StopForPrompt(TimerEvent e) {
        Main.Pause();
    }
}

plugin PromptControls {
    override void Continue(ClickEvent e) {
        Main.Resume();
    }
}
```

在实例面板分别启动 `ChartFlow` 和 `PromptControls`，并在按钮的点击事件绑定 `PromptControls.Continue`。

## 判定与原生菜单

- 暂停期间的触点操作可以驱动控件。恢复后只按恢复时的新玩法输入判定，暂停期间的点击或持续按住按钮的手指不会顺带触发 Tap。
- 暂停前接住的 Hold 保留进度，暂停期间松手不会当场 Miss。恢复时手指仍在有效位置即可续接。已离开有效位置的 Hold 从恢复点开始使用当前判定模式的松手宽限。
- 玩家原生暂停菜单保有独立的暂停状态。`Main.Pause()` 不会打开该菜单，也不会触发菜单回调。玩家打开原生菜单后，即使脚本的暂停已经解除，仍由玩家从菜单继续。
- Pezeditor 通过“同步预览”接收匹配修订的脚本暂停状态时，联动侧栏会标明暂停原因。实际运行脚本、音乐与判定的宿主是 Phira-Pro。单独在 Pezeditor 播放预览时不会执行 PCS。

旧代码中的 `Playback.Pause()`、`Playback.Resume()` 已退役，编辑器会定位并提示 `Main` 上的替代方法。`Playback.SeekBeat` 和 `Playback.SeekSeconds` 仍可用于定位谱面。

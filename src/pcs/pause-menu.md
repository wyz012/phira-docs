# 编辑暂停菜单

在 PCS 编辑窗口打开「暂停菜单」。点「添加标签」，把文字改成「间奏」，把 X 设为 −337.5、Y 设为 225。保存后在支持该配置的 Phira-Pro 中打开暂停菜单，标签应在画面左上方，距左边和上边各四分之一。要撤掉全部改动，点「恢复原生菜单」。

控件中心沿用[谱面坐标](touch.md)。中心是 (0, 0)，往右 X 增大，往上 Y 增大。老谱包的 `pauseMenu.components` 仍把这个例子保存成 `x=0.25`、`y=0.25`，编辑器负责换算。

## 点暂停后记录一次选择

`Main.Pause()` 只停谱面时钟。要观察玩家进菜单和离开菜单，给插件添加这两个回调。

```pcs
plugin MenuLog {
    override OnPauseMenuEnter { Log.Info("打开菜单"); }
    override OnPauseMenuExit(PauseMenuEvent e) {
        if (e.Action == PauseMenuAction.Continue) { Log.Info("继续游玩"); }
    }
}
```

菜单显示期间运行 `OnPauseMenuUpdate`。退出时只通知一次，`e.Action` 是 `Continue`、`Restart`、`Exit` 或 `None`。进入时启动的菜单等待任务会在关闭时取消。菜单里的脚本不能跳转谱面时间。

要监听原生按钮本身，用 [Button SystemUI.Pause](touch.md#改原生暂停按钮) 等按钮声明，申请 `Permission.SystemUI` 并取得玩家授权。退出按钮是 `SystemUI.Back`。按钮回调不能取消玩家的退出或重开。

旧谱如果用 `SystemUI.SetVisible` 隐藏菜单里的退出、重开或继续按钮（`pause/back`、`pause/restart`、`pause/continue`），同样需要声明并获得 `Permission.SystemUI`。这些按钮隐藏后，原来的位置也点不到了。玩家撤销授权后，菜单恢复显示这些按钮。只改变分数、连击等 HUD 的显示仍然免授权。

## 留出返回入口

调整退出按钮的动作、位置、文字或移除它时，游戏保留左上角的备用退出入口。第一次点按提示确认，再点一次退出。脚本不能移除这个入口。重开是否可用仍取决于游玩模式。

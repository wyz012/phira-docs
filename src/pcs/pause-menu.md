# 编辑暂停菜单

在 Pezeditor 的 PCS 工作台打开 V4 的「暂停菜单」页。选择现有组件可以修改动作、文字或中心位置，也可以添加按钮、添加文字标签、移除组件。保存 V4 配置后，在支持该配置的 Phira-Pro 构建中试玩。点「恢复原生菜单」可撤销自定义布局。

V4 配置使用可选的 `pauseMenu.components` 数组，数组列出实际存在的组件。省略整个 `pauseMenu` 使用原生布局。显式保存空数组会移除作者可编辑的全部组件。组件的 `action` 可选 `back`、`restart`、`continue` 或 `label`；`x` 和 `y` 为组件中心点在暂停区域的相对坐标，范围为 0 到 1。

```json
{
  "pauseMenu": {
    "components": [
      {"id":"pause/continue","action":"continue","text":"继续练习"},
      {"id":"practice-note","action":"label","text":"练习段落 B","x":0.5,"y":0.3}
    ]
  }
}
```

示例移除了原退出按钮。游戏会在左上角放置一个小型备用退出图标，第一次点按提示确认，再点一次才退出。修改原退出按钮的动作、位置或文字也会启用这个备用入口。它由游戏管理，作者不能移除或覆盖。重开和继续沿用当前游戏模式的可用条件。

继续、重开和退出的原生 ID 分别是 `pause/continue`、`pause/restart`、`pause/back`。可以用 `UI.Get(id)` 查询实际按钮的 `Id`、`Visible`、`Enabled` 与 `Focused`。文件权限、脚本开关和备用退出分别使用宿主保留的 `pause/file-permission`、`pause/script-toggle`、`pause/fallback-back`，由游戏管理。加入自己的按钮后，可按 Tab 或方向键逐项选择、用 Enter 确认，再用触摸复查动作。[暂停回调](callbacks.md#加载谱面与暂停菜单)

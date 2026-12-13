# 按钮、触点和限轴拖动

在 V4 源码顶层写 `Button X` 可给 ID 为 `X` 的按钮声明事件。游戏优先使用布局中已有的同名按钮；缺少时生成按钮，文字取自 ID。同名布局组件若为其他类型，加载时报错。声明 `Permission.UI`，在游戏中批准后检查控件。

```pcs
#request Permission.UI

Button X {
    DragAxis = DragAxis.X;
    override OnPress {
        int finger = e.Touch.Id;
        Log.Info("按下");
    }
    override OnDrag {
        Vec2 pos = e.Touch.Position;
    }
    override OnRelease { Log.Info("抬起"); }
    override OnClick { Log.Info("完成点按"); }
}
```

每个处理器都有隐式事件参数 `e`，可读 `e.Time`、`e.Target` 和 `e.Touch`。处理器同步执行，返回类型为 `void`。同一按钮每种事件最多声明一次。若在此处声明 `OnClick`，应清除布局中同一按钮的 `onClick` 绑定。

| 操作 | 回调顺序 |
| --- | --- |
| 在按钮内按下并抬起 | `OnPress` → `OnRelease` → `OnClick` |
| 移出后在按钮外抬起，未开始拖动 | `OnPress` → `OnRelease` |
| 开始拖动后抬起 | `OnPress` → `OnDragStart` → `OnDrag` → `OnDragEnd` → `OnRelease`。移动可多次触发 `OnDrag`。 |
| 触点被取消 | `OnCancel` 结束本次手势。 |

默认关闭拖动。`DragAxis.X` 固定 Y，只沿父组件的 X 轴移动；`DragAxis.Y` 固定 X；`Both` 开放两轴；`None` 关闭拖动。运行时可写 `UI.Get("X").DragAxis = DragAxis.Y;`。拖动时会保留按下位置相对控件的偏移。

在 Pezeditor 的「脚本 → PCS 源码与配置 → 控件布局」也可以设置「游戏内拖动」。窗口、按钮、标签和文本框都可选关闭、水平、垂直或自由拖动。父窗口旋转时，锁定方向随父窗口旋转。文本框的点按仍用于编辑，拖动则用于移动。布局和 `Button X` 都给出方向时，使用源码声明的方向。

要观察全部活跃触点，读取只读快照 `Input.Touches`。用 `Id` 跨帧识别同一根手指。`Position` 和 `Delta` 是 UI 根视口归一化位置及位移，`Phase` 记录按下、移动、停留、抬起或取消。已抬起或取消的手指会从活跃列表移除，对应回调仍可通过 `e.Touch` 读取最后的位置。

```pcs
plugin Fingers {
    override void OnScriptRunStart(RunEvent e) {
        foreach (var finger in Input.Touches) {
            Vec2 pos = finger.Position;
        }
    }
}
```

宿主暂停菜单有独立的组件配置与备用退出规则。[编辑暂停菜单](pause-menu.md)

遮挡、层顺序和拖动期间的事件归属见[控件显示层与噪域](display-layer.md)。

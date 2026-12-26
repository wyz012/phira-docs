# 给玩家一个开关

假设谱里有一段闪光。你想让玩家关掉它，重开时也不用改源码。打开「PCS 编辑 → 更多 → 谱面选项」，选「开关」，点「＋ 新建」。把出现的整行改成下面这样，再点「写入源码」。也可以直接在源码开头写这一行。

```pcs
#options bool Effects true "特效"
```

把声明放在文件开头，所有 `plugin`、`note` 等类型的前面。在已有的开场回调里加一句：

```pcs
if (Options.Effects) { Log.Info("已开启特效"); }
```

在「玩家设置预览」里关掉开关，运行草稿，这条日志就不会出现。重新打开，再运行一次，就能看到日志。预览值只用来试谱，导出仍保留作者写的默认值。脚本中只能读取 `Options.Effects`。

## 开局询问玩家

想让玩家每次进谱都选一次难度？在「谱面选项」中新建或编辑选项，勾选「开局询问」，点「写入源码」。手写时在 `#options` 后加 `ask`。下面第三项没有标记，只能在常规选项里改。

```pcs
#options ask bool Hard false "困难模式"
#options ask int[1,5] Level 2 "等级" Options.Hard
#options bool Extra false "静默选项"

plugin Demo {
    override OnChartStart {
#if Options.Hard
        int level = Options.Level;
        Log.Info("hard {level}");
#else
        Log.Info("normal");
#endif
    }
}
```

把 `Demo` 设为启动实例，点「运行草稿」。保持默认值会输出 `normal`。再运行一次，勾上困难模式，等级就可以调整了。选 4 并确认，输出变成 `hard 4`。取消会丢弃这次试填的值。

玩家开启 PCS 后，游戏先收集标有 `ask` 的选择，再用确认的值处理 `#if` 和条件权限。选择不会代替授权。

在 Phira-Pro 里，用翻页按钮查看下一项。点「开始」才会记住本次选择，局内重开沿用这些值。点左上角「普通游玩」，本局会跳过 PCS 和后续权限询问，保留之前确认过的设置。未标记 `ask` 的选项仍然可以在暂停菜单里为下一局调整。

旧版编辑器和游戏无法识别 `ask`，请使用 Pezeditor Alpha.68 和 Phira-Pro Alpha.37 或更新版本。

## 让几个设置一起生效

当玩家不想看特效时，「数量」和「倍率」也可以变灰。用 `#group bool` 把三个设置放到一个开关下面，替换前面的单行声明。

```pcs
#group bool Effects true "特效","关闭后仍保留下方设置"
#options int[1,10] Count 3 "数量"
#options float[0,2,0.05] Ratio 0.5 "倍率"
#options Color Accent "#FFFFFF80" "主色"
#endgroup
```

`Count` 可以填 1 到 10 的整数。`Ratio` 最小为 0、最大为 2，每次移动 0.05。颜色末尾的 `80` 表示约一半不透明度。省略最后两位时颜色完全不透明。只想把选项排在一起时，用 `#group Gameplay "玩法"`，它没有总开关。每个分组都要用一行 `#endgroup` 收尾。

**关掉分组时，播放器会记住原来的数值。** 例如玩家先选了 7 个光点再关特效，`Options.Count` 仍然是 7。生成光点之前记得先判断 `Options.Effects`。

## 选择难度、文字或素材

```pcs
#options enum[Easy="简单",Normal="普通",Hard="困难"] Difficulty Normal "难度"
#options string Caption "准备" "开场文字"
```

比较枚举时写 `Options.Difficulty == Difficulty.Hard`。右边的成员属于这一个选项，不能借用别的下拉框里的同名成员。

音频和图片要先放进谱包，路径从包的根目录算起。例如谱包里有 `pulse.ogg` 时才能声明 `#options Audio Pulse "pulse.ogg" "音效"`。图片用 `Texture`。这两种选择不需要文件权限，也不能读取玩家电脑上的任意文件。

## 区分灰显、条件编译和授权

在别名或描述后面加布尔条件，可以控制玩家能否改这一个值。例如：

```pcs
#options bool Skin false "自定义皮肤" Granted(Permission.File)
```

只有谱面声明了文件权限且玩家已批准，开关才允许修改。灰显不会改掉原来的值，读取文件时仍然需要有效的授权。

如果某项功能关掉后用不到虚拟触点，可以把请求放进条件分支。

```pcs
#options bool VirtualInput false "虚拟触点"
#if Options.VirtualInput
#request Permission.TouchControl
#endif
```

这里先确定本局设置，再选取要编译的分支，最后才处理授权。因此，不能在 `#if` 中用 `Granted(...)` 决定是否请求同一项权限。依赖这项权限的代码也要放在对应分支内。玩家可拒绝或撤销授权。

条件中可读其他选项、`Platform.Android`、`Platform.Windows`、`Platform.Web` 和 `Environment.Preview`。条件里不要调用自定义函数、反射、文件接口或 Rust 代码。

继续看[回调与自动补全](callbacks.md)和[条件编译](preprocessing.md)。

## 保存作者的上榜意向

在「谱面选项」里选「全部配置」「仅默认配置」或「禁榜」，然后保存并导出谱包。默认是全部配置。该设置与脚本里的 `#leaderboard` 分开保存。

**V4 不提交官方榜成绩。** 这三个选项只记录作者意向。要发布到 [Pezeditor 独立排行榜](../editor/ranking.md)，请在「云端」选择具体版本，点「管理自有榜」并确认。独立榜只允许通过服务端验分检查的谱面和配置。

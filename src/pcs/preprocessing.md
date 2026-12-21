# 条件编译、加载顺序与覆写

文件头控制生效的权限、加载顺序与源码分支。本页定义指令和委托规则。主谱包可以在 `scripts[]` 中登记多份 PCS 源码。只有一份文件可以包含内联 Rust。每份文件的 `#if` 使用自己的文件头选项。

想让脚本在主谱和子谱加载不同的控件，或按已获得的权限保留一段代码？看[加载时裁切](cuts.md)。文件头先处理，裁切不会撤回权限声明。

## 文件头先处理

```pcs
#load_order -20
#if LOCAL_FILES
#request Permission.File
#endif

plugin Intro {
    override EventFlow OnChartStart(RunEvent e) {
        Log.Info("开始");
        return base.OnChartStart(e);
    }
}
```

符号在 V4 配置的 `defines` 数组内声明。条件可以决定活动文件头的权限与加载顺序。`#request` 和 `#load_order` 写在文件头。用普通符号包围这些指令时，在 `#Patches` 或类型声明前闭合分支。当前源码无需版本行，已有的 `#version 4.1` 按相同规则读取。BOM、空行和注释可以出现在文件头，指令独占一行。

### 分支如何选择

| 指令 | 行为 |
| --- | --- |
| `#if NAME` | 打开一组条件。仅当外层活动且符号已定义时选择此分支。 |
| `#elif NAME`、`#else if NAME` | 两种等价拼写。按源码顺序选第一条满足的分支。 |
| `#else` | 前面都未选中时启用，每组至多一次。 |
| `#endif` | 闭合最近一组条件。每个文件独立配对。 |

符号采用 ASCII 标识符 `[A-Za-z_][A-Za-z0-9_]*`，区分大小写。内建 `PCS_V4` 恒为真。配置省略 `defines` 时自定义集合为空；未定义的符号为假。配置中重复的名字、非法名字和重定义内建符号报错。所有源文件共享同一份配置。普通符号用 `#if A`。要同时检查两个符号，可以嵌套两层。

如果在文件头声明了布尔选项 `HardMode`，可以用 `#if Options.HardMode` 包住需要启用的正文。也可以用 `#if Environment.IsBlock` 区分主谱和子谱。此时还不知道玩家批准了哪些权限。依赖 `Granted(...)` 的代码放到加载时裁切阶段处理。

未选中分支的结构指令也必须配对和校验。孤立的 `#elif`、重复的 `#else`、`#else` 后的 `#elif`、跨文件闭合和缺少 `#endif` 都报错。

一个文件可以在预处理后没有任何活动声明。未选中分支里的普通权限名如果拼错，编辑器会提示；启用该分支后，这个错误会阻止导出。高危权限的 `necessary` 限制在所有分支都要检查。

### 权限提示

普通申请写 `#request Permission.File`。如果拒绝会影响玩法，写 `#request necessary Permission.File`。在已发布的 Windows Phira-Pro `2026.12.04-alpha.6` 中，授权框会提示功能可能受到影响，玩家拒绝必要权限后仍可继续游玩。使用其他构建时，以该版本的授权界面和说明为准。指令独占一行，以空格或 Tab 分隔，区分大小写，可在末尾加 `//` 注释。玩家批准后，相应能力才可用于当前谱面。

同一文件、同一活动分支路径上，每项权限只声明一次；加载器在谱面会话内合并活动请求。`Permission.ExecuteCode` 与 `Permission.ReflectCode` 仅可用普通申请。配套构建支持相应能力时，玩家需两次确认，第二次至少间隔 5 秒。旧指令的替换见[旧稿迁移](legacy.md)。

| 权限 | 涉及的能力 |
| --- | --- |
| `Permission.File` | [谱面文件](files.md)与 [JSON 解析](json.md)。 |
| `Permission.UI` | 创建和修改[谱面控件](touch.md)。 |
| `Permission.SystemUI` | 修改宿主允许自定义的系统控件与绑定。 |
| `Permission.Score` | 仅提示可能改动判定或成绩。旧稿的 `necessary` 不阻止启动。脚本启用时 `Granted(Permission.Score)` 为真。 |
| `Permission.TouchControl` | [控制判定触点](touch.md)。脚本须声明，玩家须批准，撤权立即生效。 |
| `Permission.Autoplay` | 在游戏模式和开局条件允许时切换自动演奏。[播放与计分](host.md#时钟播放计分) |
| `Permission.ReflectCode` | 通过公开清单使用 [Traverse 和调用补丁](reflection.md)。 |
| `Permission.ExecuteCode` | 文件头登记的受限代码执行权限。能否运行由配套游戏构建决定。 |

### 文件顺序和实例顺序

文件头的 `#load_order N` 设置当前源文件的加载优先级。N 为十进制有符号 32 位整数，可写前导正负号，省略整条指令时为 0。每个文件最多一条活动声明，活动正文之后声明、超出范围、带下划线或分号都报错。

单文件程序 AST 用可选字段 `loadOrder` 表示这项声明。显式写 0 时保留 `"loadOrder": 0`，缺省时省略字段。活动权限仍使用 `requests`。条件结构只存在于原稿，活动 AST 只含选中分支的节点。

文件按 N 从小到大加载。同值保留配置中 `scripts[]` 的原顺序，文件内保留声明顺序。例如清单依次为 A、B、C，优先级分别为 0、−10、0，实际加载为 **B、A、C**。整组活动源码完成校验后再启动实例；重名类型仍报错。

对同一个事件中同时就绪的处理者，先按实例有效 `Order` 升序，再按文件的 `#load_order` 升序，最后沿用注册顺序。实例可显式指定 0；省略时继承类型的 `override int Order`，再缺省为 0。清理事件沿用对应的逆序拆除规则。

### 显式覆写和尾部委托

宿主回调统一用 `override`。有决定权的回调使用回调表规定的同步返回类型。示例中的 `return base.OnChartStart(e);` 适用于返回 `EventFlow` 的决定链，会把这一次派发交给下一位处理者并直接向上传递结果。没有后续处理者时结果为 `EventFlow.Continue`。宿主会保留已经派发的位置。

对于判定覆写，写 `return base.OnJudge(ctx);` 可委托到下一判定处理者，链末调用游戏基础判定。已自行决定结果的路径可以直接返回合法结果。每条委托路径都必须以直接返回结束，最多调用一次，并传入当前方法未经重新赋值的原形参。错名、传其他事件、保存委托结果后继续执行、在普通方法中调用 `base` 均报错。形参名可由作者选择。

通知与计时器何时可挂起，见[回调表](callbacks.md#同次派发和等待)。

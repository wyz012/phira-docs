# 条件编译、加载顺序与覆写

本页是新版 PCS V4 的语言规范。2026-11-27 已归档的文件权限版早于本规范。此前版本已经支持 `#request Permission.File`、实例 `Order` 以及 `OnJudge` 的尾部委托语法。

## 文件头先处理

```pcs
#load_order -20
#if LOCAL_FILES
#request Permission.File
#endif

plugin Intro {
    override EventFlow OnScriptRunStart(RunEvent e) {
        Log.Info("开始");
        return base.OnScriptRunStart(e);
    }
}
```

符号在 V4 配置的 `defines` 数组内声明。条件可以决定活动文件头的权限与加载顺序。首个正文记号结束文件头，所有分支必须在 `#Patches` 或类型声明前闭合。当前源码无需版本行，已有的 `#version 4.1` 按相同规则读取。BOM、空行和注释可以出现在文件头，指令独占一行。

### 分支如何选择

| 指令 | 行为 |
| --- | --- |
| `#if NAME` | 打开一组条件。仅当外层活动且符号已定义时选择此分支。 |
| `#elif NAME`、`#else if NAME` | 两种等价拼写。按源码顺序选第一条满足的分支。 |
| `#else` | 前面都未选中时启用，每组至多一次。 |
| `#endif` | 闭合最近一组条件。每个文件独立配对。 |

符号采用 ASCII 标识符 `[A-Za-z_][A-Za-z0-9_]*`，区分大小写。内建 `PCS_V4` 恒为真。配置省略 `defines` 时自定义集合为空；未定义的符号为假。配置中重复的名字、非法名字和重定义内建符号报错。所有源文件共享同一份配置。当前条件只接收一个符号，`#if (A)`、`#if A && B`、`#else(elif) A` 均报错。可以用嵌套表达两个条件同时成立。

未选中分支的结构指令也必须配对和校验。孤立的 `#elif`、重复的 `#else`、`#else` 后的 `#elif`、跨文件闭合和缺少 `#endif` 都报错。

一个文件可以在预处理后没有任何活动声明。未选中分支里的普通权限名如果拼错，编辑器会提示；启用该分支后，这个错误会阻止导出。高危权限的 `necessary` 限制在所有分支都要检查。

### 权限提示

普通申请写 `#request Permission.File`。如果拒绝会影响玩法，写 `#request necessary Permission.File`。玩家会在授权框看到影响提示，仍可拒绝并进入谱面。作者应在权限被拒时提供可继续游玩的流程。

同一文件、同一活动分支路径上，每项权限只声明一次；多个文件的活动请求在谱面会话内合并。`Permission.ExecuteCode` 与 `Permission.ReflectCode` 只接受普通申请，授权需要两次确认，第二次至少间隔 5 秒。旧稿中的 `#announce necessary Permission.File` 改为 `#request necessary Permission.File`。

### 文件顺序和实例顺序

文件头的 `#load_order N` 设置当前源文件的加载优先级。N 为十进制有符号 32 位整数，可写前导正负号，省略整条指令时为 0。每个文件最多一条活动声明，活动正文之后声明、超出范围、带下划线或分号都报错。

单文件程序 AST 用可选字段 `loadOrder` 表示这项声明。显式写 0 时保留 `"loadOrder": 0`，缺省时省略字段。活动权限仍使用 `requests`。条件结构只存在于原稿，活动 AST 只含选中分支的节点。

文件按 N 从小到大加载。同值保留配置中 `scripts[]` 的原顺序，文件内保留声明顺序。例如清单依次为 A、B、C，优先级分别为 0、−10、0，实际加载为 **B、A、C**。整组活动源码完成校验后再启动实例；重名类型仍报错。

对同一个事件中同时就绪的处理者，先按实例有效 `Order` 升序，再按文件的 `#load_order` 升序，最后沿用注册顺序。实例可显式指定 0；省略时继承类型的 `override int Order`，再缺省为 0。清理事件沿用对应的逆序拆除规则。

### 显式覆写和尾部委托

宿主回调统一用 `override`。有决定权的回调使用回调表规定的同步返回类型。示例中的 `return base.OnScriptRunStart(e);` 适用于返回 `EventFlow` 的决定链，会把这一次派发交给下一位处理者并直接向上传递结果。没有后续处理者时结果为 `EventFlow.Continue`。宿主会保留已经派发的位置。

对于判定覆写，写 `return base.OnJudge(ctx);` 可委托到下一判定处理者，链末调用游戏基础判定。已自行决定结果的路径可以直接返回合法结果。每条委托路径都必须以直接返回结束，最多调用一次，并传入当前方法未经重新赋值的原形参。错名、传其他事件、保存委托结果后继续执行、在普通方法中调用 `base` 均报错。形参名可由作者选择。

普通 `override void` 通知按顺序派发。可挂起的通知和计时器还可以用 `override Task` 或 `override async Task` 选择同次派发的等待方式。 [回调表](callbacks.md)

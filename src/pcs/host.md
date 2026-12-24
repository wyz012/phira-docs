# PCS V4 宿主接口

PCS 由 Phira-Pro 游戏宿主执行。这里说明对象在运行中的状态、约束和能力，具体参数与返回值集中在[成员签名](members.md)，事件声明见[回调表](callbacks.md)。

## 时钟、播放、计分

| 接口 | 用法 |
| --- | --- |
| [`Time`](members.md#time) | `Time.Now` 与 `Time.Seconds` 读取当前谱时，`e.Time` 是事件快照。`BaseBeat`、`BaseSeconds` 和拍秒换算使用原谱时间轴。负数沿首段 BPM 外推，超过末段沿末段换算。`Time.Sleep` 按现实时间计时，定时回调按谱时触发。[变速谱示例](time.md) |
| [`Main` 的暂停](session-pause.md) | 整个谱面会话共用一项暂停状态。 |
| [`Playback`](members.md#playback) | 成功跳转后进入新的脚本运行代；只在当前运行代内持有对象，跳转后重新取得。跳转受谱长和[回调生命周期](callbacks.md#加载谱面与暂停菜单)限制。 |
| [`Auto`](members.md#auto) | 开局自动演奏时，调用保持自动。开局手动时，可在允许的本地模式和 `Permission.Autoplay` 授权下切换。定位或重开恢复本次会话的开局状态。 |
| [`Stats`](members.md#stats) | 普通满分为 1,000,000，脚本可写 0～4,294,967,295，分数栏最高显示 9,999,999，连击是非负 32 位有符号整数，准度是 0～1 的有限数值。写入会提示可能修改分数，统计改动独立于单个音符的判定。`OnStatsChanged` 提供变更前后的快照，处理该通知时的写入不会递归通知自己。 |
| [`Log`](members.md#log) | 记录脚本运行信息，可用于[试玩核对](index.md#写一条开场日志)。 |

## 判定线、音符与区块

| 接口 | 用法 |
| --- | --- |
| [`Main`、`Line`、`Note` 查询](note-selection.md) | 按源编号取线，或枚举全谱和各线的当前音符。源编号稳定，当前父线可改变或为空。绑定时的 `this` 指向当前宿主对象。 |
| `n.Time`、`n.EndTime`、`n.OffsetTime` | 前两项为头、尾时刻；写 `OffsetTime` 相对加载时的原始判定时刻平移，以秒为单位。Hold 头尾一起平移。 |
| `n.Pos` / `n.pos`、`OffsetX`、`OffsetY`、`Width`、`Height` | `Pos` 写绝对坐标，1350×900 逻辑画布中心为原点，右、上为正。`OffsetX/Y` 为切向/法向位移，宽高为倍率。写 `Pos`、`OffsetY`、`OffsetTime` 会脱离判定线和事件。 |
| [结算、订阅与快照](judgement.md) | `AfterJudge` 读取[结果事件](members.md#judgedevent)。`OnJudge` 和 Note 的主动结算接口可在受支持的游戏中改变判定。 |
| [`Block` 与 `Element`](members.md#block) | `Main.GetBlock("<Main>")` 读取整个主谱的保留 Block，具名 Block 可以持有选中的源对象。通过 [Main.CallBlock](layers.md) 进入子谱。父层默认不接收回调，[`[Global]`](layers.md#只让一个回调穿透子谱) 可让单个回调继续执行。`Main.ReturnToBlock` 回到最早的匹配祖先，`Main.ReplaceBlock` 替换整首余谱。只替换对象组时用 `Main.ReplaceGroup`；宿主在安全点校验对象、素材依赖和时间，已经开始的对象不能作未来对象替换。 |
| `Geometry.SameSide(a, b, origin, angle[, epsilon])` | 三个位置传 `Vec2`，角度用度，返回两点是否在同侧的布尔值。 |

## 控件、触摸和着色

先在工作台配置控件与 ID，再用 [`UI.Get`](members.md#ui) 取得对象。顶层控件以画布为基准，子控件的位置相对父窗口。[控件显示层](display-layer.md) · [控件事件和拖动](touch.md) · [暂停按钮及其保留 ID](pause-menu.md)

Note 或 Line 的 `FragmentShader` 绑定在工作台声明的对象片元 ID，赋 `null` 清除。用 `SetShaderUniform(name, value)` 传有限标量、`Vec2` 或四个分量的数值数组；值的形状需匹配已声明的 uniform。对象片元使用当前对象的贴图，`Model`、`Projection`、`Texture` 与 `gl_` 前缀由渲染器保留。

## 实例间广播

`Broadcast(string name, object data)` 返回 `void`，将发送当时可用的接收者（含发送者）排队。以后创建的实例不补投，退役实例跳过。嵌套的普通广播排到队尾。`await BroadcastAndWait(string name, object data)` 可在允许挂起的回调或 `async Task` 辅助函数里等待这次的直接接收者完成。内部另外发送的普通广播仍独立处理。

消息名区分大小写，最多 96 个 UTF-8 字节，数据受 8 KiB、256 个值和嵌套深度限制。可传普通数值、字符串、数组和记录。宿主对象、带权限的 JSON 节点和脚本实例不能作为消息数据。布局按钮使用它的 ID 为 `SenderId`。接收声明见[`OnBroadcast`](callbacks.md#整拍跳转与广播)。

## 文件、资源与宿主支持

- 需要访问谱包资源时，查看[文件权限与路径限制](files.md)；动态读写和修改公开调用见[Traverse 与补丁](reflection.md)。
- `Image`、`AudioClip`、`MediaResult`、`MusicEditContext`、`AudioEditor` 是语言合约中的类型。资源输入使用谱面内相对路径。`image("ui/icon.png")`、`Music.Replace(...)`、`clip.Edit(...)`、泛型绑定、`Scope.Line(...)` 和带谓词的选择器可由解析器表达；运行能力取决于目标宿主的接线。可实装测试的音符获取方式见[筛选示例](note-selection.md)。

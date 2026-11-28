# PCS V1 语言与对象 API

已有谱面若声明 `phira-cs1`，使用这里的属性事件、查询和 API。V4 谱面请读 [V4 语法参考](reference.md) 与 [Note 筛选](note-selection.md)。本章收录仓库的 V1 语言合约，实际执行需要游戏端支持 `chart_scripts: 1`。

## 文件与宿主边界

`extra.json` 增加以下对象，其他既有字段保持兼容：

```json
{
  "scriptEvents": {
    "version": 1,
    "language": "phira-cs1",
    "scripts": [{"id":"main","path":"scripts/main.pcs"}],
    "elements": [{"id":"part","path":"elements/part.json"}],
    "blocks": [],
    "ui": [
      {"id":"resume","type":"button","text":"继续","rect":[0.72,0.05,0.23,0.08],"onClick":"Demo.ResumeNow"},
      {"id":"input","type":"textbox","text":"","rect":[0.02,0.05,0.30,0.08],"onChange":"Demo.Change"}
    ]
  }
}
```

路径使用相对谱面根的 `/`，禁止绝对路径、冒号、反斜线和 `.`/`..` 分量。
GetElement 只读预声明并预加载的元素文件，不获得任意文件访问能力。
脚本运行域与既有 observer-only 插件 API v2 分离，不暴露文件系统、网络、系统进程、
动态本机库、账号凭据或普通插件权限扩展。存在脚本的局不保存/上传正式成绩或累计历史准度。
编译/资产错误必须展示定位信息并拒绝脚本会话，不可静默当作无脚本谱面运行。

## 规范 PCS

```csharp
Plugin Demo {
    private int count = 0;

    [At(Beat(1, 0, 1))]
    void Start() {
        Auto.On();
        Pause.Pause();
        Time.Sleep(2);
        Pause.Resume();
    }

    [AtSeconds(3.0)]
    void Later() { Log.Info("three seconds"); }

    [OnNoteJudged(Beat(0, 0, 1), Beat(100, 0, 1))]
    void Count(Note n) {
        if (n.Result != JudgeResult.Perfect && n.Result != JudgeResult.StrictPerfect) {
            count += 1;
        }
    }

    void ResumeNow() { Pause.Resume(); }
    void Change(string value) { Log.Info(value); }
}
```

仅语法借鉴 C#，不是 CLR、Roslyn 或完整 C#。关键字/API 区分大小写。
不采用早期参考中的 `Event[...]`、`OnNoteJudged { add(...) }` 或错误枚举拼写。
`Auto.Off()`、`JudgeResult.StrictPerfect` 为规范拼写。
“非 Perfect 且非 StrictPerfect”使用 `&&`，使用 `||` 会永真。

插件名、变量名、参数和函数名使用 ASCII 标识符 `[A-Za-z_][A-Za-z0-9_]*`。
支持 `//` 与 `/* ... */` 注释、双引号字符串及常规转义。
字段为 `private <type> name = expression;`，也允许不写 private；字段按声明顺序初始化。
局部变量使用 `<type> name = expression;` 或 `var name = expression;`。
类型为 int/double/bool/string/var/Beat，以及 Note/Line/Block/Element/Query；首版普通方法返回 void。
字段及局部声明必须有初值，`int x;`不属于v1；不自动补默认值，var也必须有初值。
函数参数可带上述类型。每个事件属性对应一个函数，禁止重载、继承、递归和同名方法。
允许嵌套 if/else if/else、while、for、foreach、break、continue、裸 return。
for 的初始化/步进支持逗号分隔多条赋值；集合来自 API 或 `[a, b, c]`。
函数调用作为独立语句，可调用同一插件内普通 void 方法并等待其完成；不能将 void/Sleep 放在表达式中。

赋值支持 `= += -= *= /= %=`。`x++`、`++x`、`x--`、`--x`仅用于语句，归一化为 `+=1`/`-=1`。
表达式支持字面量、标识符、成员、索引、调用、数组、括号、lambda。
运算符按低到高优先级：`||`、`&&`、`== !=`、`< <= > >=`、`+ -`、`* / %`、一元 `! - +`、成员/索引/调用。
逻辑运算短路，条件和 Query 结果必须为 bool，不接受数字真假值。
int 为有符号64位整数，double 为有限64位浮点数；整数除法向零截断，混合运算提升为double。
溢出、除零、NaN/Infinity、类型错误、缺失成员和越界均报告错误，不截断或静默改值。
无隐式字符串数值转换；null 只表示空对象，不可作条件。

## 事件和调度

`Beat(whole,numerator,denominator)` 表示有理拍数，分母必须为正；不限制 numerator 为真分数。
Beat 支持比较、加减和数值转换，不把 `Beat(1,1,2)` 解析为 `(1+1)/2`。
`[At(beat)]` 和 `[AtSeconds(seconds)]` 在时间游标跨到指定位置时各触发一次；跳帧不得漏触发。
同一时刻按脚本清单、函数声明顺序排队。`[OnNoteJudged(start,end)]` 用实际最终判定时刻的
谱面Beat判断闭区间，每个最终音符结果回调一次，Hold头部提示不重复计作最终判定。
事件参数 n 为最终判定的只读快照；其 Time/Beat 指音符头，JudgedTime 指实际判定时间。

Time.Time 为谱面秒向下取整的整数，Time.Seconds 为未取整谱面秒。
Time.Beat 为按当前最小分度吸附后的全局Beat，Time.ExactBeat为未吸附原始Beat。
本遍历默认网格1/128拍；Time.BeatGV(n,d) **持久设置本遍历的网格**为n/d拍，立即影响后续Time.Beat，
并返回当前量化Beat；n/d须为正。无参Time.BeatGV()只返回当前量化Beat，不修改网格。
恰好半格时向远离零的方向取整。网格在本遍历所有插件间共享，seek/重开重置为1/128；
事件触发、Note.Beat及Query范围使用未吸附Beat，不能因改UI分度漏掉真实事件。
Time.Sleep(seconds) 使用非负墙钟秒，不随倍速变化、不阻塞渲染。
RPE/PEC使用解析器保留的原始全局BPM表；PGR本身没有独立全局拍图，脚本以文件第一线BPM作全局基准。
旧PBC二进制不保存原始拍图，沿用既有解码器的60BPM基准，不声称能恢复丢失的BPM。
extra.bpm是既有shader时间基准，可能故意与主谱不同，不把它偷换成脚本Main原始Beat。
Sleep(0) 至少让出到下一帧；暂停谱面后等待仍会到期，后续 Resume 可以执行。
while/for 的每次迭代都有指令预算检查，所有等待任务均可取消；超额不是让渲染线程无限跑。
字段在本轮会话持久，局部变量按词法作用域；等待期间保留函数调用栈和局部变量。
各任务按创建顺序公平推进，存在每帧、每次调用、总并发数、字符串/集合及输出日志上限。

Pause.Pause/Resume 只管理脚本持有的暂停状态，冻结/恢复谱面内容和音频，不弹普通暂停菜单或倒数。
不准覆盖用户手动暂停、后台或断线的暂停。脚本失败释放自己的暂停所有权并显式报错；仍可本机退出。
Auto.On/Off 改本局Autoplay配置，不保存用户预设。Log.Info(string)为有界诊断，非文件或网络接口。

显式seek/练习重开/回退开始新脚本遍历：恢复谱面基线，取消所有任务和Sleep，重置字段、UI值及触发游标。
目标时间之前的事件不重放；恰好目标时间的事件触发一次。它是新的遍历，不承诺从0自动模拟墙钟脚本。
平滑同步纠偏不属于seek，不重置脚本。热修订使用新场景和新脚本版本，旧等待任务不得操作新版本。

## 选择与对象 API

Main.GetLine(index/name)、Main.GetLines(Query)返回当前谱面线句柄，Line.GetNotes(Query)返回音符集合。
名称匹配区分大小写，重复名称报歧义错误；句柄含所属版本，替换/seek后失效句柄不得指向别的对象。
GetElement(path/id)返回已声明元素，支持 Element.Note[index]、Element.Line[index]、
Element.Line(name)、Element.Block(name/index)以及Whole全文件块。索引为0起始。

Note 暴露 X/Y、RelativeSpeed、AbsoluteSpeed、Angle、Size、Time、Beat、
Judged、Result 和 AccuracyEligible。Result/Judged/AccuracyEligible 为只读引擎结果，
禁止用属性赋值伪造得分。其他可写渲染/谱面属性须有类型/范围校验并通过事务更新缓存。
StrictPerfect 为课题大P，不使用旧16ms Perfect+显示开关冒充。
解析上限双方一致：每源256KiB、32768 tokens、64层语法/表达式嵌套；每插件最多256字段/256方法、
每文件最多16插件。运行端另限制事件任务/每帧指令及集合等，不以这些运行预算替代语法解析限制。

Query((parent,candidate)=>condition) 显式传父对象和候选；Query((parent)=>condition)仍传父对象，
并在该表达式内通过只读 candidate 标识符提供当前候选。不得把单参数偷偷变为候选。
Main.GetLines 的 parent/candidate 为 Main/Line；Line.GetNotes和ReplaceNotes为Line/Note；
Main.ReplaceBlock 的 parent/candidate 为Main/已声明Block。返回值必须bool，查询中禁止
赋值、Sleep、Auto/Pause/替换等宿主变更。先求完整选择集合，再执行事务；不得边遍历边改选择。

### 块规则

块描述为 `{name,range:[[w,n,d],[w,n,d]],lines:[],notes:[{line,indices:[]}],noise:[]}`。
可放在 scriptEvents.blocks（主谱）或元素文件blocks中。range为显式Beat锚点/范围，可省略并从内容推导。
lines表示整条线及其全部音符；notes表示部分音符，已被lines包含的音符不重复选择。
noise按现有两套噪域的统一索引选择完整对象。空选择不得扩大为全谱。

`Main.GetBlock(start,end[,lineIndices])` / `Query.Time(start,end[,lineIndices])` 是时间切片，按音符头Beat选 `[start,end)`，
跨入区间前已开始的Hold不被切断。噪域按启用时间段相交选择完整对象，切片不删除原线/线事件。
显式lineIndices（如[0,1]）提供目标线槽位，即使该时间段无音符也可插入；省略则取选中音符参与线集合。
`Main.ReplaceBlock(Query(predicate), replacement)`的Query只遍历已声明块；没有声明时无候选。
多目标按声明顺序取快照，重叠目标报错，整次拒绝。GetLines不会复用此Block候选语义。

替换按 replacement.StartBeat 平移到 target.StartBeat，不缩放持续时间。源/目标BPM分别转换秒，
保留相对Beat布局。时间切片按参与线的索引顺序映射，两侧线数量不等则整体拒绝；原线动画保留，
导入音符按目标线重新计算头尾高度并重排缓存。整线块则导入整线、音符及噪域，校验父引用/UI附着关系；
错误索引/父循环/重复UI/失效引用必须拒绝，不能只改Vec而不更新引擎与渲染缓存。
成功结构更改开启新的调试判定轮，当前时间前音符跳过，不伪造判定。结构事务与判定回调不能重入。

结构提交与脚本遍历重开分开：成功替换递增独立的主谱对象代际，旧Main Line/Note/Block
句柄明确报stale；VM字段、调用栈、Sleep期限、事件触发记录、不可变Element及UI控件均保留。
提交语句先让出执行，帧内完成整批提交与Judge/索引重建，随后继续该函数的下一条语句；
继续使用主谱对象前须重新GetLine/GetBlock，不能让旧句柄悄悄指向新索引。
新判定轮沿旧recording_attempt递增，远程统计整体刷新，不混入同文件修订的旧Bad/Miss。
失败时不更新主谱代际或Judge，整批恢复原对象和缓存；错误仍按插件隔离规则报告。
显式seek则撤销本遍历的结构/属性修改，重置字段/UI/等待任务，属于前述完整遍历重开。
script_runtime.generation表示遍历代际，附加chart_generation表示当前主谱对象代际；
文件revision与这两个代际不是同一对象，不因结构提交伪造新的文件修订。

元素文件：

```json
{"version":1,"format":"rpe","chart":"elements/part-chart.json","blocks":[{"name":"intro","range":[[0,0,1],[16,0,1]],"lines":[0],"notes":[],"noise":[]}]}
```

format支持rpe/pgr/pec/pbc。元素描述的chart、音乐/图像等引用资源路径与manifest内所有path
一律相对谱面根，不相对元素文件目录；须在谱面FS白名单中，不搜索任意目录。
所有线索引按文件中的线顺序；每条线的Note索引按头Beat稳定排序，同刻以文件原始出现顺序破同分。
Element.Note[index]按线顺序串接每条线上述有序音符，绝不是渲染cache重排后的Vec下标。

### 统一 API 属性和调用

`number`表示有限int/double；`beat`表示Beat值或可精确转成Beat的数值。
GetLine按索引或唯一名称重载；元素的GetLine与Line(index/name)、Line[index]同义。
GetBlock与Block(index/name)、Block[index]同义。GetElement接受已声明id或完全匹配的声明path；
同一字符串若同时匹配不同资产则报歧义，不选择其中一个。

| 对象 | 属性或签名 | 语义 |
| --- | --- | --- |
| Note | X/Y: number，可写 | 线局部坐标，X使用归一化谱面宽度单位，Y是线局部额外位移 |
| Note | RelativeSpeed: number，可写 | 非负相对线速倍率；设置后退出绝对速度模式 |
| Note | AbsoluteSpeed: number或null，可写 | 非负线局部距离/谱面秒；null恢复相对模式，非null覆盖相对模式 |
| Note | Angle: number，可写 | 角度，单位度 |
| Note | Size: number，可写 | 非负统一缩放倍率 |
| Note | Index/LineIndex: int，只读 | 当前代规范索引，不能用缓存下标冒充 |
| Note | Time/EndTime: double，只读 | 谱面秒；非Hold的EndTime等于Time |
| Note | Beat/EndBeat: Beat，只读 | 头/尾的全局Beat |
| Note | Judged: bool、Result: JudgeResult、AccuracyEligible: bool，只读 | Result未判时为JudgeResult.None，其他为StrictPerfect/Perfect/Good/Bad/Miss |
| Note | Kind: string，只读 | Tap/Hold/Drag/Flick |
| Line | Index:int、Name:string、StartBeat/EndBeat:Beat，只读 | 无音符时范围均为Beat(0,0,1) |
| Line | GetNotes(Query): Note[] | 返回规范顺序选择，parent固定当前Line |
| Line | ReplaceNotes(Query, Note或Note[]或Block): void | 仅替换本线所选Note；空选择不扩为全线，插入使用时间切片块 |
| Block | Name:string、StartBeat/EndBeat:Beat，只读 | 显式range或推导范围 |
| Block | Lines:Line[]、Notes:Note[]、NoiseCount:int，只读 | 选择快照，不返回可变底层数组 |
| Element | GetLine(int/string):Line、GetBlock(int/string):Block | 越界、缺名或重复名称均报错 |
| Element | GetLines(Query):Line[]、GetNotes(Query):Note[] | Element.Query的明确分型入口；parent固定Element，candidate分别为Line/Note |
| Element | Lines:Line[]、Notes:Note[]、Whole:Block，只读 | 原始预加载资产句柄，修改仅影响替换得到的当前场景副本 |
| Main | GetLine(int/string):Line、GetLines(Query):Line[] | 当前场景线查询 |
| Main | GetBlock(string):Block、GetBlock(beat,beat[,int[]]):Block | 声明块或临时时间切片；整数单参索引用Main.Block[index] |
| Main | ReplaceBlock(Block或Query, Block):void | 事务规则见上文；不直接接收任意字符串源代码 |
| Global | Beat(int,int,int):Beat、Query(lambda):Query、GetElement(string):Element | 不支持类型/反射构造任意宿主对象 |
| Query | Time(beat,beat[,int[]]):Query | 选择时间切片；在Line.GetNotes中只按Note头区间筛选 |
| UI | AddButton(id,text,x,y,w,h,handler):Control | string参数id/text/handler；handler为Plugin.Method |
| UI | AddTextBox(id,text,x,y,w,h,handler):Control | 提交时以string value调用方法 |
| UI | Get(id):Control、Remove(id):void | id全局唯一；不存在报错，只能删除本插件所有的控件 |
| Control | Text:string、Visible/Enabled:bool，可写 | 程序写Text不递归触发onChange |
| Control | X/Y/Width/Height:number，可写 | 0到1视口坐标，整体矩形须在视口内 |

普通方法不隐式把Note/Line转换成字符串；诊断可用Log.Info明确支持的string文本。
严禁在Query中修改Control、Note属性或调用动态UI方法，纯筛选不能有隐蔽副作用。

AbsoluteSpeed 的距离按头/尾时间分别计算 `(pointTime-Time.Seconds)*AbsoluteSpeed`，
不再乘判定线速度、相对速度、全局视觉流速或yControl；线变换、额外Y位移和大小仍生效。
设置RelativeSpeed或把AbsoluteSpeed设为null会恢复原相对运动路径。
Note写入数值必须有限且绝对值不超过1,000,000；一遍历最多修改16,384个不同音符。
首次修改保存该音符原值，seek恢复原动画和速度，不复制整张谱面，也不伪造判定结果。

## UI 和状态

rect 为谱面可见视口左上原点、0到1范围的x/y/w/h，不能解释成窗口像素或世界坐标。
button调用无参数void方法；textbox在输入提交后调用一个string参数方法，不逐字触发。
UI在谱面后处理/噪域之外绘制；自己的接触ID不参与音符判定，其他手指正常传递。
脚本暂停期间UI仍可用。代码与积木共用同一AST；不能表达的手写源必须保留草稿并明确错误，不覆盖丢失。
Godot编辑器预览/视频导出首版不执行该脚本，UI必须提示需新Phira执行端。

新执行端status/能力提供顶层 `chart_scripts:1`；缺失表示不支持，编辑器不能推测旧Alpha会执行。
实际状态增加 `script_runtime:{state,generation,active_tasks,paused,errors}`，state取
absent/ready/running/paused/error；errors为 `{script,function,line,column,message}` 数组。
错误和暂停信息随实际场景状态返回，旧代码编译失败不得覆掉可用热修订。

## 共享 AST

Program为 `{kind:"program",version:1,plugins:Plugin[]}`。
Plugin为 `{kind:"plugin",name,fields:Variable[],functions:Function[]}`。
Function为 `{kind:"function",name,parameters:[{type,name}],trigger:null|Trigger,body:Statement[]}`。
Trigger取 `{kind:"atBeat",beat:[w,n,d]}`、`{kind:"atSeconds",seconds:number}`、
`{kind:"noteJudged",start:[w,n,d],end:[w,n,d]}`。

Statement：

| kind | 字段 |
| --- | --- |
| variable | type, name, value: Expression |
| assign | target: Expression, operator: =/+=/-=/*=//=/%=, value: Expression |
| expression | expression: Expression |
| if | condition, then: Statement[], else: Statement[] |
| while | condition, body: Statement[] |
| for | init: Statement[], condition: Expression或null, step: Statement[], body: Statement[] |
| foreach | type, name, collection: Expression, body: Statement[] |
| break / continue / return | 无其他语义字段 |
| block | body: Statement[] |

else if以else数组内的单个if表示。局部递增/递减以assign +=/-= int字面量1表示。

Expression：

| kind | 字段 |
| --- | --- |
| literal | type: int/double/bool/string/null, value |
| identifier | name |
| member | object: Expression, name |
| index | object: Expression, index: Expression |
| call | callee: Expression, args: Expression[] |
| unary | operator: !/-/+, operand: Expression |
| binary | operator, left: Expression, right: Expression |
| lambda | parameters: string[], body: Expression |
| array | items: Expression[] |

literal.type决定语义，不能依赖JSON数字经过Godot后是否变成浮点。int范围超出JSON精确整数范围时，
value用十进制字符串表示；解码器接受范围内精确JSON整数，规范编码器统一将int编码成十进制字符串。
double value使用有限JSON数，null value为null。额外可带source:{line,column}，不参与语义比较。
共享测试应验证 parse(emit(ast)) 的语义AST与canonicalize(ast)相等，禁止以格式/空白变化判失败。

# Phira-Pro 协作与试玩接口

Pezeditor 把正在编辑的谱面推给 Phira-Pro，并用游戏返回的修订号同步播放位置。独立编辑器也可以集成同一套接口。桌面端启动 `chart-debug-bridge.exe`，持续读取标准输出，每次向标准输入写一条 UTF-8 JSON 并换行。每行最多 65,536 字节，可附独立的字符串 `id` 来匹配响应。

## 建立连接

在 Phira-Pro 的谱面调试页开启监听并复制配对链接。调用 `connect` 时传入 `pair_link` 和本机设备身份文件的绝对路径 `identity_path`。首次连接会出现 `pairing`，玩家在游戏中核对并批准设备后收到 `ready`。

线上试玩先在房间服务调用 `GET /v1/capabilities` 检查服务能力，创建试玩房、交换邀请并选定设备后，向桥接进程发送 `connect_relay`。它沿用 `pair_link` 和 `identity_path`，额外传入 `relay` 对象，字段为 `endpoint`、`room_id`、`pair_id`、`session`。房间的 control/file 两条中继通道承载与游戏之间的 TLS 连接。票据和会话令牌应仅交给正在配对的设备。

## 推送和跟随

| 命令 | 输入及回执 |
| --- | --- |
| `push` | `root` 是本地快照目录，`entry`、`music`、`files` 均引用目录内相对路径；`format` 为 `rpe`、`pgr`、`pec` 或 `pbc`。收到 `event:"applied"`、`operation:"push"` 后保存返回的 `revision` 字符串。 |
| `transport` | 传入已应用的 `revision`、秒数 `position`、`playing`、`rate`，按需设 `seek:true`。游戏端需开启时间跟随。成功返回 `applied`，其 `operation` 为 `transport`。 |
| `status` | 查询游戏当前状态。按响应的修订号关联谱面，再更新编辑器里的进度或判定统计。 |
| `disconnect`、`quit` | 前者断开本次连接，后者同时结束桥接进程。 |

例如，依次写入下面几行。第二步应等待首条指令的 `applied`，再将示例修订号换为游戏实际返回的字符串。

```jsonl
{"cmd":"push","id":"p1","root":"D:/PreviewSnapshots/demo","entry":"chart.json","music":"song.ogg","format":"rpe","files":["chart.json","song.ogg"]}
{"cmd":"transport","id":"t1","revision":"1","position":12.5,"playing":true,"rate":1.0,"seek":true}
{"cmd":"status","id":"s1"}
```

`STALE_REVISION` 表示修订未应用或已过期，先查询状态并重新取得已确认的修订号。`FOLLOW_DISABLED` 需要玩家在 Phira-Pro 中开启时间跟随。断线时保留本地项目，重新配对后推送完整快照。

## 同房写谱与聊天

多人编辑房使用独立的 HTTPS 服务。客户端同样先查询 `/v1/capabilities`，再在房间内以 `POST /v1/rooms/{room}/revisions` 提交修订，`GET /v1/rooms/{room}/sync?after=N&limit=50` 拉取后续事件，`POST /v1/rooms/{room}/chat` 发送含 `operation_id` 和 `text` 的消息。试玩配对和多人编辑各有自己的邀请和授权。房间创建、加入和冲突处理见[编辑器工作流](workflow.md)。

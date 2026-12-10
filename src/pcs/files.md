# 谱面文件权限

要读写谱面目录，在源码头声明 `#request Permission.File`，并由玩家在 Phira-Pro 原生界面批准。希望提示拒绝后可能缺少谱面功能时，可用[必要权限写法](preprocessing.md#权限提示)。

```pcs
#request Permission.File
plugin Reader {
    override void OnScriptRunStart(RunEvent e) {
        if (File.Exists("story/intro.txt")) {
            Log.Info(File.ReadText("story/intro.txt"));
        }
    }
}
```

完整参数及返回值见 [`File` 方法签名](members.md#file)。列目录时传 `""` 列根目录，结果只含直接子项，目录项末尾带 `/`。二进制内容经 Base64 字符串交换。

使用 `story/intro.txt` 这类相对路径。权限以当前谱面为根，包括其子目录；绝对路径、逃逸根目录的路径和指向外部的链接都越界。运行端需要支持该权限并获得谱面授权。请在支持此扩展的开发版本中使用。

启用实验 V4 后，首次打开请求文件权限的谱面时，Phira-Pro 会显示「谱面文件权限」。选择「允许此版本」后，同一版本的后续调用共用这次授权。更换来源或修改谱面、PCS 和 V4 配置会重新请求权限。目录谱可以在其根目录内读写；谱包与只读来源的修改保存在该谱面自己的持久覆盖目录中。

单次读写上限为 1 MiB，每次列目录最多返回 4096 项。要浏览子目录，请把子目录的相对路径传给 `File.List`。

## 重新授权与撤销

在 Phira-Pro 暂停菜单的「谱面文件权限」可查看当前版本并撤销或重新批准。此入口由宿主保留。在等待中恢复的任务会以当前授权调用。撤销后，后续文件和 JSON 调用，以及已取 `JsonObject` 节点的读取和转换都会重新检查。已读出的普通值与之前完成的写入会保留，尚未提交的写入不能落盘。

文件保存的是 JSON 对象时，使用 [`Json.Parse(File.ReadText(path))`](json.md) 读取字段和数组。解析内联字符串同样需要当前谱面的文件权限。

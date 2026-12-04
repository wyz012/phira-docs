# 谱面文件权限

需要读写谱面目录时，在 V4 源码的类型声明之前写一行 `#request Permission.File`。大小写必须一致；同一文件只能声明一次，末尾不加分号。注释可以单独放在指令前，也可以用 `//` 放在行末。

如果缺少文件访问会影响玩法，改写为 `#request necessary Permission.File`。玩家会看到相应提示，可选择拒绝并继续游玩。两种写法的声明位置和合并规则见[文件头权限](preprocessing.md)。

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

| 接口 | 用途 |
| --- | --- |
| `File.Exists(path)` | 检查谱面内的相对路径，返回布尔值。 |
| `File.List(path)` | 列出目录的直接子项。传 `""` 列根目录，目录项以 `/` 结尾。 |
| `File.ReadText(path)`、`File.WriteText(path, text)` | 读取或写入文本。 |
| `File.ReadBase64(path)`、`File.WriteBase64(path, base64)` | 以 Base64 字符串交换二进制文件内容。 |

使用 `story/intro.txt` 这类相对路径。权限以当前谱面为根，包括其子目录；绝对路径、逃逸根目录的路径和指向外部的链接都越界。运行端需要支持该权限并获得谱面授权。请在支持此扩展的开发版本中使用。

启用实验 V4 后，首次打开请求文件权限的谱面时，Phira-Pro 会显示「谱面文件权限」。选择「允许此版本」后，同一版本的后续调用共用这次授权。更换来源或修改谱面、PCS 和 V4 配置会重新请求权限。目录谱可以在其根目录内读写；谱包与只读来源的修改保存在该谱面自己的持久覆盖目录中。

单次读写上限为 1 MiB，每次列目录最多返回 4096 项。要浏览子目录，请把子目录的相对路径传给 `File.List`。

如果文件保存的是 JSON 对象，可以用 `Json.Parse(File.ReadText(path))` 读取字段和嵌套数组。即使传入脚本内已有的字符串，`Json.Parse` 也需要当前谱面的文件权限。[读取 JSON 对象](json.md)

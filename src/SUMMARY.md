# 总览

- [从这里开始](./README.md)
- [English · Start charting](editor/english.md)
- [语言语法速查](syntax.md)
- [按语言查教程](languages.md)
  - [文档规范](standards.md)

- [Pezeditor 使用指南](editor/workflow.md)
  - [新建、导入与对拍](editor/projects.md)
  - [放四个音符，让线动起来](editor/charting.md)
  - [保存、备份与导出 PEZ](editor/export.md)
  - [预览和实打](editor/playtest.md)
  - [噪域、特效与视频](editor/effects.md)
  - [脚本预览与权限](editor/script-preview.md)
  - [网页制谱与试玩](editor/web.md)
  - [在 Phira-Pro 登录 Pezeditor 账户](editor/sign-in.md)
  - [发布独立排行榜](editor/ranking.md)
  - [Phira-Pro 协作与试玩接口](editor/phira-link.md)

- [PCS 入门 · 第一条日志](pcs/index.md)
  - [变量和类型](pcs/language.md)
  - [判断和循环](pcs/flow.md)
  - [方法、参数和返回值](pcs/methods.md)
  - [类、接口和继承](pcs/objects.md)
  - [加载时裁切和子谱 Block](pcs/cuts.md)
  - [分数拍、秒与定时](pcs/time.md)
  - [脚本没反应怎么办](pcs/debug.md)
  - [用积木写谱面脚本](pcs/block-project.md)
  - [PCS 助手与外部编辑](pcs/assistant.md)
  - [从主谱进入另一段谱面](pcs/layers.md)
  - [添加音符、裁图和动画](pcs/construction.md)
  - [常见脚本任务](pcs/tasks.md)
    - [Note 音符筛选与绑定](pcs/note-selection.md)
    - [触点判定、结果覆写与消费](pcs/judgement.md)
    - [按钮、触点和限轴拖动](pcs/touch.md)
    - [控件显示层和噪域](pcs/display-layer.md)
    - [用脚本暂停谱面](pcs/session-pause.md)
    - [编辑暂停菜单](pcs/pause-menu.md)
    - [谱面文件权限](pcs/files.md)
    - [用字典按名称查找和更新](pcs/dictionary.md)
    - [读取 JSON 对象](pcs/json.md)
    - [Traverse 与调用补丁](pcs/reflection.md)
  - [V4 语法参考](pcs/reference.md)
    - [给玩家一个开关](pcs/options.md)
    - [条件编译、加载顺序与覆写](pcs/preprocessing.md)
    - [回调与自动补全](pcs/callbacks.md)
  - [V4 宿主接口](pcs/host.md)
    - [V4 成员与方法签名](pcs/members.md)
  - [旧稿迁移到现行 PCS](pcs/legacy.md)

- [资源包](respack/index.md)

- [谱面标准](chart-standard/index.md)

  - [谱面信息](chart-standard/chartinfo.md)

- [谱面管理](chart-management/README.md)

  - [谱面上传指南](chart-management/upload-guide.md)
  - [审核与上架指南](chart-management/review-and-stable.md)
  - [协作者功能](chart-management/collaborator.md)

- [谱面文件格式](chart-standard/chart-format/index.md)

  - [RPE](chart-standard/chart-format/rpe/index.md)
    - [谱面根目录](chart-standard/chart-format/rpe/root.md)
    - [判定线](chart-standard/chart-format/rpe/judgeLine.md)
    - [beat](chart-standard/chart-format/rpe/beat.md)
    - [音符](chart-standard/chart-format/rpe/note.md)
    - [普通事件](chart-standard/chart-format/rpe/event.md)
    - [特殊事件](chart-standard/chart-format/rpe/extendEvent.md)
    - [扩展特性](chart-standard/chart-format/rpe/extend.md)
    - [Controls](chart-standard/chart-format/rpe/controls.md)
  - [PE](chart-standard/chart-format/pe/index.md)
    - [基本信息](chart-standard/chart-format/pe/basic.md)
    - [事件](chart-standard/chart-format/pe/event.md)
    - [音符](chart-standard/chart-format/pe/note.md)
  - [Official](chart-standard/chart-format/phi/index.md)
    - [谱面根目录](chart-standard/chart-format/phi/root.md)
    - [音符](chart-standard/chart-format/phi/note.md)
    - [事件](chart-standard/chart-format/phi/event.md)
    - [噪域](chart-standard/chart-format/phi/blockArea.md)
    - [判定线](chart-standard/chart-format/phi/judgeLine.md)

  - [音乐文件格式](chart-standard/music.md)

  - [扩展特性](chart-standard/extra/index.md)

    - [特效](chart-standard/extra/effect/index.md)

      - [内置着色器](chart-standard/extra/effect/builtin/index.md)

        - [`chromatic`](chart-standard/extra/effect/builtin/chromatic.md)
        - [`circleBlur`](chart-standard/extra/effect/builtin/circleBlur.md)
        - [`fisheye`](chart-standard/extra/effect/builtin/fisheye.md)
        - [`glitch`](chart-standard/extra/effect/builtin/glitch.md)
        - [`grayscale`](chart-standard/extra/effect/builtin/grayscale.md)
        - [`noise`](chart-standard/extra/effect/builtin/noise.md)
        - [`pixel`](chart-standard/extra/effect/builtin/pixel.md)
        - [`radialBlur`](chart-standard/extra/effect/builtin/radialBlur.md)
        - [`shockwave`](chart-standard/extra/effect/builtin/shockwave.md)
        - [`vignette`](chart-standard/extra/effect/builtin/vignette.md)

      - [自行编写着色器](chart-standard/extra/effect/custom-shader.md)

    - [视频背景](chart-standard/extra/video/index.md)

  - [解锁动画](chart-standard/unlock_video/index.md)

- [活动指南](./event/index.md)

- [UML文档](./uml/README.md)

  - [语法](./uml/syntax/README.md)

    - [坐标](./uml/syntax/coordinate.md)
    - [数据类型](./uml/syntax/type.md)
    - [表达式](./uml/syntax/expression.md)
    - [变量](./uml/syntax/variable.md)
    - [元素](./uml/syntax/element.md)

      - [段落元素 `p`](./uml/syntax/elements/p.md)
      - [图片元素 `img`](./uml/syntax/elements/img.md)
      - [谱面合集元素 `col`](./uml/syntax/elements/col.md)
      - [按钮元素 `btn`](./uml/syntax/elements/btn.md)

    - [注释](./uml/syntax/comment.md)
    - [注释表达式](./uml/syntax/comment_expression.md)

  - [如何调试](./uml/debugging.md)

  - [样例 UML](./uml/examples/README.md)

    - [模板活动](./uml/examples/template_event.md)
    - [2024 圣诞夜惊魂](./uml/examples/xmas-2024.md)

  - [使用进阶](./uml/advanced/README.md)
    - [页面切换](./uml/advanced/page_switch.md)
  
- [Phira 构建指南](./phira_build_guide/README.md)
  - [cargo 安装教程](./phira_build_guide/cargo.md)
  - [静态库（prpr-avc）](./phira_build_guide/StaticLib.md)
  - [Windows GNU](./phira_build_guide/Windows_Gnu.md)
  - [Windows MSVC](./phira_build_guide/Windows_Msvc.md)
  - [Linux](./phira_build_guide/Linux.md)
  - [macOS](./phira_build_guide/macOS.md)
  - [iOS](./phira_build_guide/iOS.md)
  - [Android](./phira_build_guide/Android.md)
  - [OpenHarmony](./phira_build_guide/OpenHarmony.md)

# 小白龙 Mars

[GitHub · wanhenger](https://github.com/wanhenger) · [志愿者荣誉墙](../志愿者荣誉墙.md) · [全体贡献](../贡献成果汇总.md)

算力下乡发起人。喜欢给那些还在认真更新、却很少有人看见的小项目搭把手。

截至 2026 年 12 月 30 日（北京时间），共参与 31 个上游仓库，提交 32 份 PR。其中 10 份已合并，1 份手动采纳，21 份开放。点击每一行的 PR 可以查看最新进展。

## 已合并 · 10 份

| 上游 PR | 解决的问题与验证记录 |
| --- | --- |
| [asny374/OmniForge #12](https://github.com/asny374/OmniForge/pull/12) | 修正底栏任务状态，区分排队与执行，优先显示正在执行的任务。三个模拟场景通过，未做 Windows 真机验证。 |
| [Dreamcraft-F/PathPilot #2](https://github.com/Dreamcraft-F/PathPilot/pull/2) | 修复使用指南里 7 个会跳回首页的目录链接。 |
| [Dreamcraft-F/PathPilot #1](https://github.com/Dreamcraft-F/PathPilot/pull/1) | 清理失效路径时保留刚收藏或重新访问的路径。核心及补充测试 14 项通过，另做 100 轮交错验证，未做 Windows 真机验证。 |
| [yuanshuzi/xuanqian #1](https://github.com/yuanshuzi/xuanqian/pull/1) | 修正中文「今晚九点」「下午两点」等时间解析，让 4 组双语示例得到一致的卦盘。 |
| [Vort3x-k/agy-stickers #1](https://github.com/Vort3x-k/agy-stickers/pull/1) | 修好重新打包贴纸时丢失元数据的问题。维护者在 Windows 复核构建产物逐字节一致，5 项 CI 通过。 |
| [neonrust/epm #71](https://github.com/neonrust/epm/pull/71) | 让不同播出日期和倒计时旁的剧集时长保持一致。 |
| [k0va1/gemfather-cli #13](https://github.com/k0va1/gemfather-cli/pull/13) | 让帮助和版本参数直接返回，避免误入交互界面。 |
| [willygroup/logo2pdf #30](https://github.com/willygroup/logo2pdf/pull/30) | 修复不同尺寸、旋转页面混排时水印消失的问题。六种版式渲染复核，已合入 `develop`。 |
| [yxiong/xy_python_utils #3](https://github.com/yxiong/xy_python_utils/pull/3) | 让旋转和四元数函数支持直接传入 Python 列表。 |
| [wyatthoho/tw-securities-collector #11](https://github.com/wyatthoho/tw-securities-collector/pull/11) | 解析证券数据和请求日线前先检查 HTTP 响应状态。 |

## 手动采纳 · 1 份

| 上游 PR | 解决的问题与验证记录 |
| --- | --- |
| [hxfuxyy/iPadOS-nabu #14](https://github.com/hxfuxyy/iPadOS-nabu/pull/14) | 为 Ubuntu 镜像补上 Unicorn 需要的 pkg-config。维护者手动纳入 27.2，未确认完整容器构建。 [维护者确认](https://github.com/hxfuxyy/iPadOS-nabu/pull/14#issuecomment-8184776784) · [f208a91](https://github.com/hxfuxyy/iPadOS-nabu/commit/f208a916d3e0822686bbacaed0c77f5873825d6f) |

## 开放 · 21 份

| 上游 PR | 解决的问题与验证记录 |
| --- | --- |
| [Aisamo-fi/iDroidik #2](https://github.com/Aisamo-fi/iDroidik/pull/2) | 修复安卓镜像合并时混入校验清单或旧分片的问题。12 字节样本原来拼成 168 字节，修复后逐字节一致。macOS Bash 3.2 两种语言环境均通过测试，分片缺失或损坏时保留原输出。未刷机。 |
| [skiptools/skip-foundation #157](https://github.com/skiptools/skip-foundation/pull/157) | 修复[跨月天数计算错误 #104](https://github.com/skiptools/skip-foundation/issues/104)。构建通过后，在 JVM 上单独对比转译后的天数计算与苹果 Foundation，6 个时区共 7,308 组输入，差异从 3,928 组降至 0 组。本机缺少 Xcode 资源工具，未跑完整测试套件或安卓模拟器。 |
| [0xBEEBAD/hakios-mt6768 #1](https://github.com/0xBEEBAD/hakios-mt6768/pull/1) | 修复截屏日志末帧残缺时读不到上一张完整画面的问题。用模拟日志覆盖缺行、截断和错误编码等情况，Python 3.9 和 3.12 各 4 项测试通过。未做真机验证。 |
| [Awuqing/BackupX #238](https://github.com/Awuqing/BackupX/pull/238) | 修复带尾斜杠的目录排除规则，避免升级后差异恢复误删排除项。双源 2,000 个样本中，预期保留的 1,000 个全部恢复。[求助与实测反馈](https://github.com/wanhenger/suanli-xiaxiang/issues/1#issuecomment-8206527692) |
| [napca/hakios-beryllium #1](https://github.com/napca/hakios-beryllium/pull/1) | 用上游锁定清单核对离线导出是否完整。21 项测试通过，未做真机或内核构建验证。 |
| [iidamie/hakios-oneplus-ace6 #5](https://github.com/iidamie/hakios-oneplus-ace6/pull/5) | 比较一加 Ace 6 的画布尺寸和触控坐标映射。7 项宿主机测试通过，尚未真机验证。 |
| [valbeat/whatday #41](https://github.com/valbeat/whatday/pull/41) | 让列表和随机查询支持指定日期。 |
| [seijinrosen/gtfu #248](https://github.com/seijinrosen/gtfu/pull/248) | 新增安静和详细输出选项。 |
| [aravindkoneru/Walden #14](https://github.com/aravindkoneru/Walden/pull/14) | 补充日志命令说明，重新加载已保存的日志路径。 |
| [hpolloni/rdsline #19](https://github.com/hpolloni/rdsline/pull/19) | 补测多行 SQL、报错恢复和继续查询。Python 3.8 至 3.12 本地各通过 36 项测试。 |
| [ykominami/rsstsvop #150](https://github.com/ykominami/rsstsvop/pull/150) | 修复读取无换行符末行时丢失内容的问题，补充 RSpec 测试。 |
| [mateuszstompor/kdtree #27](https://github.com/mateuszstompor/kdtree/pull/27) | 为 Kd::Tree 增加遍历能力并保留重复值。 |
| [dusansimic/shanghai #7](https://github.com/dusansimic/shanghai/pull/7) | 让未知构建目标返回明确错误。 |
| [bmccool/pyMcCool #55](https://github.com/bmccool/pyMcCool/pull/55) | 修复日志换行被输出成反斜杠文本的问题。六个 Python 版本各通过 53 项测试，排除 4 项外部服务测试。 |
| [mathiaspeters/raekna #19](https://github.com/mathiaspeters/raekna/pull/19) | 非法科学计数法输入时提示错误，避免保留上一次计算结果。 |
| [Nanoskopie/pySICM_Analysis #53](https://github.com/Nanoskopie/pySICM_Analysis/pull/53) | 重命名文件时保留当前选中的视图。 |
| [superKoder/picdedupe #9](https://github.com/superKoder/picdedupe/pull/9) | 元数据不足时跳过有歧义的图片匹配，减少误判。 |
| [davidkonrad/Crudder #36](https://github.com/davidkonrad/Crudder/pull/36) | 修复关联查询中 USING 列丢失的问题。 |
| [ykominami/mdextab #150](https://github.com/ykominami/mdextab/pull/150) | 修复紧凑表格单元格渲染并补充 RSpec 测试。 |
| [mwennrich/echoserver #49](https://github.com/mwennrich/echoserver/pull/49) | 仅对流式响应执行刷新操作，并传递刷新错误。 |
| [mniak/bench #60](https://github.com/mniak/bench/pull/60) | 支持为每个测试程序设置独立的超时时间。 |

---

[登记你的贡献](https://github.com/wanhenger/suanli-xiaxiang/issues/new?template=contribution.yml) · [复制个人页模板](个人档案模板.md) · [返回首页](../README.md)

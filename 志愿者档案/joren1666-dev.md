# joren1666-dev

> [完整登记清单](https://github.com/wanhenger/suanli-xiaxiang/issues/3) · 截至 2026 年 12 月 30 日，50 个上游项目共 72 份 PR，10 份已合并、58 份开放、4 份关闭未采纳。以下分批列出，合计已包含[补充登记](#补充登记)。

[GitHub 主页](https://github.com/joren1666-dev) · [登记帖 #3](https://github.com/wanhenger/suanli-xiaxiang/issues/3) · [志愿者荣誉墙](../志愿者荣誉墙.md) · [贡献成果汇总](../贡献成果汇总.md)

截至 2026 年 12 月 30 日（北京时间），在 **8 个项目提交 10 份 PR**，目前全部开放。另向第 9 个项目通过 Issue 交付了 **1 份补丁**，等待上游反馈。

以下本地验证由志愿者在 Windows 上完成，代码和测试有 OpenAI Codex 协助。整理时核对了上游原帖、改动和进度。另行复核的范围见表后说明。

## 兼容与功能增强 · 4 份

| 上游 PR | 原问题与改动 | 本地验证与限制 | 进度 |
| --- | --- | --- | --- |
| [NexusTools/node-nhp #11](https://github.com/NexusTools/node-nhp/pull/11) | [Express 找不到模板引擎](https://github.com/NexusTools/node-nhp/issues/3)。补上包级 `__express` 入口，成功或出错都释放文件监听器。 | 29 项测试通过，另用 Express 5 验证自动发现、并发渲染和报错后重试。 | 开放 |
| [DJTommek/pldr-gallery #172](https://github.com/DJTommek/pldr-gallery/pull/172) | [为图库增加 Docker 健康检查](https://github.com/DJTommek/pldr-gallery/issues/30)。默认检查服务响应，公开目录可选检查读取权限。 | 26 项测试通过，本地验证 HTTP 和 HTTPS，未运行 Docker 镜像或数据库集成测试。 | 开放 |
| [jonross/kugl #155](https://github.com/jonross/kugl/pull/155) | [支持 TOML 资源](https://github.com/jonross/kugl/issues/110)。可读取单个文件或整个目录，格式错误时指出文件名。 | 4 项新增测试由失败转为通过，未单独在 Python 3.9、3.10 运行。 | 开放 |
| [Iamsdt/snowflakekit #60](https://github.com/Iamsdt/snowflakekit/pull/60) | [为工作节点编号变动提供通知](https://github.com/Iamsdt/snowflakekit/issues/48)。首次取得或重新取得时记录日志并触发可选回调，普通续租保持安静。 | 运行时测试 369 项通过、18 项跳过。完整测试中 Redis 的 1 毫秒过期用例在原版和改动版均偶发失败。 | 开放 |

## 缺陷修复 · 3 份

| 上游 PR | 原问题与改动 | 本地验证与限制 | 进度 |
| --- | --- | --- | --- |
| [democritus-project/d8s-json #50](https://github.com/democritus-project/d8s-json/pull/50) | [键名含冒号时，搜索结果会截断或误匹配](https://github.com/democritus-project/d8s-json/issues/5)。改为遍历对象和数组，保留完整路径。 | 3 项新增测试先复现问题，修复后全部 16 项测试通过。 | 开放 |
| [jonastirona/ao5 #11](https://github.com/jonastirona/ao5/pull/11) | [为计时格式补测试](https://github.com/jonastirona/ao5/issues/3)，修复分析页四舍五入后出现 `1:60.00` 的问题，正确显示为 `2:00.00`。 | 18 项测试通过，未构建完整工作区。[Vercel 预览部署需项目方授权](https://github.com/jonastirona/ao5/pull/11#issuecomment-8205517754)。 | 开放 |
| [neogentrics/AutoDownloader #54](https://github.com/neogentrics/AutoDownloader/pull/54) | [限制持续增长的日志队列](https://github.com/neogentrics/AutoDownloader/issues/45)。内存只保留最近 2,048 条，订阅和文件导出仍保留完整记录。 | Release 构建和 448 项测试通过，另验证并发写入和清空队列。 | 开放 |

**算力下乡复核** · 对照 [ao5 本次提交的计时函数](https://github.com/joren1666-dev/ao5/blob/ff872d1ead78f5ca3424e94795766083b2167d61/apps/web/src/lib/formatTime.ts)，从 0 到 600,000 毫秒逐一核对。按整毫秒加 5 后截取到百分之一秒，再拆分分钟与秒，600,001 个结果全部一致。此项复核仅覆盖格式化函数。

## 交互与无障碍 · 3 份

| 上游 PR | 原问题与改动 | 本地验证与限制 | 进度 |
| --- | --- | --- | --- |
| [DJTommek/pldr-gallery #173](https://github.com/DJTommek/pldr-gallery/pull/173) | [加载图库时显示忙碌光标](https://github.com/DJTommek/pldr-gallery/issues/113)，避免重叠请求、取消或出错后光标状态不对。 | 22 项测试通过，在 Chrome 离线模拟请求和媒体事件，未连接真实图库数据库。 | 开放 |
| [jonross/kugl #156](https://github.com/jonross/kugl/pull/156) | [让缓存时长提示更易读](https://github.com/jonross/kugl/issues/116)，例如把 70 秒显示为 `1m10s`。 | 76 项相关测试通过，使用本地缓存和模拟时钟，未连接 Kubernetes 集群。 | 开放 |
| [shubhamk0205/Hint-Hub #54](https://github.com/shubhamk0205/Hint-Hub/pull/54) | [让键盘用户也能选择经验等级](https://github.com/shubhamk0205/Hint-Hub/issues/26)。原来焦点只停在关闭按钮，现在三个选项都可操作。 | 构建通过。Chrome 模拟登录和聊天服务，三个选项的回车、空格和鼠标操作共 9 项通过。 | 开放 |

## 经 Issue 交付的补丁 · 1 份

| 公开记录 | 改动 | 验证与进度 |
| --- | --- | --- |
| [aktin/p21-script #11](https://github.com/aktin/p21-script/issues/11) · [交付留言](https://github.com/aktin/p21-script/issues/11#issuecomment-8205393776) · [补丁 40e53ea](https://github.com/joren1666-dev/p21-script/commit/40e53ea46f04380ed8cc827f06c2adf5fd07a286) | 按 CSV 文件识别 UTF-8、UTF-16 或 UTF-32 字节序标记。无标记时默认使用 UTF-8，也可为旧文件指定编码。 | 用模拟数据验证，按模块分进程执行的 110 项单元测试通过。单进程运行仍有原版的 4 项测试隔离错误。已交付，待反馈，单独记录。 |

## 补充登记

### 开放 · 4 份

| 上游 PR | 原问题与改动 | 本地验证与限制 | 进度 |
| --- | --- | --- | --- |
| [artimora/kronos #18](https://github.com/artimora/kronos/pull/18) | [服务器支持取消监听](https://github.com/artimora/kronos/issues/17)。空闲时可立即停止，正在处理的请求仍可完成响应。 | Windows 上完成 .NET 10 回归测试，36 轮本机端口复用验证通过，其中 24 轮有请求正在处理。 | 开放 |
| [OpenVoiceOS/ovos-stt-plugin-whisper #26](https://github.com/OpenVoiceOS/ovos-stt-plugin-whisper/pull/26) | [Whisper 拒绝四种语言标签](https://github.com/OpenVoiceOS/ovos-stt-plugin-whisper/issues/23)。支持 `he`、`jv`、`fil` 和 `nb`，保留旧代码和自动检测。 | 16 种传参及配置组合通过，核对原有 99 个代码，文档检查与构建通过。使用模拟推理管道，未验证真实转录。 | 开放 |
| [aprameyak/llm-load-balancer #52](https://github.com/aprameyak/llm-load-balancer/pull/52) | [异常限额导致无法选出服务](https://github.com/aprameyak/llm-load-balancer/issues/50)。校验计数和剩余额度，防止坏数据影响正常服务，保留未设置限额的行为。 | 构建通过，116 项测试通过。Windows 上原有 lint 通配符失效，显式检查 9 个源文件通过。未调用真实模型。 | 开放 |
| [cdli-gh/jtf-lib #27](https://github.com/cdli-gh/jtf-lib/pull/27) | [提供浏览器版 JTF 解析库](https://github.com/cdli-gh/jtf-lib/issues/15)。增加独立构建命令，限制解析器对页面全局变量的写入，保留 Node 入口。 | 15 项测试通过。离线 Chrome 的 4 条转写和 1 份文档与 Node 结果一致。未验证远程导入器，原有单字符转换错误已另行说明。 | 开放 |

### 关闭未采纳 · 4 份

以下提交均已由上游关闭，未合并。保留原问题和维护者说明，单列于此，不计入采纳数。

| 上游 PR | 原问题与改动 | 关闭原因 | 进度 |
| --- | --- | --- | --- |
| [motowilliams/bolt #228](https://github.com/motowilliams/bolt/pull/228) | [原问题 #225](https://github.com/motowilliams/bolt/issues/225)。限定下载脚本的目标目录，排除同名前缀的相邻目录。 | [维护者反馈](https://github.com/motowilliams/bolt/pull/228#issuecomment-8190589512)。未按流程先在 Issue 留言认领。 | 关闭未采纳 |
| [motowilliams/bolt #229](https://github.com/motowilliams/bolt/pull/229) | [原问题 #226](https://github.com/motowilliams/bolt/issues/226)。让任务补全遵守项目目录范围。 | [维护者反馈](https://github.com/motowilliams/bolt/pull/229#issuecomment-8190591805)。未按流程先在 Issue 留言认领。 | 关闭未采纳 |
| [motowilliams/bolt #230](https://github.com/motowilliams/bolt/pull/230) | [原问题 #213](https://github.com/motowilliams/bolt/issues/213)。发现任务时跳过以点或下划线开头的辅助目录。 | [维护者反馈](https://github.com/motowilliams/bolt/pull/230#issuecomment-8190594118)。未先认领，且上游已暂停这项设计。 | 关闭未采纳 |
| [blokyk/starkid #66](https://github.com/blokyk/starkid/pull/66) | [原问题 #41](https://github.com/blokyk/starkid/issues/41)。处理可重复选项触发的 C# 可空性警告。 | [维护者反馈](https://github.com/blokyk/starkid/pull/66#issuecomment-8185608051)。维护者说明项目不接受大语言模型辅助的贡献。 | 关闭未采纳 |

## 问题复现与兼容性验证 · 2 项

这两项通过上游 Issue 反馈，单独记录，不计入 PR 或补丁数量。

| 公开记录 | 复现与验证 | 结果与限制 |
| --- | --- | --- |
| [nicfv/npm #120](https://github.com/nicfv/npm/issues/120#issuecomment-8206010571) | 核对 `viridis` 的 npm 发布包。1.4.2 的入口仍使用 `require()`，1.5.0 已提供原生 ESM 导出。 | 在 Node.js 24.24.0 上成功导入 1.7.2。使用 esbuild 0.25.12 打包时，19 个输入均为 ESM，无警告。未运行提问者的 Angular 应用。 |
| [AthennaIO/Common #187](https://github.com/AthennaIO/Common/issues/187#issuecomment-8205442516) | 在 Windows 上比对导出路径和文件名，确认两处大小写不符。只改大小写后，在新进程中先导入 `helpers/exception` 仍会触发初始化错误。 | 本地调整初始化顺序后，两个子路径均能在独立的 Node.js 24 进程中导入。已向维护者反馈，等待确认后再提 PR，未在 Linux 上复测。 |

[补充进展](https://github.com/wanhenger/suanli-xiaxiang/issues/3) · [返回首页](../README.md)

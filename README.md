<p align="center">
  <img src="assets/suanli-xiaxiang-banner.png" alt="算力下乡 · 赛博扶贫 · 志愿互助" width="100%">
</p>

# 算力下乡，赛博扶贫

**把闲着的算力、时间和经验，用在真实的开发问题上。**

这是我在抖音发起的一场志愿互助。我是小白龙 Mars。最开始，这事儿其实很简单：GitHub 上有些项目十来年还是 0 Star，维护者却一直在更新。我们想找几个这样的项目，帮他们补一个测试、修一个老问题，或者把一段没人讲清楚的文档写顺。哪怕只修一处，只要对方用得上，就值得做。

[**我有项目问题**](https://github.com/wanhenger/suanli-xiaxiang/issues/new?template=project-help.yml) · [**我想当志愿者**](https://github.com/wanhenger/suanli-xiaxiang/issues/new?template=community.yml) · [**看看现在有哪些问题**](https://github.com/wanhenger/suanli-xiaxiang/issues) · [**贡献清单**](CONTRIBUTIONS.md)

## 我们现在做什么

除了给小开源项目搭把手，我们也想帮**算力、测试设备或代码审查人手不够的开发者**。你可以带一个公开仓库、一段最小复现，或一份想请人看看的 PR 来。志愿者可以审代码、补测试、验证某个系统上的构建，或者在自己能承担的范围里，帮忙跑一次实验。

有空十分钟也能参与：复现一个报错、留一条具体的审查意见，都算帮忙。不用捐卡、不用交账号，也不需要承诺长期值班。

## 12 月 29 日 · 开张进展

**首批 27 份 PR，涉及 26 个仓库。** 首批核对时，9 份已合并、1 份由维护者手动采纳、17 份开放。后续提交单独记在[贡献清单](CONTRIBUTIONS.md)，不把提交、测试通过和上游合并混为一谈。

| 项目 | 这次搭了什么手 | 进度 |
| --- | --- | --- |
| [PathPilot #1](https://github.com/Dreamcraft-F/PathPilot/pull/1) | 后台清理时，不再误删刚收藏或重新访问的路径；真正失效的路径仍可清理。核心及补充测试 14 项通过、100 轮交错验证通过；未做 Windows 真机验证。 | 已合并 |
| [agy-stickers #1](https://github.com/Vort3x-k/agy-stickers/pull/1) | 修好表情包重新打包时丢元数据的问题。维护者在 Windows 复核了构建一致性，5 项 CI 通过。 | 已合并 |
| [玄签 #1](https://github.com/yuanshuzi/xuanqian/pull/1) | 修正「今晚九点」「下午两点」等中文时间解析，让 4 组双语示例得到一致结果。 | 已合并 |
| [OmniForge #12](https://github.com/asny374/OmniForge/pull/12) | 底部任务栏不再把排队中的任务说成「执行中」，也会优先显示真正执行的任务。三个模拟场景验证通过。 | 已提交，待审核 |

## 怎么参加

**来求助：** [提交一个问题](https://github.com/wanhenger/suanli-xiaxiang/issues/new?template=project-help.yml)。贴公开项目链接，写清楚卡在哪、试过什么、希望别人帮哪一步。算力需求最好写出任务、预计用量，以及什么结果算跑通。只有仓库链接、还没确定想修哪一处？走[交流与协作](https://github.com/wanhenger/suanli-xiaxiang/issues/new?template=community.yml)，圈一个范围，比如文档、测试或一个操作流程。

**来搭把手：** [挑一条问题](https://github.com/wanhenger/suanli-xiaxiang/issues)，先在原帖说「我来看看」和你能帮的范围，避免重复做。能给复现结果、审查意见或一段文档，就直接回帖；需要改代码，再按上游规则提 PR，把链接和验证结果贴回来。

## 下一步想试：给学生的真实项目搭把手

还有一件想试、但**还没正式开放**的事：如果大学生正在做一个自己主导的项目、研究原型或开源工具，已经推进到某一步，却因为用不起高算力设备而卡住，我们想看看能不能撮合志愿者，帮跑一次边界清楚的实验，或一起把方案做得更省算力。

如果你有这样的项目，欢迎先到[交流与协作](https://github.com/wanhenger/suanli-xiaxiang/issues/new?template=community.yml)说说：**你自己已经做了什么、缺的是什么资源、用到资源后想验证什么。** 不接代做作业、代考、代写，也不把这里当免费算力领取处。有没有资源、能帮到哪一步，要看实际需求和志愿者的时间。

---

这是自愿互助，不承诺接单或完成时间。Issue 是公开的，请只分享有权公开的内容，不要贴密钥、公司内部代码或私人数据。仓库自有文档和表单使用 [MIT 许可](LICENSE)，各外链项目遵循其原有许可。


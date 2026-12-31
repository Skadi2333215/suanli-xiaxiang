# Enryu-A

[GitHub · Enryu-A](https://github.com/Enryu-A) · [志愿者荣誉墙](../志愿者荣誉墙.md) · [贡献汇总](../贡献成果汇总.md#通过其他方式交付的贡献)

## 从测试文件里找出容易重复的提醒

在 [BackupX 求助 #1](https://github.com/wanhenger/suanli-xiaxiang/issues/1#issuecomment-8211466754) 中，Enryu-A 用虚构任务检查了跨年时区换算和导出日期范围。连续导出同一批任务，时间相同，事件 UID 却变了。再次导入时，有些日历可能会保留两份提醒。

应项目作者建议，Enryu-A 把复测结果和更新旧日历的提示文案提交到 [BackupX #243](https://github.com/Awuqing/BackupX/issues/243)。这次核对了导出的 ICS 文件，具体日历客户端的去重行为尚未实测。

## 给知知的选题排名做一次敏感性检查

[求助 #12 中的复算代码和建议](https://github.com/wanhenger/suanli-xiaxiang/issues/12#issuecomment-8215958404)用两组模拟分数测试五个维度的权重。每次把 10 个百分点从一项挪给另一项，20 种调整中有 4 种会翻转排名。维护者可以优先复核最容易改变结果的评分依据。

两项分别按测试和评审记录，均未计入上游 PR 或采纳数。

<!-- registration:start -->
## 自动收录的登记

[登记帖 #37](https://github.com/wanhenger/suanli-xiaxiang/issues/37)

| 上游 PR | 进度 |
| --- | --- |
| [HomeroKemmerich/journalistic-importer #7](https://github.com/HomeroKemmerich/journalistic-importer/pull/7) | 开放 |
| [kkloas/astrbot_plugin_name_fight #6](https://github.com/kkloas/astrbot_plugin_name_fight/pull/6) | 开放 · [求助 #31](https://github.com/wanhenger/suanli-xiaxiang/issues/31#issuecomment-8247269513) |
| [mateusabelli/http-language-server #51](https://github.com/mateusabelli/http-language-server/pull/51) | 开放 |
| [metcoder95/cloud-pine #107](https://github.com/metcoder95/cloud-pine/pull/107) | 开放 |
| [noir-lang/vscode-noir #126](https://github.com/noir-lang/vscode-noir/pull/126) | 开放 |
| [reswitched/robocop-ng #99](https://github.com/reswitched/robocop-ng/pull/99) | 开放 |
| [SpaceXLand/client #432](https://github.com/SpaceXLand/client/pull/432) | 开放 |
<!-- registration:end -->

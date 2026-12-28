# 炉火渡 · KILNBOUND

两名守火人共用一炉火。趁敌人出手前打掉最后一点韧性，或把火留给倒地的同伴？三场战斗，两次永久强化。每关第 12 回合是最后一次行动机会。

[试玩成品](reference/index.html)　·　[复核最后一招](tests/compare.html)　·　[查看题面](BRIEF.md)　·　[查看起点](starter/index.html)

![碎釉和萤火锁定岩蟹](evidence/03-plan.png)

## 直接运行

完整解压本目录，再用桌面 Chrome 打开 reference/index.html。无需安装、打包、联网或启动服务器。若在代码托管网站浏览，请先下载并解压完整版本。Windows 11 x64、Chrome 159.0.8154.113 和随包附带的 Phaser 3.90.0 已实测。桌面建议 1320 × 840 或更大，手机请横屏。无音频，刷新会清空本局。

1. 先按 2、5，再按 Enter。阿砾对岩蟹用碎釉，小满用萤火追击。打开战斗记录，核对岩蟹剩 1 点生命、停手一次，只有夜枭造成了伤害。
2. 按 Esc 退出记录，按 Z 回到开场，改选其他动作。新指令会替换原路线的后半段。只有实际执行回合或选择强化才会修改路线。
3. 想直接检查分支时打开 tests/compare.html。左右两列共用一个回合起点，可以改选右列动作。展开下方完整路线，选择任意一步重算。这一页不修改游戏存档。

| 操作 | 鼠标或横屏触控 | 键盘 |
| --- | --- | --- |
| 阿砾选招 | 铁击、碎釉、架盾、药露 | 1、2、3、4 |
| 小满选招 | 萤火、熔潮、补瓷、药露 | 5、6、7、8 |
| 目标 | 重选同招，或点目标名、对应角色 | Q 切换阿砾的目标，E 切换小满的目标 |
| 清空计划与执行 | 清除、执行回合 | Esc、Enter 或空格 |
| 休整 | 锻锋或上釉 | 1 或 2 |
| 查看与重算 | 战斗记录、两侧箭头、玩法 | C、Z / X、H。Esc 关闭弹窗 |
| 重新开始 | 重开并确认，结局点重新启程 | R 再按 Enter，结局直接按 Enter |

## 发题和验收

仅把 [BRIEF.md](BRIEF.md) 与 [starter](starter/) 发给开发者。起点已经能切换三处场地，提供场景、角色、敌人和行动数值。战斗、回放和交互由开发者完成。reference 目录自成一套可运行的参考工程。试玩人员只拿到成品和 [PLAY.md](PLAY.md)，完成第一次观察后再展开 [验收表与参考操作](ACCEPTANCE.md)。

| 文件 | 用途 |
| --- | --- |
| reference/book.js、paint.js、field.js | 数值表、图形与纹理、Phaser 场景公共代码 |
| reference/battle.js | 预告、合法性、结算和按指令重放 |
| reference/interface.js、expedition.js | 面板、目标、输入、动画、历史游标和弹窗 |
| tests/routes.js、compare.html、compare.js | 八条从开场出发的指令、逐步对照页 |
| [evidence/run.txt](evidence/run.txt) | 以下五条命令在参考工程上的实际标准输出 |
| [NOTES.md](NOTES.md)、[SOURCES.md](SOURCES.md) | 开发、测试反馈、素材来源、工具和授权 |

## 复跑检查

从本目录运行，检查失败以非零状态退出。前三项只需 Node.js 24.22.3。最后两项还需要本机已安装 Chrome 和可由 Node 加载的 playwright 1.62.1。测试启动本机 Chrome 的独立无头实例，网页处于离线模式。正常模式只读，文件路径以脚本自身位置解析。

~~~sh
node tests/rules.cjs
node tests/independent.cjs
node tests/minimum.cjs
node tests/browser.cjs
node tests/compare.cjs
~~~

若测试机尚无 Playwright，可在独立的工具目录运行 npm install --no-save --ignore-scripts playwright@1.62.1，再把该目录下的 node_modules 绝对路径设为当前终端的 NODE_PATH。可用 node -p "require('playwright/package.json').version" 检查。安装测试工具需要网络，游戏和对照页本身不需要。测试工具没有打入交付目录。

browser.cjs 默认约需两分钟，加入 --short 跳过最后四条完整路线。只有显式添加 --capture 才会覆盖 evidence 内的画面。键鼠测试与触控模拟均由程序驱动，未做实体手机或真人玩家测试。内置 window.readKiln() 返回状态副本用于检查，不写入行动或修改状态。独立复验的范围和限制见 NOTES.md。

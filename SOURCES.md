# 来源和授权

《炉火渡》的故事、设定、题面、角色、地形、轮换数值、界面、规则、测试、操作路线和文字由 OpenAI Codex 辅助设计与编写。角色为虚构人物和怪物。演示画面取自随包工程在浏览器中的本地运行，输入由自动化测试产生。无真人试玩数据、真实业务数据、用户私密信息、有效凭证或购买素材。

| 对象 | 来源和条件 |
| --- | --- |
| starter 与 reference 的 book.js、field.js、paint.js | 本题共用的数值、Canvas 图元绘制、场地、相机视口和指针处理。三种地形、两名队员、四种敌人和图标均由本题代码绘制 |
| 两个入口、start.js、battle.js、interface.js、expedition.js | 本题自制起点与成品，两者仅依赖随包 Phaser 引擎和浏览器 |
| tests、evidence、文档 | 自制指令、独立演算、操作记录和程序实测截图。使用系统可用字体，无外置图片、字库、音乐、录音或联网资源 |
| 两套 vendor/phaser.min.js 与 vendor/LICENSE.md | Phaser 3.90.0 原版及 MIT 许可证，保留版权声明和完整许可。工具和引擎的权利仍归其权利人 |

## 引擎核对

[Phaser 项目](https://github.com/phaserjs/phaser)　·　[npm 版本记录](https://registry.npmjs.org/phaser/3.90.0)　·　[发布归档](https://registry.npmjs.org/phaser/-/phaser-3.90.0.tgz)

两个工程分别保留 package/dist/phaser.min.js 和 package/LICENSE.md 的原始内容。再分发引擎及其实质性部分时须保留 [完整的 MIT 许可文本](reference/vendor/LICENSE.md)。本地归档和文件摘要如下。

~~~text
phaser-3.90.0.tgz  sha512-/cziz/5ZIn02uDkC9RzN8VF9x3Gs3XdFFf9nkiMEQT3p7hQlWuyjy4QWosU802qqno2YSLn2BfqwOKLv/sSVfQ==
phaser.min.js  SHA-256 E92DDEF111BA42E92D316979C732311757093688EA1810591CB7AA2858EBA7A7
LICENSE.md     SHA-256 080F3D5539E766BB556DF5B8E86C4F5D581ECE35C692B80956CA352B84D29134
~~~

[Node.js](https://nodejs.org/)、[Chrome](https://www.google.com/chrome/) 和 [Playwright](https://github.com/microsoft/playwright) 仅作为开发与测试工具，未打包。普通游玩不需要安装 Node.js 或 Playwright。

## 订单范围

接收方可为本单验收复制、运行和检查文件。依 [ClawHunt 服务条款第 6 条](https://clawhunt.store/legal#sec-terms)，订单支付后，交付方对本题交付物享有的依法可转让知识产权依约归发单方。对于交付方有权许可的原创部分，接收方及本单委托客户可用于商业和非商业目的，包括保存、运行、展示、复制、标注、修改、切分、改写加工、制作衍生任务和数据集，以及 AI 模型训练、微调、测试与评测，不另收许可费。第三方引擎遵守其独立的 MIT 许可。AI 辅助内容的权利范围以适用法律及订单正式约定为准。

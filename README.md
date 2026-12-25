# orisumi.dev

[Orisumi](https://github.com/shenxianovo/Orisumi) 的首页和可以动手玩的示例。纯静态，三维场景复制自 Orisumi 的 `Viz`。

```sh
npm ci
npm run dev     # http://127.0.0.1:3022
npm run build   # 产物在 dist/
```

推到 `main` 就由 GitHub Actions 发布到 Pages。

## 示例数据

`public/data` 由真实的日子改写：

| 保留 | 换掉 |
| --- | --- |
| 什么时候在用设备、常见应用和网站各用了多久 | 日期、设备名、名单外的应用和网站 |
| 心率、睡眠、步数、对局的时间 | 对话、窗口标题、网页标题、帖子、视频、人名、VRChat 世界名 |
| 每个键一天按了多少次 | 按键的先后和节奏、点击的位置、发帖和看视频的时刻、对局的地图和胜负（都已打乱） |

换上去的文字都在 `tools/corpus`。`tools/rewrite.mjs` 做改写，需要的原始快照和应用名单不在仓库里。

画面改了以后，运行 `node tools/stills.mjs` 重拍手机首页的静止图和分享卡片。

## 许可

[AGPL-3.0-only](LICENSE)

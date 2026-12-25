// 换上去的文字。标题、人名、世界名都是虚构的；网站只留这里写着的，应用只留 names.mjs 里写着的，其余在改写时换掉。

// 名单外的应用算进这两个：用得少的和用得久的。
export const other = "文件管理器"
export const busy = "Microsoft Edge"

// 网站: 会出现的页面标题。
export const sites = {
  "github.com": ["three.js: JavaScript 3D Library", "Pull requests", "Issues · 渲染", "Actions", "Release notes", "Compare changes", "Commits on main", "Discussions: 颜色空间", "README.md", "Blame · world.ts", "Trending repositories", "Notifications"],
  "x.com": ["主页", "通知", "书签", "搜索：像素字体", "搜索：可视化", "个人资料"],
  "chatgpt.com": ["把铁路画成一张图", "字距怎么算", "潮汐和月亮", "新对话", "台灯的 PWM", "跨夜的车次"],
  "claude.ai": ["安静一点的主题", "新对话", "回放的节奏", "给朋友的解谜", "地形的高度"],
  "bilibili.com": ["首页", "动态", "历史记录", "稍后再看", "一口气看懂集装箱码头", "从零写一个光栅化渲染器", "十分钟听懂借用和弦", "坐绿皮车穿过三个省", "像素字体是怎么画出来的", "海边小城的一天"],
  "search.bilibili.com": ["搜索：three.js 教程", "搜索：码头 起重机", "搜索：八音盒", "搜索：像素字体"],
  "google.com": ["instanced mesh shadow", "sunset equation", "woff2 subset cjk", "css scroll snap", "rotary encoder debounce", "ambient occlusion half res", "中文 字距"],
  "cn.bing.com": ["番茄豆腐滑蛋", "日落时间 计算公式", "墨水屏 局部刷新", "条形码 ISBN"],
  "npmjs.com": ["three", "postprocessing", "vite", "react", "n8ao", "@tanstack/react-query"],
  "fumadocs.dev": ["Quick Start", "Themes", "Search", "Navigation", "MDX"],
  "vercel.com": ["Deployments", "Usage", "Templates"],
  "docs.orisumi.dev": ["概览", "采集", "查询", "一天", "可视化页面", "存储"],
  "vrchat.com": ["Worlds", "Friends", "Events"],
  "platform.claude.com": ["Docs", "Prompt caching", "Tool use", "Usage"],
  "platform.openai.com": ["Docs", "Usage", "Playground"],
}
export const aliases = { "google.com.hk": "google.com", "space.bilibili.com": "bilibili.com", "message.bilibili.com": "bilibili.com" }

// 窗口标题。对话类应用用 talks.mjs 里的会话名。
export const titles = {
  "Visual Studio Code": ["world.ts — orisumi", "scene-day.ts — orisumi", "styles.css — blog", "map.ts — train-map", "main.ino — desk-light", "cards.json — jp-cards", "README.md — dotfiles", "clock.ts — metronome", "欢迎", "glyphs.txt — pixel-font"],
  "Visual Studio": ["Orisumi.slnx", "Program.cs", "DesktopQuery.cs"],
  "终端": ["zsh", "npm run dev", "git log --oneline", "dotnet test", "node tools/rewrite.mjs", "vim notes.md", "orisumi day", "htop"],
  "QQ": ["", "周末开黑", "社团排练", "消息", "图片查看"],
  "微信": ["", "文件传输助手", "图片查看"],
  "文件管理器": ["下载", "项目", "图片", "桌面", "字幕", ""],
  "Blender": ["gantry.blend", "keyboard.blend", ""],
  "Photoshop": ["封面.psd @ 66.7%", "像素字.png @ 800%"],
  "Word": ["活动流程.docx", "观测记录.docx"],
  "PowerPoint": ["排练安排.pptx"],
  "剪映": ["海边", ""],
  "mpv": ["ep07.mkv", "ep08.mkv", "ep09.mkv"],
  "MuseScore": ["副歌.mscz", "左手练习.mscz"],
  "预览": ["站点图.pdf", "论文.pdf", "车票.png"],
  "OBS Studio": ["", "录制中"],
}

export const people = ["青柠", "Mochi", "阿岳", "小满", "Nagi", "橘子汽水", "北窗", "Lumen", "半糖", "Kite", "雨前", "Poko", "山雀", "夜航船", "Sora_7", "麦芽", "九月", "Tomo", "鹿角", "Echo", "豆包卷", "Yuki", "远山", "Pixel", "晚风", "松果", "Aki", "白桃", "Milo", "云朵观察员"]
export const worlds = ["雨天的图书馆", "海边便利店", "Rooftop at 2AM", "末班电车", "漂浮温室", "旧唱片店", "Snowy Cabin", "云上咖啡", "废弃天文台", "夏祭り", "Neon Alley", "地下水族馆", "山顶露营", "The Quiet Room", "纸灯笼街", "慢速电梯", "Harbor Lights", "失物招领处", "星图放映厅", "橙色隧道"]
export const videos = ["一口气看懂集装箱码头", "从零写一个光栅化渲染器", "十分钟听懂借用和弦", "坐绿皮车穿过三个省", "像素字体是怎么画出来的", "海边小城的一天", "机械键盘的声音从哪来", "为什么地图总要变形", "一块墨水屏能用多久", "八音盒里的数学", "给台灯写固件", "一碗面的四十分钟", "怎么拍好一颗土星", "日语助词到底怎么听", "旧收音机修复全过程", "迷宫生成算法比较", "一个人搭一座木桥", "风是怎么被画出来的", "三分钟看完一整天的潮汐", "手写一个节拍器", "老城区的招牌字", "用纸做一台时钟", "怎样把房间拍出电影感", "一场残局的五十种走法", "铁路道口的一小时", "把噪声变成山脉", "从地图上消失的岛", "冬天的第一锅汤", "打印机为什么总是卡纸", "鸟是怎么认路的"]
export const channels = ["半格像素", "慢车笔记", "桌上工坊", "和弦便利店", "夜空观察日记", "阿木修东西", "一锅汤", "图层之间", "潮汐表", "声音切片"]
export const posts = ["今天把地形调得更像山了", "吊机终于会自己让开了", "原来一天按了三万次键", "窗外的云像没加载完的贴图", "字体只留十一个字形，体积小了三十倍", "下雨天适合修旧问题", "想做一张只画坐过的火车的地图", "节拍器慢了四毫秒，耳朵居然听得出来", "番茄豆腐滑蛋，十五分钟，好吃", "给朋友做的解谜被她三分钟解开了", "薄荷又活过来了", "看到土星的环了！", "把噪声变成山脉这件事永远看不腻", "写文档的时候才发现自己没想清楚", "半夜的便利店像一个存档点", "今天的运气全用在抢票上了", "红绿配色真的要多想想", "做了一个只能陪我下棋的小程序", "删掉的代码比写的多，是好日子", "十二像素里塞下一个「赢」字", "把整年摊开看，夏天是最亮的一块", "第一次看见自己的作息变成风景"]
export const replies = ["这个好看，怎么做的", "哈哈哈太真实了", "求教程", "同感", "颜色好舒服", "我也想要一个", "这个细节绝了", "收藏了", "晚安", "谢谢！已经修好了", "可以试试降低分辨率", "代码在仓库里", "是用 three.js 画的", "下次一起", "慢慢来", "原来是这样", "恭喜！", "这个角度真好"]
export const files = ["Archivo-Variable.ttf", "three-r187.zip", "潮汐数据-2026.csv", "车站坐标.geojson", "八音盒.mid", "旋钮座.stl", "像素字-预览.png", "纸模型-时钟.pdf", "sample-ep07.srt", "观测照片.zip", "woff2-tools.zip", "论文-行为分段.pdf"]
export const bookmarks = ["日落时间的算法", "字距调整入门", "CSS Scroll Snap 指南", "一篇讲环境光遮蔽的文章", "铁路线路图集", "借用和弦速查", "墨水屏刷新波形", "迷宫生成可视化"]
export const folders = ["默认收藏夹", "想学的", "音乐", "做东西"]

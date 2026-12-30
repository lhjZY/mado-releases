# Mado

Mado 的官网、安装包和更新文件。[打开官网](https://lhjzy.github.io/mado-releases/)，[下载最新版](https://github.com/lhjZY/mado-releases/releases/latest)。

官网由 GitHub Pages 直接发布 `main` 分支的根目录，推送后约一分钟生效。

直接打开 [index.html](index.html) 即可使用，无需安装依赖或构建。部署时将三个 HTML 文件、`styles.css`、`art.js`、`handwriting.js`、`site.js`、`ambience.js` 和 `assets/` 放在同一个静态目录，保留相对路径。

## 页面与导航

- [书桌](index.html) 为单屏首页。左边的「功能介绍」和右边的「更新日志」都是整张可点击的链接，在当前标签页打开独立页面。点右上角的太阳或月亮切换昼夜，点台灯开关灯光。中间抽屉按访客的系统下载 Mac 版或 Windows 版。台历显示浏览者当地日期。
- [功能介绍](features.html) 最上面是演示视频，点「观看演示」才下载和播放，播完回到封面；它和林间声不会同时响。页面支持试写、Markdown 预览、专注模式、分组搜索和昼夜体验。使用 ⌘ 或 Ctrl 搭配 B、I、S 可以切换粗体、斜体和保存。按 Esc 退出专注模式。点击书脊或分组按钮可筛选笔记。林间声默认关闭。
- [更新日志](changelog.html) 按版本列出变化，提供 Mac 版和 Windows 版安装包和 GitHub 发布记录。两个内页都可以从页首或页尾回到书桌。

## 维护

- 浏览器标签页的图标是 `assets/icon.png`，由 Mado 的应用图标去掉四周留白缩成 128 px。
- 发版时同步更新三个页面里的下载地址、功能页中的版本和系统要求、更新日志页中的版本记录。首页抽屉的 Windows 地址在 `data-windows` 里。当前安装包为 macOS 版和 Windows 版（x64）v0.10.0-alpha。
- `styles.css` 顶部是颜色和字号，除纸色外都取自 Radix Colors。首页的绳子与文稿在 `index.html` 中，书桌由 `art.js` 绘制。调整物件位置时同步检查 `.hit` 和 `.pull` 的点击区域。
- 首页加载后，桌上的笔会写下 Mado 并划出下划线。开启系统的「减少动态效果」时直接显示签名。笔尖和墨迹共用 SVG 坐标，笔画路径和时长在 `handwriting.js` 的 `word` 和 `flourish` 中调整。
- 光影由 `ambience.js` 生成，照作者自己的 theme-switch.pages.dev 的 Sunny 和 Moonlight。白天是 `assets/leaves.mp4` 的树影，正片叠底盖在整页上。夜晚的月亮和星星铺在墙上，在文稿、书桌和文字后面。功能页的昼夜体验有自己的一面墙，随那里的按钮切换。
- 两种纸色 `--paper` 取自同一页，不在 Radix Colors 里。浏览器界面的颜色要跟着改：三个页面的 `theme-color` 和 `site.js` 的 `setTheme`，白天填的是盖上影片后看到的颜色。新增随昼夜变化的颜色时，把变量名加进 `styles.css` 的 `--palette`，否则切换时会直接跳变。
- `site.js` 使用浏览器本地存储的 `mado:theme` 及 `mado:draft:0` 至 `mado:draft:2`。试写内容只在当前浏览器中保留，和桌面应用的数据相互独立。禁用本地存储时，仅在当前页面生效。直接打开本地文件时，持久化行为取决于浏览器。
- 演示视频是 `assets/demo.mp4`（22 MB），由 `project/mado/Mado-Demo.mp4` 压缩而来，封面 `assets/demo.jpg` 是第 54 秒的画面，去掉了鼠标箭头。换视频时用下面的命令，并改 `features.html` 里播放按钮写的时长。

  ```sh
  ffmpeg -i ../Mado-Demo.mp4 -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 128k -movflags +faststart assets/demo.mp4
  ffmpeg -ss 54 -i ../Mado-Demo.mp4 -frames:v 1 -vf "delogo=x=136:y=28:w=40:h=54" -q:v 3 -update 1 assets/demo.jpg
  ```
- `assets/forest.mp3` 使用 Mado 的林间录音，已为网页调整音量。Markdown 预览使用随站点提供的 marked 和 DOMPurify，许可证位于 `assets/vendor/`。


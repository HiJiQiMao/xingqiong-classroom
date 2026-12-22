# 星穹课堂 12.0

一款面向老师的离线互动教学工具。把一滴水从海面带到山顶，给卫星换一条轨道，或搭一个甲烷分子，让学生亲手量出键角。

**[下载离线包](https://github.com/HiJiQiMao/xingqiong-classroom/releases/tag/v12.0.0)**　[看实验演示](docs/demo-12.mp4)　[更新说明](CHANGELOG.md)　[回归测试与校验值](docs/regression-12.md)

![星穹课堂 3D 实验室](docs/labs-12.jpg)

## 第一次使用

1. 从上方下载离线包，先解压，再用电脑上的 Chrome 或 Edge 打开 **星穹课堂 12.0.html**。下载了整个源码的老师也可以直接打开仓库根目录下这份 HTML，无需安装开发工具。
2. 在「课程中心」搜课名或知识点。也可以进「3D 实验室」试试单摆，先定格一组读数，改变摆长后再观察周期。
3. 点左上角返回上一级，点「星穹课堂」或「桌面」回到首页。按 Esc 可以逐层退出。

## 课堂上能做什么

| 教学场景 | 操作示例 |
| --- | --- |
| 备课 | 导入教材 PDF 或图片，框选题目关联课程，添加批注，导出随身课件。可以先用[示例教材](docs/三角函数框题示例.pdf)试一下。 |
| 数学推演 | 动手拼出勾股定理，调整参数，逐步核对图形和算式。 |
| 物理与化学实验 | [调节单摆](docs/pendulum-12.jpg)、连接电路、[测量甲烷键角](docs/methane-12.jpg)或[称量配液](docs/solution-12.jpg)。 |
| 生物与地理 | 旋转 DNA 双螺旋，跟踪水循环，比较不同地表的径流量。 |
| 英语点读 | 从 20 篇绘本中选一篇，点读画面，听音找物。 |
| 课后复习 | 从主课进入互动拓展，结束后点「返回主课」，接着上一次的观察继续讲。 |

课程中心共 **325 门主课**，包括 294 节学科课和 31 门经典课。147 节学科课带有同主题互动拓展，不重复计入主课总数。其中有 93 个三维课题和 12 节数学推演。

主课笔记和收藏保存在本机浏览器中。换设备、移动文件或清理浏览器前，请先导出重要记录。互动拓展的临时进度会在刷新时清空。分享随身课件前请检查课单标题和手写批注。

三维场景需要 WebGL 2。实验模型和读数用于课堂演示。英语点读使用设备语音服务，请在断网授课前先试播。

## 六套地理沙盘

![跟踪一滴越海的水](docs/water-cycle-12.jpg)

在「3D 实验室」中选「地球科学」，再点课名。可拖空白处旋转，用滚轮或双指缩放。选「定格对照」保留第一组数据和画面，再改参数比较。设备无法启用 WebGL 2 时可用图解。

| 课题 | 动手试一试 |
| --- | --- |
| 跟踪一滴越海的水 | 沿路线拖动金色水滴，找出水分两次跨过海岸线的环节。 |
| [沿山路穿过四季](docs/mountain-12.jpg) | 把观测点从林线拖到山顶，记录气温估值。白线标记示例山的林线。 |
| [水流穿过窄门](docs/channel-12.jpg) | 直接拖动测杆调节河宽。选 100 m 和 50 m 分别播放，比较浮标和平均流速。 |
| 水库放水与河床收支 | 调到进出平衡后定格。拉高闸门，比较河床与虚线的位置。 |
| 一场雨冲走多少土 | 沿坡面拖动金色边界，比较同样的降雨在裸坡和有林坡地上带走的土粒。 |
| 雨落在草地还是广场 | 拖动边界铺设地砖。把 100 份雨水中的下渗量调到 35 份，核对径流量。 |

## 本地运行

使用 Node.js 24 和 npm。打开终端进入本文件所在目录，依次执行 `npm ci`、`npm test`、`npm run build`。构建结束后双击 `dist/index.html`，也可以用 `npm run dev` 启动本机开发服务器。

要重新生成完整的离线单文件，运行 `npm run standalone`。输出位于 `dist/星穹课堂 12.0.html`。根目录中的单文件是已发布的副本，重新构建不会自动覆盖它。

macOS 安装命令行开发工具后，执行 `bash macos/build.sh` 制作本地签名的通用应用。执行 `dist/星穹课堂.app/Contents/MacOS/Orbit --check` 使用无持久化的 WebKit 环境做启动检查。

## 课程文件

`public/subjects` 存放各学科的内容和绘图。数学、化学、英语及地理拓展模块的主课位于 `public/subjects/core`，互动拓展位于 `public/subjects` 对应的同名文件中。`src/library/lesson-files.js` 统一选择主课入口。每一行对应一个知识点，顺序与 `src/library/scope.json` 及 `topics.json` 保持一致。`src/library/models.js` 注册可交互的三维模型。`src/library/rigs` 包含装置几何和模型公式。`public/posters` 保存三维课的实际渲染封面。`public/credits.txt` 和 `public/pdfjs/NOTICE.txt` 保留素材与依赖信息。

## 发布前复核

使用安装了 Chrome 和 Playwright 的开发机执行下列命令。测试只使用临时浏览器环境。可将环境变量 `ORBIT_INTEGRATED_FILE` 指向解压后的单文件，直接验收准备分发的副本。

```sh
node scripts/check-subject.mjs
node tests/release-assets.cjs
node tests/release-edges.cjs
node tests/integrated-browser.cjs --all --no-images
node tests/integrated-browser.cjs --all --phone --no-images
node tests/integrated-browser.cjs --flat --no-images
node tests/return-browser.cjs
node tests/desktop-release.cjs
node tests/portable-browser.cjs
```

资源检查 `node tests/release-assets.cjs` 默认读取 dist 中的单文件，也可在命令后列出解压后的 HTML 和从单文件导出的随身课件路径，逐项核对图片、绘本和离线模块。`node tests/release-edges.cjs` 检查中文输入、切课、异常存档、后台渲染与课件导出。

另用 `node tests/portable-browser.cjs --folder` 验收文件夹版的课件导出。该命令使用 `dist/index.html`，请先清除 `ORBIT_INTEGRATED_FILE`。阅读器、课单和经典课的检查还会使用构建目录中的独立单课及项目自带的示例教材。

## 图片与灯光

三维器材使用内嵌 RGBE 摄影棚光照。首页精品课和实验室入口的配图由 Blender Cycles 渲染，源场景脚本在 `scripts/art`。已有封面可以直接参与构建，无需安装 Blender。数学课中的灯塔、林屋、船、潜水员、自行车、温室和拼砖由 `scripts/art/miniatures.py` 渲染，使用 Pillow 处理。复现图片时可在 Python 3.11 环境中安装 bpy 4.5.2，使用 `ART=/tmp python scripts/art/subjects.py bench` 或将最后一个参数改为 `sine`。网页已使用经过亮度和饱和度调整的 WebP 版本。

20 篇英文故事的 60 幅原创插图按篇打包在 `public/subjects/panels`。`scripts/art/story.py` 同步计算可点击物体的屏幕坐标。将 `ART` 环境变量设成临时素材目录，逐幅运行 `python scripts/art/story.py 8 0`，两个参数分别为故事序号 0 至 19、画面序号 0 至 2。完成某篇三幅后运行 `python scripts/art/package-pages.py 8` 生成该篇资源，其中 8 可换为对应的故事序号。

经典实验的九张横幅由 `scripts/art/classic.py` 单独渲染。运行 `ART=/tmp python scripts/art/classic.py pendulum`，将最后一项依次替换为 `planets`、`projectile`、`lever`、`bend`、`ohm`、`dilute`、`speed` 和 `molecules`。原图经提亮及颜色校正后存入 `public/covers`。三项实操中的直接操作和记录回放共用 `src/practical-stage.js` 与对应三维器材文件，关闭 WebGL 时由 `src/practical-art.js` 保留图解和手势。

## 可选的图形和浏览器检查

开发机装有 Google Chrome。可用 `npm install --no-save --package-lock=false playwright sharp` 临时安装检查工具。用 `node scripts/audit-drawings.cjs` 检查图解，用 `node scripts/journey.cjs` 运行课程操作测试。`WIDTH` 和 `HEIGHT` 可指定浏览器大小。`node scripts/verify-math.cjs`、`node scripts/wires.cjs` 和 `node scripts/hands-on.cjs` 分别检查数学推导、电学接线和装置直接拖动。`node scripts/classic.cjs` 检查九个经典实验入口和串联电路的开关临界状态。`node scripts/practicals.cjs` 检查搭建与正视键角、平抛测距和局部读尺、加水与回放。`node scripts/geography.cjs` 检查地理沙盘的读数、切换、播放、定格和记录回看。`node scripts/contacts.cjs` 检查验电器、继电器、门磁和电容器的临界值、特写、切换和对照。`node scripts/measurements.cjs` 验证游标卡尺、螺旋测微器与电压表的三维画面、定格、量程切换和练习。`node scripts/storybook.cjs` 验证分镜、点读、找物、语速和保存。此测试用模拟语音接口校验参数，不播放音频。设置 `NO_GL=1` 可模拟关闭 WebGL。新建模型后先 `npm run build`，随后 `node scripts/photograph.cjs missing` 生成缺少的封面，再重新构建。完整重拍封面可用 `node scripts/photograph.cjs`。

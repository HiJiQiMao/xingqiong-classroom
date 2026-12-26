# 星穹课堂 2.0 · 发布验收记录

[网页版](https://hijiqimao.github.io/xingqiong-classroom/)　·　[离线单文件](../星穹课堂%202.0.html)　·　[更新清单](../CHANGELOG.md)　·　[授课指南](teacher-2.0.md)　·　[架构](architecture-2.0.md)　·　[六阶段记录](../UPGRADE-2.0-LOG.md)

本轮以公开提交 `63cd1ec` 中的 `星穹课堂 1.0.html` 为基线。原有 6 科 325 门主课包含 294 门学科课与 31 门经典课。160 门三维学科课和 147 节配套拓展都在这套课程目录内。经典实验的 6 台对照装置与 3 个动手实验单列统计。

## 交付物核对

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| 仓库根目录、构建目录与教师压缩包中的 `星穹课堂 2.0.html` | 48,167,658 | `8E372583538283ECF4CF1AA8AFA9660E2F2227F7E837BEA5C28F905F190B0EBD` |
| 本轮交付的 `星穹课堂 2.0 教师离线版.zip` | 34,766,997 | `2E73ED348D118F83C599DF7AE3F47A284193F87F9DBA66786BA6EF8E4136CE34` |
| [原始 1.0 文件](https://github.com/HiJiQiMao/xingqiong-classroom/blob/63cd1ec6a9a8ba6f6ad224cfc560b6c6ce16a917/星穹课堂%201.0.html) | 45,704,777 | `51224895DA7131330D7DBF50957A3B6B9F102A069022E4F6FFD0A32EC745D2AD` |

开发目录和独立源码副本分别构建，HTML 字节一致。ZIP 的 CRC、文件清单与逐项解压比对均通过。包中另有 `使用说明.txt` 与 `软件与素材说明.txt`。ZIP 交付到本机，公开仓库提供可直接下载的 HTML。重新压缩会因文件时间等信息改变 ZIP 的校验值，可优先核对解压后的 HTML。

另将两版 HTML 的内嵌资源按表名、键名和字节摘要逐项对照。旧版 186 项媒体、9 张贴图、160 张三维课题封面、20 组绘本数据全部相同。新增 14 张图为 8 幅互动与专题插图、5 个主题静态预览和 1 幅云海。294 门学科课的目录、检索表、照明数据和 PDF 组件均与基线一致。随身课件播放器随版本更新，另用导出和重开流程验证。

网页版构建的引擎标识为 `3e99d4bc0660`，样式 SHA-256 为 `1655914c2a8a71dc35ceedfa91f378f5308c7de48d79748492eed9ded01021bf`。引擎和样式分开核对，单看标题或引擎版本无法区分只修改了样式的两次构建。部署工作流记录见 [GitHub Actions](https://github.com/HiJiQiMao/xingqiong-classroom/actions/workflows/pages.yml)。

## 复验了哪些内容

使用 Windows 11、Node.js 24.14.0、npm 11.9.0、Chrome 144、Edge 159、Playwright 1.60 和 sharp 0.35.5。浏览器使用独立临时配置与测试教材、测试名单。单文件测试在离线浏览器运行，对外部请求和脚本错误另行监听。浏览器构建可使用软件 WebGL，图解组显式禁用 WebGL。

| 范围 | 检查与结果 |
| --- | --- |
| 源码和课程 | 原版 165 项单测通过。2.0 共 203 项通过，失败、取消和跳过均为 0。7 组学科数据 294 门、4 组拓展数据 147 节通过校验。文件夹、网页版、单文件均可构建。 |
| 离线资源 | `release-assets` 分别对照 3 份 HTML，核对 200 项媒体、9 项纹理、160 张模型封面、20 本绘本，以及学科程序、拓展、PDF、播放器和素材说明。 |
| 首页 | 正常渲染 6 组、图解环境 5 组。检查 5 个主题、6 科数目、图片解码、放大、暂停、标注、题目入口、实验横向翻页、中途丢失 WebGL 与 14 档尺寸。返回位置和焦点另测 5 档。 |
| 课件入口 | 在真实解压的单文件上按编号逐项搜索、打开、核对标题、操作配套拓展并返回原课。桌面 325 门、模拟手机 325 门，分别报告 0 项异常。另在 Chrome 及 Edge 分别以键盘进入并退出 147 节拓展，检查焦点。经典课程单独检查 108 个场景、108 个独立场景及 18 步讲解。 |
| 大屏 | 以 6 科 7 个样本检查备课与授课切换。1280×720 的可见教学区面积占比为 76.9%，1920×1080 为 77.9%。4 档共 28 幅，没有发现高度不足 40 像素的受检授课按钮。手机横屏可用高度较小，844×390 的占比为 63.6%。 |
| 三维与图解 | 遍历 160 个三维学科课的双屏切换，记录到 2 次上下文创建、2 次销毁、同时存在峰值 1、意外丢失 0。80 个模型的鼠标及模拟触控各检查 129 次操作。6 台经典装置在三维和图解下验证 A/B 读数，折射装置切断 WebGL 后保留 41° 与 42° 的参数及进度。 |
| 批注与教学工具 | 大屏和白板 8 组，检查 9 张合成图片，包括三维、图解、绘本、经典课、拓展、图片教材、PDF 和实验。助手 9 组，验证名单去重、缺席、刷新恢复、撤销、计时、四触点分组锁定、个人星数、取消不结算及检索。 |
| 课单和旧资料 | 编排页 30 个状态、13 套示范共 48 步，串讲 6 组。选择单页教材后，导出文件中不含整本 PDF 和测试私人标记。普通课单与串讲均可重开。用 Chrome 和 Edge 在相同本机地址从 1.0 升至 2.0，验证收藏、进度、教材书签和笔记，旧 JSON 与旧 HTML 各播放完 5 步。 |
| 学科操作 | 14 门课的 51 个观察点，6 类量具，13 台接线装置、56 段线、30 个屏幕状态。数学截面覆盖 7 档尺寸和 5 组流程。图解触控检查 72 门物理及 46 门地理，另测运动 22 项、画布操作 15 项和声音的 6 个上下文。 |
| 绘本与声音 | 20 本、60 幕、10 档布局。禁用语音合成，解码 299 段录音，合计约 576 秒，抽测跟读、换页停止、听音找物。对录音异常时的文字练习、本机语音及网页版同意流程各测 3 档。 |
| 浏览器与异常 | 验证中文输入、回车、启动中切换、取消、文件截断、存储受限、异步旧课返回、后台预览暂停、导出文件名和 8 项缺失资源。 |
| 网页子路径 | 在本机模拟 `/xingqiong-classroom/` 部署，记录 54 项同站资源，0 项页面或资源错误。逐项查看首页的模型和插图，操作双车、保存白板、两组猜想和绘本跟读。网页导出 48,134,706 字节的示范课，再断网打开并播放四步。 |

### 覆盖范围和复测口径

定稿前共用同一套课程和交互程序，分批执行三维、触控、学科与授课专项。随后调整了两处样式，分别是横排双屏 B 标记与窄屏助手位置。最终文件重新核对构建、资源、首页、授课、猜想、白板、串讲、迁移、音频、物理触点和布局。拓展原始画布检查另覆盖 147 节共 3,969 帧。拓展独立预览页首次并行遍历时等待页面切换超时，单独重跑 5 档共 1,520 个状态，外部请求与报告问题均为 0。

对 294 门学科课，在 1920×1080、1280×720、1024×768、768×1024、390×844、360×640、320×568、844×390、667×375 检查备课和授课态。并行运行多批浏览器时，320×568 在页面加载阶段超时。另 8 档完成 4,704 幅，单独补跑该档 588 幅。按课号、分辨率和状态核对集合，得到全部 5,292 个唯一组合，受检控件越界、遮挡与尺寸异常合计 0 项。

并行复验期间也出现过英语首句高亮等待超时、1024×768 下的拓展退出断言失败和经典课地球入口点击超时。保留原来的等待与数值断言，增加两项检查，核对播放事件对应的句子序号，以及按 Esc 之前对照或设置是否确实打开。分开复测时 Chrome 和 Edge 均完成离线解码和声音操作，Chrome 的五档退出流程以及包含地球入口的全量课程检查通过。并行时失败的确切原因尚不能单凭复测确定。建议在目标教室设备上预试朗读和多层返回。

### 从实测中修正的两处遮挡

1. 经典实验的第二组标识原来会被串讲页码遮住。横排时将 B 标识放到第二个画面的右上角，并在 5 个尺寸检查标识和页码是否相交。用三维与图解各还原一次 41°、42° 双屏串讲。
2. 在 390×844 触屏上，点「图线斜率与密度」的最右端曾打开课堂助手。按钮检查无法发现画布内部被遮挡。窄屏的三维学科课改为预留顶部按钮位，原触点和数值断言不变。对 320、390、768 三档宽度，备课与授课两态、左右两种位置共 12 种组合重新点按，均能从空盘读到 20 cm³ 与 54.00 g。

## 性能对照

同一台电脑，Chrome 144.0.7559.110，1280×720，断网。两版各创建 5 个临时浏览器上下文，交替先后次序，表中报告中位数。启动组启用 WebGL，实验室目录组禁用 WebGL 以单独测量建表和筛选。不同测试中的「打开」分别测量点击到下一个渲染帧、同步执行或两帧后的耗时，不能相互替代。

| 测量项 | 1.0 | 2.0 |
| --- | ---: | ---: |
| 首次内容绘制 FCP | 568.0 ms | 380.0 ms |
| DOMContentLoaded 结束 | 535.4 ms | 537.7 ms |
| 展台首次 WebGL 绘制调用 | 504.4 ms | 880.8 ms |
| 启动观察窗内最长任务 | 219 ms | 236 ms |
| 打开课程中心至两帧后，启用 WebGL | 54.5 ms | 62.4 ms |
| 首次进课 | 161.1 ms | 170.3 ms |
| 后续 7 次切课 | 95.3 ms | 99.5 ms |
| 再次进入已看过的两门课 | 72.3 ms | 83.8 ms |
| 实验室首次提取封面数 | 160 | 11 |
| 实验室首批设置图源数 | 160 | 8 |
| 实验室同步建表 | 60.1 ms | 10.9 ms |
| 实验室打开至两帧后 | 177.2 ms | 118.6 ms |
| 实验室同步筛选 | 21.0 ms | 4.7 ms |
| 课程中心同步建表，禁用 WebGL | 9.1 ms | 6.5 ms |
| 课程中心打开至两帧后，禁用 WebGL | 49.8 ms | 53.2 ms |
| 切换学科同步处理 | 8.0 ms | 2.9 ms |

首页先画静态预览，再由三维模型接管。首次内容绘制提前 188 ms，首次 WebGL 调用延后 376.4 ms。首次进入课程多 9.2 ms，切课多 4.2 ms。目录减少了首次提取和解码的封面数量，160 张仍可逐一加载。单文件多 2,462,881 字节，约 2.35 MiB，增长 5.39%。本次测量不代表每台教学一体机的耗时，首次绘制也不等于所有功能可用。

## 如何复验

浏览器项需要可被 Node 加载的 `playwright`，涉及图片像素检查的脚本还需 `sharp`。教师使用 HTML 时无需这些依赖。浏览器检查使用新建的临时配置。复验旧版本需保留仓库历史。以下命令按 Windows PowerShell 编写。若本机未单独配置测试环境，可在 `npm ci` 之后执行 `npm install --no-save --package-lock=false playwright@1.60.0 sharp@0.35.5`，并确保本机已安装 Chrome。

```powershell
npm ci
npm test
node scripts/check-subject.mjs
npm run build
npm run build:pages
node tests/pages-browser.cjs
npm run standalone
node tests/release-assets.cjs '星穹课堂 2.0.html' 'dist/星穹课堂 2.0.html'
Get-FileHash -Algorithm SHA256 -LiteralPath '星穹课堂 2.0.html','dist/星穹课堂 2.0.html'
```

三种构建会重建 `dist`。本地网页测试紧随 `build:pages`，后面的离线测试使用 `standalone` 生成的资源。断网打开只需完整的 `星穹课堂 2.0.html`。

```powershell
node tests/startup-browser.cjs
node tests/home-browser.cjs
node tests/home-browser.cjs --flat
node tests/posters-browser.cjs
node tests/return-browser.cjs
node tests/integrated-browser.cjs --all --no-images
node tests/integrated-browser.cjs --all --phone --no-images
node tests/integrated-browser.cjs --focus --no-images
node tests/integrated-browser.cjs --flat --no-images
node tests/desktop-release.cjs
node tests/release-edges.cjs
node tests/portable-browser.cjs
node tests/portable-browser.cjs --folder
node tests/team-b-canvas.cjs
node tests/team-b-browser.cjs --source --sweep
node tests/stage-metrics.cjs --no-images
node tests/classroom-layout.cjs --all
node tests/classroom-layout.cjs --flat
node tests/podium-browser.cjs
node tests/assistant-browser.cjs
node tests/slides-browser.cjs
node tests/slide-editor-browser.cjs
node tests/paired-steps-browser.cjs
node tests/paired-steps-browser.cjs --flat
node tests/comparison-browser.cjs --all --no-images
node tests/comparison-browser.cjs --flat --no-images
node tests/station-pair-browser.cjs
node tests/station-pair-browser.cjs --flat
node tests/observations-browser.cjs --all
node tests/observations-browser.cjs --flat --all --no-images
node tests/sections-browser.cjs
node tests/sections-browser.cjs --flat
node tests/meter-browser.cjs
node tests/meter-browser.cjs --flat
node tests/circuit-browser.cjs --all
node tests/reader-offline.cjs
node tests/read-along-browser.cjs --all
node tests/english-speech-browser.cjs
foreach ($test in 'physics-browser','atlas-browser','rig-gestures','drawing-interactions') {
  node "tests/$test.cjs"
  node "tests/$test.cjs" --touch
}
foreach ($test in 'motion-browser','sound-browser') {
  node "tests/$test.cjs"
  node "tests/$test.cjs" --phone --flat
}
```

用 Python 原样写回基线字节。若已有旧文件，可以设置 `$env:BASELINE` 指向该文件。建议在其他负载结束后单独测速。

```powershell
python -c "import pathlib,subprocess; p=pathlib.Path('test-results/upgrade/baseline-1.0.html'); p.parent.mkdir(parents=True,exist_ok=True); p.write_bytes(subprocess.check_output(['git','show','63cd1ec:星穹课堂 1.0.html']))"
node tests/upgrade-browser.cjs
$env:SAMPLES='5'
node tests/classroom-performance.cjs
node tests/directory-performance.cjs
Remove-Item Env:SAMPLES
```

有 Edge 时可另开一个 PowerShell 窗口复测。根据本机实际安装位置设置 `CHROME_PATH`。以下命令使用的测试脚本分别读取对应的环境变量。

```powershell
$env:CHANNEL='msedge'
$env:CHROME_CHANNEL='msedge'
$env:CHROME_PATH='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$env:WIDTH='390'
node tests/reader-offline.cjs
node tests/home-browser.cjs --no-images
node tests/physics-browser.cjs --touch physics-17
node tests/upgrade-browser.cjs
node tests/integrated-browser.cjs --focus --no-images
```

如需检查已发布的这次构建，先在新窗口运行 `npm run build:pages`，然后执行以下命令。下一版发布后应使用该版的引擎标识和样式文件。

```powershell
$env:PAGES_DIR='dist'
$env:EXPECT_APP='3e99d4bc0660'
node tests/pages-browser.cjs --live
```

## 测试边界

布局脚本检查受测按钮、舞台、边界、层级和触点。滚动区的每一行文字、不同系统字体、教室 7 至 8 米观看距离、实体多指触控、特定显卡驱动、希沃一体机和 Windows 7 均没有实机验证。按编号进入课程和按样本验证读数，也不能代替逐题教学审校。浏览器更换、文件改名和移动会影响本机存储可见范围，换机前请导出重要课单和笔记。

## 改动范围

相对 `63cd1ec` 共 189 个文件，根目录 HTML 的更名计为一次。`src` 98 个，包含授课相关 51 个、学科播放器和目录 30 个，以及首页、实验室、经典课和导出等 17 个。其余为 `tests` 44 个、`public` 15 个、`scripts` 11 个、`docs` 12 个和根目录 9 个。原学科内容、三维封面库、经典课程表、PDF 组件和 Pages 工作流保留。完整路径可在仓库根目录执行 `git -c core.quotePath=false diff --name-status 63cd1ec HEAD` 查看。

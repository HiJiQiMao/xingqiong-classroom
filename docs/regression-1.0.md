# 星穹课堂 1.0 课程与实验回归报告

2026 年 12 月 23 日，在 Windows 上使用 Node.js 24、Chrome 和 Playwright 分批复验。使用浏览器的临时用户目录和测试资料。课程表与使用步骤见[快速上手](../README.md)，上一版的结果保存在[首次发布验收归档](regression-1.0-initial.md)。

## 核验文件

| 项目 | 本轮结果 |
| --- | --- |
| 随代码提交的文件 | [星穹课堂 1.0.html](https://github.com/HiJiQiMao/xingqiong-classroom/blob/3eaa86223a482c621c81509c697dda8cc3a503ee/星穹课堂%201.0.html)，39,562,319 字节 |
| SHA-256 | `377f78eea408acf3cb725a66917773b1a945d505ed8b03a0c327c709a4fe6c7e` |
| 文件一致性 | 仓库根目录的 HTML、暂存内容和本轮单文件构建结果逐字节一致。 |
| 课程范围 | 294 节学科课、31 门经典课，共 325 门主课。147 节互动拓展与主课配套。160 节学科课有三维模型，另有 9 项经典实验。 |

与提交 `824d5b6` 的单文件相比，原有 84 项媒体、9 张纹理和 20 组绘本的数据保持一致。新增 102 项教学素材和 67 张三维课题封面，更新 30 张原有封面。全部 160 张三维课题封面均为 972 × 536 像素。新增资源使单文件增大，本轮未做首屏耗时对照。文件信息仅适用于本次 Git 提交，未更新线上站点和下载压缩包。

## 课堂和实验

| 检查 | 实测范围与结果 |
| --- | --- |
| 自动测试与目录 | 155 项测试全部通过，无跳过。294 节学科课和 147 节拓展的字段、编号和对应关系通过检查。 |
| 打开与返回 | Chrome 断网环境下，桌面 1440 × 900 和模拟触屏 390 × 844 分别逐门打开并返回 325 门主课。配套拓展逐项进入，检查标题、操作、返回主课与参数保留。另在 320 × 568、390 × 844、844 × 390、1024 × 768 和 1440 × 900 检查分层退出和导航。 |
| 学科操作 | 在 1366 × 768 下逐课测试 294 节学科课，共抽取 1,470 个读数或段落。检查讲解、记录与对照或英语译文与词汇、答错后重试、笔记保存。未记录脚本异常和控制台警告。 |
| 绘制与布局 | 主课图解采样 2,478 帧，拓展画面采样 3,969 帧。拓展独立预览页按 1440、1280、1024、390、320 五种宽度检查普通、展开工具等状态，共 1,520 组，未检出布局问题和外部请求。 |
| 三维模型 | 160 个课题完成 640 次视角切换、554 个预设点及 160 次导图检查。关闭 WebGL 后，160 个课题均可切换到图解，复测 554 个预设点。另检查 42 项器材操作，桌面和模拟触屏各测 80 个模型的 129 组手势。 |
| 运动与测量 | 19 节课的时间控制分别在桌面、模拟触屏和关闭 WebGL 的环境检查。六类量具每轮核对 914 个刻度位置、12 次答题和 3 种量程，覆盖换题、竖屏特写和回看。另按 README 的潜艇示例检查悬浮、下沉与上浮。 |
| 分科操作 | 物理检查 72 节图解、12 次拖动和 3 项定格对照。地理检查 46 节图解和 6 套沙盘的 63 项操作。化学检查点选、键盘、局部放大与对照。数学在桌面、模拟竖屏和无 WebGL 环境各检查 12 节课的 48 步推导、12 组手势与 12 张导图。 |
| 经典实验与电学 | 9 项经典实验，另测甲烷搭建、平抛测距、稀释配液与记录回放。核对 18 项电学读数和 14 项接线练习。 |
| 朗读与试听 | 20 篇英语绘本、60 幕、180 个点读位置、60 轮听音找物、660 次模拟语音调用。声学课另验音频上下文创建与关闭。 |

## 教师工具和离线导出

- 用样例 PDF 和图片检查教材导入、框题返回、批注、撤销重做，检查课单、备份、学生学案、教师答案、串讲、收藏和笔记。检查 5 门精品课的 18 步，31 门经典课的 108 个场景在完整版与独立单课中各跑一遍。
- 单文件版与文件夹版分别连续导出两次随身课件，在新的断网环境重开。以单摆实验为例，两次单文件导出均为 39,562,631 字节，两次文件夹版导出均为 39,532,586 字节。均未检出测试用私人笔记。导出内容不同会改变文件大小。
- 对根目录 HTML 和上述四份导出文件，核对 186 项媒体、9 张纹理、160 张封面、20 组绘本，以及目录、讲解、光照、互动页、程序、PDF、单课播放器和署名。分别移除封面或破坏插图的测试副本均被完整性检查识别。
- 检查中文输入法与回车、滚动和焦点恢复、异常存储、延迟绘本切课、三维预览遮挡及手动暂停、导出文件名。分别移除八个导出所需资源块，均能提示异常。

## 本轮发现并修复的兼容问题

在 Edge 的 390 × 844 模拟触屏下关闭 WebGL，首次打开拓展时，内嵌页曾在取得焦点前尝试选中「返回」按钮，浏览器拒绝了这次请求。现在主页面先把焦点移到内嵌页，再通知它进入课程。保留原有的脚本隔离和网络限制。

修复后用 Edge 逐项检索 147 节拓展，核对课名、返回按钮焦点、回车退出和原目录入口焦点，全部通过。另将单文件独立放入包含中文、空格和 `#` 的目录，在 Chrome 和 Edge 断网复测入口。Chrome 五组视口的退出和返回检查均通过。

## 复测步骤

先按 [README](../README.md) 安装依赖。以下为 Windows PowerShell 下的主要命令。浏览器检查要求本机有 Chrome，且 Node.js 可以加载 `playwright` 和 `sharp`。使用临时浏览器配置，避免带入实际教学资料。执行浏览器检查前先生成 `dist`，根目录单文件的资源校验也会读取该目录作对照。

```powershell
npm test -- --test-concurrency=1
node scripts/check-subject.mjs
npm run standalone
node tests/release-assets.cjs '星穹课堂 1.0.html'
Get-FileHash -Algorithm SHA256 -LiteralPath '星穹课堂 1.0.html','dist/星穹课堂 1.0.html'

$env:ORBIT_INTEGRATED_FILE = (Resolve-Path -LiteralPath '星穹课堂 1.0.html').Path
node tests/integrated-browser.cjs --all --no-images
node tests/integrated-browser.cjs --all --phone --no-images
node tests/return-browser.cjs
node tests/release-edges.cjs
node tests/desktop-release.cjs
Remove-Item Env:ORBIT_INTEGRATED_FILE

node scripts/journey.cjs
node scripts/rigs.cjs
node scripts/audit-drawings.cjs
node tests/team-b-canvas.cjs
node tests/team-b-browser.cjs --source --sweep
node tests/portable-browser.cjs
node tests/portable-browser.cjs --folder
```

可按需复测 Edge 的键盘返回、无 WebGL 的三维课题和手机量具特写。若 Edge 安装在其他目录，请调整下方路径。环境变量仅对当前 PowerShell 会话生效。

```powershell
$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
node tests/integrated-browser.cjs --flat --phone --focus --no-images
Remove-Item Env:CHROME_PATH
$env:NO_GL = '1'
node scripts/rigs.cjs
$env:SINGLE = '1'
$env:WIDTH = '390'
$env:HEIGHT = '844'
node scripts/measurements.cjs
Remove-Item Env:NO_GL, Env:SINGLE, Env:WIDTH, Env:HEIGHT
```

## 如何理解结果

本轮采用分批构建和复验。三维视角检查早于最后一轮竖屏量具特写调整，294 节课的深度操作早于游标裁切和署名调整。桌面、竖屏各 325 门全量检查和无 WebGL 量具检查在最后一处拓展焦点修复前完成。修复后重新构建，复跑 155 项自动测试、147 节拓展的键盘返回、两种浏览器入口抽查、教师流程、导出、输入法与异常资源检查。图解帧数表示按参数采样的画面数量，检查覆盖绘制和操作，不等同于逐帧人工审美或逐句校对课程内容。

手机与平板使用浏览器模拟，未实测实体手机、教室一体机、原生 macOS 或设备扬声器音质。英语朗读取决于本机语音服务。同一课在多个标签页同时编辑时不会自动合并冲突，禁用浏览器存储后草稿仅保留在当前页面。换机或清理数据前请先导出重要资料。

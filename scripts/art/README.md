# 教学插图与模型封面

正常构建直接读取 `public/covers` 和 `public/posters` 中的图片。只有调整插图、实验器材和课程封面时才需要运行这里的脚本。以下命令在仓库根目录执行。

## 先预览单张图

器材使用 Blender Cycles，通过 Python 的 `bpy` 4.5 与 Pillow 生成透明图像。地形、云层、水面等程序图还会使用 NumPy。每次启动一个新的 Python 进程来渲染一个场景。`photo.py` 会创建空场景，运行前请保存正在编辑的 Blender 文件。

下面的 PowerShell 示例把结果放到忽略目录，便于同已有素材对比。

```powershell
$env:ART_OUT = 'test-results/art-preview'
$env:ART_THREADS = '4'
python scripts/art/exhibits.py math
python scripts/art/optical_bench.py sub
python scripts/art/specimens.py --list
python scripts/art/math_water.py
```

`ART_OUT` 默认是 `public/covers`。`ART` 可指定渲染中间文件的目录。`SAMPLES` 控制 Cycles 采样，`ART_THREADS` 控制渲染线程。不同设备渲染的像素可能略有变化，请先核对图像、透明边缘和画布对齐，再用确认过的文件替换对应素材。

## 查找源文件

| 图像 | 生成脚本与参数 |
| --- | --- |
| 首页云海 | `python scripts/art/skydawn.py`，使用 NumPy、OpenCV 与 Pillow，从仓库根目录执行，输出到 `public/covers/skydawn.webp` |
| 五个模型的透明静帧 | 构建单文件后运行 `node scripts/capture-home.cjs`。设置 `POSTER_DIR` 预览，再打包更新的图像 |
| 三个互动入口、五个专题模型 | `desk_exhibits.py`，每次执行传入 `compare`、`predict`、`read`、`sine`、`section`、`flight`、`reaction` 或 `satellite` 中的一个名称。本次使用 64 次采样 |
| 六个学科入口 | `exhibits.py`，参数可选 `physics`、`chem`、`bio`、`geo`、`math`、`english` |
| 光学、计量和力学器材 | `optical_bench.py`、`apparatus.py`、`meters.py`、`forces.py`、`mechanics.py`，如 `sub`、`cart`、`scale`、`magnet` 和 `timer` |
| 晶体、金属、溶液及状态对照 | `specimens.py --list` 查看样品名，`conditions.py` 生成氧化、燃烧等对照素材 |
| 地形沙盘与岩石 | `landforms.py` 和 `lithology.py`，如 `valley` 和 `granite` |
| 地球、云层和地层剖面 | `atlas.py`、`atmosphere.py` 和 `strata.py`。天体纹理来自 `public/assets`，见[影像说明](../../public/credits.txt) |
| 数学场景 | `math_studio.py` 接受 `bank`、`bay` 或 `court`，`math_water.py` 生成水下与海湾背景 |

## 重拍三维课题封面

三维封面使用课堂内同一套模型，需要本机 Chrome、Playwright 和 sharp。下面命令会替换 `public/posters/physics-31.webp`。新增课题时先注册模型，再用源码模式生成封面，最后构建并检查离线文件。

```powershell
$env:FROM_SOURCE = '1'
node scripts/photograph.cjs physics-31
npm run standalone
node tests/release-assets.cjs
```

用 `node scripts/audit-drawings.cjs physics` 核对物理图解，也可以将科目换成 `math`、`chem`、`geo` 或 `geoPlus`。检查画面时比较器材与指示线是否对齐，并在最小值、最大值和关键转折点分别核对读数。

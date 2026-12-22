// Original schematic diagrams. Station observations and local data are illustrative.
;(() => {
  const rows = `
水库放水与河床收支|下游带走的泥沙从哪里来？|保持来沙量不变，调节示意出库流量，比较进沙量和出沙量。|河段泥沙收支等于进入量减去输出量。调水调沙可以利用水流携沙能力促使河床冲刷，实际效果还受来沙、河形与调度约束。图中指数为教学假设。|若出沙量持续大于来沙量，河床整体趋向怎样变化？|发生冲刷|泥沙堆积|保持不变|调水强度|小流量|大流量
弯道沙洲长在哪一岸|从空中观察河流转弯，哪一岸的岸线容易后退？|增加弯曲程度，沿主流线找凹岸和凸岸。|在典型曲流河段，近凹岸的水流通常较快，侵蚀较强。凸岸流速相对小，常有泥沙堆积，形成边滩。|哪里更容易形成边滩？|凸岸|凹岸|两岸都只侵蚀|河道形态|近直线|弯曲显著
太阳能照到头顶的地方|为什么温带的正午也会留下影子？|在南北回归线之间移动直射点，查看地球五带的位置。|太阳直射点始终位于南北回归线之间。两条回归线是热带的南北界线，极圈划分温带和寒带。|图中哪条纬线一年内可能有太阳直射？|北纬 10°|北纬 40°|南纬 70°|直射点|南回归线|北回归线
海岸与外海的温差|一股海流能改变沿岸空气的温度吗？|在寒流和暖流之间切换，比较沿岸海水与同纬度外海的示例温差。|暖流通常向较冷海区输送热量，寒流作用相反。海气交换可影响沿岸温湿条件，陆地实际气候还受风向等因素制约。|同纬度下，岸边有暖流经过时，沿岸常出现哪种趋势？|增温增湿|必然降雪|全年无降水|沿岸海水|比外海冷|比外海暖
太平洋上空的雨云搬家|赤道暖水区东移，强对流区会跟着移动吗？|把海温异常从冷位相调向暖位相，观察对流云团重心。|通常赤道太平洋西部暖、东部冷。厄尔尼诺期间中东部异常增暖，强对流区域常东移，拉尼娜期间东西差异常扩大。图中不代表一次具体事件。|从常态向厄尔尼诺发展，强对流区常往哪边移动？|向东|向西|总在北极上空|海温异常|拉尼娜|厄尔尼诺
把一束阳光分成三份|地表为什么收不到全部入射阳光？|逐渐增加云量，读取反射、空气吸收和地表吸收三个份额。|大气上界入射短波按 100 份计，部分返回太空，部分被大气吸收，余下部分被地表吸收。图中是假定收支，未计长波项。|图中反射 40 份、大气吸收 20 份，地表吸收几份？|40 份|60 份|80 份|反射条件|少云|多云
洞顶的钟乳石从哪里来|溶洞扩大时，为什么洞内又能长出石柱？|让滴水沉积过程向前推进，观察洞顶与洞底的两处增长。|含碳酸氢钙的水进入溶洞后，二氧化碳逸出可促使碳酸钙沉积。向下生长的是石钟乳，向上生长的是石笋，两者相连可成石柱。|洞底向上生长的沉积体叫什么？|石笋|石钟乳|落水洞|滴水沉积|开始沉积|上下相接
海岸社区的安全余量|同一场风暴叠加不同背景海平面，哪些地方会先受影响？|保持风暴增水不变，提高背景海平面，查看低地道路与房屋的相对位置。|平均海平面上升会抬高沿岸极端水位的起点，增加低地受淹风险。图中为假设剖面，未考虑海堤、排水和波浪，不能用于实际预警。|相同风暴增水下，哪一处最先达到受淹条件？|海拔最低的连通道路|山顶房屋|较高的观景台|背景海平面变化|0 m|上升 1 m
山脊为何变成谷地|岩层的拱起一定会成为山峰吗？|推进差异侵蚀，对比拱顶高度和岩层弯曲方向。|背斜顶部常因张裂而易被侵蚀，有时逐渐形成低地。判断构造要看岩层形态和年龄，地表高低只能提供线索。|剥蚀后拱起的岩层上方出现谷地，构造叫什么？|背斜|向斜|断层|侵蚀过程|初始|强烈侵蚀
太阳钟与两座城市|同一时刻向东走，当地太阳时会提前还是落后？|固定 0° 经线地方时为 12 时，沿赤道移动观测站。|按地球每 24 小时自转约 360° 计算，经度每向东 15°，地方时约早 1 小时。这里比较的是地方时，未采用法定时区。|0° 经线为 12 时，东经 45° 的地方时是多少？|15 时|9 时|12 时 45 分|站点经度|西经 90°|东经 90°
从落叶往下挖一铲|土壤最上层和深处的颜色为何不同？|向下移动取样标尺，逐层辨认有机质、淀积物和母质。|示例森林土壤表层有机质丰富，颜色较深。水分向下迁移可使部分物质在下方淀积。成土母质、气候、生物、地形和时间都会影响剖面。|示例剖面中哪一层有机质更丰富？|腐殖质层|母质层|完整基岩|取样深度|地表|120 cm
山谷里的风为何会掉头|白天升温快的山坡，到夜晚会怎样？|从白天切换到夜晚，沿两侧山坡追踪空气运动。|白天山坡较同高度谷地上空气温高，空气沿坡上升形成谷风。夜晚坡面辐射冷却，较冷空气沿坡下沉形成山风。|夜间山坡冷却时，近坡面的空气通常向哪里流？|沿坡下沉|沿坡上升|只绕山顶旋转|坡面热状况|白天|夜晚
风如何穿过等压线|北半球的风为何有时几乎平行于等压线？|在平直等压线模型中逐渐增大摩擦，比较风向与等压线的夹角。|北半球自由大气在平直等压线附近可近似地转平衡。近地面摩擦使风速减小，地转偏向力随之减小，风斜穿等压线吹向低压一侧。|近地面风穿过等压线时偏向哪一侧？|低压侧|高压侧|永远完全平行|摩擦影响|可忽略|较强
雨落在草地还是广场|同样一场雨，为什么铺装后水更快流进排水沟？|提高不透水面积占比，比较地表径流与下渗的分配。|本例把 100 份降雨简化分成径流和下渗，忽略蒸发与暂存。铺装比例增加，下渗空间缩小，径流份额上升。数值为假设。|若下渗 35 份，按本例还剩多少份进入径流？|65 份|35 份|100 份|不透水面|全为草地|完全铺装
从赤道沿经线走到北极|纬度变化时，近地面风向在哪些地方发生转换？|把观测点向北推，跟踪三圈环流中的上升、下沉和近地面气流。|在理想年平均模型中，赤道和约 60° 附近气流上升，约 30° 和极地附近下沉。低纬、中纬、高纬环流相邻衔接，箭头画出南北分量。|北纬 30° 至 60° 之间主要是哪一风带？|盛行西风带|东北信风带|极地东风带|观测纬度|赤道|北极
`
    .trim()
    .split('\n')
    .map((line) => line.split('|'))
  const PI = Math.PI,
    R = PI / 180,
    TAU = 2 * PI,
    { sin, cos, round, abs, min, max } = Math
  const snow = '#143355',
    pale = '#536f8d',
    gold = '#bd5809',
    mint = '#00846d',
    blue = '#1061e1',
    warm = '#d54530',
    ink = '#1b3956',
    grid = '#a3bfde65'
  const seasons =
    '春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 惊蛰'.split(
      ' ',
    )
  const scale = (a, b, x) => a + x * (b - a),
    limit = (x, a = 0, b = 1) => max(a, min(b, x)),
    curve = (a, b, f, n = 72) =>
      Array.from({ length: n + 1 }, (_, j) => {
        let x = scale(a, b, j / n)
        return [x, f(x)]
      })
  const deg = (x, lat = false) =>
    x === 0 ? '0°' : (lat ? (x < 0 ? '南纬' : '北纬') : x < 0 ? '西经' : '东经') + abs(x) + '°'
  function draw(g, i, t, s) {
    t = limit(t)
    s = s || 0
    g.lineCap = g.lineJoin = 'round'
    g.textBaseline = 'middle'
    const gradient = (y, b, ...colors) => {
      let q = g.createLinearGradient(0, y, 0, b)
      colors.forEach((c, k) => q.addColorStop(k / (colors.length - 1), c))
      return q
    }
    const sky = gradient(0, 460, '#ffffff', '#eff8ff', '#d0eaff'),
      sea = gradient(210, 485, '#bdecff', '#74c5f8', '#4797db'),
      land = gradient(130, 450, '#ceefd6', '#85d3af', '#64ab92')
    function path(points, color, w = 2, fill, close = false) {
      g.beginPath()
      points.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)))
      if (close) g.closePath()
      if (fill) {
        g.fillStyle = fill
        g.fill()
      }
      if (color) {
        g.lineWidth = w
        g.strokeStyle = color
        g.stroke()
      }
    }
    const line = (x, y, X, Y, c = pale, w = 2) =>
        path(
          [
            [x, y],
            [X, Y],
          ],
          c,
          w,
        ),
      poly = (pts, c, b = null, w = 2) => path(pts, b, w, c, true)
    function box(x, y, w, h, c, r = 0, b = null) {
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      g.fillStyle = c
      g.fill()
      if (b) {
        g.strokeStyle = b
        g.lineWidth = 1.4
        g.stroke()
      }
    }
    function oval(x, y, rx, ry, c, b, w = 2, a = 0) {
      g.beginPath()
      g.ellipse(x, y, rx, ry, a, 0, TAU)
      if (c) {
        g.fillStyle = c
        g.fill()
      }
      if (b) {
        g.strokeStyle = b
        g.lineWidth = w
        g.stroke()
      }
    }
    const dot = (x, y, r, c, b, w = 2) => oval(x, y, r, r, c, b, w)
    function label(txt, x, y, c = snow, size = 22, align = 'center', maxWidth = 800) {
      g.fillStyle = c
      g.textAlign = align
      g.font = `${size >= 25 ? 650 : 530} ${size}px -apple-system,"PingFang SC",sans-serif`
      g.fillText(txt, x, y, maxWidth)
    }
    function tag(txt, x, y, c = snow, size = 22) {
      g.font = `600 ${size}px -apple-system,"PingFang SC",sans-serif`
      let w = g.measureText(txt).width + 31
      x = limit(x, w / 2 + 12, 888 - w / 2)
      box(x - w / 2, y - size / 2 - 9, w, size + 18, '#fffffff2', size / 2 + 9, c + '59')
      label(txt, x, y + 1, c, size)
    }
    const dash = (fn) => {
      g.setLineDash([7, 8])
      fn()
      g.setLineDash([])
    }
    function glow(x, y, r, c) {
      let q = g.createRadialGradient(x, y, 0, x, y, r)
      q.addColorStop(0, c + '9c')
      q.addColorStop(1, c + '00')
      dot(x, y, r, q)
    }
    function mark(x, y, c = gold) {
      glow(x, y, 27, c)
      dot(x, y, 14 + 2 * sin(3 * s), null, c + '79', 1.8)
      dot(x, y, 7, c, '#ffffff', 2)
    }
    function arrow(x, y, X, Y, c = snow, w = 4) {
      let a = Math.atan2(Y - y, X - x),
        p = 11 + w * 1.3
      line(x, y, X - cos(a) * p * 0.6, Y - sin(a) * p * 0.6, c, w)
      poly(
        [
          [X, Y],
          [X - p * cos(a - 0.46), Y - p * sin(a - 0.46)],
          [X - p * cos(a + 0.46), Y - p * sin(a + 0.46)],
        ],
        c,
      )
    }
    function flow(pts, c = mint, speed = 1, w = 4) {
      path(pts, c + '65', w)
      g.setLineDash([12, 18])
      g.lineDashOffset = -s * speed * 30
      path(pts, c, w)
      g.setLineDash([])
      g.lineDashOffset = 0
      arrow(...pts.at(-2), ...pts.at(-1), c, w)
    }
    function sun(x, y, r) {
      glow(x, y, r * 2.4, '#ffbd45')
      dot(x, y, r, gradient(y - r, y + r, '#fff9cf', '#ffca53', '#ff8720'))
      for (let j = 0; j < 12; j++) {
        let a = (TAU * j) / 12 + s * 0.08
        line(x + cos(a) * (r + 6), y + sin(a) * (r + 6), x + cos(a) * (r + 13), y + sin(a) * (r + 13), gold, 3)
      }
    }
    function cloud(x, y, k = 1) {
      g.save()
      g.translate(x + sin(s * 0.58 + x) * 4, y)
      g.scale(k, k)
      let c = gradient(-36, 18, '#f9fdff', '#99c6e4')
      dot(-28, -1, 21, c)
      dot(2, -10, 30, c)
      dot(35, 0, 19, c)
      box(-43, -2, 88, 22, c, 10)
      g.restore()
    }
    function rain(x, y, h, n, w) {
      for (let j = 0; j < n; j++) {
        let Y = y + ((j * 0.618 + s * 0.83) % 1) * h,
          X = x + ((((j * 31) % n) + 0.5) * w) / n
        line(X, Y, X - 4, Y + 11, '#267accac', 3)
      }
    }
    function tree(x, y, k = 1) {
      g.save()
      g.translate(x, y)
      g.scale(k, k)
      line(0, 0, 0, -21, '#c3905e', 6)
      for (let j = 0; j < 3; j++)
        poly(
          [
            [-16 + j * 3, -11 - j * 10],
            [0, -40 - j * 10],
            [16 - j * 3, -11 - j * 10],
          ],
          ['#157d69', '#31a383', '#71dca4'][j],
        )
      g.restore()
    }
    function house(x, y, k = 1) {
      g.save()
      g.translate(x, y)
      g.scale(k, k)
      box(-24, -36, 48, 36, '#d2e3e8')
      poly(
        [
          [-31, -36],
          [0, -60],
          [31, -36],
        ],
        warm,
      )
      box(-14, -18, 12, 18, '#355070')
      box(7, -29, 11, 12, gold)
      g.restore()
    }
    function globe(x, y, r) {
      glow(x, y, r * 1.24, blue)
      let q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r)
      q.addColorStop(0, '#3bb8dd')
      q.addColorStop(1, '#144485')
      dot(x, y, r, q, '#85e4ff', 2)
      g.save()
      g.clip()
      for (let a of [-0.66, 0, 0.66])
        oval(x, y + r * a, r * Math.sqrt(1 - a * a), r * 0.08, null, '#b7ebff79', 1.5)
      for (let d of [0.4, 0.8]) oval(x, y, r * d, r, null, '#b7ebff79', 1.5)
      g.restore()
    }
    function orb(cx, cy, rx, ry, a) {
      return [cx + rx * cos(a), cy + ry * sin(a)]
    }
    const north = (x, y) => {
      arrow(x, y + 28, x, y - 22, snow, 2)
      label('N', x, y - 42)
    }
    if (i === 0 || i === 40) {
      const time = i === 40,
        m = time ? 90 : 60,
        l = round(t * m * 2) - m,
        X = 450 + (330 * l) / m,
        y = time ? 246 : 166
      box(68, 51, 764, 390, gradient(51, 441, '#edf8ff', '#d2eeff', '#c3e7f9'), 18)
      const clip = () => {
        g.save()
        g.clip()
      }
      clip()
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 3; b++)
          oval(
            120 + a * 190 + sin(a * 3 + b) * 42,
            118 + b * 134 + cos(a + b) * 44,
            56 + sin(a) * 17,
            28 + cos(b) * 20,
            '#49b7963d',
            null,
            0,
            sin(a * 2 + b),
          )
      g.restore()
      for (let a = -2; a <= 2; a++) {
        let z = 246 - 80 * a
        line(68, z, 832, z, a === 0 ? blue : grid, 2)
        label(a ? abs(a) * 30 + '°' + (a > 0 ? 'N' : 'S') : '0°', 60, z, pale, 20, 'right')
      }
      for (let a = -3; a <= 3; a++) {
        let z = 450 + 110 * a
        line(z, 51, z, 441, a === 0 ? blue : grid)
        label(a ? (abs(a) * m) / 3 + '°' + (a > 0 ? 'E' : 'W') : '0°', z, 470, pale, 20)
      }
      line(68, y, 832, y, mint, 3)
      line(X, 51, X, 441, gold, 3)
      mark(X, y)
      const out = time
        ? String(12 + Math.floor(l / 15)).padStart(2, '0') + ':' + String((l * 4 + 720) % 60).padStart(2, '0')
        : '北纬 30°'
      tag(deg(l) + '  ·  ' + out, X, y - 48, gold, 24)
      if (time) tag('本初子午线  12:00', 450, 353, blue)
      return time ? '地方时 ' + out : deg(l) + '，' + out
    }
    if (i === 1 || i === 9) {
      let disk = i === 9,
        p = disk ? round(t * 23) : 24 * t,
        a = (p * PI) / 12,
        cx = 450,
        cy = 262,
        rx = disk ? 194 : 280,
        ry = disk ? 194 : 146
      oval(cx, cy, rx, ry, null, '#64c8ff85', 2.4)
      oval(cx, cy, rx - 18, ry - 18, null, grid)
      for (let j = 0; j < 24; j++) {
        let b = (j * PI) / 12,
          [x, y] = orb(cx, cy, rx, ry, b),
          q = j % 6 === 0
        line(x, y, ...orb(cx, cy, rx - (q ? 22 : 10), ry - (q ? 22 : 10), b), q ? gold : pale, q ? 4 : 2)
        if (disk || q) {
          let [u, v] = orb(cx, cy, rx + (disk ? 45 : 83), ry + (disk ? 32 : 73), b)
          label(seasons[j], u, v, q ? gold : pale, q ? 24 : 20)
        }
      }
      if (disk) {
        sun(cx, cy - 52, 32)
        line(cx, cy, ...orb(cx, cy, rx, ry, a), gold, 2)
        mark(...orb(cx, cy, rx, ry, a))
        tag(seasons[p] + '  ' + p * 15 + '°', cx, cy + 37, gold, 26)
        return seasons[p] + ' · 太阳视黄经 ' + p * 15 + '°'
      }
      sun(cx, cy, 50)
      const earth = (a, k, c) => {
        let [x, y] = orb(cx, cy, rx, ry, a)
        g.save()
        g.globalAlpha = k
        globe(x, y, c)
        line(x, y + c + 14, x, y - c - 14, mint, 2)
        dot(x, y - c - 14, 4, gold)
        g.restore()
      }
      for (let j = 0; j < 4; j++) earth((j * PI) / 2, 0.48, 24)
      earth(a, 1, 43)
      let [x, y] = orb(cx, cy, rx, ry, a)
      label('北', x + 23, y - 60, gold, 20)
      tag('北端朝向固定', 149, 443, mint, 20)
      return seasons[round(p) % 24] + '附近 · 公转示意'
    }
    if (i === 2) {
      let n = round(t * 4)
      north(800, 112)
      for (let a = 0; a < 5; a++) {
        let x = 415 + 31 * a,
          r = 314 - a * 48,
          b = 184 - a * 28
        let pts = Array.from({ length: 121 }, (_, j) => {
          let w = (j * TAU) / 120
          return [x + r * cos(w), 255 + b * sin(w) * (1 + 0.09 * cos(4 * w))]
        })
        poly(
          pts,
          ['#d6f2e3', '#a3dfbe', '#7acc9e', '#b7d586', '#ebe6a7'][a],
          a === n ? gold : '#8ee1b9',
          a === n ? 5 : 2,
        )
        label((a + 1) * 100 + ' m', x, 255 - b + 5, a === n ? gold : snow, 20)
      }
      dash(() => line(65, 255, 794, 255))
      mark(101 + 79 * n, 255)
      mark(729 - 17 * n, 255)
      label('山顶', 539, 254, snow, 20)
      tag('西坡', 117, 407, mint)
      tag('东坡', 761, 407, blue)
      return '等高线 ' + (n + 1) * 100 + ' m · 等高距 100 m'
    }
    if (i === 3) {
      for (let j = 0; j < 2; j++) {
        let x = 250 + 400 * j,
          c = j ? gold : blue,
          h = t * (j ? 25 : 5)
        tag(j ? '沙  1 kg' : '水  1 kg', x, 70, c)
        box(x - 126, 194, 252, 222, '#daecff16', 22, pale)
        box(x - 115, 273, 230, 133, gradient(273, 406, c + 'cc', j ? '#b26c38' : '#1975a2'), 14)
        if (j)
          for (let z = 0; z < 100; z++) dot(x - 101 + ((z * 121) % 203), 286 + ((z * 23) % 111), 1.8, '#5c372469')
        else
          path(
            curve(x - 115, x + 115, (X) => 275 + 4 * sin(s * 2 + X * 0.085)),
            blue,
            4,
          )
        box(x + 38, 105, 23, 242, ink, 12, snow)
        dot(x + 49.5, 347, 18, warm, snow)
        box(x + 43, 308 - 7 * h, 13, 40 + 7 * h, warm, 7)
        for (let a = 0; a <= 5; a++) line(x + 63, 308 - 35 * a, x + 75, 308 - 35 * a, snow)
        tag('+' + h.toFixed(1) + ' ℃', x - 45, 231, c, 24)
        for (let a = -2; a <= 2; a++) arrow(x + 37 * a, 478, x + 37 * a, 453 - t * 20, warm, 2 + t * 3)
      }
      return '各吸热 ' + (21 * t).toFixed(1) + ' kJ'
    }
    if (i === 4 || i === 5) {
      let temp = i === 4,
        n = round(11 * t),
        data = temp
          ? [-3, 0, 6, 13, 19, 24, 27, 26, 21, 14, 6, 0]
          : [9, 12, 24, 36, 64, 117, 184, 146, 83, 42, 17, 8],
        Y = (v) => (temp ? 355 - v * 9.5 : 411 - v * 1.65),
        X = (j) => 137 + j * 61
      for (let a of temp ? [-5, 0, 5, 10, 15, 20, 25, 30] : [0, 40, 80, 120, 160, 200]) {
        line(99, Y(a), 850, Y(a), a === 0 ? pale : grid)
        label(a + '', 84, Y(a), pale, 20, 'right')
      }
      label(temp ? '℃' : 'mm', 59, 42, blue)
      for (let j = 0; j < 12; j++) {
        label(j + 1 + '月', X(j), 451, j === n ? gold : pale, 20)
        if (!temp)
          box(
            X(j) - 18,
            Y(data[j]),
            36,
            411 - Y(data[j]),
            gradient(Y(data[j]), 411, j === n ? gold : blue, j === n ? '#c68854' : '#156abb'),
            5,
          )
      }
      if (temp) {
        path(
          data.map((d, k) => [X(k), Y(d)]),
          mint,
          4,
        )
        data.forEach((d, k) => dot(X(k), Y(d), 5, mint))
      }
      dash(() => line(X(n), Y(data[n]), X(n), 420, gold))
      mark(X(n), Y(data[n]))
      tag(data[n] + (temp ? ' ℃' : ' mm'), X(n), Y(data[n]) - 40, gold)
      return (
        n +
        1 +
        ' 月 · ' +
        (temp ? '月均温 ' + data[n] + ' ℃' : '累计 ' + data.slice(0, n + 1).reduce((a, b) => a + b) + ' mm')
      )
    }
    if (i === 6) {
      box(52, 48, 796, 418, '#e3f5eb', 21)
      for (let z = 0; z < 6; z++) oval(316, 133, 217 - z * 35, 105 - z * 16, '#68d59913', '#94d8a88c', 1, -0.22)
      path(
        curve(70, 832, (x) => 245 + 105 * sin(x * 0.009 + 2.8)),
        blue,
        12,
      )
      north(786, 129)
      house(219, 362, 0.8)
      label('营地', 170, 387)
      let X = 219 + 400 * t,
        Y = 362 - 250 * t
      dash(() => line(219, 362, 619, 112, snow))
      line(219, 362, X, Y, gold, 4)
      mark(X, Y)
      tag((5 * t).toFixed(2) + ' km', X + 45, Y - 54, gold)
      for (let j = 0; j < 4; j++) box(534 + j * 47.17, 403, 47.17, 10, j % 2 ? '#eff8ff' : ink)
      label('0', 534, 436)
      label('2 km', 722, 436)
      label('1∶50 000', 628, 376)
      return '图上 ' + (10 * t).toFixed(1) + ' cm · 实地 ' + (5 * t).toFixed(2) + ' km'
    }
    const scene = () => box(30, 34, 840, 443, sky, 20),
      ground = (f, fill = land, c = mint) => poly([[30, 475], ...curve(30, 870, f, 175), [870, 475]], fill, c, 2)
    if (i === 7) {
      scene()
      const h = (x) =>
        x < 300
          ? 129 + 16 * sin(0.035 * x) + 8 * cos(0.11 * x)
          : x < 340
            ? scale(122, 263, (x - 300) / 40)
            : x < 584
              ? 260 + 23 * sin(0.044 * x) + 8 * cos(0.14 * x)
              : x < 630
                ? scale(273, 390, (x - 584) / 46)
                : 392 + 5 * sin(x * 0.042)
      ground(h, gradient(100, 465, '#abc8f6', '#baa974', '#58b88d', '#216b63'))
      let X = 58 + 783 * t
      for (let j = 0; j < 3; j++) {
        let x = [169, 447, 738][j]
        label(['青藏高原', '高原与盆地', '平原与丘陵'][j], x, [223, 321, 428][j], ink, 23)
        tag('第' + '一二三'[j] + '级阶梯', x, [72, 184, 303][j])
      }
      dash(() => line(X, 44, X, h(X)))
      mark(X, h(X))
      label('西', 58, 495)
      label('东', 839, 495)
      return '第' + '一二三'[X < 320 ? 0 : X < 604 ? 1 : 2] + '级阶梯 · 地势示意'
    }
    if (i === 8 || i === 31) {
      let flowRate = i === 8 ? 400 : 160 + 480 * t,
        W = i === 8 ? 100 - 75 * t : 80,
        v = flowRate / (2 * W),
        sed = round(15 + 70 * t),
        w = (x) => 153 - (100 - W) * 1.46 * Math.exp(-(((x - 450) / 173) ** 4))
      box(28, 46, 844, 422, '#e4f3e9', 18)
      poly([...curve(30, 870, (x) => 255 - w(x)), ...curve(870, 30, (x) => 255 + w(x))], sea, mint, 3)
      for (let a = 0; a < 12; a++)
        for (let b = 0; b < 7; b++) {
          let u = ((b + 0.52 * sin(a * 21) + (s * flowRate) / 1500 + 1) % 7) / 7
          const x =
              450 +
              (420 * Math.tanh((2 * u - 1) * (1 + 1.5 * (1 - W / 100)))) / Math.tanh(1 + 1.5 * (1 - W / 100)),
            y = 255 + w(x) * (0.16 * a - 0.875)
          line(x, y, x + (9 * v) / 3, y, a % 2 ? '#e5bc7a' : '#b5e9ff8a', 3)
        }
      if (i === 8) {
        dash(() => line(450, 255 - w(450), 450, 255 + w(450), snow))
        tag(W.toFixed(1) + ' m', 450, 255 - w(450) - 29)
        tag('断面平均流速 ' + v.toFixed(2) + ' m/s', 450, 435, gold)
        return '水宽 ' + W.toFixed(1) + ' m · 流速 ' + v.toFixed(2) + ' m/s'
      }
      tag('进入  50', 165, 251, gold)
      tag('输出  ' + sed, 751, 251, mint)
      for (let k = 0; k < 4; k++)
        flow(
          [
            [308, 164 + 58 * k],
            [574, 164 + 58 * k],
          ],
          blue,
          1 + t * 3,
        )
      tag('河床收支指数  ' + (50 - sed), 451, 76)
      return sed > 50 ? '输出更多 · 河床冲刷' : sed === 50 ? '进出相等' : '输入更多 · 河床淤积'
    }
    if (i === 10) {
      scene()
      const f = (x) => min(382, 111 + 0.43 * (x - 42))
      ground(f, gradient(99, 459, '#c99f66', '#865b3a', '#484137'), gold)
      box(617, 385, 253, 90, sea)
      for (let n = 0; n < 21 * t; n++) {
        let x = 90 + 27 * n
        tree(x, f(x), 0.55 + (n % 3) * 0.13)
      }
      for (let n = 0; n < 4; n++) {
        cloud(192 + 142 * n, 80, 1.1)
        rain(123 + 142 * n, 101, 36 + n * 50, 17, 133)
      }
      for (let j = 0; j < 80 * (1 - t) + 3; j++) {
        let x = 95 + ((j * 125.27 + s * (88 - 43 * t)) % 752)
        dot(x, f(x) + 6 * sin(2 * j) - 5, 2.7, gold)
      }
      tag('坡面', 209, 353, gold)
      tag('汇水区', 724, 431, blue)
      return '植被覆盖示意 · ' + round(100 * t) + '%'
    }
    if (i === 11) {
      const d = 46.88 * t - 23.44,
        h = 50 + d,
        day = ((24 * Math.acos(-Math.tan(40 * R) * Math.tan(d * R))) / TAU) * 2,
        y = 401,
        x = 451,
        rx = day * 22,
        alt = h * 4
      scene()
      line(46, y, 853, y, mint)
      let arc = curve(x - rx, x + rx, (z) => y - alt * (1 - ((z - x) / rx) ** 2))
      poly([...arc, [x - rx, y]], gradient(y - alt, y, '#bd58093c', '#bd580909'))
      path(arc, gold, 3)
      sun(x, y - alt, 18)
      dash(() => line(x, y - alt, x, y))
      tag('正午 ' + h.toFixed(1) + '°', x, y - alt - 46, gold)
      for (let k of [-1, 1]) {
        mark(x + k * rx, y)
        label(k < 0 ? '日出' : '日落', x + k * rx, y + 36)
      }
      tag('白昼约 ' + day.toFixed(1) + ' 小时', x, 352)
      return '直射纬度 ' + deg(+d.toFixed(1), true)
    }
    if (i === 12) {
      const names = ['岩浆岩', '碎屑物', '沉积岩', '变质岩', '岩浆'],
        notes = ['风化与侵蚀', '沉积与成岩', '变质作用', '熔融', '冷却凝固'],
        cs = [warm, gold, '#e89e6e', mint, '#ff795e'],
        at = (a) => orb(450, 263, 307, 183, (a * TAU) / 5 - PI / 2),
        a = t * 5
      for (let j = 0; j < 5; j++) {
        let [x, y] = at(j)
        flow([at(j + 0.18), at(j + 0.5), at(j + 0.81)], cs[j])
        dot(x, y, 43, cs[j] + '44', cs[j], 2)
        for (let k = 0; k < 10; k++)
          line(x - 27, y - 22 + k * 5, x + 27, y - 22 + k * 5 + sin(j * k) * 5, cs[j], 2)
        tag(names[j], x, y + 15)
      }
      mark(...at(a))
      tag(notes[Math.floor(a) % 5], 450, 255, gold, 26)
      return a === 5 ? '回到岩浆岩' : names[Math.floor(a)] + ' → ' + names[(Math.floor(a) + 1) % 5]
    }
    if (i === 13) {
      scene()
      box(31, 187, 398, 105, sea)
      poly(
        [
          [30, 238],
          [270, 238],
          [340, 282],
          [657, 451],
          [619, 475],
          [303, 328],
          [244, 283],
          [30, 283],
        ],
        '#277dad',
        blue,
        2,
      )
      let m = 170 - 77 * t
      poly(
        [
          [340, 282],
          [420, 176],
          [489, 166],
          [551, m],
          [614, 164],
          [712, 177],
          [870, 173],
          [870, 326],
          [535, 361],
        ],
        gradient(93, 365, '#dbc491', '#af7155', '#783840'),
        gold,
        2,
      )
      for (let j = 0; j < 7; j++) {
        let p = (j * 0.14 + s * 0.05 + t * 0.1) % 1
        dot(310 + p * 320, 286 + 173 * p, 4, mint)
      }
      arrow(60, 259, 169 + t * 70, 259, mint, 5)
      arrow(816, 231, 717 - 64 * t, 231, gold, 5)
      tag('大洋板块', 147, 341, blue)
      tag('大陆板块', 711, 285, gold)
      tag('海沟', 304, 140)
      dash(() => line(307, 159, 342, 273))
      label('火山山链', 550, 62)
      return `汇聚进程 ${Math.round(t*100)}% · ${t<.34?'大洋板块靠近大陆边缘':t<.7?'大洋板块向下俯冲':'海沟与山链相邻'}`
    }
    if (i === 14 || i === 15 || i === 39) {
      scene()
      let fault = i === 15,
        erode = i === 39,
        colors = ['#96c795', '#e1b682', '#9c645a', '#a8c8cc', '#475e87', '#b35741']
      const h = (x, j) => (fault ? 112 + j * 47 : 202 + j * 36 - (erode ? 97 : t * 88) * cos((x - 450) * 0.012)),
        cut = (x) => (erode ? 91 + t * 151 * Math.exp(-(((x - 450) / 112) ** 2)) : 0)
      for (let j = 5; j >= 0; j--) {
        if (fault) {
          let l = 302 + j * 26,
            H = h(0, j),
            d = 85 * t,
            b = (d * 26) / 47
          poly(
            [
              [30, H],
              [l, H],
              [l + 26, H + 47],
              [30, H + 47],
            ],
            colors[j],
            ink,
          )
          poly(
            [
              [l + b, H + d],
              [870, H + d],
              [870, H + d + 47],
              [l + b + 26, H + d + 47],
            ],
            colors[j],
            ink,
          )
        } else {
          let top = curve(30, 870, (x) => max(cut(x), h(x, j)), 160)
          poly([...top, ...curve(870, 30, (x) => max(cut(x), h(x, j + 1)), 160)], colors[j], ink)
        }
      }
      if (fault) {
        line(282, 76, 500, 470, ink, 5)
        arrow(524, 104, 524 + t * 46, 104 + t * 85, warm, 4)
        tag('下盘', 164, 181)
        tag('上盘', 718, 181 + t * 85)
        return t === 0 ? '裂隙 · 未错动' : '上盘相对向下滑动'
      }
      if (erode) {
        dash(() =>
          path(
            curve(30, 870, (x) => h(x, 0)),
            snow,
          ),
        )
        tag('原地表', 708, 242)
        tag('背斜核部', 450, 332, gold)
        return t > 0.55 ? '观察拱顶低地与两侧山脊' : '观察拱顶逐渐降低'
      }
      if (t > 0.02) {
        tag('背斜', 450, 70, gold)
        tag('向斜', 187, 180, blue)
        tag('向斜', 713, 180, blue)
      }
      tag('较老', 450, 374 - 88 * t)
      tag('较新', 187, 221 + 88 * t)
      return t < 0.02 ? '原始水平岩层' : '同一条岩层连续弯曲'
    }
    if (i === 16) {
      scene()
      let w = 42 + 225 * t,
        h = (x) => 122 + 271 * (1 - limit((abs(x - 450) - w) / (170 - 90 * t)))
      ground(h, gradient(133, 480, '#a4cb87', '#858456', '#664337'), mint)
      for (let j = 1; j < 4; j++)
        path(
          curve(33, 867, (x) => h(x) + j * 16),
          '#ffd79566',
        )
      box(450 - 42 - 41 * t, 378, 84 + 82 * t, 21, sea, 8, blue)
      for (let k of [-1, 1]) {
        arrow(450 + k * 55, 347, 450 + k * (70 + 158 * t), 347, gold, 3 + 4 * t)
        if (t > 0.5) tree(450 + k * (w - 40), 390, 0.7)
      }
      arrow(450, 261, 450, 351, mint, 8 - 5 * t)
      tag('下蚀', 450, 223, mint)
      tag('侧蚀', 265, 284, gold)
      tag('侧蚀', 635, 284, gold)
      return t < 0.43 ? '谷地窄深' : '谷底展宽，河滩发育'
    }
    if (i === 17) {
      scene()
      let X = 277 + 443 * t
      box(31, 48, 838, 357, '#ca794e3c')
      poly(
        [
          [31, 68],
          [max(35, X - 244), 68],
          [X, 404],
          [31, 404],
        ],
        '#246991',
        blue,
      )
      box(31, 404, 838, 70, land)
      house(481, 404, 0.7)
      tag('观察站', 481, 442)
      tag('冷气团', 135, 288, blue)
      tag('暖气团', 746, 130, warm)
      flow(
        [
          [92, 351],
          [X - 69, 351],
        ],
        blue,
      )
      flow(
        [
          [X + 72, 315],
          [X - 5, 208],
          [X - 75, 121],
        ],
        warm,
      )
      cloud(X - 113, 134, 1.5)
      rain(X - 152, 174, 195, 38, 126)
      return X < 456 ? '冷锋接近' : X < 630 ? '冷锋附近 · 可能降水' : '锋后冷空气控制'
    }
    if (i === 18 || i === 33) {
      const belts = i === 18
      let x = 320,
        y = 257,
        r = 199,
        d = (t - 0.5) * (belts ? 16 : 46.88),
        v = (a) => y - r * sin(a * R)
      globe(x, y, r)
      g.save()
      g.clip()
      const band = (a, b, c) => box(x - r, v(b), r * 2, v(a) - v(b), c)
      if (belts) {
        for (let j = -3; j <= 3; j++) {
          let z = abs(j) === 3 ? j * 30 : j * 30 + d
          band(max(-90, z - 10), min(90, z + 10), abs(j) % 2 ? '#ff965994' : '#56c7f6b3')
        }
      } else {
        for (let [a, b, c] of [
          [-90, -66.56, snow],
          [-66.56, -23.44, mint],
          [-23.44, 23.44, gold],
          [23.44, 66.56, mint],
          [66.56, 90, snow],
        ])
          band(a, b, c + '8a')
      }
      g.restore()
      line(x - r, y, x + r, y, snow)
      const a = belts ? [60, 30, 0, -30, -60] : [73, 42, 0, -42, -73]
      for (let j = 0; j < a.length; j++) {
        let z = a[j] + (belts ? d : 0)
        let X = x + r * cos(z * R)
        line(X - 6, v(z), 563, v(z), pale, 1.5)
        label(
          (belts
            ? ['副极地低压', '副热带高压', '赤道低压', '副热带高压', '副极地低压']
            : ['北寒带', '北温带', '热带', '南温带', '南寒带'])[j],
          585,
          v(z),
          snow,
          22,
          'left',
        )
      }
      if (!belts) {
        let z = v(d)
        sun(62, z, 23)
        arrow(98, z, 283, z, gold)
        mark(x, z)
      } else {
        label('北极高压', 314, 35)
        label('南极高压', 319, 480)
      }
      return belts
        ? '示意偏移 ' + abs(d).toFixed(1) + '°' + (d > 0 ? ' 向北' : d < 0 ? ' 向南' : '')
        : '太阳直射 ' + deg(+d.toFixed(2), true)
    }
    if (i === 19 || i === 28) {
      scene()
      const pair = i === 28,
        v = pair ? t : 2 * t - 1
      box(30, 376, 420, 98, land)
      box(450, 376, 420, 98, pair ? land : sea)
      for (let j = 0; j < 5; j++) tree(74 + 75 * j, 378, 0.55 + 0.29 * (j % 2))
      if (pair) house(648, 375, 0.9)
      label(pair ? '地面甲' : '陆地', 239, 424)
      label(pair ? '地面乙' : '海洋', 658, 424)
      let a = v > 0 ? 238 : 665,
        b = 903 - a
      if (abs(v) > 0.005) {
        glow(a, 328, 181, warm)
        glow(b, 328, 181, blue)
        let k = abs(v) * 2
        flow(
          [
            [a, 300],
            [a, 144],
          ],
          warm,
          k,
          4,
        )
        flow(
          [
            [b, 144],
            [b, 300],
          ],
          blue,
          k,
          4,
        )
        flow(
          [
            [a, 118],
            [b, 118],
          ],
          warm,
          k,
        )
        flow(
          [
            [b, 325],
            [a, 325],
          ],
          blue,
          k,
        )
        tag('近地低压', a, 348, warm)
        tag('近地高压', b, 348, blue)
        tag('上升', a + 90, 231, warm)
        tag('下沉', b - 90, 231, blue)
      } else tag('无温差', 450, 241)
      return v > 0 ? '近地面气流向左' : v < 0 ? '近地面气流向右' : '示意环流停滞'
    }
    if (i === 20) {
      box(45, 48, 810, 410, sea, 100)
      for (let j = 0; j < 2; j++) {
        let side = j ? 1 : -1
        poly(
          Array.from({ length: 40 }, (_, n) => [
            450 + side * (364 + 28 * sin(n * 0.31) + 11 * cos(n)),
            63 + n * 9.76,
          ]).concat([
            [450 + side * 424, 445],
            [450 + side * 424, 63],
          ]),
          land,
          mint,
        )
      }
      let p = (a) => orb(450, 253, 266, 164, a)
      for (let j = 0; j < 4; j++) {
        let a = (j * PI) / 2 - PI / 4
        flow(
          Array.from({ length: 38 }, (_, n) => p(a + (n / 37) * 1.48)),
          j < 2 ? blue : warm,
        )
      }
      north(450, 203)
      tag('大洋西岸', 153, 55)
      tag('大洋东岸', 747, 455)
      tag('暖流', 261, 246, warm)
      tag('寒流', 638, 246, blue)
      label('副热带海域', 450, 292)
      mark(...p(PI + t * TAU))
      return '顺时针 · 已走完 ' + round(100 * t) + '%'
    }
    if (i === 21 || i === 35) {
      scene()
      box(30, 239, 840, 236, sea)
      let f = (x) => scale(424 - 105 * t, 268 + 124 * t, (x - 30) / 840)
      poly([[30, 238], [870, 238], ...curve(870, 30, f)], gradient(236, 424, '#e77552', '#efad65'), gold)
      let X = 164 + t * 437
      glow(X, 242, 135, warm)
      for (let j = -1; j <= 1; j++) cloud(X + 73 * j, 125 - 24 * cos(j * 2), 1.35)
      rain(X - 101, 148, 70, 34, 205)
      flow(
        [
          [808, 74],
          [743 - t * 24, 74],
          [231 + 302 * t, 74],
        ],
        mint,
        2.3 - 1.4 * t,
        7 - 4 * t,
      )
      tag('西太平洋', 164, 442)
      tag('东太平洋', 735, 442)
      tag('温跃层', 417, f(417), snow)
      tag('暖水', 173, 286, gold)
      arrow(772, 421, 772, f(772) + 12, blue, 8 - 5 * t)
      return i === 21
        ? '东部温跃层相对' + (t > 0.5 ? '较深' : t < 0.5 ? '较浅' : '常态')
        : '强对流区偏向' + (t > 0.55 ? '中东部' : '西部')
    }
    if (i === 22) {
      scene()
      let h = 440 - 374 * t
      poly(
        [
          [60, 440],
          [472, 66],
          [805, 440],
        ],
        gradient(66, 440, '#faffff', '#c9deea', '#907f70', '#a19769', '#458469', '#1d6852'),
        mint,
      )
      g.save()
      g.clip()
      for (let j = 0; j < 4; j++) line(50, 143 + 76 * j, 816, 143 + 76 * j, pale)
      g.restore()
      for (let j = 0; j < 5; j++) tag(['冰雪', '裸岩', '高山草甸', '针叶林', '阔叶林'][j], 467, 106 + j * 75)
      line(65, h, 826, h, gold)
      mark(60 + 412 * t, h)
      tag(round(5000 * t) + ' m', 759, h - 27, gold)
      return '气温估值 ' + (24 - t * 30).toFixed(1) + ' ℃'
    }
    if (i === 23) {
      const u = t < 0.5,
        d = abs(1 - 2 * t)
      for (let j = 1; j <= 5; j++) oval(450, 250, 62 * j, 38 * j, null, grid)
      if (d > 0)
        for (let k = 0; k < 5; k++) {
          let a = (k * TAU) / 5
          flow(
            Array.from({ length: 37 }, (_, j) => {
              let p = u ? 1 - j / 36 : j / 36
              return orb(450, 250, 76 + 274 * p, 52 + 151 * p, a + p * 1.9)
            }),
            u ? blue : warm,
            d * 2,
          )
        }
      tag(d ? (u ? '低压' : '高压') : '等压', 450, 250)
      return d ? (u ? '逆时针辐合' : '顺时针辐散') : '无压差'
    }
    if (i === 24 || i === 37) {
      scene()
      const build = i === 37
      box(31, 154, 838, 320, gradient(154, 474, '#bb9062', '#6d5862', '#4c394a'))
      for (let j = 0; j < 6; j++) line(31, 184 + 51 * j, 869, 184 + 51 * j, '#513336')
      tree(151, 154)
      tree(255, 154, 0.83)
      tree(675, 154)
      let u = build ? 1 : t
      path(
        [
          [311, 154],
          [380, 253],
          [450, 340],
        ],
        ink,
        6 + 23 * u,
      )
      oval(452, 325, 23 + 199 * u, 20 + 91 * u, ink)
      if (build) {
        for (let j = -1; j <= 1; j++) {
          let x = 452 + j * 97,
            h = (1 - 0.45 * abs(j)) * 112 * t
          poly(
            [
              [x - 30, 210],
              [x, 211 + h],
              [x + 30, 210],
            ],
            gold,
          )
          poly(
            [
              [x - 30, 440],
              [x, 435 - h],
              [x + 30, 440],
            ],
            gold,
          )
          dot(x, 211 + h + ((s * 0.63 + 0.3 * j + 1) % 1) * (224 - h * 2), 5, blue)
        }
        tag('石钟乳', 703, 253)
        tag('石笋', 694, 395)
      } else {
        cloud(298, 64)
        rain(243, 91, 43, 18, 101)
        flow(
          [
            [306, 153],
            [378, 252],
            [452, 326],
          ],
          blue,
        )
        box(443, 315, 30 + 393 * t, 10, blue)
        tag('石灰岩', 716, 188)
      }
      return build ? `沉积进程 ${Math.round(t*100)}% · ${t>=1?'上下相接成石柱':'石钟乳向下，石笋向上'}` : `溶蚀进程 ${Math.round(t*100)}% · ${t<.26?'水沿裂隙下渗':t<.79?'地下空洞扩大':'地下通道逐渐连通'}`
    }
    if (i === 25) {
      scene()
      box(30, 333, 840, 143, sea)
      ground((x) => min(474, 172 + abs(x - 679) * 0.86))
      cloud(640, 103, 1.2)
      rain(595, 134, 45, 15, 95)
      const a = [
        [155, 346],
        [155, 103],
        [630, 103],
        [630, 234],
        [426, 346],
        [155, 346],
      ]
      for (let j = 0; j < 5; j++) flow([a[j], a[j + 1]], blue)
      let n = min(4, Math.floor(t * 5)),
        k = t * 5 - n
      mark(...a[n].map((v, z) => scale(v, a[n + 1][z], k)))
      tag('蒸发', 143, 213)
      tag('水汽输送', 406, 62)
      tag('降水', 741, 166)
      tag('地表径流', 632, 354)
      return ['蒸发', '水汽输送', '降水', '陆面汇流', '入海'][n]
    }
    if (i === 26) {
      sun(100, 240, 47)
      oval(470, 246, 193, 193, null, grid)
      const p = orb(470, 246, 193, 193, t * TAU + PI)
      dash(() => path([[100, 240], [470, 246], p]))
      oval(470, 246, 81 + abs(35 * cos(TAU * t)), 78, '#389db7', blue, 2, t * TAU)
      globe(470, 246, 71)
      dot(...p, 20, pale, snow)
      tag('月球', p[0], p[1] + 42)
      tag('相对潮差', 774, 127)
      box(747, 171, 54, 223, ink, 16)
      let h = 44 + 175 * cos(TAU * t) ** 2
      box(748, 394 - h, 52, h, blue, 14)
      return '相对潮差' + (h > 134 ? '较大' : '较小')
    }
    if (i === 27 || i === 36) {
      scene()
      const night = i === 27
      ground((x) => 411 + 9 * sin(x / 81))
      for (let j = 0; j < 8 * t; j++) cloud(125 + j * 91, 162 + 15 * sin(j * 5), 1.2)
      if (night) {
        dot(107, 87, 31, snow)
        dot(117, 76, 26, '#152e48')
        arrow(309, 392, 309, 77, warm, 10)
        arrow(597, 197, 597, 388, gold, 4 + 11 * t)
        tag('地面长波', 201, 321, warm)
        tag('大气逆辐射', 710, 321, gold)
        return t > 0.5 ? '地面净散热较弱' : '地面净散热较强'
      }
      let k = round(10 + 50 * t)
      sun(157, 79, 34)
      arrow(204, 86, 398, 176, gold, 10)
      arrow(423, 164, 651, 59, blue, k * 0.24)
      arrow(413, 189, 644, 239, mint, 5)
      arrow(412, 204, 409, 396, gold, (80 - k) * 0.23)
      tag('反射 ' + k, 717, 54, blue)
      tag('大气吸收 20', 731, 259, mint)
      tag('地表吸收 ' + (80 - k), 285, 350, gold)
      return '反射 ' + k + ' 份 · 吸收 ' + (100 - k) + ' 份'
    }
    if (i === 29) {
      let a = [100 - 100 * t, 75 - 45 * t, 53 - 9 * t],
        j = a.indexOf(max(...a))
      for (let k = 0; k <= 5; k++) line(92, 426 - k * 70, 830, 426 - k * 70, grid)
      let colors = [gold, mint, blue],
        names = ['商业', '住宅', '工业']
      for (let k = 0; k < 3; k++) {
        line(92, 426 - [100, 75, 53][k] * 3.5, 830, 426 - [0, 30, 44][k] * 3.5, colors[k], 4)
        label(names[k], 236 + k * 202, 45, colors[k])
      }
      let x = 92 + t * 738
      line(x, 62, x, 426)
      mark(x, 426 - 3.5 * a[j])
      tag(names[j] + '占优', x, 463, colors[j])
      return '最高竞租 · ' + names[j]
    }
    if (i === 30) {
      scene()
      let x = 121 + t * 656
      box(30, 380, 840, 94, land)
      house(780, 380, 1.5)
      poly(
        [
          [39, 378],
          [109, 259],
          [183, 377],
        ],
        '#82746b',
      )
      line(121, 377, 777, 377, snow, 5)
      box(x - 44, 310, 88, 63, '#6599ac')
      box(x - 29, 259, 19, 54, '#98bfc8')
      cloud(x - 12, 236, 0.46)
      tag('矿山', 117, 428)
      tag('市场', 781, 428)
      tag('厂址', x, 183)
      box(121, 88, 656 * t, 26, gold)
      box(x, 88, 656 * (1 - t), 26, blue)
      label('原料 ' + (300 * t).toFixed(1) + ' t·km', 242, 57, gold)
      label('成品 ' + (100 - 100 * t).toFixed(1) + ' t·km', 649, 57, blue)
      return '总周转量 ' + (100 + 200 * t).toFixed(1) + ' t·km'
    }
    if (i === 32) {
      box(34, 45, 832, 430, land, 26)
      let f = (x) => 286 - t * 137 * cos((x - 450) * 0.009)
      path(curve(75, 825, f), gold, 139)
      path(curve(75, 825, f), sea, 116)
      flow(
        curve(73, 827, (x) => f(x) - 38 * t * cos((x - 450) * 0.009)),
        blue,
      )
      if (t > 0.06) {
        tag('凹岸 · 侵蚀', 450, f(450) - 83)
        tag('凸岸 · 堆积', 450, f(450) + 89, gold)
      } else tag('近直河道', 450, 108)
      return t<.06?'河道近直 · 主流由左向右':`弯曲程度 ${Math.round(t*100)}% · 凹岸侵蚀，凸岸堆积`
    }
    if (i === 34) {
      scene()
      box(30, 189, 840, 286, sea)
      ground((x) => min(475, 222 + (x - 164) * 0.73))
      house(140, 206)
      let c = t < 0.5 ? blue : warm
      flow(
        t < 0.5
          ? [
              [455, 106],
              [455, 389],
            ]
          : [
              [455, 389],
              [455, 106],
            ],
        c,
      )
      tag('近岸 ' + (13 + 10 * t).toFixed(1) + ' ℃', 433, 254, c)
      tag('外海 18 ℃', 718, 254)
      return '近岸温差 ' + (10 * t - 5).toFixed(1) + ' ℃'
    }
    if (i === 38) {
      scene()
      ground((x) => min(475, 392 - (x - 290) * 0.48))
      let y = 392 - 125 * t
      line(295, 384, 451, 309, snow, 7)
      house(497, 293)
      house(755, 168)
      poly(
        [
          [30, y],
          [290 + 260 * t, y],
          [117, 475],
          [30, 475],
        ],
        '#389de5d9',
      )
      line(30, y, 290 + 260 * t, y, blue, 4)
      tag('水位', 130, y - 28)
      tag('低地公路', 316, 270)
      tag('观景台', 737, 70)
      return '背景上升 ' + t.toFixed(2) + ' m'
    }
    if (i === 41) {
      let h = [0, 10, 37, 68, 103, 120],
        names = ['枯落物', '腐殖质层', '淀积层', '母质层', '基岩'],
        d = 120 * t
      let k = 0
      for (let j = 0; j < 5; j++) {
        let y = 76 + h[j] * 3
        if (d >= h[j]) k = j
        box(105, y, 477, (h[j + 1] - h[j]) * 3, ['#bd9754', '#644637', '#b5774a', '#a98d77', '#728099'][j])
        label(names[j], 692, y + (h[j + 1] - h[j]) * 1.5)
        for (let a = 0; a < 64; a++)
          oval(
            140 + ((a * 213) % 410),
            y + 6 + ((a * 59) % ((h[j + 1] - h[j]) * 3 - 12)),
            5 + j,
            2 + j,
            '#150f1d52',
            null,
            0,
            a,
          )
      }
      for (let j = 0; j < 7; j++) tree(158 + 61 * j, 76, 0.8)
      line(84, 76 + 3 * d, 582, 76 + 3 * d, gold, 4)
      mark(331, 76 + 3 * d)
      return round(d) + ' cm · ' + names[k]
    }
    if (i === 42) {
      scene()
      let f = (x) => 387 - abs(x - 450) * 0.64
      ground(f)
      if (t < 0.5) sun(440, 92, 34)
      else dot(440, 92, 28, snow)
      if (abs(t - 0.5) < 0.01) {
        tag('坡谷温差接近零', 450, 269)
        return '昼夜交替 · 坡风暂时减弱'
      }
      for (let m of [-1, 1]) {
        let a = [
          [450 + 64 * m, 300],
          [450 + 346 * m, 119],
        ]
        flow(t < 0.5 ? a : a.reverse(), t < 0.5 ? warm : blue, abs(1 - 2 * t) * 2)
      }
      tag(t < 0.5 ? '谷风' : '山风', 454, 438)
      return t < 0.5 ? '白天 · 沿坡上升' : '夜晚 · 沿坡下沉'
    }
    if (i === 43) {
      for (let j = 0; j < 6; j++) {
        let y = 87 + 67 * j
        line(169, y, 823, y, grid)
        label(996 + 4 * j + ' hPa', 103, y, pale, 20)
      }
      let a = t * 0.64
      arrow(310, 306, 310, 102, blue)
      tag('气压梯度力', 305, 66, blue)
      north(802, 108)
      flow(
        [
          [310, 306],
          [310 + (437 - 119 * t) * cos(a), 306 - (437 - 119 * t) * sin(a)],
        ],
        gold,
      )
      tag('风向', 723, 339, gold)
      return '示意夹角 ' + round(a / R) + '° · 上方为低压'
    }
    if (i === 44) {
      scene()
      let h = round(20 + 70 * t)
      ground((x) => 284 + x * 0.1)
      poly(
        [
          [30, 287],
          [30 + 840 * t, 287 + 84 * t],
          [30 + 840 * t, 304 + 84 * t],
          [30, 304],
        ],
        '#848591',
      )
      cloud(431, 109, 2)
      rain(214, 152, 133, 48, 475)
      arrow(433, 309, 433, 433, blue, (100 - h) * 0.21)
      arrow(470, 312, 799, 346, gold, h * 0.21)
      tag('下渗 ' + (100 - h), 328, 409, blue)
      tag('径流 ' + h, 694, 274, gold)
      return '地表径流占 ' + h + '%'
    }
    if (i === 45) {
      let x = 93 + 709 * t
      for (let j = 0; j < 3; j++) {
        let a = 93 + j * 236,
          b = a + 236
        let c = j % 2 ? blue : mint
        for (let p of [
          [
            [a + 17, 112],
            [b - 17, 112],
          ],
          [
            [b - 17, 374],
            [a + 17, 374],
          ],
        ])
          flow(j % 2 ? p.reverse() : p, c)
        tag(['信风带', '西风带', '极地东风带'][j], a + 118, 250, c)
      }
      for (let j = 0; j < 4; j++) {
        let X = 93 + 236 * j
        flow(
          j % 2
            ? [
                [X, 136],
                [X, 351],
              ]
            : [
                [X, 351],
                [X, 136],
              ],
          j % 2 ? blue : warm,
        )
        label(j * 30 + '°', X, 414)
      }
      mark(x, 466)
      dash(() => line(x, 439, x, 61, gold))
      return '北纬 ' + round(t * 90) + '° · 仅示南北分量'
    }
  }
  window.OrbitSubject('geoPlus', rows, (g, i, t, s) => draw(g, i + 31, t, s))
})()

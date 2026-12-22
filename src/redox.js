import { daylight } from './daylab.js'
import { exchange, fmt } from './measure.js'
// A cutaway at the metal surface shows one coupled electron exchange, not a stream of free electrons in water.
export function redox({
  c,
  x,
  t,
  v,
  small,
  thumbnail,
  tagged,
  guide,
  motion,
  box,
  dot,
  text,
  line,
  grad,
  grip,
  xScale,
}) {
  const f = x / 100,
    { copper, ions, electrons } = exchange(v, x)
  const oval = (a, b, w, h, fill, stroke, weight = 1) => {
    c.beginPath()
    c.ellipse(a, b, w, h, 0, 0, 2 * Math.PI)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = weight
      c.stroke()
    }
  }
  const h = (a, b, w, h, fill) => {
    c.fillStyle = fill
    c.fillRect(a, b, w, h)
  }
  const circle = (a, b, r, color, label) => {
    const g = c.createRadialGradient(a - r * 0.38, b - r * 0.55, r * 0.01, a, b, r)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.29, color[0])
    g.addColorStop(0.82, color[1])
    g.addColorStop(1, color[2])
    dot(a, b, r, g, color[0], 0.9)
    if (label) text(label, a, b + 2, 14, 'white', 'center', 700)
  }
  const zn = ['#d0e2f3', '#5b728f', '#354c67'],
    cu = ['#ffbd8c', '#a54722', '#69250d'],
    blue = ['#79e3ff', '#116cc5', '#134584'],
    mint = ['#93f7d7', '#168477', '#165368']
  const label = (a, b, str, w) => {
    box(a - w / 2, b - 14, w, 28, 7, '#ffffffee', '#26497f40', 1)
    text(str, a, b, 15, '#173753')
  }
  const high = '#77f2d8',
    ivory = '#f6fbff',
    dim = '#b6cae7'
  c.save()
  c.beginPath()
  c.roundRect(8, 6, 686, 401, 20)
  c.clip()
  const bg = daylight()
  if (bg.naturalWidth) c.drawImage(bg, 8, 6, 686, 401)
  else h(8, 6, 686, 401, '#cfebed')
  // The zinc strip is partly immersed and the copper layer develops only under the meniscus.
  const mid = 190,
    left = 72,
    right = 308,
    level = 176
  for (let i = 0; i < 20; i++) oval(mid + 17, 338, 150 - 4 * i, 22 - i * 0.9, '#143a5509')
  oval(mid, 331, 117, 16, '#87bedb55', '#334c63', 2)
  oval(mid, 333, 115, 13, null, 'white', 2)
  h(
    left,
    106,
    236,
    224,
    grad(
      left,
      0,
      right,
      0,
      '#6196ab88',
      '#dcebf1aa',
      '#e3f4f529',
      '#8d9ea455',
      '#f4ffff88',
      '#5c7c9899',
    ),
  )
  oval(mid, 105, 121, 14, '#e4f8ff66', '#538097', 3)
  oval(mid, 104, 121, 14, null, 'white', 2)
  const shade = `rgba(2,112,218,${0.84 * (1 - f)})`
  c.save()
  c.beginPath()
  c.moveTo(78, level)
  c.lineTo(78, 325)
  c.bezierCurveTo(88, 344, 292, 344, 302, 325)
  c.lineTo(302, level)
  c.closePath()
  c.clip()
  h(78, level, 224, 170, shade)
  h(78, level, 224, 170, grad(0, level, 0, 341, '#f0ffff45', '#a6c9cb31', '#1c557751'))
  c.restore()
  oval(mid, level, 112, 12, '#dfeded', '#d0ffff', 2)
  oval(mid, level, 111, 11, shade)
  c.save()
  c.translate(187, 171)
  c.rotate(0.11)
  box(
    -27,
    -127,
    54,
    268,
    3,
    grad(-27, 0, 27, 0, '#576472', '#aabfc9', '#c9d4d5', '#8396a4', '#4b5e6a'),
    '#435269',
    1.5,
  )
  for (let i = 0; i < 26; i++) {
    h(-25 + i * 1.9, -125, 1, 260, i % 3 ? '#ffffff30' : '#26365327')
  }
  box(-30, -132, 60, 28, 6, grad(0, -132, 0, -104, '#d5e3e7', '#688799', '#2e4655', '#7894a3'))
  box(-20, -129, 40, 21, 3, '#2d4957')
  text('Zn', 0, -119, 14, 'white')
  if (f > 0) {
    box(-26, 14, 53, 124, 2, `rgba(163,61,19,${f * 0.82})`)
    c.drawImage(copperLayer(Math.round(310 * f)), -30, 8, 60, 134)
  }
  c.restore()
  h(78, level + 2, 224, 145, `rgba(17,145,217,${(1 - f) * 0.23})`)
  h(
    74,
    114,
    231,
    211,
    grad(75, 0, 305, 0, '#2447604f', '#ffffff31', '#ffffff04', '#4a78ab07', '#4fa0c11d', '#24719440'),
  )
  for (const a of [72, 308])
    line(
      [
        [a, 108],
        [a, 330],
      ],
      '#577993',
      2,
    )
  for (const [a, w] of [
    [76, 2],
    [84, 7],
    [98, 2],
    [104, 13],
    [280, 8],
    [293, 2],
    [303, 2],
  ])
    h(a, 114, w, 209, grad(0, 114, 0, 325, '#ffffffbf', '#ffffff20', '#ffffff99'))
  for (let i = 0; i < 16; i++)
    line(
      [
        [251 - (i % 5 === 0 ? 11 : 0), 133 + i * 12],
        [267, 132 + i * 12],
      ],
      '#234a6899',
      1.8,
    )
  if (guide) {
    line(
      [
        [195, 226],
        [308, 208],
        [355, 175],
      ],
      '#134d7777',
      1.9,
      [5, 5],
    )
    dot(195, 226, 5, '#faffff', '#1995ab', 2)
  }
  if (tagged) {
    label(92, 46, '锌片过量', 100)
    label(183, 307, x > 0 ? '红色铜析出' : '锌片浸入溶液', 137)
  }
  // Microscopic view, with a conducting metal surface between the two half-reactions.
  box(
    352,
    21,
    326,
    309,
    17,
    grad(352, 21, 650, 330, '#113962fa', '#0c1f3bf7', '#0a1630fa'),
    '#efffffdd',
    1.6,
  )
  text('金属表面 · 电子转移示意', 373, 46, 17, high, 'left', 600)
  const a = 420,
    b = 610
  if (guide) {
    line(
      [
        [447, 112],
        [584, 112],
      ],
      '#7cdcef',
      2,
      [3, 5],
    )
    line(
      [
        [575, 106],
        [584, 112],
        [575, 118],
      ],
      high,
      2,
    )
  }
  circle(a, 112, 24, zn, 'Zn')
  circle(b, 112, 24, blue, 'Cu²⁺')
  text('失去 2e⁻', a, 75, 15, ivory)
  text('得到 2e⁻', b, 75, 15, ivory)
  for (const px of [a, b]) {
    line(
      [
        [px, 144],
        [px, 169],
      ],
      '#95b3d0',
      1.6,
    )
    line(
      [
        [px - 5, 163],
        [px, 169],
        [px + 5, 163],
      ],
      '#95b3d0',
      1.6,
    )
  }
  circle(a, 201, 23, mint, 'Zn²⁺')
  circle(b, 201, 23, cu, 'Cu')
  text('氧化', 466, 201, 15, high)
  text('还原', 564, 201, 15, '#ffc58c')
  line(
    [
      [369, 239],
      [661, 239],
    ],
    '#b8d1f743',
    1,
  )
  text('Zn → Zn²⁺ + 2e⁻', 515, 265, 20, ivory)
  text('Cu²⁺ + 2e⁻ → Cu', 515, 300, 20, '#ffd1a7')
  box(23, 356, 654, 40, 12, '#ffffffed', '#97bac271', 1)
  text('反应进度', 78, 376, 16, '#184066')
  box(144, 373, 433, 6, 3, '#becfda')
  if (x > 0) box(144, 373, f * 433, 6, 3, '#008480')
  text(x + '%', 628, 376, 18, '#084e65')
  grip(144 + f * 433, 376, xScale(144, 577))
  c.restore()
  if (!thumbnail && tagged && !small) {
    if (!document.body.classList.contains('directing'))
      text(
        x === 0
          ? '反应前　·　锌片浸入蓝色溶液'
          : x === 100
            ? '反应结束　·　铜离子已耗尽'
            : '反应中　·　锌失去电子，铜离子得到电子',
        354,
        434,
        16,
        dim,
      )

    box(706, 6, 247, 401, 21, grad(708, 0, 940, 410, '#173957', '#102440', '#081832'), '#6c9aca66', 1.4)
    text('定量追踪', 725, 37, 18, high, 'left')
    text(`初始 Cu²⁺　${v} mmol`, 725, 70, 16, dim, 'left')
    for (const [j, [label, n, color, max]] of [
      ['剩余 Cu²⁺', ions, '#64caff', v],
      ['析出 Cu', copper, '#ffac7b', v],
      ['转移 e⁻', electrons, '#ffdb84', v * 2],
    ].entries()) {
      const y = 114 + 65 * j
      text(label, 725, y, 17, ivory, 'left')
      text(fmt(n) + ' mmol', 934, y, 16, color, 'right')
      box(725, y + 19, 208, 6, 3, '#98c0fa2f')
      if (n) box(725, y + 19, (208 * n) / max, 6, 3, color)
    }
    line(
      [
        [725, 286],
        [933, 286],
      ],
      '#83abd256',
      1,
    )
    text('总反应 · 离子方程式', 725, 313, 16, high, 'left')
    text('Zn + Cu²⁺ → Zn²⁺ + Cu', 828, 350, 19, ivory, 'center', 650, 212)
    text('硫酸根离子没有发生变化', 828, 382, 15, dim)
  }
}

// Local, deterministic deposition mask. Adding copper only paints the new grains.
let grains, deposited = 0
function copperLayer(count) {
  if (!grains) {
    grains = document.createElement('canvas')
    grains.width = 240
    grains.height = 536
    const pen = grains.getContext('2d')
    pen.scale(4, 4)
    pen.translate(30, -8)
  }
  const pen = grains.getContext('2d')
  if (count < deposited) {
    pen.clearRect(-30, 8, 60, 134)
    deposited = 0
  }
  const noise = (j) => (((Math.sin(j * 127.1 + 17.7) * 43758.5453) % 1) + 1) % 1
  for (let i=deposited; i<count; i++) {
    const x = -24 + 48 * noise(2*i), y = 14 + 121 * noise(2*i+1), r = 1.6 + noise(i+512)*3.1
    const g = pen.createRadialGradient(x-r*.38,y-r*.55,r*.01,x,y,r)
    g.addColorStop(0, '#fff')
    g.addColorStop(.29, '#ffbd8c')
    g.addColorStop(.82, '#a54722')
    g.addColorStop(1, '#69250d')
    pen.beginPath()
    pen.arc(x,y,r,0,Math.PI*2)
    pen.fillStyle=g
    pen.fill()
    pen.strokeStyle='#ffbd8c'
    pen.lineWidth=.9
    pen.stroke()
  }
  deposited=count
  return grains
}
export function transfer({dot, text, t, x, motion}) {
  const time = motion ? t : 0
  for (let i = 0; i < 45; i++)
    dot(
      88 + ((i * 37.37) % 204),
      193 + ((i * 21.67) % 126) + Math.sin(i + time * 6.283) * 2,
      0.6 + (i % 3) * 0.45,
      '#f1fffbb3',
    )
  const cycle = (time * 5) % 1
  for (let j = 0; j < 2; j++) {
    const u = motion && x > 0 && x < 100 ? cycle * 0.85 + j * 0.15 : 0.4 + j * 0.2
    const px = 453 + 123 * u,
      py = 112 - 19 * Math.sin(Math.PI * u)
    dot(px, py, 11, '#faae1580')
    dot(px, py, 7, '#ffe79b', '#ffcc49', 1.6)
    text('−', px, py, 14, '#724009')
  }
}

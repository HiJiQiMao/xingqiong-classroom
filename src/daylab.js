// A daylight bench. Glass, a mass display and a magnified sample all read the same model state.
let photo
export function daylight() {
  if (!photo) {
    photo = new Image()
    photo.src = window.media?.['daylab.webp'] || './covers/daylab.webp'
  }
  return photo
}
const tau = Math.PI * 2
export function chemistry({
  c,
  id,
  v,
  x,
  t,
  pouring,
  guide,
  motion,
  tagged,
  thumbnail,
  small,
  box,
  grad,
  text,
  dot,
  line,
  grip,
  yScale,
  xScale,
  fmt,
}) {
  const water = id === 'dilute',
    gas = id === 'gas',
    phase = motion ? t * tau : 0
  const oval = (a, b, w, h, fill, rim, sw = 1) => {
    c.beginPath()
    c.ellipse(a, b, w, h, 0, 0, tau)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (rim) {
      c.strokeStyle = rim
      c.lineWidth = sw
      c.stroke()
    }
  }
  const shadow = (a, b, w, h, col = '#12394a83') => {
    c.save()
    c.translate(a, b)
    c.scale(w, h)
    const g = c.createRadialGradient(0, 0, 0.02, 0, 0, 1)
    g.addColorStop(0, col)
    g.addColorStop(1, '#212e4000')
    oval(0, 0, 1, 1, g)
    c.restore()
  }
  const steel = (x, y, a, b) =>
    grad(x, y, a, b, '#3a545b', '#fbffff', '#9cb5bf', '#637a84', '#e3f6fb', '#466575')
  const tag = (label, a, b, w, color = '#112f48') => {
    box(a - w / 2, b - 15, w, 30, 8, '#ffffffed', '#5f88914d', 1)
    text(label, a, b, 15, color, 'center', 650, w - 10)
  }
  const bead = (a, b, r, n) => {
    const g = c.createRadialGradient(a - r * 0.32, b - r * 0.46, r * 0.06, a, b, r)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.26, n ? '#ffe799' : '#92fdfc')
    g.addColorStop(0.7, n ? '#ec9129' : '#28bfef')
    g.addColorStop(1, n ? '#b75d0b' : '#1569ba')
    dot(a, b, r, g, '#fff9', 0.7)
  }
  const rect = (a, b, w, h, fill) => {
    c.fillStyle = fill
    c.fillRect(a, b, w, h)
  }
  c.save()
  c.beginPath()
  c.roundRect(9, 6, 680, 402, 22)
  c.clip()
  const bg = daylight()
  if (bg.naturalWidth) c.drawImage(bg, 9, 6, 680, 402)
  else rect(9, 6, 680, 402, '#d4e7ed')
  const title = gas ? '等温气缸' : water ? '溶液稀释' : '溶解平衡'
  box(26, 21, 176, 34, 10, '#faffffff', '#91abb059', 1)
  dot(45, 38, 4.1, '#028a87')
  text('实验台　/　' + title, 58, 38, 15, '#204261', 'left', 650)
  if (gas) {
    const X = 177 + (x - 1) * 76
    shadow(366, 362, 325, 32)
    box(51, 322, 560, 38, 8, grad(50, 323, 50, 360, '#e8f6fc', '#5e7a8c', '#14324b', '#324e68'))
    for (const a of [81, 506]) box(a, 259, 44, 71, 6, steel(a, 260, a + 42, 260))
    box(
      65,
      133,
      531,
      164,
      19,
      grad(0, 133, 0, 297, '#203a557c', '#eff7ff7a', '#d3f4ff5e', '#6ea2b15c', '#10294c91'),
      '#526a72',
      2,
    )
    box(72, 141, X - 72, 148, 10, grad(0, 141, 0, 289, '#124d6d', '#72dadd', '#247caf', '#0b426b'))
    const ric = (z) => 1 - Math.abs((z % 2) - 1)
    for (let i = 0; i < Math.floor(v / 6); i++)
      bead(
        83 + (X - 98) * ric(i * 0.61 + (motion ? t * 4 : 0)),
        151 + 127 * ric(i * 0.28 + (motion ? t * ((i % 3) + 1) * 2 : 0)),
        4.6,
        i % 3 === 0,
      )
    rect(66, 151, 529, 13, '#ffffff70')
    rect(66, 168, 529, 3, '#ffffffa6')
    rect(71, 271, 517, 8, '#ffffff53')
    for (const a of [54, 579]) box(a, 124, 31, 181, 7, steel(0, 123, 0, 305), '#495b6f', 1.5)
    box(X + 13, 199, 645 - X, 32, 3, steel(0, 199, 0, 231))
    box(X, 135, 28, 160, 5, steel(0, 134, 0, 294), '#314153', 2)
    rect(X + 4, 137, 5, 155, '#172d38')
    rect(X + 18, 137, 4, 155, '#253441')
    if (guide)
      for (let i = 0; i < 6; i++) {
        line(
          [
            [177 + 76 * i, 298],
            [177 + 76 * i, 317],
          ],
          '#1a466a',
          2,
        )
        text(i + 1 + ' L', 177 + 76 * i, 341, 15, '#edffff')
      }
    if (tagged) {
      tag('保持温度不变', 213, 96, 147)
      tag(`p × V = ${v} kPa·L`, 463, 96, 196)
    }
    grip(X + 14, 215, xScale(191, 571))
    c.restore()
    return
  }
  const mass = 100 + x,
    level = water ? 323 - (100 + x) * 0.53 : 168 - Math.min(x, v) * 0.42
  const amount = water ? v / (100 + x) : Math.min(x / v, 1),
    strength = water ? Math.min(1, amount * 3.9) : amount
  const fluid = (opacity) => (water ? `rgba(18,100,219,${opacity})` : `rgba(0,147,134,${opacity})`)
  // Frosted reagent jar, ridged cap and the cast shadow of the illuminated face.
  shadow(147, 345, 121, 25)
  shadow(110, 343, 57, 14, '#0e2631b8')
  const glass = water
    ? ['#5489a4', '#e2f5ff', '#f9ffff', '#adc9d5', '#effdff', '#7b9ea9']
    : ['#3d1808', '#ba5c18', '#773413', '#421505', '#833512', '#2b0f00']
  c.beginPath()
  c.moveTo(89, 169)
  c.lineTo(133, 169)
  c.lineTo(133, 194)
  c.bezierCurveTo(133, 209, 158, 206, 158, 235)
  c.lineTo(158, 334)
  c.bezierCurveTo(158, 351, 63, 351, 63, 334)
  c.lineTo(63, 235)
  c.bezierCurveTo(63, 207, 89, 209, 89, 194)
  c.closePath()
  c.fillStyle = grad(63, 0, 158, 0, ...glass)
  c.fill()
  c.strokeStyle = '#25425288'
  c.lineWidth = 1.2
  c.stroke()
  oval(111, 335, 45, 9, '#08192c35', '#f5fdff72')
  box(72, 222, 7, 106, 3, '#ffffff80')
  rect(83, 225, 2, 100, '#ffffff71')
  box(140, 215, 8, 106, 4, '#ffffff48')
  box(82, 150, 58, 36, 6, grad(82, 0, 140, 0, '#182638', '#536785', '#152536', '#223448', '#101e31'))
  for (let j = 85; j < 140; j += 3) rect(j, 155, 1, 23, '#e4f8ff38')
  oval(111, 151, 28, 4, '#576677', '#162f46')
  rect(84, 181, 54, 2, '#88afba99')
  box(68, 245, 86, 65, 4, '#fcfcf6', '#49677c59', 1)
  rect(69, 248, 84, 8, water ? '#387ad4' : '#20867b')
  text(water ? '纯水' : '模拟溶质', 111, 273, 16, '#1a3145')
  text(water ? 'H₂O' : '固体', 111, 294, 14, '#456279')
  // Instrument base and digital balance. Displayed mass excludes the glass tare.
  shadow(336, 375, 190, 28, '#1c374ab8')
  box(
    183,
    337,
    249,
    43,
    11,
    grad(185, 337, 185, 380, '#b5c6cf', '#f2f9fb', '#a6bac5', '#657d8a'),
    '#587180',
    1,
  )
  box(197, 345, 221, 28, 7, grad(0, 345, 0, 373, '#344f62', '#20364b'))
  text('TARE', 228, 359, 11, '#a2c7d2')
  dot(384, 359, 7, '#55cec2', '#abdeda', 1.5)
  text(tagged ? `${mass}.0 g` : '— — —', 307, 359, 18, '#99ffec', 'center', 600)
  oval(307, 333, 125, 15, steel(182, 330, 431, 330), '#34445e', 1.5)
  oval(307, 327, 124, 16, grad(183, 323, 430, 331, '#97aeb6', '#fafcfd', '#8f9ea7', '#d9e6ef'), 'white')
  shadow(314, 327, 110, 18)
  const a = 207,
    b = 407,
    m = 307,
    base = 320,
    rim = 88
  c.beginPath()
  c.moveTo(a, rim)
  c.lineTo(a, base)
  c.bezierCurveTo(a, base + 23, b, base + 23, b, base)
  c.lineTo(b, rim)
  c.closePath()
  const ref = grad(
    a,
    0,
    b,
    0,
    '#29566d77',
    '#f8feff9c',
    '#b6cdd525',
    '#cbe9ef33',
    '#8aa3ae58',
    '#f6ffff82',
    '#45798a6b',
  )
  c.fillStyle = ref
  c.fill()
  c.strokeStyle = '#47778baa'
  c.lineWidth = 2
  c.stroke()
  oval(m, base - 2, 99, 14, '#1c466654', '#1e3e5199', 2)
  oval(m, base + 2, 97, 13, '#e8feff63', '#f7ffffbc', 1.7)
  const l = a + 5,
    r = b - 5
  c.beginPath()
  c.moveTo(l, level)
  c.lineTo(l, base - 7)
  c.bezierCurveTo(l, base + 13, r, base + 13, r, base - 7)
  c.lineTo(r, level)
  c.closePath()
  c.save()
  c.clip()
  rect(
    l,
    level,
    190,
    342 - level,
    grad(l, 0, r, 0, '#27677a88', '#cdf4ffad', '#8bc9dd8e', '#c9f6ff99', '#3d839c81'),
  )
  rect(
    l,
    level,
    190,
    342 - level,
    grad(
      0,
      level,
      0,
      base + 5,
      fluid(0.04 + strength * 0.67),
      fluid(0.07 + strength * 0.84),
      fluid(0.13 + strength * 0.86),
    ),
  )
  rect(
    l,
    level,
    190,
    342 - level,
    grad(
      l,
      0,
      r,
      0,
      '#00427485',
      '#85faff20',
      '#ffffff44',
      '#e8f7ff02',
      '#06356d40',
      '#74ffff4c',
      '#1439768d',
    ),
  )
  for (let i = 0; i < 36; i++) {
    const h = ((i * 37.91) % 184) + 215,
      j = level + 6 + ((i * 17.2) % Math.max(9, base - level - 10))
    dot(h + Math.sin(i + phase) * 1.2, j, 0.65 + (i % 4) * 0.22, '#ffffff91')
  }
  if (!water) {
    for (let i = 0; i < x - v; i++) {
      const pos = 220 + ((i * 53) % 170)
      c.save()
      c.translate(pos, 316 + 6 * Math.sin(((pos - 220) / 170) * Math.PI) - Math.floor(i / 14) * 6)
      c.rotate(i * 1.2)
      box(-5, -4, 10, 9, 1, grad(-4, -4, 4, 5, 'white', '#ffc667', '#df8428'), '#ffeaa3', 1)
      c.restore()
    }
  }
  c.restore()
  oval(
    m,
    level,
    95,
    11,
    grad(l, level, r, level, '#8ed3dd', '#edffff', '#77bfce', '#c7fcff'),
    '#285d7c8c',
    1.3,
  )
  oval(m, level, 94, 10, fluid(0.04 + strength * 0.54), '#dcffffdf', 1.6)
  if (pouring) {
    const a = m - 30
    if (water) {
      rect(
        a - 4,
        34,
        8,
        level - 34,
        grad(a - 4, 0, a + 4, 0, '#4eaad6bd', '#ffffffdd', '#59c6f4aa', '#2d7ab398'),
      )
      line(
        [
          [a + 2, 42],
          [a + 2, level],
        ],
        '#faffffae',
        1.3,
      )
      for (let i = 0; i < 7; i++) {
        const f = (t * 24 + i * 0.161) % 1
        dot(a + Math.sin(f * 9) * 3, 49 + (level - 50) * f, 1.8, '#edffff9e')
      }
      box(a - 9, -6, 18, 49, 4, steel(a - 9, 0, a + 9, 0), '#29536f', 1)
      box(a - 13, 19, 26, 13, 3, steel(a - 13, 0, a + 13, 0))
      oval(a, 43, 7, 2, '#d0f6ff')
    } else {
      line(
        [
          [a - 46, 7],
          [a - 12, 46],
          [a + 8, 46],
          [a + 45, 7],
        ],
        '#607f94',
        2,
        [],
        steel(a - 45, 0, a + 45, 0),
      )
      for (let i = 0; i < 14; i++) {
        const f = (t * 21 + i * 0.0714) % 1
        const y = 45 + (level - 42) * f * f
        const u = a + Math.sin(i * 4) * 8
        box(u, y, 5, 6, 1, '#ffb04f', '#fff3b5', 0.7)
      }
    }
    oval(a, level, 14, 3, '#fff9')
  }
  if (motion && x > 0) {
    const f = (t * 4) % 1
    oval(
      pouring ? m - 30 : m,
      level,
      12 + f * (pouring ? 40 : 58),
      1.6 + f * 7,
      null,
      `rgba(255,255,255,${0.75 * (1 - f)})`,
      1.7,
    )
  }
  for (const [u, w, col] of [
    [209, 3, '#e0fffece'],
    [215, 2, '#3376909e'],
    [224, 6, '#ffffff87'],
    [234, 2, '#e9ffffbe'],
    [242, 12, '#ffffff35'],
    [372, 6, '#ffffff35'],
    [390, 7, '#ffffff77'],
    [402, 2, '#faffffff'],
  ]) {
    box(u, 94, w, 223, 2, grad(0, 92, 0, 321, col, '#ffffff14', col))
  }
  oval(m, rim, 103, 12, '#cfe6ea41', '#315668bc', 3.7)
  oval(m, rim - 1, 103, 12, null, '#fcffff', 2.1)
  oval(m, rim, 99, 9, null, '#74a9b8', 1.2)
  line(
    [
      [222, 82],
      [195, 83],
      [207, 92],
      [222, 95],
    ],
    '#477689',
    1.5,
    [],
    '#d9eeee',
  )
  line(
    [
      [197, 84],
      [209, 90],
      [222, 94],
    ],
    'white',
    2,
  )
  if (guide)
    for (let i = 0; i <= 20; i++) {
      const y = 112 + i * 9.75
      line(
        [
          [344 + (i % 5 ? 12 : 0), y],
          [369, y - 1],
        ],
        '#234761b0',
        1.6,
      )
      line(
        [
          [345 + (i % 5 ? 12 : 0), y + 1],
          [369, y],
        ],
        '#f5ffffc9',
        0.9,
      )
    }
  if (tagged) {
    tag(water ? '原液 100 g' : '水 100 g', pouring ? 394 : 307, 39, 134)
    tag((water ? '加水 ' : '加料 ') + x + ' g', 567, 352, 153)
  }
  // Fixed area sample. Blue particles are qualitative concentration markers, not literal molecules.
  const cx = 570,
    cy = 175,
    R = 84
  if (guide) {
    line(
      [
        [315, level + 16],
        [420, level + 16],
        [490, cy + 12],
      ],
      '#2856748c',
      1.6,
      [5, 4],
    )
    dot(315, level + 16, 4, 'white', '#247590', 2)
  }
  c.save()
  c.shadowBlur = 18
  c.shadowColor = '#224e7177'
  dot(cx, cy, R + 6, '#fcffff')
  c.restore()
  const lens = c.createRadialGradient(cx - 20, cy - 22, 2, cx, cy, R)
  lens.addColorStop(0, water ? '#195b8e' : '#176672')
  lens.addColorStop(1, '#061e3c')
  dot(cx, cy, R, lens, '#9fced5', 2)
  for (let i = 0; i < 65; i++)
    dot(
      ...[cx + Math.cos(2.4 * i) * Math.sqrt(i) * 9.8, cy + Math.sin(2.4 * i) * Math.sqrt(i) * 9.8],
      1.4,
      '#b6eaff66',
    )
  const n = Math.round(water ? amount * 160 : amount * 42)
  for (let j = 0; j < n; j++) {
    const r = 72 * Math.sqrt((j + 0.45) / n)
    bead(
      cx + r * Math.cos(2.4 * j) + Math.sin(phase + j) * 2.5,
      cy + r * Math.sin(2.4 * j) + Math.cos(phase * 2 + j) * 2.5,
      6.2,
      !water,
    )
  }
  tag('局部浓度示意', cx, 48, 135)
  tag(
    water ? '溶质总量不变' : x > v ? '多余固体沉底' : x === 0 ? '尚未加料' : '溶质均匀分散',
    cx,
    295,
    161,
  )
  const by = water ? level : 319 - x * 2.65
  box(443, 95, 14, 232, 7, '#ffffffce', '#55758373', 1)
  box(448, 102, 4, 217, 2, '#889fac')
  if (by < 318) box(448, by, 4, 319 - by, 2, '#e49018')
  line(
    [
      [412, by],
      [439, by],
    ],
    '#8f590e',
    2,
    [3, 3],
  )
  grip(450, by, water ? yScale(270, 111) : yScale(319, 107))
  c.restore()
}

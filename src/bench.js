import { redox, transfer } from './redox.js'
import { chemistry, daylight } from './daylab.js'
import { degree as D, fmt, reading, hits, refract, clamp } from './measure.js'
const aqua = '#53e8d3',
  sky = '#79acff',
  warm = '#ffd172',
  rose = '#ff8397',
  fog = '#9fb6d6',
  ice = '#edf6ff',
  grid = '#83b2ee34',
  navy = '#09152b',
  iris = '#b29aff',
  tau = Math.PI * 2
const { sin, cos, PI } = Math
const polar = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)]
const chain = (n, f) => Array.from({ length: n + 1 }, (_, j) => f(j / n, j))
const lerp = (a, b, k) => a + (b - a) * k
// Keep only the current desktop experiment. Thumbnails never retain a full canvas.
const backgrounds = new WeakMap()
const lastFrames = new WeakMap()
const needsPhoto = new Set(['redox', 'saturate', 'gas', 'dilute'])
export function paint(canvas, state, thumbnail = false) {
  if (thumbnail) {
    lastFrames.delete(canvas)
    backgrounds.delete(canvas)
    return drawBench(canvas, state, thumbnail)
  }
  const id = state.course.id
  const key = [id, canvas.clientWidth, canvas.clientHeight, devicePixelRatio, state.index, state.param,
    state.layers.join(','), state.labels, state.pouring, needsPhoto.has(id) && daylight().naturalWidth,
    document.body.classList.contains('directing')].join('|')
  const phase = state.layers[2] || state.pouring ? state.progress : 0
  const last = lastFrames.get(canvas)
  if (last?.key === key && last.phase === phase && last.w === canvas.width && last.h === canvas.height)
    return last.mapping
  let mapping
  if (id === 'redox') {
    mapping = paintRedox(canvas, state, key)
  } else {
    backgrounds.delete(canvas)
    mapping = drawBench(canvas, state, false)
  }
  lastFrames.set(canvas, {key, phase, mapping, w: canvas.width, h: canvas.height})
  return mapping
}
function paintRedox(canvas, state, key) {
  let cache = backgrounds.get(canvas)
  const ctx = canvas.getContext('2d')
  if (cache?.key !== key) {
    const mapping = drawBench(canvas, state, false)
    const layer = cache?.layer || document.createElement('canvas')
    if (layer.width !== canvas.width) layer.width = canvas.width
    if (layer.height !== canvas.height) layer.height = canvas.height
    const dest = layer.getContext('2d')
    dest.globalCompositeOperation = 'copy'
    dest.drawImage(canvas,0,0)
    cache = {key, layer, mapping, transform:ctx.getTransform()}
    backgrounds.set(canvas, cache)
  } else {
    ctx.save()
    ctx.resetTransform()
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(cache.layer, 0, 0)
    ctx.restore()
  }
  ctx.save()
  ctx.setTransform(cache.transform)
  cache.mapping.animate(state.progress)
  ctx.restore()
  return cache.mapping
}
function drawBench(canvas, state, thumbnail) {
  const { course, index, param: x, progress: t, layers, labels } = state,
    id = course.id,
    scene = course.scenes[index],
    v = scene.setting
  const c = canvas.getContext('2d'),
    [, min, max, , , unit] = course.controls
  const small = !thumbnail && canvas.clientWidth < 575 && canvas.clientHeight > canvas.clientWidth * 0.65
  const W = thumbnail ? 700 : small ? 720 : 960,
    H = thumbnail ? 410 : small ? 640 : 460
  const scale = typeof thumbnail === 'number' ? thumbnail : 1
  const cw = thumbnail ? 480 * scale : Math.max(10, canvas.clientWidth) * Math.min(devicePixelRatio, 2),
    ch = thumbnail ? 280 * scale : Math.max(10, canvas.clientHeight) * Math.min(devicePixelRatio, 2)
  if (canvas.width !== Math.round(cw)) canvas.width = Math.round(cw)
  if (canvas.height !== Math.round(ch)) canvas.height = Math.round(ch)
  const k = Math.min(canvas.width / W, canvas.height / H),
    ox = (canvas.width - W * k) / 2,
    oy = (canvas.height - H * k) / 2
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.setTransform(k, 0, 0, k, ox, oy)
  const guide = layers[1],
    motion = layers[2],
    tagged = layers[0] && labels && !thumbnail
  const glow = (x, y, r, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, a + '45')
    g.addColorStop(1, a + '00')
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const grad = (x, y, X, Y, ...colors) => {
    let g = c.createLinearGradient(x, y, X, Y)
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a))
    return g
  }
  function finish(fill, stroke, w = 2) {
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.lineWidth = w
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  function box(x, y, w, h, r, fill, stroke, width) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    finish(fill, stroke, width)
  }
  function dot(x, y, r, fill, stroke, w = 2) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    finish(fill, stroke, w)
  }
  function line(points, col = ice, w = 2, dash = [], fill = null) {
    c.beginPath()
    c.setLineDash(dash)
    points.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)))
    if (fill) c.closePath()
    finish(fill, col, w)
    c.setLineDash([])
  }
  function text(s, x, y, size = 17, color = ice, align = 'center', weight = 600, limit = 650) {
    c.font = `${weight} ${size}px "Microsoft YaHei",sans-serif`
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(s, x, y, limit)
  }
  function badge(s, a, b, col = ice) {
    if (!tagged) return
    c.font = '600 17px "Microsoft YaHei", sans-serif'
    let w = c.measureText(s).width + 26
    a = clamp(a, 10 + w / 2, 690 - w / 2)
    b = clamp(b, 25, 410)
    box(a - w / 2, b - 16, w, 32, 10, '#08152cec', col + '64', 1)
    text(s, a, b, 17, col)
  }
  const signal = (a, b, col, n = 4, dir = 1) => {
    if (!motion) return
    for (let j = 0; j < n; j++) {
      let p = (((dir * t * 4 + j / n) % 1) + 1) % 1
      dot(lerp(a[0], b[0], p), lerp(a[1], b[1], p), 3.8, col)
    }
  }
  const metal = (a, b, x, y) => grad(a, b, x, y, '#345173', '#d4edff', '#6f91b9', '#243552')
  const vessel = (a, b, w, h) => {
    box(a, b, w, h, 16, '#bee4ff0d', '#b6ddffab', 3)
    box(a + 8, b + 8, 6, h - 16, 3, '#d4f8ff44')
    for (let j = 1; j < 10; j++)
      line(
        [
          [a + w - 6, b + (j * h) / 10],
          [a + w - (j % 5 ? 16 : 30), b + (j * h) / 10],
        ],
        '#d5eeffab',
        1.8,
      )
  }
  const fluid = (a, b, w, h, color) => {
    box(a, b, w, h, 8, grad(a, b, a, b + h, color + '77', color + '18'))
    line(
      [
        [a, b],
        [a + w, b],
      ],
      color,
      3,
    )
    if (motion)
      for (let j = 0; j < 16; j++) {
        const m = (t * 2 + j * 0.213) % 1
        dot(
          a + 13 + ((j * 47) % (w - 26)) + 4 * sin(t * tau + j),
          b + 5 + m * (h - 10),
          1.5 + (j % 3),
          color + 'aa',
        )
      }
  }
  let handle, convert
  function grip(a, b, f) {
    handle = [a, b]
    convert = f
  }
  const xScale = (a, b) => (px) => min + ((max - min) * (px - a)) / (b - a)
  const yScale = (a, b) => (px, py) => min + ((max - min) * (py - a)) / (b - a)
  const frac = (x - min) / (max - min)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (thumbnail) {
    c.fillStyle = '#10213e'
    c.fillRect(-50, -50, 850, 550)
  }
  glow(320, 190, 320, [sky, iris, aqua][index])
  if (guide) {
    for (let a = 30; a < 690; a += 32) for (let b = 25; b < 405; b += 32) dot(a, b, 1.15, '#aacfff44')
  }
  const beamGrad = (a, b, w) => grad(a, b, a + w, b, '#2556a2', '#7ebfff', '#2453ab')
  const point = (a, b, color) => {
    glow(a, b, 23, color)
    dot(a, b, 6, color, ice, 1.4)
  }
  if (id === 'redox') {
    redox({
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
    })
  } else if (id === 'lever') {
    const angle = ((v * x - 12) / Math.max(12, v * x)) * 0.22,
      ay = 181,
      ax = 313
    box(132, 361, 363, 16, 8, metal(0, 361, 0, 377))
    line(
      [
        [ax - 70, 360],
        [ax, ay],
        [ax + 70, 360],
      ],
      '#a3deff',
      2,
      [],
      grad(260, 200, 370, 340, '#60efd4', '#207c95', '#0e354c'),
    )
    for (let j = 0; j < 3; j++) dot(ax, 280 + 28 * j, 7 + j, navy, '#78fcdf99')
    if (guide)
      line(
        [
          [38, ay],
          [679, ay],
        ],
        '#c0efffb0',
        2,
        [6, 6],
      )
    c.save()
    c.translate(ax, ay)
    c.rotate(angle)
    box(-253, -13, 596, 26, 6, metal(0, -14, 0, 14), '#e7f7ff', 1)
    for (let j = -7; j <= 10; j++) {
      line(
        [
          [32 * j, -12],
          [32 * j, j % 2 ? -4 : 3],
        ],
        navy,
        2,
      )
      if (j && guide) text(Math.abs(j), 32 * j, -29, 14, fog)
    }
    c.restore()
    dot(ax, ay, 17, '#14325d', '#e1f5ff', 4)
    dot(ax, ay, 6, sky)
    for (const [d, m, col] of [
      [-4, 3, sky],
      [x, v, warm],
    ]) {
      const px = ax + 32 * d * cos(angle),
        py = ay + 32 * d * sin(angle)
      line(
        [
          [px, py],
          [px, py + 53],
        ],
        ice,
        3,
      )
      dot(px, py, 7, col)
      const w = 41 + 6 * m
      box(
        px - w / 2,
        py + 50,
        w,
        49,
        9,
        grad(px - w / 2, 0, px + w / 2, 0, col + '99', col, col + '99'),
        col,
      )
      text(m + ' N', px, py + 75, 17, navy)
      if (d > 0) grip(px, py + 24, (a) => (a - ax) / 32)
      if (tagged) badge(Math.abs(d) + ' cm', px, py - 62, col)
    }
    if (motion) {
      const a = ax + Math.sign(angle) * 56
      const pulse = angle ? sin(t * tau * 3) * 3 : 0
      line(
        [
          [a - 6, 330 + pulse],
          [a, 336 + pulse],
          [a + 6, 330 + pulse],
        ],
        angle ? warm : aqua,
        3,
      )
    }
  } else if (id === 'spring') {
    const y = 132 + (935 * x) / v
    box(205, 28, 278, 15, 5, metal(0, 28, 0, 43))
    line(
      [
        [345, 42],
        [345, 62],
      ],
      ice,
      5,
    )
    const coils = chain(340, (q) => [
      345 + 51 * Math.sin(q * tau * 11),
      62 + (y - 62) * q + 6 * cos(q * tau * 11),
    ])
    line(coils, '#235391', 10)
    line(coils, aqua, 5)
    line(
      coils.map(([px, py]) => [px - 1, py - 1]),
      ice,
      1.2,
    )
    box(302, y + 3, 86, 38, 10, beamGrad(302, 0, 86), sky)
    text(x + ' N', 345, y + 22, 17)
    grip(345, y + 44, (a, b) => ((b - 176) * v) / 935)
    if (guide) {
      line(
        [
          [215, 132],
          [524, 132],
        ],
        fog,
        1.6,
        [5, 7],
      )
      for (let i = 0; i <= 24; i++) {
        line(
          [
            [471, 132 + 9.35 * i],
            [i % 5 ? 486 : 500, 132 + 9.35 * i],
          ],
          fog,
        )
        if (i % 5 === 0) text(i, 512, 132 + 9.35 * i, 15)
      }
    }
    if (motion) signal([238, 132], [238, y], aqua)
    badge('伸长 ' + fmt((100 * x) / v) + ' cm', 190, 200, aqua)
  } else if (id === 'ohm') {
    const loop = [
      [146, 313],
      [146, 95],
      [547, 95],
      [547, 313],
      [146, 313],
    ]
    line(loop, '#253f64', 11)
    line(loop, '#80dfed', 4)
    if (x && motion)
      for (let j = 0; j < 14; j++) {
        const q = (t * 4 * Math.max(0.5, Math.round((4 * x) / v) / 2) + (j / 14) * 4) % 4,
          a = loop[Math.floor(q)],
          b = loop[Math.floor(q) + 1]
        dot(lerp(a[0], b[0], q % 1), lerp(a[1], b[1], q % 1), 4, warm)
      }
    glow(347, 95, 50 + Math.sqrt((x * x) / v) * 24, warm)
    box(260, 72, 175, 46, 18, grad(0, 72, 0, 118, '#bf8668', '#ffe8b3', '#be814e'), warm)
    for (let j = 0; j < 5; j++)
      box(280 + j * 30, 72, 9, 46, 2, [navy, rose, '#944b22', navy, '#4a85a0'][j])
    badge(v + ' Ω', 345, 42, warm)
    dot(547, 207, 49, navy, aqua, 4)
    text('A', 547, 195, 16, fog)
    text(fmt(x / v, 3), 547, 219, 22, aqua)
    dot(145, 205, 9, sky, ice)
    badge('理想电路', 345, 178)
    box(193, 265, 305, 102, 18, '#101e37', fog)
    line(
      [
        [225, 320],
        [465, 320],
      ],
      '#374967',
      8,
    )
    line(
      [
        [225, 320],
        [225 + 240 * frac, 320],
      ],
      aqua,
      8,
    )
    text('−     可调电源    +', 345, 288, 16)
    grip(225 + 240 * frac, 320, xScale(225, 465))
  } else if (id === 'float' || id === 'pressure') {
    const level = 116,
      a = 182,
      w = 319,
      y = level + 23 * x,
      col = [sky, warm, aqua][index]
    fluid(a, level, w, 262, col)
    vessel(a - 4, 59, w + 8, 324)
    if (guide)
      for (let j = 0; j <= 10; j++) {
        line(
          [
            [507, level + 23 * j],
            [524, level + 23 * j],
          ],
          fog,
        )
        text(j + (id === 'pressure' ? ' m' : ' cm'), 534, level + 23 * j, 15, fog, 'left')
      }
    if (id === 'float') {
      const top = Math.max(42, y - 230)
      box(276, top, 128, y - top, 7, grad(276, 0, 407, 0, '#a06636', '#ffe4a4', '#c0794b'), warm)
      for (let i = 1; i < 10; i++)
        if (y - i * 23 > top)
          line(
            [
              [280, y - 23 * i],
              [400, y - 23 * i],
            ],
            '#60351f73',
          )
      line(
        [
          [278, y],
          [406, y],
        ],
        ice,
        3,
      )
      if (y > level) box(276, level, 128, y - level, 5, col + '5c')
      if (y - 230 < 42)
        line(
          [
            [276, 43],
            [307, 36],
            [333, 50],
            [364, 36],
            [404, 43],
          ],
          navy,
          7,
        )
      badge('底面 100 cm²', 341, 23)
      grip(340, y, yScale(level, level + 230))
    } else {
      line(
        [
          [340, 30],
          [340, y],
        ],
        ice,
        4,
      )
      dot(340, y, 30, '#1c334e', sky, 4)
      for (let i = 0; i < 8; i++) {
        let a = (i * PI) / 4
        line([polar(340, y, 35, a), polar(340, y, 38 + 2 * x, a)], aqua, 4)
      }
      grip(340, y, yScale(level, level + 230))
    }
    badge('g ≈ 10 m/s²', 100, 387)
  } else if (id === 'mirror' || id === 'bend') {
    const bend = id === 'bend',
      rot = bend ? 0 : v * D,
      angle = x * D,
      ref = bend ? refract(x, ...v) : null
    c.save()
    c.translate(345, 226)
    c.rotate(rot)
    if (bend) {
      box(-305, 0, 610, 176, 10, grad(0, 0, 0, 165, sky + '50', sky + '07'))
      if (tagged) {
        text('n = ' + v[0], -218, -70, 17, fog)
        text('n = ' + v[1], -218, 70, 17, sky)
      }
    } else {
      box(-282, 0, 564, 14, 3, metal(0, 0, 0, 16))
      for (let i = -260; i < 270; i += 20)
        line(
          [
            [i, 15],
            [i - 8, 24],
          ],
          fog,
          1,
        )
    }
    line(
      [
        [-302, 0],
        [302, 0],
      ],
      sky,
      3,
    )
    if (guide)
      line(
        [
          [0, -205],
          [0, 175],
        ],
        fog,
        2,
        [7, 6],
      )
    const a = [-187 * sin(angle), -187 * cos(angle)],
      b = [187 * sin(angle), -187 * cos(angle)]
    line([a, [0, 0]], warm, 4)
    signal(a, [0, 0], ice)
    line([[0, 0], b], ref == null ? aqua : '#60e6d567', ref == null ? 4 : 2)
    signal([0, 0], b, aqua)
    if (ref != null) {
      const out = [170 * sin(ref * D), 170 * cos(ref * D)]
      line([[0, 0], out], aqua, 4)
      signal([0, 0], out, ice)
    }
    if (guide)
      line(
        chain(50, (q) => [-49 * sin(angle * q), -49 * cos(angle * q)]),
        warm,
        2,
      )
    point(0, 0, warm)
    c.restore()
    grip(
      345 - 187 * sin(angle - rot),
      226 - 187 * cos(angle - rot),
      (a, b) => Math.atan2(345 - a, 226 - b) / D + rot / D,
    )
    badge(x + '°', 325 - 87 * sin(angle - rot), 210 - 87 * cos(angle - rot), warm)
  } else if (id === 'heat') {
    const top = 336 - (x / v) * 6
    box(284, 32, 111, 332, 55, '#b1dbff1f', '#b5dfff', 3)
    box(319, 54, 40, 303, 20, navy)
    box(324, top, 30, 362 - top, 14, grad(0, top, 0, 366, warm, rose))
    dot(339, 355, 42, rose, '#ffddcd', 4)
    glow(339, 355, 76 + frac * 28, warm)
    if (guide)
      for (let j = 0; j <= 45; j++) {
        line(
          [
            [361, 336 - j * 6],
            [j % 5 ? 370 : 389, 336 - j * 6],
          ],
          fog,
        )
        if (j % 5 === 0) text(j + 20 + '°', 423, 336 - j * 6, 16)
      }
    const y = 350 - frac * 270
    line(
      [
        [190, 80],
        [190, 350],
      ],
      fog,
      6,
    )
    if (motion) signal([190, y], [319, top], warm, 5)
    grip(190, y, yScale(350, 80))
    badge(['水', '油', '金属'][index] + ' · 1 kg', 540, 210)
  } else if (id === 'parabola' || id === 'slope') {
    const yUnit = id === 'slope' ? 22 : 29
    const xy = (a, b) => [348 + 45 * a, 220 - yUnit * b],
      y = (a) => (id === 'parabola' ? v[0] * (a - x) ** 2 + v[1] : x * a + v)
    c.save()
    c.beginPath()
    c.rect(38, 20, 620, 380)
    c.clip()
    for (let i = -8; i <= 8; i++) {
      if (guide || !i) {
        line([xy(i, -10), xy(i, 10)], i ? grid : fog, i ? 1 : 2)
        line([xy(-7, i), xy(7, i)], i ? grid : fog, i ? 1 : 2)
      }
      if (i && tagged) {
        text(i, xy(i, 0)[0], 239, 14, fog)
        text(i, 333, xy(0, i)[1], 14, fog)
      }
    }
    line(
      chain(200, (q) => xy(q * 14 - 7, y(q * 14 - 7))),
      aqua,
      4,
    )
    if (motion) {
      const z = ((t * 2) % 1) * 12 - 6
      point(...xy(z, y(z)), ice)
    }
    if (id === 'parabola') {
      if (guide) line([xy(x, -7), xy(x, 7)], warm, 1.7, [5, 6])
      grip(...xy(x, v[1]), (px) => (px - 348) / 45)
    } else {
      if (guide) {
        line([xy(0, v), xy(2, v), xy(2, y(2))], sky, 2, [6, 4])
        dot(...xy(2, scene.target * 2 + v), 19, null, rose, 3)
      }
      grip(...xy(2, y(2)), (a, b) => ((220 - b) / yUnit - v) / 2)
    }
    c.restore()
    text('x', 664, 220)
    text('y', 348, 17)
  } else if (id === 'trig' || id === 'clock') {
    const clock = id === 'clock',
      cx = 337,
      cy = 216,
      r = 165,
      ang = clock ? (x * PI) / 30 - PI / 2 : x * D * -1
    dot(cx, cy, r + 17, navy, sky + '63', 3)
    dot(cx, cy, r, grad(cx, 48, cx, 388, '#19375c', '#0b1b3a'), sky, 2)
    for (let i = 0; i < 60; i++) {
      const a = (i * PI) / 30 - PI / 2
      line([polar(cx, cy, r - 2, a), polar(cx, cy, r - (i % 5 ? 6 : 13), a)], i % 5 ? fog : ice, 2)
      if (i % 5 === 0 && (clock || guide))
        text(
          clock ? i / 5 || 12 : ((90 - i * 6 + 360) % 360) + '°',
          ...polar(cx, cy, r - 32, a),
          clock ? 19 : 13,
          ice,
        )
    }
    if (clock) {
      line([[cx, cy], polar(cx, cy, 81, ((v + x / 60) * PI) / 6 - PI / 2)], aqua, 11)
      if (motion) line([[cx, cy], polar(cx, cy, 125, t * tau - PI / 2)], rose, 1.8)
    } else {
      const a = cx + r * cos(ang),
        b = cy + r * sin(ang)
      if (guide) {
        line(
          [
            [cx - r, cy],
            [cx + r, cy],
          ],
          fog,
          1,
        )
        line(
          [
            [cx, cy - r],
            [cx, cy + r],
          ],
          fog,
          1,
        )
        line(
          [
            [cx, b],
            [a, b],
            [a, cy],
          ],
          fog,
          1.5,
          [5, 5],
        )
      }
      if (index !== 0)
        line(
          [
            [cx, cy],
            [a, cy],
          ],
          aqua,
          6,
        )
      if (index !== 1)
        line(
          [
            [cx, cy],
            [cx, b],
          ],
          rose,
          6,
        )
      // Animate the measured projection without introducing a second angular coordinate.
      if (motion && !thumbnail) {
        const pulse = 0.5 - 0.5 * cos(tau * t * 3)
        if (index !== 1) dot(cx, b, 4 + 2 * pulse, rose, ice, 1)
        if (index !== 0) dot(a, cy, 4 + 2 * pulse, aqua, ice, 1)
      }
      badge('sin ' + fmt(-sin(ang)), 85, 196, rose)
      badge('cos ' + fmt(cos(ang)), 584, 234, aqua)
    }
    const pt = polar(cx, cy, clock ? 116 : r, ang)
    line([[cx, cy], pt], warm, clock ? 6 : 3)
    dot(cx, cy, 8, ice)
    grip(...pt, (a, b) => {
      let d = ((Math.atan2(b - cy, a - cx) / D) * (clock ? 1 : -1) + (clock ? 90 : 0) + 360) % 360
      return clock ? (d >= 345 ? 0 : d / 6) : d < 2 && x > 270 ? 360 : d
    })
  } else if (id === 'pyth') {
    const s = 344 / (v + x + Math.max(x, v)),
      a = 350 + (v - x) * s * 0.5,
      b = 214 + (v - x) * s * 0.5,
      X = x * s,
      Y = v * s
    const polys = [
      [
        [a, b],
        [a + X, b],
        [a + X, b + X],
        [a, b + X],
      ],
      [
        [a, b],
        [a - Y, b],
        [a - Y, b - Y],
        [a, b - Y],
      ],
      [
        [a, b - Y],
        [a + X, b],
        [a + X + Y, b - X],
        [a + Y, b - Y - X],
      ],
    ]
    const points = polys.flat(),
      ys = points.map((p) => p[1]),
      xs = points.map((p) => p[0]),
      dx = 350 - (Math.min(...xs) + Math.max(...xs)) / 2,
      dy = 214 - (Math.min(...ys) + Math.max(...ys)) / 2
    c.save()
    c.translate(dx, dy)
    polys.forEach((p, j) => {
      const col = [warm, sky, aqua][j]
      line(p, col, 2, [], col + '44')
      const mid = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2]
      if (tagged) text([x * x, v * v, x * x + v * v][j], ...mid, 17, ice)
      if (motion) signal(p[0], p[1], col, 3)
    })
    line(
      [
        [a, b],
        [a + X, b],
        [a, b - Y],
      ],
      ice,
      2,
      [],
      navy,
    )
    if (guide)
      line(
        [
          [a + 8, b],
          [a + 8, b - 8],
          [a, b - 8],
        ],
        ice,
        1.5,
      )
    c.restore()
    grip(a + X + dx, b + dy, null)
  } else if (id === 'chance') {
    for (let j = 0; j < 12; j++) {
      c.beginPath()
      c.moveTo(211, 215)
      c.arc(211, 215, 146, ((j - 3) * PI) / 6, ((j - 2) * PI) / 6)
      c.closePath()
      finish(j < x ? sky : warm, navy, 3)
    }
    const pt = polar(211, 215, 146, (x * PI) / 6 - PI / 2)
    line([[211, 215], polar(211, 215, 113, motion ? t * tau * 3 : 0)], navy, 8)
    dot(211, 215, 15, ice, navy, 4)
    grip(...pt, (a, b) => ((Math.atan2(b - 215, a - 211) / D + 450) % 360) / 30)
    const n = motion ? Math.max(1, Math.ceil(t * v)) : v
    const g = hits(n, x)
    if (guide)
      line(
        [
          [392, 330 - (206 * x) / 12],
          [649, 330 - (206 * x) / 12],
        ],
        aqua,
        2,
        [6, 5],
      )
    for (const [j, val, col] of [
      [0, g, sky],
      [1, n - g, warm],
    ]) {
      const h = (206 * val) / n
      box(430 + j * 105, 330 - h, 64, h, 5, col)
      text(val, 462 + j * 105, 307 - h, 18, col)
      text(j ? '金色' : '蓝色', 462 + j * 105, 354, 16, col)
    }
    badge('回放 ' + n + ' / ' + v + ' 次', 510, 55)
  } else if (['dilute', 'saturate', 'gas'].includes(id)) {
    chemistry({
      c,
      id,
      v,
      x,
      t,
      pouring: state.pouring,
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
    })
  } else if (id === 'pulse') {
    const phase = motion ? ((t * 8 * x) / 60) % 1 : 0,
      scale = 1 + 0.09 * Math.max(0, sin(phase * tau)) ** 4
    glow(202, 197, 175, rose)
    c.save()
    c.translate(202, 204)
    c.scale(scale, scale)
    c.beginPath()
    c.moveTo(0, 117)
    c.bezierCurveTo(-214, -32, -86, -168, 0, -69)
    c.bezierCurveTo(86, -168, 214, -32, 0, 117)
    finish(grad(-80, -85, 55, 75, '#ffb0ad', '#ef4e79', '#8d2556'), rose, 4)
    c.restore()
    text(x, 202, 196, 42)
    text('次 / 分', 202, 232, 16)
    if (guide)
      for (let j = 0; j < 6; j++)
        line(
          [
            [358, 111 + j * 37],
            [660, 111 + j * 37],
          ],
          grid,
        )
    line(
      chain(280, (q) => {
        const a = ((q * 2 * x) / 60 - phase + 12) % 1
        return [
          358 + q * 300,
          237 - 109 * (Math.exp(-80 * (a - 0.25) ** 2) + 0.18 * Math.exp(-75 * (a - 0.56) ** 2)),
        ]
      }),
      aqua,
      3,
    )
    line(
      [
        [349, 341],
        [645, 341],
      ],
      fog,
      5,
    )
    grip(349 + frac * 296, 341, xScale(349, 645))
    badge('泵血节律示意', 510, 70)
  } else if (id === 'energy') {
    for (let i = 0; i < 3; i++) {
      let w = 478 * (x / 100) ** (i / 3),
        y = 316 - 119 * i,
        col = [aqua, sky, iris][i]
      box(
        340 - w / 2,
        y - 32,
        w,
        66,
        12,
        grad(340 - w / 2, 0, 340 + w / 2, 0, col + '55', col + 'bc', col + '44'),
        col,
      )
      text(fmt(v * (x / 100) ** i) + ' kJ', 340, y, 20, ice, 'center', 700, Math.max(53, w - 8))
      if (tagged) text(['生产者', '初级消费者', '次级消费者'][i], 340 + w / 2 + 13, y, 15, col, 'left')
      if (i < 2 && motion) signal([340, y - 34], [340, y - 84], warm, 3)
    }
    line(
      [
        [123, 392],
        [557, 392],
      ],
      fog,
      5,
    )
    grip(123 + frac * 434, 392, xScale(123, 557))
    if (guide) text('宽度仅示意能量层级', 340, 18, 14, fog)
  } else if (id === 'shadow') {
    const a = D * x,
      base = 289,
      l = 75 + v * 24,
      far = base + l / Math.tan(a)
    const scale = Math.min(1, 365 / (far - base))
    const h = l * scale
    const src = polar(base, 332 - h, 133, -PI + a)
    const end = [base + h / Math.tan(a), 332]
    glow(...src, 90, warm)
    dot(...src, 25, warm)
    line(
      [
        [37, 332],
        [674, 332],
      ],
      fog,
      3,
    )
    line([[base, 333], end], '#050c1c', 13)
    line(
      [
        [base, 332],
        [base, 332 - h],
      ],
      aqua,
      8,
    )
    line([src, end], warm, 2, [6, 5])
    if (motion) signal(src, end, warm)
    badge(v + ' m', base - 53, 332 - h * 0.5)
    badge('影长 ' + fmt(v / Math.tan(a)) + ' m', lerp(base, end[0], 0.5), 372, aqua)
    grip(...src, (px, py) => Math.acos(clamp((base - px) / 133, 0, 1)) / D)
  } else if (id === 'contour') {
    const R = v / 8.7,
      r = R * (1 - x / 600),
      y = 342 - (258 * x) / 600
    line(
      [
        [199 - R, 342],
        [199, 84],
        [199 + R, 342],
      ],
      aqua,
      2,
      [],
      grad(199, 84, 199, 342, '#cee8fa', '#3b8f87', '#1a525f'),
    )
    dot(527, 221, R * 0.85, '#143e4c', aqua)
    if (guide)
      for (let j = 1; j < 6; j++) {
        dot(527, 221, (R * 0.85 * j) / 6, null, '#86eee9aa', 1.5)
        line(
          [
            [199 - (R * j) / 6, 84 + j * 43],
            [199 + (R * j) / 6, 84 + j * 43],
          ],
          '#14374cbb',
          1.5,
        )
      }
    line(
      [
        [199 - r, y],
        [199 + r, y],
      ],
      warm,
      4,
    )
    if (guide)
      line(
        [
          [199 + r, y],
          [527, 221 - r * 0.85],
        ],
        fog,
        1,
        [4, 5],
      )
    dot(527, 221, r * 0.85, warm + '29', warm, 3)
    if (motion) point(...polar(527, 221, r * 0.85, t * tau), warm)
    grip(199, y, yScale(342, 84))
    badge('剖面', 199, 382)
    badge('俯视', 527, 411)
  }
  if (!handle) throw Error('未配置仪器 ' + id)
  const [hx, hy] = handle
  glow(hx, hy, 27, warm)
  dot(hx, hy, 15, navy, warm, 2.5)
  dot(hx, hy, 7, warm)
  if (!thumbnail && !small && tagged && ['dilute', 'gas', 'saturate'].includes(id)) {
    const [title, main, sub, tip] = reading(id, v, x)
    box(705, 6, 250, 402, 22, grad(705, 6, 955, 408, '#203f61', '#0a182f'), '#92b7dc6b', 1)
    text('01　观察读数', 725, 39, 17, aqua, 'left')
    text(title, 725, 80, 19, ice, 'left')
    text(main, 725, 119, 31, ice, 'left', 700, 210)
    line(
      [
        [726, 155],
        [934, 155],
      ],
      grid,
    )
    text('02　代入关系', 725, 185, 17, aqua, 'left')
    text(
      id === 'gas' ? 'p = 常量 ÷ V' : id === 'dilute' ? '溶质质量 ÷ 总质量' : '加入量 − 已溶量',
      725,
      222,
      19,
      ice,
      'left',
    )
    text(
      id === 'gas'
        ? `${v} ÷ ${x} ${+fmt(v / x) === v / x ? '=' : '≈'} ${fmt(v / x)}`
        : id === 'dilute'
          ? `${v} ÷ ${100 + x} ${Math.abs(Number.parseFloat(main) - (100 * v) / (100 + x)) < 1e-8 ? '=' : '≈'} ${main}`
          : `${x} − ${Math.min(x, v)} = ${Math.max(0, x - v)} g`,
      725,
      258,
      21,
      warm,
      'left',
      650,
      208,
    )
    line(
      [
        [726, 291],
        [934, 291],
      ],
      grid,
    )
    text(sub, 725, 326, 18, ice, 'left', 600, 209)
    text(tip, 725, 367, 17, fog, 'left', 500, 209)
    if (!document.body.classList.contains('directing'))
      text('拖动金色圆点调节 · 上下键微调', 350, 435, 16, fog)
  } else if (!thumbnail && (id !== 'redox' || small || !tagged)) {
    const [title, main, sub, tip] = reading(id, v, x)
    c.save()
    if (small) c.translate(15, 452)
    else c.translate(707, 60)
    const w = small ? 690 : 242,
      h = small ? 169 : 322
    box(0, 0, w, h, 23, '#081732e8', '#619be25e', 1.6)
    box(1, 1, w - 2, h - 2, 22, grad(0, 0, w, h, '#4f98ff17', '#1dc5ba07'))
    dot(24, 29, 4.5, aqua)
    text(tagged ? '实时测量' : '先预测，再看读数', 38, 29, small ? 21 : 16, aqua, 'left')
    if (!tagged) {
      text(title, 22, small ? 80 : 90, small ? 24 : 19, fog, 'left')
      text('？', 22, small ? 132 : 155, 42, ice, 'left')
      text('开启标注查看结果', small ? 344 : 22, small ? 90 : 245, small ? 23 : 17, aqua, 'left')
      text(course.controls[0] + '  ' + x + unit, small ? 344 : 22, small ? 132 : 285, 20, warm, 'left')
    } else if (small) {
      text(title, 22, 73, 21, ice, 'left')
      text(main, 22, 122, 33, warm, 'left', 700, 270)
      text(sub, 340, 43, 24, ice, 'left', 600, 330)
      text(tip, 340, 88, 21, fog, 'left', 500, 330)
      text(course.controls[0] + '  ' + x + unit, 340, 131, 22, warm, 'left')
    } else {
      text(title, 22, 87, 19, fog, 'left')
      text(main, 22, 132, 35, ice, 'left', 700, 202)
      text(sub, 22, 181, 19, aqua, 'left', 550, 202)
      line(
        [
          [22, 216],
          [220, 216],
        ],
        grid,
      )
      text(tip, 22, 249, 17, fog, 'left', 500, 202)
      text(course.controls[0] + '  ' + x + unit, 22, 285, 20, warm, 'left', 650, 204)
    }
    c.restore()
    if (!small && !document.body.classList.contains('directing'))
      text('拖动金色圆点调节 · 点击画布后用上下键微调', 350, 429, 16, fog)
  }
  const animate = (time) => transfer({ dot, text, t: time, x, motion })
  if (thumbnail && id === 'redox') animate(t)
  return {
    animate: id === 'redox' ? animate : undefined,
    hx,
    hy,
    convert,
    coord: (e) => {
      const b = canvas.getBoundingClientRect()
      return [
        (((e.clientX - b.left) * canvas.width) / b.width - ox) / k,
        (((e.clientY - b.top) * canvas.height) / b.height - oy) / k,
      ]
    },
  }
}

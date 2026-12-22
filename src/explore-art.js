import { rad, tau, fmt, pi } from './explore-model.js'
const { sin, cos, PI, sqrt, max, min, abs, round } = Math
const night = {
  water: '#52f3de',
  blue: '#62b7ff',
  iris: '#b79aff',
  ice: '#edf8ff',
  dim: '#a1bbde',
  gold: '#ffca69',
  grid: '#8cb6ef36',
}
const light = {
  water: '#008892',
  blue: '#096de0',
  iris: '#6956cf',
  ice: '#223650',
  dim: '#486384',
  gold: '#bc5209',
  grid: '#7099c541',
}
const seq = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i))
const clamp = (x, a, b) => max(a, min(b, x))
let earthTile = null
// A shaded sphere is sampled once from the offline equirectangular map.
function planet(wake) {
  if (earthTile) return
  const im = new Image()
  earthTile = { pending: true }
  im.onerror = () => {
    earthTile = { unavailable: true }
  }
  im.onload = async () => {
    const pad = document.createElement('canvas')
    const w = (pad.width = im.naturalWidth),
      h = (pad.height = im.naturalHeight)
    const side = min(h, 1536)
    const cx = pad.getContext('2d', { willReadFrequently: true })
    cx.drawImage(im, 0, 0)
    const src = cx.getImageData(0, 0, w, h).data,
      buf = cx.createImageData(side, side)
    // Release the large backing store and yield between reprojection bands.
    pad.width = pad.height = side
    const offset = [2, 10, 34],
      halo = [37, 147, 230]
    let deadline = performance.now() + 4
    for (let j = 0; j < side; j++) {
      if (j % 8 === 0 && performance.now() >= deadline) {
        await new Promise((resolve) => requestAnimationFrame(() => resolve()))
        deadline = performance.now() + 4
      }
      const y = (2 * j + 1) / side - 1,
        sy = Math.floor(h * (0.5 + Math.asin(y) / PI))
      for (let i = 0; i < side; i++) {
        const x = (2 * i + 1) / side - 1,
          z2 = 1 - x * x - y * y
        if (z2 < 0) continue
        const z = sqrt(z2),
          sx = Math.floor(w * (1.77 + Math.atan2(x, z) / tau)) % w
        const d = 4 * (j * side + i),
          s = 4 * (sy * w + sx)
        const shine = 0.15 + 1.1 * max(0, -0.62 * x - 0.61 * y + 0.44 * z),
          rim = (1 - z) ** 3
        for (let k = 0; k < 3; k++) buf.data[d + k] = src[s + k] * shine + offset[k] + rim * halo[k]
        buf.data[d + 3] = 255
      }
    }
    cx.putImageData(buf, 0, 0)
    earthTile = pad
    wake()
  }
  im.src = window.textures?.['earth.jpg'] || './assets/earth.jpg'
}
function brushes(c, dark, compact) {
  const colors = dark ? night : light
  const { ice, gold } = colors
  function path(points, col, width = 1, dash = null, fill = null) {
    if (!points.length) return
    c.beginPath()
    c.moveTo(...points[0])
    for (let i = 1; i < points.length; i++) c.lineTo(...points[i])
    if (fill) {
      c.closePath()
      c.fillStyle = fill
      c.fill()
    }
    if (col) {
      c.strokeStyle = col
      c.lineWidth = width
      if (dash) c.setLineDash(dash)
      c.stroke()
      if (dash) c.setLineDash([])
    }
  }
  function disc([x, y], r, color, edge, w = 1) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    if (color) {
      c.fillStyle = color
      c.fill()
    }
    if (edge) {
      c.lineWidth = w
      c.strokeStyle = edge
      c.stroke()
    }
  }
  function paint(g, colors) {
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a))
    return g
  }
  const lin = (a, b, ...colors) => paint(c.createLinearGradient(...a, ...b), colors)
  const glow = ([x, y], r, color) =>
    disc([x, y], r, paint(c.createRadialGradient(x, y, 0, x, y, r), [color, color.slice(0, 7) + '00']))
  function bead([x, y], r, col = gold, light = true) {
    if (light) glow([x, y], r * 3.2, col + (dark ? '68' : '35'))
    const sun = col === gold
    const ramp = sun
      ? ['#fffbea', '#ffce62', '#ff920f', '#d75404']
      : ['#ffffff', col, col + 'ff', '#162549']
    disc(
      [x, y],
      r,
      paint(
        c.createRadialGradient(x - 0.36 * r, y - 0.4 * r, 0, x - 0.1 * r, y - 0.1 * r, r * 1.2),
        ramp,
      ),
      sun ? '#ffb333' : col,
      1.3,
    )
    disc([x - r * 0.32, y - r * 0.47], r * 0.23, '#ffffffcc')
  }
  function label(s, [x, y], col = ice, size = 18, align = 'center', chip = false) {
    c.save()
    size = compact ? max(24, size * 1.18) : size
    c.font = `${chip ? 600 : 500} ${size}px "Segoe UI", "Microsoft YaHei", sans-serif`
    c.textAlign = align
    c.textBaseline = 'middle'
    if (chip) {
      const w = c.measureText(s).width + 28
      x = clamp(x, w / 2 + 7, 993 - w / 2)
      c.beginPath()
      c.roundRect(x - w / 2, y - size / 2 - 8, w, size + 16, 10)
      c.fillStyle = dark ? '#0b1f3eed' : '#ffffffec'
      c.fill()
      c.strokeStyle = col + '62'
      c.lineWidth = 1.2
      c.stroke()
    }
    if (!chip) {
      c.lineWidth = dark ? 3 : 4
      c.strokeStyle = dark ? '#0b2140b3' : '#f6fbffda'
      c.strokeText(s, x, y)
    }
    c.fillStyle = col
    c.fillText(s, x, y)
    c.restore()
  }
  function shine(ps, col, w) {
    c.save()
    c.globalAlpha = 0.1
    path(ps, col, w * 3)
    c.globalAlpha = 0.26
    path(ps, col, w * 1.7)
    c.globalAlpha = 1
    path(ps, col, w)
    c.restore()
  }
  function arrow(a, b, col, w = 2) {
    const r = Math.atan2(b[1] - a[1], b[0] - a[0])
    path([a, b], col, w)
    path(
      [
        [b[0] - 10 * cos(r - 0.42), b[1] - 10 * sin(r - 0.42)],
        b,
        [b[0] - 10 * cos(r + 0.42), b[1] - 10 * sin(r + 0.42)],
      ],
      col,
      w,
    )
  }
  return { c, path, disc, lin, glow, bead, label, shine, arrow, dark, compact, ...colors }
}
function helix(
  {
    c,
    path,
    disc,
    lin,
    glow,
    bead,
    label,
    shine,
    arrow,
    water,
    blue,
    iris,
    ice,
    dim,
    gold,
    grid,
    dark,
    compact,
  },
  s,
  m,
  background,
) {
  const [x, a, w] = s.v,
    { phi, cut, theta } = m,
    limit = cut ? 90 : 360,
    u = x / limit,
    th = theta * rad
  const t = s.camera,
    cosView = t < 0 ? min(-t, 1) : 0,
    perspective = 1 - min(abs(t), 1)
  // Cache the orthographic basis for the complete helix, ticks, glass and projection.
  const pitch = perspective * (0.25 + s.pitch),
    yaw = perspective * (0.52 + s.yaw)
  const cp = cos(pitch),
    sp = sin(pitch),
    sy = sin(yaw),
    cy = cos(yaw)
  const cs = cos((cosView * PI) / 2),
    sn = sin((cosView * PI) / 2)
  const projectionScale =
    (1 - perspective) * 92 +
    perspective *
      min(
        148 / (0.82 + 0.18 * a),
        (235 - 375 * abs(sy * sp)) / (a * (1.16 * cp + 1.04 * abs(sp * cy))),
      )
  const project = (u, h, d) => {
    const z = d * cs - h * sn,
      y = h * cs + d * sn
    return [
      500 + perspective * 20 + (u - 0.5) * (810 - 172 * perspective) + z * sy * projectionScale,
      250 + (u - 0.5) * -sy * sp * 750 + projectionScale * (-y * cp + z * cy * sp),
    ]
  }
  const tube = (q, f = rad * (w * q * limit + phi)) => project(q, a * sin(f), a * cos(f)),
    circle = (q, r = a) => seq(128, (f) => project(q, r * sin(tau * f), r * cos(tau * f)))
  if (abs(t) < 0.999) {
    // A glass disc, the projection plane and the trajectory share a single coordinate frame.
    const h = a * 1.14,
      l = -1.04 * a,
      origin = project(0, 0, 0),
      start = tube(0, th),
      spot = tube(u),
      end = project(u, m.sy, l)
    const tone = dark ? '#c2e1ff' : '#355a89',
      axis = dark ? '#b1d9ffb0' : '#42649abc'
    if (!background) {
      c.save()
      c.globalAlpha = min(1, perspective * 4)
      path(
        [origin, ...seq(52, (q) => project(0, 0.33 * a * sin(q * th), 0.33 * a * cos(q * th)))],
        null,
        0,
        null,
        '#ffac293b',
      )
      path([origin, project(0, m.sy, 0)], water, 4)
      path([origin, start], '#f68d0b', 3)
      path([start, spot, end], dark ? '#ffcf71' : '#da7113', 2.2, [6, 6])
      disc(origin, 4, ice)
      bead(start, 7, gold, false)
      disc(end, 5.2, blue, '#ffffff', 2)
      c.restore()
      disc(spot, 16, dark ? '#ffffff30' : '#ffffffca', '#ffffffca', 1)
      bead(spot, 12.2)
      label('P', [spot[0] + 18, spot[1] - 23], gold, 22)
      return
    }
    const panel = [project(0, h, l), project(1, h, l), project(1, -h, l), project(0, -h, l)]
    c.save()
    c.globalAlpha = min(1, perspective * 3)
    path(
      panel,
      axis.slice(0, 7) + '42',
      1.5,
      null,
      lin(
        panel[0],
        panel[2],
        dark ? '#86aeff14' : '#ffffffa1',
        dark ? '#6076f222' : '#bcdafe55',
        dark ? '#87d6ed18' : '#f9fdff99',
      ),
    )
    for (let k = 1; k < 8; k++) path([project(k / 8, -h, l), project(k / 8, h, l)], grid)
    for (let k = -2; k <= 2; k++)
      path(
        [project(0, (k * a) / 2, l), project(1, (k * a) / 2, l)],
        k ? grid : axis,
        1,
        k ? [3, 5] : null,
      )
    const shadow = seq(260, (q) => project(q, a * sin(rad * (w * q * limit + phi)), l))
    path(shadow, dark ? '#84bcfbd1' : '#5989ccba', 2.65, [8, 6])
    // Transparent meridians and the curved edge give depth without an opaque surface over the graph.
    for (let k = 0; k < 12; k++) {
      const angle = (k * PI) / 6
      path(
        [project(0, a * sin(angle), a * cos(angle)), project(1, a * sin(angle), a * cos(angle))],
        tone + (k % 3 ? '13' : '39'),
        1.1,
      )
    }
    for (let k = 1; k <= 4; k++)
      path(circle(k / 4), tone + (k === 4 ? '70' : '28'), k === 4 ? 1.8 : 1.3)
    arrow(project(0, 0, 0), project(1.095, 0, 0), axis, 1.8)
    const ring = circle(0),
      high = project(0, a, 0),
      bottom = project(0, -a, 0)
    path(ring, '#ffffffa1', 8)
    path(
      ring,
      lin(high, bottom, dark ? '#83f1f9' : '#329aff', '#246bdd', dark ? '#50ffdd' : '#19bfc6'),
      3.8,
      null,
      lin(
        high,
        bottom,
        dark ? '#60c9ff42' : '#68caff50',
        dark ? '#5890ff22' : '#ffffffae',
        dark ? '#77eaef25' : '#48b7fe55',
      ),
    )
    for (let k = 0; k < 48; k++) {
      const angle = (k * PI) / 24,
        rr = k % 6 ? 0.965 : 0.91
      path(
        [
          project(0, a * sin(angle), a * cos(angle)),
          project(0, a * sin(angle) * rr, a * cos(angle) * rr),
        ],
        tone + 'b0',
        k % 6 ? 1 : 2,
      )
    }
    path([project(0, -h, 0), project(0, h, 0)], axis, 1.6)
    path([project(0, 0, -h), project(0, 0, h)], axis, 1.6)
    label('0', [origin[0] - 19, origin[1] + 17], ice, 18)
    label('x', project(1.13, 0, 0), ice, 22)
    for (let k = 1; k <= 4; k++) {
      const pt = project(k / 4, 0, 0)
      disc(pt, 3, ice)
      label(pi((k * limit) / 4), [pt[0] + 1, pt[1] + 20], ice, 18)
    }
    c.restore()
    const trail = seq(360, (q) => tube(q)),
      spectrum = dark
        ? lin([170, 330], [841, 145], '#51efce', '#62dcff', '#659dff', '#ad96ff')
        : lin([187, 295], [848, 156], '#09b8c1', '#039efe', '#0b65ef', '#6541e1')
    const width = 6 + perspective * 8
    path(
      trail.map(([x, y]) => [x + 1.5, y + 6]),
      dark ? '#00000035' : '#4057a21e',
      width + 5,
    )
    path(
      trail.map(([x, y]) => [x, y + 1.7]),
      dark ? '#33549a' : '#134697e0',
      width + 0.6,
    )
    path(trail, spectrum, width)
    path(
      trail.map(([x, y]) => [x, y - width * 0.24]),
      '#ffffff6f',
      width * 0.26,
    )
    path(
      trail.map(([x, y]) => [x, y - width * 0.32]),
      '#ffffffbd',
      width * 0.085,
    )
    return
  }
  const cv = t < 0,
    fx = (q, base = false) => a * (cv ? cos : sin)(rad * (w * q * limit + (base ? 0 : phi))),
    scale = cut ? 84 : 92,
    p = (q, y) => [95 + 810 * q, 250 - scale * y]
  if (background) {
    for (let r = -8; r <= 8; r++) {
      if (250 - (r * scale) / 2 < 27 || 250 - (r * scale) / 2 > 473) continue
      path([p(0, r / 2), p(1, r / 2)], grid)
      if (r && r % 2 === 0) label(fmt(r / 2), [70, p(0, r / 2)[1]], dim)
    }
    for (let r = 0; r <= 8; r++) {
      path([p(r / 8, 210 / scale), p(r / 8, -210 / scale)], grid)
      if (r % 2 === 0) label(pi((limit * r) / 8), [p(r / 8, 0)[0], 274], ice, 19)
    }
    arrow([95, 463], [95, 25], dim)
    arrow([62, 250], [943, 250], dim)
    label('x', [960, 250])
    label(cv ? 'z' : 'y', [73, 28])
    if (s.j > 0 && s.j < 4)
      path(
        seq(260, (q) =>
          p(
            q,
            s.j === 1
              ? fx(q) / a
              : s.j === 2
                ? a * (cv ? cos : sin)(q * tau + phi * rad)
                : fx(q, true),
          ),
        ),
        dark ? '#e5f2ffa6' : '#5a739eab',
        2,
        [8, 7],
      )
    const crv = seq(300, (q) => p(q, fx(q)))
    path(
      [[95, 250], ...crv, [905, 250]],
      null,
      0,
      null,
      lin([0, 50], [0, 450], '#33dcc155', '#66ece80c', '#6f8ffa55'),
    )
    shine(crv, lin([90, 0], [910, 0], water, blue, iris), 5)
    return
  }
  if (cut) {
    const y = p(0, m.m)[1]
    path(
      [
        [95, y],
        [905, y],
      ],
      gold,
      2.3,
      [9, 5],
    )
    label('m', [935, y], gold, 21)
    for (const xx of m.solutions) bead(p(xx / (PI / 2), m.m), 8)
  }
  const spot = p(u, fx(u))
  path([[95, spot[1]], spot, [spot[0], 250]], cut ? blue : gold, 1.8, [5, 5])
  bead(spot, cut ? 5 : 9, cut ? ice : gold)
  if (!cut)
    label(
      `(${pi(x)}, ${fmt(fx(u))})`,
      [spot[0], spot[1] + (spot[1] < 245 ? -36 : 36)],
      gold,
      19,
      'center',
      true,
    )
}
function cube(
  { water, blue, iris, ice, dim, gold, grid, dark, compact, path, disc, lin, label, bead, shine },
  s,
  m,
) {
  const [k, yaw, pitch, a] = s.v
  if (s.view === 2) {
    const r = 143
    ;[
      [1, 1, 1],
      [2, 0, 1],
      [3, 1, 0],
      [4, 2, 1],
      [5, 1, 2],
      [6, 3, 1],
    ].forEach(([num, x, y]) => {
      const u = 500 + (x - 2) * r,
        v = 250 + (y - 1.5) * r,
        col = num === 1 || num === 6 ? water : num % 2 ? iris : blue
      path(
        [
          [u, v],
          [u + r, v],
          [u + r, v + r],
          [u, v + r],
        ],
        col,
        2,
        [8, 5],
        col + '23',
      )
      label(num, [u + r / 2, v + r / 2], col, 34)
    })
    return
  }
  const h = s.view ? PI / 4 : yaw * rad,
    l = s.view ? Math.asin(1 / sqrt(3)) : pitch * rad
  const project = ([A, B, C]) => {
    const x = A - 0.5,
      y = B - 0.5,
      z = C - 0.5,
      d = x * sin(h) + y * cos(h)
    return [500 + 260 * (x * cos(h) - y * sin(h)), 250 + 260 * (d * sin(l) - z * cos(l))]
  }
  const pts = seq(7, (_, i) => [i % 2, (i >> 1) % 2, (i >> 2) % 2]),
    nodes = pts.map(project),
    slice = m.pts.map(project)
  const faces = [
    [0, 1, 3, 2],
    [1, 3, 7, 5],
    [0, 1, 5, 4],
    [0, 2, 6, 4],
    [2, 3, 7, 6],
    [4, 5, 7, 6],
  ]
  if (!s.view) {
    for (const ids of faces)
      path(
        ids.map((n) => nodes[n]),
        dark ? '#abd6ff88' : '#3674b5ae',
        1.6,
        null,
        lin([400, 20], [580, 450], '#9be8ff27', '#70a9ff0c', '#5988ec25'),
      )
  }
  if (s.j !== 3 || s.view) {
    path(slice, water, 3, null, lin([350, 90], [630, 410], '#42eedfa6', '#2d8ffb7d', '#a793fca8'))
    shine([...slice, slice[0]], water, 2.2)
  }
  if (s.view) {
    const mid = [500, 250]
    for (const point of slice) path([mid, point], dark ? '#f7ffff99' : '#126399c0', 1.5, [5, 5])
  }
  if (!s.view && s.j === 3) {
    const normals = [
      [0, 0, -1],
      [1, 0, 0],
      [0, -1, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]
    faces.forEach((face, n) => {
      const [x, y, z] = normals[n]
      if ((x * sin(h) + y * cos(h)) * cos(l) + z * sin(l) > 0.12)
        label(n + 1, project(normals[n].map((x) => 0.5 + 0.5 * x)), ice, 32, 'center', true)
    })
  } else if (!s.view)
    for (let n = 0; n < 8; n++) {
      const [x, y] = nodes[n]
      disc(nodes[n], 3, ice)
      label('ABDCABDC'[n] + (n > 3 ? '′' : ''), [x + (x - 500) * 0.13, y + (y - 250) * 0.13], dim, 17)
    }
  if (s.j !== 3 || s.view)
    slice.forEach((pt, n) => {
      bead(pt, 6)
      if (s.view)
        label(
          String.fromCharCode(65 + n),
          [500 + (pt[0] - 500) * 1.14, 250 + (pt[1] - 250) * 1.14],
          ice,
          20,
        )
    })
}
function flight(
  {
    water,
    blue,
    iris,
    ice,
    dim,
    gold,
    grid,
    dark,
    compact,
    path,
    disc,
    lin,
    glow,
    bead,
    label,
    shine,
    arrow,
  },
  s,
  m,
) {
  const [p, h, v, g] = s.v,
    t = p / 100
  if (s.view) {
    for (const n of [0, 1]) {
      const base = 85 + n * 474,
        f = (q) => (n ? q * q : q),
        pt = (q) => [base + 348 * q, 406 - 302 * f(q)],
        col = n ? blue : gold
      for (let i = 0; i <= 4; i++) {
        const x = base + 87 * i,
          y = 406 - 75.5 * i
        path(
          [
            [x, 104],
            [x, 406],
          ],
          grid,
        )
        path(
          [
            [base, y],
            [base + 348, y],
          ],
          grid,
        )
      }
      arrow([base, 406], [base, 80], dim)
      arrow([base, 406], [base + 368, 406], dim)
      label(n ? 'y / m' : 'x / m', [base, 55])
      label('t / s', [base + 373, 434])
      label(fmt(n ? h : m.D), [base - 33, 104], dim)
      label(fmt(m.T, 3), [base + 326, 434], dim)
      shine(seq(70, pt), col, 4)
      const pos = pt(t)
      path([[base, pos[1]], pos, [pos[0], 406]], ice, 1.5, [6, 5])
      bead(pos, 9, col)
      label((n ? 'y = ' + fmt(m.y) : 'x = ' + fmt(m.x)) + ' m', [base + 175, 454], col, 18)
    }
    return
  }
  const span = max(4, m.D + 0.25),
    X = (x) => 165 + (x * 735) / span,
    Y = (y) => 87 + 312 * (y / h),
    pt = (q) => [X(m.D * q), Y(h * q * q)]
  for (let i = 0; i <= 4; i++) {
    const y = Y((h * i) / 4)
    path(
      [
        [96, y],
        [936, y],
      ],
      grid,
    )
    label(fmt((h * (4 - i)) / 4), [68, y], dim)
  }
  for (let i = 0; i <= span; i++) {
    const x = X(i)
    path(
      [
        [x, 74],
        [x, 402],
      ],
      grid,
    )
    label(i, [x, 436], dim)
  }
  label('高度 / m', [96, 43], dim)
  label('x / m', [955, 437], dim)
  path(
    [
      [65, 410],
      [938, 410],
      [986, 466],
      [15, 466],
    ],
    null,
    1,
    null,
    lin([0, 410], [0, 466], '#668bd34d', '#23417503'),
  )
  path(
    [
      [63, 410],
      [939, 410],
    ],
    '#bbe2ff',
    3,
  )
  path(
    [
      [49, 98],
      [132, 98],
      [132, 408],
      [110, 408],
      [110, 116],
      [49, 116],
    ],
    '#86b8e7',
    1.4,
    null,
    lin([110, 0], [132, 0], '#314c75', '#9dafcb', '#334869'),
  )
  const target = s.variant ? 4 : 3
  if (s.j === 2) {
    const x = X(target)
    path(
      [
        [x, 374],
        [x, 429],
      ],
      water,
      3,
    )
    label('目标 ' + target + ' m', [x, 344], water, 18, 'center', true)
  }
  const dot = pt(t)
  path(seq(100, pt), dark ? '#ffefcd81' : '#c46830a6', 2, [7, 7])
  path(
    [
      [X(0), Y(0)],
      [X(0), Y(h)],
    ],
    dark ? '#8fbfff8a' : '#2a6eaf90',
    2,
    [6, 7],
  )
  shine(
    seq(72, (q) => pt(t * q)),
    gold,
    3.3,
  )
  path([[X(0), dot[1]], dot, [dot[0], Y(h)]], ice, 1.5, [5, 6])
  for (let i = 0; i <= 10 * t; i++) {
    disc(pt(i / 10), 4, gold)
    disc([X(0), Y(h * (i / 10) ** 2)], 4, blue)
  }
  bead([X(0), dot[1]], 12, blue)
  bead(dot, 12)
  if (t < 0.92) {
    arrow([dot[0] + 15, dot[1]], [dot[0] + 92, dot[1]], gold, 2.5)
    label('v₀', [dot[0] + 66, dot[1] - 22], gold)
    if (t > 0.02) {
      arrow([dot[0], dot[1] + 12], [dot[0], dot[1] + 12 + 82 * t], blue, 2.6)
      label('gt', [dot[0] + 25, dot[1] + 15 + 60 * t], blue)
    }
  }
  label('等时间隔取点    ·    水平与竖直方向分别标度', [589, 42], dim, 16)
}
function reaction(
  {
    water,
    blue,
    iris,
    ice,
    dim,
    gold,
    grid,
    dark,
    compact,
    c,
    path,
    disc,
    lin,
    label,
    glow,
    bead,
    arrow,
  },
  s,
  m,
) {
  const [p, a, b, v] = s.v,
    t = p / 100,
    fill = m.left / v
  const oval = (x, y, rx, ry, rim, paint) => {
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, tau)
    if (paint) {
      c.fillStyle = paint
      c.fill()
    }
    if (rim) {
      c.strokeStyle = rim
      c.lineWidth = 2
      c.stroke()
    }
  }
  if (!s.view) {
    const h = 366 - v * 0.89
    oval(241, 429, 211, 29, null, dark ? '#06112ba6' : '#3769ac22')
    glow([240, 294], 220, dark ? '#177eff47' : '#3987ff18')
    const wall = lin(
      [84, 0],
      [398, 0],
      '#99ecff44',
      '#ffffff10',
      '#338cea18',
      '#75e0ff2c',
      '#dbeeff51',
    )
    path(
      [
        [84, 84],
        [94, 406],
        [390, 406],
        [400, 84],
      ],
      dark ? '#c5ecff90' : '#5993c9b0',
      2,
      null,
      wall,
    )
    oval(242, 406, 148, 28, '#c9edff83', wall)
    const opacity = clamp(fill * 6, 0, 0.87)
    const tint = `rgba(5,134,255,${opacity + 0.05})`
    path(
      [
        [91, h],
        [95, 398],
        [389, 398],
        [393, h],
      ],
      null,
      0,
      null,
      lin([0, h], [0, 410], tint, `rgba(18,98,242,${opacity + 0.09})`),
    )
    oval(242, 398, 147, 26, '#45bcff62', tint)
    oval(242, h, 151, 23, '#aeeaff95', tint)
    c.save()
    c.translate(235, 373)
    c.rotate(-0.16)
    if (m.n < a) {
      const w = 75 * sqrt((a - m.n) / a)
      path(
        [
          [-w / 2, -337],
          [w / 2, -337],
          [w / 2, 0],
          [-w / 2, 0],
        ],
        ice,
        1,
        null,
        lin([-w / 2, 0], [w / 2, 0], '#8894ab', '#ecf1f8', '#92a9ba', '#69788f'),
      )
    }
    for (let k = 0; k < min(340, round(32 * m.n)); k++) {
      const x = sin(k * 17.378) * 37,
        y = m.n < a ? -(0.03 + abs(sin(k * 8.61)) * 0.9) * (370 - h) : 12 + 15 * cos(k * 4.1)
      disc([x, y], 3 + (k % 4), ['#e78351', '#feaa63', '#bd5933', '#ffcb8b'][k % 4])
    }
    c.restore()
    oval(242, 84, 158, 26, dark ? '#c6edffb5' : '#3f80bcaa', null)
    for (let q = 50; q <= 250; q += 25) {
      const y = 366 - q * 0.89
      path(
        [
          [103, y],
          [q % 50 ? 119 : 133, y],
        ],
        ice,
        1.4,
      )
      if (q % 50 === 0) label(q, [157, y], ice, 14)
    }
    path(
      [
        [468, 35],
        [468, 464],
      ],
      grid,
    )
  }
  const X = s.view ? 500 : 729,
    Y = 225
  label('电子转移示意', [X, 45], ice, 22)
  label('Zn', [X - 125, 108], dim, 22)
  label('Cu²⁺', [X + 125, 108], blue, 22)
  bead([X - 125, Y], 49, '#bccee0')
  bead([X + 125, Y], 49, '#258aff')
  arrow([X - 57, Y], [X + 51, Y], water, 2.5)
  label('2e⁻', [X, 164], water, 23)
  for (let k = 0; k < 2; k++) bead([X - 68 + 136 * ((t * 5 + k / 2) % 1), Y - 18], 5, water)
  arrow([X - 125, Y + 66], [X - 125, Y + 96], dim)
  arrow([X + 125, Y + 66], [X + 125, Y + 96], dim)
  bead([X - 125, 376], 35, '#c5e8ff')
  bead([X + 125, 376], 38, '#f49156')
  label('Zn²⁺', [X - 125, 448], ice, 22)
  label('Cu', [X + 125, 448], gold, 22)
}
function space(
  { water, blue, iris, ice, dim, gold, grid, dark, compact, c, path, lin, label, bead, glow, disc },
  s,
  m,
  wake,
) {
  planet(wake)
  const [p, h, b, inc] = s.v,
    tilt = s.view ? 0 : inc * rad,
    rot = s.view ? 0 : -0.16,
    scale = 211 / max(m.A.R, m.B.R),
    r = scale * 6371
  const pt = (R, t) => {
    const u = t * tau,
      x = R * scale * cos(u),
      y = R * scale * cos(tilt) * sin(u)
    return [500 + x * cos(rot) - y * sin(rot), 250 + x * sin(rot) + y * cos(rot)]
  }
  const sats = [
    [m.A, p / 100, gold, 'A'],
    [m.B, m.lap, water, 'B'],
  ]
  function arcs(front) {
    for (const [{ R }, time, col, id] of sats) {
      const start = front ? 0 : 0.5
      path(
        seq(130, (q) => pt(R, start + 0.5 * q)),
        col + (front ? 'bf' : '91'),
        2.2,
      )
      if (sin(time * tau) >= 0 !== front) continue
      const pos = pt(R, time)
      c.save()
      c.translate(...pos)
      c.rotate(0.4)
      for (const x of [-28, 8]) {
        path(
          [
            [x, -7],
            [x + 20, -7],
            [x + 20, 7],
            [x, 7],
          ],
          col,
          1.4,
          null,
          '#254483',
        )
        for (let f = 1; f < 4; f++)
          path(
            [
              [x + 5 * f, -7],
              [x + 5 * f, 7],
            ],
            '#b1e1ff7f',
          )
      }
      bead([0, 0], 9, col)
      c.restore()
      label(
        id + '  ' + (id === 'A' ? h : b) + ' km',
        [pos[0] + (pos[0] > 500 ? 82 : -82), pos[1] + (id === 'A' ? -24 : 24)],
        col,
        18,
        'center',
        true,
      )
    }
  }
  arcs(false)
  glow([500, 250], r * 1.55, '#3582ffaf')
  disc([500, 250], r, '#256ad7', '#97cdff', 3)
  if (earthTile?.width) {
    c.imageSmoothingQuality = 'high'
    c.drawImage(earthTile, 500 - r, 250 - r, 2 * r, 2 * r)
  }
  arcs(true)
  label('A  ' + fmt(p / 100) + ' 圈', [140, 400], gold, 20)
  label('B  ' + fmt(m.lap) + ' 圈', [860, 400], water, 20)
}
const renderers = [helix, cube, flight, reaction, space]
// Keep a single sharp backdrop. At a fixed camera and formula the only animated math layer is the probe.
const buffers = new WeakMap()
function surface(canvas, w, h) {
  if (canvas.width !== w) canvas.width = w
  if (canvas.height !== h) canvas.height = h
  const c = canvas.getContext('2d'),
    k = min(w / 1000, h / 500)
  c.resetTransform()
  c.clearRect(0, 0, w, h)
  c.lineCap = c.lineJoin = 'round'
  c.setTransform(k, 0, 0, k, (w - 1000 * k) / 2, (h - 500 * k) / 2)
  return c
}
export function pixelSize(W, H, ratio = 1) {
  // Preserve display density within common canvas hardware limits, even while moving.
  const scale = min(max(1, ratio), 8192 / max(W, H, 1), sqrt(16777216 / max(1, W * H)))
  return [round(W * scale), round(H * scale)]
}
export function drawLesson(canvas, state, m, wake, mode = false) {
  const W = canvas.clientWidth,
    H = canvas.clientHeight
  if (!W || !H) return
  const [w, h] = pixelSize(W, H, devicePixelRatio)
  const dark = mode || state.i === 4,
    compact = W < 550
  const bg = canvas.previousElementSibling
  if (state.i === 0) {
    const key = [
      w,
      h,
      compact,
      dark,
      state.j,
      state.camera,
      state.yaw,
      state.pitch,
      state.v[1],
      state.v[2],
      m.phi,
    ].join('|')
    if (buffers.get(bg) !== key) {
      helix(brushes(surface(bg, w, h), dark, compact), state, m, true)
      buffers.set(bg, key)
    }
    helix(brushes(surface(canvas, w, h), dark, compact), state, m, false)
  } else {
    if (buffers.delete(bg)) bg.width = bg.height = 1
    renderers[state.i](brushes(surface(canvas, w, h), dark, compact), state, m, wake)
  }
}

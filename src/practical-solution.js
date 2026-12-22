import { T, TAU, platePaint, clamp } from './library/rigs/kit.js'
import { concentration } from './practical-model.js'

// Weighing scene. The engraved marks intentionally carry no volume units.
// Solute mass is conserved. The sample compares equal masses of solution.
export function solutionBench(lab) {
  const camera = new T.OrthographicCamera(0, 960, 510, 0, 0.1, 3000)
  camera.position.z = 1400
  const { mat, group, box, ball, mesh, light, cylinder: rod, tube, disk, hoop, brushed, enamel, keep } = lab
  const graphite = mat(0x172741, 0.41, 0.23),
    blue = enamel(0x0759dc),
    pearl = mat(0xe1ecfc, 0.51, 0.312),
    chrome = brushed(0xe5f1ff),
    silver = brushed(0x96b4d7),
    steel = brushed(0x546779)
  const dark = mat(0x061528, 0.17, 0.26),
    ice = light(0xb4e2ff, 0.55),
    white = light(0xf9feff, 0.97)
  function lathe(p, profile, material, parent, priority = 0) {
    const geo = new T.LatheGeometry(
      profile.map((a) => new T.Vector2(...a)),
      112,
    )
    const body = mesh(geo, material, p, parent)
    body.renderOrder = priority
    return body
  }
  function shadow(x, y, w, h, a, z = -200) {
    const pad = disk([x, y, z], [w, h], a)
    pad.rotation.x = 0
    return pad
  }
  const glass = keep(
    new T.MeshPhysicalMaterial({
      color: 0xb2ebff,
      roughness: 0.081,
      metalness: 0.23,
      opacity: 0.145,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      clearcoat: 1,
      clearcoatRoughness: 0.056,
      specularIntensity: 1.8,
      envMapIntensity: 1.74,
    }),
  )
  const rim = mat(0xc0ebfc, 0.62, 0.107, { transparent: true, opacity: 0.8, depthWrite: false })
  // Glass on a tared, brushed-metal balance.
  shadow(483, 40, 244, 40, 0.92)
  const chassis = group([480, 68, 0])
  chassis.rotation.x = 0.086
  for (const x of [-145, 145]) {
    rod([x, -32, 48], [x, -18, 48], 21, graphite, chassis, 40)
    rod([x, -28, 48], [x, -25, 48], 21.5, chrome, chassis, 40)
  }
  box([0, -5, 0], [393, 42, 210], graphite, chassis, 14)
  box([0, 5, 0], [395, 50, 213], pearl, chassis, 15)
  box([0, 22, 0], [386, 26, 207], chrome, chassis, 12)
  box([0, 9, 106], [222, 42, 12], graphite, chassis, 6)
  box([0, 9, 112], [207, 35, 5], dark, chassis, 2.4)
  for (const x of [-145, 145]) {
    rod([x, 9, 106], [x, 9, 114], 17, steel, chassis, 56)
    rod([x, 9, 114], [x, 9, 116], 14.4, x < 0 ? blue : graphite, chassis, 56)
    if (x > 0) {
      hoop([x, 9, 117], 9.8, 1.4, light(0x19e7b8), chassis)
      rod([x, 9, 117], [x, 9, 118], 4.2, light(0xb0fff0), chassis)
    }
  }
  rod([0, 33, 0], [0, 44, 0], 128, graphite, chassis, 120)
  rod([0, 40, 0], [0, 48, 0], 173, steel, chassis, 120)
  rod([0, 42, 0], [0, 48, 0], 174, chrome, chassis, 120)
  rod([0, 48, 0], [0, 49, 0], 169, silver, chassis, 120)
  const beaker = group([480, 117, 0])
  beaker.rotation.x = 0.115
  lathe(
    [0, 0, 0],
    [
      [0, 0],
      [126, 0],
      [135, 1],
      [141, 6],
      [143, 17],
      [143, 292],
      [145, 299],
      [150, 303],
      [150, 306],
      [147, 308],
      [141, 303],
      [139, 296],
      [139, 18],
      [135, 10],
      [123, 7],
      [0, 7],
    ],
    glass,
    beaker,
    4,
  )
  for (const [y, r, d] of [
    [4, 136, 3],
    [9, 138, 1.6],
    [16, 141, 1],
    [303, 148, 3.65],
    [306, 147, 1.5],
  ]) {
    const edge = hoop([0, y, 0], r, d, rim, beaker, 'y')
    edge.renderOrder = 6
  }
  function reflection(x, y, z, r, a, b, thickness, material, parent) {
    const pts = Array.from({ length: 23 }, (_, i) => {
      const d = a + ((b - a) * i) / 22
      return [x + r * Math.sin(d), y, z + r * Math.cos(d)]
    })
    const obj = tube(pts, thickness, material, parent)
    obj.renderOrder = 7
  }
  for (const i of [0, 1])
    for (const [a, b] of [
      [-1.32, -0.91],
      [-0.59, -0.34],
      [0.35, 1.13],
      [2.6, 3.9],
    ])
      reflection(0, i ? 304 : 6, 0, i ? 150 : 139, a, b, 1.16, white, beaker)
  for (const [a, w, opacity] of [
    [-1.36, 2.8, 0.91],
    [-1.19, 5.3, 0.57],
    [-0.88, 10, 0.74],
    [-0.768, 2.3, 0.67],
    [-0.47, 1.5, 0.34],
    [1, 4, 0.8],
    [1.23, 3.2, 0.47],
    [1.38, 3.4, 0.78],
  ]) {
    const o = box(
      [144 * Math.sin(a), 153, 144 * Math.cos(a)],
      [w, 277, 1.3],
      light(0xffffff, opacity),
      beaker,
      0.62,
    )
    o.rotation.y = a
    o.renderOrder = 7
  }
  for (let j = 0; j < 21; j++) {
    const y = 30 + j * 12.7
    reflection(
      0,
      y,
      0,
      144,
      j % 5 === 0 ? 0.26 : 0.42,
      0.585,
      j % 5 === 0 ? 1.45 : 0.94,
      light(0x314f72, 0.77),
      beaker,
    )
  }
  const azure = mat(0x0471e7, 0.12, 0.126, {
    transparent: true,
    opacity: 0.91,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const fluid = rod([0, 9, 0], [0, 10, 0], 138, azure, beaker, 120, true)
  fluid.renderOrder = 2
  const waterSurface = mat(0x22bafa, 0.07, 0.13, { transparent: true, opacity: 0.98, depthWrite: false })
  const level = group([0, 10, 0], beaker)
  const top = rod([0, -2, 0], [0, 0, 0], 137.4, waterSurface, level, 120)
  top.renderOrder = 3
  const meniscus = hoop([0, 0.7, 0], 136.5, 1.55, white, level, 'y')
  meniscus.renderOrder = 5
  const bottom = rod([0, 8, 0], [0, 12, 0], 135.5, azure, beaker, 120)
  bottom.renderOrder = 2
  const ripples = [0, 1].map(() => {
    const r = hoop([-29, 2, 0], 1, 0.027, ice, level, 'y')
    r.renderOrder = 8
    return r
  })
  const bubbles = Array.from({ length: 27 }, (_, i) => {
    const n = ball(
      [96 * Math.cos(i * 2.39), 0, 84 * Math.sin(i * 2.39)],
      0.95 + (i % 3) * 0.73,
      light(0xe3fbff, 0.69),
      beaker,
      13,
    )
    n.renderOrder = 3
    return n
  })
  // Opaque laboratory wash bottle with a printed, curved paper label.
  const shade = shadow(149, 84, 116, 23, 0.87)
  const carrier = group([149, 320, 195]),
    bottle = group([0, 0, 0], carrier)
  bottle.rotation.x = 0.103
  const shell = mat(0xd9e6f6, 0.07, 0.27),
    band = mat(0x0064ed, 0.21, 0.22)
  lathe(
    [0, 0, 0],
    [
      [0, -231],
      [56, -231],
      [66, -230],
      [71, -227],
      [74, -222],
      [75, -212],
      [75, -84],
      [74, -73],
      [71, -63],
      [65, -55],
      [44, -38],
      [38, -29],
      [37, -18],
      [37, 5],
      [39, 6],
      [39, 12],
      [34, 13],
      [32, 11],
      [32, -12],
      [0, -12],
    ],
    shell,
    bottle,
  )
  for (const y of [-223, -216, -80, -74, -20, 1, 6])
    hoop([0, y, 0], y < -35 ? 74 : 37, 1.22, pearl, bottle, 'y')
  const emblem = keep(
    platePaint(
      (g, w, h) => {
        g.fillStyle = '#f6fbff'
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#085dea'
        g.fillRect(0, 0, w, 60)
        g.fillRect(0, h - 24, w, 24)
        g.fillStyle = '#13305c'
        g.font = '600 113px "PingFang SC", sans-serif'
        g.textAlign = 'center'
        g.fillText('纯水', w / 2, 233)
        g.fillStyle = '#1a6cdf'
        g.font = '600 89px Arial'
        g.fillText('H₂O', w / 2, 360)
        g.fillStyle = '#537292'
        for (let j = 0; j < 21; j++) {
          const n = 76 + j * 6
          g.fillRect(n, 145, 2 + (j % 3), 140)
          g.fillRect(w - n, 145, 2 + (j % 3), 140)
        }
      },
      1024,
      480,
    ),
  )
  mesh(
    new T.CylinderGeometry(75.8, 75.8, 99, 100, 1, true, -1.43, 2.86),
    new T.MeshBasicMaterial({ map: emblem, toneMapped: false }),
    [0, -143, 0],
    bottle,
  )
  const cap = group([0, 0, 0], bottle)
  rod([0, -4, 0], [0, 39, 0], 43, blue, cap, 96)
  rod([0, 38, 0], [0, 41, 0], 41, band, cap, 96)
  for (const y of [-5, 0, 36]) hoop([0, y, 0], 42.5, 1.84, blue, cap, 'y')
  for (let j = 0; j < 70; j++) {
    const x = 43 * Math.sin((TAU * j) / 70),
      z = 43 * Math.cos((TAU * j) / 70)
    rod([x, 4, z], [x, 33, z], 1.29, band, cap, 9)
  }
  const stream = group([0, 0, 0])
  const jet = rod([0, 0, 0], [0, 1, 0], 1, lab.glass(0x4fbaff, 0.82), stream, 32)
  jet.renderOrder = 11
  const gleam = rod([0, 0, 0], [0, 1, 0], 1, white, stream, 16)
  gleam.renderOrder = 12
  // A fixed-mass sampling lens. Only the illustrative particle count changes.
  const lens = group([790, 288, 0])
  for (const [r, d, m] of [
    [109, 4, steel],
    [106, 7, chrome],
    [99, 10, graphite],
    [95, 12, blue],
    [92, 14, dark],
  ])
    rod([0, 0, 0], [0, 0, d], r, m, lens, 124)
  const pearls = Array.from({ length: 52 }, (_, i) => ball([0, 0, 22], 6.55, enamel(0x0eafff), lens, 24))
  const ticks = group([0, 0, 14], lens)
  for (let j = 0; j < 60; j++) {
    const angle = (TAU * j) / 60
    box(
      [102 * Math.sin(angle), 102 * Math.cos(angle), 0],
      [1.45, j % 5 === 0 ? 6.4 : 2.53, 1],
      graphite,
      ticks,
    ).rotation.z = -angle
  }
  function move(key, dx, dy) {
    if (key !== 'bottle') return
    carrier.position.set(149 + dx, 320 - dy, 195)
    shade.visible = Math.abs(dx) + Math.abs(dy) < 2
  }
  const pale = new T.Color(0x78d5fc),
    deep = new T.Color(0x0041cf)
  const ease = (x) => {
    const t = clamp(x)
    return t * t * (3 - 2 * t)
  }
  function update(s, progress = 1) {
    const amount = ease((progress - 0.37) / 0.36),
      rise = ease(progress / 0.37) - ease((progress - 0.73) / 0.27)
    const mass = concentration(s.recipe, s.added - (1 - amount) * s.dose),
      h = 10 + mass.total * 0.64
    fluid.position.y = (h + 9) * 0.5
    fluid.scale.y = h - 9
    level.position.y = h
    azure.color.copy(pale).lerp(deep, Math.sqrt(mass.percent / 30))
    waterSurface.color.copy(azure.color).lerp(pale, 0.51)
    const count = Math.round((52 * (s.whole ? s.recipe.solute : mass.percent)) / 30)
    for (const [i, sphere] of pearls.entries()) {
      sphere.visible = i < count
      if (i < count) {
        const r = Math.sqrt((i + 0.5) / count) * 79
        sphere.position.set(r * Math.cos(i * 2.39996), r * Math.sin(i * 2.39996), 22)
      }
    }
    for (const [i, sphere] of bubbles.entries()) {
      const v = (i * 0.277 + amount) % 1
      sphere.position.y = 15 + v * (h - 22)
      sphere.visible = i < 9 || rise > 0.81
    }
    cap.visible = rise < 0.18
    move('bottle', 289 * rise, -94 * rise)
    carrier.rotation.z = -1.616 * rise
    stream.visible = progress > 0.37 && progress < 0.73
    for (const [i, r] of ripples.entries()) {
      const size = (amount * 2 + i * 0.5) % 1
      r.visible = stream.visible && size > 0.08
      r.scale.setScalar(86 * size)
    }
    if (stream.visible) {
      const length = 411 - 117 - h
      jet.position.set(450, 411 - length * 0.5, 32)
      jet.scale.set(5, length, 5)
      gleam.position.set(448, 411 - length * 0.5, 37)
      gleam.scale.set(0.87, length, 0.87)
    }
    return mass.total
  }
  return { camera, move, update }
}

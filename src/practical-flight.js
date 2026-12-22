import { T } from './library/rigs/kit.js'
import { flight } from './practical-model.js'

// Orthographic front elevation. 175 drawing units per metre on both scales.
// Keep the height carriage and measuring cursor on independent linear slides.
export function flightBench(lab) {
  const camera = new T.OrthographicCamera(0, 960, 510, 0, 0.1, 3000)
  camera.position.z = 1400
  const { group, box, cylinder: rod, mat, brushed, enamel, light, ball, hoop, disk, label } = lab
  const silver = brushed(0xc8d7e6),
    gunmetal = brushed(0x51637c),
    ink = mat(0x152539, 0.43, 0.34),
    chrome = mat(0xe8eef5, 0.75, 0.15)
  const ceramic = mat(0xe6effa, 0.46, 0.37),
    blue = enamel(0x075aec),
    brass = mat(0xff9b0e, 0.64, 0.19),
    slate = light(0x2b405b)
  const black = mat(0x0d1730, 0.34, 0.21),
    glow = light(0x54e1ff)
  const base = group([0, 100, 0]),
    post = group([91, 114, -44]),
    carriage = group(),
    pointer = group(),
    clock = group([660, 444, 5])
  function screw(x, y, z, p) {
    rod([x, y, z], [x, y, z + 2.8], 4.5, gunmetal, p, 28)
    rod([x, y, z + 2.8], [x, y, z + 3.1], 3.68, chrome, p, 28)
    rod([x, y, z + 3.1], [x, y, z + 3.4], 1.92, black, p, 6)
  }
  const shadow = disk([478, 16, -30], [486, 27], 0.81)
  shadow.rotation.x = 0
  for (const x of [87, 851]) {
    rod([x, -76, 0], [x, -54, 0], 25, ink, base)
    rod([x, -70, 0], [x, -63, 0], 25.2, silver, base)
  }
  box([480, -37, -12], [886, 63, 92], ink, base, 9)
  box([480, -31, 0], [884, 57, 86], silver, base, 7)
  box([480, -25, 29], [882, 48, 41], ceramic, base, 5)
  box([480, -59, 42], [862, 3, 1], gunmetal, base, 0.49)
  box([498, -28, 47], [769, 52, 11], mat(0xf6fafe, 0.12, 0.42), base, 4)
  for (const x of [53, 900]) for (const y of [-14, -43]) screw(x, y, 49, base)
  box([88, -31, 50], [32, 21, 3], blue, base, 1.5)
  for (let k = 0; k < 3; k++) box([81 + k * 7, -31, 53], [3, 12, 2], ceramic, base).rotation.z = -0.32
  for (const s of [-1, 1]) {
    const x = s * 17
    rod([x, 5, 0], [x, 373, 0], 6.8, silver, post, 44)
    rod([x, 14, 0], [x, 371, 0], 2.6, chrome, post, 36)
  }
  box([0, 185, -9], [33, 363, 15], gunmetal, post, 4)
  box([0, 185, 2], [19, 370, 5], ceramic, post, 2)
  for (let i = 0; i <= 40; i++) {
    const y = (175 * i) / 20
    box(
      [3 - (i % 10 ? 0 : 2), y, 5.2],
      [i % 10 === 0 ? 15 : i % 2 ? 6 : 9, i % 10 === 0 ? 1.85 : 1.05, 0.6],
      slate,
      post,
    )
    if (i && !(i % 10)) label([-39, y, 10], String(i / 20), 24, 20, post, '#4d6481')
  }
  label([-53, 370, 10], 'm', 21, 18, post, '#536783')
  for (const y of [13, 367]) {
    box([0, y, -2], [64, 19, 45], ink, post, 5)
    box([0, y + 2, 0], [63, 14, 46], silver, post, 3)
    box([0, y, 24], [58, 6, 3], blue, post, 1.2)
    for (const x of [-20, 20]) screw(x, y, 25, post)
  }
  for (const x of [76, 106]) rod([x, 0, -42], [x, 22, -42], 12, gunmetal, base)
  // Sliding release with a knurled adjustment wheel and three setting lamps.
  box([-35, -3, -38], [80, 41, 62], ink, carriage, 7)
  box([-34, 0, 0], [76, 36, 36], blue, carriage, 6)
  box([-36, 0, 19], [62, 24, 5], gunmetal, carriage, 2)
  for (let j = 0; j < 2; j++) {
    const z = j ? 28 : -28
    rod([-19, -16, z], [32, -16, z], 3.1, chrome, carriage)
    rod([0, -16, z], [8, -16, z], 4.6, black, carriage)
  }
  rod([-46, 0, 21], [-46, 0, 29], 15, ink, carriage, 52)
  rod([-46, 0, 29], [-46, 0, 35], 12, silver, carriage, 52)
  for (let j = 0; j < 24; j++) {
    const a = (j * Math.PI) / 12
    rod(
      [-46 + 12 * Math.cos(a), 12 * Math.sin(a), 28],
      [-46 + 12 * Math.cos(a), 12 * Math.sin(a), 34],
      0.92,
      chrome,
      carriage,
      8,
    )
  }
  rod([-46, 0, 35], [-46, 0, 36], 7, blue, carriage)
  box([-46, 3.6, 36.6], [1.6, 6, 0.5], light(0xffffff), carriage).rotation.z = -0.42
  const leds = [0, 1, 2].map((j) => box([-24 + 5 * j, 0, 25], [3, 11, 1], glow, carriage))
  // The timer stays in screen space so digits remain sharp at every density.
  box([0, 0, 0], [218, 58, 16], ink, clock, 7)
  box([0, 0, 4], [214, 51, 13], silver, clock, 6)
  box([0, 0, 9], [195, 41, 6], black, clock, 3)
  for (const x of [-103, 103]) screw(x, 0, 12, clock)
  const falling = ball([153, 0, 1], 16.1, enamel(0x0860ef), undefined, 60)
  const flying = ball([153, 0, 41], 14.5, brass, undefined, 60)
  const shadows = [153, 153].map((x) => {
    const d = disk([x, 101, 17], [31, 6], 0.68)
    d.rotation.x = 0
    return d
  })
  // A transparent reticle, scale grip and the fiducial share one abscissa.
  box([0, 195, 68], [60, 35, 12], blue, pointer, 5)
  box([0, 194, 73], [55, 30, 6], enamel(0x0749ab), pointer, 2)
  box([0, 57, 65], [42, 15, 12], blue, pointer, 4)
  for (const k of [-1, 1])
    for (let j = 0; j < 4; j++) box([k * (6 + 3.3 * j), 57, 73], [1.4, 9, 2], chrome, pointer)
  box([0, 125, 55], [22, 145, 2], lab.glass(0x79cbff, 0.21), pointer, 0.8)
  for (const sign of [-1, 1]) box([sign * 11, 120, 56], [0.9, 121, 0.7], light(0x78b7ea, 0.68), pointer)
  function update(s, p) {
    const x = 153 + flight(s.height, s.setting).range * 175 * p,
      y = 114 + s.height * 175 * (1 - p * p)
    carriage.position.set(117, 114 + s.height * 175, 0)
    leds.forEach((o, j) => (o.material = j <= s.setting ? glow : ink))
    flying.position.set(x, y, 41)
    falling.position.y = y
    shadows[1].position.x = x
    for (const m of shadows) m.scale.x = 24 + (1 - p) * 33
    pointer.visible = !!s.landed && p === 1
    pointer.position.x = 153 + s.position * 175
    pointer.position.y = -11
  }
  return { camera, update }
}

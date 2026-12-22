import { T, point, C } from './library/rigs/kit.js'
import { tetrahedron, bondAngle } from './practical-model.js'

// The physical bonds, transparent guides and the selected angular sector share
// one rotating frame. The picker in practical-art uses this camera's projection.
export function molecularKit(lab) {
  const camera = new T.PerspectiveCamera(
    (2 * Math.atan(255 / (205 * 4.5)) * 180) / Math.PI,
    960 / 510,
    0.05,
    16,
  )
  camera.position.set(0, 0, 4.5)
  camera.setViewOffset(960, 510, 10, 1, 960, 510)
  const { ball, group, mat, brushed, light, line, cylinder, hoop, mesh, label, disk } = lab
  const molecule = group(),
    up = point(0, 1, 0),
    zero = point(),
    directions = tetrahedron.map((v) => point(...v))
  const carbon = mat(0x192a48, 0.49, 0.19),
    hydrogen = mat(0xe5f4ff, 0.24, 0.185),
    oxygen = mat(0xec3019, 0.24, 0.17)
  const steel = brushed(0xb9d2e6),
    platinum = brushed(0xeff7ff),
    deep = mat(0x1c3a69, 0.43, 0.22)
  const blue = mat(0x066bed, 0.27, 0.2),
    teal = mat(0x00a578, 0.24, 0.19),
    mint = light(0x0fa784)
  ball(zero, 65 / 205, carbon, molecule, 80)
  const letters = []
  function mark(pos, r, str, col, size) {
    const m = label(zero, str, size * 1.46, size, molecule, col)
    m.renderOrder = 12
    letters.push({ pos, r, m })
    return m
  }
  mark(zero, 65 / 205, 'C', '#f6faff', 0.213)
  const frame = group(zero, molecule)
  for (const [i, a] of directions.entries())
    for (const b of directions.slice(i + 1)) {
      const edge = line([a, b], 0x4386d9, frame, true, 0.8)
      edge.material.dashSize = 0.045
      edge.material.gapSize = 0.031
      edge.material.depthWrite = false
    }
  const sites = directions.map((v, i) => {
    const joint = group(zero, molecule)
    joint.quaternion.setFromUnitVectors(up, v)
    const shaft = (a, b, r, m, branch = joint) => cylinder([0, a, 0], [0, b, 0], r, m, branch, 48)
    shaft(0.277, 0.336, 0.099, deep)
    shaft(0.319, 0.346, 0.088, platinum)
    const ring = shaft(0.343, 0.36, 0.075, blue)
    shaft(0.358, 0.378, 0.062, steel)
    shaft(0.377, 0.381, 0.05, deep)
    const rod = group(zero, joint)
    const stem = shaft(0.38, 0.88, 0.048, platinum, rod)
    shaft(0.783, 0.865, 0.076, steel, rod)
    const collar = shaft(0.76, 0.79, 0.067, blue, rod)
    shaft(0.745, 0.76, 0.056, platinum, rod)
    const guide = group(zero, joint)
    for (let j = 0; j < 6; j++) shaft(0.415 + j * 0.068, 0.451 + j * 0.068, 0.007, light(0x3c8cef), guide)
    const atom = ball([0, 1, 0], 39 / 205, hydrogen, rod, 64)
    const placeholder = ball([0, 1, 0], 39 / 205, lab.glass(0x83c6ff, 0.3), guide, 48)
    placeholder.renderOrder = 3
    const outline = hoop(v, 0.202, 0.006, light(0x638bcc), molecule)
    const title = mark(v, 39 / 205, 'H', '#253c63', 0.156)
    const number = mark(v, 39 / 205, String(i + 1), '#205da1', 0.164)
    return { v, rod, ring, collar, stem, guide, atom, title, number, outline }
  })
  const angle = group(zero, molecule)
  const theta = (bondAngle(0, 1) * Math.PI) / 180
  mesh(new T.RingGeometry(0.36, 0.64, 96, 1, 0, theta), light(0x04b991, 0.21), zero, angle)
  hoop(zero, 0.64, 0.009, mint, angle, 'z', theta)
  for (let k = 0; k <= 12; k++) {
    const a = (theta * k) / 12,
      v = point(Math.cos(a), Math.sin(a), 0)
    cylinder(
      v.clone().multiplyScalar(k % 3 ? 0.606 : 0.573),
      v.clone().multiplyScalar(0.645),
      0.0045,
      mint,
      angle,
    )
  }
  const tray = {}
  for (const [i, key] of ['H', 'O'].entries()) {
    const p = group([(106 - 470) / 205, (254 - 149 - i * 141) / 205, 0])
    const focus = hoop([0, 0, -0.014], 0.193, 0.006, light(0x1575ec), p)
    ball(zero, 0.16, i ? oxygen : hydrogen, p, 56)
    const shadow = disk([0, -0.18, -0.05], [0.19, 0.035], 0.58, p)
    shadow.rotation.x = 0
    tray[key] = { p, focus, origin: p.position.clone() }
  }
  const selected = mat(0xa6f6e4, 0.23, 0.21)
  const look = point(0, 0, 1),
    local = point(),
    normal = point(),
    inverse = new T.Quaternion()
  function update(s) {
    molecule.rotation.set(s.pitch, -s.yaw, 0, 'XYZ')
    inverse.copy(molecule.quaternion).invert()
    local.copy(camera.position).applyQuaternion(inverse)
    for (const { pos, r, m } of letters) {
      // Print on the camera-facing side of the sphere, allowing the closer atoms
      // to obscure labels behind them as the model is turned.
      normal.subVectors(local, pos).normalize()
      m.position.copy(pos).addScaledVector(normal, r + 0.002)
      m.quaternion.setFromUnitVectors(look, normal.applyQuaternion(molecule.quaternion)).premultiply(inverse)
    }
    for (const [i, site] of sites.entries()) {
      const placed = s.atoms.includes(i),
        picked = s.pair.includes(i)
      site.rod.visible = site.title.visible = placed
      site.guide.visible = site.number.visible = !placed
      site.atom.material = picked ? selected : hydrogen
      site.outline.visible = !placed || picked
      site.outline.material = picked ? mint : light(0x638bcc)
      site.outline.quaternion.setFromUnitVectors(look, normal.subVectors(local, site.v).normalize())
      site.ring.material = site.collar.material = picked ? teal : blue
      site.stem.material = picked ? teal : platinum
    }
    frame.visible = s.frame && s.atoms.length === 4
    angle.visible = s.pair.length === 2
    if (angle.visible) {
      const [a, b] = s.pair.map((i) => directions[i]),
        n = a.clone().cross(b).normalize()
      angle.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(a, n.clone().cross(a), n))
    }
    for (const [element, item] of Object.entries(tray))
      item.focus.visible = element === (s.selected || 'H') && s.atoms.length < 4
  }
  function move(key, dx, dy) {
    const item = tray[key]
    if (item) item.p.position.copy(item.origin).add(point(dx / 205, -dy / 205, 0))
  }
  return { camera, update, move }
}

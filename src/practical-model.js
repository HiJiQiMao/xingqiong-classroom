// Practice models use grams, metres, seconds and degrees throughout.
export const recipes = [
  { solute: 30, target: 10, scene: 2 },
  { solute: 20, target: 10, scene: 0 },
  { solute: 10, target: 2.5, scene: 1 },
]
export function concentration(recipe, added) {
  const { solute, target } = recipe
  const total = 100 + added,
    ideal = (100 * solute) / target - 100
  return {
    total,
    ideal,
    percent: (100 * solute) / total,
    remaining: ideal - added,
    water: total - solute,
  }
}
export const speeds = [2.4, 3.2, 4.0]
export function flight(height, setting) {
  const time = Math.sqrt((2 * height) / 9.81),
    speed = speeds[setting]
  return { time, speed, range: speed * time }
}
export function gradeLaunch(height, setting, position, estimate) {
  const { time, speed, range } = flight(height, setting)
  const offset = position - range,
    error = ((estimate - speed) / speed) * 100,
    measured = position / time
  return {
    time,
    speed,
    range,
    offset,
    error,
    measured,
    aligned: Math.abs(offset) <= 0.025,
    passed: Math.abs(offset) <= 0.025 && Math.abs(error) <= 3.000001 && Math.abs(measured - estimate) <= 0.08,
  }
}
export const tetrahedron = [
  [1, 1, 1],
  [-1, -1, 1],
  [1, -1, -1],
  [-1, 1, -1],
].map((v) => v.map((n) => n / Math.sqrt(3)))
export function bondAngle(a, b) {
  const cos = tetrahedron[a].reduce((r, x, i) => r + x * tetrahedron[b][i], 0)
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
}
export function project(yaw, pitch) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    u = Math.cos(pitch),
    v = Math.sin(pitch)
  return tetrahedron.map(([a, b, d], i) => {
    const x = a * c - d * s,
      z = a * s + d * c,
      depth = b * v + z * u,
      k = 4.5 / (4.5 - depth)
    return { i, x: 470 + 205 * x * k, y: 254 - 205 * (b * u - z * v) * k, z: depth, r: 39 * k }
  })
}

// Look along a normal to the two selected bonds. Pick the nearer of the two
// directions so the molecule turns as little as possible. A true frontal view
// places C and both chosen H sites at exactly the same camera depth.
export function faceBonds(pair, yaw, pitch) {
  const [a, b] = pair.map((i) => tetrahedron[i])
  const normal = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const length = Math.hypot(...normal)
  const d = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]
  const sign = normal.reduce((v, n, i) => v + n * d[i], 0) < 0 ? -1 : 1
  const [x, y, z] = normal.map((n) => (n * sign) / length)
  return { yaw: Math.atan2(x, z), pitch: Math.asin(y) }
}

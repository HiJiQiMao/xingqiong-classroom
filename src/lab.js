import * as T from 'three'
const { sin, cos, PI, sqrt } = Math,
  turn = 2 * PI,
  deg = PI / 180
const blue = 0x558bff,
  amber = 0xff943e,
  mint = 0x39e0ce,
  pink = 0xf05f96,
  ice = 0x94bfff
const linePoints = (n, f) => Array.from({ length: n + 1 }, (_, j) => f(j / n))
export function flight(speed, angle, g) {
  const vy = speed * sin(angle),
    vx = speed * cos(angle),
    time = (vy + sqrt(vy ** 2 + 8 * g)) / g
  return { time, distance: vx * time, at: (t) => [vx * t, 4 + vy * t - (g * t * t) / 2, 0] }
}
export function period(length, g = 9.81) {
  return turn * sqrt(length / g)
}
export function laboratory(api, s) {
  const { root, group, mesh, solid, sphere, path, rod, label, frame } = api
  const id = s.course.id,
    i = s.index,
    scene = s.course.scenes[i]
  api.hideSun(true)
  let run
  const reference = group(),
    features = group(),
    tags = []
  const tag = (...args) => {
    const t = label(...args)
    tags.push(t)
    return t
  }
  const plane = (y, size = 10, divisions = 20) => {
    const floor = new T.GridHelper(size, divisions, 0x506fce, 0x3c5399)
    floor.position.y = y
    floor.material.transparent = true
    floor.material.opacity = 0.38
    root.add(floor)
  }
  if (id === 'molecules') {
    const atoms = [
      [
        ['O', 0, 0, 0],
        ['H', -0.807, -0.624, 0],
        ['H', 0.807, -0.624, 0],
      ],
      [
        ['C', 0, 0, 0],
        ['O', -1.1, 0, 0],
        ['O', 1.1, 0, 0],
      ],
      [
        ['C', 0, 0, 0],
        ...[
          [1, 1, 1],
          [-1, 1, -1],
          [1, -1, -1],
          [-1, -1, 1],
        ].map((p) => ['H', ...p.map((k) => k * 0.63)]),
      ],
      [
        ['N', 0, 0.3, 0],
        ...[0, 1, 2].map((j) => ['H', 0.96 * cos((j * turn) / 3), -0.1, 0.96 * sin((j * turn) / 3)]),
      ],
      [
        ['C', -0.63, 0, 0],
        ['C', 0.63, 0, 0],
        ['H', -1.1, 0.82, 0],
        ['H', -1.1, -0.82, 0],
        ['H', 1.1, 0.82, 0],
        ['H', 1.1, -0.82, 0],
      ],
      [
        ['C', -0.55, 0, 0],
        ['C', 0.55, 0, 0],
        ['H', -1.55, 0, 0],
        ['H', 1.55, 0, 0],
      ],
    ][i]
    const model = group()
    model.add(reference, features)
    const balls = atoms.map(([el, ...p]) => {
      const color = { O: 0xff435b, H: 0xeef6ff, C: 0x515675, N: 0x416bff }[el],
        size = el === 'H' ? 0.23 : 0.34
      const g = group(model)
      sphere(size, color, g)
      tag(el, [0, 0, 0], g, el === 'H' ? 'dark atom' : 'atom')
      const cloud = sphere(
        size * 1.75,
        solid(color, { transparent: true, opacity: 0.16, depthWrite: false }),
        features,
      )
      return { g, p, cloud }
    })
    for (let j = 1; j < atoms.length; j++) {
      let from = i >= 4 && j >= (i === 4 ? 4 : 3) ? 1 : 0,
        num = i === 1 || (i === 4 && j === 1) ? 2 : i === 5 && j === 1 ? 3 : 1
      for (let k = 0; k < num; k++) {
        const offset = (k - (num - 1) / 2) * 0.136,
          shift = (p) => [p[0], p[1] + offset, p[2]]
        rod(shift(balls[from].p), shift(balls[j].p), num === 1 ? 0.073 : 0.045, 0xcedbff, reference)
      }
    }
    frame(3.8, 5.65)
    run = (p, v) => {
      const q = v / 100
      model.rotation.set(0.23, p * turn, -0.08)
      model.position.y = i === 0 ? 0.25 : i === 3 ? -0.1 : 0
      reference.scale.setScalar(q)
      balls.forEach(({ g, p, cloud }) => {
        g.position.set(...p).multiplyScalar(q)
        cloud.position.copy(g.position)
      })
    }
  } else if (id === 'dna') {
    const model = group()
    model.add(reference, features)
    const levels = i === 1 ? 6 : 21
    const bases = ['A', 'G', 'C', 'T'],
      colors = [mint, amber, pink, blue],
      rows = []
    const bar = (radius, color, parent) =>
      mesh(new T.CylinderGeometry(radius, radius, 1, 10), solid(color), parent)
    const A = new T.Vector3(),
      B = new T.Vector3(),
      Y = new T.Vector3(0, 1, 0)
    function connect(m, a, b) {
      A.copy(a)
      B.copy(b).sub(a)
      m.scale.y = B.length()
      m.position.copy(A).lerp(b, 0.5)
      m.quaternion.setFromUnitVectors(Y, B.normalize())
    }
    for (let j = 0; j < levels; j++) {
      const g = group(model),
        f = j % 4,
        y = (j - (levels - 1) / 2) * (i === 1 ? 0.43 : 0.155)
      g.position.y = y
      const pairs = [-1, 1].map((k, l) => {
        let code = l ? 3 - f : f,
          base = group(g),
          bead = sphere(0.087, l ? mint : blue, base, 14)
        rod([0, 0, 0], [-k * 0.49, 0, 0], 0.04, colors[code], base)
        if (i === 1 || j % 5 === 0) tag(bases[code], [-k * 0.27, 0, 0], base, 'tiny')
        return { base, bead, link: j ? bar(i === 2 ? 0.054 : 0.025, l ? mint : blue, reference) : null }
      })
      const bonds = group(features),
        count = [1, 2].includes(f) ? 3 : 2
      for (let k = 0; k < count; k++)
        path(
          [
            [-0.14, 0.042 * (k - (count - 1) / 2), 0],
            [0.14, 0.042 * (k - (count - 1) / 2), 0],
          ],
          0xc9d8ff,
          bonds,
          0.94,
          0.028,
        )
      rows.push({ g, pairs, bonds, y })
    }
    frame(4.46, 3.9)
    const last = [new T.Vector3(), new T.Vector3()],
      pt = new T.Vector3()
    run = (p, v) => {
      model.rotation.set(0.13, i === 3 ? 0 : p * turn, -0.28)
      rows.forEach(({ g, pairs, bonds, y }, j) => {
        let open = i === 3 ? T.MathUtils.smoothstep(j / levels + p * 1.4 - 1, 0, 0.32) : 0
        g.rotation.y = (j - (levels - 1) / 2) * v * deg * (1 - open)
        bonds.visible = open < 0.02
        bonds.rotation.y = g.rotation.y
        bonds.position.y = y
        pairs.forEach(({ base, link }, k) => {
          base.position.x = (2 * k - 1) * (0.61 + 0.6 * open)
          pt.copy(base.position).applyQuaternion(g.quaternion)
          pt.y = y
          if (j) connect(link, pt, last[k])
          last[k].copy(pt)
        })
      })
    }
  } else if (id === 'projectile') {
    let ball = sphere(0.19, amber),
      trail = path(
        linePoints(100, () => [0, 0, 0]),
        mint,
        reference,
        0.97,
      ),
      dots = linePoints(10, () => sphere(0.057, ice, features, 12))
    trail.frustumCulled = false
    const stats = tag('', [0, -1, 0], root, 'data')
    let previous = -1,
      f
    plane(0, 42, 42)
    rod([0, 0, 0], [0, 4, 0], 0.07, blue)
    rod([-0.53, 4, 0], [0, 4, 0], 0.075, blue)
    run = (p, v) => {
      if (previous !== v) {
        previous = v
        f = flight(i === 0 ? 0 : v, scene.value * deg, i === 3 ? 1.62 : 9.81)
        const pos = trail.geometry.attributes.position
        for (let j = 0; j <= 100; j++) pos.setXYZ(j, ...f.at((f.time * j) / 100))
        pos.needsUpdate = true
        dots.forEach((m, j) => m.position.set(...f.at((f.time * j) / 10)))
        const k = Math.min(
          0.46,
          3.55 / Math.max(1, f.distance),
          1.86 / Math.max(4, f.at(0.4 * f.time)[1]),
        )
        root.scale.setScalar(k)
        root.position.set((-f.distance * k) / 2, -0.8, 0)
        ball.scale.setScalar(0.088 / k)
        stats.pin.position.set(f.distance / 2, -0.18 / k, 0)
        stats.el.textContent = `落地 ${f.time.toFixed(2)} s   ·   水平位移 ${f.distance.toFixed(2)} m`
      }
      ball.position.set(...f.at(Math.min(1, p * 1.24) * f.time))
    }
    frame(3.18, 4.85)
  } else if (id === 'pendulum') {
    const bobs = Array.from({ length: i ? 2 : 1 }, (_, j) => {
      let x = i ? (j ? 1 : -1) : 0,
        g = group()
      g.position.set(x, 1, 0)
      const cord = rod([0, 0, 0], [0, -1, 0], 0.011, ice, g),
        ball = sphere(i === 2 && j ? 0.19 : 0.117, j ? mint : amber, g)
      rod([x - 0.4, 1.04, 0], [x + 0.4, 1.04, 0], 0.038, ice)
      const arc = path(
        linePoints(80, (t) => [
          sin((2 * t - 1) * scene.value * deg),
          -cos((2 * t - 1) * scene.value * deg),
          0,
        ]),
        mint,
        reference,
        0.85,
      )
      arc.position.set(x, 1, 0)
      const mid = path(
          [
            [x, 1, 0],
            [x, -1.1, 0],
          ],
          ice,
          features,
          0.7,
          0.05,
        ),
        stats = tag('', [x, -1.3, 0], root, 'data')
      return { g, cord, ball, arc, mid, stats }
    })
    frame(3.96, 4.6)
    run = (p, v) =>
      bobs.forEach(({ g, cord, ball, arc, stats }, j) => {
        const L = i === 1 && !j ? 1 : v / 100,
          T = period(L, i === 3 && j ? 1.62 : 9.81),
          len = L * 1.31
        g.rotation.z = cos((p * s.course.seconds * turn) / T) * scene.value * deg
        cord.position.y = -len / 2
        cord.scale.y = len
        ball.position.y = -len
        arc.scale.setScalar(len)
        stats.el.textContent = `${i === 3 ? (j ? '月球' : '地球') : i === 2 ? (j ? '4m' : 'm') : L.toFixed(2) + ' m'}  ·  T ≈ ${T.toFixed(2)} s`
      })
  } else if (id === 'waves') {
    // Draw the wave field in one GPU batch. Its marker remains a normal scene node.
    const grid = i === 3 ? 33 : 1,
      count = grid > 1 ? 33 : 69,
      rows = []
    const beads = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), solid(0xffffff), grid * count)
    beads.instanceMatrix.setUsage(T.DynamicDrawUsage)
    beads.frustumCulled = false
    root.add(beads)
    const marker = group(),
      transform = new T.Matrix4()
    tag('观察点', [0, 0.37, 0], marker, 'gold')
    frame(grid === 1 ? 5.35 : 9.4, 9.52)
    for (let k = 0; k < grid; k++) {
      const wave = path(
        linePoints(count - 1, () => [0, 0, 0]),
        ice,
        features,
        0.68,
      )
      wave.frustumCulled = false
      rows.push(wave)
      const offset = (k - (grid - 1) / 2) * 0.225
      path(
        [
          [-4, 0, offset],
          [4, 0, offset],
        ],
        ice,
        reference,
        0.32,
        0.06,
      )
      for (let j = 0; j < count; j++) {
        const main = k === (grid - 1) / 2 && j === (count - 1) / 2
        beads.setColorAt(k * count + j, new T.Color(main ? amber : j < (count - 1) / 2 ? mint : blue))
      }
    }
    reference.rotation.x = i === 3 ? 0.59 : 0
    run = (p, v) => {
      const time = turn * p * 6
      rows.forEach((wave, k) => {
        const pos = wave.geometry.attributes.position
        for (let j = 0; j < count; j++) {
          let x = (j / (count - 1) - 0.5) * 7.2,
            z = (k - (grid - 1) / 2) * 0.225,
            phase = (turn * (i === 3 ? Math.hypot(x, z) : x)) / v
          let y =
            i === 1
              ? 0
              : i === 2
                ? 1.23 * sin(phase) * cos(time)
                : 0.86 * sin(phase - time) * (i === 3 ? 0.44 : 1)
          if (i === 1) x += 0.125 * v * sin(phase - time)
          if (i === 3) {
            const h = y * cos(0.59) - z * sin(0.59)
            z = z * cos(0.59) + y * sin(0.59)
            y = h
          }
          const main = k === (grid - 1) / 2 && j === (count - 1) / 2,
            size = main ? 0.125 : grid > 1 ? 0.032 : 0.06
          if (main) marker.position.set(x, y, z)
          transform.makeScale(size, size, size).setPosition(x, y, z)
          beads.setMatrixAt(k * count + j, transform)
          pos.setXYZ(j, x, y, z)
        }
        pos.needsUpdate = true
      })
      beads.instanceMatrix.needsUpdate = true
    }
  } else if (id === 'solid') {
    const bounds = [i === 3 ? 1.35 : 1, i === 3 ? 0.35 : 1]
    const profile = linePoints(72, (t) => {
      if (i === 0) return [1, 2 * t - 1]
      if (i === 1) return [1 - t, 2 * t - 1]
      if (i === 2) return [sin(PI * t), -cos(PI * t)]
      return [1 + 0.35 * cos(turn * t), 0.35 * sin(turn * t)]
    })
    const shape = group(),
      outline = group(reference)
    shape.add(features, outline)
    const surface = mesh(
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(...p)),
        180,
      ),
      solid(0x5a94ff, { transparent: true, opacity: 0.56, side: T.DoubleSide, depthWrite: false }),
      features,
    )
    const line = path(
      profile.map(([r, y]) => [0, y, r]),
      amber,
      outline,
      1,
    )
    for (let j = 0; j < profile.length; j += 9) {
      let [r, y] = profile[j]
      path(
        linePoints(180, (t) => [sin(t * turn) * r, y, cos(t * turn) * r]),
        mint,
        outline,
        0.65,
      )
    }
    const text = tag('', [0, -1.77, 0], root, 'data')
    path(
      [
        [0, -2.35, 0],
        [0, 2.35, 0],
      ],
      ice,
      root,
      0.7,
      0.06,
    )
    frame(5.85, 6.7)
    run = (p, v) => {
      shape.rotation.x = 0.28
      shape.scale.set(v, i === 2 || i === 3 ? v : 1, v)
      let fraction = Math.min(p * 1.15, 1),
        n = Math.floor(180 * fraction)
      surface.geometry.setDrawRange(0, n * 72 * 6)
      line.rotation.y = turn * fraction
      outline.children.slice(1).forEach((m) => m.geometry.setDrawRange(0, n + 1))
      text.el.textContent = `r = ${v.toFixed(1)}   ·   已旋转 ${Math.round(fraction * 360)}°`
      text.pin.position.y = -Math.max(1.55, bounds[1] * v + 0.37)
    }
  } else if (id === 'english') {
    const ball = sphere(0.44, blue),
      cube = () => mesh(new T.BoxGeometry(1.1, 1.1, 1.1), solid(amber)),
      c = cube(),
      b = i === 2 ? cube() : null
    const edges = mesh(
      new T.BoxGeometry(1.22, 1.22, 1.22),
      new T.MeshBasicMaterial({ color: 0xffe5bb, wireframe: true, transparent: true, opacity: 0.4 }),
      features,
    )
    tag(
      [
        'The ball is above the cube.',
        'The ball is below the cube.',
        'The ball is between the cubes.',
        'The ball moves around the cube.',
      ][i],
      [0, -2.04, 0],
      root,
      'data',
    )
    const track = path(
      i === 3
        ? linePoints(90, (t) => [sin(t * turn), 0, cos(t * turn)])
        : i === 2
          ? [
              [-1, 0, 0],
              [1, 0, 0],
            ]
          : [
              [0, -1, 0],
              [0, 1, 0],
            ],
      ice,
      reference,
      0.8,
      0.06,
    )
    plane(-1.8)
    frame(5.88, 7.6)
    run = (p, v) => {
      c.rotation.set(0.26, p * turn * 0.25, 0)
      track.scale.setScalar(v)
      edges.rotation.copy(c.rotation)
      if (i === 2) {
        c.position.x = -v
        b.position.x = v
        b.rotation.copy(c.rotation)
        ball.position.x = 0.15 * sin(p * turn)
      } else if (i === 3) {
        ball.position.set(v * sin(turn * p), 0.35 * v * cos(turn * p), 0.94 * v * cos(turn * p))
        track.rotation.x = -0.36
      } else {
        c.position.y = ((i ? 1 : -1) * v) / 2
        ball.position.y = -c.position.y + 0.06 * sin(turn * p * 2)
      }
      edges.position.copy(c.position)
    }
  }
  return (p, st) => {
    reference.visible = st.layers[1]
    features.visible = st.layers[2]
    for (let t of tags) t.show = st.layers[0]
    run(p, st.param)
  }
}

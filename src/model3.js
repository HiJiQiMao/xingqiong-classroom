import { splitRects, pointerSession } from './library/view-geometry.js'
import { createRenderer } from './webgl.js'
import { newModels } from './apparatus.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { solve, fixed, stations } from './physics3.js'
const metal = 0x7796bd,
  dark = 0x213756,
  body = 0x364f78,
  blue = 0x448bff,
  gold = 0xffab26,
  teal = 0x36e0be,
  white = 0xdaecff,
  black = 0x0b1529
const V = (...args) => new T.Vector3(...args),
  tau = Math.PI * 2
const clamp = T.MathUtils.clamp
export function makeModel(host, onSlide, saveView, studio, shared = null) {
  // In a paired experiment only the first apparatus owns a drawing buffer,
  // event surface, texture cache and environment. The second owns a scene.
  let peer=null,buildingPair=false, otherTime=0, offsetX=0,offsetY=0
  const renderer = shared?.renderer || createRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  let density = Math.min(2, devicePixelRatio),
    lastShape = '',
    lastFrame = '',
    disposed = false
  const canvas = shared ? document.createElement('div') : renderer.domElement
  canvas.setAttribute('aria-label', '三维实验装置，可拖动金色部件、转动视角或滚轮缩放')
  if(!shared){host.prepend(canvas);canvas.dataset.views='1'}
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-4, 4, 2, -2, 0.1, 100),
    model = new T.Group()
  cam.position.z = 18
  scene.add(model)
  let releaseLight
  if (studio) {
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = .983
    try {
      scene.environment = shared?.environment || studio.daylight(renderer)
      releaseLight = studio.placeLights(renderer,scene,model,{group:'physics'})
    } catch(error) {
      if(!shared){
        studio.releaseDaylight(scene.environment)
        canvas.remove();renderer.dispose();renderer.forceContextLoss()
      }
      throw error
    }
  } else scene.add(new T.HemisphereLight(0xf4faff, 0x7794d2, 1.65))
  if (!studio) for (const [color, intensity, a] of [
    [0xfff5e4, 2.65, [-3, 6, 4]],
    [0x69a9ff, 3.2, [4, 3, -4]],
    [0x72d7ff, 1.1, [-6, 1, -3]],
  ]) {
    const l = new T.DirectionalLight(color, intensity)
    l.position.set(...a)
    scene.add(l)
  }
  let pins = [],
    grips = [],
    matCache = new Map(),
    run = () => {},
    adjust,
    light,
    id,
    worldW,
    worldH,
    pose,
    drag,
    prevSize = '',
    view = 4,
    w = 1,
    h = 1,
    values,
    progress = 0,
    show = true
  const group = (p = model) => {
    let g = new T.Group()
    p.add(g)
    return g
  }
  // A local environment is available in the full studio. Standalone lesson exports retain their lighter palette.
  const finish=new Map([[metal,[0xd4deec,.86,.239]],[body,[0x2565b5,.513,.245]],[dark,[0x26374d,.674,.282]],[gold,[0xf2af43,.861,.194]],[blue,[0x0759de,.353,.203]],[teal,[0x05a799,.357,.218]],[white,[0xd7e1ed,.64,.285]],[black,[0x111e2c,.112,.445]],[0x98b0d1,[0xe0e9f7,.822,.203]],[0xffad37,[0xebae56,.827,.21]]])
  function material(c) {
    if (c.isMaterial) return c
    if (!matCache.has(c)) {
      const [color,metalness,roughness]=studio && finish.get(c)||[c,c===metal?.65:.22,.33]
      matCache.set(c,new T.MeshStandardMaterial({color,metalness,roughness}))
    }
    return matCache.get(c)
  }
  function mesh(geo, c, p, pos) {
    let m = new T.Mesh(geo, material(c))
    if(studio&&m.material.isMeshStandardMaterial&&!m.material.transparent) m.castShadow=m.receiveShadow=true
    p.add(m)
    m.position.set(...pos)
    return m
  }
  const box = (size, pos, c, p = model, r = 0) =>
    mesh(r ? new RoundedBoxGeometry(...size, 2, r) : new T.BoxGeometry(...size), c, p, pos)
  const cyl = (r, length, pos, c, p = model, axis = 'y', sides = 28) => {
    let m = mesh(new T.CylinderGeometry(r, r, length, sides), c, p, pos)
    if (axis === 'z') m.rotation.x = Math.PI / 2
    if (axis === 'x') m.rotation.z = Math.PI / 2
    return m
  }
  const ball = (r, pos, c, p = model) => mesh(new T.SphereGeometry(r, 36, 24), c, p, pos)
  const lit = (c) => new T.MeshBasicMaterial({ color: c, toneMapped:false })
  function line(points, c, p = model, dash = false, opacity = 0.95) {
    let attrs = { color: c, toneMapped:false,opacity, transparent: true, depthWrite: false }
    let m = new T.Line(
      new T.BufferGeometry().setFromPoints(points.map((a) => V(...a))),
      dash
        ? new T.LineDashedMaterial({ ...attrs, dashSize: 0.055, gapSize: 0.055 })
        : new T.LineBasicMaterial(attrs),
    )
    if (dash) m.computeLineDistances()
    p.add(m)
    return m
  }
  // Keep geometry and GPU buffers alive while a slider moves. Preserve every trajectory sample.
  function updateCurve(curve, point) {
    const { position, lineDistance } = curve.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = point(i)
      position.setXYZ(i, x, y, z)
      if (lineDistance && i) {
        const dx = x - position.getX(i-1), dy = y - position.getY(i-1), dz = z - position.getZ(i-1)
        lineDistance.setX(i, lineDistance.getX(i-1) + Math.hypot(dx, dy, dz))
      }
    }
    position.needsUpdate = true
    if (lineDistance) lineDistance.needsUpdate = true
    curve.geometry.computeBoundingSphere()
  }
  function tag(p, xyz, text, cls = '', essential = false) {
    const anchor = group(p)
    anchor.position.set(...xyz)
    const element = document.createElement('span')
    element.className = 'pPin ' + cls
    element.textContent = text
    element.dataset.half=shared?'b':'a'
    host.appendChild(element)
    const row = { anchor, element, essential }
    pins.push(row)
    return row
  }
  function grip(p, key, pos, axis, scale, direction) {
    let anchor = group(p)
    anchor.position.set(...pos)
    grips.push({ anchor, key, axis, scale, direction })
    return anchor
  }
  const foot = (x, y, z, p = model) => {
    cyl(0.16, 0.09, [x, y, z], black, p)
    cyl(0.12, 0.09, [x, y + 0.055, z], metal, p)
  }
  function table(width, z = 1.6) {
    const beam = group()
    if(studio){
      const disk=mesh(new T.PlaneGeometry(width*1.36,z*2.3),new T.ShadowMaterial({opacity:.132,color:0x233f62,depthWrite:false,side:T.DoubleSide}),beam,[0,-1.718,0])
      disk.rotation.x=-Math.PI/2;disk.receiveShadow=true
    }
    for (const x of [-width / 2 + 0.36, width / 2 - 0.36])
      for (const a of [-z / 2 + 0.2, z / 2 - 0.2]) foot(x, -1.67, a, beam)
    box([width, 0.19, z], [0, -1.51, 0], studio?metal:dark, beam, 0.055)
    box([width - 0.05, 0.055, z - 0.05], [0, -1.392, 0], studio?0xe2ebf7:body, beam, 0.024)
    box([width - 0.22, 0.028, 0.016], [0, -1.51, z / 2], studio?dark:metal, beam)
    box([width * 0.32, 0.029, 0.022], [-width * 0.29, -1.51, z / 2 + 0.005], lit(studio?0x0066ed:teal), beam)
    for (const x of [-1, 1])
      for (const a of [-1, 1])
        cyl(0.045, 0.02, [x * (width / 2 - 0.15), -1.356, a * (z / 2 - 0.13)], metal, beam)
    return beam
  }
  function projectile(v) {
    let total = solve(id, v)
    const lengthFor = (distance) => Math.max(5, Math.ceil(distance + 0.22)),
      len = lengthFor(total.a),
      x0 = -(len - 0.54) / 2,
      y0 = -1.245,
      z = 0.16
    worldW = len + 2.25
    worldH = 4.94
    table(len + 1.42, 1.92)
    for (let j = 0; j <= 10 * len; j++) {
      const X = x0 + j * 0.1
      line(
        [
          [X, -1.35, 0.86],
          [X, -1.35, j % 10 === 0 ? 0.46 : j % 5 === 0 ? 0.58 : 0.72],
        ],
        studio ? (j%10===0?black:0x587394) : j % 10 === 0 ? white : metal,
      )
      if (!(j % 10)) tag(model, [X, -1.72, 1], j === 10 * len ? `${len} m` : `${j / 10}`, 'scale')
    }
    box([len, 0.026, 0.47], [x0 + len / 2, -1.35, z], 0x122643)
    for (const a of [-0.1, 0.42]) box([len, 0.034, 0.036], [x0 + len / 2, -1.32, a], metal)
    const mast = x0 - 0.58
    box([0.7, 0.13, 1.32], [mast, -1.3, -0.06], body, model, 0.045)
    box([0.24, 3.55, 0.42], [mast, 0.42, -0.24], metal, model, 0.035)
    box([0.12, 3.42, 0.045], [mast, 0.4, 0.009], black)
    for (const a of [-0.17, 0.17]) cyl(0.042, 3.4, [mast + a, 0.38, -0.19], white)
    box([0.55, 0.16, 0.65], [mast, 2.13, -0.2], body, model, 0.045)
    box([0.29, 0.045, 0.035], [mast, 2.13, 0.136], lit(teal))
    for (let i = 0; i < 32; i++)
      line(
        [
          [mast - 0.107, y0 + i / 10, 0.045],
          [mast + (i % 5 ? 0.015 : 0.095), y0 + i / 10, 0.045],
        ],
        white,
      )
    const carriage = group()
    carriage.position.set(mast, y0 + v.h, 0)
    box([0.43, 0.36, 0.68], [0, 0, -0.2], gold, carriage, 0.06)
    cyl(0.113, 0.13, [0, 0, 0.2], dark, carriage, 'z')
    cyl(0.061, 0.15, [0, 0, 0.24], lit(gold), carriage, 'z')
    box([0.69, 0.11, 1.33], [0.17, -0.16, -0.225], metal, carriage, 0.035)
    for (let f = 0; f < 4; f++)
      cyl(0.136, 0.066, [0.08 + f * 0.092, 0, z], f % 2 ? gold : dark, carriage, 'x')
    grip(carriage, 'h', [0.02, 0, 0.22], 'y', 1)
    const elevation = tag(carriage, [-0.04, 0.41, 0.1], `↑ ${fixed(v.h, 1)} m`, 'amber')
    const origin = [x0, y0 + v.h, z],
      orb = ball(0.112, origin, gold),
      drop = ball(0.11, [x0, y0 + v.h, -0.74], blue)
    const at = (t) => [x0 + v.v * t, y0 + v.h - 0.5 * v.g * t * t, z]
    const guide = group()
    const fallPath = line(
      [
        [x0, y0, -0.74],
        [x0, y0 + v.h, -0.74],
      ],
      0x79c8ff,
      guide,
      true,
    )
    const marks = []
    for (let i = 0; i < 9; i++) {
      const t = (i * total.b) / 8,
        y = at(t)[1]
      const vertical = ball(0.034, [x0, y, -0.74], lit(0x62aeff), guide)
      const moving = ball(0.04, at(t), lit(0xffce72), guide)
      const connector = i % 2 === 0 && line([[x0, y, -0.74], at(t)], 0x86bdeb, guide, true, 0.34)
      marks.push({vertical, moving, connector})
    }
    const path = line(
      Array.from({ length: 81 }, (_, i) => at((i * total.b) / 80)),
      0xffc676,
      guide,
      false,
      0.85,
    )
    for (const r of [0.28, 0.18, 0.08]) {
      let ring = mesh(new T.TorusGeometry(r, 0.022, 8, 48), lit(teal), model, [x0 + 3, -1.318, z])
      ring.rotation.x = -Math.PI / 2
    }
    const target = tag(model, [x0 + 3, -0.77, -0.34], '◎  3 m 靶心', 'mint')
    const arrow = group()
    arrow.position.set(...origin)
    const size = 0.36 + v.v * 0.25
    const shaft = box([size, 0.03, 0.035], [size / 2, 0, 0], lit(gold), arrow)
    const head = mesh(new T.ConeGeometry(0.095, 0.23, 22), lit(gold), arrow, [size, 0, 0])
    head.rotation.z = -Math.PI / 2
    const speed = tag(arrow, [size + 0.78, 0.12, 0.04], fixed(v.v, 1) + ' m/s', 'amber')
    const spot = cyl(0.145, 0.028, [x0 + total.a, -1.314, z], lit(gold))
    const pin = tag(model, [x0 + total.a, -0.72, z], '', 'amber')
    const landing = tag(model, [x0 + 0.15, -0.83, -0.74], '自由落体', 'blue')
    adjust = (next) => {
      const solved = solve(id, next)
      if (lengthFor(solved.a) !== len) return false
      total = solved
      v = next
      carriage.position.y = arrow.position.y = y0 + v.h
      elevation.element.textContent = `↑ ${fixed(v.h, 1)} m`
      updateCurve(fallPath, i => [x0, y0 + i * v.h, -0.74])
      updateCurve(path, i => at(i * total.b / 80))
      marks.forEach(({vertical, moving, connector}, i) => {
        const end = at(i * total.b / 8)
        vertical.position.y = end[1]
        moving.position.set(...end)
        if (connector) updateCurve(connector, j => j ? end : [x0, end[1], -0.74])
      })
      const s = 0.36 + v.v * 0.25
      shaft.position.x = s / 2
      shaft.scale.x = s / size
      head.position.x = s
      speed.anchor.position.x = s + 0.78
      speed.element.textContent = fixed(v.v, 1) + ' m/s'
      pin.anchor.position.x = spot.position.x = x0 + total.a
      return true
    }
    run = (p) => {
      orb.position.set(...at(p * total.b))
      drop.position.y = orb.position.y
      spot.visible = p === 1
      guide.visible = show
      arrow.visible = p === 0 && show
      target.anchor.visible = p !== 1
      pin.anchor.visible = p === 1
      if (p === 1)
        pin.element.textContent = (Math.abs(total.a - 3) <= 0.03 ? '命中  ' : '落点  ') + fixed(total.a) + ' m'
      landing.anchor.visible = p === 0
    }
  }
  function lever(v) {
    worldW = 8.25
    worldH = 4.6
    table(7.6)
    const ful = 0.38
    box([2.3, 0.16, 1.19], [0, -1.26, 0], metal, model, 0.05)
    for (const a of [-0.36, 0.36]) {
      const shape = new T.Shape()
      shape.moveTo(-0.88, -1.2)
      shape.lineTo(-0.16, ful + 0.055)
      shape.lineTo(0.16, ful + 0.055)
      shape.lineTo(0.88, -1.2)
      shape.closePath()
      mesh(
        new T.ExtrudeGeometry(shape, {
          depth: 0.1,
          bevelThickness: 0.025,
          bevelSize: 0.025,
          bevelSegments: 2,
        }),
        body,
        model,
        [0, 0, a - 0.05],
      )
    }
    for (let j = 0; j < 3; j++)
      cyl(0.07 + 0.035 * j, 0.045, [0, -0.17 - 0.35 * j, 0.43], dark, model, 'z')
    cyl(0.2, 1.06, [0, ful, 0], metal, model, 'z')
    cyl(0.155, 0.1, [0, ful, 0.546], dark, model, 'z')
    cyl(0.092, 0.1, [0, ful, 0.589], lit(teal), model, 'z')
    const beam = group()
    beam.position.y = ful
    box([7.18, 0.29, 0.42], [0, 0, 0], metal, beam, 0.037)
    box([7.09, 0.081, 0.432], [0, 0, 0], dark, beam)
    for (let j = -16; j <= 16; j++)
      if (j) {
        let x = 0.21 * j
        cyl(0.035, 0.45, [x, 0, 0], black, beam, 'z', 12)
        box([0.012, j % 2 ? 0.04 : 0.1, 0.01], [x, 0.097, 0.215], studio?black:white, beam)
        if (j % 4 === 0) tag(beam, [x, 0.35, -0.12], Math.abs(j / 2) + '', 'scale')
      }
    const ref = line(
      [
        [-3.8, ful, -0.4],
        [3.8, ful, -0.4],
      ],
      0x93d1ff,
      model,
      true,
      0.6,
    )
    const loads = [], sides = []
    for (const [s, k, force, c] of [
      [-1, 'a', 'left', blue],
      [1, 'b', 'right', gold],
    ]) {
      const arm = group(beam)
      const frame = group(arm)
      loads.push(frame)
      box([0.22, 0.41, 0.53], [0, 0, 0], c, arm, 0.037)
      cyl(0.07, 0.15, [0, 0, 0.28], dark, arm, 'z')
      cyl(0.041, 0.13, [0, 0, 0.328], lit(white), arm, 'z')
      cyl(0.021, 0.48, [0, -0.35, 0], studio?dark:white, frame)
      mesh(new T.TorusGeometry(0.086, 0.021, 8, 24), metal, frame, [0, -0.46, 0])
      cyl(0.254, 0.078, [0, -0.56, 0], dark, frame)
      const max = stations[id].variables.find(([key]) => key === force)[2][1]
      const plates = Array.from({length:max}, (_,j) => cyl(0.24, 0.07, [0, -0.64 - 0.078 * j, 0], c, frame))
      const cap = cyl(0.254, 0.058, [0, 0, 0], metal, frame)
      const weight = tag(frame, [s * 0.14, 0, 0.62], '', s === 1 ? 'amber' : 'blue')
      const distance = tag(frame, [0, 0.73, 0], '', s === 1 ? 'amber' : 'blue')
      sides.push(next => {
        const f = next[force], extent = 0.078 * f
        arm.position.x = s * 0.42 * next[k]
        plates.forEach((plate,j) => {plate.visible = j < f})
        cap.position.y = -0.635 - extent
        weight.anchor.position.y = -0.79 - extent
        weight.element.textContent = f + ' N'
        distance.element.textContent = next[k] + ' cm'
      })
      grip(arm, k, [0, 0, 0.3], 'x', s * 0.42)
      grip(frame, k, [0, -0.68, 0], 'x', s * 0.42)
    }
    let moments
    adjust = next => {
      sides.forEach(update => update(next))
      moments = solve(id, next)
      return true
    }
    adjust(v)
    run = (p) => {
      const {a, b} = moments
      const angle = clamp(((b - a) / Math.max(a, b)) * 0.34, -0.155, 0.155) * Math.sin((p * Math.PI) / 2)
      beam.rotation.z = angle
      for (let g of loads) g.rotation.z = -angle
      ref.visible = show
    }
  }
  function pendulum(v) {
    worldW = 6.95
    worldH = 4.83
    table(5.7, 1.85)
    const pivot = 1.84,
      L = v.length * 1.87,
      amp = (8 * Math.PI) / 180
    for (const x of [-2.32, 2.32]) {
      box([0.56, 0.18, 1.18], [x, -1.25, 0], body, model, 0.04)
      if(studio){for(const y of [-1.056,1.546]){cyl(.154,.162,[x,y,-.3],dark);cyl(.156,.03,[x,y+.052,-.3],metal)}}
      cyl(0.116, 3.26, [x, 0.34, -0.3], metal)
      cyl(0.09, 3.14, [x, 0.34, 0.16], studio?metal:body)
      for (let y of [-1.1, 1.69]) {
        box([0.36, 0.19, 0.84], [x, y, -0.08], x < 0 || studio ? blue : teal, model, 0.045)
        cyl(0.06, 0.08, [x, y, 0.37], metal, model, 'z')
      }
    }
    box([5.26, 0.28, 0.68], [0, 1.95, -0.06], studio?metal:body, model, 0.06)
    box([4.84, 0.055, 0.035], [0, 1.96, 0.287], studio?dark:metal)
    box([0.49, 0.38, 0.71], [0, pivot, 0], gold, model, 0.045)
    cyl(0.13, 0.2, [0, pivot, 0.35], dark, model, 'z')
    cyl(0.069, 0.2, [0, pivot, 0.38], metal, model, 'z')
    const guides = group()
    line(
      [
        [0, pivot, 0.25],
        [0, -1.28, 0.25],
      ],
      white,
      guides,
      true,
      0.5,
    )
    const bob = group()
    bob.position.set(0, pivot, 0.36)
    const string = cyl(0.014, L, [0, -L / 2, 0], studio?dark:white, bob)
    const r = 0.129 + 0.00017 * v.mass
    const load = group(bob)
    load.position.y = -L
    ball(r, [0, 0, 0], gold, load)
    if(studio){cyl(.066,.044,[0,r-.005,0],dark,load);cyl(.059,.019,[0,r+.043,0],gold,load)}
    cyl(0.045, 0.09, [0, r, 0], metal, load)
    mesh(new T.TorusGeometry(r + 0.009, 0.012, 10, 32), studio?metal:lit(0xffebaa), load, [0, 0, 0]).rotation.x = Math.PI / 2
    grip(load, 'length', [0, 0, 0], 'y', -1.87)
    tag(load, [0, -0.36, 0.38], v.mass + ' g', 'amber')
    const arc = (a, length = L) => [Math.sin(a) * length, pivot - length * Math.cos(a), 0.34]
    const sweep = line(
      Array.from({ length: 81 }, (_, j) => arc(amp * (j / 40 - 1))),
      0x6bd8ff,
      guides,
    )
    const release = line([[0, pivot, 0.36], arc(-amp)], 0x65b8ff, guides, true)
    for (let j = 0; j <= 30; j++) {
      let y = pivot - j * 0.0935
      line(
        [
          [-1.44, y, 0.12],
          [j % 5 === 0 ? -1.15 : -1.31, y, 0.12],
        ],
        j % 5 === 0 ? white : metal,
        guides,
      )
      if (j % 5 === 0) tag(model, [-1.75, y, 0.12], fixed(j * 0.05, 2), 'scale')
    }
    const level = line(
      [
        [-1.5, pivot - L, 0.12],
        [0.02, pivot - L, 0.12],
      ],
      teal,
      guides,
      true,
    )
    const measure = tag(model, [1.26, pivot - L * 0.5, 0.36], fixed(v.length) + ' m', 'mint')
    const mass = v.mass
    adjust = next => {
      if (next.mass !== mass) return false
      const length = next.length * 1.87
      string.scale.y = length / L
      string.position.y = -length / 2
      load.position.y = -length
      level.position.y = L - length
      measure.anchor.position.y = pivot - length / 2
      measure.element.textContent = fixed(next.length) + ' m'
      updateCurve(sweep, j => arc(amp * (j / 40 - 1), length))
      updateCurve(release, i => i ? arc(-amp, length) : [0, pivot, 0.36])
      return true
    }
    if(studio){
      box([.285,1.674,.082],[1.35,.259,.017],metal,model,.037)
      box([.23,1.616,.048],[1.35,.26,.071],dark,model,.023)
      box([.086,3.093,.091],[1.35,.237,-.063],metal,model,.019)
      box([.456,.071,.381],[1.35,-1.291,0],dark,model,.02)
      for(let j=0;j<5;j++)cyl(.088,.017,[1.35,.93-.33*j,.092],metal,model,'z')
    }
    const LEDs = Array.from({ length: 5 }, (_, i) =>
      cyl(0.076, 0.05, [1.35, 0.93 - 0.33 * i, 0.09], dark, model, 'z'),
    )
    const active = material(teal),
      inactive = material(studio?black:dark)
    run = (p) => {
      bob.rotation.z = -amp * Math.cos(tau * 5 * p)
      guides.visible = show
      LEDs.forEach((m, j) => (m.material = p * 5 >= j + 1 ? active : inactive))
    }
  }
  function disposeParts() {
    const trash = new Set(matCache.values())
    model.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
      if (o.geometry) trash.add(o.geometry)
      if (o.material) trash.add(o.material)
    })
    trash.forEach((o) => o.dispose())
    model.clear()
    for (const t of pins) t.element.remove()
    pins = []
    grips = []
    matCache.clear()
  }
  const projected = V(), normal = V(), rotation = new T.Euler()
  function projectNode(o) {
    // The renderer has already updated every anchor's world matrix.
    const v = projected.setFromMatrixPosition(o.matrixWorld).project(cam)
    return [((v.x + 1) * w) / 2, ((1 - v.y) * h) / 2]
  }
  function render(p = progress, g = show) {
    progress = p
    show = g
    if (disposed || !id || !host.clientWidth || !host.clientHeight) return
    const width=host.clientWidth,height=host.clientHeight,split=!!(peer||shared)
    const box=splitRects(width,height,split)[shared?1:0]
    w=box.width;h=box.height;offsetX=box.x;offsetY=box.y
    if(!w||!h)return
    const size = width+'x'+height+'@'+density+(split?'x2':'')
    const key = [size, p, g, pose.rx, pose.ry, pose.zoom].join('|')
    if (lastFrame === key) {if(!buildingPair)peer?.render(otherTime,g);return}
    lastFrame = key
    if (prevSize !== size) {
      if(!shared)renderer.setDrawingBufferSize(width, height, density)
      if(peer)host.classList.toggle('rigPortrait',!!splitRects(width,height,true)[1].y)
      prevSize = size
    }
    let fitH = worldH
    if (id === 'planets') {
      const tilt = (values.inclination * Math.PI) / 180
      normal.set(-Math.sin(tilt), Math.cos(tilt), 0).applyEuler(rotation.set(pose.rx, pose.ry, 0))
      fitH = Math.max(4.45, (worldW - 1.36) * Math.sqrt(Math.max(0, 1 - normal.y ** 2)) + 1.04)
    }
    view = Math.max(fitH, (worldW * h) / w) / pose.zoom
    const left = (-view * w) / h / 2
    if (cam.left !== left || cam.top !== view / 2) {
      cam.left = left
      cam.right = -left
      cam.top = view / 2
      cam.bottom = -cam.top
      cam.updateProjectionMatrix()
    }
    model.position.y = id === 'projectile' ? -0.18 : id === 'pendulum' ? -0.1 : 0
    model.rotation.set(pose.rx, pose.ry, 0)
    run(p)
    if(split){
      renderer.setScissorTest(true)
      renderer.setViewport(offsetX,height-h-offsetY,w,h)
      renderer.setScissor(offsetX,height-h-offsetY,w,h)
    }
    try{renderer.render(scene,cam)}
    finally{if(split){renderer.setScissorTest(false);renderer.setViewport(0,0,width,height)}}
    for (const { anchor, element, essential } of pins) {
      const [a, b] = projectNode(anchor)
      let active = true
      for (let z = anchor; z; z = z.parent) if (!z.visible) active = false
      const hidden =
        !active ||
        !element.textContent ||
        (!show && !essential) ||
        a < 7 ||
        a > w - 7 ||
        b < 6 ||
        b > h - 6 ||
        (w < 530 &&
          element.classList.contains('scale') &&
          id === 'pendulum' &&
          +element.textContent % 0.5 !== 0)
      if (element.hidden !== hidden) element.hidden = hidden
      if (hidden) continue
      // Keep the satellite callout clear of display controls on short screens.
      const byControls = id==='planets' && a>w-205 && b<60 && w>470 && element.classList.contains('craft')
      element.style.left = offsetX+(byControls ? a-114 : clamp(a, 30, w - 30)) + 'px'
      element.style.top = offsetY+b + 'px'
    }
    if(!buildingPair)peer?.render(otherTime,g)
  }
  const textures = shared?.textures || new Map()
  function compare(on){
    if(shared||disposed||!!peer===on)return
    pointers.clear();drag=null
    if(on){
      peer=makeModel(host,onSlide,saveView,studio,{renderer,environment:scene.environment,textures,invalidate})
    }else{
      peer.dispose();peer=null;host.classList.remove('rigPortrait');renderer.renderLists.dispose()
    }
    lastFrame=prevSize='';canvas.dataset.views=on?'2':'1'
  }
  function both(which,values,camera,a,b,g){
    if(!peer)compare(true)
    otherTime=b
    buildingPair=true
    try{
      build(which,values[0],camera,a,g)
      peer.build(which,values[1],camera,b,g)
    }finally{buildingPair=false}
  }
  function invalidate() {
    if (disposed) return
    lastFrame = ''
    peer?.dirty()
    scheduleView()
  }
  canvas.addEventListener('webglcontextrestored', invalidate)
  function texture(name) {
    if (!textures.has(name)) {
      const map = new T.TextureLoader().load(window.textures?.[name] || './assets/' + name, shared?.invalidate||invalidate)
      map.wrapS = T.RepeatWrapping
      textures.set(name, map)
    }
    return textures.get(name)
  }
  const extra = newModels({
    model,
    group,
    box,
    mesh,
    ball,
    cyl,
    tag,
    grip,
    line,
    lit,
    texture,
    light: () => light,
    studio:!!studio,
    fit(width, height) {
      worldW = width
      worldH = height
    },
  })
  function build(which, v, orient, p, g, reference) {
    if (disposed) return
    const isLight = !!host.closest('.paperScene')
    // Values may be edited in place. Keep a scalar snapshot, not a reference to the slider object.
    const shape = [which, isLight, reference, ...stations[which].variables.map(([k]) => v[k])].join('|')
    if (shape === lastShape) {
      values = v
      pose = orient
      render(p, g)
      return
    }
    lastShape = shape
    lastFrame = ''
    if (which === id && light === isLight && adjust?.(v, reference)) {
      values = v
      pose = orient
      render(p, g)
      return
    }
    light = isLight
    adjust = null
    disposeParts()
    values = v
    id = which
    pose = orient
    if (Object.hasOwn(extra, which)) {
      const update = extra[which](v, reference)
      adjust = update.adjust
      run = (p) => update(p, show)
    } else {
      const classic = { projectile, lever, pendulum }
      classic[which](v)
    }
    render(p, g)
  }
  function position(e) {
    let r = canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  function nearest(x, y) {
    if(peer)return {d:Infinity,scale:0}
    let match, distance = Infinity
    for (const grip of grips) {
      const [i, j] = projectNode(grip.anchor)
      const d = (i-x) ** 2 + (j-y) ** 2
      if (d < distance) {
        match = grip
        distance = d
      }
    }
    return { ...match, d: Math.sqrt(distance) }
  }
  const pointers=pointerSession()
  canvas.onpointerdown = (e) => {
    if (disposed||!id||e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    if(!pointers.down(e.pointerId,e.clientX,e.clientY)){drag=null;return}
    const [x, y] = position(e),
      a = nearest(x, y)
    const unit = (a.direction ? a.direction() : V(a.axis === 'x' ? 1 : 0, a.axis === 'y' ? 1 : 0, 0))
      .multiplyScalar(a.scale)
      .applyQuaternion(model.quaternion)
    const dx = (unit.x * h) / view,
      dy = (-unit.y * h) / view
    drag = {
      pid: e.pointerId,
      x,
      y,
      dx,
      dy,
      base: values[a.key],
      key: a.d < Math.min(47, Math.max(25, h * 0.1)) && Math.hypot(dx, dy) > 0.01 ? a.key : null,
      ...pose,
    }
  }
  let viewFrame = 0,
    savePose = false
  function scheduleView(save = false) {
    if (disposed) return
    savePose ||= save
    if (!viewFrame)
      viewFrame = requestAnimationFrame(() => {
        viewFrame = 0
        if (host.clientWidth) render()
        if (savePose) saveView()
        savePose = false
      })
  }
  canvas.onpointermove = (e) => {
    if(disposed||!id)return
    const action=pointers.move(e.pointerId,e.clientX,e.clientY,e.pointerType==='touch'?6:2)
    if(action.type==='pinch'){
      pose.zoom=clamp(pose.zoom*action.ratio,.72,1.7);scheduleView(true);return
    }
    if(action.type==='ignore')return
    const [x, y] = position(e)
    if (!drag) {
      canvas.style.cursor = nearest(x, y).d < 36 ? 'move' : 'grab'
      return
    }
    if (drag.pid !== e.pointerId) return
    const { dx, dy, key } = drag
    if (key) {
      const value = drag.base + ((x - drag.x) * dx + (y - drag.y) * dy) / (dx * dx + dy * dy)
      const [lo, hi, step] = stations[id].variables.find((a) => a[0] === key)[2]
      onSlide(key, +clamp(lo + Math.round((value - lo) / step) * step, lo, hi).toFixed(3))
    } else {
      pose.ry = drag.ry + (x - drag.x) * 0.006
      pose.rx = clamp(drag.rx + (y - drag.y) * 0.005, -1.18, 1.43)
      scheduleView()
    }
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = e => {
    const released=pointers.up(e.pointerId)
    if(!released||disposed)return
    drag=null
    if(released.last)saveView()
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    pose.zoom = clamp(pose.zoom * Math.exp(-e.deltaY * 0.001), 0.72, 1.7)
    scheduleView(true)
  }
  const observer = new ResizeObserver(() => render())
  if(!shared)observer.observe(host)
  return {
    compare,both,pairProgress(a,b){otherTime=b;render(a,true)},dirty(){lastFrame=''},
    build,
    render,
    canvas,
    setDensity(value) {
      if (density === value) return
      density = value
      render()
    },
    dispose() {
      if(disposed)return
      disposed = true
      peer?.dispose();peer=null
      pointers.clear();drag=null
      canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null
      canvas.onlostpointercapture=canvas.onwheel=canvas.onkeydown=null
      cancelAnimationFrame(viewFrame)
      canvas.removeEventListener('webglcontextrestored', invalidate)
      observer.disconnect()
      disposeParts()
      releaseLight?.()
      if(shared){scene.environment=null;scene.clear();return}
      textures.forEach((t) => t.dispose())
      if(studio?.releaseDaylight)studio.releaseDaylight(scene.environment)
      else scene.environment?.dispose()
      scene.environment=null;scene.clear()
      renderer.dispose()
      if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
      canvas.remove();canvas.width=canvas.height=1
    },
  }
}

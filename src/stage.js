import { createRenderer } from './webgl.js'
import * as T from 'three'
import { astronomy } from './space.js'
import { laboratory } from './lab.js'

const textureCache = new Map()
const loader = new T.TextureLoader()
function texture(key, changed) {
  const file = key + '.jpg'
  if (!textureCache.has(key)) {
    const map = loader.load(window.textures?.[file] || './assets/' + file, changed)
    map.anisotropy = 4
    map.wrapS = T.RepeatWrapping
    textureCache.set(key, map)
  }
  return textureCache.get(key)
}
const v3 = (p) => new T.Vector3(...p)
export function createStage(node, state, changed) {
  const renderer = createRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0, 0)
  node.prepend(renderer.domElement)
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 1.6, -1.6, 0.1, 90)
  camera.position.z = 15
  const root = new T.Group()
  scene.add(root)
  const light = new T.DirectionalLight(0xcce3ff, 3.2),
    rim = new T.DirectionalLight(0x7164ff, 4.5)
  light.position.set(-4, 6, 5)
  rim.position.set(3, 2, -4)
  scene.add(light, rim, new T.HemisphereLight(0xf7faff, 0x817ab8, 1.85))
  const world = node.closest('#world')
  const sideSun = world?.querySelector('.sunbeam')
  const hud = node.querySelector('.labels')
  const labels = []
  let draw = () => {},
    W = 1,
    H = 1,
    zoom = 1,
    rx = 0,
    ry = 0,
    base = 3.18,
    extent = 3.5,
    density = 0,
    lastFrame = ''
  function resize() {
    const w = node.clientWidth, h = node.clientHeight, dpr = Math.min(2, devicePixelRatio)
    if (!w || !h || renderer.domElement.hidden) return
    // setSize reassigns canvas.width and height even if unchanged. Camera zoom only needs a new matrix.
    if (w !== W || h !== H || density !== dpr) {
      W = w
      H = h
      density = dpr
      renderer.setDrawingBufferSize(W, H, density)
      lastFrame = ''
    }
    let view = Math.max(base, (extent * H) / W) / zoom
    camera.left = (-view * W) / H / 2
    camera.right = -camera.left
    camera.top = view / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  function repaint() {
    lastFrame = ''
    changed()
  }
  const checkSize = () => {
    if (renderer.domElement.hidden) return
    resize()
    if (!lastFrame) changed()
  }
  new ResizeObserver(checkSize).observe(node)
  window.addEventListener('resize', checkSize)
  renderer.domElement.addEventListener('webglcontextrestored', repaint)
  function group(parent = root) {
    let g = new T.Group()
    parent.add(g)
    return g
  }
  function mesh(geo, material, parent = root) {
    let m = new T.Mesh(geo, material)
    parent.add(m)
    return m
  }
  function solid(color, opts = {}) {
    return new T.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.13, ...opts })
  }
  function sphere(radius, color, parent = root, segs = 40) {
    return mesh(
      new T.SphereGeometry(radius, segs, segs / 1.5),
      color.isMaterial ? color : solid(color),
      parent,
    )
  }
  function path(points, color, parent = root, opacity = 0.8, dash = 0) {
    const mat = { color, transparent: true, opacity, depthWrite: false }
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints(points.map(v3)),
      dash
        ? new T.LineDashedMaterial({ ...mat, dashSize: dash, gapSize: dash * 0.72 })
        : new T.LineBasicMaterial(mat),
    )
    if (dash) line.computeLineDistances()
    parent.add(line)
    return line
  }
  function rod(start, end, r, color, parent = root) {
    let a = v3(start),
      b = v3(end),
      dir = b.clone().sub(a)
    let m = mesh(new T.CylinderGeometry(r, r, dir.length(), 12), solid(color), parent)
    m.position.copy(a).lerp(b, 0.5)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
    return m
  }
  function label(text, at, parent = root, style = '') {
    const pin = group(parent)
    pin.position.set(...at)
    const el = document.createElement('span')
    el.className = 'tag ' + style
    el.textContent = text
    hud.appendChild(el)
    const o = { pin, el, show: true }
    labels.push(o)
    return o
  }
  function build() {
    lastFrame = ''
    const disposed = new Set()
    root.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
      for (const r of [o.geometry, o.material])
        if (r && !disposed.has(r)) {
          disposed.add(r)
          r.dispose()
        }
    })
    root.clear()
    root.scale.setScalar(1)
    root.position.set(0, 0, 0)
    labels.length = 0
    hud.replaceChildren()
    const api = {
      root,
      group,
      mesh,
      solid,
      sphere,
      path,
      rod,
      label,
      texture: (key) => texture(key, repaint),
      hideSun(hidden) {
        if (sideSun && sideSun.hidden !== hidden) sideSun.hidden = hidden
      },
      frame: (h, w) => {
        base = h
        extent = w
      },
    }
    const cosmic = ['earth', 'planets'].includes(state.course.id)
    world?.classList.toggle('lab', !cosmic)
    draw = (cosmic ? astronomy : laboratory)(api, state)
    view('front')
    render()
  }
  function view(name) {
    if (name === 'in' || name === 'out')
      zoom = T.MathUtils.clamp(zoom * (name === 'in' ? 1.14 : 1 / 1.14), 0.56, 2.6)
    else {
      rx = name === 'north' ? Math.PI / 2 : name === 'south' ? -Math.PI / 2 : 0
      ry = name === 'east' ? -Math.PI / 2 : 0
      zoom = 1
    }
    resize()
  }
  const v = new T.Vector3()
  function render() {
    if (renderer.domElement.hidden) return
    const key = [state.progress, state.param, state.labels, ...state.layers, rx, ry, zoom].join('|')
    if (lastFrame === key) return
    lastFrame = key
    root.rotation.set(rx, ry, 0, 'XYZ')
    if (state.course.id === 'earth' && ![3, 4].includes(state.index) && Math.abs(rx) === Math.PI / 2) {
      root.rotateZ((state.param * Math.PI) / 180)
      root.rotateX(-0.13)
    }
    draw(state.progress, state, rx, ry)
    renderer.render(scene, camera)
    for (const { pin, el, show } of labels) {
      if (!show || !state.labels) {
        if (!el.hidden) el.hidden = true
        continue
      }
      v.setFromMatrixPosition(pin.matrixWorld).project(camera)
      const hidden = Math.abs(v.x) > 1.04 || Math.abs(v.y) > 1.04
      if (el.hidden !== hidden) el.hidden = hidden
      if (hidden) continue
      el.style.left = (v.x * 0.5 + 0.5) * W + 'px'
      el.style.top = (0.5 - v.y * 0.5) * H + 'px'
    }
  }
  const canvas = renderer.domElement,
    pointers = new Map()
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
    canvas.classList.add('dragging')
  }
  canvas.onlostpointercapture = (e) => {
    pointers.delete(e.pointerId)
    canvas.classList.remove('dragging')
  }
  canvas.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return
    const p = pointers.get(e.pointerId)
    pointers.set(e.pointerId, e)
    if (pointers.size === 2) {
      const second = [...pointers.values()].find((k) => k !== e),
        dist = (a) => Math.hypot(a.clientX - second.clientX, a.clientY - second.clientY)
      zoom = T.MathUtils.clamp((zoom * dist(e)) / Math.max(1, dist(p)), 0.56, 2.6)
      resize()
    } else {
      rx = T.MathUtils.clamp(rx + (e.clientY - p.clientY) * 0.007, -Math.PI * 0.53, Math.PI * 0.53)
      ry += (e.clientX - p.clientX) * 0.007
    }
    changed()
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      zoom = T.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.0016), 0.56, 2.6)
      resize()
      changed()
    },
    { passive: false },
  )
  function restore(pose) {
    if (!pose || ![pose.rx, pose.ry, pose.zoom].every(Number.isFinite)) return
    rx = pose.rx
    ry = pose.ry
    zoom = T.MathUtils.clamp(pose.zoom, 0.56, 2.6)
    resize()
    render()
  }
  return { build, view, render, canvas, pose: () => ({ rx, ry, zoom }), restore }
}

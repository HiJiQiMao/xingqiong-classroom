import { solutionBench } from './practical-solution.js'
import { flightBench } from './practical-flight.js'
import { acquireStudio } from './library/renderer-lease.js'
// All three practicals keep a 960 × 510 coordinate system for the interaction layer.
import { T, kit } from './library/rigs/kit.js'
import { molecularKit } from './practical-molecule.js'
const scenes = { molecules: molecularKit, projectile: flightBench, dilute: solutionBench }
export function practicalStage(host, id) {
  if (!scenes[id]) return null
  let shared
  try {
    shared = acquireStudio('practical')
  } catch {
    return null
  }
  if (!shared) return null
  const { renderer, environment:env } = shared
  const canvas = renderer.domElement,
    scene = new T.Scene(),
    root = new T.Group(),
    lab = kit(root)
  canvas.className='pa-webgl';canvas.setAttribute('aria-hidden','true')
  scene.add(root)
  scene.environment = env
  scene.environmentIntensity = 1.06
  scene.environmentRotation.y = -0.35
  const key = new T.DirectionalLight(0xfffaf1, 2.15),
    fill = new T.DirectionalLight(0x83baff, 2.72)
  key.position.set(-3, 6, 5)
  fill.position.set(4, 3, -5)
  scene.add(key, fill, new T.HemisphereLight(0xf1f8ff, 0x9bafcc, 0.52))
  let model
  try { model=scenes[id](lab) }
  catch { lab.dispose();shared.release(true);return null }
  let dead = false,
    sized = false
  const draw = () => {
    if (!dead) renderer.render(scene, model.camera)
  }
  function resize() {
    const density = Math.min(
      2.25,
      Math.max(
        0.82,
        Math.min(host.clientWidth / 960, host.clientHeight / 510) * Math.max(1.4, devicePixelRatio),
      ),
    )
    sized = true
    renderer.setSize(Math.round(960 * density), Math.round(510 * density), false)
    draw()
  }
  const observer = new ResizeObserver(resize)
  function dispose() {
    if (dead) return
    dead = true
    observer.disconnect()
    host.removeAttribute('data-model')
    canvas.removeEventListener('webglcontextlost', dispose)
    canvas.remove()
    model.dispose?.()
    lab.dispose()
    scene.environment=null;scene.clear();shared.release()
  }
  canvas.addEventListener('webglcontextlost', dispose, { once: true })
  observer.observe(host)
  return {
    dispose,
    redraw: draw,
    show(s, ...parameters) {
      if (dead) return
      const initial = !host.contains(canvas)
      if (initial) host.append(canvas)
      const value = model.update(s, ...parameters)
      host.dataset.model = id
      if (!sized) resize()
      else draw()
      return value
    },
    move(...args) {
      if (!dead && model.move) {
        model.move(...args)
        draw()
      }
    },
  }
}

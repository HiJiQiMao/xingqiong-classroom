import { createStage } from './stage.js'
import { paint } from './bench.js'

// Every tile borrows these two canvases. Neither has access to lesson progress or notes.
export function createCardPreview() {
  const state = { labels: false }
  const bench = document.createElement('canvas')
  const model = document.createElement('div')
  model.innerHTML = '<div class="labels" hidden></div>'
  for (const el of [model, bench]) {
    el.className = 'v11-frame'
    el.setAttribute('aria-hidden', 'true')
  }
  let stage, frame, timer, active
  function stop() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    model.remove()
    bench.remove()
    active?.querySelector('.v11-strip').replaceChildren()
    active = null
  }
  function start(tile, course, index) {
    if (!tile.isConnected || document.querySelector('dialog[open]')) return stop()
    const { id, instrument, controls, scenes } = course
    const [, min, max, step, initial] = controls
    const cosmic = id === 'earth' || id === 'planets'
    Object.assign(state, {
      course,
      index,
      progress: 0.03,
      param: id === 'planets' && !index ? 100 : initial,
      layers: [false, !cosmic, id !== 'molecules'],
    })
    tile.querySelector('.v11-art').prepend(instrument ? bench : model)
    if (!instrument) {
      if (!stage) {
        try {
          stage = createStage(model, state, () => {})
        } catch {
          // Retain the course artwork on computers without an available WebGL context.
          return stop()
        }
      }
      stage.build()
      if (index === 0 && ['pendulum', 'dna', 'molecules', 'earth'].includes(id)) {
        stage.restore({ rx: 0, ry: 0, zoom: id === 'pendulum' ? 1.55 : 1.16 })
      }
    }
    const bar = document.createElement('i')
    tile.querySelector('.v11-strip').append(bar)
    const start = performance.now()
    let last = -Infinity
    function tick(now) {
      if (!tile.isConnected || document.querySelector('dialog[open]')) return stop()
      frame = requestAnimationFrame(tick)
      if (now - last < 40) return
      last = now
      const t = (now - start) / 1000
      const speed = id === 'pendulum' ? 1 : 2
      state.progress = (0.03 + (t * speed) / course.seconds) % 1
      if (instrument) {
        const target = scenes[index].target ?? max
        const value = initial + ((target - initial) * (1 - Math.cos(t * 1.65))) / 2
        state.param = Math.max(min, Math.min(max, min + Math.round((value - min) / step) * step))
        paint(bench, state, true)
      } else stage.render()
      bar.style.transform = 'scaleX(' + state.progress + ')'
    }
    tick(start)
  }
  function over(event, courses) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tile = event.target.closest('.v11-card-launch')
    if (!tile || tile === active) return
    stop()
    active = tile
    const course = courses.get(tile.dataset.d10Course)
    const index =
      tile.dataset.previewScene ??
      { planets: 5, projectile: 2, waves: 3, solid: 2, english: 2 }[course.id] ??
      0
    timer = setTimeout(() => start(tile, course, Number(index)), 600)
  }
  function out(event) {
    if (active && !active.contains(event.relatedTarget)) stop()
  }
  return { over, out, stop }
}

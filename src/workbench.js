import { bindHandle } from './handle.js'
import { paint } from './bench.js'
import { quantize } from './measure.js'
const thumbnails = new Map()
export function cover(course, index) {
  const id = course.id + '-' + index
  if (!thumbnails.has(id)) {
    const preview = document.createElement('canvas')
    paint(
      preview,
      {
        course,
        index,
        param: course.scenes[index].target,
        labels: false,
        progress: 0.35,
        layers: [false, true, true],
      },
      true,
    )
    thumbnails.set(id, preview.toDataURL('image/png'))
  }
  return thumbnails.get(id)
}
export function createBench(el, state, change) {
  const canvas = document.createElement('canvas')
  canvas.id = 'bench'
  canvas.tabIndex = 0
  canvas.hidden = true
  canvas.setAttribute('role', 'slider')
  canvas.setAttribute('aria-orientation', 'vertical')
  canvas.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown')
  canvas.setAttribute('aria-label', '实验调节')
  el.prepend(canvas)
  let mapping = null
  function render() {
    mapping = paint(canvas, state)
    const value = String(state.param), text = value + state.course.controls[5]
    if (canvas.getAttribute('aria-valuenow') !== value) canvas.setAttribute('aria-valuenow', value)
    if (canvas.getAttribute('aria-valuetext') !== text) canvas.setAttribute('aria-valuetext', text)
  }
  function build() {
    const [name, min, max] = state.course.controls
    canvas.setAttribute('aria-label', name)
    canvas.setAttribute('aria-valuemin', min)
    canvas.setAttribute('aria-valuemax', max)
    el.closest('#world').classList.add('lab')
    el.querySelector('.labels').replaceChildren()
    document.querySelector('.sunbeam').hidden = true
    render()
  }
  const input = (n) => change(quantize(state.course, state.index, n))
  canvas.onkeydown = (e) => {
    const inc = { ArrowUp: 1, ArrowDown: -1 }[e.key]
    if (inc) {
      e.preventDefault()
      e.stopPropagation()
      input(state.param + inc * state.course.controls[3])
    }
  }
  bindHandle(canvas, () => mapping, () => state.param, input)
  return { build, render, canvas, view() {}, pose: () => null, restore() {} }
}

import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, model, demonstrate, settings } from '../src/explore-model.js'
import { drawLesson, pixelSize } from '../src/explore-art.js'

test('精品课在常用屏幕保持像素比，在超大屏幕限制画布尺寸', () => {
  assert.deepEqual(pixelSize(791, 458, 2), [1582, 916])
  assert.deepEqual(pixelSize(640, 480, 1.25), [800, 600])
  assert.deepEqual(pixelSize(360, 250, 3), [1080, 750])
  assert.deepEqual(pixelSize(12000, 3000, 2), [8192, 2048])
  assert.deepEqual(pixelSize(4096, 4096, 2), [4096, 4096])
})

test('讲解在两个滑块刻度之间平滑移动，终点与模型及原题刻度一致', () => {
  for (const [i, ch] of chapters.entries()) {
    for (const [j] of ch.steps.entries()) {
      const state = { i, j },
        snapped = { i, j }
      for (const ms of [0, 217, 1801, 4542, 8999, 9000, 10800]) {
        demonstrate(state, ms, true)
        demonstrate(snapped, ms)
        const [, lo, hi, step] = settings(i, j)[0]
        assert.ok(state.v[0] >= lo && state.v[0] <= hi)
        assert.ok(Math.abs(state.v[0] - snapped.v[0]) <= step / 2 + 0.00001)
        if (ms === 0 || ms >= 9000) assert.deepEqual(state.v, snapped.v)
        assert.ok(!/NaN|undefined/.test(JSON.stringify(model(i, j, state.v))))
      }
    }
  }
  const a = { i: 4, j: 0 },
    b = { i: 4, j: 0 }
  demonstrate(a, 1200, true)
  demonstrate(b, 1216, true)
  assert.ok(b.v[0] > a.v[0])
})

function layer() {
  const draws = { clear: 0 }
  const ctx = new Proxy(
    {
      clearRect() {
        draws.clear++
      },
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
      measureText: () => ({ width: 20 }),
    },
    { get: (obj, k) => obj[k] ?? (() => {}) },
  )
  return { clientWidth: 800, clientHeight: 420, getContext: () => ctx, draws }
}
test('移动读数点复用曲线背景，修改函数、相机、主题和尺寸则重绘', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'devicePixelRatio')
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'devicePixelRatio', original)
    else delete globalThis.devicePixelRatio
  })
  globalThis.devicePixelRatio = 2
  const canvas = layer(),
    back = (canvas.previousElementSibling = layer())
  const s = { i: 0, j: 0, v: [45, 1, 1, 0], view: 0, camera: 0, pitch: 0, yaw: 0 }
  const draw = (dark = false) => drawLesson(canvas, s, model(0, s.j, s.v), () => {}, dark)
  draw()
  for (let angle = 50; angle < 90; angle++) {
    s.v[0] = angle
    draw()
  }
  assert.equal(back.draws.clear, 1)
  assert.equal(canvas.draws.clear, 41)
  s.v[1] = 1.5
  draw()
  s.camera = 1
  draw()
  draw(true)
  canvas.clientWidth = 850
  draw(true)
  assert.equal(back.draws.clear, 5)
  assert.deepEqual([back.width, back.height], [1700, 840])
  s.j = 4
  s.v = [15, 2, 2, 185]
  draw()
  s.v[3] = 173
  draw()
  assert.equal(back.draws.clear, 6)
})

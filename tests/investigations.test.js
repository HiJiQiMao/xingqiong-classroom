import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courses } from '../src/courses.js'
import { rigs } from '../src/instruments.js'
import { hits, quantize, reading, refract, sayTime } from '../src/measure.js'
import { routes } from '../src/plan.js'
import { keyOf, lesson, scoreRound } from '../src/arena.js'

test('实验台的每个目标均可用滑杆精确达到，范围内的每个读数均有效', () => {
  assert.equal(rigs.length, 22)
  assert.equal(new Set(courses.map((c) => c.subject)).size, 6)
  assert.equal(courses.flatMap((c) => c.scenes).length, 108)
  for (const rig of rigs) {
    assert.equal(rig.scenes.length, 3)
    const [, min, max, step] = rig.controls
    rig.scenes.forEach(({ target, setting }, index) => {
      assert.equal(quantize(rig, index, target), target)
      assert.equal(quantize(rig, index, min - step), min)
      assert.equal(quantize(rig, index, max + step), max)
      for (let x = min; x <= max; x += step) {
        const output = reading(rig.id, setting, x)
        assert.equal(output.length, 4)
        for (const field of output) {
          assert.ok(typeof field === 'string' && field.length > 0, rig.id)
          assert.doesNotMatch(field, /undefined|NaN|Infinity|null/)
        }
      }
    })
  }
})
test('杠杆达标时力矩相等，弹力、电功率及液体读数单位一致', () => {
  const lever = rigs.find((r) => r.id === 'lever')
  for (const { setting, target } of lever.scenes) {
    assert.equal(reading('lever', setting, target)[2], '横梁平衡')
    assert.equal(reading('lever', setting, target - 0.5)[2], '左侧下沉')
    assert.equal(reading('lever', setting, target + 0.5)[2], '右侧下沉')
  }
  assert.equal(reading('spring', 50, 5)[1], '10 cm')
  assert.equal(reading('ohm', 30, 9)[2], '功率 2.7 W')
  assert.equal(reading('pressure', 800, 8)[1], '64 kPa')
  assert.equal(reading('float', 1200, 5)[1], '6 N')
  assert.equal(reading('heat', 4.2, 21)[1], '25 °C')
})
test('光线从玻璃射向空气时临界角落在 41° 与 42° 之间', () => {
  assert.equal(refract(0, 1, 1.5), 0)
  assert.ok(refract(41, 1.5, 1) > 41)
  assert.equal(refract(42, 1.5, 1), null)
  assert.ok(refract(45, 1, 1.5) < refract(45, 1, 1.333))
})
test('物质、能量、几何与英语读数覆盖代表性边界', () => {
  assert.equal(reading('dilute', 10, 300)[1], '2.5%')
  assert.equal(reading('saturate', 45, 55)[1], '10 g')
  assert.equal(reading('gas', 300, 4)[1], '75 kPa')
  assert.equal(reading('energy', 40000, 15)[1], '900 kJ')
  assert.equal(reading('pulse', 75, 80)[1], '6 L/min')
  assert.equal(reading('pyth', 5, 12)[1], '13')
  assert.equal(reading('contour', 750, 480)[1], '150 m')
  assert.equal(reading('shadow', 3, 60)[1], '1.73 m')
  assert.equal(sayTime(11, 45), 'a quarter to twelve')
  assert.equal(sayTime(7, 15), 'a quarter past seven')
})
test('转盘重复使用相同样本，增加蓝色扇区时命中数不会减少', () => {
  for (const n of [12, 120, 1200]) {
    assert.equal(hits(n, 0), 0)
    assert.equal(hits(n, 12), n)
    for (let x = 1; x <= 12; x++) assert.ok(hits(n, x) >= hits(n, x - 1))
    const first = hits(n, 6)
    hits(n, 10)
    assert.equal(hits(n, 6), first)
  }
})
test('示范课的每一站都能找到题目，课单内没有重复场景', () => {
  assert.equal(routes.length, 4)
  for (const [, , items] of routes) {
    const rows = items.map(([id, index]) => ({ id, index }))
    assert.ok(rows.length >= 2 && rows.length <= 10)
    assert.equal(new Set(rows.map(keyOf)).size, rows.length)
    for (const q of rows) assert.ok(lesson(q).question)
  }
})
test('每题每个正确小组加一百分，原始成绩保持不变', () => {
  const round = { scores: [200, 100, 0, 100, 0, 0], votes: [1, 0, 2, 0, 0, 1] }
  assert.deepEqual(scoreRound(round), [200, 200, 0, 200, 100, 0])
  assert.equal(round.scores[1], 100)
})

import { packLesson } from '../src/portable.js'
test('随身课件仅携带课单内的场景与对照，私人数据不会跟随导出', () => {
  const plan = {
    title: '我的课单',
    rows: [
      { id: 'lever', index: 0 },
      { id: 'earth', index: 2 },
    ],
    live: false,
  }
  const records = {
    'v2-scene-lever-0': { param: 6 },
    'v2-scene-clock-1': { param: 15 },
    notes: '私人笔记',
    'v2-match': { scores: [20, 90] },
    'v2-answers': { pending: true },
  }
  const pairs = { 'lever-0': { A: { param: 3 } }, 'clock-1': { B: { param: 30 } } }
  const { data } = packLesson(
    plan,
    (k) => records[k],
    (k) => pairs[k],
    'sample',
  )
  assert.deepEqual(Object.keys(data).sort(), ['v2-book', 'v2-last', 'v2-plan', 'v2-scene-lever-0'])
  assert.deepEqual(data['v2-last'], plan.rows[0])
  assert.equal(data['v2-plan'].live, true)
  assert.deepEqual(data['v2-book'], { 'lever-0': { A: { param: 3 } } })
  assert.equal(plan.live, false)
})

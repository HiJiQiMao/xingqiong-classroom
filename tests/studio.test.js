import test from 'node:test'
import assert from 'node:assert/strict'
import {
  stations,
  initialValues,
  solve,
  analysis,
  evaluate,
  observation,
  csv,
  calibrate,
} from '../src/physics3.js'
import { learning, profile, topicsFor } from '../src/learning.js'
import { courses } from '../src/courses.js'
import { packLesson } from '../src/portable.js'

test('每种装置各项参数的边界组合都有有效读数', () => {
  for (const [id, d] of Object.entries(stations)) {
    let combos = [{}]
    for (const [k, , list] of d.variables) {
      const options = k === 'g' ? list.map((x) => x[1]) : list.slice(0, 2)
      combos = combos.flatMap((v) => options.map((x) => ({ ...v, [k]: x })))
    }
    for (const v of combos)
      for (const n of Object.values(solve(id, v))) assert.ok(n > 0 && Number.isFinite(n))
    assert.ok(courses.find((c) => c.id === id).scenes[d.focus])
  }
})
test('平抛飞行时间与水平速度无关，位移遵循同一落地时间', () => {
  for (const g of [9.81, 1.62, 3.71]) {
    const r = (v) => solve('projectile', { v, h: 2, g })
    assert.equal(r(2).b, r(4).b)
    assert.equal(r(4).a, 2 * r(2).a)
    assert.ok(Math.abs(0.5 * g * r(4).b ** 2 - 2) < 1e-10)
  }
})
test('单摆时钟与质量无关，摆长增至四倍时周期增至两倍', () => {
  const r = (length, mass) => solve('pendulum', { length, mass, g: 9.81 })
  assert.equal(r(0.25, 100).a, r(0.25, 500).a)
  assert.equal(2 * r(0.25, 100).a, r(1, 100).a)
  assert.equal(r(1, 100).a, 5 * r(1, 100).b)
})
test('九个任务都可达成，同时改变多个参数不能通过控制变量考核', () => {
  for (const [id, second, third] of [
    ['projectile', { v: 4.7 }, { v: 4.7, g: 1.62 }],
    ['lever', { b: 6 }, { b: 6, a: 5 }],
    ['pendulum', { mass: 400 }, { length: 0.99, mass: 400 }],
  ]) {
    const row = (args) => observation(id, { ...initialValues(id), ...args }, 3)
    assert.deepEqual(evaluate(id, [row({}), row(second), row(third)]), [true, true, true])
    assert.equal(evaluate(id, [row({}), row(third)])[1], false)
    assert.match(analysis(id, [row({}), row(third)]), /同时改变/)
  }
})
test('估读偏差有方向，空值和 0 各自保留，仪器校正扣除带符号的偏移', () => {
  const row = (p) => observation('lever', initialValues('lever'), p)
  assert.equal(row('').error, null)
  assert.equal(row(0).error, -100)
  assert.equal(row(9).error, 50)
  assert.throws(() => row(-1))
  assert.throws(() => row('word'))
  assert.match(csv('lever', [row(''), row(0)]), /-100.00/)
  for (const offset of [-0.12, 0.12]) {
    const r = calibrate(2.553, offset)
    assert.equal(r.corrected, 2.55)
    assert.equal(Math.sign(r.bias), Math.sign(offset))
  }
})
test('全部主题具备学段和关键词，诊断按待订正优先，未作答不计错误', () => {
  assert.deepEqual(Object.keys(learning).sort(), courses.map((c) => c.id).sort())
  for (const c of courses) assert.ok(topicsFor(c).includes(c.title.toLowerCase()))
  const { summary, revisit, subjects } = profile(courses, {
    'lever-0': { correct: 1, total: 3, pending: false },
    'ohm-1': { correct: 0, total: 1, pending: true },
  })
  assert.deepEqual(summary, { seen: 2, total: 108, pending: 1, correct: 1, attempts: 4, rate: 25 })
  assert.equal(revisit[0].id, 'ohm')
  assert.equal(subjects.find((s) => s.subject === '英语').rate, null)
})
test('实验室随身课件只携带选中的装置与画面，不携带预估和答题历史', () => {
  const state = {
    v: initialValues('lever'),
    pose: { rx: 0.2, ry: 0.3, zoom: 1 },
    p: 0.5,
    guide: true,
    rate: 1,
    strokes: [
      [
        [0, 0],
        [1, 1],
      ],
    ],
    estimate: 12,
    logged: true,
  }
  const { data } = packLesson(
    { rows: [{ id: 'lever', index: 0 }], title: '测试' },
    () => null,
    () => null,
    'demo',
    { id: 'lever', state },
  )
  assert.equal(data['v3-screen'], 'lever')
  assert.deepEqual(Object.keys(data['v3-rigs']), ['lever'])
  assert.deepEqual(data['v3-rigs'].lever.strokes, state.strokes)
  assert.equal(data['v3-rigs'].lever.estimate, undefined)
  assert.equal(data['v3-logs'], undefined)
})

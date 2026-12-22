import test from 'node:test'
import assert from 'node:assert/strict'
import {
  solve,
  stations,
  initialValues,
  observation,
  evaluate,
  refraction,
  orbitalPair,
} from '../src/physics3.js'
import { sweep, reportHTML } from '../src/investigate.js'
import { packLesson } from '../src/portable.js'

test('双星按同一段物理时间计算，升轨减速，倾角不改变周期', () => {
  for (const g of [9.81, 1.62, 3.71]) {
    const data = { ...initialValues('planets'), g },
      pair = orbitalPair(data, 2000, 0.65)
    assert.ok(pair.primary.a < pair.secondary.a && pair.primary.b > pair.secondary.b)
    assert.ok(Math.abs(pair.turns * pair.secondary.a - 0.65 * pair.primary.a) < 1e-8)
    assert.deepEqual(solve('planets', { ...data, inclination: 90 }), pair.primary)
    assert.equal(orbitalPair(data, 800, 1).turns, 1)
  }
  const earth = solve('planets', initialValues('planets'))
  assert.equal(earth.a.toFixed(2), '100.72')
  assert.equal(earth.b.toFixed(2), '7.46')
})
test('折射、临界和全反射分别计算，串联电阻满足分压和功率关系', () => {
  const n = 1.5,
    theta = solve('bend', { n, angle: 32 }).a
  assert.ok(Math.abs(theta - 41.81) < 0.01)
  assert.ok(refraction({ n, angle: 41 }) < 90)
  assert.equal(refraction({ n, angle: 42 }), null)
  assert.ok(Math.abs(refraction({ n, angle: theta }) - 90) < 1e-5)
  for (const r2 of [0, 5, 10, 20, 30]) {
    const v = { ...initialValues('ohm'), r2 },
      r = solve('ohm', v)
    assert.ok(Math.abs(r.a * v.r1 + r.a * r2 - v.voltage) < 1e-9)
    assert.equal(r.b, r.a * v.voltage)
  }
})
test('新装置的九项挑战都可完成，扫描不计入个人记录', () => {
  for (const [id, edit, goal] of [
    ['planets', { altitude: 760 }, { altitude: 760 }],
    ['bend', { angle: 41 }, { angle: 42 }],
    ['ohm', { voltage: 5 }, { r2: 20 }],
  ]) {
    const v = initialValues(id),
      before = { ...v },
      rows = [observation(id, v, 3)]
    for (const [k, , range] of stations[id].variables)
      if (k !== 'g') {
        const series = sweep(id, v, k)
        assert.equal(series[0].v[k], range[0])
        assert.equal(series.at(-1).v[k], range[1])
        assert.ok(series.every((r) => r.prediction === null && r.a > 0 && r.b > 0))
        assert.ok(series.every((r) => Object.keys(v).every((x) => x === k || v[x] === r.v[x])))
      }
    assert.deepEqual(v, before)
    assert.equal(rows.length, 1)
    assert.equal(evaluate(id, rows)[1], false)
    for (const diff of [edit, goal]) rows.push(observation(id, { ...v, ...diff }, ''))
    assert.deepEqual(evaluate(id, rows), [true, true, true], id)
  }
})
test('报告转义结论，随身课件带双星高度并排除私人记录', () => {
  const id = 'planets',
    v = initialValues(id),
    entry = observation(id, v, 100)
  const report = reportHTML(id, [entry], '', '<script>test</script>')
  assert.ok(!report.includes('<script>') && report.includes('&lt;script&gt;') && report.includes('100.'))
  const { data } = packLesson(
    { title: '双星', rows: [{ id, index: 1 }] },
    () => null,
    () => null,
    'test',
    { id, state: { v, reference: 2000, estimate: 100, private: '私人结论' } },
  )
  assert.equal(data['v3-rigs'][id].reference, 2000)
  assert.ok(!JSON.stringify(data).includes('私人结论'))
  assert.equal(data['v3-rigs'][id].estimate, undefined)
})

test('六堂带练各只改变一项条件，具备可解释的答案和两组模型读数', async () => {
  const { guideFor, tutorView } = await import('../src/tutor.js')
  for (const id of Object.keys(stations)) {
    const card = guideFor(id),
      [a, b] = card.runs
    assert.equal(Object.keys(a.v).filter((k) => a.v[k] !== b.v[k]).length, 1)
    assert.equal(card.choices.length, 3)
    assert.ok(card.choices[card.correct])
    assert.ok(a.result && b.result)
    assert.ok(!tutorView({ card, step: 0, pick: null }, false).includes(card.conclusion))
    assert.ok(tutorView({ card, step: 3, pick: card.correct }, true).includes('预测正确'))
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {
  recipes,
  concentration,
  flight,
  gradeLaunch,
  bondAngle,
  project,
  faceBonds,
} from '../src/practical-model.js'
import { evidence, summary, recover, makeReport } from '../src/practical-record.js'

test('配液的总水量与本次加水独立计量，三种配方都可达标', () => {
  for (const [i, dose] of [200, 100, 300].entries()) {
    const recipe = recipes[i],
      m = concentration(recipe, dose)
    assert.equal(m.ideal, dose)
    assert.equal(m.remaining, 0)
    assert.equal(m.percent, recipe.target)
    assert.equal(m.water, 100 + dose - recipe.solute)
  }
  assert.equal(concentration(recipes[0], 250).remaining, -50)
  assert.equal(concentration(recipes[0], 200).water, 270)
})
test('平抛九组读数均落入尺内，误读和误算分别识别', () => {
  for (const h of [1, 1.5, 2])
    for (const n of [0, 1, 2]) {
      const f = flight(h, n),
        p = Number(f.range.toFixed(2)),
        t = Number(f.time.toFixed(3))
      assert.ok(p > 0 && p < 4)
      assert.ok(gradeLaunch(h, n, p, Number((p / t).toFixed(2))).passed)
      assert.ok(!gradeLaunch(h, n, p + 0.05, f.speed).aligned)
      assert.ok(!gradeLaunch(h, n, p, f.speed + 1).passed)
    }
})
test('甲烷 6 个键角一致，旋转投影随视角变化', () => {
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) assert.equal(bondAngle(i, j).toFixed(2), '109.47')
  assert.notDeepEqual(project(0, 0), project(1, -0.25))
})
test('现场还原冻结原始数据并拦截越界记录', () => {
  const original = { index: 0, steps: [50, 10, 1] },
    d = { id: 'dilute', evidence: evidence('dilute', original) }
  original.steps.push(1)
  assert.equal(recover(d).added, 61)
  recover(d).steps.pop()
  assert.equal(recover(d).added, 61)
  assert.equal(recover({ id: 'dilute', evidence: { recipe: 0, doses: [600] } }), null)
  assert.equal(
    recover({ id: 'molecules', evidence: { atoms: [0, 1, 2, 3], pair: [2, 2], yaw: 1, pitch: 0 } }),
    null,
  )
  assert.equal(
    recover({ id: 'projectile', evidence: { height: 2, setting: 1, position: 5, speed: 2 } }),
    null,
  )
})
test('统计按实验轮次去重，导出报告对所有文本转义', () => {
  const rows = [true, true, false, false].map((ok) => ({
    ok,
    round: 'a',
    id: 'dilute',
    detail: '</p><script>alert(1)</script>',
  }))
  assert.deepEqual(
    summary(rows).map((r) => r[1]),
    [4, 2, 1],
  )
  assert.equal(summary(rows.reverse())[2][1], 0)
  assert.doesNotMatch(makeReport(rows, { dilute: { name: 'x', reason: 'y' } }), /<script>/)
})

test('六组甲烷键角可以从任意起始角正视，投影与真实空间角一致', () => {
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++)
      for (const start of [
        [0, 0],
        [-3.1, 5],
        [2, -0.78],
      ]) {
        const { yaw, pitch } = faceBonds([i, j], ...start),
          points = project(yaw, pitch)
        const [a, b] = [i, j].map((k) => points[k])
        assert.ok(Math.abs(a.z) + Math.abs(b.z) < 1e-12)
        const angle =
          (Math.acos(((a.x - 470) * (b.x - 470) + (a.y - 254) * (b.y - 254)) / 205 ** 2) * 180) / Math.PI
        assert.ok(Math.abs(angle - bondAngle(i, j)) < 1e-9)
      }
})

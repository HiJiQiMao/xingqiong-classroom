import test from 'node:test'
import assert from 'node:assert/strict'
import {
  boards,
  chapters,
  demonstrate,
  model,
  settings,
  verify,
  pi,
  roots,
  level,
  section,
  orbit,
  task,
  explain,
} from '../src/explore-model.js'
const near = (a, b, d = 1e-8) => assert.ok(Math.abs(a - b) < d, `${a} != ${b}`)
test('交点含闭区间两端，峰值相切只数一次，负水平线同样适用', () => {
  const f = (m) => roots(2, 2, Math.PI / 3, m)
  assert.equal(f(level(172)).length, 1)
  assert.equal(f(level(173)).length, 2)
  near(f(level(173))[0], 0)
  near(f(level(173))[1], Math.PI / 6)
  assert.equal(f(2).length, 1)
  near(f(2)[0], Math.PI / 12)
  near(f(level(-173))[0], Math.PI / 2)
  assert.deepEqual(f(-2), [])
  assert.deepEqual(f(2.1), [])
  assert.deepEqual(roots(1, 1, 0, 0, Math.PI * 2), [0, Math.PI, Math.PI * 2])
  assert.equal(pi(22.5), 'π/8')
  assert.equal(pi(-90), '−π/2')
})
test('螺旋、正余弦和相位读数同源，交点在定义域内且满足方程', () => {
  for (const a of [0.5, 1, 1.6, 2])
    for (const w of [1, 2, 3])
      for (let x = 0; x <= 90; x += 3) {
        const m = model(0, 4, [x, a, w, x * 4 - 200])
        near(m.cy * m.cy + m.sy * m.sy, a * a)
        for (const v of m.solutions) {
          assert.ok(v >= 0 && v <= Math.PI / 2)
          near(a * Math.sin(w * v + Math.PI / 3), m.m)
        }
      }
})
test('正方体顶点去重，截面共面且面积关于中心对称', () => {
  for (let j = 1; j < 30; j++) {
    const k = j / 10,
      n = section(k)
    assert.equal(n.length, k <= 1 || k >= 2 ? 3 : 6)
    for (const p of n) {
      near(p[0] + p[1] + p[2], k)
      assert.ok(p.every((x) => x >= 0 && x <= 1))
    }
    const area = (x) => model(1, 0, [x, 32, 22, 2]).area
    near(area(k), area(3 - k))
    near(area(1.5), 3 * Math.sqrt(3))
  }
})
test('平抛竖直位移与时间平方成正比，水平速度不影响飞行时间', () => {
  const a = model(2, 0, [50, 2, 3, 9.81]),
    b = model(2, 0, [100, 2, 6, 9.81])
  near(a.y, 0.5)
  near(b.y, 2)
  near(a.T, b.T)
  near(b.D, 2 * a.D)
})
test('置换反应由较少的反应物决定，铜守恒，反应量与体积无关', () => {
  for (const a of [1, 9, 20])
    for (const b of [1, 10, 20])
      for (const p of [0, 33, 100]) {
        const m = model(3, 2, [p, a, b, 100])
        near(m.n + m.left, b)
        assert.ok(m.n <= a && m.n <= b)
        near(m.n, model(3, 2, [p, a, b, 250]).n)
      }
})
test('双星共用同一时钟，满足开普勒周期比', () => {
  const A = orbit(800),
    B = orbit(2000)
  near((A.T / B.T) ** 2, (A.R / B.R) ** 3)
  near(model(4, 0, [100, 800, 2000, 40]).lap, A.T / B.T)
  near(A.T / 60, 100.72, 0.01)
})
const answers = [
  [
    [
      [90, 1, 1, 0],
      [270, 1, 1, 0],
    ],
    [
      [90, 2, 1, 0],
      [90, 0.5, 1, 0],
    ],
    [
      [45, 2, 2, 0],
      [45, 2, 3, 0],
    ],
    [
      [30, 2, 2, 60],
      [30, 2, 2, -90],
    ],
    [
      [15, 2, 2, 173],
      [15, 2, 2, 200],
    ],
  ],
  [
    [
      [0.7, 32, 22, 2],
      [1.5, 32, 22, 2],
    ],
    [
      [1.5, 32, 22, 2],
      [1.2, 32, 22, 2],
    ],
    [
      [1.5, 32, 22, 4],
      [1.5, 32, 22, 1],
    ],
    [
      [1.5, 32, 22, 2, 6],
      [1.5, 32, 22, 2, 4],
    ],
  ],
  [
    [
      [100, 2, 4, 9.81],
      [71, 2, 4, 9.81],
    ],
    [
      [50, 2, 4, 9.81],
      [80, 2, 4, 9.81],
    ],
    [
      [100, 2, 4.7, 9.81],
      [100, 2, 6.3, 9.81],
    ],
  ],
  [
    [
      [100, 12, 10, 100],
      [50, 12, 10, 100],
    ],
    [
      [60, 10, 10, 100],
      [80, 10, 10, 100],
    ],
    [
      [100, 7, 10, 100],
      [100, 12, 10, 100],
    ],
  ],
  [
    [
      [100, 800, 3200, 28],
      [100, 3200, 800, 28],
    ],
    [
      [100, 800, 800, 25],
      [100, 800, 1260, 25],
    ],
    [
      [80, 760, 3800, 35],
      [80, 1680, 3800, 35],
    ],
  ],
]
for (const [i, ch] of chapters.entries())
  test(ch.name + '原题与变式都可由控件达到，推导和演示条件有效', () => {
    for (const [j] of ch.steps.entries()) {
      const check = (v) => {
        v.forEach((x, k) => {
          const [, lo, hi, d] = settings(i, j)[k]
          assert.ok(x >= lo && x <= hi)
          near((x - lo) / d, Math.round((x - lo) / d))
        })
        assert.ok(!/NaN|undefined/.test(JSON.stringify(model(i, j, v))))
      }
      assert.equal(boards[i][j].length, 3)
      for (const t of [0, 1500, 4000, 7000, 9000, 10700]) {
        const s = { i, j }
        demonstrate(s, t)
        check(s.v)
      }
      for (const [variant, result] of answers[i][j].entries()) {
        const v = result.slice(0, 4)
        check(v)
        assert.ok(task(i, j, variant))
        assert.ok(explain(i, j, variant, true))
        assert.ok(explain(i, j, variant, false))
        assert.equal(verify(i, j, v, variant, result[4]), true)
        assert.equal(verify(i, j, v, !variant, result[4]), false)
      }
    }
  })

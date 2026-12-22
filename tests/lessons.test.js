import { test } from 'node:test'
import assert from 'node:assert/strict'
import { accessSync } from 'node:fs'
import { courses } from '../src/courses.js'
import { flight, period } from '../src/lab.js'
import { choices, photos } from '../src/questions.js'

test('课件、测验和本地媒体一一对应', () => {
  assert.equal(new Set(courses.map((c) => c.id)).size, courses.length)
  for (const c of courses) {
    assert.equal(choices[c.id].length, c.scenes.length)
    assert.equal(c.layers.length, 3)
    const [, min, max, step, initial] = c.controls
    assert.ok(min <= initial && initial <= max && step > 0)
    c.scenes.forEach((scene, j) => {
      for (const k of ['name', 'question', 'guide', 'answer']) assert.ok(scene[k])
      if (c.instrument) assert.ok(scene.target >= min && scene.target <= max)
      else accessSync(`public/covers/${c.id}-${j}.webp`)
      assert.equal(new Set(choices[c.id][j]).size, 3)
    })
  }
  for (const [id] of photos) accessSync(`public/photos/${id}.jpg`)
})
test('理想单摆周期与摆长平方根成正比', () => {
  assert.ok(Math.abs(period(1) - 2.006) < 0.001)
  assert.equal(period(0.25) / period(1), 0.5)
  assert.ok(period(1, 1.62) > period(1))
})
test('真空抛体运动的起点、落点与水平射程', () => {
  for (const velocity of [0, 2, 6, 10])
    for (const g of [9.81, 1.62])
      for (const angle of [0, (40 * Math.PI) / 180]) {
        const f = flight(velocity, angle, g)
        assert.equal(f.at(0)[1], 4)
        assert.ok(Math.abs(f.at(f.time)[1]) < 1e-10)
        assert.equal(f.at(f.time)[0], f.distance)
        if (angle === 0) assert.ok(Math.abs(f.time - Math.sqrt(8 / g)) < 1e-10)
      }
})

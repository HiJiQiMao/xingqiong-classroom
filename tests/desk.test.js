import { test } from 'node:test'
import assert from 'node:assert/strict'
import { exchange } from '../src/measure.js'
import { courses } from '../src/courses.js'
import { prompts } from '../src/prompts.js'
import {
  cleanPlan,
  worksheet,
  reviewPlan,
  entries,
  lookup,
  findItems,
  suggest,
} from '../src/discovery.js'
import { scoreSheets } from '../src/returns.js'
import { packLesson } from '../src/portable.js'
test('每一页探究读本都有内容，场景和装置都能从快搜定位', () => {
  assert.equal(entries.length, 114)
  assert.equal(lookup.size, entries.length)
  for (const c of courses) {
    assert.ok(prompts[c.id]?.length > 24)
    c.scenes.forEach((s, i) => assert(findItems(s.name).some((e) => e.key === c.id + '-' + i)))
  }
  assert.equal(findItems('物理 杠杆').length, 4)
  assert.equal(findItems('氧化还原')[0].id, 'redox')
  assert.equal(suggest('这是有关串联电路、电流、电压、电阻的练习')[0].id, 'ohm')
  assert.deepEqual(suggest(''), [])
})
test('锌与铜的交换符合物料与电子守恒', () => {
  for (let f = 0; f <= 100; f++) {
    const { copper, ions, electrons } = exchange(10, f)
    assert.equal(copper + ions, 10)
    assert.equal(copper * 2, electrons)
    assert(ions >= 0)
  }
  assert.deepEqual(exchange(10, 40), { ions: 6, copper: 4, electrons: 8 })
})
test('课单不接收未知、重复或多余数据，学案区分学生和教师版', () => {
  const row = { id: 'lever', index: 0, rig: true }
  const p = cleanPlan({ title: '<test>', rows: [{ ...row, note: 'hidden' }] })
  assert.deepEqual(p.rows, [row])
  assert(!worksheet(p, false).includes('<test>'))
  assert(!worksheet(p, false).includes('参考答案'))
  assert(worksheet(p, true).includes('参考答案'))
  for (const rows of [
    [],
    [row, row],
    [{ id: 'lev', index: 0 }],
    [{ id: 'lever', index: '1' }],
    [{ id: 'lever', index: 8 }],
  ])
    assert.throws(() => cleanPlan({ title: 'invalid', rows }))
  const copy = packLesson(
    p,
    (key) =>
      key === 'v3-rigs'
        ? { lever: { estimate: 'private', p: 0.65 }, bend: { p: 1 } }
        : { param: 3, note: 'private' },
    () => null,
    'trial',
  )
  assert.equal(copy.data['v2-scene-lever-0'].param, 3)
  assert.equal(copy.data['v3-screen'], 'lever')
  assert.equal(copy.data['v3-rigs'].lever.p, 0.65)
  assert(!JSON.stringify(copy).includes('private'))
  assert(!copy.data['v3-rigs'].bend)
})
test('复习课优先待订正，时长按每站五分钟估算', () => {
  const p = reviewPlan(
    {
      'lever-0': { total: 1, correct: 0, pending: true },
      'lever-2': { total: 4, correct: 1 },
      'lever-1': { total: 1, correct: 0 },
    },
    10,
  )
  assert.equal(p.rows.length, 2)
  assert.equal(p.rows[0].index, 0)
  assert.equal(reviewPlan({}, 20), null)
})
test('批量回收按编号去重，忽略伪造分数和不合法选项', () => {
  const s = {
    format: 'orbit-response-1',
    receipt: 'aa-3325',
    course: 'redox',
    results: [{ index: 0, choice: 1 }],
    score: 100,
  }
  const data = scoreSheets([
    s,
    { ...s, results: [...s.results, { index: 1, choice: 0 }] },
    { ...s, receipt: 'bb-3326' },
    null,
    { ...s, results: [{ index: 1, choice: 3 }] },
    { ...s, results: [...s.results, ...s.results] },
  ])
  assert.deepEqual([data.invalid, data.count, data.total, data.correct, data.repeated], [3, 2, 3, 1, 1])
  assert.equal(data.items[0].index, 0)
})

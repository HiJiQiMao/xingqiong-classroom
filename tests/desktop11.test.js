import { test } from 'node:test'
import assert from 'node:assert/strict'
import { planner } from '../src/plan.js'

function classroom(storage = new Map()) {
  let scene = null
  function open(id, index) {
    scene = { id, index }
    plan.sync()
  }
  const plan = planner({
    read: (key, fallback) => (storage.has(key) ? JSON.parse(storage.get(key)) : fallback),
    save: (key, value) => storage.set(key, JSON.stringify(value)),
    current: () => scene,
    modal: { close() {} },
    draw() {},
    go(course, index) {
      // 首次从桌面进入课堂时，界面可能在课程切换完成前同步课单。
      plan.sync()
      open(course.id, index)
    },
  })
  return { plan, open, current: () => scene }
}

test('从桌面开始串讲，前后换站按课单顺序跨课并跳过未选场景', () => {
  const { plan, current } = classroom()
  plan.editor.use(0)
  assert.equal(plan.playset(), null)
  plan.jump(0)
  assert.deepEqual(current(), { id: 'earth', index: 0 })
  assert.equal(plan.playset().length, 5)
  plan.move(1)
  assert.deepEqual(current(), { id: 'shadow', index: 0 })
  plan.move(1)
  assert.deepEqual(current(), { id: 'shadow', index: 2 })
  assert.equal(plan.index(), 2)
  plan.move(-1)
  plan.move(-1)
  assert.deepEqual(current(), { id: 'earth', index: 0 })
  assert.equal(plan.index(), 0)
})

test('退出串讲后单独打开课单内的场景，重载仍保留独立的草稿和存档', () => {
  const storage = new Map()
  const { plan, open } = classroom(storage)
  plan.editor.use(0)
  plan.editor.store()
  const saved = plan.editor.snapshot().library[0]
  plan.editor.drop(2)
  const edited = plan.editor.snapshot()
  assert.equal(edited.saved, false)
  assert.equal(edited.draft.rows.length, 4)
  assert.deepEqual(edited.library, [saved])
  plan.jump(1)
  assert.ok(plan.playset())
  plan.editor.exit()
  open('earth', 0)
  assert.equal(plan.playset(), null)
  assert.deepEqual(plan.editor.snapshot(), edited)

  const reloaded = classroom(storage)
  reloaded.open('earth', 0)
  assert.equal(reloaded.plan.playset(), null)
  assert.deepEqual(reloaded.plan.editor.snapshot(), edited)
  reloaded.plan.jump(2)
  assert.deepEqual(reloaded.current(), { id: 'earth', index: 2 })
})

test('串讲时切到课单外的场景会结束播放，返回原场景不会自动续播', () => {
  const { plan, open } = classroom()
  plan.editor.use(0)
  plan.jump(0)
  assert.ok(plan.playset())
  open('earth', 1)
  assert.equal(plan.playset(), null)
  open('earth', 0)
  assert.equal(plan.playset(), null)
  assert.equal(plan.count(), 5)
})

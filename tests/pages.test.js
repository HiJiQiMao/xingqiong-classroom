import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../scripts/pages-runtime.js', import.meta.url), 'utf8')

function start() {
  const window = {}
  const scripts = []
  const document = {
    head: { append: script => scripts.push(script) },
    createElement: () => ({ remove() {} }),
    getElementById: () => null,
  }
  runInNewContext(source, { window, document })
  return { window, scripts, load: window.OrbitLoadResource }
}

test('Pages 进入课堂时不加载整套素材，重复打开练习共用一次请求', async () => {
  const { window, scripts, load } = start()
  assert.equal(scripts.length, 0)
  const first = load('practice')
  const second = load('practice')
  assert.equal(scripts.length, 1)
  assert.equal(scripts[0].src, './runtime/practice.js')
  window.OrbitPracticePage = '<button id="exit-practice"></button>'
  scripts[0].onload()
  await Promise.all([first, second])
  await load('practice')
  assert.equal(scripts.length, 1)
})

test('Pages 断网或资源内容不完整时允许重试', async () => {
  const { window, scripts, load } = start()
  const first = load('textures')
  scripts[0].onerror()
  await assert.rejects(first, /下载失败/)
  const second = load('textures')
  scripts[1].onload()
  await assert.rejects(second, /下载失败/)
  const third = load('textures')
  window.textures = { 'earth.jpg': 'data:image/jpeg;base64,...' }
  scripts[2].onload()
  await third
  await assert.rejects(load('other'), /未知课堂资源/)
  assert.equal(scripts.length, 3)
})

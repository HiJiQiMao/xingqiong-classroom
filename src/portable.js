import {chapterKeys,chapterId} from './library/chapters.js'
import { keyOf } from './arena.js'

// Only carry teaching scenes. The notebook, attendance, results and browser storage stay on this device.
export function packLesson(plan, read, pair, id, rig = null) {
  const rows = plan.rows.map(({ id, index, rig }) => ({ id, index, ...(rig ? { rig: true } : {}) }))
  const book = {}
  const data = {
    'v2-plan': { title: plan.title, rows, live: true },
    'v2-last': rows[0],
    'v2-book': book,
  }
  for (const row of rows) {
    const k = keyOf(row)
    const scene = read('v2-scene-' + k, null)
    if (scene && Number.isFinite(scene.param)) {
      const { speed, progress, param, labels, layers, repeat, ink, pose } = scene
      data['v2-scene-' + k] = { speed, progress, param, labels, layers, repeat, ink, pose }
    }
    const snapshots = pair(k)
    if (snapshots) book[k] = snapshots
  }
  if (rows.some((row) => row.rig)) {
    const rigs = read('v3-rigs', {}) || {}
    data['v3-rigs'] = {}
    for (const r of rows)
      if (r.rig && rigs[r.id]) {
        const { v, p, guide, pose, strokes, rate, reference } = rigs[r.id]
        data['v3-rigs'][r.id] = { v, p, guide, pose, strokes, rate, reference }
      }
    if (rows[0].rig) data['v3-screen'] = rows[0].id
  }
  // A dedicated 3D export starts at the apparatus. Do not transfer guesses or trial history.
  if (rig && rows.some((r) => r.id === rig.id)) {
    const { v, p, guide, pose, strokes, rate, reference } = rig.state
    data['v3-rigs'] = { [rig.id]: { v, p, guide, pose, strokes, rate, reference } }
    data['v3-screen'] = rig.id
  }
  return { id, data }
}

export function loadLesson() {
  const node = document.getElementById('orbit-lesson')
  if (!node) return null
  try {
    const saved = JSON.parse(node.textContent)
    if (typeof saved?.id === 'string' && saved.id && saved.data && typeof saved.data === 'object' && !Array.isArray(saved.data)) return saved
  } catch { /* A damaged seed should not prevent opening the classroom. */ }
  return null
}

let libraryRequest
function loadLibraryForExport() {
  if (window.OrbitDefineLibrary) return Promise.resolve()
  if (!libraryRequest) {
    libraryRequest = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = './runtime/portable.js'
      script.onload = script.onerror = () => {
        script.remove()
        libraryRequest = null
        if (typeof window.OrbitDefineLibrary === 'function') resolve()
        else reject(new Error('课程资源缺失，请使用完整离线包重新导出'))
      }
      document.head.append(script)
    })
  }
  return libraryRequest
}
const inlineScript = source => source.replace(/<\/script/gi, '<\\/script')

export function safeLessonTitle(title) {
  const cleaned = String(title || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim()
  return Array.from(cleaned).slice(0, 80).join('').replace(/[.\s]+$/u, '') || '随身课件'
}

export async function saveLesson(plan, read, pair, rig = null) {
  const id = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return writeLesson(plan,packLesson(plan,read,pair,id,rig))
}
export function saveSlides(plan) {
  const id = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return writeLesson(plan,{id,data:{'teaching-slides-2':plan}})
}
async function writeLesson(plan,record){
  const seed = JSON.stringify(record).replaceAll('<', '\\u003c')
  const embedded = document.getElementById('orbit-embedded')
  if (import.meta.env.MODE === 'pages' && !embedded && window.OrbitLoadResource) {
    await Promise.all([
      ...['textures', 'media', 'exports', 'practice'].map(window.OrbitLoadResource),
      loadLibraryForExport(),
    ])
  }
  const missing = '课件资源缺失，请使用完整离线包重新导出'
  if (!window.media?.['mark.svg'] || !window.textures?.['earth.jpg'] || typeof window.orbitBoot !== 'function')
    throw new Error(missing)
  if (embedded && typeof window.OrbitDefineLibrary !== 'function') throw new Error(missing)
  if (window.OrbitLocal?.embedded && !embedded) throw new Error(missing)
  try {
    const practice = embedded
      ? JSON.parse(embedded.content.getElementById('orbit-activity').textContent)
      : window.OrbitPracticePage
    if (typeof practice !== 'string' || !practice.includes('id="exit-practice"')) throw new Error(missing)
  } catch { throw new Error(missing) }
  const skin = document.getElementById('orbit-skin')
  if (!skin?.textContent.trim()) throw new Error(missing)
  const requiredNodes = ['orbit-pdf', 'orbit-player', 'orbit-credits', 'orbit-catalog', 'orbit-search', 'orbit-light', ...chapterKeys.map(chapterId)].map((elId) => document.getElementById(elId))
  if (requiredNodes.some((el) => !el?.textContent?.trim())) throw new Error(missing)
  await loadLibraryForExport()
  // Reuse the bundled assets and license text, never the active DOM or the current page's saved lesson.
  const shell = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#ffffff"><link rel="icon" href="${window.media['mark.svg']}"><title>星穹课堂 3.0 · 随身课件</title>${skin.outerHTML}</head><body><div id="app"></div><dialog id="modal"></dialog><div id="toast" role="status"></div>`
  const sections = [
    shell,
    ...requiredNodes.map((el) => el.outerHTML),
    ...(embedded ? [embedded.outerHTML] : [
      `<script id="orbit-assets">window.media=${inlineScript(JSON.stringify(window.media))};window.textures=${inlineScript(JSON.stringify(window.textures))}</script>`,
      `<script>window.OrbitPracticePage=${inlineScript(JSON.stringify(window.OrbitPracticePage))}</script>`,
    ]),
    `<script type="application/json" id="orbit-lesson">${seed}</script>`,
    `<script>window.OrbitDefineLibrary=${inlineScript(String(window.OrbitDefineLibrary))};window.OrbitDefineLibrary()</script>`,
    `<script id="orbit-engine">window.orbitBoot=${inlineScript(String(window.orbitBoot))};window.orbitBoot()</script>`,
    '</body></html>',
  ]
  const safeTitle = safeLessonTitle(plan?.title)
  const url = URL.createObjectURL(new Blob(sections, { type: 'text/html;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `星穹课堂-${safeTitle}.html`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

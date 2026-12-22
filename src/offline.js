import { lessonHTML } from './lesson-shell.js'
import { choices } from './questions.js'
export const esc = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export function downloadText(text, name, type = 'text/html') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }))
  a.download = name.replace(/[\\/:*?"<>|]/g, '_')
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
const bytes = (base64) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
async function resource(name) {
  const packed = document.getElementById('orbit-' + name)
  if (!packed && name === 'pdf' && import.meta.env.DEV) {
    const [module, worker, maps] = await Promise.all(
      ['pdf.min.mjs', 'pdf.worker.min.mjs', 'cmaps.json'].map(async (f) =>
        (await fetch('./pdfjs/' + f)).text(),
      ),
    )
    return { module, worker, maps: JSON.parse(maps), dev: true }
  }
  const blob = packed
    ? new Blob([bytes(packed.textContent)])
    : await (await fetch('./' + name + '.bin')).blob()
  const stream = blob.stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).json()
}
let player, reader
export async function exportTopic(course, index, rig) {
  const parts = await (player ??= resource('player'))
  const assets = window.textures || { ...parts.assets }
  if (!window.textures && ['earth', 'planets'].includes(course.id)) {
    await Promise.all(
      (parts.names || []).map(async (name) => {
        const response = await fetch('./assets/' + name)
        if (!response.ok) throw new Error('未找到贴图')
        const file = await response.blob()
        assets[name] = await new Promise((resolve, reject) => {
          const r = new FileReader()
          r.onload = () => resolve(r.result)
          r.onerror = () => reject(r.error)
          r.readAsDataURL(file)
        })
      }),
    )
  }
  downloadText(
    lessonHTML(course, choices[course.id], index, { ...parts, assets }, rig),
    `星穹课堂-单课-${course.title}.html`,
  )
}
// PDF.js 5 also runs in classroom browsers predating Map.prototype.getOrInsertComputed.
function mapSupport() {
  for (const items of [Map, WeakMap]) {
    if (!items.prototype.getOrInsertComputed)
      Object.defineProperty(items.prototype, 'getOrInsertComputed', {
        configurable: true,
        writable: true,
        value(key, factory) {
          if (this.has(key)) return this.get(key)
          const value = factory(key)
          this.set(key, value)
          return value
        },
      })
  }
}
async function loadReader() {
  const { module, worker, maps, dev } = await resource('pdf')
  const url = (source) =>
    URL.createObjectURL(
      new Blob([`(${mapSupport.toString()})();\n`, source], { type: 'text/javascript' }),
    )
  const lib = url(module)
  const pdf = await import(/* @vite-ignore */ lib)
  URL.revokeObjectURL(lib)
  const workerUrl = url(worker)
  pdf.GlobalWorkerOptions.workerSrc = workerUrl
  // Use a direct object-URL worker, including under file: where automatic origin detection fails.
  let thread
  try {
    thread = new Worker(workerUrl, dev ? { type: 'module' } : {})
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('PDF worker did not start')), 2600)
      thread.onmessage = () => {
        clearTimeout(timer)
        resolve()
      }
      thread.onerror = (e) => {
        e.preventDefault()
        clearTimeout(timer)
        reject(Error('Browser blocked PDF worker'))
      }
    })
    thread.onmessage = thread.onerror = null
    pdf.GlobalWorkerOptions.workerPort = thread
  } catch {
    thread?.terminate()
    await import(/* @vite-ignore */ workerUrl)
  }
  class LocalMap {
    async fetch({ name }) {
      if (!Object.hasOwn(maps, name)) throw new Error('未内置此字符映射')
      return { cMapData: bytes(maps[name]), isCompressed: true }
    }
  }
  return { pdf, LocalMap }
}
export async function parsePDF(file) {
  const { pdf, LocalMap } = await (reader ??= loadReader())
  const job = pdf.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    isEvalSupported: false,
    useSystemFonts: true,
    useWorkerFetch: false,
    useWasm: false,
    CMapReaderFactory: LocalMap,
    cMapPacked: true,
    cMapUrl: './pdfjs/',
    enableXfa: false,
  })
  try {
    return await job.promise
  } catch (e) {
    await job.destroy()
    throw e
  }
}

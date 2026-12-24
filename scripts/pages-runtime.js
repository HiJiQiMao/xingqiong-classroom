// Inlined only in the Pages entry point. Folder builds and standalone exports already
// include the full resources. Share downloads across dialogs and retry after a failure.
window.OrbitLoadResource = (() => {
  const requests = new Map()
  const available = {
    practice: () => window.OrbitPracticePage?.includes('id="exit-practice"'),
    media: () => window.media?.['mark.svg'],
    textures: () => window.textures?.['earth.jpg'],
    exports: () => ['orbit-player', 'orbit-pdf'].every(id => document.getElementById(id)?.textContent),
  }

  return function loadPageResource(name) {
    if (!Object.hasOwn(available, name)) return Promise.reject(new Error('未知课堂资源'))
    if (available[name]()) return Promise.resolve()
    if (!requests.has(name)) {
      requests.set(name, new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = './runtime/' + name + '.js'
        script.onload = script.onerror = () => {
          script.remove()
          requests.delete(name)
          if (available[name]()) resolve()
          else reject(new Error('课堂资源下载失败，请检查网络后重试。'))
        }
        document.head.append(script)
      }))
    }
    return requests.get(name)
  }
})()

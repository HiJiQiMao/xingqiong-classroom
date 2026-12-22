// Embed immutable data in an inert template. No fetch, eval or dynamic script execution.
// These getters also travel in OrbitDefineLibrary when a teacher exports a lesson.
export function embeddedAssets() {
  const data = document.getElementById('orbit-embedded').content
  const tables = {media: {}, textures: {}, poster: {}, panels: {}}
  for (const node of data.querySelectorAll('[data-orbit-table]')) {
    const {orbitTable: name, key} = node.dataset
    const table = tables[name]
    if (name === 'panels') {
      table[key] = () => window.OrbitPanels(Number(key), JSON.parse(node.textContent))
    } else {
      Object.defineProperty(table, key, {
        enumerable: true, configurable: true,
        get() {
          const value = node.textContent
          Object.defineProperty(table, key, {value, enumerable: true})
          return value
        },
      })
    }
  }
  window.media = tables.media
  window.textures = tables.textures
  Object.defineProperty(window, 'OrbitPracticePage', {
    configurable: true,
    get() {
      const value = JSON.parse(data.getElementById('orbit-activity').textContent)
      Object.defineProperty(window, 'OrbitPracticePage', {value, configurable: true})
      return value
    },
  })
  return tables
}

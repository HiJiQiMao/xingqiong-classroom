// All helpers must live inside this function. Portable exports copy it by value.
// Native script text blocks stay inert. No network or code evaluation is needed.
export function embeddedAssets() {
  const tables = {media:{},textures:{},poster:{},panels:{}}
  function index(data) {
    for (const node of data.querySelectorAll('[data-orbit-table]')) {
      const {orbitTable:name,key} = node.dataset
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
  }
  function complete(data) {
    index(data)
    Object.defineProperty(window, 'OrbitPracticePage', {
      configurable: true,
      get() {
        const value = JSON.parse(data.getElementById('orbit-activity').textContent)
        Object.defineProperty(window, 'OrbitPracticePage', {value, configurable: true})
        return value
      },
    })
  }
  window.media = tables.media
  window.textures = tables.textures
  const front = document.getElementById('orbit-front')
  if (!front) {
    // Existing portable lessons have one complete table before the engine.
    complete(document.getElementById('orbit-embedded').content)
    return tables
  }
  index(front.content)
  // Standalone boots while the browser is still reading the books, textures
  // and experiments. Remember the most recent navigation intent exactly once.
  const status = document.createElement('div')
  status.className = 'sq-boot'
  status.setAttribute('role','status')
  status.textContent = '正在准备离线课程…'
  document.body.append(status)
  const listeners = new AbortController()
  const opts = {capture:true,signal:listeners.signal}
  let button
  function queue(target){
    button?.removeAttribute('aria-busy')
    button=target
    if(button)button.setAttribute('aria-busy','true')
  }
  window.addEventListener('click',event=>{
    const target=event.target.closest?.('button')
    if(!target)return
    event.preventDefault()
    event.stopImmediatePropagation()
    queue(target)
  },opts)
  window.addEventListener('keydown',event=>{
    if(event.isComposing)return
    if(event.key==='Escape'){queue(null);return}
    if(event.key==='/'||((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k')){
      event.preventDefault()
      event.stopImmediatePropagation()
      queue(document.querySelector('.v11-search'))
    }
  },opts)
  window.OrbitPending = new Promise(resolve=>{
    document.addEventListener('DOMContentLoaded',()=>{
      const data=document.getElementById('orbit-embedded')?.content
      const seal=document.getElementById('orbit-complete')
      if(!seal||!data?.getElementById('orbit-activity')||!document.getElementById('orbit-player')||!document.getElementById('orbit-pdf')){
        status.textContent='离线文件不完整，请重新下载并解压后再打开。'
        status.classList.add('damaged')
        document.body.querySelector('#desktop10')?.setAttribute('inert','')
        return
      }
      complete(data)
      // Reassemble the canonical table once. Re-exporting will always use the
      // same complete representation and will never include the live screen.
      data.prepend(front.content)
      front.remove()
      seal.remove()
      status.remove()
      listeners.abort()
      delete window.OrbitPending
      resolve()
      queueMicrotask(()=>{
        const selected=button
        queue(null)
        if(selected?.isConnected)selected.click()
      })
    },{once:true})
  })
  return tables
}

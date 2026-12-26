// Full-resolution images live outside the small localStorage progress document.
// Scope mirrors main.js so a portable lesson cannot list the host's notebook.
let namespace = 'orbit-'
export function setNotebookScope(prefix) { namespace = prefix }
export function pageKey(course) { return JSON.stringify([namespace, course]) }

const database = 'xingqiong-classroom-boards'
let connection
const volatile = new Map()
async function openStore() {
  if (connection) return connection
  connection = new Promise((resolve, reject) => {
    const req = indexedDB.open(database, 1)
    req.onupgradeneeded = () => {
      const table = req.result.createObjectStore('pictures', {keyPath:'id'})
      table.createIndex('page', 'page')
    }
    req.onerror = req.onblocked = () => reject(new Error('浏览器暂时无法打开课堂图册'))
    req.onsuccess = () => {
      const db = req.result
      db.onclose = db.onversionchange = () => { db.close(); connection = undefined }
      resolve(db)
    }
  }).catch(error => { connection = undefined; throw error })
  return connection
}
async function transact(mode, operation) {
  const db = await openStore()
  return new Promise((resolve,reject) => {
    const tx = db.transaction('pictures', mode)
    const request = operation(tx.objectStore('pictures'))
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = () => reject(tx.error || new Error('未能保存画面'))
  })
}
const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
export async function addPicture({course, title, caption, blob}) {
  if (!course || !(blob instanceof Blob) || !blob.size || blob.type !== 'image/png') throw Error('未能生成有效的课堂画面')
  const data = {id:uid(), page:pageKey(course), title, caption, date:Date.now(), blob}
  try {
    await transact('readwrite', table => table.add(data))
    return data
  } catch {
    // Never claim a persistent save when a school policy or quota prevents it.
    data.temporary = true
    volatile.set(data.id,data)
    return data
  }
}
export async function pictures(course) {
  const page = pageKey(course)
  const memory = Array.from(volatile.values()).filter(item => item.page===page)
  let records
  try { records = await transact('readonly', table => table.index('page').getAll(page)) }
  catch { records = [] }
  return [...memory,...records].filter(item=>item.blob instanceof Blob && item.blob.type==='image/png').sort((a,b)=>b.date-a.date)
}
export async function removePicture(record) {
  if (record.temporary) volatile.delete(record.id)
  else await transact('readwrite', table=>table.delete(record.id))
}

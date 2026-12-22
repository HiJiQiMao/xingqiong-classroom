import { stations } from './physics3.js'
import { esc, downloadText } from './offline.js'
import { worksheet, cleanPlan, reviewPlan, normalizeTitle } from './discovery.js'
import { getCourse, keyOf, lesson } from './arena.js'
// Scenarios connect model-scale demonstrations and a numerical experiment.
export const routes = [
  [
    '操场上的影子会报时吗？',
    '看地球自转，移动太阳，再把经度换成时间。',
    [
      ['earth', 0],
      ['shadow', 0],
      ['shadow', 2],
      ['earth', 2],
      ['clock', 2],
    ],
  ],
  [
    '去月球能跳得更远吗？',
    '先比较地月条件，再让小球和单摆作证。',
    [
      ['planets', 1],
      ['projectile', 1],
      ['projectile', 3],
      ['pendulum', 3],
    ],
  ],
  [
    '看不见的水下世界',
    '把浮力、压强和折射放进同一次潜水任务。',
    [
      ['pressure', 0],
      ['float', 0],
      ['float', 2],
      ['bend', 0],
      ['bend', 2],
    ],
  ],
  [
    '给一座山画地图',
    '从旋转体到水平切面，在俯视图里判断坡度。',
    [
      ['solid', 1],
      ['contour', 0],
      ['contour', 1],
      ['contour', 2],
      ['slope', 1],
    ],
  ],
]
export function planner({
  show,
  read,
  save,
  current,
  go,
  modal,
  toast,
  draw,
  compete,
  pack,
  mistakes,
  search,
  rigOpen,
}) {
  // Both the classroom sheet and the desktop work on one draft. Stored copies are detached.
  function empty(title='我的课单') {
    return {title, rows: [], live: false}
  }
  const saved = read('v2-plan', null)
  let state = empty()
  if (saved && typeof saved.title === 'string') {
    try {
      state = saved.rows?.length
        ? {...cleanPlan(saved), live: saved.live === true}
        : empty(normalizeTitle(saved.title))
    } catch { /* Ignore an invalid legacy draft without touching the library. */ }
  }
  const library = []
  const stored = read('v5-plans', [])
  for(const p of Array.isArray(stored) ? stored : []) {
    try { library.push(cleanPlan(p)) } catch { /* One malformed copy must not block the others. */ }
  }
  const listeners = new Set()
  function subscribe(listener) {
    listeners.add(listener)
    return ()=>listeners.delete(listener)
  }
  function emit(reason) {
    for(const listener of listeners)listener(reason)
  }
  const contains = (r) => Boolean(r) && state.rows.some((row) => keyOf(row) === keyOf(r))
  const savedIndex = () => library.findIndex(p=>p.title===state.title)
  function matchesSaved() {
    const p = library[savedIndex()]
    return Boolean(p) && p.rows.length===state.rows.length && p.rows.every((r,i)=>{
      const other=state.rows[i]
      return keyOf(r)===keyOf(other) && Boolean(r.rig)===Boolean(other.rig)
    })
  }
  let jumping = null
  const index = () => {
    const active = jumping || current()
    return active ? state.rows.findIndex((r) => keyOf(r) === keyOf(active)) : -1
  }
  function sync(reason='state') {
    const position=index()
    if(position<0)state.live=false
    save('v2-plan', state)
    const nav = globalThis.document?.querySelector('#app [data-do=plan]')
    nav?.classList.toggle('selected',state.live)
    const label=nav?.querySelector('span')
    if(label)label.textContent = state.live
      ? '课单 ' + (position + 1) + '/' + state.rows.length
      : '备课单'
    emit(reason)
  }
  function jump(i) {
    if (!state.rows.length || !Number.isInteger(i)) return
    const r = state.rows[(i % state.rows.length + state.rows.length) % state.rows.length]
    // The first jump may create the classroom while the desktop still owns the screen.
    jumping = r
    state.live = true
    try {
      modal.close()
      go(getCourse(r), r.index)
      if (r.rig) rigOpen(r.id)
    } finally {
      jumping = null
    }
  }
  function playset() {
    return state.live ? state.rows : null
  }
  function redraw() {
    sync()
    draw()
    return true
  }
  function rename(value) {
    state.title=normalizeTitle(value)
    sync('title')
  }
  function append({id,index,rig}) {
    if (contains({id,index})) return '已经在课单里了'
    if (state.rows.length >= 10) return '已满 10 站，请先保存并新建课单'
    const row=cleanPlan({title:state.title, rows:[{id,index,rig}]}).rows[0]
    state.rows.push(row)
    redraw()
    return `已加入第 ${state.rows.length} 站`
  }
  function reorder(from, to) {
    if(from===to || !Number.isInteger(from) || !Number.isInteger(to) || !state.rows[from] || !state.rows[to])return false
    const [r]=state.rows.splice(from,1)
    state.rows.splice(to,0,r)
    return redraw()
  }
  function drop(i) {
    if(!Number.isInteger(i)||!state.rows[i])return false
    state.rows.splice(i,1)
    return redraw()
  }
  function saveLibrary() {
    save('v5-plans',library)
    emit('library')
    return true
  }
  function store() {
    if(!state.rows.length)return false
    const prior = savedIndex()
    if(matchesSaved())return true
    if(prior >= 0) {
      if(!confirm(`更新已保存的「${state.title}」？原存档将被替换。`))return false
      library.splice(prior,1)
    }
    library.unshift(cleanPlan(state))
    return saveLibrary()
  }
  function remove(i) {
    if(!Number.isInteger(i)||!library[i])return false
    if(!confirm(`从课单库删除「${library[i].title}」？当前编辑内容会保留。`))return false
    library.splice(i,1)
    return saveLibrary()
  }
  function apply(next) {
    if(state.rows.length && !matchesSaved() && !confirm(`「${state.title}」的更改尚未存入课单库。继续会替换当前草稿。`))return false
    state=next
    return redraw()
  }
  function load(i) {
    return Number.isInteger(i) && !!library[i] && apply(cleanPlan(library[i]))
  }
  function use(i) {
    if(!Number.isInteger(i)||!routes[i])return false
    const [title, , items] = routes[i]
    return apply({ title, live: false, rows: items.map(([id, index]) => ({ id, index })) })
  }
  function replace(next) {
    if(apply(cleanPlan(next))) open()
  }
  function exit() {
    state.live = false
    return redraw()
  }
  function output(id) {
    if(!state.rows.length)return
    if (id === 'json') return downloadText(
      JSON.stringify(cleanPlan(state), null, 2), state.title + '.json', 'application/json',
    )
    if (['paper','key'].includes(id)) return downloadText(
      worksheet(state, id === 'key'), state.title + (id === 'key' ? '-教师答案' : '-学生学案') + '.html',
    )
    if(id==='pack')pack?.(state)
    if(id==='race')compete(state.rows)
  }
  const editor = {
    snapshot: () => ({ draft:structuredClone(state), library:structuredClone(library), saved:matchesSaved() }),
    rename, reorder, drop, store, load, remove, use, exit, output,
    canPack:Boolean(pack),
    create:()=>apply(empty()),
    importDraft:(value)=>apply(cleanPlan(value)),
    review:(minutes)=>{
      const p=reviewPlan(mistakes,minutes)
      return p ? apply(p) : null
    }
  }
  function open() {
    const active=current(), included = contains(active),
      rows = state.rows
    show(
      '备课单',
      `<article class="journal planner"><small>按讲课顺序串起 3D 场景与实验台，最多 10 站。左右键换站。三维装置点「进入课堂」回到本课再换站。</small>
  <div class="planDesk"><input id="planName" maxlength="38" aria-label="课单名称" placeholder="输入课单名称" value="${esc(state.title)}"><button data-plan="store" ${rows.length ? '' : 'disabled'}>保存课单</button><button data-plan="empty">新建</button><button data-plan="finder">＋ 快搜选课</button></div>
  ${library.length ? `<div class="planDesk"><select aria-label="保存的课单" id="storedPlans">${library.map((p, i) => `<option value="${i}">${esc(p.title)} · ${p.rows.length} 站</option>`).join('')}</select><button data-plan="load">载入</button><button data-plan="remove">移除存档</button></div>` : ''}
  <div class="planDesk"><select id="reviewTime" aria-label="回练时长">${[10, 20, 30, 45].map((t) => `<option value="${t}">${t} 分钟内</option>`).join('')}</select><button data-plan="review">按错题组课</button><button data-plan="import">导入课单</button><input id="importPlan" type="file" hidden accept=".json,application/json">${rows.length ? '<button data-plan="json">导出课单</button><button data-plan="paper">学生学案</button><button data-plan="key">教师答案</button>' : ''}</div>
  <div role="status" id="planStatus"></div>
  <div class="planTop"><h3><span id="planTitle">${esc(state.title)}</span> <small>${rows.length} / 10</small></h3>${active?`<button data-plan="add" ${included || rows.length >= 10 ? 'disabled' : ''}>${included ? '已在课单' : '+ 添加当前场景'}</button>`:''}</div>
  ${rows.map((r, j) => `<div class="stop"><button data-plan="go${j}">${String(j + 1).padStart(2, '0')}　${getCourse(r).subject} · ${r.rig ? '3D ' + stations[r.id].name + ' / ' : ''}${lesson(r).name}</button><button aria-label="上移" data-plan="up${j}" ${j ? '' : 'disabled'}>↑</button><button aria-label="下移" data-plan="down${j}" ${j === rows.length - 1 ? 'disabled' : ''}>↓</button><button aria-label="移除" data-plan="del${j}">×</button></div>`).join('')}
  ${rows.length ? `<div class="raceActions">${state.live ? '<button data-plan="exit">退出串讲</button>' : ''}${pack ? '<button data-plan="pack">导出随身课件</button>' : ''}<button data-plan="race">课单竞答</button><button data-plan="go0" class="primary">从第一站开始</button></div>` : '<p>从课件库选好场景，再回这里添加。也可以先用下方的一堂示范课。</p>'}
  ${pack && rows.length ? '<small>随身课件可离线打开，包含课单各站的参数、视角、手写批注和 A/B 对照。私人笔记和成绩留在本机。</small>' : ''}
  <h3 class="routeTitle">跨学科示范课</h3><div class="scopes">${routes.map(([title, desc, stops], i) => `<button data-plan="use${i}"><strong>${title}</strong><small>${stops.length} 站 · ${desc}</small></button>`).join('')}</div></article>`,
      true,
    )
    const name = modal.querySelector('#planName'),
      importer = modal.querySelector('#importPlan'),
      status = modal.querySelector('#planStatus')
    name.oninput = () => {
      rename(name.value)
      modal.querySelector('#planTitle').textContent = state.title
    }
    importer.onchange = async () => {
      const file = importer.files[0]
      if (!file) return
      try {
        if (file.size > 50000) throw Error()
        const p = cleanPlan(JSON.parse(await file.text()))
        if (importer.isConnected && modal.open) replace(p)
      } catch {
        status.textContent = '无法导入。请使用星穹课堂导出的 JSON 课单，检查场景是否重复。'
      } finally {
        importer.value = ''
      }
    }
    modal.querySelector('.planner').onclick = (e) => {
      const id = e.target.closest('[data-plan]')?.dataset.plan
      if (!id) return
      const i = Number(id.slice(-1)),
        selected = Number(modal.querySelector('#storedPlans')?.value)
      if (id === 'finder') return search()
      if (id === 'empty') return editor.create() && open()
      if (id === 'store') {
        if (!store())return
        open()
        modal.querySelector('#planStatus').textContent = '已保存到本机课单库，可导出 JSON 备份'
        return
      }
      if (id === 'remove') return remove(selected) && open()
      if (id === 'load') return load(selected) && open()
      if (id === 'review') {
        const result=editor.review(Number(modal.querySelector('#reviewTime').value))
        if (result === null) status.textContent = '暂时没有错题。完成测验后，会优先安排待订正的题目，每站预留 5 分钟。'
        else if(result)open()
        return
      }
      if (id === 'import') return importer.click()
      if (['json','paper','key','pack','race'].includes(id))return output(id)
      if (id.startsWith('go')) return jump(i)
      if (id === 'exit') {
        exit()
        modal.close()
        toast('已返回普通场景，保留课单')
        return
      }
      if (id.startsWith('use')) return use(i) && open()
      if (id === 'add' && active && !included && rows.length < 10) append(active)
      if (id.startsWith('del')) drop(i)
      if (id.startsWith('up')) reorder(i,i-1)
      if (id.startsWith('down')) reorder(i,i+1)
      open()
    }
  }
  return {
    editor, subscribe, search,
    replace,
    append,
    contains,
    count: () => state.rows.length,
    open,
    jump,
    sync,
    index,
    playset,
    move: (n) => jump(index() + n),
  }
}

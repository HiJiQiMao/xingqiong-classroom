import {
  createElement,
  Search,
  X,
  Plus,
  Download,
  BookOpen,
  ChevronRight,
  ListChecks,
  ClipboardCheck,
  FlaskConical,
  Box,
} from 'lucide'
import { lookup, findItems } from './discovery.js'
import { keyOf } from './arena.js'
import { exportTopic, esc } from './offline.js'
import { makeReader } from './reader.js'
const icons = new Map()
function icon(ref, size = 18) {
  if (!icons.has(ref)) icons.set(ref, new Map())
  const cache = icons.get(ref)
  if (!cache.has(size))
    cache.set(
      size,
      createElement(ref, { width: size, height: size, 'stroke-width': 1.85, 'aria-hidden': 'true' })
        .outerHTML,
    )
  return cache.get(size)
}
export function installDesk({
  showExplore,
  read,
  save,
  scope,
  plan,
  studio,
  modal,
  go,
  current,
  quiz,
  preview,
}) {
  const panel = document.createElement('dialog')
  panel.id = 'finder'
  panel.setAttribute('aria-label', '快搜与选课')
  document.body.append(panel)
  const lab = () => studio.visible()
  const recent = () => {
    const list = read('v5-recent', [])
    return Array.isArray(list) ? list.filter((k) => lookup.has(k)) : []
  }
  const visible = () => panel.open || reader.visible()
  const present = () => lookup.get(lab() ? '@' + studio.current() : keyOf(current()))
  function launch(x, test = false) {
    save('v5-recent', [x.key, ...recent().filter((k) => k !== x.key)].slice(0, 8))
    if (panel.open) panel.close()
    reader.close()
    if (modal.open) modal.close()
    if (x.rig && !test) {
      studio.open(x.id)
      return
    }
    if (lab()) studio.close('exit')
    go(x.course, x.index, !test)
    if (test) quiz()
  }
  function showPlan() {
    adding = false
    panel.close()
    reader.close()
    if (lab()) studio.close('exit')
    plan.open()
  }
  const reader = makeReader({
    showExplore,
    read,
    save,
    scope,
    launch,
    present,
    preview,
    choose: (cb) => search(false, cb),
  })
  function book() {
    if (lab()) studio.suspend()
    reader.open()
  }
  let adding = false
  const q = (s) => panel.querySelector(s)
  function search(add = false, pick = null) {
    if (panel.open) {
      q('input')?.focus()
      return
    }
    if (lab()) studio.suspend()
    adding = add
    panel.innerHTML = `<div class="qTop">${icon(Search, 23)}<input type="search" aria-label="全文快搜" aria-controls="finderResults" placeholder="搜索课件、问题或知识点" autocomplete="off"><button data-q="close" aria-label="关闭快搜">${icon(X, 22)}</button></div><div class="qFilter">${['全部', '3D 探究', '物理', '化学', '生物', '地理', '数学', '英语'].map((f, j) => `<button data-field="${f}" aria-pressed="${!j}" class="${j ? '' : 'on'}">${f}</button>`).join('')}</div><div class="qInfo"><b></b><span role="status"></span></div><div class="qResults" id="finderResults"></div><div class="qFoot"><span role="status"></span>${pick ? '' : `<button data-q="book">${icon(BookOpen)}教材</button><button data-q="plan">${icon(ListChecks)}<b></b></button>`}</div>`
    const bar = q('input'),
      results = q('.qResults'),
      msg = q('.qFoot span'),
      rec = [...new Set([present()?.key, ...recent()])],
      cache = new Map(),
      downloadable = Boolean(document.getElementById('orbit-player') || !import.meta.env.DEV)
    let items = [],
      at = 0,
      field = '全部'
    function counter() {
      if (!pick) q('.qFoot b').textContent = `${add ? '完成选课' : '查看课单'} ${plan.count()}/10`
    }
    function select(i, scroll = true) {
      if (!items.length) return
      results.children[at]?.classList.remove('chosen')
      at = (i + items.length) % items.length
      const next = results.children[at]
      next.classList.add('chosen')
      bar.setAttribute('aria-activedescendant', next.id)
      if (scroll) next.scrollIntoView({ block: 'nearest' })
    }
    const status = () => {
      msg.textContent = pick
        ? '点击实验，关联到教材当前页'
        : add
          ? '点场景即可连续选课，装置会与基础场景配对'
          : '↑ ↓ 选择　↵ 打开　＋ 加入课单'
    }
    // Reuse the same nodes while narrowing or clearing a search, including their pending download state.
    function rowFor(x, i) {
      let row = cache.get(x.key)
      if (!row) {
        const title = esc(x.name)
        row = document.createElement('div')
        row.className = 'qRow'
        row.id = 'finder-item-' + cache.size
        row.innerHTML = `<button data-q="jump" class="qJump" title="${title}"><i class="${x.rig ? 'rig' : x.course.instrument ? 'lab' : 'space'}">${icon(x.rig ? FlaskConical : x.course.instrument ? ClipboardCheck : Box, 21)}</i><span><strong>${title}</strong><small>${x.course.subject} · ${x.type}　/　${esc(x.course.title)}</small></span>${pick ? icon(ChevronRight) : ''}</button>`
        if (!pick)
          row.insertAdjacentHTML(
            'beforeend',
            `<button data-q="quiz" title="随堂测验" aria-label="随堂测验">${icon(ClipboardCheck)}</button>${downloadable ? `<button data-q="single" title="保存独立单课 · ${esc(x.course.title)}" aria-label="保存独立单课">${icon(Download)}</button>` : ''}<button data-q="add" title="加入课单${x.rig ? ' · 联动基础场景' : ''}" aria-label="加入课单">${icon(Plus)}</button>`,
          )
        cache.set(x.key, row)
      }
      if (!pick && plan.contains(x)) {
        const addButton = row.querySelector('[data-q=add]')
        if (!addButton.disabled) {
          addButton.disabled = true
          addButton.textContent = '✓'
          addButton.title = '已加入课单'
        }
      }
      row.dataset.item = i
      return row
    }
    function render() {
      const search = bar.value.trim()
      results.children[at]?.classList.remove('chosen')
      bar.removeAttribute('aria-activedescendant')
      items = findItems(search, rec).filter(
        (x) => field === '全部' || field === x.course.subject || field === x.type,
      )
      q('.qInfo b').textContent = pick
        ? '为标记选择实验'
        : add
          ? '连续选课'
          : search || field !== '全部'
            ? '匹配结果'
            : '当前与最近使用优先'
      q('.qInfo span').textContent = `${items.length} 个入口`
      status()
      counter()
      results.replaceChildren(...items.map(rowFor))
      if (!items.length) results.innerHTML = '<p>没有匹配的课件。可换个关键词或切换到「全部」。</p>'
      at = 0
      select(0, false)
      results.scrollTop = 0
    }
    function choose(x) {
      if (!x) return
      if (pick) {
        panel.close()
        pick(x)
      } else if (add) append(x)
      else launch(x)
    }
    function append(x) {
      msg.textContent = plan.append(x)
      counter()
      items.forEach(rowFor)
    }
    let previous = ''
    bar.oninput = (e) => {
      if (e.isComposing || previous === bar.value) return
      previous = bar.value
      render()
    }
    bar.oncompositionend = () => bar.oninput({ isComposing: false })
    bar.onkeydown = (e) => {
      if (e.isComposing) return
      if (['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
        e.preventDefault()
        if (e.key === 'Enter') choose(items[at])
        else select(at + (e.key === 'ArrowDown' ? 1 : -1))
      }
    }
    panel.onclick = async (e) => {
      const el = e.target.closest('button')
      if (!el) return
      if (el.dataset.field) {
        q('.qFilter .on').setAttribute('aria-pressed', 'false')
        q('.qFilter .on').classList.remove('on')
        el.setAttribute('aria-pressed', 'true')
        el.classList.add('on')
        field = el.dataset.field
        render()
        bar.focus()
        return
      }
      const x = items[+el.closest('[data-item]')?.dataset.item]
      switch (el.dataset.q) {
        case 'jump':
          return choose(x)
        case 'add':
          return append(x)
        case 'quiz':
          return launch(x, true)
        case 'plan':
          return showPlan()
        case 'close':
          return panel.close()
        case 'book':
          panel.close()
          return book()
        case 'single':
          el.disabled = true
          msg.textContent = '正在生成单课…'
          try {
            await exportTopic(x.course, x.index, x.rig)
            msg.textContent = '已生成「' + x.course.title + '」单课，未带入个人记录'
          } catch {
            msg.textContent = '生成失败，请使用新版 Chrome 或 Edge 打开完整离线版。'
          } finally {
            el.disabled = false
          }
          break
      }
    }
    render()
    panel.showModal()
    bar.focus()
  }
  panel.onclose = () => {
    if (panel.open) return
    panel.onclick = null
    panel.replaceChildren()
    if (adding && modal.open && modal.querySelector('.planner')) {
      adding = false
      plan.open()
    }
  }
  document.addEventListener(
    'keydown',
    (e) => {
      if (
        e.isComposing ||
        e.defaultPrevented ||
        document.querySelector('.lab-popup[open],#practicum[open],#explore[open],#e8-link[open]')
      )
        return
      const typing = e.target.closest('input,textarea,select,[contenteditable]')
      if (
        (e.key === '/' && !typing && !e.altKey && !e.metaKey && !e.ctrlKey) ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')
      ) {
        e.preventDefault()
        if (panel.open) {
          q('input').focus()
          return
        }
        if (reader.visible()) return reader.pick()
        search(Boolean(modal.open && modal.querySelector('.planner')))
      }
    },
    true,
  )
  return { visible, search, book, close: () => { if (panel.open) panel.close(); reader.close() } }
}

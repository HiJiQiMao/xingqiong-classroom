import { chapters } from './explore-model.js'
import {
  createElement,
  Scan,
  Redo2,
  PanelRight,
  X,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  FileUp,
  MapPin,
  PenLine,
  Trash2,
  Undo2,
  BookMarked,
  Expand,
  Search,
  Bookmark,
  ArrowUpRight,
  Highlighter,
} from 'lucide'
import { paint } from './bench.js'
import { daylight } from './daylab.js'
import { courses } from './courses.js'
import { lookup, suggest } from './discovery.js'
import { learning } from './learning.js'
import { bindPaperScreen } from './podium/paper.js'
import { esc, parsePDF } from './offline.js'
import { prompts } from './prompts.js'
const symbol = (ref, n = 17) =>
  createElement(ref, { width: n, height: n, 'stroke-width': 1.9, 'aria-hidden': 'true' }).outerHTML
const button = (key, label, svg, full = false) =>
  `<button data-b="${key}" title="${label}" aria-label="${label}">${symbol(svg)}${full ? `<span>${label}</span>` : ''}</button>`
const uid = () =>
  crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)
const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
// Blobs live outside the small browser preference store. Never serialize them into a shared lesson.
let database
async function fileStore(op, key, value) {
  const db = await (database ??= new Promise((resolve, reject) => {
    const r = indexedDB.open('orbit-local-library', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('files')
    r.onsuccess = () => {
      const db = r.result
      db.onclose = db.onversionchange = () => {
        database = null
        db.close()
      }
      resolve(db)
    }
    r.onerror = () => {
      database = null
      reject(r.error)
    }
  }))
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', op === 'get' ? 'readonly' : 'readwrite'),
      table = tx.objectStore('files')
    const req = op === 'put' ? table.put(value, key) : table[op](key)
    tx.oncomplete = () => resolve(req.result)
    tx.onabort = () => reject(tx.error)
  })
}
export function makeReader({ showExplore, read, save, launch, present, preview, choose }) {
  const dialog = document.createElement('dialog')
  dialog.id = 'folio'
  dialog.setAttribute('aria-label', '教材与实验')
  document.body.append(dialog)
  const q = (s) => dialog.querySelector(s),
    act = (k) => q(`[data-b="${k}"]`)
  dialog.innerHTML = `<div class="fHead"><b>${symbol(BookMarked, 21)}教材</b><button type="button" data-home10 class="home10-inline" title="回到星穹桌面">⌂ 桌面</button><select id="books" aria-label="切换教材"></select>${button('import', '导入 PDF / 图片', FileUp, true)}<input hidden type="file" id="bookFile" accept="application/pdf,image/png,image/jpeg,image/webp,.pdf">${button('remove', '移除教材', Trash2)}${button('aside', '目录与笔记', PanelRight)}${button('close', '关闭教材', X)}</div>
 <div class="fBody"><div class="fMain"><div class="fBar"><div class="fPages" role="group" aria-label="页码导航">${button('prev', '上一页', ChevronLeft)}<input aria-label="页码" type="number" id="pageNo" min="1" inputmode="numeric"><span id="total"></span>${button('next', '下一页', ChevronRight)}</div><div class="fMagnify" role="group" aria-label="缩放页面">${button('minus', '缩小', Minus)}${button('fit', '适合宽度', Expand)}<small id="zoom"></small>${button('plus', '放大', Plus)}</div><div class="fMarkup" role="group" aria-label="标记与批注">${button('cutout', '框题', Scan, true)}${button('marker', '加标记', MapPin, true)}${button('pen', '批注', PenLine, true)}${button('high', '荧光笔', Highlighter)}${button('undo', '撤销上笔', Undo2)}${button('redo', '重做上笔', Redo2)}${button('star', '收藏本页', Bookmark)}</div></div>
 <div class="paperWell"><div id="sheet"><div class="pageContent"></div><svg id="scribble" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg><div class="pinLayer"></div></div></div></div>
 <div class="fAside"><div class="fTag">目录与笔记</div><h2 id="fTitle"></h2><select id="jumpPage" aria-label="目录与书签"></select>
 <div id="fStatus" role="status"></div><div class="linked"></div><div class="suggestHead"><strong>本页实验</strong>${button('choose', '找实验', Search, true)}</div><div class="suggestions"></div>
 <label class="fNote">本页备课笔记<textarea maxlength="2500" placeholder="记下提问、讲解要点或班级进度…"></textarea></label><p class="fPrivacy">PDF 原件和私人笔记保存在本机。明确加入串讲的页面会随课件导出。更换设备或清除浏览数据前请保留原件。</p></div></div>`
  const linkDialog = document.createElement('dialog')
  linkDialog.id = 'e8-link'
  linkDialog.setAttribute('aria-label', '选择要关联的精品课')
  dialog.append(linkDialog)
  const guide = { id: 'guide', name: '星穹探究读本', kind: 'built', count: courses.length, page: 1 }
  const stored = read('v5-shelf', null)
  const shelf =
    Array.isArray(stored?.books) && stored.books[0]?.id === guide.id
      ? stored
      : { books: [guide], active: guide.id }
  // Update the built-in label in place without changing imported titles or their identifiers.
  Object.assign(shelf.books[0], { name: guide.name, count: guide.count, kind: guide.kind })
  let book = shelf.books.find((b) => b.id === shelf.active) || shelf.books[0],
    paper,
    resource,
    revision = 0,
    zoom = 1,
    mode = '',
    draw = null,
    renderTask = null,
    loading = false,
    noteTimer = 0,
    undoStack = [],
    inkFrame = 0
  const pageKey = () => `v5-paper-${book.id}-${book.page}`
  const paperBoard=bindPaperScreen(dialog,{
    get:()=>({course:pageKey(),title:`${book.name} · 第 ${book.page} 页`,caption:book.kind==='built'?courses[book.page-1].title:`第 ${book.page} 页`}),
    reset:()=>tool(),resize:size,
  })
  const message = (text) => (q('#fStatus').textContent = text)
  const saveBooks = () => save('v5-shelf', shelf)
  function flushNote() {
    if (noteTimer) savePage()
  }
  function savePage() {
    clearTimeout(noteTimer)
    noteTimer = 0
    if (!paper) return
    save(pageKey(), paper)
    const marked =
      paper.star || paper.pins.length || paper.crops?.length || paper.note || paper.ink.length
    book.marks ??= {}
    updateButtons()
    const summary = marked
      ? [
          paper.star ? '★' : '',
          paper.pins.length ? '实验' : '',
          paper.crops?.length ? '框题' : '',
          paper.note ? '笔记' : '',
          paper.ink.length ? '批注' : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : ''
    if ((book.marks[book.page] || '') === summary) return
    if (summary) book.marks[book.page] = summary
    else delete book.marks[book.page]
    saveBooks()
    options()
  }
  function updateButtons() {
    act('star').classList.toggle('active', Boolean(paper?.star))
    act('star').setAttribute('aria-pressed', String(Boolean(paper?.star)))
    act('undo').disabled = !paper?.ink.length
    act('redo').disabled = !undoStack.length
    act('minus').disabled = zoom <= 0.5
    act('plus').disabled = zoom >= 3
  }
  function options() {
    q('#books').innerHTML = shelf.books
      .map(
        (b) =>
          `<option value="${esc(b.id)}" ${b === book ? 'selected' : ''}>${esc(b.name)} · ${b.count} 页</option>`,
      )
      .join('')
    q('#jumpPage').innerHTML =
      '<option value="">目录与书签</option>' +
      (book.kind === 'built'
        ? courses
            .map(
              (c, i) =>
                `<option value="${i + 1}" ${book.page === i + 1 ? 'selected' : ''}>${i + 1}　${c.title} ${esc(book.marks?.[i + 1] || '')}</option>`,
            )
            .join('')
        : Object.entries(book.marks || {})
            .map(([p, t]) => `<option value="${esc(p)}">第 ${esc(p)} 页　${esc(t)}</option>`)
            .join(''))
    act('remove').hidden = book.kind === 'built'
    updateButtons()
  }
  function tool(next = '') {
    finishStroke()
    mode = next
    for (const id of ['marker', 'pen', 'high', 'cutout']) {
      act(id).classList.toggle('active', next === id)
      act(id).setAttribute('aria-pressed', String(next === id))
    }
    q('#sheet').classList.toggle('marking', Boolean(mode))
    q('#scribble').style.touchAction = mode ? 'none' : 'auto'
    message(
      mode === 'cutout'
        ? '请按住并拖出题目范围，松手后关联精品课。'
        : mode === 'marker'
          ? '点页面任意位置，选择要关联的实验。'
          : mode
            ? '在页面上写画，再点一次工具退出。'
            : '点实验直接进入，点顶部「教材」回到此页。',
    )
  }
  function size() {
    const base = dialog.classList.contains('pd-teach-paper') ? Math.min(1600,innerWidth*.93) : book.kind === 'built' ? 850 : 980
    const w = Math.max(255, Math.min(base, q('.paperWell').clientWidth - 32))
    q('#sheet').style.width = Math.round(w * zoom) + 'px'
    q('#zoom').textContent = Math.round(zoom * 100) + '%'
    updateButtons()
  }
  // Keep the paper location under the centre of the viewport when zooming.
  function zoomTo(factor) {
    const well = q('.paperWell'),
      sheet = q('#sheet')
    const before = sheet.getBoundingClientRect(),
      view = well.getBoundingClientRect()
    const cx = view.left + well.clientWidth / 2,
      cy = view.top + well.clientHeight / 2
    const x = (cx - before.left) / before.width,
      y = (cy - before.top) / before.height
    zoom = factor
    size()
    const after = sheet.getBoundingClientRect()
    if (before.width && before.height)
      well.scrollBy(after.left + after.width * x - cx, after.top + after.height * y - cy)
  }
  new ResizeObserver(() => {
    if (dialog.open) size()
  }).observe(q('.paperWell'))
  const link = (x, label = '') =>
    `<button class="fLink" data-launch="${x.key}"><span><small>${label}${x.type} · ${x.course.subject}</small><b>${esc(x.name)}</b></span>${symbol(ArrowUpRight, 17)}</button>`
  // Store only normalized rectangles and the selected local lesson. Recreate pixels from the page on demand.
  function cropPreview(r) {
    const src = q('.pageContent canvas, .pageContent img')
    if (!src) return null
    const w = src.naturalWidth || src.width,
      h = src.naturalHeight || src.height
    const piece = document.createElement('canvas'),
      sx = Math.floor(w * r.x),
      sy = Math.floor(h * r.y)
    piece.width = Math.max(1, Math.min(w - sx, Math.ceil(w * (r.x + r.w)) - sx))
    piece.height = Math.max(1, Math.min(h - sy, Math.ceil(h * (r.y + r.h)) - sy))
    const ctx = piece.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(src, -sx, -sy)
    const image = new Image()
    image.src = piece.toDataURL('image/png')
    if (image.src === 'data:,') return null
    image.alt = '框选的题目'
    return image
  }
  function enter(r, img = cropPreview(r)) {
    if (!img || !chapters[r.i]) return message('请重新载入当前页。')
    dialog.close()
    showExplore(r.i, img)
  }
  function promptLink(r) {
    if (r.w < 0.02 || r.h < 0.012) {
      message('所选区域太小，请重新拖动。')
      return
    }
    const key = pageKey(),
      image = cropPreview(r)
    if (!image) return message('无法显示框题预览，请缩小范围后重试。')
    linkDialog.innerHTML = `<div><strong>这道题要用哪一课讲？</strong><button aria-label="取消框题" data-drop>${symbol(X)}</button></div><section></section><p>手动关联模型，原题保留在本机。模型参数可在课内调整。</p><div class="e8-links">${chapters.map((item, i) => `<button data-attach="${i}">${item.name}${symbol(ArrowUpRight)}</button>`).join('')}</div>`
    linkDialog.querySelector('section').append(image)
    linkDialog.onclick = (e) => {
      e.stopPropagation()
      const el = e.target.closest('button')
      if (!el) return
      linkDialog.close()
      if (el.dataset.attach == null || key !== pageKey()) return
      r.i = Number(el.dataset.attach)
      ;(paper.crops ??= []).push(r)
      savePage()
      pins()
      enter(r, image)
    }
    linkDialog.showModal()
  }
  linkDialog.onclose = () => {
    if (linkDialog.open) return
    linkDialog.onclick = null
    linkDialog.replaceChildren()
  }
  function pins() {
    q('.pinLayer').innerHTML = paper.pins
      .map(
        (pt, i) =>
          `<button class="pin" style="left:${pt.x * 100}%;top:${pt.y * 100}%" data-launch="${esc(pt.key)}" aria-label="标记 ${i + 1} ${esc(lookup.get(pt.key)?.name)}" title="${esc(lookup.get(pt.key)?.name)}">${i + 1}</button>`,
      )
      .join('')
    q('.linked').innerHTML = paper.pins
      .map((pt, i) =>
        lookup.has(pt.key)
          ? `<div>${link(lookup.get(pt.key), '标记 ' + (i + 1) + '　')}<button data-cut="${i}" aria-label="删除标记">${symbol(X, 14)}</button></div>`
          : '',
      )
      .join('')
    for (const [idx, r] of (paper.crops || []).entries()) {
      const ch = chapters[r.i]
      if (!ch) continue
      const box = document.createElement('button')
      box.className = 'e8-rect'
      box.dataset.box = idx
      box.title = '进入' + ch.name
      Object.assign(box.style, {
        left: r.x * 100 + '%',
        top: r.y * 100 + '%',
        width: r.w * 100 + '%',
        height: r.h * 100 + '%',
      })
      box.innerHTML = `<span>${idx + 1} · ${ch.name}</span>`
      q('.pinLayer').append(box)
      q('.linked').insertAdjacentHTML(
        'beforeend',
        `<div><button class="fLink" data-box="${idx}"><b>框题 ${idx + 1} · ${ch.name}</b>${symbol(ArrowUpRight)}</button><button data-removebox="${idx}" aria-label="删除框题 ${idx + 1}">${symbol(X, 14)}</button></div>`,
      )
    }
  }
  const pathOf = (line) => `M${line.pts.map((p) => p.join(',')).join(' L')}`
  function stroke(line) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    el.setAttribute('fill', 'none')
    el.setAttribute('vector-effect', 'non-scaling-stroke')
    el.setAttribute('stroke-linejoin', 'round')
    el.setAttribute('stroke-linecap', 'round')
    el.setAttribute('stroke', line.high ? '#ffd524' : '#ef385b')
    el.setAttribute('stroke-opacity', line.high ? '.46' : '1')
    el.setAttribute('stroke-width', line.high ? '17' : '3')
    el.setAttribute('d', pathOf(line))
    q('#scribble').append(el)
    return el
  }
  function pick(x = 0.5, y = 0.5) {
    if (loading || !paper || linkDialog.open) return
    tool()
    const key = pageKey()
    choose((item) => {
      if (!dialog.open || key !== pageKey()) return
      const position = paper.pins.findIndex((p) => p.x === x && p.y === y)
      if (position >= 0) y = clamp(y + 0.06 * paper.pins.length, 0.04, 0.96)
      paper.pins.push({ x, y, key: item.key })
      pins()
      savePage()
      message('已绑定「' + item.name + '」，点击页内数字即可进入。')
    })
  }
  const layer = q('#scribble')
  const point = (e, r = layer.getBoundingClientRect()) => {
    return [
      Math.round(clamp((e.clientX - r.left) / r.width, 0, 1) * 100000) / 100,
      Math.round(clamp((e.clientY - r.top) / r.height, 0, 1) * 100000) / 100,
    ]
  }
  function inkPaint() {
    inkFrame = 0
    if (!draw || draw.box) return
    draw.el.setAttribute('d', draw.path)
  }
  function finishStroke() {
    if (!draw) return
    if (inkFrame) {
      cancelAnimationFrame(inkFrame)
      inkPaint()
    }
    const current = draw
    draw = null
    if (current.box) current.el.remove()
    else savePage()
    if (layer.hasPointerCapture(current.id)) layer.releasePointerCapture(current.id)
  }
  function reviseInk(redo) {
    finishStroke()
    if (redo) {
      const next = undoStack.pop()
      if (!next) return
      paper.ink.push(next)
      stroke(next)
    } else {
      const line = paper.ink.pop()
      if (!line) return
      undoStack.push(line)
      layer.lastElementChild?.remove()
    }
    savePage()
  }
  layer.onpointerdown = (e) => {
    if (!paper || loading || draw || e.button !== 0) return
    const [a, b] = point(e)
    if (mode === 'cutout') {
      layer.setPointerCapture(e.pointerId)
      const el = document.createElement('div')
      el.className = 'e8-rect selecting'
      q('.pinLayer').append(el)
      draw = { id: e.pointerId, el, a, b, box: true }
      return
    }
    if (mode === 'marker') {
      pick(clamp(a / 1000, 0.05, 0.95), clamp(b / 1000, 0.04, 0.96))
      return
    }
    if (!mode) return
    layer.setPointerCapture(e.pointerId)
    const line = {
      high: mode === 'high',
      pts: [
        [a, b],
        [a, b],
      ],
    }
    paper.ink.push(line)
    undoStack = []
    draw = { id: e.pointerId, line, el: stroke(line), path: pathOf(line) }
    updateButtons()
  }
  layer.onpointermove = (e) => {
    if (draw?.id !== e.pointerId) return
    if (draw.box) {
      const [x, y] = point(e),
        { a, b, el } = draw
      draw.r = {
        x: Math.min(a, x) / 1000,
        y: Math.min(b, y) / 1000,
        w: Math.abs(a - x) / 1000,
        h: Math.abs(b - y) / 1000,
      }
      const r = draw.r
      Object.assign(el.style, {
        left: r.x * 100 + '%',
        top: r.y * 100 + '%',
        width: r.w * 100 + '%',
        height: r.h * 100 + '%',
      })
      return
    }
    // Keep all coordinates, but only update the SVG once per repaint.
    const samples = e.getCoalescedEvents?.(),
      bounds = layer.getBoundingClientRect()
    for (const sample of samples?.length ? samples : [e]) {
      const pos = point(sample, bounds),
        last = draw.line.pts.at(-1)
      if (last[0] === pos[0] && last[1] === pos[1]) continue
      draw.line.pts.push(pos)
      draw.path += ' L' + pos.join(',')
    }
    if (!inkFrame) inkFrame = requestAnimationFrame(inkPaint)
  }
  layer.onpointerup = (e) => {
    if (draw?.id !== e.pointerId) return
    layer.onpointermove(e)
    if (!draw.box) return finishStroke()
    const { r, el } = draw
    el.remove()
    draw = null
    tool()
    promptLink(r)
  }
  layer.onlostpointercapture = layer.onpointercancel = (e) => {
    if (draw?.id === e.pointerId) finishStroke()
  }
  function built(c, i) {
    const hero = c.id === 'planets' ? 2 : 0,
      s = c.scenes[hero]
    // Paint the active diagram directly into the page. Library cards use smaller previews.
    const image = c.instrument ? document.createElement('canvas') : new Image()
    if (c.instrument) {
      const drawModel = () =>
        paint(
          image,
          {
            course: c,
            index: hero,
            param: s.target,
            labels: false,
            progress: 0.35,
            layers: [false, true, true],
          },
          3,
        )
      image.setAttribute('role', 'img')
      image.setAttribute('aria-label', s.name + '模型')
      drawModel()
      if (!daylight().complete)
        daylight().addEventListener(
          'load',
          () => {
            if (image.isConnected) drawModel()
          },
          { once: true },
        )
    } else {
      image.alt = s.name + '模型'
      image.src = preview(c, hero)
    }
    q('.pageContent').innerHTML =
      `<div class="spread"><div class="fMast"><b>星穹探究读本</b><span>第 ${String(i + 1).padStart(2, '0')} 页</span></div><h1>${c.title}</h1><p>${prompts[c.id]}</p><div class="fPhoto"><span>${c.subject}　·　${learning[c.id][1]}</span></div><div class="fQuestion"><b>动手验证</b><p>${c.id === 'planets' ? '打开卫星绕行，点「双星对照」，只改变 B 星高度。' : s.guide}</p></div><div class="fQuestion"><b>思考</b><p>${c.id === 'planets' ? '当 A 星刚好绕行一圈，B 星走了几圈？' : s.question}</p></div><small>适用学段　${learning[c.id][0]}</small></div>`
    q('.fPhoto').prepend(image)
    return [lookup.get('@' + c.id), ...c.scenes.map((_, j) => lookup.get(c.id + '-' + j))].filter(
      Boolean,
    )
  }
  async function load(b, file) {
    const source = file || (await fileStore('get', b.id))
    if (!source) throw Error('missing')
    if (b.kind === 'pic') {
      const img = new Image(),
        url = URL.createObjectURL(source)
      img.src = url
      try {
        await img.decode()
      } finally {
        URL.revokeObjectURL(url)
      }
      return { id: b.id, img }
    }
    return { id: b.id, pdf: await parsePDF(source) }
  }
  // Keep at most one previous PDF raster. Never cache the editable ink layer.
  let cachedPage = null,
    activePage = null
  function release() {
    cachedPage = activePage = null
    renderTask?.cancel()
    renderTask = null
    resource?.pdf?.destroy().catch(() => {})
    resource = null
  }
  async function display(n) {
    finishStroke()
    flushNote()
    undoStack = []
    const rev = ++revision
    renderTask?.cancel()
    renderTask = null
    loading = true
    draw = null
    book.page = clamp(Math.round(n) || 1, 1, book.count)
    shelf.active = book.id
    paperBoard.sync()
    saveBooks()
    paper = read(pageKey(), { note: '', pins: [], ink: [], star: false })
    options()
    tool()
    size()
    const num = book.page,
      custom = book.kind !== 'built',
      content = q('.pageContent')
    q('#pageNo').max = book.count
    q('#pageNo').value = num
    q('#total').textContent = '/ ' + book.count
    act('next').disabled = num === book.count
    act('prev').disabled = num === 1
    q('.fMain').setAttribute('aria-busy', 'true')
    q('#fTitle').textContent = custom ? `第 ${num} 页` : courses[num - 1].title
    q('textarea').value = paper.note
    q('.paperWell').scrollTo(0, 0)
    q('.fAside').scrollTop = 0
    q('.fBody').scrollTop = 0
    content.replaceChildren()
    q('.suggestions').replaceChildren()
    q('.linked').replaceChildren()
    q('.pinLayer').replaceChildren()
    layer.replaceChildren()
    try {
      let recommendations = []
      if (!custom) recommendations = built(courses[num - 1], num - 1)
      else {
        message('正在读取本地文件…')
        if (resource?.id !== book.id) {
          release()
          const next = await load(book)
          if (rev !== revision) {
            next.pdf?.destroy().catch(() => {})
            return
          }
          resource = next
        }
        if (resource.img) content.append(resource.img)
        else {
          if (cachedPage?.num === num || activePage?.num === num) {
            if (activePage?.num !== num) [cachedPage, activePage] = [activePage, cachedPage]
            content.append(activePage.canvas)
            recommendations = activePage.recommendations
          } else {
            const page = await resource.pdf.getPage(num)
            if (rev !== revision) return
            const base = page.getViewport({ scale: 1 }),
              viewport = page.getViewport({
                scale: Math.min(2200 / base.width, 3400 / base.height),
              })
            const canvas = document.createElement('canvas')
            canvas.width = Math.floor(viewport.width)
            canvas.height = Math.floor(viewport.height)
            const task = page.render({ canvasContext: canvas.getContext('2d'), viewport })
            renderTask = task
            await task.promise
            if (rev !== revision) return
            renderTask = null
            content.append(canvas)
            const words = await page.getTextContent().catch(() => ({ items: [] }))
            if (rev !== revision) return
            recommendations = suggest(words.items.map((t) => t.str).join(''))
            page.cleanup()
            cachedPage = activePage
            activePage = { num, canvas, recommendations }
          }
        }
        tool()
      }
      if (rev !== revision) return
      q('.suggestions').innerHTML =
        recommendations.map((x) => link(x)).join('') ||
        '<p>未匹配到文字。可用「找实验」手动关联，也可在页面上加标记。</p>'
      pins()
      paper.ink.forEach(stroke)
    } catch (err) {
      if (rev !== revision) return
      console.warn('PDF render:', err.name, err.message, err.stack?.slice(0, 250))
      message('无法读取此页。请检查文件权限或换一份未加密的 PDF。')
      content.innerHTML = '<div class="badPage">此页无法显示，可切换教材或重新导入。</div>'
    } finally {
      if (rev === revision) {
        loading = false
        q('.fMain').setAttribute('aria-busy', 'false')
      }
    }
  }
  const input = q('#bookFile')
  input.onchange = async () => {
    const file = input.files[0]
    input.value = ''
    if (!file) return
    if (!/\.(pdf|png|jpe?g|webp)$/i.test(file.name)) {
      message('支持 PDF、PNG、JPG 和 WebP。')
      return
    }
    const expected = revision
    const b = {
      id: uid(),
      name: file.name.replace(/\.[^.]+$/, '').slice(0, 100),
      page: 1,
      count: 1,
      kind: /\.pdf$/i.test(file.name) ? 'pdf' : 'pic',
    }
    message('正在检查页数并存入本机…')
    act('import').disabled = true
    let next
    try {
      next = await load(b, file)
      b.count = next.pdf?.numPages || 1
      await fileStore('put', b.id, file)
      shelf.books.push(b)
      saveBooks()
      if (!dialog.open || revision !== expected) {
        if (dialog.open) options()
        next.pdf?.destroy().catch(() => {})
        return
      }
      finishStroke()
      flushNote()
      release()
      resource = next
      book = b
      zoom = 1
      await display(1)
    } catch (e) {
      next?.pdf?.destroy().catch(() => {})
      if (!dialog.open || revision !== expected) return
      message(
        e.name === 'QuotaExceededError'
          ? '本机空间不足，请释放存储后重新导入。'
          : e.name === 'PasswordException'
            ? '此 PDF 需要密码，请先另存为无密码文件。'
            : '导入失败，请检查文件是否损坏，或允许当前浏览器存储本地数据。',
      )
    } finally {
      act('import').disabled = false
    }
  }
  q('#books').onchange = (e) => {
    const chosen = shelf.books.find((b) => b.id === e.target.value)
    if (!chosen) return
    finishStroke()
    flushNote()
    release()
    book = chosen
    zoom = 1
    display(book.page)
  }
  q('#jumpPage').onchange = (e) => {
    if (e.target.value) display(+e.target.value)
  }
  q('#pageNo').onchange = (e) => display(+e.target.value)
  q('#pageNo').onkeydown = (e) => {
    if (e.key === 'Enter') e.target.blur()
  }
  q('textarea').oninput = (e) => {
    paper.note = e.target.value
    clearTimeout(noteTimer)
    noteTimer = setTimeout(savePage, 220)
  }
  q('textarea').onblur = flushNote
  window.addEventListener('pagehide', () => {
    finishStroke()
    flushNote()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      finishStroke()
      flushNote()
    }
  })
  dialog.onkeydown = (e) => {
    if (linkDialog.open) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') e.preventDefault()
      return
    }
    if (e.isComposing) return
    if (e.key === 'Escape' && mode) {
      e.preventDefault()
      tool()
      return
    }
    if (
      (e.ctrlKey || e.metaKey) &&
      !e.target.closest('input,textarea,select') &&
      e.key.toLowerCase() === 'z'
    ) {
      e.preventDefault()
      reviseInk(e.shiftKey)
      return
    }
    if (e.target.closest('input,select,textarea') || e.altKey || e.metaKey || e.ctrlKey) return
    const delta = { ArrowLeft: -1, ArrowRight: 1, PageUp: -1, PageDown: 1 }[e.key]
    if (delta) {
      e.preventDefault()
      display(book.page + delta)
    }
  }
  dialog.onclick = async (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const { launch: key, b: id, cut } = b.dataset
    if (b.dataset.box != null) return enter(paper.crops[+b.dataset.box])
    if (b.dataset.removebox != null) {
      paper.crops.splice(+b.dataset.removebox, 1)
      savePage()
      pins()
      return
    }
    if (id === 'cutout' && book.kind === 'built') {
      message('请先导入 PDF 或图片，再点「框题」。')
      return input.click()
    }
    if (key && lookup.has(key)) return launch(lookup.get(key))
    if (cut != null) {
      paper.pins.splice(+cut, 1)
      pins()
      savePage()
      return
    }
    if (['marker', 'pen', 'high', 'cutout'].includes(id)) {paperBoard.close(false);return tool(id === mode ? '' : id)}
    if (['plus', 'minus', 'fit'].includes(id)) {
      zoomTo(id === 'fit' ? 1 : clamp(zoom + (id === 'plus' ? 0.25 : -0.25), 0.5, 3))
      return
    }
    switch (id) {
      case 'aside': {
        const closed = dialog.classList.toggle('fReading')
        act('aside').setAttribute('aria-expanded', String(!closed))
        act('aside').title = closed ? '显示目录与笔记' : '隐藏目录与笔记'
        return
      }
      case 'close':
        return dialog.close()
      case 'prev':
      case 'next':
        return display(book.page + (id === 'next' ? 1 : -1))
      case 'import':
        return input.click()
      case 'choose':
        return pick()
      case 'star':
        paper.star = !paper.star
        savePage()
        return
      case 'undo':
      case 'redo':
        return reviseInk(id === 'redo')
      case 'remove': {
        const old = book
        if (
          old.kind === 'built' ||
          !confirm(`移除「${old.name}」和这份教材的页内笔记与标记？磁盘中的原始文件不会被删除。`)
        )
          return
        finishStroke()
        flushNote()
        try {
          await fileStore('delete', old.id)
        } catch {
          message('移除失败，请检查本机存储权限。')
          return
        }
        for (const p of Object.keys(old.marks || {})) save(`v5-paper-${old.id}-${p}`, null)
        shelf.books = shelf.books.filter((b) => b !== old)
        if (book === old) {
          release()
          book = shelf.books[0]
          zoom = 1
          display(book.page)
        } else {
          saveBooks()
          options()
        }
      }
    }
  }
  dialog.onclose = () => {
    if (dialog.open) return
    finishStroke()
    flushNote()
    revision++
    release()
    q('.pageContent').replaceChildren()
    undoStack = []
    layer.replaceChildren()
    q('.pinLayer').replaceChildren()
  }
  function open() {
    if (dialog.open) return
    act('aside').setAttribute('aria-expanded', String(!dialog.classList.contains('fReading')))
    if (!read('v5-shelf', null))
      book.page = Math.max(1, courses.findIndex((c) => c.id === present()?.id) + 1)
    dialog.showModal()
    dialog.focus({ preventScroll: true })
    display(book.page)
  }
  return {
    open,
    close: () => {
      if (dialog.open) dialog.close()
    },
    visible: () => dialog.open,
    pick,
  }
}

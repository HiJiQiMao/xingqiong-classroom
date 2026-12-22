import {
  createElement,
  PanelsTopLeft,
  PanelLeft,
  Sun,
  Moon,
  ListVideo,
  LibraryBig,
  Redo2,
  BookOpen,
  X,
  PenLine,
  Undo2,
  Trash2,
  RotateCcw,
  Expand,
  Shrink,
  Play,
  Pause,
  ChevronLeft,
  ArrowRight,
  History,
  CircleCheck,
  Repeat2,
  NotebookPen,
  Hand,
  Download,
  Maximize2,
  Lightbulb,
  RefreshCcw,
} from 'lucide'
import {
  boards,
  demonstrate,
  chapters,
  model,
  settings,
  task,
  verify,
  explain,
  valueText,
  fmt,
  pi,
} from './explore-model.js'
import { drawLesson } from './explore-art.js'
import { esc, downloadText } from './offline.js'
const glyph = (svg, size = 18) =>
  createElement(svg, { width: size, height: size, 'stroke-width': 1.85, 'aria-hidden': true })
    .outerHTML
import { topicIcon } from './topic-icons.js'
const button = (id, svg, label, visible = true) =>
  `<button data-e="${id}" aria-label="${label}" title="${label}">${glyph(svg)}${visible ? `<span>${label}</span>` : ''}</button>`
const text = (el, v) => {
  if (el.textContent !== v) el.textContent = v
}
const limit = (x, a, b) => Math.min(b, Math.max(a, x))
const base = (i = 0, j = 0, variant = false) => {
  const info = chapters[i].steps[j]
  return { i, j, variant, v: [...info[4]], view: info[5], camera: info[5], pitch: 0, yaw: 0, face: 0 }
}
const valid = (r) =>
  Number.isInteger(r?.i) &&
  Number.isInteger(r.j) &&
  chapters[r.i]?.steps[r.j] &&
  Number.isInteger(r.view) &&
  chapters[r.i].views[r.view] &&
  r.v?.length === 4 &&
  Array.isArray(r.v) &&
  r.v.every(
    (x, k) => Number.isFinite(x) && x >= settings(r.i, r.j)[k][1] && x <= settings(r.i, r.j)[k][2],
  )
const niceDate = (d) =>
  new Date(d).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
export function createExplorer({ read, save, logo, book, afterClose, practice, studio }) {
  const frame = document.createElement('dialog')
  frame.id = 'explore'
  frame.setAttribute('aria-label', '精品课堂')
  document.body.append(frame)
  const q = (sel) => frame.querySelector(sel),
    all = (sel) => Array.from(frame.querySelectorAll(sel)),
    cmd = (id) => q(`[data-e="${id}"]`)
  const recent = read('v8-attempts', []),
    records = Array.isArray(recent) ? recent.filter(valid).slice(0, 100) : []
  let fine = -1,
    fromBook = false,
    s = base(),
    running = false,
    auto = false,
    raf = 0,
    previous = 0,
    transition = null,
    guideTime = 0,
    speed = 1,
    ink = false,
    drag = null,
    pages = new Map(),
    page = null,
    source = null,
    originalTitle = '',
    dark = read('v9-dark', false) === true,
    pausedGuide = false,
    narrow = false,
    sideHidden = read('v9-fold', false) === true,
    feedback = null,
    logOpen = false,
    boardStep = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const lessons = chapters
    .map(
      (ch, i) =>
        `<button data-unit="${i}" title="${ch.name}" aria-label="${ch.name}">${topicIcon(i)}<span>${ch.name}</span></button>`,
    )
    .join('')
  const media = matchMedia('(max-width: 880px), (max-height: 565px)')
  frame.innerHTML = `
  <div class="e8-head" id="e9-side">
    <div class="e8-brand"><button type="button" data-home10 aria-label="回到星穹桌面" title="回到星穹桌面"><img src="${logo}" alt=""><span>星穹桌面</span></button>${button('hide', X, '关闭侧栏', false)}</div>
    <div class="e9-menu"><div class="e9-groupname">精品课程</div>
    <div class="e8-switch">${lessons}</div>
    <div class="e8-actions"><div class="e9-groupname">教学工具</div>
    ${button('book', LibraryBig, '教材')}${button('practice', Hand, '动手实验')}${button('studio', PanelsTopLeft, '3D 实验室')}
    ${button('records', History, '练习记录')}</div></div>
    <div class="e9-exit">${button('exit', ChevronLeft, '返回课堂')}<small>12.0</small></div>
  </div>
  <button data-e="veil" aria-label="收起课程目录" hidden></button>
  <div class="e9-desk">
    <div class="e9-titlebar"><div>${button('leaveLesson', ChevronLeft, '返回', false)}${button('sidebar', PanelLeft, '切换侧栏', false)}<h1></h1></div>
    <div>${button('auto', ListVideo, '自动讲解')}${button('expand', Expand, '放大演示')}</div></div>
    <div class="e8-main"><div class="e8-left"><div class="e8-stage"><div class="e8-field"></div><div class="e8-sky"></div>
    <canvas id="e9-grid" aria-hidden="true"></canvas><canvas id="e8-model" role="img"></canvas><svg id="e8-ink" aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg>
    <div class="e8-tools"><div class="e8-views"></div><div class="e8-tools-r">${button('ink', PenLine, '批注', false)}${button('reset', RotateCcw, '重置本步', false)}${button('contrast', Moon, '切换深色外观', false)}</div></div>
 <div class="e8-pens"><button data-color="#f95638" aria-label="红色笔"></button><button data-color="#f8fbff" aria-label="白色笔"></button><button data-color="#1669e5" aria-label="蓝色笔"></button>${button('undo', Undo2, '撤销', false)}${button('redo', Redo2, '重做', false)}${button('clear', Trash2, '清空本页批注', false)}${button('done', X, '收笔')}</div>
 <div class="e8-fine" id="e8-fine" role="group" aria-label="微调参数" hidden><b></b>${button('less', ChevronLeft, '减一格', false)}<output></output>${button('more', ArrowRight, '加一格', false)}${button('finish', X, '完成微调', false)}</div><div class="e8-bottom"><div><div class="e8-equation"></div><div class="e8-stats"></div></div><div class="e8-tip"></div></div></div>
 <div class="e8-adjust"><div class="e8-player">${button('play', Play, '播放', false)}<div class="e8-slider0"></div><button data-e="speed" title="切换播放速度" aria-label="切换播放速度，当前 1 倍">1×</button></div><div class="e8-grid"></div></div></div>
 <div class="e8-notes"><div class="e8-top"><b>${glyph(BookOpen, 20)}分步讲解</b><small></small></div><div class="e8-steps" role="group" aria-label="选择讲解步骤"></div><div class="e8-scroll"><div class="e8-source" hidden></div><div class="e8-copy"></div><div class="e8-challenge"></div></div><div class="e8-next">${button('prev', ChevronLeft, '上一步')}${button('next', ArrowRight, '下一步')}</div></div></div></div><div class="e8-sheet" hidden></div>`
  const canvas = q('#e8-model'),
    stage = q('.e8-stage'),
    overlay = q('#e8-ink'),
    sheet = q('.e8-sheet'),
    copy = q('.e8-copy'),
    quiz = q('.e8-challenge'),
    formula = q('.e8-equation'),
    stats = q('.e8-stats'),
    ranges = [],
    values = []
  const rail = q('.e8-head'),
    desk = q('.e9-desk')
  const openPanel = () => frame.classList.contains('e9-drawer')
  function sidebar(show = false) {
    narrow = media.matches
    const visible = narrow && show
    frame.classList.toggle('e9-drawer', visible)
    frame.classList.toggle('e9-fold', !narrow && sideHidden)
    rail.inert = logOpen || (narrow && !visible)
    desk.inert = visible || logOpen
    cmd('veil').hidden = !visible
    cmd('sidebar').setAttribute('aria-controls', 'e9-side')
    cmd('sidebar').setAttribute('aria-expanded', String(narrow ? visible : !sideHidden))
    if (visible) cmd('hide').focus({ preventScroll: true })
    else if (narrow && rail.contains(document.activeElement))
      cmd('sidebar').focus({ preventScroll: true })
  }
  media.addEventListener('change', () => sidebar())
  function appearance() {
    const isDark = s.i === 4 || dark
    stage.classList.toggle('e9-night', isDark)
    frame.classList.toggle('night-desk', dark)
    setIcon('contrast', dark ? Sun : Moon, dark ? '切换浅色外观' : '切换深色外观')
  }
  let color = '#f95638',
    lineEls = []
  function active(e, on) {
    if (e.getAttribute('aria-pressed') !== String(on)) e.setAttribute('aria-pressed', String(on))
  }
  function setIcon(id, svg, label, show = false) {
    const b = cmd(id)
    if (b.title === label && b.iconRef === svg) return
    b.iconRef = svg
    b.title = label
    b.setAttribute('aria-label', label)
    b.innerHTML = glyph(svg) + (show ? `<span>${label}</span>` : '')
  }
  function paused() {
    return (
      !frame.open || document.hidden || logOpen || document.querySelector('#folio[open],#finder[open]')
    )
  }
  function wake() {
    if (!raf && !paused()) raf = requestAnimationFrame(tick)
  }
  function play(on, walk = false, hold = false) {
    const resume = on && walk && pausedGuide
    pausedGuide = !on && hold && (auto || pausedGuide)
    if (!resume && !pausedGuide) guideTime = 0
    if (on) {
      adjust()
      pen(false)
    }
    // Return to the nearest valid tick for manual input, task checks and saved attempts.
    if (running && !on) {
      const [, lo, hi, step] = settings(s.i, s.j)[0]
      s.v[0] = +limit(lo + Math.round((s.v[0] - lo) / step) * step, lo, hi).toFixed(5)
    }
    running = on
    auto = walk
    previous = 0
    if (walk && !resume) {
      clearFeedback()
      s.variant = false
      challenge()
      view(chapters[s.i].steps[s.j][5])
      board(1)
    }
    if (on && !walk && s.v[0] >= settings(s.i, s.j)[0][2]) s.v[0] = settings(s.i, s.j)[0][1]
    setIcon('play', on ? Pause : Play, on ? '暂停' : '播放')
    setIcon(
      'auto',
      walk ? Pause : ListVideo,
      walk ? '暂停讲解' : pausedGuide ? '继续讲解' : '自动讲解',
      true,
    )
    active(cmd('auto'), auto)
    wake()
  }
  function tick(now) {
    raf = 0
    if (paused()) {
      previous = 0
      return
    }
    const delta = previous ? Math.min(now - previous, 90) : 0
    previous = now
    if (transition) {
      const t = limit((now - transition.start) / 510, 0, 1)
      s.camera =
        transition.from + (transition.to - transition.from) * (0.5 - 0.5 * Math.cos(t * Math.PI))
      if (t === 1) transition = null
    }
    if (running) {
      const [, lo, hi] = settings(s.i, s.j)[0]
      guideTime += delta * speed
      const span = hi - lo,
        rate = [10500, 10000, 4800, 8800, 12500][s.i]
      if (auto) {
        if (guideTime > 10800) {
          if (s.j + 1 >= chapters[s.i].steps.length) {
            play(false)
          } else {
            const old = s.camera
            set(base(s.i, s.j + 1))
            play(true, true)
            if (s.i === 0 && s.j !== 4) camera(old)
            return
          }
        } else {
          demonstrate(s, guideTime, true)
          const n = guideTime > 7100 ? 3 : guideTime > 3500 ? 2 : 1
          if (boardStep !== n) board(n)
          if (s.i === 0 && s.j === 0 && guideTime > 6600 && s.view === 0) view(1)
        }
      } else {
        s.v[0] = +Math.min(hi, s.v[0] + (delta * speed * span) / rate).toFixed(5)
        if (s.v[0] >= hi) play(false)
      }
    }
    update()
    if (running || transition) wake()
    else previous = 0
  }
  // The presentation clock runs continuously, but a slider may hold one value for many frames.
  let lastFrame = ''
  function refresh() {
    lastFrame = ''
    wake()
  }
  function update() {
    const frameKey = [s.i, s.j, s.view, s.camera, s.yaw, s.pitch, s.variant, dark, ...s.v].join('|')
    if (frameKey === lastFrame) return
    lastFrame = frameKey
    const m = model(s.i, s.j, s.v),
      cv = s.i === 0 && s.view === 2,
      net = s.i === 1 && s.view === 2
    text(formula, cv ? 'z = ' + m.f('cos') : net ? 'S = 6a²' : m.formula)
    text(
      stats,
      cv
        ? `x = ${pi(s.v[0])}    ·    z = ${fmt(m.cy)}`
        : net
          ? `a = ${fmt(s.v[3])} cm    ·    表面积 ${fmt(6 * s.v[3] ** 2)} cm²`
          : m.stats,
    )
    const lines = cv
      ? [
          ['转角 θ', pi(m.theta)],
          ['余弦投影 z', fmt(m.cy)],
        ]
      : m.lines
    lineEls.forEach((row, k) => {
      text(row.firstElementChild, lines[k][0])
      text(row.lastElementChild, lines[k][1])
    })
    settings(s.i, s.j).forEach(([name, lo, hi, step, unit], n) => {
      const value = s.v[n],
        el = ranges[n],
        val = valueText(value, unit)
      if (el.dataset.last !== String(value) || (!running && +el.value !== value)) {
        el.value = value
        el.dataset.last = value
        el.style.setProperty('--p', ((value - lo) / (hi - lo)) * 100 + '%')
      }
      text(values[n], val)
      if (n === fine) text(q('.e8-fine output'), val)
      if (el.getAttribute('aria-valuetext') !== val) el.setAttribute('aria-valuetext', val)
    })
    drawLesson(canvas, s, m, refresh, dark)
  }
  function range([name, min, max, step], k) {
    return `<div class="e8-range"><span>${name}<button data-precise="${k}" title="微调${name}" aria-controls="e8-fine" aria-expanded="false" aria-label="微调${name}"><output aria-live="off"></output></button></span><input type="range" data-value="${k}" aria-label="${name}" min="${min}" max="${max}" step="${step}"></div>`
  }
  function adjust(k = -1) {
    if (k === -1 && fine === -1) return
    const panel = q('.e8-fine')
    const trigger = q('[data-precise="' + fine + '"]')
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'false')
      if (k < 0 && panel.contains(document.activeElement)) trigger.focus({ preventScroll: true })
    }
    fine = k
    panel.hidden = k < 0
    stage.classList.toggle('adjusting', k >= 0)
    if (k < 0) return
    pen(false)
    play(false)
    const name = settings(s.i, s.j)[k][0]
    panel.setAttribute('aria-label', '微调' + name)
    text(q('.e8-fine b'), name)
    q('[data-precise="' + k + '"]').setAttribute('aria-expanded', 'true')
    text(q('.e8-fine output'), values[k].textContent)
  }
  function nudge(delta) {
    if (fine < 0) return
    const [, lo, hi, step] = settings(s.i, s.j)[fine]
    s.v[fine] = +limit(lo + (Math.round((s.v[fine] - lo) / step) + delta) * step, lo, hi).toFixed(4)
    clearFeedback()
    wake()
  }
  function clearFeedback() {
    if (!feedback) return
    feedback = null
    const out = q('.e8-result')
    out.replaceChildren()
    out.className = 'e8-result'
  }
  function board(n) {
    boardStep = n
    const list = q('.e8-board')
    list.hidden = !n
    list.querySelectorAll('li').forEach((el, k) => {
      el.hidden = k >= n
      el.classList.toggle('current', k === n - 1)
    })
    const label = ['分步推导', '继续推导  1/3', '继续推导  2/3', '收起推导'][n]
    text(cmd('proof').querySelector('span'), label)
    cmd('proof').title = label
    cmd('proof').setAttribute('aria-label', label)
    cmd('proof').setAttribute('aria-expanded', String(n > 0))
    if (n && frame.clientWidth > 860) {
      const scroll = q('.e8-scroll')
      const y = list.getBoundingClientRect().bottom - scroll.getBoundingClientRect().bottom
      if (y > 0) scroll.scrollTop += y + 14
    }
  }
  function challenge() {
    feedback = null
    const face = s.i === 1 && s.j === 3
    quiz.innerHTML = `<div class="e8-task"><b>${glyph(Lightbulb, 18)}动手验证</b>${button('variant', Repeat2, s.variant ? '回原题' : '换一题')}</div><p>${task(s.i, s.j, s.variant)}</p>${face ? `<div class="e8-face">${[1, 2, 3, 4, 5, 6].map((n) => `<button data-face="${n}" aria-pressed="${s.face === n}">${n}</button>`).join('')}</div>` : ''}${button('verify', CircleCheck, '验证结果')}<div role="status" class="e8-result"></div>`
  }
  function camera(from) {
    const to = [0, 1, -1][s.view]
    s.camera = to
    transition = null
    if (!reduced.matches && from !== to) {
      s.camera = from
      transition = { start: performance.now(), from, to }
    }
    wake()
  }
  function view(n, animate = true) {
    adjust()
    if (s.i === 0 && s.j === 4) n = 1
    const old = s.camera
    s.view = n
    transition = null
    if (s.i === 0) {
      if (animate) camera(old)
      else s.camera = [0, 1, -1][n]
    }
    all('[data-view8]').forEach((el, k) => active(el, k === n))
    const canTurn = s.i === 0 && n === 0
    canvas.tabIndex = canTurn ? 0 : -1
    canvas.setAttribute('role', canTurn ? 'group' : 'img')
    const hint = canTurn ? '方向键旋转，Home 键复位视角' : '可用下方滑块控制'
    canvas.setAttribute('aria-label', chapters[s.i].title + '，' + hint)
    if (canTurn) canvas.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown Home')
    else canvas.removeAttribute('aria-keyshortcuts')
    text(
      q('.e8-tip'),
      [
        ['拖动画面旋转', '拖动曲线读数', '拖动曲线读数'],
        ['拖动立体旋转', '沿法线观察', '对照面编号'],
        ['拖动金球', '拖动时间轴'],
        ['调节反应进度', '电子转移示意'],
        ['左右拖动调进度', '轨道法向视图'],
      ][s.i][n],
    )
    if (s.i === 0 && s.j === 4) text(q('.e8-tip'), '上下拖动水平线')
    if (s.i === 1) {
      ranges[1].disabled = ranges[2].disabled = n !== 0
      ranges[0].disabled = cmd('play').disabled = n === 2 || (s.j === 3 && n === 0)
    }
    all('[data-precise]').forEach((el, k) => (el.disabled = ranges[k].disabled))
    drag = null
    if (!pages.has(n)) pages.set(n, { strokes: [], undone: [] })
    page = pages.get(n)
    overlay.replaceChildren(...page.strokes)
    tools()
    wake()
  }
  function set(next) {
    adjust()
    play(false)
    s = next
    lastFrame = ''
    pages.clear()
    transition = null
    drag = null
    pen(false)
    const { i, j } = s,
      ch = chapters[i],
      step = ch.steps[j],
      len = ch.steps.length
    stage.dataset.topic = i
    appearance()
    text(q('.e9-titlebar h1'), ch.title)
    text(q('.e8-top small'), `第 ${j + 1} / ${len} 步`)
    document.title = `${ch.name} · 星穹课堂 12.0`
    all('[data-unit]').forEach((b, n) => active(b, i === n))
    q('.e8-views').innerHTML = ch.views
      .map(
        (v, k) =>
          `<button ${i === 0 && j === 4 && k !== 1 ? 'hidden' : ''} data-view8="${k}">${i === 0 && j === 4 ? '交点分析' : v}</button>`,
      )
      .join('')
    q('.e8-steps').innerHTML = ch.steps
      .map(
        (v, k) =>
          `<button data-step8="${k}" title="${v[0]}" aria-label="第 ${k + 1} 步，${v[0]}" aria-current="${k === j ? 'step' : 'false'}" class="${j > k ? 'prior' : ''}"><span>${k + 1}</span></button>`,
      )
      .join('')
    copy.innerHTML = `<h2>${step[0]}</h2><p>${step[1]}</p><div class="e8-math">${[0, 1].map(() => '<div><span></span><b></b></div>').join('')}</div>${button('proof', NotebookPen, '分步推导')}<ol class="e8-board" hidden>${boards[i][j].map((row) => `<li hidden>${esc(row)}</li>`).join('')}</ol>`
    board(0)
    lineEls = all('.e8-math>div')
    challenge()
    cmd('prev').disabled = !j
    setIcon(
      'next',
      j + 1 === len ? RefreshCcw : ArrowRight,
      j + 1 === len ? '重新讲解' : '下一步',
      true,
    )
    const inputs = settings(i, j).map(range)
    q('.e8-slider0').innerHTML = inputs[0]
    q('.e8-grid').innerHTML = inputs.slice(1).join('')
    all('[data-value]').forEach((el, k) => {
      ranges[k] = el
      values[k] = el.parentElement.querySelector('output')
    })
    cmd('play').disabled = false
    view(s.view, false)
    q('.e8-scroll').scrollTop = 0
    if (!auto) desk.scrollTop = 0
    frame.scrollTop = 0
    const area = q('.e8-source')
    area.replaceChildren()
    area.hidden = !source || source.i !== i
    if (!area.hidden) {
      area.innerHTML = `<button data-e="original">${glyph(Maximize2, 15)}查看框选原题</button>`
      area.append(source.image)
    }
    update()
    wake()
  }
  function check() {
    adjust()
    play(false)
    const ok = verify(s.i, s.j, s.v, s.variant, s.face),
      reason = explain(s.i, s.j, s.variant, ok)
    const result = q('.e8-result')
    result.className = 'e8-result ' + (ok ? 'good' : 'retry')
    text(result, (ok ? '答对了。' : '再试试。') + reason)
    if (!feedback) {
      records.unshift({ ...s, v: [...s.v], ok, at: Date.now() })
      records.length = Math.min(records.length, 100)
      save('v8-attempts', records)
    }
    feedback = { ok }
    result.scrollIntoView({ block: 'nearest' })
  }
  function closeSheet() {
    logOpen = false
    sheet.hidden = true
    sheet.replaceChildren()
    desk.inert = false
    sidebar()
    ;(narrow ? cmd('sidebar') : cmd('records')).focus({ preventScroll: true })
    wake()
  }
  function showLog(original = false) {
    play(false)
    pen(false)
    logOpen = true
    sheet.hidden = false
    desk.inert = true
    q('.e8-head').inert = true
    sheet.innerHTML = `<div class="e8-log" role="dialog" aria-label="${original ? '框选原题' : '练习记录'}"><div class="e8-log-head"><b>${original ? '框选原题' : '练习记录'}</b>${!original && records.length ? button('download', Download, '导出记录') : ''}${button('back', X, '关闭', false)}</div><div class="e8-list"></div></div>`
    const list = q('.e8-list')
    if (original) list.append(source.image.cloneNode())
    else
      list.innerHTML = records.length
        ? records
            .map(
              (r, n) =>
                `<button data-retry="${n}"><small class="${r.ok ? 'yes' : ''}">${r.ok ? '正确' : '再练'}</small><span><b>${chapters[r.i].name} · 第 ${r.j + 1} 步${r.variant ? ' · 变式' : ''}</b><span>${task(r.i, r.j, r.variant)}</span><time>${esc(niceDate(r.at))}</time></span><strong>还原</strong></button>`,
            )
            .join('')
        : '<p>完成一次「验证结果」，就能在这里回到当时的参数。最近 100 次保存在本机。</p>'
    cmd('back').focus()
  }
  function download() {
    const rows = records.map((r) => [
      niceDate(r.at),
      chapters[r.i].name,
      r.j + 1,
      task(r.i, r.j, r.variant),
      ...settings(r.i, r.j).map(([name, , , step, unit], k) => name + ' ' + valueText(r.v[k], unit)),
      r.face || '',
      r.ok ? '正确' : '再练',
    ])
    downloadText(
      '\ufeff' +
        [
          ['时间', '课题', '步骤', '任务', '主变量', '参数一', '参数二', '参数三', '选面', '结果'],
          ...rows,
        ]
          .map((row) => row.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(','))
          .join('\r\n'),
      '星穹课堂-练习记录.csv',
      'text/csv',
    )
  }
  function pen(on) {
    ink = on
    stage.classList.toggle('inking', on)
    active(cmd('ink'), on)
    if (on) {
      adjust()
      play(false, false, true)
    }
    all('[data-color]').forEach((b) => {
      active(b, b.dataset.color === color)
      b.style.setProperty('--mark', b.dataset.color)
    })
  }
  function focus(on) {
    frame.classList.toggle('e8-large', on)
    setIcon('expand', on ? Shrink : Expand, on ? '退出放大' : '放大演示', true)
    frame.scrollTop = 0
    wake()
  }
  function close(returnBook = false) {
    adjust()
    play(false)
    if (logOpen) closeSheet()
    focus(false)
    pen(false)
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    transition = null
    drag = null
    if (frame.open) frame.close()
    sessionOpen = false
    document.title = originalTitle
    source = null
    q('.e8-source').replaceChildren()
    afterClose()
    if (returnBook && fromBook) book()
  }
  function back() {
    if (logOpen) closeSheet()
    else if (openPanel()) {
      sidebar()
      cmd('sidebar').focus()
    } else if (fine >= 0) adjust()
    else if (ink) {
      pen(false)
      cmd('ink').focus({ preventScroll: true })
    } else if (frame.classList.contains('e8-large')) focus(false)
    else close(true)
  }
  let sessionOpen = false
  // Native dismissal must also initialize the underlying classroom.
  frame.onclose = () => {
    if (sessionOpen && !frame.open) close(true)
  }
  function open(id = 0, crop = null, step = 0) {
    sessionOpen = true
    if (!frame.open) {
      originalTitle = document.title
      frame.showModal()
    }
    fromBook = Boolean(crop)
    sidebar()
    const returnLabel = fromBook ? '返回教材' : document.body.classList.contains('desktop10-open') ? '返回桌面' : '返回课堂'
    setIcon('exit', ChevronLeft, returnLabel, true)
    setIcon('leaveLesson', ChevronLeft, returnLabel, false)
    source = crop ? { i: id, image: crop } : null
    set(base(id,step))
    frame.focus({ preventScroll: true })
  }
  function stepTo(j) {
    const last = s.camera
    const restore = document.activeElement?.matches('[data-step8], [data-e="prev"]:not(:disabled)')
    set(base(s.i, j))
    if (restore) q('[data-step8="' + j + '"]').focus({ preventScroll: true })
    if (s.i === 0 && j !== 4) camera(last)
  }
  const events = {
    sidebar() {
      if (narrow) sidebar(true)
      else {
        sideHidden = !sideHidden
        save('v9-fold', sideHidden)
        sidebar()
      }
    },
    veil() {
      sidebar()
    },
    hide() {
      sidebar()
      cmd('sidebar').focus()
    },
    contrast() {
      dark = !dark
      save('v9-dark', dark)
      appearance()
      refresh()
    },
    studio() {
      close()
      studio()
    },
    less() {
      nudge(-1)
    },
    more() {
      nudge(1)
    },
    finish() {
      adjust()
    },
    proof() {
      play(false)
      board((boardStep + 1) % 4)
    },
    play() {
      clearFeedback()
      if (!cmd('play').disabled) play(!running, !running && pausedGuide, true)
    },
    auto() {
      clearFeedback()
      play(!auto, !auto, true)
    },
    speed() {
      speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1
      text(cmd('speed'), speed + '×')
      cmd('speed').setAttribute('aria-label', '切换播放速度，当前 ' + speed + ' 倍')
    },
    prev() {
      if (s.j) stepTo(s.j - 1)
    },
    next() {
      stepTo((s.j + 1) % chapters[s.i].steps.length)
    },
    reset() {
      set(base(s.i, s.j, s.variant))
    },
    variant() {
      const restore = document.activeElement === cmd('variant')
      set(base(s.i, s.j, !s.variant))
      if (restore) cmd('variant').focus({ preventScroll: true })
    },
    verify: check,
    records() {
      showLog()
    },
    original() {
      showLog(true)
    },
    back: closeSheet,
    download,
    leaveLesson() {
      close(true)
    },
    exit() {
      close(true)
    },
    book() {
      close()
      book()
    },
    practice() {
      close()
      practice()
    },
    ink() {
      pen(!ink)
    },
    done() {
      pen(false)
    },
    undo() {
      if (!page.strokes.length) return
      const line = page.strokes.pop()
      page.undone.push(line)
      line.remove()
      tools()
    },
    redo() {
      if (!page.undone.length) return
      const line = page.undone.pop()
      page.strokes.push(line)
      overlay.append(line)
      tools()
    },
    clear() {
      page.strokes = []
      page.undone = []
      overlay.replaceChildren()
      tools()
    },
    expand() {
      focus(!frame.classList.contains('e8-large'))
    },
  }
  frame.onclick = (e) => {
    if (e.target === sheet) {
      closeSheet()
      return
    }
    const b = e.target.closest('button')
    if (!b) return
    const d = b.dataset
    if (openPanel() && rail.contains(b)) sidebar()
    if (d.precise != null) {
      adjust(+d.precise === fine ? -1 : +d.precise)
      if (fine >= 0 && !e.detail) cmd('less').focus()
    } else if (d.e) events[d.e]()
    else if (d.step8 != null) stepTo(+d.step8)
    else if (d.unit != null && +d.unit !== s.i) set(base(+d.unit))
    else if (d.color) {
      color = d.color
      pen(true)
    } else if (d.view8 != null) {
      if (+d.view8 === s.view) return
      play(false)
      pen(false)
      view(+d.view8)
    } else if (d.face) {
      s.face = +d.face
      clearFeedback()
      all('[data-face]').forEach((el) => active(el, el === b))
    } else if (d.retry != null) {
      const r = records[d.retry]
      closeSheet()
      set({
        ...base(r.i, r.j, !!r.variant),
        v: [...r.v],
        view: r.view,
        face: r.face,
        pitch: r.pitch || 0,
        yaw: r.yaw || 0,
      })
    }
  }
  frame.oninput = (e) => {
    const k = e.target.dataset.value
    if (k == null) return
    adjust()
    play(false)
    s.v[k] = +e.target.value
    clearFeedback()
    wake()
  }
  function tools() {
    cmd('redo').disabled = !page.undone.length
    cmd('undo').disabled = cmd('clear').disabled = !page.strokes.length
  }
  // Short paths keep pen input bounded, even during a long continuous stroke.
  function segment(x, y) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', `M ${x} ${y} l .1 .1`)
    drag.group.append(path)
    drag.line = path
    drag.length = 0
  }
  const pos = (e) => {
    const r = stage.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * 1000]
  }
  stage.onpointerdown = (e) => {
    if (e.target.closest('button,.e8-pens,.e8-tools,.e8-fine') || e.button !== 0 || drag) return
    const [x, y] = pos(e)
    stage.setPointerCapture(e.pointerId)
    play(false, false, ink)
    drag = { x, y, id: e.pointerId, v: [...s.v], pitch: s.pitch, yaw: s.yaw }
    if (ink) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      g.setAttribute('stroke', color)
      drag.group = g
      segment(x, y)
      page.strokes.push(g)
      page.undone = []
      overlay.append(g)
      tools()
    }
  }
  stage.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const [x, y] = pos(e),
      dx = x - drag.x,
      dy = y - drag.y
    if (drag.line) {
      if (drag.length >= 48) segment(drag.lastX, drag.lastY)
      const l = drag.line
      drag.length++
      drag.lastX = x
      drag.lastY = y
      l.setAttribute('d', l.getAttribute('d') + ` L ${x.toFixed(1)} ${y.toFixed(1)}`)
      return
    }
    const param = (k, d) => {
      const [, lo, hi, step] = settings(s.i, s.j)[k]
      s.v[k] = +limit(lo + Math.round((drag.v[k] + d - lo) / step) * step, lo, hi).toFixed(4)
    }
    if (s.i === 0 && s.j === 4)
      param(
        3,
        (-dy * stage.clientHeight) /
          (840 * Math.min(canvas.clientWidth / 1000, canvas.clientHeight / 500)),
      )
    else if (s.i === 0 && s.view === 0) {
      s.yaw = limit(drag.yaw + dx * 0.002, -0.37, 0.44)
      s.pitch = limit(drag.pitch + dy * 0.0014, -0.47, 0.33)
    } else if (s.i === 1 && !s.view) {
      param(1, dx * 0.4)
      param(2, -dy * 0.17)
    } else if (!(s.i === 1 && s.view === 2)) {
      const [, lo, hi] = settings(s.i, s.j)[0]
      const k = Math.min(canvas.clientWidth / 1000, canvas.clientHeight / 500)
      if (s.i === 0) param(0, ((hi - lo) * dx * stage.clientWidth) / (810000 * k))
      else if (s.i === 2 && s.view === 0) {
        const { D } = model(s.i, s.j, s.v)
        const span = (735 * D) / Math.max(4, D + 0.25)
        param(0, (dx * stage.clientWidth) / (10 * span * k))
      } else param(0, ((hi - lo) * dx) / 700)
    }
    clearFeedback()
    wake()
  }
  stage.onpointercancel = stage.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) {
      drag = null
      wake()
    }
  }
  frame.oncancel = (e) => {
    e.preventDefault()
    back()
  }
  // After a focused control becomes disabled, keydown can target body instead of the dialog.
  document.addEventListener(
    'keydown',
    (e) => {
      if (!frame.open || e.key !== 'Escape' || e.isComposing || e.defaultPrevented) return
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) back()
    },
    true,
  )
  frame.onkeydown = (e) => {
    e.stopPropagation()
    if (
      ink &&
      (e.ctrlKey || e.metaKey) &&
      ['z', 'y'].includes(e.key.toLowerCase()) &&
      !logOpen &&
      !drag
    ) {
      e.preventDefault()
      if (e.shiftKey || e.key.toLowerCase() === 'y') events.redo()
      else events.undo()
      return
    }
    if (
      openPanel() ||
      e.target.matches('input,textarea,select') ||
      logOpen ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return
    if (e.target === canvas && s.i === 0 && s.view === 0 && !ink) {
      if (e.key === 'Home') s.yaw = s.pitch = 0
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
        s.yaw = limit(s.yaw + (e.key === 'ArrowLeft' ? -0.05 : 0.05), -0.37, 0.44)
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
        s.pitch = limit(s.pitch + (e.key === 'ArrowUp' ? -0.05 : 0.05), -0.47, 0.33)
      else if (e.key !== ' ') return
      if (e.key !== ' ') {
        e.preventDefault()
        wake()
        return
      }
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      events[e.key === 'ArrowLeft' ? 'prev' : 'next']()
    }
    if (e.key === ' ' && !e.target.closest('button')) {
      e.preventDefault()
      events.play()
    }
  }
  window.addEventListener('resize', refresh)
  new ResizeObserver(refresh).observe(canvas)
  document.addEventListener('visibilitychange', () => {
    previous = 0
    wake()
  })
  return { open, openLog: () => { open(); showLog() }, close: () => close(), visible: () => frame.open }
}

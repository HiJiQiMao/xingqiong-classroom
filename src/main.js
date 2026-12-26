import {teachingSlides} from './podium/slide-player.js'
import {teachingSource} from './podium/source.js'
import { classroomAssistant } from './podium/assistant.js'
import { courseIndex } from './podium/course-index.js'
import { closePractice,showPractice,focusActivity } from './library/practice.js'
import { attachBoard, boardButton } from './podium/board.js'
import { setNotebookScope } from './podium/notebook.js'
import { createExplorer } from './explorer.js'
import { valence } from './valence.js'
import { parallelLab } from './parallel.js'
import { collect } from './returns.js'
import { daylight } from './daylab.js'
import './style.css'
import './orbit2.css'
import './studio.css'
import './aurora.css'
import './desk.css'
import './orbit6.css'
import './orbit7.css'
import './explore.css'
import './legacy9.css'
import './library9.css'
import './practice9.css'
import { createPracticum } from './practicum.js'
import { Hand } from 'lucide'
import { installDesk } from './desk.js'
import { LibraryBig } from 'lucide'
import { stations } from './physics3.js'
import { learning, topicsFor, showProgress } from './learning.js'
import { createStudio } from './studio.js'
import { loadLesson, saveLesson } from './portable.js'
import { planner } from './plan.js'
import { Trophy, ClipboardList, Clapperboard, CopyPlus } from 'lucide'
import { createBench, cover } from './workbench.js'
import { createLog } from './journal.js'
import { installArena } from './arena.js'
import { flight } from './lab.js'
import { clamp } from './measure.js'
import { createDesktop11 } from './desktop11.js'
import { initClassroom11 } from './classroom11.js'
import { gallery, quiz } from './activities.js'
import { courses } from './courses.js'
import { createStage } from './stage.js'
import './podium/workspace.css'
import './exhibition.css'
import {
  createElement,
  LayoutGrid,
  BookOpen,
  Star,
  NotebookPen,
  CircleHelp,
  MonitorPlay,
  Globe2,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Box,
  PenLine,
  Camera,
  Focus,
  Tags,
  SlidersHorizontal,
  RotateCcw,
  Gauge,
  Axis3D,
  Grid3X3,
  Lightbulb,
  Orbit,
  Play,
  Pause,
  Repeat,
  Maximize,
  Minimize,
  SkipForward,
  SkipBack,
  X,
  Eye,
  Search,
  Check,
  Undo2,
  Redo2,
  Ellipsis,
  Trash2,
  ArrowRight,
  Layers,
  Atom,
  Dna,
  Shapes,
  Languages,
  Images,
  GraduationCap,
  FlaskConical,
  Columns2,
  PanelRightClose,
  PanelRightOpen,
  Download,
} from 'lucide'

// Keep the original high-resolution sky and solar texture out of the root
// style tree. Only the classic player and the satellite laboratory need them.
let paintedSky=false
function prepareSky(){
  if(paintedSky)return
  paintedSky=true
  for(const [target,name,file] of [['#world .bg','sky','sky.webp'],['#world .sun','sun','2k_sun.jpg']]){
    document.querySelector(target).style.setProperty('--'+name,`url("${window.textures?.[file] || './assets/'+file}")`)
  }
}
const $ = (sel) => document.querySelector(sel),
  $$ = (sel) => [...document.querySelectorAll(sel)]
const icon = (name, size = 19) =>
  createElement(name, { width: size, height: size, 'stroke-width': 1.8, 'aria-hidden': 'true' })
    .outerHTML
const two = (n) => String(n).padStart(2, '0'),
  clock = (n) => `00:${two(Math.floor(n))}`

const ico = { 地理: Globe2, 物理: Atom, 化学: FlaskConical, 生物: Dna, 数学: Shapes, 英语: Languages }
const bundled = loadLesson()
const carried = bundled?.data?.['teaching-slides-2']
const prefix = bundled ? 'orbit-lesson-' + bundled.id + '-' : 'orbit-'
setNotebookScope(prefix)
const unsaved = new Map()
const read = (k, f) => {
  if (unsaved.has(k)) return unsaved.get(k) ?? f
  const fallback = bundled?.data[k] ?? f
  try {
    const saved = localStorage.getItem(prefix + k)
    return saved === null ? fallback : (JSON.parse(saved) ?? f)
  } catch {
    return fallback
  }
}
const save = (k, v) => {
  try {
    localStorage.setItem(prefix + k, JSON.stringify(v))
    unsaved.delete(k)
    return true
  } catch {
    unsaved.set(k, structuredClone(v))
    toast('仅能在本页暂存，请检查存储空间和浏览器权限')
    return false
  }
}
const savedStars = read('stars', [])
const fav = new Set(Array.isArray(savedStars) ? savedStars.filter(id => typeof id === 'string') : []),
  notes = read('notes', {}),
  s = {
    speed: 1,
    progress: 0,
    playing: true,
    labels: true,
    repeat: true,
    index: 0,
    course: courses[0],
  }
const btn = (a, svg, title, show = false, cls = '') =>
  `<button data-do="${a}" title="${title}" aria-label="${title}" class="${cls}">${icon(svg)}${show ? `<span>${title}</span>` : ''}</button>`
const body = document.body,
  modal = $('#modal'),
  active = () => s.course.scenes[s.index],
  key = () => s.course.id + '-' + s.index
const preview = (course, index) =>
  course.instrument
    ? cover(course, index)
    : window.media?.[`${course.id}-${index}.webp`] || `./covers/${course.id}-${index}.webp`
const controls = () =>
  s.course.id === 'planets' && s.index === 0 ? ['显示亮度', 40, 140, 1, 100, '%'] : s.course.controls
const geometry = () => s.course.id === 'earth'

$('#app').innerHTML = `
 <header><button class="brand return7" data-do="home" title="回到星穹桌面 (Esc)" aria-label="回到星穹桌面">${icon(LayoutGrid, 20)}<span>星穹<strong>桌面</strong></span></button>
 <nav>${btn('explore', Orbit, '精品课', true)}${btn('find', Search, '快搜', true)}${btn('shelf', LibraryBig, '教材', true)}${btn('practice', Hand, '动手实验', true)}${btn('catalog', BookOpen, '课件库', true)}${btn('plan', LayoutGrid, '备课单', true)}${btn('stars', Star, '我的收藏', true)}${btn('log', ClipboardList, '课堂记录', true)}${btn('arena', Trophy, '分组竞答', true)}${btn('more', Ellipsis, '更多课堂工具')}</nav>
 <div class="header-actions">${btn('note', NotebookPen, '课堂笔记', true)}${btn('help', CircleHelp, '使用帮助')}<i></i>${btn('teach', MonitorPlay, '开始授课', true, 'primary')}</div></header>
 <main id="world">
 <div class="bg"></div><div class="sunbeam"><div class="sun"></div></div>
 <div id="stage"><div class="labels"></div><canvas id="ink"></canvas></div>
 <section id="heading"><button id="crumb" data-do="catalog"></button><div><h1></h1>${btn('star', Star, '收藏课件')}</div><button data-do="guide" id="teaching-prompt"></button></section>
 <aside id="tools">${btn('view', Box, '视角', true)}${btn('labels', Tags, '标注', true)}${btn('pen', PenLine, '画笔', true)}${btn('capture', Camera, '截图', true)}${boardButton(true)}<i></i>${btn('reset', Focus, '复位', true)}<div class="popover" hidden></div></aside>
 <div id="dock">
 <section class="panel settings"><h2>${icon(SlidersHorizontal, 20)}场景控制${btn('defaults', RotateCcw, '恢复默认设置')}</h2>
 <div id="adjust"></div><div id="layers"></div><div class="extraExperiments">${btn('twins', Columns2, '双组实验', true)}${btn('valence', Atom, '化合价升降', true)}</div></section>
 <section class="panel inquiry"></section></div>
 ${btn('gallery', Images, '实景观察', true, 'gallery-btn')}
 <div id="experiments">${btn('demo', Clapperboard, '自动演示', true)}${btn('compare', CopyPlus, '记录 A', true)}<button id="challenge" data-do="verify">验证目标</button></div>
 <div id="director" hidden><div><b></b><span></span></div><button data-do="demo">结束演示</button><i></i></div>
 <div id="transport">${btn('previous', SkipBack, '上一场景')}${btn('pause', Pause, '暂停演示', false, 'round')}${btn('next', SkipForward, '下一场景')}<time id="current"></time><input id="seek" type="range" aria-label="演示进度" min="0" max="1000" value="0"><time id="duration"></time>${btn('repeat', Repeat, '循环播放')}<i></i>${btn('full', Maximize, '全屏演示')}</div>
 <button id="back" data-do="teach">${icon(Minimize)}退出授课</button>${btn('panel', PanelRightOpen, '场景控制', false, 'toggle-dock')}
 </main>
 <footer>${btn('previous', ChevronLeft, '上一场景')}<div id="strip"></div>${btn('next', ChevronRight, '下一场景')}</footer>`
let stage,
  spaceStage,
  bench,
  log,
  arena,
  plan,
  ready = false,
  demo = null,
  saveTimer,
  last = 0,
  dirty = true,
  animation = 0,
  ink = [],
  undone = [],
  color = '#ffcc5c',
  pen = false,
  wasPlaying = true,
  toastTimer,
  previousMode = false
let desktop
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches || !ready) return
  if (demo) stopDemo()
  wasPlaying = false
  run(false)
})
function toast(t) {
  $('#toast').textContent = t
  $('#toast').classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 2300)
}
function setIcon(el, svg, title) {
  el.innerHTML = icon(svg)
  el.title = title
  el.setAttribute('aria-label', title)
}
function pressed(selector, on) {
  const b = $(selector)
  b.classList.toggle('on', on)
  b.setAttribute('aria-pressed', on)
}
function run(value) {
  invalidate()
  s.playing = value
  body.classList.toggle('paused', !value)
  setIcon($('[data-do="pause"]'), value ? Pause : Play, value ? '暂停演示' : '播放演示')
}
function togglePlay() {
  if (s.progress >= 1) s.progress = 0
  run(!s.playing)
}
function colorRange(el) {
  el.style.setProperty('--fill', (100 * (el.value - el.min)) / (el.max - el.min) + '%')
}
function paintTime() {
  const n = s.course.seconds
  $('#current').textContent = clock(s.progress * n)
  $('#seek').value = s.progress * 1000
  colorRange($('#seek'))
}
// Only a visible, running stage needs a continuous clock. Resize and texture callbacks wake paused scenes.
function invalidate() {
  dirty = true
  if (!animation && !document.hidden) animation = requestAnimationFrame(tick)
}
function blocked() {
  return document.hidden || desktop?.isOpen() || Boolean(document.querySelector('dialog[open]'))
}
function tick(now) {
  animation = 0
  if (!ready || blocked()) {
    last = 0
    return
  }
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
  last = now
  if (demo && !document.hidden && !modal.open) demoTick(dt)
  if (!demo && !modal.open && s.playing && !document.hidden) {
    s.progress += (dt * s.speed) / s.course.seconds
    if (s.progress >= 1) {
      if (s.repeat) s.progress %= 1
      else {
        s.progress = 1
        run(false)
      }
    }
    invalidate()
  }
  if (dirty) {
    dirty = false
    stage.render()
    paintTime()
  }
  if (demo || s.playing) invalidate()
  else last = 0
}
document.addEventListener('close', invalidate, true)
function starState() {
  let on = fav.has(s.course.id)
  pressed('[data-do="star"]', on)
  $('[data-do="star"]').title = on ? '取消收藏' : '收藏课件'
}
function strip() {
  const route = plan.playset()
  if (route) {
    $('#strip').innerHTML = route
      .map((r, j) => {
        const c = courses.find((z) => z.id === r.id),
          on = j === plan.index()
        return `<button data-hop="${j}" class="shot ${on ? 'active' : ''}" aria-current="${on ? 'step' : 'false'}"><span class="photo" style="background-image:url('${preview(c, r.index)}')"></span><small>${two(j + 1)} · ${c.subject}</small><b>${r.rig ? stations[r.id].name : c.scenes[r.index].name}</b></button>`
      })
      .join('')
  } else
    $('#strip').innerHTML = s.course.scenes
      .map(
        (item, j) =>
          `<button data-scene="${j}" class="shot ${j === s.index ? 'active' : ''}" aria-current="${j === s.index ? 'step' : 'false'}"><span class="photo" style="background-image:url('${preview(s.course, j)}')"></span><small>${two(j + 1)}</small><b>${item.name}</b>${j === s.index ? '<span class="bars"><i></i><i></i><i></i><i></i></span>' : ''}</button>`,
      )
      .join('')
  const b = $('.shot.active'),
    rail = $('#strip')
  rail.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - rail.clientWidth / 2, behavior: 'smooth' })
}
function sliders() {
  const [name, min, max, step, , unit] = controls()
  function row(id, title, svg, value, min, max, step, unit) {
    return `<label><span>${icon(svg, 17)}${title}<output for="${id}">${value}${unit}</output></span><input aria-label="${title}" id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
  }
  const fixed = s.course.id === 'projectile' && s.index === 0
  $('#adjust').innerHTML =
    row('speed', '播放速度', Gauge, s.speed.toFixed(1), 0.2, 3, 0.1, '×') +
    (fixed
      ? '<div class="fixed">固定高度 <b>4.0 m</b></div>'
      : row('param', name, geometry() ? Axis3D : SlidersHorizontal, s.param, min, max, step, unit))
  $('#speed').oninput = (e) => {
    s.speed = +e.target.value
    $('output[for="speed"]').textContent = s.speed.toFixed(1) + '×'
    colorRange(e.target)
  }
  if (!fixed)
    $('#param').oninput = (e) => {
      s.param = +e.target.value
      $('output[for="param"]').textContent = s.param + unit
      colorRange(e.target)
      invalidate()
    }
  $$('#adjust input').forEach(colorRange)
  $('#layers').innerHTML = s.course.layers
    .map(
      (name, i) =>
        `<button role="switch" aria-checked="${s.layers[i]}" data-layer="${i}">${icon([Orbit, Grid3X3, geometry() ? Lightbulb : Layers][i], 17)}${name}<span></span></button>`,
    )
    .join('')
}
function inquiry() {
  $('.extraExperiments').hidden = !s.course.instrument
  $('[data-do="valence"]').hidden = s.course.id !== 'redox'
  $('.gallery-btn').hidden = !['earth', 'planets'].includes(s.course.id)
  $('.inquiry').innerHTML =
    `<h2>${icon(Lightbulb, 21)}课堂探究${btn('guide', BookOpen, '讲解卡')}</h2><p>${active().question}</p><div class="ask"><button data-do="answer">查看解析${icon(ChevronRight, 16)}</button><button data-do="quiz">${icon(GraduationCap, 17)}随堂测验</button></div>`
}
function openScene(course, index = 0, auto = true) {
  prepareSky()
  desktop?.close()
  if (demo) stopDemo()
  if (ready) persist()
  if (pen) setPen(false)
  popover()
  ink = []
  undone = []
  drawInk()
  s.course = course
  s.index = (index + course.scenes.length) % course.scenes.length
  classicBoard.close(false);classicBoard.sync()
  Object.assign(s, {
    speed: 1,
    progress: 0,
    param: controls()[4],
    layers: [
      true,
      (course.id !== 'earth' && course.id !== 'planets') || (geometry() && s.index === 2),
      course.id !== 'molecules',
    ],
    labels: true,
  })
  const restored = read('v2-scene-' + key(), null)
  if (restored) loadFields(restored)
  if (course.id === 'projectile' && s.index === 0) s.param = 0
  pressed('[data-do="labels"]', s.labels)
  pressed('[data-do="repeat"]', s.repeat)
  $('h1').textContent = course.title
  $('#teaching-prompt').innerHTML =
    `<b>${two(s.index + 1)}　${active().name}</b><span>${active().guide}</span>`
  $('#crumb').innerHTML =
    `<strong>${icon(ico[course.subject], 15)}${course.subject}</strong><span>${course.unit}</span>${icon(ChevronDown, 14)}`
  $('#duration').textContent = clock(course.seconds)
  starState()
  plan.sync()
  strip()
  sliders()
  inquiry()
  run(!restored && auto && !reducedMotion.matches)
  const rig = !!course.instrument
  body.classList.toggle('instrument', rig)
  $('[data-do="view"]').hidden = rig
  if (!rig && !spaceStage) {
    try {
      spaceStage = createStage($('#stage'), s, invalidate)
    } catch (err) {
      ready = false
      const fallback = courses.find((c) => c.instrument)
      openScene(fallback)
      toast('此设备无法打开 WebGL 2，仍可使用全部实验台')
      return
    }
  }
  if (spaceStage) spaceStage.canvas.hidden = rig
  bench.canvas.hidden = !rig
  stage = rig ? bench : spaceStage
  stage.build()
  if (restored) stage.restore(restored.pose)
  ready = true
  drawInk()
  log.visit()
  log.sync()
  paintTime()
  invalidate()
  document.title = `${course.title} · ${active().name} | 星穹课堂`
  $('#dock').scrollTop = 0
  body.classList.remove('show-dock')
  syncDock()
  if (document.activeElement?.tagName === 'INPUT') document.activeElement.blur()
}
// The prompt can wrap on a projector or at larger OS font sizes. Reserve its measured height.
const heading = $('#heading')
function fitPrompt() {
  const world = $('#world')
  if (!body.classList.contains('instrument') || body.classList.contains('teaching')) {
    world.style.removeProperty('--lesson-top')
    return
  }
  world.style.setProperty('--lesson-top', heading.offsetTop + heading.offsetHeight + 12 + 'px')
}
new ResizeObserver(fitPrompt).observe(heading)
new MutationObserver(fitPrompt).observe(body, { attributes: true, attributeFilter: ['class'] })
window.addEventListener('resize', fitPrompt)
function showDialog(title, content, large = false) {
  if (demo) stopDemo()
  modal.scrollTop = 0
  modal.className = large ? 'wide' : ''
  modal.innerHTML = `<div class="modal-head"><h2>${title}</h2>${btn('close', X, '关闭')}</div>${content}`
  if (!bundled && modal.querySelector('.quiz, .gallery, .note-tabs, .manual, article > .question'))
    modal.classList.add('lesson-sheet')
  if (!modal.open) modal.showModal()
  if (plan?.playset())
    for (const a of modal.querySelectorAll('[data-do="advance"]'))
      a.textContent = plan.index() === plan.playset().length - 1 ? '课单回顾' : '下一站'
}
const catalogIndex = new Map(
  courses.map((c) => [
    c,
    [topicsFor(c), stations[c.id]?.name, stations[c.id]?.sub].join(' ').toLowerCase(),
  ]),
)
const tiles = new Map()
const previews = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      const { cid, idx } = target.dataset
      target.src = preview(
        courses.find((c) => c.id === cid),
        Number(idx),
      )
      previews.unobserve(target)
    }
  },
  { rootMargin: '120px' },
)
function catalogue(starsOnly = false) {
  showDialog(
    starsOnly
      ? '我的收藏'
      : `课件库 <small>${courses.length} 主题 · ${courses.reduce((v, c) => v + c.scenes.length, 0)} 场景</small>`,
    `<div id="library"><div class="libraryTools"><label class="search">${icon(Search)}<input type="search" placeholder="搜索课件、概念或问题" aria-label="搜索课件"></label><select aria-label="建议学段" id="levelPick"><option value="">全部学段</option><option>小学</option><option>初中</option><option>高中</option></select></div>
 <div class="filters">${['全部', '3D 探究', '实验台', '3D', ...new Set(courses.map((c) => c.subject))].map((subject, i) => `<button class="${i ? '' : 'active'}" data-filter="${subject}">${subject}</button>`).join('')}</div><div id="collection"></div></div>`,
    true,
  )
  const refresh = () => {
    const term = $('.search input').value.trim().toLowerCase(),
      subject = $('.filters .active').dataset.filter
    const selected = courses.filter(
      (c) =>
        (!starsOnly || fav.has(c.id)) &&
        (subject === '全部' ||
          subject === c.subject ||
          (subject === '3D 探究' && Object.hasOwn(stations, c.id)) ||
          (subject === '实验台' && c.instrument) ||
          (subject === '3D' && (!c.instrument || Object.hasOwn(stations, c.id)))) &&
        learning[c.id][0].includes($('#levelPick').value) &&
        term.split(/\s+/).every((t) => catalogIndex.get(c).includes(t)),
    )
    const list = $('#collection'),
      fragment = document.createDocumentFragment()
    for (const c of selected) {
      const found = term
        ? Math.max(
            0,
            c.scenes.findIndex((x) =>
              [x.name, x.guide, x.question].some((t) => t.toLowerCase().includes(term)),
            ),
          )
        : 0
      let tile = tiles.get(c)
      if (!tile) {
        tile = document.createElement('div')
        tile.className = 'course'
        tile.innerHTML = `<em>${c.instrument ? '实验台' : '3D'}</em><button data-course="${c.id}"><img alt="" data-cid="${c.id}"><strong>${c.title}</strong><span></span><small class="learningTags">${learning[c.id][0].replaceAll(' ', ' / ')}　·　${learning[c.id][1]}</small></button>${Object.hasOwn(stations, c.id) ? `<button data-rig="${c.id}" class="launchRig">${icon(FlaskConical, 15)}${stations[c.id].name} · 3D 探究</button>` : ''}<button class="save" data-save="${c.id}">${icon(Star, 16)}</button>`
        tiles.set(c, tile)
      }
      const img = tile.querySelector('img'),
        star = tile.querySelector('.save'),
        start = tile.querySelector('[data-course]')
      const idx = term
        ? found
        : ({ planets: 5, molecules: 2, projectile: 2, waves: 3, solid: 3, pendulum: 1, english: 2 }[
            c.id
          ] ?? 0)
      if (img.dataset.idx !== String(idx)) {
        img.dataset.idx = idx
        previews.observe(img)
      }
      if (start.dataset.start !== String(found)) {
        start.dataset.start = found
        start.querySelector('span').textContent =
          `${c.subject} · ${c.scenes.length} 个场景${found ? ' · ' + c.scenes[found].name : ''}`
      }
      star.classList.toggle('on', fav.has(c.id))
      star.title = fav.has(c.id) ? '取消收藏' : '加入收藏'
      fragment.append(tile)
    }
    list.replaceChildren(fragment)
    if (!selected.length)
      list.innerHTML = `<p class="empty">${starsOnly && !fav.size ? '点亮课件标题旁的星标，就可以在这里快速找到它。' : '没有匹配的课件，试试其他关键词。'}</p>`
  }
  $('#levelPick').onchange = refresh
  $('.search input').oninput = refresh
  $('.filters').onclick = (e) => {
    const b = e.target.closest('[data-filter]')
    if (!b) return
    $('.filters .active').classList.remove('active')
    b.classList.add('active')
    refresh()
  }
  $('#collection').onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.save) {
      toggleStar(b.dataset.save)
      refresh()
      return
    }
    if (b.dataset.rig) {
      modal.close()
      persist()
      studio.open(b.dataset.rig)
      return
    }
    if (b.dataset.course) {
      modal.close()
      openScene(
        courses.find((c) => c.id === b.dataset.course),
        +b.dataset.start,
      )
    }
  }
  refresh()
}
function toggleStar(id) {
  fav.has(id) ? fav.delete(id) : fav.add(id)
  save('stars', [...fav])
  starState()
  toast(fav.has(id) ? '已加入我的收藏' : '已取消收藏')
}
function card(answer = false) {
  showDialog(
    `${icon(answer ? Lightbulb : BookOpen, 22)} ${answer ? '课堂解析' : '讲解卡'} <small>${two(s.index + 1)} / ${two(s.course.scenes.length)}</small>`,
    `<article><h3>${active().name}</h3><p>${active().guide}</p><div class="question">${active().question}</div>${answer ? `<p>${active().answer}</p>` : ''}<div class="cardactions">${btn('note', NotebookPen, '写笔记', true)}${answer ? btn('advance', ArrowRight, s.index === s.course.scenes.length - 1 ? '回到开头' : '下一场景', true, 'primary') : btn('answer', Eye, '查看解析', true, 'primary')}</div></article>`,
  )
}
function notebook() {
  showDialog(
    `${icon(NotebookPen, 22)} 课堂笔记`,
    `<article><div class="note-tabs">${s.course.scenes.map((r, i) => `<button class="${i === s.index ? 'active' : ''}" data-page="${i}">${two(i + 1)} ${r.name}</button>`).join('')}</div><textarea aria-label="课堂笔记" rows="7" placeholder="记录演示参数、课堂发现或学生的问题…"></textarea><div class="cardactions"><small>自动保存在当前浏览器</small>${btn('export', Download, '导出本课', true, 'primary')}</div></article>`,
  )
  const input = $('textarea')
  let k = key()
  input.value = notes[k] || ''
  input.oninput = () => {
    notes[k] = input.value
    save('notes', notes)
  }
  $('.note-tabs').onclick = (e) => {
    if (!e.target.dataset.page) return
    $('.note-tabs .active').classList.remove('active')
    e.target.classList.add('active')
    k = s.course.id + '-' + e.target.dataset.page
    input.value = notes[k] || ''
    input.focus()
  }
  input.focus()
}
function download(uri, name) {
  const a = document.createElement('a')
  a.href = uri
  a.download = name
  a.click()
}
function notesFile() {
  const text = s.course.scenes
    .map(
      (r, i) =>
        `${two(i + 1)} ${r.name}\n${r.guide}\n${r.question}\n${r.answer}\n课堂笔记\n${notes[s.course.id + '-' + i] || ''}`,
    )
    .join('\n\n')
  download(
    'data:text/plain;charset=utf-8,' + encodeURIComponent(s.course.title + '\n\n' + text),
    s.course.title + ' · 课堂笔记.txt',
  )
}
function help() {
  showDialog(
    '使用帮助',
    `<article class="manual"><h3>精品课与分步推导</h3><p>点「精品课」选择课程。左上角按钮可以展开课程和教学工具，右上角可自动讲解或放大画面。点击参数值可逐格微调。批注时按 Ctrl + Z 撤销、Ctrl + Shift + Z 重做。同一步里切换视角可找回对应的笔迹，重置或换步后会清空。小屏课堂点「课堂工具」可找到更多操作。</p><h3>动手实验与返回</h3><p>在「动手实验」里配制溶液、测量平抛或搭建甲烷，提交后可查实操记录。点右上角关闭返回原画面。在课堂点左上角「星穹桌面」，或按 Esc 逐层退出画笔、授课和当前课件。</p><h3>快速备课 · Ctrl + K 或 /</h3><p>输入学科、概念或问题可以直达场景、测验或保存单课。用「＋」从多个结果连续选课。到备课单保存不同班级的课单、生成学案或按错题组课。教材支持本地 PDF、图片和内置探究读本，点页面加实验标记，点「教材」回到上次阅读位置。</p><h3>3D 探究实验室</h3><p>在「星穹桌面」进入「3D 实验室」，选择卫星、平抛、杠杆、单摆、折射或电路。点「变量扫描」查看预测曲线，点「探究任务」查看挑战。「带练演示」以预测、实验 A、实验 B 和讲解四步串讲。先估读，再运行，记录后只改变一项条件。点实验记录查看对照曲线和数据表。</p><h3>第一堂课 · 力矩与杠杆平衡</h3><p>课件库选「实验台」，拖动金色圆点，点「验证目标」。先记 A，改参数后记 B。两次现场可以并排导出为图片，也可在课堂记录里回看、还原或导出报告。图形与粒子用于定性演示，读数按理想模型计算。</p><h3>备课单与课堂演示</h3><p>在「备课单」选一堂示范课，或把不同学科的场景按顺序加到课单中。点「从第一站开始」进入串讲，点「课单竞答」只练所选题目。使用离线版时点「导出随身课件」，可将整堂课带到其他电脑上。</p><p>「自动演示」按观察、改变条件、验证三段播放，结束后还原。点「分组竞答」让 2–6 组在同一台设备上作答。关闭窗口保留本局，错题可以订正。</p><h3>演示与操作</h3><p>拖动模型旋转视角，滚动或双指缩放。按空格暂停，左右键切换场景或课单站点。点击实验画布后可用上下键微调。Esc 退出当前工具。底部时间条可以回放任意时刻。</p><h3>课堂探究</h3><p>点击灯泡旁的书本查看讲解卡。先请学生预测，操作右侧滑杆验证，再打开解析。画笔会暂停演示，换场景可保留笔迹，回到现场时画面会暂停。画笔固定在屏幕上。</p><h3>模型说明</h3><p>进度条显示演示时间。天体尺寸、距离和自转公转速度未按同一比例绘制。物理演示采用理想条件，分子和 DNA 展示结构关系，展开比例、电子云及解链过程均为示意。</p><h3>本地数据与素材</h3><p>课堂现场、答题与笔记仅保存在当前浏览器。移动文件或清除浏览数据可能导致记录不可用，请及时导出报告。天体纹理来自 Solar System Scope，基于 NASA 等影像与数据制作（CC BY 4.0）。程序使用 Three.js 与 Lucide。素材详情见随附说明。</p></article>`,
  )
}
const inkCanvas = $('#ink'),
  ctx = inkCanvas.getContext('2d')
const classicBoard=attachBoard({
  root:$('#app'),target:$('#stage'),
  context:()=>({course:'classic-'+key(),title:s.course.title,caption:active().name}),
  prepare:()=>{if(pen)setPen(false);run(false)},snapshot:()=>capture(true),
})
function drawInk() {
  let w = inkCanvas.clientWidth,
    h = inkCanvas.clientHeight
  if (!w || !h) return
  if (inkCanvas.width !== w * 2 || inkCanvas.height !== h * 2) {
    inkCanvas.width = w * 2
    inkCanvas.height = h * 2
  }
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 3.5
  for (const line of ink) {
    ctx.strokeStyle = line.color
    ctx.beginPath()
    for (const [x, y] of line.pts) ctx.lineTo(x * w, y * h)
    ctx.stroke()
  }
}
new ResizeObserver(() => {
  invalidate()
  drawInk()
}).observe(inkCanvas)
const coords = (e) => [
  +(e.offsetX / inkCanvas.clientWidth).toFixed(4),
  +(e.offsetY / inkCanvas.clientHeight).toFixed(4),
]
let writing = null
inkCanvas.onpointerdown = (e) => {
  if (e.button !== 0 || writing) return
  inkCanvas.setPointerCapture(e.pointerId)
  const start = coords(e)
  const line = { color, pts: [start, start] }
  ink.push(line)
  undone = []
  writing = { id: e.pointerId, line }
  drawInk()
}
inkCanvas.onpointermove = (e) => {
  if (writing?.id !== e.pointerId || writing.line !== ink.at(-1)) return
  const line = writing.line
  const [x, y] = line.pts.at(-1),
    w = inkCanvas.clientWidth,
    h = inkCanvas.clientHeight
  const pts = e.getCoalescedEvents?.()
  ctx.strokeStyle = line.color
  ctx.beginPath()
  ctx.moveTo(x * w, y * h)
  for (const sample of pts?.length ? pts : [e]) {
    const pt = coords(sample)
    line.pts.push(pt)
    ctx.lineTo(pt[0] * w, pt[1] * h)
  }
  ctx.stroke()
}
inkCanvas.onpointercancel = inkCanvas.onlostpointercapture = (e) => {
  if (writing?.id === e.pointerId) {
    writing = null
    schedule()
  }
}
function popover(kind) {
  const pop = $('.popover')
  pop.hidden = !kind
  pop.dataset.type = kind || ''
  pressed('[data-do="view"]', kind === 'view')
  if (kind === 'view')
    pop.innerHTML = Object.entries({
      front: '默认视角',
      north: geometry() && ![3, 4].includes(s.index) ? '北极上空' : '俯视',
      south: geometry() && ![3, 4].includes(s.index) ? '南极上空' : '仰视',
      east: '侧视',
      in: '放大 ＋',
      out: '缩小 −',
    })
      .map(([v, n]) => `<button data-view="${v}">${n}</button>`)
      .join('')
  if (kind === 'pen')
    pop.innerHTML =
      ['#ffcc5c', '#ff657c', '#54eacd', '#fff']
        .map(
          (c) =>
            `<button data-color="${c}" aria-label="画笔颜色" style="--ink:${c}" class="swatch">${color === c ? icon(Check, 16) : ''}</button>`,
        )
        .join('') +
      btn('undo', Undo2, '撤销') +
      btn('redo', Redo2, '重做') +
      btn('clear', Trash2, '清空笔迹') +
      btn('pen', X, '收笔')
}
function setPen(value) {
  if(value)classicBoard.close(false)
  if (pen === value) return
  pen = value
  if (pen) {
    wasPlaying = s.playing
    run(false)
  } else run(wasPlaying)
  pressed('[data-do="pen"]', pen)
  inkCanvas.classList.toggle('writing', pen)
  popover(pen ? 'pen' : null)
}
async function capture(asImage=false) {
  const out = document.createElement('canvas'),
    c = out.getContext('2d'),
    w = inkCanvas.clientWidth,
    h = inkCanvas.clientHeight
  out.width = 2 * w
  out.height = 2 * h
  c.scale(2, 2)
  c.fillStyle = '#0a1124'
  c.fillRect(0, 0, w, h)
  if (!$('#world').classList.contains('lab')) {
    const image = new Image()
    image.src = window.textures?.['sky.webp'] || './assets/sky.webp'
    await image.decode()
    c.drawImage(image, 0, 0, w, h)
  }
  stage.render()
  c.drawImage(stage.canvas, 0, 0, w, h)
  c.drawImage(inkCanvas, 0, 0, w, h)
  c.font = 'bold 18px sans-serif'
  c.fillStyle = '#fff'
  c.fillText(`${s.course.title}   /   ${active().name}`, 22, 36)
  c.font = '14px sans-serif'
  c.textAlign = 'center'
  for (const e of $$('.tag:not([hidden])')) {
    c.strokeStyle = '#000b'
    c.lineWidth = 3
    c.strokeText(e.textContent, e.offsetLeft, e.offsetTop + 5)
    c.fillText(e.textContent, e.offsetLeft, e.offsetTop + 5)
  }
  if(asImage===true)return out
  download(out.toDataURL(), '星穹课堂-' + active().name + '.png')
  toast('已导出场景和笔迹')
}
function syncDock() {
  setIcon(
    $('.toggle-dock'),
    body.classList.contains('show-dock') ? PanelRightClose : PanelRightOpen,
    '场景控制',
  )
}
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    body.classList.toggle('teaching')
    toast('已切换沉浸布局')
  }
}
async function teach() {
  const entering = body.classList.toggle('teaching')
  body.classList.remove('show-dock')
  syncDock()
  if (entering) {
    previousMode = !!document.fullscreenElement
    if (!previousMode)
      try {
        await document.documentElement.requestFullscreen()
      } catch {}
  } else if (!previousMode && document.fullscreenElement) await document.exitFullscreen()
}
document.onfullscreenchange = () => {
  let on = !!document.fullscreenElement
  setIcon($('[data-do="full"]'), on ? Minimize : Maximize, on ? '退出全屏' : '全屏演示')
  if (!on) body.classList.remove('teaching')
}
function classMenu() {
  const items = Array.from(document.querySelectorAll('#app header [data-do]')).filter(
    (el) => !['studio', 'more', 'teach'].includes(el.dataset.do),
  )
  showDialog(
    '课堂工具',
    `<article class="classMenu">${items.map((el) => `<button data-command="${el.dataset.do}">${el.querySelector('svg').outerHTML}<span>${el.title}</span></button>`).join('')}</article>`,
  )
  modal.querySelector('.classMenu').onclick = (e) => {
    const key = e.target.closest('[data-command]')?.dataset.command
    if (!key) return
    e.stopPropagation()
    modal.close()
    actions[key]()
  }
}
const actions = {
  home: () => desktop?.open('home'),
  more: classMenu,
  valence: () =>
    valence(s, showDialog, modal, (x) => {
      changeParam(x)
      schedule()
    }),
  twins: () =>
    parallelLab({
      s,
      show: showDialog,
      modal,
      apply: (v, p) => {
        run(false)
        s.progress = p
        changeParam(v)
        schedule()
      },
    }),
  find: () => desk.search(),
  shelf: () => desk.book(),
  explore: () => {
    if (demo) stopDemo()
    if (pen) setPen(false)
    popover()
    persist()
    explorer.open({ trig: 0, pyth: 1, projectile: 2, redox: 3, planets: 4 }[s.course.id] || 0)
  },
  practice: () => {
    if (demo) stopDemo()
    if (pen) setPen(false)
    popover()
    persist()
    practical.open(s.course.id, s.index)
  },
  studio: () => {
    if (demo) stopDemo()
    if (modal.open) modal.close()
    if (pen) setPen(false)
    persist()
    studio.open(Object.hasOwn(stations, s.course.id) ? s.course.id : read('v3-last', 'planets'))
  },
  gallery: () => gallery(geometry() ? s.index : 0, showDialog),
  quiz: () =>
    quiz(
      s,
      showDialog,
      actions.advance,
      (ok) => log.grade(log.current(), ok),
      plan.playset() ? (plan.index() === plan.playset().length - 1 ? '课单回顾' : '下一站') : null,
    ),
  plan: () => plan.open(),
  compare: () => log.compare(),
  verify: () => log.verify(),
  demo: () => (demo ? stopDemo() : startDemo()),
  log: () => log.dashboard(),
  progress: () =>
    showProgress(courses, log.mistakes, {
      show: showDialog,
      modal,
      go: openScene,
      quiz: actions.quiz,
      back: actions.log,
      collect: () => collect({ show: showDialog, modal, back: actions.progress, plan }),
      race: (items) => arena(items, '复习竞答'),
    }),
  arena: () => arena(),
  catalog: () => catalogue(),
  stars: () => catalogue(true),
  star: () => toggleStar(s.course.id),
  note: notebook,
  help,
  teach,
  full,
  panel: () => {
    body.classList.toggle('show-dock')
    syncDock()
  },
  labels: () => {
    s.labels = !s.labels
    pressed('[data-do="labels"]', s.labels)
  },
  view: () => {
    setPen(false)
    popover($('.popover').dataset.type === 'view' ? null : 'view')
  },
  pen: () => setPen(!pen),
  undo: () => {
    if (!ink.length || writing) return
    undone.push(ink.pop())
    drawInk()
    schedule()
  },
  redo: () => {
    if (!undone.length || writing) return
    ink.push(undone.pop())
    drawInk()
    schedule()
  },
  clear: () => {
    if (writing) return
    ink = []
    undone = []
    drawInk()
    schedule()
  },
  capture,
  reset: () => {
    stage.view('front')
    if (s.course.instrument) {
      s.param = controls()[4]
      sliders()
    }
    s.progress = 0
    toast('视角与进度已复位')
  },
  defaults: () => {
    s.param = s.course.id === 'projectile' && s.index === 0 ? 0 : controls()[4]
    s.speed = 1
    s.layers = [
      true,
      !['earth', 'planets'].includes(s.course.id) || (geometry() && s.index === 2),
      s.course.id !== 'molecules',
    ]
    sliders()
    toast('参数已恢复默认')
  },
  guide: () => card(),
  answer: () => card(true),
  advance: () => {
    if (plan.playset() && plan.index() === plan.playset().length - 1) {
      plan.open()
      return
    }
    modal.close()
    actions.next()
  },
  next: () => (plan.playset() ? plan.move(1) : openScene(s.course, s.index + 1)),
  previous: () => (plan.playset() ? plan.move(-1) : openScene(s.course, s.index - 1)),
  pause: () => {
    if (pen) {
      setPen(false)
      run(true)
    } else togglePlay()
  },
  repeat: () => {
    s.repeat = !s.repeat
    pressed('[data-do="repeat"]', s.repeat)
    toast(s.repeat ? '循环播放已开启' : '播放结束后暂停')
  },
  close: () => modal.close(),
  export: notesFile,
}
document.addEventListener('click', (e) => {
  if (e.target.closest('#desktop10,#studio,.lab-popup,#folio,#finder,#practicum,#explore')) return
  const b = e.target.closest('button')
  invalidate()
  if (!e.target.closest('#tools') && !pen) popover()
  if (!b) return
  const d = b.dataset
  if (d.do) actions[d.do]?.()
  if (d.hop != null) plan.jump(+d.hop)
  if (d.scene != null) openScene(s.course, +d.scene)
  if (d.layer != null) {
    s.layers[d.layer] = !s.layers[d.layer]
    b.setAttribute('aria-checked', s.layers[d.layer])
  }
  if (d.view) {
    stage.view(d.view)
    if (!['in', 'out'].includes(d.view)) popover()
  }
  if (d.color) {
    color = d.color
    popover('pen')
  }
})
modal.onclick = (e) => {
  if (e.target === modal && e.clientX !== 0) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      modal.close()
  }
}
$('#seek').oninput = (e) => {
  s.progress = e.target.value / 1000
  run(false)
  invalidate()
  paintTime()
}
document.addEventListener('keydown', (e) => {
  if (
    desktop?.isOpen() ||
    explorer.visible() ||
    e.target.closest?.('#explore') ||
    practical.visible() ||
    studio.visible() ||
    desk.visible() ||
    e.defaultPrevented ||
    e.isComposing
  )
    return
  if (demo && e.key === 'Escape') {
    stopDemo()
    return
  }
  if (
    !modal.open &&
    pen &&
    (e.metaKey || e.ctrlKey) &&
    ['y', 'z'].includes(e.key.toLowerCase()) &&
    !e.target.matches('input,textarea')
  ) {
    e.preventDefault()
    if (e.shiftKey || e.key.toLowerCase() === 'y') actions.redo()
    else actions.undo()
    return
  }
  if (modal.open || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'Escape') {
    if (pen) setPen(false)
    else if (!$('.popover').hidden) popover()
    else if (body.classList.contains('show-dock')) actions.panel()
    else if (body.classList.contains('teaching')) teach()
    else if (!document.fullscreenElement && !e.repeat) {
      e.preventDefault()
      if (bundled) actions.studio()
      else actions.home()
    }
    return
  }
  if (e.target.tagName === 'INPUT' && e.key !== ' ') return
  const action = { ' ': 'pause', ArrowRight: 'next', ArrowLeft: 'previous' }[e.key]
  if (action) {
    e.preventDefault()
    actions[action]()
    invalidate()
  }
})
// A scene owns its pose, parameter, visibility switches, clock and annotation strokes.
function take() {
  return {
    speed: s.speed,
    progress: s.progress,
    param: s.param,
    labels: s.labels,
    layers: [...s.layers],
    repeat: s.repeat,
    ink,
    pose: stage.pose(),
  }
}
function comparisonImage(data) {
  const prior = take(),
    currentPlaying = s.playing
  const canvas = document.createElement('canvas')
  canvas.width = 1520
  canvas.height = 760
  const g = canvas.getContext('2d')
  g.scale(2, 2)
  g.fillStyle = '#0d1d32'
  g.fillRect(0, 0, 760, 380)
  try {
    loadFields(data)
    stage.restore(data.pose)
    stage.render()
    drawInk()
    const source = stage.canvas,
      w = source.clientWidth,
      h = source.clientHeight
    const scale = Math.min(760 / w, 380 / h)
    g.translate((760 - w * scale) / 2, (380 - h * scale) / 2)
    g.scale(scale, scale)
    g.drawImage(source, 0, 0, w, h)
    g.drawImage(inkCanvas, 0, 0, w, h)
    g.font = 'bold 15px sans-serif'
    g.textAlign = 'center'
    g.lineWidth = 3
    g.fillStyle = 'white'
    g.strokeStyle = '#051127'
    for (const tag of $$('.tag:not([hidden])')) {
      g.strokeText(tag.textContent, tag.offsetLeft, tag.offsetTop)
      g.fillText(tag.textContent, tag.offsetLeft, tag.offsetTop)
    }
    return canvas.toDataURL('image/png')
  } finally {
    loadFields(prior)
    stage.restore(prior.pose)
    stage.render()
    drawInk()
    s.playing = currentPlaying
  }
}
function liveResult() {
  if (s.course.id !== 'projectile') return null
  const f = flight(
    s.index === 0 ? 0 : s.param,
    (active().value * Math.PI) / 180,
    s.index === 3 ? 1.62 : 9.81,
  )
  return ['落地时间', f.time.toFixed(2) + ' s', '水平位移 ' + f.distance.toFixed(2) + ' m']
}
function loadFields(r) {
  if (!r || !Number.isFinite(r.param)) return
  s.param =
    s.course.id === 'projectile' && s.index === 0 ? 0 : clamp(r.param, controls()[1], controls()[2])
  s.speed = clamp(+r.speed || 1, 0.2, 3)
  s.progress = clamp(+r.progress || 0, 0, 1)
  s.labels = r.labels !== false
  s.repeat = r.repeat !== false
  if (r.layers?.length === 3) s.layers = r.layers.map(Boolean)
  undone = []
  ink = Array.isArray(r.ink) ? structuredClone(r.ink) : []
}
function restore(r) {
  if (pen) setPen(false)
  loadFields(r)
  stage.restore(r.pose)
  run(false)
  drawInk()
  sliders()
  pressed('[data-do="labels"]', s.labels)
  pressed('[data-do="repeat"]', s.repeat)
  invalidate()
  paintTime()
}
function persist() {
  clearTimeout(saveTimer)
  if (ready) save('v2-scene-' + key(), demo ? demo.prior : take())
}
function schedule(e) {
  if (e && !e.target.closest?.('#app')) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(persist, 300)
}
function changeParam(v) {
  s.param = v
  const bar = $('#param')
  if (bar) {
    bar.value = v
    bar.dispatchEvent(new Event('input'))
  }
  invalidate()
}
function startDemo() {
  if (pen) setPen(false)
  popover()
  const prior = take()
  demo = { prior, elapsed: 0, phase: -1 }
  run(false)
  ink = []
  undone = []
  drawInk()
  stage.view('front')
  $('#director').hidden = false
  body.classList.add('directing')
  demoTick(0)
}
function stopDemo() {
  if (!demo) return
  const { prior } = demo
  demo = null
  s.pouring = false
  body.classList.remove('directing')
  $('#director').hidden = true
  restore(prior)
}
function demoTick(dt) {
  demo.elapsed += dt
  const elapsed = demo.elapsed,
    i = Math.min(2, Math.floor(elapsed / 5))
  if (elapsed >= 15) {
    stopDemo()
    toast('演示结束，已回到原现场')
    return
  }
  const [, lo, hi, step, def] = controls(),
    target = active().target ?? def,
    alt = target - lo < (hi - lo) * 0.5 ? hi : lo
  const scene = active(),
    u = elapsed / 5 - i
  if (i !== demo.phase) {
    demo.phase = i
    $('#director b').textContent = ['01  观察', '02  改变条件', '03  验证'][i]
    $('#director span').textContent = [
      scene.guide,
      scene.question,
      s.course.instrument
        ? `观察达标读数 · ${controls()[0]} ${target}${controls()[5]}。${scene.answer}`
        : scene.answer,
    ][i]
  }
  const mix = (a, b, z) => a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * clamp(z, 0, 1)))
  const solution = ['dilute', 'saturate', 'redox'].includes(s.course.id)
  const p = solution
    ? i === 0
      ? 0
      : i === 1
        ? mix(0, target, u)
        : target
    : i === 0
      ? def
      : i === 1
        ? mix(def, alt, u * 1.4)
        : mix(alt, target, u * 3)
  s.pouring = solution && i === 1
  if ($('#param')) changeParam(+(lo + Math.round((p - lo) / step) * step).toFixed(5))
  s.progress = elapsed / 15
  invalidate()
  $('#director i').style.width = (elapsed / 15) * 100 + '%'
}
for (const type of ['input', 'pointerup', 'click', 'wheel', 'keyup'])
  document.addEventListener(type, schedule, { passive: true })
for (const type of ['pointerdown', 'keydown', 'wheel'])
  document.addEventListener(
    type,
    (e) => {
      if (demo && !(type === 'keydown' && e.key === 'Escape') && !e.target.closest('[data-do="demo"]'))
        stopDemo()
    },
    { capture: true, passive: true },
  )
window.addEventListener('pagehide', persist)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    last = 0
    persist()
  } else invalidate()
})
setInterval(() => {
  if (!blocked() && s.playing) persist()
}, 6000)
daylight().addEventListener('load', invalidate)
bench = createBench($('#stage'), s, changeParam)
log = createLog({
  s,
  modal,
  show: showDialog,
  read,
  save,
  toast,
  go: openScene,
  take,
  restore,
  controls,
  comparisonImage,
  liveResult,
  quiz: actions.quiz,
})
arena = installArena({
  show: showDialog,
  modal,
  state: s,
  read,
  save,
  mistakes: log.mistakes,
  grade: log.grade,
  go: openScene,
  toast,
})
plan = planner({
  show: showDialog,
  read,
  save,
  current: log.current,
  go: openScene,
  modal,
  toast,
  draw: strip,
  compete: arena,
  mistakes: log.mistakes,
  search: () => desk.search(true),
  rigOpen: (id) => studio.open(id),
  pack: $('#orbit-engine')
    ? (state) => {
        persist()
        saveLesson(state, read, log.pair).catch(error => toast(error.message))
      }
    : null,
})
const studio = createStudio({
  read,
  save,
  tools: (which) =>
    which === 'practice'
      ? practical.open(studio.current())
      : which === 'find'
        ? desk.search()
        : desk.book(),
  logo: window.media?.['mark.svg'] || './mark.svg',
  leave: (action, which) => {
    invalidate()
    if (action === 'exit' && desktop?.isOpen() && stations[which]) {
      openScene(courses.find((c) => c.id === which), stations[which].focus, false)
      return
    }
    if (action === 'fallback') {
      catalogue()
      toast('当前浏览器不支持 WebGL 2，请选择实验台课件')
      return
    }
    if (action === 'catalog') {
      catalogue()
      return
    }
    if (action === 'plan') return actions.plan()
    if (action === 'progress') {
      actions.progress()
      return
    }
    if (action === 'quiz' || action === 'arena') {
      openScene(
        courses.find((c) => c.id === which),
        stations[which].focus,
        false,
      )
      actions[action]()
    }
  },
})
const desk = installDesk({
  showExplore: (i, crop) => {
    if (studio.visible()) studio.close('exit')
    explorer.open(i, crop)
  },
  read,
  save,
  preview,
  scope: prefix,
  plan,
  studio,
  modal,
  go: openScene,
  current: log.current,
  quiz: actions.quiz,
})
const practical = createPracticum({
  read,
  save,
  logo: window.media?.['mark.svg'] || './mark.svg',
  classroom: (id, index) => {
    if (studio.visible()) studio.close('exit')
    openScene(
      courses.find((c) => c.id === id),
      index,
      false,
    )
  },
  isStudio: () => studio.visible(),
  openStudio: (id) => (Object.hasOwn(stations, id) ? studio.open(id) : actions.studio()),
  afterClose: invalidate,
})
const explorer = createExplorer({
  read,
  save,
  logo: window.media?.['mark.svg'] || './mark.svg',
  book: actions.shelf,
  practice: actions.practice,
  studio: actions.studio,
  afterClose: () => {
    if (!ready && !desktop?.isOpen()) enterClassroom()
    else invalidate()
  },
})
desktop = createDesktop11({
  courses,
  stations,
  learning,
  preview,
  read,
  save,
  notify: toast,
  fav,
  toggleStar,
  openFeatured: (index, step) => explorer.open(index, null, step),
  launchCourse: (id, index = 0) => {
    const course = courses.find((c) => c.id === id)
    if (course) openScene(course, Math.min(index, course.scenes.length - 1))
  },
  launchRig: (id) => studio.open(id),
  launchPractice: (id) => practical.open(id),
  openBook: () => actions.shelf(),
  openFinder: () => actions.find(),
  openLog: (which) => {
    if (which === 'attempts') return explorer.openLog()
    if (which === 'practiceLog') return practical.openLog()
    if (which === 'progress') return actions.progress()
    actions.log()
  },
  closeAll: () => {
    classicBoard.close(false)
    persist()
    // Returning to the desktop ends the running sequence, but keeps its saved draft.
    if (plan.playset()) plan.editor.exit()
    if (demo) stopDemo()
    if (body.classList.contains('teaching')) teach()
    if (explorer.visible()) explorer.close()
    if (practical.visible()) practical.close()
    if (studio.visible()) studio.close('desktop')
    desk.close()
    if (modal.open) modal.close()
  },
  plan,
})
document.addEventListener('click', (event) => {
  const button = event.target.closest?.('[data-home10]')
  if (!button) return
  event.preventDefault()
  event.stopPropagation()
  desktop.open('home')
}, true)
// AppKit sends the same destinations as the desktop. Finish the current teaching session first.
document.addEventListener('orbit-navigate', ({ detail }) => {
  if (bundled || !['home', 'courses', 'trig', 'studio'].includes(detail)) return
  if(window.OrbitPending){window.OrbitPending.then(()=>document.dispatchEvent(new CustomEvent('orbit-navigate',{detail})));return}
  desktop.open(detail === 'courses' ? 'courses' : 'home')
  if (detail === 'trig') explorer.open(0)
  if (detail === 'studio') studio.open('pendulum')
})
const lastScene = read('v2-last', null),
  initial = courses.find((c) => c.id === lastScene?.id && c.scenes[lastScene?.index])
function enterClassroom() {
  openScene(initial || courses.find((c) => c.id === 'dilute'), initial ? lastScene.index : 2)
}
if (bundled&&!carried) enterClassroom()
const screen = bundled ? read('v3-screen', 'class') : read('v5-screen', read('v4-screen', 'planets'))
if(carried)desktop.open('plans')
else if (!bundled) {
  desktop.open('home')
  if (document.getElementById('orbit-lesson')) toast('随身课件记录损坏，已打开课堂桌面，请从原文件重新导出')
}
else if (screen !== 'class') studio.open(screen)
else if (initial) toast(bundled ? '已打开随身课件 · 左右键切换场景' : '已回到上次课堂 · 按空格继续')
invalidate()

initClassroom11()

function openSearchItem({kind,id}){
  slides.stop(false)
  closePractice()
  desktop.hub.stopLesson()
  if(studio.visible())studio.close('desktop')
  if(practical.visible())practical.close()
  if(explorer.visible())explorer.close()
  desk.close()
  if(!desktop.isOpen())desktop.open('home')
  if(kind==='station')return studio.open(id)
  if(kind==='hands')return practical.open(id)
  if(kind==='activity')return showPractice(desktop.hub.byId.get(id),'返回课堂')
  return desktop.hub.open(id)
}
teachingSource(document.body,()=>desktop.isOpen()||!ready?null:{title:s.course.title,step:{kind:'classic',id:s.course.id,index:s.index},pause:()=>run(false)})
const assistant=classroomAssistant({read,save,notify:toast,items:()=>courseIndex(desktop.hub.byId),openItem:openSearchItem,onStep:(s,quiet)=>slides.add(s,quiet),onRunActive:()=>slides.live})
const slides=teachingSlides({read,save,prefix,seed:carried,desktop,studio,practical,desk,plan,notify:toast,assistant:()=>assistant,
  launchClassic:(id,index)=>openScene(courses.find(c=>c.id===id),index,false),openActivity:showPractice,closeActivity:closePractice,focusActivity})
if(carried){
  if(slides.length)slides.start()
  else toast('串讲课单无法读取，请从原课件重新导出')
}

if(!bundled && location.hash.startsWith('#study/')){
  const id=location.hash.slice(7)
  const openLink=()=>{if(desktop.hub.byId.has(id)){desktop.open('courses');desktop.hub.open(id)}}
  if(window.OrbitPending)window.OrbitPending.then(openLink)
  else openLink()
}

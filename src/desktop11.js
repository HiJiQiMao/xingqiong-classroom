import {
  createElement,
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  BookOpen,
  Box,
  GraduationCap,
  Star,
  Earth,
  Orbit,
  Atom,
  Dna,
  Languages,
  Shapes,
  FlaskConical,
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  LibraryBig,
  Layers,
  Menu,
  ScanLine,
  X,
} from 'lucide'
import { esc } from './offline.js'
import { mountPlans } from './plan-library.js'
import { mountRecords } from './record-hub.js'
import { labs11, homeLabs } from './labs11.js'
import { chapters } from './explore-model.js'
import { topicIcon } from './topic-icons.js'
import { createShowcase } from './showcase11.js'
import { createCardPreview } from './card-preview.js'
import './desktop11.css'
import { library } from './library/catalog.js'
import './exhibition.css'

const symbol = (ref, size = 18) =>
  createElement(ref, { width: size, height: size, 'stroke-width': 1.8, 'aria-hidden': true }).outerHTML
const nav = [
  ['home', '探索'],
  ['courses', '课程中心'],
  ['labs', '3D 实验室'],
  ['plans', '教学方案'],
  ['records', '学习记录'],
  ['books', '教材资料'],
]
const subjects = {
  地理: Earth,
  物理: Atom,
  化学: FlaskConical,
  生物: Dna,
  数学: Shapes,
  英语: Languages,
}
const featured = [
  ['earth', 0, '转动地球，找到白昼与黑夜交接的地方。', '地球', '显示地轴', '地球绕倾斜的地轴自转。金色圆圈是赤道，白线是晨昏线。'],
  ['dna', 0, '顺着两条螺旋链，找出中间的碱基对。', 'DNA', '区分碱基', '橙色 A 与蓝色 T 配对，绿色 G 与紫色 C 配对。'],
  ['planets', 5, '从正面转向侧面，看看土星环会变成什么形状。', '土星', '侧看星环', '从环面侧边看去，宽阔的土星环几乎只剩一条线。'],
  ['molecules', 0, '旋转分子模型，观察中心原子与四条键的空间关系。', '分子', '显示键角', '四面体构型让每条键都朝向不同的空间方向。'],
  ['waves', 3, '拖动模型，比较三组波形的振幅与相位变化。', '波动', '显示网格', '同一张空间网格里，三组波形保持不同的相位差。'],
]
const featuredFacts = {
  earth: ['23.44° 地轴倾角', '昼夜交替', '晨昏线'],
  dna: ['双螺旋', '碱基配对', '遗传信息'],
  planets: ['环面视角', '轨道运动', '天体观察'],
  molecules: ['空间构型', '键角观察', '分子模型'],
  waves: ['振幅', '相位差', '波形叠加'],
}
const picks = ['dna', 'planets', 'molecules', 'waves', 'pendulum', 'solid', 'earth', 'projectile']
const art = new Set(['dna', 'pendulum', 'planets', 'molecules'])
const shortcut = (key, ref, title) =>
  `<button class="v11-icon" type="button" data-op="${key}" aria-label="${title}" title="${title}">${symbol(ref)}</button>`

export function createDesktop11({
  courses,
  stations,
  learning,
  preview,
  read,
  save,
  notify,
  launchCourse,
  launchRig,
  launchPractice,
  openBook,
  openFinder,
  openLog,
  openFeatured,
  closeAll,
  plan,
  fav,
  toggleStar,
}) {
  const root = document.createElement('section')
  root.id = 'desktop10'
  root.hidden = true
  root.setAttribute('aria-label', '星穹课堂桌面')
  document.body.append(root)
  const byID = new Map(courses.map((c) => [c.id, c]))
  const q = (sel) => root.querySelector(sel)
  const media = (name) => window.media?.[name] || './covers/' + name
  const cover = (c) =>
    art.has(c.id)
      ? media('v11-' + c.id + '.webp')
      : preview(c, { waves: 3, projectile: 2, solid: 2, english: 2 }[c.id] ?? 0)
  let page = 'home',
    savedOnly = false,
    slide = 0,
    offset = 0
  let cleanup, showcase
  const active = () => byID.get(featured[slide][0])
  const hub = library({root,stations,courses,learning,cover,read,save,fav,toggleStar,notify,navigate,launchCourse,subjects})
  function recent() {
    const summary = read('v2-history', {})
    const progress = read('v12-progress', {})
    const items = courses.map((c) => {
      const scenes = c.scenes.map((s, index) => ({ index, date: summary?.[c.id + '-' + index]?.date || 0 }))
      const last = scenes.reduce((best, item) => item.date > best.date ? item : best, { index: 0, date: 0 })
      const date = Math.max(last.date, Number(progress?.[c.id]?.date) || 0)
      return { c, index: last.index, date }
    })
    const seen = new Set()
    return items
      .filter((x) => Number.isFinite(x.date))
      .sort((a, b) => b.date - a.date)
      .filter((x) => !seen.has(x.c.id) && seen.add(x.c.id))
      .slice(0, 4)
  }
  function shell(content) {
    const logo = window.media?.['mark.svg'] || './mark.svg'
    const tabs = nav
      .map(
        ([key, name]) =>
          `<button type="button" class="d10-nav ${page === key ? 'is-active' : ''}" data-d10-page="${key}" ${page === key ? 'aria-current="page"' : ''}>${name}</button>`,
      )
      .join('')
    return `<div class="v11-bar"><div class="v11-bound v11-bar-inner">
      <button class="v11-brand" data-d10-page="home" aria-label="星穹课堂首页"><img src="${logo}" alt="">星穹课堂</button>
      <div class="v11-tabs" id="desk-navigation" role="navigation" aria-label="主导航">${tabs}</div>
      <div class="v11-tools">
        <button data-op="search" class="v11-search" title="搜索课程" aria-label="搜索课程">${symbol(Search, 17)}<span>搜索课程</span><kbd>${/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd></button>
        <button class="v11-icon v11-favorites" aria-label="我的收藏" title="我的收藏" data-op="saved" aria-pressed="${savedOnly && page === 'courses'}">${symbol(Star, 20)}</button>
        <button class="v11-icon v11-menu" aria-label="展开导航" aria-expanded="false" aria-controls="desk-navigation" data-op="menu">${symbol(Menu, 22)}</button>
      </div>
    </div></div><div class="d10-main"><div class="d10-content">${content}</div></div>`
  }
  function star(c, full = false) {
    const on = fav.has(c.id),
      label = on ? '取消收藏' : '收藏课程'
    return `<button class="v11-save ${full ? 'v11-save-full' : ''}" data-favorite="${c.id}" title="${label}" aria-label="${label} · ${esc(c.title)}" aria-pressed="${on}">${symbol(Star, full ? 18 : 16)}${full ? (on ? '已收藏' : '收藏课程') : ''}</button>`
  }
  function heroCopy() {
    const c = active()
    const facts = featuredFacts[c.id] || []
    return `<div class="v11-kicker">${symbol(Orbit, 19)}${c.subject}课堂<i></i>${c.scenes.length} 个互动场景</div>
      <h1>${esc(c.title)}</h1><p data-sky-caption>${featured[slide][2]}</p>
      <div class="v11-facts" aria-label="模型知识点">${facts.map((fact) => `<span>${esc(fact)}</span>`).join('')}</div>
      <div class="v11-actions"><button data-d10-course="${c.id}" data-d10-index="${featured[slide][1]}" class="v11-start">${symbol(Play, 17)}进入课堂</button>${star(c, true)}</div>`
  }
  function shortcuts() {
    return `<section class="v11-direct" aria-label="快速进入">
      <button type="button" class="v11-trig" data-featured="0" aria-label="三角函数精品课，圆与正弦曲线，五步讲解">
        <img class="v11-special-art" alt="" src="${media('porcelain-sine.webp')}">
        <span class="v11-special-title">
          <small>${symbol(GraduationCap, 17)}数学精品课</small>
          <strong>三角函数 ${symbol(ChevronRight)}</strong>
          <span>圆与正弦曲线 · 5 步讲解</span>
        </span>
      </button>
      <button type="button" class="v11-studio" data-d10-page="labs" aria-label="进入 3D 实验室，浏览各学科实验">
        <img class="v11-special-art" src="${media('porcelain-bench.webp')}" alt="">
        <span class="v11-special-title">
          <small>${symbol(Box, 16)}多学科探究</small>
          <strong>3D 实验室 ${symbol(ChevronRight)}</strong>
          <span>${hub.gallery.count} 个三维模型 · 9 项经典实验</span>
        </span>
      </button>
      <button type="button" class="v11-route" data-d10-page="plans" aria-label="打开教学方案，管理课堂流程">
        <span class="v11-route-visual" aria-hidden="true"><i></i><i></i><i></i><b>课堂路径</b></span>
        <span class="v11-special-title">
          <small>${symbol(Layers, 16)}课堂工作台</small>
          <strong>教学方案 ${symbol(ChevronRight)}</strong>
          <span>把课程、实验与课后任务排成一条教学路径</span>
        </span>
      </button>
    </section>`
  }
  function continueBlock(history) {
    const item = history[0]
    if (!item) {
      return `<section class="v11-continue v11-continue-empty" aria-label="开始第一堂课">
        <div class="v11-continue-copy"><span class="v11-kicker">${symbol(Play, 17)}开始一堂课</span><h2>从一门课开始探索</h2><p>按学科找到课程，进入后会自动记住你的学习位置。</p></div>
        <button class="v11-continue-cta" type="button" data-d10-page="courses">打开课程中心 ${symbol(ArrowRight, 17)}</button>
      </section>`
    }
    const { c, index } = item
    const total = Math.max(c.scenes.length, 1)
    const progress = Math.min(100, Math.round(((index + 1) / total) * 100))
    return `<section class="v11-continue" aria-label="继续上课">
      <div class="v11-continue-cover"><img src="${preview(c, index)}" alt=""><span>${symbol(subjects[c.subject], 14)}${esc(c.subject)}课堂</span></div>
      <div class="v11-continue-copy"><span class="v11-kicker">${symbol(Play, 17)}继续上课<i></i>${index + 1} / ${total} 个场景</span><h2>${esc(c.title)}</h2><p>${esc(c.scenes[index]?.name || '返回上次的学习位置')}</p><div class="v11-progress" aria-label="课程进度 ${progress}%"><i style="width:${progress}%"></i></div></div>
      <button class="v11-continue-cta" type="button" data-d10-course="${c.id}" data-d10-index="${index}">${symbol(Play, 17)}继续学习</button>
    </section>`
  }
  function chapterList() {
    return `<div class="v11-band"><h2>精品课</h2></div>
      <div class="v11-chapters">${chapters
        .map(
          (chapter, i) => `<button type="button" data-featured="${i}">
        ${topicIcon(i, 'home-topic-')}<span><strong>${esc(chapter.name)}</strong><small>${chapter.steps.length} 步讲解</small></span>
        ${symbol(ChevronRight, 16)}
      </button>`,
        )
        .join('')}</div>`
  }
  function home() {
    const history = recent()
    return `<section class="v11-hero" data-sky="${active().id}" aria-label="互动课程预览">
      <div class="v11-bound v11-wide">
        <div class="v11-view" tabindex="0" role="group" aria-label="拖动或用方向键旋转三维模型"></div>
        <div class="v11-copy" aria-live="polite">${heroCopy()}</div>
        <div class="v11-slider">${shortcut('prev', ChevronLeft, '上一个模型')}
          <div>${featured.map(([id,,,label], i) => `<button type="button" aria-label="预览${byID.get(id).title}" data-slide="${i}" aria-pressed="${slide === i}">${label}</button>`).join('')}</div>
          ${shortcut('next', ChevronRight, '下一个模型')}</div>
        <div class="v11-pad"><button type="button" class="sky-inspect" aria-pressed="false" data-op="inspect">${symbol(ScanLine,17)}<span>${featured[slide][4]}</span></button>
          <div class="v11-zoom">${shortcut('minus', ZoomOut, '缩小')}${shortcut('plus', ZoomIn, '放大')}${shortcut('reset', RotateCcw, '复位')}</div>
          ${shortcut('pause', Pause, '暂停旋转')}${shortcut('expand', Maximize2, '放大预览')}
        </div>
      </div>
    </section>
    <div class="v11-bound v11-feed">
      ${continueBlock(history)}
      ${hub.featureBlock(shortcuts(), false)}
      <div class="v11-band"><h2>精选课程</h2>
        <div class="v11-band-tools"><button class="v11-more" data-d10-page="courses">全部课程 ${symbol(ArrowRight, 16)}</button>
          ${shortcut('earlier', ChevronLeft, '上一组课程')}${shortcut('later', ChevronRight, '下一组课程')}</div>
      </div>
      <div class="v11-grid v11-picks">${groupCards()}</div>
      ${
        history.length > 1
          ? `<div class="v11-band"><h2>更多最近学习</h2><button class="v11-more" data-d10-page="records">学习记录 ${symbol(ArrowRight, 16)}</button></div>
        <div class="v11-recent">${history.slice(1).map(({ c, index }) => `<button data-d10-course="${c.id}" data-d10-index="${index}"><img src="${preview(c, index)}" alt=""><span><strong>${esc(c.title)}</strong><small>第 ${index + 1} 个场景 · ${esc(c.scenes[index].name)}</small></span>${symbol(Play, 15)}</button>`).join('')}</div>`
          : ''
      }
      ${chapterList()}
      ${homeLabs(stations)}
    </div>`
  }
  function groupCards() {
    return Array.from({ length: 4 }, (_, i) => card(byID.get(picks[(offset + i) % picks.length]))).join(
      '',
    )
  }
  function card(c) {
    const level = learning[c.id]?.[0]?.replaceAll(' ', ' / ')
    const index = -1
    return `<article class="v11-card d10-course-card" data-art="${c.id}">
      <button type="button" class="v11-card-launch" ${index < 0 ? '' : 'data-preview-scene="' + index + '"'} data-d10-index="${Math.max(0, index)}" data-d10-course="${c.id}" aria-label="进入课程 · ${esc(c.title)}">
        <div class="v11-art"><img class="v11-cover" src="${cover(c)}" alt="" loading="lazy" decoding="async">
        <span class="v11-chip">${symbol(subjects[c.subject], 14)}${c.subject}</span>
        <span class="v11-play">${symbol(Play, 19)}</span>
        <span class="v11-strip"></span></div>
        <div class="v11-caption"><h3>${esc(c.title)}</h3>
        <span>${symbol(Layers, 14)}${index < 0 ? c.scenes.length + ' 个场景' : '第 ' + (index + 1) + ' 个场景'}<i></i>${index < 0 ? level : esc(c.scenes[index].name)}</span></div>
      </button>${star(c)}</article>`
  }
  function bookmarkSummary() {
    const shelf = read('v5-shelf', null)
    const count = Array.isArray(shelf?.books)
      ? shelf.books.reduce((sum, book) => {
          const entries = Object.values(book?.marks || {})
          return sum + entries.filter(mark => typeof mark === 'string' && mark.startsWith('★')).length
        }, 0)
      : 0
    return count ? `本机已保存 ${count} 个书签` : ''
  }
  // A framed question can reopen the reader from a featured class without another desktop click.
  document.getElementById('folio')?.addEventListener('close', () => {
    const summary = q('[data-bookmark-summary]')
    if (summary) summary.textContent = bookmarkSummary()
  })
  function books() {
    return `<div class="v11-pagehead"><h1>教材资料</h1></div><div class="v11-books">
      <div><span class="v11-kicker">${symbol(LibraryBig)}本地教材库</span>
      <h2>带着课本做实验</h2><p>打开 PDF 或图片，框选一道题，关联对应的课件。<br>在课堂里随时调出原题，也能回到教材继续读。</p>
      <button class="v11-start" data-op="book">${symbol(BookOpen)}打开教材</button>
      <small data-bookmark-summary>${bookmarkSummary()}</small></div>
      <div class="v11-paper" aria-hidden="true"><b>01　正弦函数</b><svg viewBox="0 0 300 156" fill="none" stroke-linecap="round">
      <path d="M5 78H295M38 8V148" stroke="#98b1ff" opacity=".65"/><path d="M9 110Q26 97 38 78C80 9 113 9 155 78S230 147 272 78L294 44" stroke="#a7f5ff" stroke-width="3"/>
      <path d="M96 26V78" stroke="white" stroke-dasharray="4 4"/><circle cx="96" cy="26" r="5" fill="#ffcf82"/></svg><i>y = sin x</i></div></div>`
  }
  const previews = createCardPreview()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', () => {
    if (!motion.matches) return
    previews.stop()
    if (showcase?.playing) {
      showcase.toggle()
      syncPlay()
    }
  })
  root.addEventListener('pointerover', (event) => previews.over(event, byID))
  root.addEventListener('pointerout', previews.out)
  function clean() {
    hub.close()
    previews.stop()
    showcase?.dispose()
    showcase = null
    cleanup?.()
    cleanup = null
  }
  function syncPlay() {
    if (!showcase) return
    const b = q('[data-op="pause"]')
    b.innerHTML = symbol(showcase.playing ? Pause : Play)
    b.setAttribute('aria-label', (b.title = showcase.playing ? '暂停旋转' : '播放旋转'))
  }
  function setInspection(active) {
    const button = q('.sky-inspect')
    button.setAttribute('aria-pressed', String(active))
    button.querySelector('span').textContent = active ? '还原模型' : featured[slide][4]
    q('[data-sky-caption]').textContent = featured[slide][active ? 5 : 2]
    showcase?.inspect(active)
  }
  function setSlide(i) {
    slide = (i + featured.length) % featured.length
    q('.v11-hero').dataset.sky = active().id
    const copy = q('.v11-copy')
    copy.innerHTML = heroCopy()
    root
      .querySelectorAll('[data-slide]')
      .forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.slide === slide)))
    if (showcase) {
      showcase.select(active().id)
      setInspection(false)
    } else {
      const view = q('.v11-view')
      view.style.backgroundImage = 'url("' + cover(active()) + '")'
      view.removeAttribute('tabindex')
      view.setAttribute('aria-label', active().title + '静态预览')
      q('[data-sky-caption]').textContent = '打开课堂，查看' + active().scenes.length + '个教学场景。'
    }
  }
  function expand() {
    const on = q('.v11-hero').classList.toggle('expanded')
    const b = q('[data-op="expand"]')
    b.setAttribute('aria-label', (b.title = on ? '退出预览' : '放大预览'))
    b.innerHTML = symbol(on ? Minimize2 : Maximize2)
    q('.v11-bar').inert = q('.v11-feed').inert = on
    q('.v11-view').focus({ preventScroll: true })
  }
  function render() {
    clean()
    root.dataset.page = page
    const title = nav.find(([id]) => id === page)?.[1]
    const content =
      page === 'home'
        ? home()
        : page === 'courses'
          ? hub.catalog(savedOnly)
          : page === 'labs'
            ? hub.gallery.page()
            : page === 'books'
              ? books()
              : `<div class="v11-pagehead"><h1>${title}</h1></div>${page==='records'?hub.recordsBlock():''}<div id="d10-embed-host"></div>`
    root.innerHTML = shell(content)
    hub.mount()
    const host = q('#d10-embed-host')
    if (page === 'home') {
      showcase = createShowcase(q('.v11-view'), active().id)
      if (!showcase) setSlide(slide)
      syncPlay()
    }
    if (page === 'plans') cleanup = mountPlans(host, { plan, notify })
    if (page === 'records')
      cleanup = mountRecords(host, { read, notify, launch: launchKey, action: openLog })
    document.title = (page === 'home' ? '' : title + ' · ') + '星穹课堂 1.0'
  }
  function launchKey(key) {
    const [type, id, index] = key.split(':')
    if (type === 'course') launchCourse(id, Number(index) || 0)
    if (type === 'rig') launchRig(id)
    if (type === 'practice') launchPractice(id)
    if (type === 'featured') openFeatured(Number(id) || 0, Number(index) || 0)
  }
  function navigate(next, saved = false) {
    const fromNavigation = root.contains(document.activeElement)
    page = next
    savedOnly = saved
    render()
    if (fromNavigation) {
      const title = q('.d10-content h1')
      title?.setAttribute('tabindex', '-1')
      title?.focus({ preventScroll: true })
    }
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const d = b.dataset
    if (d.d10Page) return navigate(d.d10Page)
    if (d.featured != null) return openFeatured(Number(d.featured), 0)
    if (d.op === 'studio') return launchRig('pendulum')
    if (d.d10Course) return launchCourse(d.d10Course, Number(d.d10Index) || 0)
    if (d.d10Rig) return launchRig(d.d10Rig)
    if (d.d10Practice) return launchPractice(d.d10Practice)
    if (d.favorite) {
      toggleStar(d.favorite)

        root.querySelectorAll('[data-favorite="' + d.favorite + '"]').forEach((el) => {
          const replacement = star(byID.get(d.favorite), el.classList.contains('v11-save-full'))
          const focus = document.activeElement === el
          const next = el.nextSibling,
            parent = el.parentNode
          el.outerHTML = replacement
          if (focus) (next?.previousSibling || parent.lastChild).focus({ preventScroll: true })
        })
      return
    }
    if (d.slide != null) return setSlide(+d.slide)
    switch (d.op) {
      case 'menu': {
        const on = q('.v11-tabs').classList.toggle('open')
        b.setAttribute('aria-expanded', on)
        b.setAttribute('aria-label', on ? '收起导航' : '展开导航')
        b.innerHTML = symbol(on ? X : Menu, 22)
        q('.d10-main').inert = on
        if (on) q('.d10-nav.is-active').focus({ preventScroll: true })
        else b.focus({ preventScroll: true })
        break
      }
      case 'search':
        hub.find()
        break
      case 'book':
        openBook()
        break
      case 'saved':
        navigate('courses', !savedOnly)
        break
      case 'prev':
        setSlide(slide - 1)
        break
      case 'next':
        setSlide(slide + 1)
        break
      case 'inspect':
        setInspection(b.getAttribute('aria-pressed') !== 'true')
        break
      case 'pause':
        showcase?.toggle()
        syncPlay()
        break
      case 'expand':
        expand()
        break
      case 'minus':
        showcase?.adjust(-0.2)
        break
      case 'plus':
        showcase?.adjust(0.2)
        break
      case 'reset':
        setInspection(false)
        showcase?.adjust(0)
        break
      case 'earlier':
      case 'later':
        offset = (offset + (d.op === 'later' ? 4 : -4) + picks.length) % picks.length
        q('.v11-picks').innerHTML = groupCards()
    }
  })
  matchMedia('(max-width: 850px)').addEventListener('change', () => {
    if (q('.v11-tabs.open')) q('[data-op="menu"]').click()
  })
  document.addEventListener('pointerdown', (e) => {
    if (q('.v11-tabs.open') && !e.target.closest('.v11-tabs, .v11-menu')) q('[data-op="menu"]').click()
  })
  document.addEventListener('keydown', (e) => {
    if (root.hidden || document.querySelector('dialog[open]') || e.isComposing || e.defaultPrevented)
      return
    if (e.key === 'Escape') {
      if (q('.v11-hero.expanded')) expand()
      else if (q('.v11-tabs.open')) q('[data-op="menu"]').click()
      else if (page !== 'home' && !e.target.matches('input,select,textarea')) navigate('home')
    }
  })
  function open(next = 'home') {
    document.body.classList.add('desktop10-open')
    root.hidden = false
    closeAll()
    navigate(next)
  }
  function close() {
    if (root.hidden) return
    clean()
    root.hidden = true
    root.replaceChildren()
    document.body.classList.remove('desktop10-open')
  }
  return { open, close, hub, isOpen: () => !root.hidden, page: () => page }
}

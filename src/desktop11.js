import {
  createElement,
  Search, ArrowUp,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  BookOpen,
  Star,
  Earth,
  Atom,
  Dna,
  Languages,
  Shapes,
  FlaskConical,
  Compass, Clock3, BookOpenText, ListChecks, ChartColumn, Microscope, LayoutGrid,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  LibraryBig,
  Layers,
  Menu,
  ScanLine,
  X,
} from 'lucide'
import {stationWindow} from './field/bay/postcard.js'
import './field/bay/home-touch.css'
import './field/bay/postcard.css'
import {loadCovers} from './library/covers.js'
import {exhibitionPlate,visits} from './podium/exhibition.js'
import {requestAssistant} from './podium/source.js'
import { esc } from './offline.js'
import { mountPlans } from './plan-library.js'
import { mountRecords } from './record-hub.js'
import { labs11, homeLabs } from './labs11.js'
import { chapters } from './explore-model.js'
import { createShowcase } from './showcase11.js'
import { createCardPreview } from './card-preview.js'
import './desktop11.css'
import { library } from './library/catalog.js'

const symbol = (ref, size = 18) =>
  createElement(ref, { width: size, height: size, 'stroke-width': 1.8, 'aria-hidden': true }).outerHTML
const navIcons={home:Compass,courses:LayoutGrid,labs:Microscope,plans:ListChecks,records:ChartColumn,books:BookOpenText}
const nav = [
  ['home', '首页'],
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
  ['earth', 0, '转动地球，找一找白昼与黑夜的分界线。', '地球', '显示地轴', '地球绕倾斜的地轴自转。金色圆圈是赤道，白线是晨昏线。'],
  ['dna', 0, '顺着两条螺旋链，找出中间的碱基对。', 'DNA', '区分碱基', '橙色 A 与蓝色 T 配对，绿色 G 与紫色 C 配对。'],
  ['planets', 5, '从正面转向侧面，看看土星环会变成什么形状。', '土星', '侧看星环', '从环面侧边看去，宽阔的土星环几乎只剩一条线。'],
  ['molecules', 0, '旋转分子模型，观察中心原子与四条键的空间关系。', '分子', '显示键角', '甲烷呈正四面体构型，相邻两条键的夹角约为 109.5°。'],
  ['waves', 3, '转动视角，比较三列波的振幅和相位。', '波动', '显示网格', '黄色小球上下振动，波形沿横轴向前传播。'],
]
const chapterImages = ['sine', 'section', 'flight', 'reaction', 'satellite']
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
  let cleanup, showcase, pendingCover=0
  const active = () => byID.get(featured[slide][0])
  const hub = library({root,stations,courses,learning,cover,read,save,fav,toggleStar,notify,navigate,launchCourse,subjects})
  const recent=()=>visits(hub.byId,read('v2-history',{}),read('v12-progress',{}))
  function shell(content) {
    const logo = window.media?.['mark.svg'] || './mark.svg'
    const tabs = nav
      .map(
        ([key, name]) =>
          `<button type="button" class="d10-nav ${page === key ? 'is-active' : ''}" data-d10-page="${key}" ${page === key ? 'aria-current="page"' : ''}>${symbol(navIcons[key],18)}<span>${name}</span></button>`,
      )
      .join('')
    return `<div class="v11-bar"><div class="v11-bound v11-bar-inner">
      <button class="v11-brand" data-d10-page="home" aria-label="星穹课堂首页"><img src="${logo}" alt="">星穹课堂</button>
      <div class="v11-tabs" id="desk-navigation" role="navigation" aria-label="主导航">${tabs}</div>
      <div class="v11-tools">
        <button data-op="search" class="v11-search" title="搜索课程、实验和绘本 · ${/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} K" aria-label="搜索课程">${symbol(Search, 21)}</button>
        <button class="v11-icon v11-favorites" aria-label="我的收藏" title="我的收藏" data-op="saved" aria-pressed="${savedOnly && page === 'courses'}">${symbol(Star, 20)}</button>
        <button class="v11-icon v11-menu" aria-label="展开导航" aria-expanded="false" aria-controls="desk-navigation" data-op="menu">${symbol(Menu, 22)}</button>
      </div>
    </div></div><div class="d10-main"><div class="d10-content">${content}</div></div>`
  }
  function star(c, full = false) {
    const on = fav.has(c.id),
      label = on ? '取消收藏' : '收藏课程'
    return `<button class="v11-save ${full ? 'v11-save-full' : ''}" data-favorite="${c.id}" title="${label}" aria-label="${label} · ${esc(c.title)}" aria-pressed="${on}">${symbol(Star, full ? 21 : 16)}${full ? `<span>${on ? '已收藏' : '收藏'}</span>` : ''}</button>`
  }
  function heroCopy() {
    const c=active(), count=c.scenes.length
    return `<div class="v11-kicker">${symbol(subjects[c.subject],20)}${c.subject}课堂<i></i><span>${count} 个互动场景</span></div>
      <h1>${esc(c.title)}</h1><p data-sky-caption>${featured[slide][2]}</p>
      <div class="v11-actions"><button data-d10-course="${c.id}" data-d10-index="${featured[slide][1]}" class="v11-start">进入课堂 ${symbol(ArrowRight,21)}</button><button type="button" data-field-explore>${symbol(Compass,19)}实景探索</button>${star(c,true)}</div>
      <button class="bay-shortcut" type="button" data-bay aria-label="进入 3D 科考站，探索海岸基地">
       <span class="bay-window"><img alt="" decoding="async"><i>${symbol(Play,13)}</i></span>
       <span class="bay-route"><strong>3D 科考站</strong><span>海岸基地 · 14 个实验</span></span>
       <span class="bay-go">${symbol(ArrowRight,19)}</span>
      </button>`
  }
  function continueBlock(history) {
    if(!history.length)return ''
    const {c,index,detail}=history[0]
    const target=c.legacy?`data-d10-course="${c.id}" data-d10-index="${index}"`:`data-study="${c.id}"`
    return `<section class="v11-continue" aria-label="继续上课">
      <button type="button" class="sq-continue" ${target}><div class="v11-continue-cover">${c.legacy?`<img src="${preview(c.legacy,index)}" alt="">`:hub.poster(c)}</div>
        <div class="v11-continue-copy"><span class="v11-kicker">${symbol(Clock3,17)}上次学习<i></i>${c.subject}</span><h2>${esc(c.title)}</h2><p>${esc(detail||'')}</p></div>
        <span class="sq-resume">继续上课 ${symbol(ArrowRight,18)}</span>
      </button><button class="sq-history" data-d10-page="records">学习记录 ${symbol(ChevronRight,17)}</button>
    </section>`
  }
  root.addEventListener('orbit-refresh-continue',()=>{
    const el=q('[data-home-continue]');if(el)el.innerHTML=continueBlock(recent())
  })
  function classroomPaths(){
    const quick=[['compare','physics-72','双屏对照','哪辆车加速更快？'],['predict','physics-31','猜想验证','潜艇怎样悬停在水中？'],['read','english-8','绘本点读','谁给花朵送来花粉？']]
    return `<div class="v11-band"><h2>互动精选</h2><button class="v11-more" data-hub="practice">全部拓展 ${symbol(ChevronRight,17)}</button></div>
      <div class="sq-launches">${quick.map(([mode,id,name,question])=>`<button type="button" data-quick="${mode}" data-lesson-id="${id}">
        <span><b>${name}</b><small>${question}</small>${symbol(ArrowRight,21)}</span><i><img data-cover-id="desk-${mode}.webp" alt="" decoding="async"></i></button>`).join('')}</div>`
  }
  function chapterList() {
    return `<div class="v11-band"><h2>专题精讲</h2><button class="v11-more" data-d10-page="plans">教学方案 ${symbol(ChevronRight,17)}</button></div>
      <div class="v11-chapters">${chapters
        .map(
          (chapter, i) => `<button type="button" data-featured="${i}">
        <img class="subject-art" alt="" data-cover-id="desk-${chapterImages[i]}.webp" decoding="async"><span><strong>${esc(chapter.name)}</strong><small>${chapter.steps.length} 步讲解</small></span>
        ${symbol(ChevronRight, 16)}
      </button>`,
        )
        .join('')}</div>`
  }
  function home() {
    const recentVisit=continueBlock(recent())
    const previewTabs=featured.map(([id,,,label],i)=>`<button type="button" aria-label="预览${byID.get(id).title}" title="${byID.get(id).title}" data-slide="${i}" aria-pressed="${slide===i}"><span>${label}</span></button>`).join('')
    return `<section class="v11-hero" data-sky="${active().id}" aria-label="互动课程预览">
      <img class="sq-horizon" alt="" aria-hidden="true" decoding="async" src="${media('skydawn.webp')}">
      <div class="v11-bound v11-wide">${exhibitionPlate()}
        <div class="v11-view" tabindex="0" role="group" aria-label="拖动或用方向键旋转三维模型">${active().id==='earth'?`<img class="sq-standby" alt="" fetchpriority="high" decoding="async">`:''}</div>
        <button class="bay-theater" type="button" tabindex="-1" data-bay hidden inert aria-label="进入海岸基地"><img alt="" decoding="async"><span>海岸基地 ${symbol(ArrowRight,20)}</span></button>
        <div class="v11-copy" aria-live="polite">${heroCopy()}</div>
        <div class="v11-slider" role="group" aria-label="切换预览课程">${shortcut('prev',ChevronLeft,'上一个模型')}<div>${previewTabs}</div>${shortcut('next',ChevronRight,'下一个模型')}</div>
        <div class="v11-pad"><button type="button" class="sky-inspect" aria-pressed="false" data-op="inspect" aria-label="${featured[slide][4]}" title="${featured[slide][4]}">${symbol(ScanLine,18)}<span>${featured[slide][4]}</span></button>
          <div class="v11-zoom">${shortcut('minus', ZoomOut, '缩小')}${shortcut('plus', ZoomIn, '放大')}${shortcut('reset', RotateCcw, '复位')}</div>
          ${shortcut('pause', Pause, '暂停旋转')}${shortcut('expand', Maximize2, '放大预览')}
        </div>
      </div>
    </section>
    <div class="v11-bound v11-feed">
      ${hub.featureBlock(recentVisit,classroomPaths())}
      ${chapterList()}
      ${homeLabs(stations)}
      <div class="v11-band"><h2>经典课程</h2>
        <div class="v11-band-tools">${shortcut('earlier', ChevronLeft, '上一组课程')}${shortcut('later', ChevronRight, '下一组课程')}</div>
      </div>
      <div class="v11-grid v11-picks">${groupCards()}</div>
      <div class="sq-endmark"><button data-op="top">${symbol(ArrowUp,17)} 返回顶部</button></div>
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
  root.addEventListener('pointerover', (event) => {if(!window.OrbitPending)previews.over(event, byID)})
  root.addEventListener('pointerout', previews.out)
  let station
  function previewStation(){station?.bind()}
  function loadPreview(){
    cancelAnimationFrame(pendingCover);pendingCover=0
    const view=q('.v11-view')
    if(!view||showcase)return
    showcase=createShowcase(view,active().id,()=>{
      const expanded=q('.v11-hero.expanded')
      if(expanded)expand()
      showcase?.dispose()
      showcase=null
      view.classList.add('gl-unavailable')
      setSlide(slide)
      if(expanded)q('.v11-start').focus({preventScroll:true})
    })
    if(!showcase)setSlide(slide)
    else if(q('.v11-hero.sq-coast-view'))showcase.cover(true)
    syncPlay()
  }
  function clean() {
    cancelAnimationFrame(pendingCover);pendingCover=0
    station?.dispose()
    station=null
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
    button.title = button.querySelector('span').textContent = active ? '还原模型' : featured[slide][4]
    button.setAttribute('aria-label',button.title)
    q('[data-sky-caption]').textContent = featured[slide][active ? 5 : 2]
    showcase?.inspect(active)
  }
  function setSlide(i) {
    slide = (i + featured.length) % featured.length
    q('.v11-hero').dataset.sky = active().id
    const copy = q('.v11-copy')
    station?.hide()
    copy.innerHTML = heroCopy()
    previewStation()
    root
      .querySelectorAll('[data-slide]')
      .forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.slide === slide)))
    if(pendingCover){loadPreview();if(showcase)setInspection(false)}
    else if (showcase) {
      showcase.select(active().id)
      setInspection(false)
    } else {
      const view = q('.v11-view')
      view.querySelector('.sq-standby')?.remove()
      view.style.backgroundImage = 'url("' + media(active().id+'-standby.webp') + '")'
      view.removeAttribute('tabindex')
      view.setAttribute('aria-label', active().title + '静态预览')
      q('[data-sky-caption]').textContent = ['找一找地球上白昼与黑夜的分界线。','沿着两条螺旋链，找出中间的碱基对。','从侧面看，土星环会变成什么形状？','中心原子和四条键是怎样排列的？','比较三列波的振幅和相位。'][slide]
    }
  }
  function expand() {
    const on = q('.v11-hero').classList.toggle('expanded')
    const b = q('[data-op="expand"]')
    b.setAttribute('aria-label', (b.title = on ? '退出预览' : '放大预览'))
    b.innerHTML = symbol(on ? Minimize2 : Maximize2)
    q('.v11-bar').inert = q('.v11-feed').inert = on
    if(on)q('.v11-view').focus({ preventScroll: true })
    else b.focus({preventScroll:true})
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
    if(!window.OrbitPending)hub.mount()
    const host = q('#d10-embed-host')
    if (page === 'home') {
      // Show the rest pose first. A quick tap on a control requests the
      // renderer immediately. Leaving the desk cancels the pending work.
      const image=q('.sq-standby'),view=q('.v11-view')
      station=stationWindow(q('.v11-hero'),on=>showcase?.cover(on))
      if(image)image.src=media('earth-standby.webp')
      const ready=()=>{
        if(!view.isConnected)return
        previewStation()
        const posters = ['.v11-chapters','.labs11'].map(selector => loadCovers(q(selector),media,0))
        cleanup = () => posters.forEach(release => release())
        pendingCover=requestAnimationFrame(()=>{pendingCover=requestAnimationFrame(loadPreview)})
      }
      if(window.OrbitPending)window.OrbitPending.then(()=>{if(view.isConnected){hub.mount();ready()}})
      else ready()
      // The first finger may arrive before the deferred renderer. Forward that
      // pointer once, and retain the original pointerId for direct manipulation.
      const activate=e=>{
        if(pendingCover)loadPreview()
        if(showcase&&view.onpointerdown!==activate)view.onpointerdown?.(e)
      }
      view.onpointerdown=activate
    }
    if (page === 'plans') cleanup = mountPlans(host, { plan, notify })
    if (page === 'records')
      cleanup = mountRecords(host, { read, notify, launch: launchKey, action: openLog })
    document.dispatchEvent(new Event('orbit-nav'))
    document.title = (page === 'home' ? '' : title + ' · ') + '星穹课堂 3.0'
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
    if(d.op==='top'){q('.d10-main').scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});q('.v11-start')?.focus({preventScroll:true});return}
    if (d.d10Page) return navigate(d.d10Page)
    if(d.quick){
      const item=hub.byId.get(d.lessonId)
      if(item)hub.quick(item,d.quick,b).catch(()=>{if(document.getElementById('lesson12').open)notify('课程资源未能打开，请重试')})
      return
    }
    if(['inspect','pause','expand','minus','plus','reset'].includes(d.op)){
      if(pendingCover)loadPreview()
      if(!showcase)return
    }
    if(d.shelf){
      const row=q('.labs11 .lab11-grid'),first=row.querySelector('.lab11-card')
      const stride=first.offsetWidth+parseFloat(getComputedStyle(row).columnGap)
      const step=stride*Math.max(1,Math.round(row.clientWidth/stride))
      const left=d.shelf==='forward'?(row.scrollLeft+row.clientWidth>=row.scrollWidth-2?0:row.scrollLeft+step):(row.scrollLeft<=1?row.scrollWidth:row.scrollLeft-step)
      row.scrollTo({left,behavior:motion.matches?'instant':'smooth'});return
    }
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
        requestAssistant('search')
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
    document.dispatchEvent(new Event('orbit-nav'))
  }
  return { open, close, hub, isOpen: () => !root.hidden, page: () => page }
}

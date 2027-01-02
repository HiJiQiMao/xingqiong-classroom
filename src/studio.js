import {teachingSource,teachingChanged,requestAssistant} from './podium/source.js'
import {stationQuestion} from './podium/prediction.js'
import { stationPair } from './podium/station-pair.js'
import { Columns2 } from 'lucide'
import { stationStops, sameConditions } from './podium/station-stops.js'
import { attachBoard, boardButton } from './podium/board.js'
import { composeStage } from './podium/capture.js'
import './lesson-access.css'
import { sequenceEditor } from './sequence.js'
import { daylight, releaseDaylight, placeLights } from './library/daylight.js'
import { governor } from './quality.js'
import { guideFor, tutorView } from './tutor.js'
import {
  createElement,
  SlidersHorizontal,
  StepBack, StepForward, Rewind, Settings2, ListVideo, Sun, Moon,
  Hand, Search,
  LibraryBig,
  CalendarDays,
  Maximize,
  Minimize,
  Move3d,
  Gauge,
  Clock3,
  Activity,
  Undo2,
  Redo2,
  Eraser,
  BookOpenCheck,
  ChartSpline,
  MonitorPlay,
  CircleHelp,
  Satellite,
  BookOpen,
  NotebookTabs,
  Scale,
  Play,
  Pause,
  RotateCcw,
  Orbit as Rings,
  Scan,
  PenLine,
  Camera,
  X,
  ChevronRight,
  ChartNoAxesCombined,
  ArrowRight,
  Check,
  Download,
  HelpCircle,
  RotateCw,
  Target,
  Trophy,
} from 'lucide'
import {
  stations,
  planets,
  refraction,
  solve,
  fixed,
  initialValues,
  calibrate,
  analysis,
  observation,
  evaluate,
  csv,
} from './physics3.js'
import { openScan, openReport } from './investigate.js'
import {stationDisplay} from './podium/station-display.js'
import { saveLesson } from './portable.js'
const icon = (component, size = 17) =>
  createElement(component, { width: size, height: size, 'aria-hidden': 'true', 'stroke-width': 1.8 })
    .outerHTML
const categories = {
  planets: '天体物理',
  projectile: '运动学',
  lever: '静力学',
  pendulum: '振动与周期',
  bend: '几何光学',
  ohm: '电学',
}
const media = (name) => window.media?.[name] || './covers/' + name
const short = (id, text, symbol) =>
  `<button type="button" data-lab="${id}" title="${text}" aria-label="${text}">${icon(symbol, 19)}</button>`
const palette = ['#ffcc60', '#62edda', '#ff7b95', '#f4f8ff', '#9c96ff']
const button = (id, text, symbol, cls = '') =>
  `<button type="button" data-lab="${id}" class="${cls}" title="${text}" aria-label="${text}">${symbol ? icon(symbol) : ''}<span>${text}</span></button>`
const basePose = (id) =>
  ({
    planets: { rx: 0.31, ry: 0, zoom: 1 },
    bend: { rx: 0.08, ry: -0.13, zoom: 1 },
    ohm: { rx: 0.39, ry: -0.18, zoom: 1 },
  })[id] || { rx: 0.22, ry: -0.3, zoom: 1 }
const stamp = () => Object.fromEntries(Object.keys(stations).map((id) => [id, []]))
const sign = (x) => (x > 0 ? '+' : '') + fixed(x)
function download(url, name) {
  const a = document.createElement('a')
  a.download = name
  a.href = url
  a.click()
}
export function createStudio({ read, save, leave, logo, tools }) {
  const frame = document.createElement('dialog')
  frame.id = 'studio'
  frame.setAttribute('aria-label', '三维探究实验室')
  document.body.append(frame)
  const Q = (sel) => frame.querySelector(sel),
    act = (name) => Q(`[data-lab="${name}"]`)
  const popup = document.createElement('dialog')
  popup.className = 'lab-popup'
  popup.setAttribute('aria-label', '实验详情')
  document.body.append(popup)
  const settings = read('v3-rigs', {}),
    logs = { ...stamp(), ...read('v3-logs', {}) }
  let id,
    d,
    state,
    model,
    reverse = false,
    timer = 0,
    raf = 0,
    playing = false,
    estimate = '',
    logged = false,
    ink = false,
    isDrawing = false,
    results,
    toastTimer
  let tour = null, paired = null
  let color = palette[0],
    width = 3.2,
    redo = [],
    autoNote = false,
    taskView = false,
    previousTitle = ''
  const screen = () => Q('.labInk')
  const rows = () => logs[id]
  let saveTimer
  const deferSave = () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(persist, 240)
  }
  const persist = () => {
    clearTimeout(saveTimer)
    if (tour) return
    if (state) state.logged = logged
    save('v3-rigs', settings)
  }
  const record = () => {
    save('v3-logs', logs)
    persist()
  }
  function status(text) {
    const el = Q('.labToast')
    el.textContent = text
    el.hidden = false
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (el.hidden = true), 3100)
  }
  function stop() {
    reverse = false
    quality.reset()
    playing = false
    autoNote = false
    cancelAnimationFrame(raf)
    raf = timer = 0
  }
  function close(destination) {
    if(paired)endPair(false)
    whiteboard.close(false)
    flush()
    script.finish()
    endTour()
    stop()
    persist()
    if (popup.open) popup.close()
    if (frame.open) frame.close()
    quality.close();model?.dispose();model=null
    save('v5-screen', 'class')
    save('v3-screen', 'class')
    document.title = previousTitle
    if (frame.classList.contains('theatre')) focusMode()
    leave(destination, id)
  }
  frame.oncancel = (e) => {e.preventDefault();back()}
  function back(){
    if (whiteboard.escape()) return
    if (paired) return endPair()
    if (ink) toggleInk()
    else if (frame.classList.contains('theatre')) focusMode()
    else if (tour) endTour()
    else close('dismiss')
  }
  document.addEventListener('keydown', (e) => {
    if (
      document.querySelector('#folio[open],#finder[open],#practicum[open],#explore[open]') ||
      !frame.open ||
      popup.open ||
      e.defaultPrevented ||
      e.isComposing
    )
      return
    const target=e.target.closest('dialog') || document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('dialog')
    if (target!==frame) return
    if (e.key==='Escape') {e.preventDefault();e.stopPropagation();if(!e.repeat)back();return}
    if (e.target.closest('input,select,textarea,[contenteditable]')) return
    if(paired){
      if(e.key===' '&&!e.target.closest('button')){e.preventDefault();paired.toggle()}
      if(e.key.toLowerCase()==='f'&&!e.repeat)endPair()
      return
    }
    if (tour && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault()
      stepTour(e.key === 'ArrowLeft' ? -1 : 1)
      return
    }
    if (tour?.step === 0 && !frame.classList.contains('theatre')) return
    if (e.key === 'f' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) focusMode()
    if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
      e.preventDefault()
      start()
    }
  })
  frame.innerHTML = `
  <div class="labTop">
    <button class="labBrand" data-lab="exit" title="进入课堂"><img src="${logo}" alt="">星穹课堂 <em>3.0</em></button>
    <div class="labNav">${button('practice', '动手实验', Hand)}${button('stations', '3D 实验室', Rings, 'here')}${button('catalog', '课件库', BookOpen)}${button('shelf', '教材', LibraryBig)}${button('plan', '备课单', CalendarDays)}${button('arena', '分组竞答', Trophy)}${button('progress', '学情分析', ChartNoAxesCombined)}</div>
    <div class="rigOut"><button type="button" data-home10 class="home10-inline" title="回到星穹桌面">⌂ 桌面</button>${button('find', '快搜', Search, 'launchFinder')}${document.getElementById('orbit-engine') ? button('pack', '导出课件', Download) : ''}${button('exit', '进入课堂', MonitorPlay, 'outlined')}</div>
  </div>
  <div class="labBody">
    <div class="labScene">
      <div class="rigHead"><small class="labMeta"></small><h1></h1><button data-lab="theory" class="labIntro"></button></div>
      <div class="labOptions"><button data-lab="endRecording" class="recording" hidden></button><output class="frameRate" hidden></output>${short('contrast', '切换画布明暗', Moon)}${button('quality','自动画质',Settings2)}<div class="qualityMenu" hidden></div></div>
      <div class="labTools">${button('guide', '辅助线', Rings)}${button('view', '正视', Scan)}<i></i>${button('pen', '手写', PenLine)}${button('snap', '截图', Camera)}${boardButton(true)}<i></i>${button('focus', '授课', Maximize)}</div>
      <div class="rigScreen"><canvas class="labInk" aria-hidden="true" hidden></canvas>
        <div class="inkTools" hidden>${palette.map((c, j) => `<button data-paint="${c}" aria-pressed="${j === 0}" aria-label="${['金黄', '薄荷绿', '桃红', '白色', '紫色'][j]}" style="--ink:${c}" class="${j ? '' : 'on'}"></button>`).join('')}${button('width', '细笔')}${short('undo', '撤销', Undo2)}${short('redo', '重做', Redo2)}${short('wipe', '清空', Eraser)}${short('pen', '完成', Check)}</div>
      </div>
      <div class="pd-rig-stops" role="group" aria-label="控制变量预设"></div>
      <div class="rigCaption"><span class="dragTip"></span><span class="liveTime"></span>${button('guess', '猜想', CircleHelp)}${button('twin', '双屏对照', Columns2)}${button('dual', '双星对照', Satellite)}</div>
      <div class="labPlay">${button('play', '开始绕行', Play, 'labPrimary')}${short('reset', '复位', RotateCcw)}<i></i>${short('reverse','倒放',Rewind)}${short('stepBack','后退 1%',StepBack)}<input type="range" min="0" max="1000" value="0" aria-label="回放进度" class="labSeek">${short('stepForward','前进 1%',StepForward)}<output aria-live="off" class="seekText"></output>${button('rate', '1×')}<i></i>${button('history', '实验记录', NotebookTabs)}${button('sequence','编排',ListVideo)}</div>
    </div>
    <div class="rigConsole">
      <div class="tutor" hidden></div>
      <div class="panelTabs">${button('params', '实验参数', SlidersHorizontal, 'on')}${button('missions', '探究任务', Target)}${short('defaults', '恢复默认', RotateCcw)}</div>
      <div class="controlPage"><div class="rigFields"></div><div class="rigResult"></div></div>
      <div class="taskPage" hidden><div class="labTasks"></div><div class="labFeedback" aria-live="polite"></div><div class="labGuess"></div><div class="taskReading"></div>${button('cal', '零点误差实验', Scale, 'labCal')}</div>
      <div class="consoleActions">${button('scan', '变量扫描', ChartSpline)}${button('note', '运行并记录', NotebookTabs, 'labAdd')}</div>
      <div class="labMore">${button('tour', '带练演示', MonitorPlay)}<i></i>${button('theory', '原理讲解', BookOpen)}<i></i>${button('quiz', '随堂测验', BookOpenCheck)}</div>
    </div>
  </div>
  <div class="rigTabs" role="group" aria-label="切换实验装置">${Object.entries(stations)
    .map(
      ([k, v]) =>
        `<button data-lab="${k}" title="${v.name}"><img class="stationArt" src="${media('classic-'+k+'.webp')}" alt=""><span><b>${v.name}</b><small>${v.sub}</small></span><i></i></button>`,
    )
    .join('')}</div>
  <div class="labToast" hidden role="status"></div>`
  const quality = governor({ frame, model: () => model, read, save })
  const seek = Q('.labSeek'), seekText = Q('.seekText'), liveTime = Q('.liveTime'),
    playButton = act('play'), reverseButton = act('reverse'), resultPanel = Q('.rigResult'),
    calButton = act('cal'), noteButton = act('note'), noteTitle = noteButton.querySelector('span')
  function updateText(element, text) {
    if (element.textContent !== text) element.textContent = text
  }
  function labelControl(button, label) {
    if (button.title !== label) {
      button.title = label
      button.setAttribute('aria-label', label)
    }
  }
  function syncView() {
    const view = act('view')
    const next = state.pose.rx === 0 && state.pose.ry === 0 ? '立体' : '正视'
    updateText(view.querySelector('span'), next)
    labelControl(view, '切换到' + next + '视角')
  }
  function turnModel(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || ink) return
    if(paired)return paired.turn(event)
    const p = state.pose
    switch (event.key) {
      case 'ArrowLeft': p.ry -= 0.12; break
      case 'ArrowRight': p.ry += 0.12; break
      case 'ArrowUp': p.rx = Math.max(-1.18, p.rx - 0.1); break
      case 'ArrowDown': p.rx = Math.min(1.43, p.rx + 0.1); break
      case '+':
      case '=': p.zoom = Math.min(1.7, p.zoom * 1.1); break
      case '-': p.zoom = Math.max(0.72, p.zoom / 1.1); break
      case 'Home': Object.assign(p, basePose(id)); break
      default: return
    }
    event.preventDefault()
    syncView()
    model.render(state.p, state.guide)
    deferSave()
  }
  function setRate(rate) {
    updateText(act('rate'), rate + '×')
    labelControl(act('rate'), '切换播放速度，当前 ' + rate + ' 倍')
  }
  function paperScene(on) {
    frame.classList.toggle('paperScene',on)
    const toggle=act('contrast')
    toggle.innerHTML=icon(on?Moon:Sun,17)
    toggle.title=on?'使用深色画布':'使用浅色画布'
    toggle.setAttribute('aria-label',toggle.title)
    toggle.setAttribute('aria-pressed',String(!on))
  }
  paperScene(read('v6-light',true))
  const script = sequenceEditor({ frame, popup, read, save, get:()=>state, show:showInfo,
    describe:(v)=>valuesText(v,null), apply:(row)=>{
      stop()
      logged=false
      Object.assign(state,row,{p:0,estimate:''})
      estimate=Q('#estimate').value=''
      act('guide').classList.toggle('on',state.guide)
      switchPanel(false)
      refresh()
      feedback()
    },
  })
  function drawTour() {
    const surface = Q('.tutor')
    surface.innerHTML = tutorView(tour, state.p === 1)
    frame.classList.toggle('predicting', tour.step === 0)
  }
  function showTourStep(step) {
    if (ink) toggleInk()
    stop()
    tour.step = step
    const v = tour.card.runs[step < 2 ? 0 : 1].v
    state = { v: { ...v }, pose: basePose(id), guide: true, rate: 2, p: step === 3 ? 1 : 0, strokes: [] }
    redo = []
    estimate = ''
    logged = false
    setRate(2)
    act('guide').classList.add('on')
    refresh()
    drawPen()
    drawTour()
    Q('.rigConsole').scrollTop = 0
    if (step === 1 || step === 2) start()
    if ((step === 1 || step === 2) && matchMedia('(max-width:900px)').matches)
      Q('.labScene').scrollIntoView({ block: 'start' })
  }
  function beginTour() {
    script.finish()
    if (tour) return
    clearTimeout(toastTimer)
    Q('.labToast').hidden = true
    if (ink) toggleInk()
    stop()
    persist()
    tour = { card: guideFor(id), step: 0, pick: null, redo }
    frame.classList.add('teaching')
    Q('.tutor').hidden = false
    showTourStep(0)
    if (matchMedia('(max-width:900px)').matches) Q('.tutor').scrollIntoView({ block: 'nearest' })
  }
  function stepTour(delta) {
    if (!tour || (!tour.step && tour.pick === null)) return
    if (frame.classList.contains('theatre')) focusMode()
    if (delta > 0 && [1, 2].includes(tour.step) && state.p < 1) {
      stop()
      state.p = 1
      paint()
      return
    }
    if (delta > 0 && tour.step === 3) return endTour()
    showTourStep(Math.max(0, tour.step + delta))
  }
  function endTour() {
    if (!tour) return
    if (ink) toggleInk()
    stop()
    frame.classList.remove('teaching', 'predicting')
    Q('.tutor').hidden = true
    redo = tour.redo
    tour = null
    state = settings[id]
    logged = state.logged ?? false
    estimate = state.estimate ?? ''
    setRate(state.rate)
    act('guide').classList.toggle('on', state.guide)
    refresh()
    drawPen()
    feedback()
    switchPanel(taskView)
  }
  let stops=[], stepButtons=[]
  function buildStops() {
    stops=stationStops(id)
    const strip=Q('.pd-rig-stops')
    strip.innerHTML=`<strong>${d.name}</strong><small>${stops[0].detail}</small>${stops.map((preset,i)=>`<button type="button" data-condition="${i}">${preset.label}</button>`).join('')}`
    stepButtons=[...strip.querySelectorAll('button')]
  }
  function selectStop(n){
    if(tour||!stops[n])return
    stop()
    if(ink)toggleInk()
    state.v={...stops[n].values};state.p=0;state.reference=null;state.guide=true
    state.estimate=estimate=Q('#estimate').value='';logged=false
    act('guide').classList.add('on')
    refresh()
  }
  function startPair(preset){
    if(paired||tour||!model)return
    flush();stop();paint();quality.close();whiteboard.close(false)
    if(ink)toggleInk()
    try{paired=stationPair(frame,id,state,model,endPair,preset);whiteboard.sync();teachingChanged(frame)}
    catch(err){refresh();status('当前设备暂时无法显示双屏。');console.warn('对照',err)}
  }
  function endPair(restore=true){
    if(!paired)return
    whiteboard.close(false);paired.dispose();paired=null;whiteboard.sync()
    if(restore){model.build(id,state.v,state.pose,state.p,state.guide,state.reference);paint(false);act('twin').focus({preventScroll:true});teachingChanged(frame)}
  }
  function focusMode() {
    const large = frame.classList.toggle('theatre')
    act('focus').innerHTML =
      icon(large ? Minimize : Maximize) + `<span>${large ? '退出' : '授课'}</span>`
    act('focus').title = large ? '退出授课 (F)' : '大屏授课 (F)'
    act('focus').setAttribute('aria-label', act('focus').title)
    frame.scrollTop = 0
  }
  function switchPanel(tasks) {
    taskView = tasks
    for (const key of ['missions', 'params']) {
      const on = (key === 'missions') === tasks
      act(key).classList.toggle('on', on)
      act(key).setAttribute('aria-pressed', on)
    }
    Q('.controlPage').hidden = tasks
    Q('.taskPage').hidden = !tasks
    Q('.rigConsole').scrollTop = 0
  }
  const whiteboard=attachBoard({
    root:frame, target:Q('.rigScreen'),
    context:()=>({course:`station-${id}`,page:`station-${id}-${paired?'both':'single'}`,title:d.name,caption:paired?.caption()||`${valuesText(state.v)} · ${Q('.liveTime').textContent}`}),
    prepare:()=>{if(paired)return paired.stop();if(ink)toggleInk();stop();paint()},
    snapshot:()=>{
      if(paired)paired.paint();else paint()
      const host=Q('.rigScreen'),paper=frame.classList.contains('paperScene')
      return composeStage(host,paired?[model.canvas]:[model.canvas,drawing],{background:paper?'#edf3fb':'#101d34',decor:g=>{
        g.font='600 15px sans-serif';g.textAlign='center';g.lineWidth=4
        g.strokeStyle=paper?'#fff':'#10233f';g.fillStyle=paper?'#12385d':'#edf6ff'
        for(const label of host.querySelectorAll('.pPin:not([hidden])')){
          g.strokeText(label.textContent,label.offsetLeft,label.offsetTop+5)
          g.fillText(label.textContent,label.offsetLeft,label.offsetTop+5)
        }
        paired?.decorate(g,host.clientWidth,host.clientHeight)
      }})
    },
  })
  const drawing = screen()
  const painter = drawing.getContext('2d')
  function drawPen() {
    const el = Q('.rigScreen')
    const w = el.clientWidth,
      h = el.clientHeight
    if (!w || !h) return
    if (!ink && !state.strokes.length) {
      drawing.hidden = true
      if (drawing.width !== 1) drawing.width = drawing.height = 1
      return
    }
    if (drawing.width !== w * 2) drawing.width = w * 2
    if (drawing.height !== h * 2) drawing.height = h * 2
    painter.setTransform(2, 0, 0, 2, 0, 0)
    painter.clearRect(0, 0, w, h)
    painter.lineCap = painter.lineJoin = 'round'
    for (const stroke of state.strokes) {
      painter.strokeStyle = stroke.color || '#ffe170'
      painter.lineWidth = stroke.width || 3.3
      painter.beginPath()
      for (const [x, y] of stroke.points || stroke) painter.lineTo(x * w, y * h)
      painter.stroke()
    }
    drawing.hidden = !ink && !state.strokes.length
    drawing.style.pointerEvents = ink ? 'auto' : 'none'
  }
  new ResizeObserver(() => {
    if (frame.open && state) drawPen()
  }).observe(Q('.rigScreen'))
  const xy = (e) => [
    +(e.offsetX / drawing.clientWidth).toFixed(4),
    +(e.offsetY / drawing.clientHeight).toFixed(4),
  ]
  drawing.onpointerdown = (e) => {
    if (isDrawing || e.button !== 0) return
    drawing.setPointerCapture(e.pointerId)
    isDrawing = true
    redo = []
    const point = xy(e)
    state.strokes.push({ color, width, points: [point, point] })
    painter.fillStyle = color
    painter.beginPath()
    painter.arc(e.offsetX, e.offsetY, width / 2, 0, Math.PI * 2)
    painter.fill()
  }
  drawing.onpointermove = (e) => {
    if (isDrawing && drawing.hasPointerCapture(e.pointerId)) {
      const points = state.strokes.at(-1)?.points
      if (!points) return
      const [x, y] = points.at(-1), [a, b] = xy(e)
      points.push([a, b])
      const { clientWidth: w, clientHeight: h } = drawing
      painter.strokeStyle = state.strokes.at(-1).color
      painter.lineWidth = state.strokes.at(-1).width
      painter.beginPath()
      painter.moveTo(x*w,y*h)
      painter.lineTo(a*w,b*h)
      painter.stroke()
    }
  }
  drawing.onlostpointercapture = () => {
    isDrawing = false
    persist()
  }
  function toggleInk() {
    if(!ink)whiteboard.close(false)
    ink = !ink
    if (ink) {
      stop()
      paint()
    }
    if (!ink && Q('.inkTools').contains(document.activeElement)) act('pen').focus({ preventScroll: true })
    Q('.inkTools').hidden = !ink
    act('pen').classList.toggle('on', ink)
    act('pen').setAttribute('aria-pressed', ink)
    drawPen()
  }
  function capture() {
    const c = document.createElement('canvas'),
      ctx = c.getContext('2d'),
      host = Q('.rigScreen')
    const w = host.clientWidth,
      h = host.clientHeight
    c.width = w * 2
    c.height = (h + 120) * 2
    ctx.scale(2, 2)
    ctx.fillStyle = frame.classList.contains('paperScene')?'#edf3fb':'#101d34'
    ctx.fillRect(0, 0, w, h + 120)
    ctx.drawImage(model.canvas, 0, 65, w, h)
    ctx.textAlign = 'center'
    ctx.font = '600 14px sans-serif'
    ctx.fillStyle = frame.classList.contains('paperScene')?'#122e52':'#edf6ff'
    for (const el of host.querySelectorAll('.pPin:not([hidden])')) {
      ctx.strokeStyle = frame.classList.contains('paperScene')?'white':'#071226'
      ctx.lineWidth = 4
      ctx.strokeText(el.textContent, el.offsetLeft, el.offsetTop + 70)
      ctx.fillText(el.textContent, el.offsetLeft, el.offsetTop + 70)
    }
    ctx.drawImage(drawing, 0, 65, w, h)
    ctx.textAlign = 'left'
    ctx.font = 'bold 20px sans-serif'
    ctx.fillText('星穹课堂   /   ' + d.name, 17, 30, w - 30)
    ctx.font = '14px sans-serif'
    ctx.fillStyle = frame.classList.contains('paperScene')?'#124d83':'#80ead9'
    ctx.fillText(valuesText(state.v), 17, 54, w - 30)
    ctx.fillText(
      state.p === 1
        ? `${d.label} ${fixed(results.a)} ${d.unit}   ·   ${d.other} ${fixed(results.b)} ${d.otherUnit}`
        : Q('.liveTime').textContent,
      17,
      h + 96,
      w - 30,
    )
    download(c.toDataURL(), '星穹课堂-' + d.name + '.png')
  }
  const valuesText = (v,peer=state.reference) =>
    d.variables
      .map(([k, n, , , u]) => (k === 'g' ? n + ' ' + planets[v[k]].name : n + ' ' + v[k] + ' ' + u))
      .join('   ') + (peer ? '   B 星 ' + peer + ' km' : '')
  function describeDisplay(lost=false){
    frame.classList.toggle('rigDiagram',model.flat)
    Q('.dragTip').innerHTML = model.flat ? '动态图解 · 调节参数观察' : icon(Move3d, 15) + '拖动旋转　滚轮缩放'
    act('view').hidden=model.flat
    if(lost){status('三维显示中断，已保留参数并切换到动态图解。');teachingChanged(frame)}
  }
  function open(which,step=null) {
    if(!frame.style.getPropertyValue('--sky'))frame.style.setProperty('--sky',`url("${window.textures?.['sky.webp']||'./assets/sky.webp'}")`)
    if(paired)endPair(false)
    flush()
    script.finish()
    endTour()
    clearTimeout(toastTimer)
    Q('.labToast').hidden = true
    if (!frame.open) {
      previousTitle = document.title
      frame.showModal()
      frame.focus({ preventScroll: true })
    }
    if (!model) {
      try {
        model = stationDisplay(Q('.rigScreen'), change, () => {
          syncView()
          persist()
        }, {daylight,releaseDaylight,placeLights},()=>describeDisplay(true))
        if(!model.flat){
        model.canvas.tabIndex = 0
        model.canvas.setAttribute('role', 'group')
        model.canvas.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown = - Home')
        model.canvas.onkeydown = turnModel
        }
      } catch {
        frame.close()
        save('v5-screen', 'class')
        save('v3-screen', 'class')
        if(!step)leave('fallback')
        return
      }
    }
    if (ink) toggleInk()
    stop()
    if (state) persist()
    quality.close()
    quality.apply()
    id = Object.hasOwn(stations, which) ? which : 'planets'
    d = stations[id]
    frame.dataset.rig = id
    if(!model.flat)model.canvas.setAttribute('aria-label', d.name + '，方向键旋转，加减键缩放，Home 键复位视角，可用实验参数面板调节装置')
    document.title = d.name + ' · 星穹课堂 3.0'
    redo = []
    switchPanel(false)
    settings[id] ??= {
      v: initialValues(id),
      pose: basePose(id),
      p: 0,
      guide: true,
      strokes: [],
      rate: 1,
    }
    state = step?{v:{...step.v},p:step.p,guide:step.guide,pose:{...(step.pose||basePose(id))},strokes:[],rate:1}:settings[id]
    buildStops();teachingChanged(frame)
    whiteboard.close(false);whiteboard.sync()
    act('dual').hidden = id !== 'planets'
    logged = state.logged ?? false
    estimate = state.estimate ?? ''
    results = solve(id, state.v)
    save('v5-screen', id)
    save('v3-screen', id)
    save('v3-last', id)
    frame.scrollTop = 0
    Q('.rigConsole').scrollTop = 0
    act('play').title = ''
    for (const k of Object.keys(stations)) {
      act(k).classList.toggle('on', id === k)
      act(k).setAttribute('aria-pressed', id === k)
    }
    Q('.labMeta').innerHTML = `<i></i>${categories[id]} <span>/</span> 实验 ${d.number}`
    const row = Q('.rigTabs'),
      chosen = act(id)
    row.scrollLeft = chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2
    Q('.labScene h1').textContent = d.name
    Q('.labIntro').innerHTML = d.heading + icon(CircleHelp, 15)
    describeDisplay()
    setRate(state.rate)
    act('guide').classList.toggle('on', state.guide)
    Q('.rigFields').innerHTML = d.variables
      .map(
        ([k, name, range, , unit]) =>
          `<div class="rigControl ${k === 'g' ? 'hosts' : ''}"><label ${k === 'g' ? '' : `for="knob-${k}"`}>${name}<output id="value-${k}"></output></label>${k === 'g' ? `<div class="rigGravity">${range.map(([label, num]) => `<button data-g="${num}"><img src="${media('body-' + num + '.webp')}" alt="">${label}</button>`).join('')}</div>` : `<input type="range" aria-label="${name}" id="knob-${k}" min="${range[0]}" max="${range[1]}" step="${range[2]}" data-knob="${k}"><div class="endpoints"><span>${range[0]} ${unit}</span><span>${range[1]} ${unit}</span></div>`}</div>`,
      )
      .join('')
    if (id === 'planets')
      Q('.rigFields').insertAdjacentHTML(
        'beforeend',
        `<div class="rigControl peerField" hidden><label for="knob-peer">B 星高度<output id="value-peer"></output></label><input type="range" id="knob-peer" min="200" max="2000" step="20" aria-label="B 星高度"><div class="endpoints"><span>200 km</span><span>2000 km</span></div></div>`,
      )
    Q('.labGuess').innerHTML =
      `<label for="estimate">预估${d.label}<small>选填</small></label><div><input id="estimate" type="number" min="0" max="10000" step="any" inputmode="decimal" placeholder="输入数值"><span>${d.unit}</span></div>`
    Q('#estimate').value = estimate
    refresh()
    drawPen()
    feedback()
  }
  function fill(input) {
    input.style.setProperty('--fill', (100 * (input.value - input.min)) / (input.max - input.min) + '%')
  }
  let pending = 0,
    needsBuild = false,
    needsRender = false
  function batch(rebuild = false, redraw = true) {
    needsBuild ||= rebuild
    needsRender ||= redraw
    if (!pending) pending = requestAnimationFrame(flush)
  }
  function flush() {
    if (!pending) return
    cancelAnimationFrame(pending)
    pending = 0
    const rebuild = needsBuild,
      redraw = needsRender
    needsBuild = needsRender = false
    if (rebuild) {
      refresh(true)
    } else {
      paint(redraw)
      deferSave()
    }
  }
  function refresh(defer = false) {
    stepButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(sameConditions(stops[i].values,state.v))))
    syncView()
    act('guide').setAttribute('aria-pressed', state.guide)
    act('pen').setAttribute('aria-pressed', ink)
    for (const [key, , range, , unit] of d.variables) {
      const n = state.v[key]
      Q('#value-' + key).textContent =
        key === 'g' && id === 'planets' ? '' : n + (unit === '°' ? '' : ' ') + unit
      if (key === 'g') {
        for (const b of frame.querySelectorAll('[data-g]')) {
          b.classList.toggle('on', +b.dataset.g === n)
          b.setAttribute('aria-pressed', +b.dataset.g === n)
        }
      } else {
        const el = Q('#knob-' + key)
        el.value = n
        el.setAttribute('aria-valuetext', Q('#value-' + key).textContent)
        fill(el)
      }
    }
    results = solve(id, state.v)
    if (id === 'planets') {
      const dual = Boolean(state.reference)
      Q('#knob-inclination').parentElement.hidden = dual
      const altitudeLabel = dual ? 'A 星高度' : '轨道高度'
      Q('label[for=knob-altitude]').firstChild.textContent = altitudeLabel
      Q('#knob-altitude').setAttribute('aria-label', altitudeLabel)
      Q('.peerField').hidden = !dual
      act('dual').classList.toggle('on', dual)
      act('dual').setAttribute('aria-pressed', dual)
      const dualLabel = dual ? '退出对照' : '双星对照'
      act('dual').querySelector('span').textContent = dualLabel
      labelControl(act('dual'), dualLabel)
      if (dual) {
        Q('#knob-peer').value = state.reference
        Q('#knob-peer').setAttribute('aria-valuetext', state.reference + ' km')
        fill(Q('#knob-peer'))
        Q('#value-peer').textContent = state.reference + ' km'
      }
    }
    model.build(id, state.v, state.pose, state.p, state.guide, state.reference)
    paint(false)
    script.capture()
    if (defer) deferSave()
    else persist()
  }
  function change(key, n) {
    if (tour) return
    if (n === state.v[key]) return
    stop()
    if (logged) {
      estimate = ''
      state.estimate = ''
      Q('#estimate').value = ''
    }
    state.v[key] = n
    state.p = 0
    logged = false
    batch(true)
  }
  // Mini plots use the same orbital equation as the live readings.
  const paths = new Map()
  function curve(field) {
    const v=state.v, key=v.g+'-'+field
    const point = (h) => solve('planets',{ ...v, altitude:h })[field]
    const lo=point(200), hi=point(2000)
    const y=(h)=>24-20*(point(h)-Math.min(lo,hi))/Math.abs(hi-lo)
    if (!paths.has(key)) {
      const line=Array.from({length:31},(_,i)=>`${4+4*i},${y(200+i*60).toFixed(2)}`).join(' ')
      paths.set(key, `<path d="M4 30 L${line} L124 30Z" fill="currentColor" opacity=".09"/><polyline points="${line}" stroke="currentColor" stroke-width="1.65" fill="none"/>`)
    }
    return `<svg class="trend" viewBox="0 0 128 30" preserveAspectRatio="none" role="img" aria-label="随高度从 200 到 2000 千米${hi>lo?'增大':'减小'}"><title>横轴为轨道高度，圆点标出当前值</title>${paths.get(key)}<circle cx="${4+(v.altitude-200)/15}" cy="${y(v.altitude)}" r="3.1" stroke="white" stroke-width="1.4" fill="currentColor"/></svg>`
  }
  function paint(redraw = true) {
    const p = state.p,
      r = results,
      end = p >= 1
    if (redraw) model.render(p, state.guide)
    const tick = Math.round(p * 1000)
    if (+seek.value !== tick) seek.value = tick
    if (seek.style.getPropertyValue('--fill') !== tick / 10 + '%')
      seek.style.setProperty('--fill', tick / 10 + '%')
    const peer = state.reference ? solve('planets', { ...state.v, altitude: state.reference }) : null
    const caption = peer
      ? `A ${fixed(p)} 圈　B ${fixed((p * r.a) / peer.a)} 圈　${fixed(p * r.a, 1)} min`
      : id === 'planets'
        ? `${planets[state.v.g].name}  ·  ${fixed(p * r.a, 1)} min  /  ${fixed(r.a, 1)} min`
        : id === 'bend'
          ? p === 0
            ? '光路预览'
            : p < 0.5
              ? '入射光传播中'
              : refraction(state.v) === null
                ? '全反射'
                : `折射角 ${fixed(refraction(state.v))}°`
          : id === 'ohm'
            ? p < 0.08
              ? '开关断开'
              : `R₁ 分压 ${fixed(r.a * state.v.r1)} V　·　R₂ 分压 ${fixed(r.a * state.v.r2)} V`
            : id === 'projectile'
              ? `${end ? '同时落地' : '飞行'} ${fixed(p * r.b)} s   ·   水平 ${fixed(p * r.a)} m`
              : id === 'pendulum'
                ? `计时 ${fixed(p * r.a)} s   ·   完成 ${Math.floor(p * 5)} / 5 周期`
                : p === 0
                  ? '锁扣已合上'
                  : end
                    ? r.a === r.b
                      ? '横梁平衡'
                      : r.a > r.b
                        ? '右侧下沉'
                        : '左侧下沉'
                    : '正在释放横梁'
    updateText(liveTime,
      !peer && taskView && id === 'planets' && !end ? '绕行进度 ' + Math.round(p * 100) + '%' : caption)
    const percent = Math.round(p * 100) + '%'
    if (seekText.textContent !== percent) {
      updateText(seekText, percent)
      seek.setAttribute('aria-valuetext', percent)
    }
    if (tour && tour.completed !== end) {
      tour.completed = end
      drawTour()
    }
    if (reverseButton.getAttribute('aria-pressed') !== String(reverse))
      reverseButton.setAttribute('aria-pressed',String(reverse))
    const play = playButton,
      label = playing ? '暂停' : end ? '重放实验' : p ? '继续' : d.launch
    if (play.title !== label) {
      play.innerHTML = icon(playing ? Pause : end ? RotateCw : Play) + label
      play.title = label
      play.setAttribute('aria-label', label)
    }
    const message =
      estimate !== '' && (!Number.isFinite(Number(estimate)) || +estimate < 0 || +estimate > 10000)
        ? '请输入 0 到 10000 之间的预估值'
        : estimate === ''
          ? '输入预估值后可计算偏差'
          : end
            ? `预估相对偏差  ${sign((100 * (Number(estimate) - r.a)) / r.a)}%`
            : '实验完成后显示偏差'
    const circuitClosed = id === 'ohm' && p >= 0.08
    const resultKey = [id, end, circuitClosed, estimate, r.a, r.b, state.v.g, state.reference].join('|')
    if (resultPanel.dataset.key !== resultKey) {
      resultPanel.dataset.key = resultKey
      const live = id === 'planets'
      resultPanel.innerHTML =
        `<h3><i></i>${live ? '轨道数据' : '实验读数'}</h3><div class="readings">${[
          [d.label, r.a, d.unit, live ? Clock3 : Activity],
          [d.other, r.b, d.otherUnit, live ? Gauge : ChartSpline],
        ]
          .map(
            ([name, value, unit, sym]) =>
              `<div><small>${icon(sym, 16)}${name}</small><b>${id === 'ohm' ? fixed(circuitClosed ? value : 0, 3) : end || live ? fixed(value, 2) : '—'} <i>${unit}</i></b>${live ? curve(name===d.label?'a':'b') : ''}</div>`,
          )
          .join('')}</div>`
      if (peer)
        resultPanel.innerHTML =
          `<h3><i></i>同一时间 · 绕行对照</h3><div class="readings dualRead">${[r, peer].map((s, i) => `<div><small>${i ? 'B' : 'A'} 星 · ${fixed(s.b)} km/s</small><b>${fixed(s.a)} <i>min</i></b></div>`).join('')}</div>`
      Q('.taskReading').textContent = end ? `${d.label} ${fixed(r.a)} ${d.unit}　${message}` : message
    }
    if (calButton.disabled !== !end) calButton.disabled = !end
    if (noteButton.disabled !== (logged || autoNote)) noteButton.disabled = logged || autoNote
    updateText(noteTitle, logged
      ? '已记录本轮'
      : autoNote
        ? '记录中…'
        : end
          ? '记录本轮'
          : '运行并记录')
    labelControl(noteButton, noteTitle.textContent)
  }
  function advance(time) {
    if (!playing) return
    const dt = timer ? Math.min(0.1, (time - timer) / 1000) : 0
    timer = time
    quality.sample(time)
    const delta = (dt * state.rate) / results.duration
    state.p = Math.max(0,Math.min(1,state.p + (reverse ? -delta : delta)))
    if (reverse && state.p === 0) {
      stop()
      persist()
    }
    // A reverse run starts at 100% with a zero-duration first frame.
    if (!reverse && state.p >= 1) {
      const saveRun = autoNote
      stop()
      persist()
      if (saveRun) add()
    }
    paint()
    if (playing) raf = requestAnimationFrame(advance)
  }
  function start() {
    if (tour?.step === 0) return
    if (ink) toggleInk()
    if (playing) {
      stop()
      persist()
    } else {
      if (state.p >= 1) {
        state.p = 0
        logged = false
      }
      playing = true
      raf = requestAnimationFrame(advance)
    }
    paint()
  }
  function feedback() {
    const done = evaluate(id, rows()),
      step = done.indexOf(false)
    act('missions').querySelector('span').textContent = '探究任务 ' + done.filter(Boolean).length + '/3'
    Q('.labTasks').innerHTML =
      `<strong>${icon(Target, 18)}探究任务　${done.filter(Boolean).length} / 3</strong><div>${['估读', '对照', '挑战'].map((t, j) => `<button data-mission="${j}" class="${done[j] ? 'done' : j === step ? 'current' : ''}">${done[j] ? icon(Check, 14) : '0' + (j + 1)} ${t}</button>`).join('')}</div>`
    Q('.labFeedback').innerHTML =
      `<strong>${step >= 0 ? d.missions[step] : '三项任务均已通过，可以查看本次实验记录。'}</strong><p>${rows().length ? analysis(id, rows()) : '先填一个预估值，运行装置后点「记录本轮」。数值来自理想模型。'}</p>`
    act('history').querySelector('span').textContent =
      `实验记录${rows().length ? ` · ${rows().length}` : ''}`
    for (const name of ['missions', 'history']) labelControl(act(name), act(name).querySelector('span').textContent)
  }
  function add() {
    if (state.p !== 1 || logged) return
    if (rows().length >= 100) {
      status('已保存 100 轮。请导出数据后移除旧记录。')
      return
    }
    try {
      rows().push(observation(id, state.v, estimate))
    } catch (e) {
      status(e.message)
      return
    }
    logged = true
    record()
    feedback()
    paint()
    status('已记录第 ' + rows().length + ' 轮。可在实验记录中还原。')
  }
  function showInfo(title, html) {
    if (playing) start()
    popup.oninput = null
    popup.onchange = null
    popup.setAttribute('aria-label', title)
    popup.innerHTML = `<div class="modal-head"><h2>${title}</h2>${button('close', '关闭', X)}</div><div class="labSheet">${html}</div>`
    if (!popup.open) popup.showModal()
    popup.scrollTop = 0
  }
  function theory() {
    showInfo(
      d.name + ' · 原理与操作',
      `<h3>${d.heading}</h3><p>${d.intro}</p><div class="law">${d.equation}</div><p>${d.assume}</p><p>${d.insight}</p><p>${d.handle}。在「探究任务」里填写预估、完成挑战或练习仪器校正。</p><h3>三个任务</h3>${d.missions.map((m, i) => `<p>0${i + 1}　${m}</p>`).join('')}<p>预估相对偏差 =（预估值 − 模型值）÷ 模型值 × 100%。正值代表估高，负值代表估低。这是估读练习，模型不生成随机仪器误差。</p><p>点主按钮运行，或拖动进度条回放。实验结束后可记录，记录表支持恢复条件、画图和导出。滚轮缩放装置，点击「正视」可切换观察方向。键盘聚焦到装置后，方向键旋转，加减键缩放，Home 键复位视角。</p>`,
    )
  }
  function chart() {
    const all = rows()
    if (!all.length) return ''
    const k = d.change,
      ref = all.at(-1).v,
      def = d.variables.find((a) => a[0] === k),
      series = all
        .filter((r) => d.variables.every(([key]) => key === k || r.v[key] === ref[key]))
        .sort((a, b) => a.v[k] - b.v[k])
    const vals = series.map((r) => r.v[k])
    const x0 = Math.min(...vals),
      x1 = Math.max(...vals)
    if (x0 === x1) return `<p>以最后一轮为基准，只改变${def[1]}，再记录一次即可绘制对照图。</p>`
    const max = Math.max(...series.map((r) => Math.max(r.a, r.prediction ?? 0))) * 1.12
    const x = (v) => 68 + ((v - x0) * 565) / (x1 - x0),
      y = (v) => 167 - (v / max) * 131
    const points = series.map((r) => `${x(r.v[k])},${y(r.a)}`).join(' ')
    return `<div class="chartBlock"><strong>${def[1]}与${d.label}</strong>　<span>● 模型读数</span>　<em>● 预估值</em><svg viewBox="0 0 692 214" role="img" aria-label="只变动${def[1]}的${series.length}组数据"><path d="M68 30 V167 H650" fill="none" stroke="#7995c4"/>${[0, 0.5, 1].map((a) => `<path d="M68 ${y(a * max)} H650" stroke="#82a5dc44" stroke-dasharray="4 5"/><text x="58" y="${y(a * max) + 5}" text-anchor="end">${fixed(a * max, 1)}</text>`).join('')}<text x="68" y="18">${d.unit}</text><polyline stroke="#61e8d0" fill="none" stroke-width="2.5" points="${points}"/>${series.map((r) => `<circle cx="${x(r.v[k])}" cy="${y(r.a)}" r="5" fill="#61e8d0"/>${r.prediction !== null ? `<circle cx="${x(r.v[k])}" cy="${y(r.prediction)}" r="3.5" fill="#ffc972"/>` : ''}`).join('')}<text x="68" y="193" text-anchor="middle">${x0}</text><text x="633" y="193" text-anchor="middle">${x1}</text><text x="350" y="193" text-anchor="middle">${def[1]} (${def[4]})</text></svg><small>只取与最后一轮其他条件相同的 ${series.length} 轮，折线连接模拟读数。</small></div>`
  }
  function calibration() {
    const delta = id === 'lever' ? 2 : id === 'pendulum' ? 0.16 : id === 'planets' ? 1.2 : 0.08
    showInfo(
      '零点误差实验',
      `<h3>仪器没有归零，读数还能用吗？</h3><p>以刚才的${d.label}为标准，假设仪器始终多读或少读一段固定数值。拖动滑杆调整偏移，试着把读数校正回来。</p>
   <div class="calMeter"><label>零点偏移 <output id="biasText"></output></label><input id="bias" aria-label="零点偏移" type="range" min="${-delta * 2}" max="${delta * 2}" step="${delta / 8}" value="${delta}"><div class="law" id="meterText"></div>
    <div class="correctEntry"><label for="corrected">校正后应为多少 ${d.unit}？</label><input id="corrected" type="number" step="any" placeholder="填写读数"><button class="labPrimary" id="checkBias">检验答案</button></div><p id="calFeedback" role="status"></p></div>
   <p>这里模拟固定的加性偏差，仪器只显示两位小数。重复多次取平均值仍会留下这项偏差，需要扣除零点偏移。</p>${button('close', '回到装置', ChevronRight, 'outlined')}`,
    )
    const f = (k) => popup.querySelector('#' + k),
      bar = f('bias'),
      out = f('calFeedback')
    const update = () => {
      fill(bar)
      const offset = +bar.value
      const r = calibrate(results.a, offset)
      f('biasText').textContent = sign(offset) + ' ' + d.unit
      f('meterText').textContent =
        `仪器显示 ${fixed(r.reading)} ${d.unit}　·　由零点引入的相对偏差 ${sign(r.bias)}%`
      out.textContent = ''
      f('corrected').value = ''
    }
    bar.oninput = update
    update()
    f('checkBias').onclick = () => {
      const value = f('corrected').valueAsNumber,
        ok = calibrate(results.a, +bar.value)
      out.textContent = !Number.isFinite(value)
        ? '请先输入校正值。'
        : Math.abs(value - ok.corrected) < 0.005
          ? `正确。${fixed(ok.reading)} − (${sign(+bar.value)}) = ${fixed(ok.corrected)} ${d.unit}。`
          : '请用仪器显示值减去带正负号的零点偏移，再试一次。'
    }
  }
  function history() {
    let list = rows()
    showInfo(
      `${d.name} · 实验记录`,
      list.length
        ? `<div class="law">${analysis(id, list)}</div>${chart()}<div class="scrollTable"><table><thead><tr><th>轮次</th>${d.variables.map(([, n, , , u]) => `<th>${n}<br>${u}</th>`).join('')}<th>预估<br>${d.unit}</th><th>${d.label}<br>${d.unit}</th><th>${d.other}<br>${d.otherUnit}</th><th>相对偏差</th><th>操作</th></tr></thead><tbody>${list
            .map(
              (row, j) =>
                `<tr><td>${j + 1}</td>${d.variables.map(([k]) => `<td>${row.v[k]}</td>`).join('')}<td>${row.prediction ?? '—'}</td><td>${fixed(row.a)}</td><td>${fixed(row.b)}</td><td>${row.error === null ? '—' : sign(row.error) + '%'}</td><td><button data-replay="${j}">还原</button> <button data-remove="${j}">移除</button></td></tr>`,
            )
            .reverse()
            .join(
              '',
            )}</tbody></table></div><p>偏差以未取整的模型值为基准。记录保存在本机浏览器中，最多保留 100 轮。</p><div class="sheetActions">${button('report', '实验报告', NotebookTabs, 'labPrimary')}${button('csv', '导出 CSV', Download, 'outlined')}${button('close', '继续实验', ChevronRight, 'outlined')}</div>`
        : `<h3>还没有实验数据</h3><p>预估${d.label}，然后点「${d.launch}」。实验完成后点「记录本轮」。再只改一个条件做第二轮。</p>${button('close', '开始实验', ArrowRight, 'labPrimary')}`,
    )
  }
  popup.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const { lab, replay, remove } = b.dataset
    if (b.dataset.choose) {
      popup.close()
      open(b.dataset.choose)
      return
    }
    if (lab === 'report')
      return openReport({ popup, showInfo, id, rows: rows(), chart: chart(), read, save, download })
    if (lab === 'backlog') return history()
    if (lab === 'close') popup.close()
    if (lab === 'bundle') {
      saveLesson(
        { title: d.name, rows: [{ id, index: d.focus }] },
        () => null,
        () => null,
        { id, state },
      ).catch(error => status(error.message))
      popup.close()
      return
    }
    if (lab === 'csv') {
      const url = URL.createObjectURL(new Blob([csv(id, rows())], { type: 'text/csv;charset=utf-8' }))
      download(url, '星穹课堂-' + d.name + '-数据.csv')
      setTimeout(() => URL.revokeObjectURL(url), 3500)
    }
    if (replay != null) {
      const r = rows()[+replay]
      state.reference = null
      state.v = { ...r.v }
      state.p = 1
      state.estimate = String(r.prediction ?? '')
      estimate = state.estimate
      Q('#estimate').value = estimate
      logged = true
      popup.close()
      refresh()
      status('已还原第 ' + (+replay + 1) + ' 轮条件')
    }
    if (remove != null && confirm('移除这轮实验数据？任务进度将按剩余记录重新计算。')) {
      rows().splice(+remove, 1)
      logged = false
      record()
      feedback()
      paint()
      history()
    }
  }
  frame.oninput = (e) => {
    const el = e.target
    if (el.id === 'knob-peer') {
      stop()
      state.reference = +el.value
      state.p = 0
      logged = false
      batch(true)
      return
    }
    if (el.dataset.knob) change(el.dataset.knob, +el.value)
    else if (el.classList.contains('labSeek')) {
      stop()
      state.p = +el.value / 1000
      logged = false
      batch()
    } else if (el.id === 'estimate') {
      estimate = el.value
      state.estimate = estimate
      logged = false
      batch(false, false)
    }
  }
  frame.onchange = (event) => {
    if(event.target.closest('.qualityMenu')) return
    flush()
    persist()
  }
  frame.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    flush()
    if(b.closest('.qualityMenu')||b.dataset.podium) return
    if(b.dataset.condition!=null)return selectStop(Number(b.dataset.condition))
    const { lab, g, mission } = b.dataset
    if(lab==='guess')return requestAssistant('poe')
    if(lab==='twin')return startPair()
    if (lab === 'practice') {
      if (playing) start()
      return tools(lab)
    }
    if (lab === 'shelf' || lab === 'find') return tools(lab)
    if (tour && b.dataset.pick != null) {
      tour.pick = Number(b.dataset.pick)
      drawTour()
      Q('[data-lab=nextTour]').focus({ preventScroll: true })
      return
    }
    if (Object.hasOwn(stations, lab)) return open(lab)
    if (g) return change('g', +g)
    if (mission != null) {
      for (const el of frame.querySelectorAll('[data-mission]')) el.classList.toggle('current', el === b)
      Q('.labFeedback').innerHTML =
        `<strong>${d.missions[+mission]}</strong><p>${[d.equation, '把其他条件保持不变。若已改动多个条件，可在实验记录里还原。', d.hint][+mission]}</p>`
      return
    }
    if (['catalog', 'exit', 'arena', 'quiz', 'progress', 'plan'].includes(lab)) return close(lab)
    if (b.dataset.paint) {
      color = b.dataset.paint
      for (const c of frame.querySelectorAll('[data-paint]')) {
        c.classList.toggle('on', c === b)
        c.setAttribute('aria-pressed', c === b)
      }
      return
    }
    switch (lab) {
      case 'tour':
        return beginTour()
      case 'endTour':
        return endTour()
      case 'nextTour':
        return stepTour(1)
      case 'prevTour':
        return stepTour(-1)
      case 'dual':
        stop()
        state.reference = state.reference ? null : state.v.altitude < 1100 ? 2000 : 200
        state.p = 0
        logged = false
        switchPanel(false)
        refresh()
        if (state.reference) status('两星同时出发，A 星绕一周后停止。记录和任务只统计 A 星。')
        return
      case 'stations':
        return showInfo(
          '选择 3D 实验',
          `<div class="chooseLab">${Object.entries(stations)
            .map(
              ([k, def]) =>
                `<button data-choose="${k}"><img src="${media('classic-' + k + '.webp')}" alt=""><span>${def.name}<small>${def.sub} · ${evaluate(k, logs[k]).filter(Boolean).length}/3</small></span></button>`,
            )
            .join('')}</div>`,
        )
      case 'params':
      case 'missions':
        switchPanel(lab === 'missions')
        paint()
        return
      case 'focus':
        return focusMode()
      case 'scan':
        return openScan({
          popup,
          showInfo,
          id,
          v: state.v,
          apply: (k, value) => {
            popup.close()
            change(k, value)
            flush()
            switchPanel(false)
          },
          download,
        })
      case 'width':
        width = width === 3.2 ? 6.6 : 3.2
        b.textContent = width === 3.2 ? '细笔' : '粗笔'
        labelControl(b, b.textContent)
        return
      case 'redo':
        if (redo.length) state.strokes.push(redo.pop())
        drawPen()
        break
      case 'stepBack':
      case 'stepForward':
        stop()
        state.p=Math.min(1,Math.max(0,Math.round(state.p*1000+(lab==='stepForward'?10:-10))/1000))
        if (state.p < 1) logged = false
        paint()
        break
      case 'reverse': {
        const wasReverse=reverse
        stop()
        if (!wasReverse) {
          if(ink) toggleInk()
          if(state.p<=0) state.p=1
          logged=false
          reverse=playing=true
          raf=requestAnimationFrame(advance)
        }
        paint()
        break
      }
      case 'contrast': {
        const light=!frame.classList.contains('paperScene')
        paperScene(light)
        save('v6-light',light)
        model.build(id,state.v,state.pose,state.p,state.guide,state.reference)
        break
      }
      case 'quality': return quality.toggle()
      case 'play':
        return start()
      case 'pen':
        return toggleInk()
      case 'undo':
        if (state.strokes.length) redo.push(state.strokes.pop())
        drawPen()
        break
      case 'wipe':
        redo.push(...state.strokes.slice().reverse())
        state.strokes = []
        drawPen()
        break
      case 'snap':
        return capture()
      case 'guide':
        state.guide = !state.guide
        script.capture()
        b.classList.toggle('on', state.guide)
        b.setAttribute('aria-pressed', state.guide)
        paint()
        break
      case 'view':
        state.pose =
          state.pose.rx === 0 && state.pose.ry === 0 ? basePose(id) : { rx: 0, ry: 0, zoom: 1 }
        refresh()
        break
      case 'note':
        if (state.p === 1) return add()
        if (reverse) stop()
        if (!playing) start()
        autoNote = true
        paint()
        return
      case 'sequence':
      case 'endRecording':
        return script.open(id)
      case 'history':
        return history()
      case 'pack':
        if (playing) start()
        showInfo(
          '导出 3D 随身课件',
          `<h3>${d.name}</h3><p>${valuesText(state.v)}</p><p>打开新文件会直接进入当前装置。课件包含完整的星穹课堂、当前实验条件、进度、视角和 ${state.strokes.length} 笔手写批注。</p><p>预估值、实验记录、私人笔记和成绩留在本机。分享前请检查手写批注。</p><div class="sheetActions">${button('close', '取消', X)}${button('bundle', '保存离线 HTML', Download, 'labPrimary')}</div>`,
        )
        return
      case 'theory':
        return theory()
      case 'cal':
        return calibration()
      case 'reset':
        stop()
        state.p = 0
        logged = false
        state.pose = basePose(id)
        refresh()
        break
      case 'defaults':
        stop()
        state.p = 0
        logged = false
        state.reference = null
        state.v = initialValues(id)
        state.estimate = ''
        estimate = ''
        Q('#estimate').value = ''
        state.pose = basePose(id)
        refresh()
        break
      case 'rate':
        state.rate = state.rate === 1 ? 2 : state.rate === 2 ? 0.5 : 1
        setRate(state.rate)
        break
    }
    persist()
  }
  document.addEventListener('visibilitychange', () => {
    if (!frame.open) return
    cancelAnimationFrame(raf)
    raf = timer = 0
    if (document.hidden) {
      paired?.stop()
      flush()
      persist()
      quality.reset()
    } else if (playing) {
      raf = requestAnimationFrame(advance)
    }
  })
  window.addEventListener('pagehide', () => {
    script.commit()
    if (frame.open) {
      flush()
      persist()
    }
  })
  function suspendTeaching(){flush();paired?.stop();if(playing)start()}
  function prepareTeaching(){
    suspendTeaching();whiteboard.close(false);if(paired)endPair();if(tour)endTour();if(ink)toggleInk()
  }
  function observe(spec){
    prepareTeaching();if(!frame.classList.contains('theatre'))focusMode()
    const active=id,prior={v:{...state.v},p:state.p,guide:state.guide,reference:state.reference}
    const index=spec.demo?.stop
    if(index!=null)selectStop(index)
    const ms=id==='planets'?5600:id==='pendulum'?5100:3200
    return {ms,step:f=>{if(frame.open&&id===active){state.p=f;paint()}},end:ok=>{
      if(!frame.open||id!==active)return
      if(!ok)Object.assign(state,prior)
      refresh()
    }}
  }
  teachingSource(frame,()=>{
    if(!frame.open||!model||!id)return null
    const active=id
    if(paired){
      const twin=paired
      return {title:d.name+' · 双屏对照',question:twin.question(),step:{kind:'station',id,v:{...state.v},p:state.p,guide:state.guide,pose:twin.pose,pair:twin.plan()},
        pause:suspendTeaching,prepare(){suspendTeaching();whiteboard.close(false)},observe:twin.demonstrate,
        valid:()=>frame.open&&active===id&&paired===twin,runLabel:'同步运行两组验证'}
    }
    return {title:d.name,question:stationQuestion(id),step:{kind:'station',id,v:{...state.v},p:state.p,guide:state.guide,pose:{...state.pose}},
      pause:suspendTeaching,prepare:prepareTeaching,observe,valid:()=>frame.open&&active===id,runLabel:model.flat?'运行图解验证':'运行 3D 实验验证'}
  })
  return {
    open,
    close,
    current: () => id,
    present(step){
      open(step.id,step)
      if(!frame.open||!model)return null
      if(!frame.classList.contains('theatre'))focusMode()
      if(step.pair)startPair(step.pair)
      return frame
    },
    suspend() {
      paired?.stop()
      flush()
      if (playing) start()
    },
    visible: () => frame.open,
  }
}

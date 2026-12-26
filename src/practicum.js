import { attachBoard, boardButton } from './podium/board.js'
import { practicalImage } from './podium/capture.js'
import { practicalStage } from './practical-stage.js'
import {teachingSource,teachingChanged} from './podium/source.js'
import { replay } from './practical-replay.js'
import {
  createElement,
  Pause,
  ChevronLeft,
  ArrowRight,
  X,
  BookOpen,
  FlaskConical,
  Atom,
  MoveUpRight,
  History,
  Download,
  RotateCcw,
  Check,
  Undo2,
  Droplets,
  Ruler,
  Rotate3d,
  Eye,
  Lightbulb,
  ArrowLeft,
  Play,
  Hand,
  ChevronRight,
  Minimize,
  Scan,
  Scale,
} from 'lucide'
import { evidence, recover, summary, report } from './practical-record.js'
import { esc, downloadText } from './offline.js'
import {
  concentration,
  recipes,
  flight,
  gradeLaunch,
  project,
  bondAngle,
  faceBonds,
} from './practical-model.js'
import { liquidArt, launchArt, methaneArt, renderFlight, flightLens, rotateMethane } from './practical-art.js'
const icons = new Map()
function icon(symbol, n = 19) {
  if (!icons.has(symbol)) icons.set(symbol, new Map())
  const sizes = icons.get(symbol)
  if (!sizes.has(n))
    sizes.set(
      n,
      createElement(symbol, { width: n, height: n, 'stroke-width': 1.8, 'aria-hidden': 'true' }).outerHTML,
    )
  return sizes.get(n)
}
const button = (id, text, symbol, style = '', attrs = '') =>
  `<button type="button" data-pr="${id}" class="${style}" ${attrs}>${symbol ? icon(symbol) : ''}${text}</button>`
const topics = {
  dilute: {
    name: '溶液稀释',
    title: '配制指定浓度的溶液',
    field: '化学',
    icon: FlaskConical,
    question: '加水稀释，哪一项保持不变？',
    answers: ['溶质质量', '溶液总质量', '溶质质量分数'],
    correct: 0,
    reason: '只加纯水，原来的溶质没有损失。溶液总质量增加，质量分数下降。',
  },
  projectile: {
    name: '平抛测速',
    title: '测量小球的水平初速度',
    field: '物理',
    icon: MoveUpRight,
    question: '两球从同一高度同时出发，谁先落地？',
    answers: ['金色平抛球', '蓝色自由落体球', '两球同时落地'],
    correct: 2,
    reason: '两球的初始竖直速度都为零，竖直加速度相同。水平运动不改变落地时间。',
  },
  molecules: {
    name: '搭建甲烷',
    title: '搭出甲烷的空间结构',
    field: '化学',
    icon: Atom,
    question: '四个氢原子在空间中怎样排布？',
    answers: ['正方形的四个顶点', '正四面体的四个顶点', '同一直线上的四个点'],
    correct: 1,
    reason: '四个氢原子在正四面体的顶点。碳在中心，任意两个碳氢键的夹角相同。',
  },
}
function init(index = 0) {
  return {
    round: crypto.randomUUID?.() || Date.now() + '-' + Math.random(),
    recipe: recipes[index],
    index,
    added: 0,
    whole: false,
    dose: 50,
    steps: [],
    height: 1.5,
    setting: 1,
    position: 1,
    landed: false,
    playback: 1,
    estimate: '',
    atoms: [],
    pair: [],
    yaw: -0.16,
    pitch: -0.13,
    frame: true,
    pick: null,
    prediction: null,
    selected: 'H',
    result: '',
    mistakes: 0,
    hint: '',
    complete: false,
  }
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const rounded = (n) => Number(n.toFixed(2))
const value = (caption, content, unit = '') =>
  `<div><small>${caption}</small><strong>${content}<span>${unit}</span></strong></div>`
const group = (items, current, action) =>
  `<div class="pa-choices">${items.map((x, i) => button(action + i, x, null, '', `aria-pressed="${current === i}"`)).join('')}</div>`
const hints = {
  dilute: '先用溶质质量除以目标质量分数，求出溶液总质量。再减去 100 g 原液，才是要加的水。',
  projectile: '落点取金球球心在水平尺上的投影。速度等于水平距离除以飞行时间，计算时保留两位小数。',
  molecules: 'CH₄ 的下标 4 表示一个碳原子连接四个氢原子。先填满插口，再选择两个不同的氢原子测角。',
}
export function createPracticum({ read, save, logo, classroom, isStudio, openStudio, afterClose }) {
  const frame = document.createElement('dialog')
  frame.id = 'practicum'
  frame.setAttribute('aria-label', '动手实验')
  document.body.append(frame)
  const q = (selector) => frame.querySelector(selector)
  const stored = read('v7-log', []),
    records = Array.isArray(stored)
      ? stored.filter((r) => Object.hasOwn(topics, r?.id) && typeof r.detail === 'string').slice(0, 100)
      : []
  const states = new Map()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const angle = () => bondAngle(...s.pair).toFixed(2) + '°'

  let board, id,
    s,
    lesson,
    raf = 0,
    dragFrame = 0,
    drag = null,
    historyOpen = false,
    pouring = null,
    pourFrame = 0,
    recipeIndex = 0,
    stage = null,
    disposeReplay = null
  const isChem = () => id === 'dilute',
    isFlight = () => id === 'projectile'
  const phase = () =>
    s.complete
      ? 3
      : s.prediction === null
        ? 0
        : (isChem() ? s.added > 0 : isFlight() ? s.landed : s.atoms.length === 4)
          ? 2
          : 1
  const titles = () =>
    isChem() ? ['预测', '加水', '验算'] : isFlight() ? ['预测', '测距', '测速'] : ['预测', '搭建', '测角']
  function hintText() {
    if (s.complete) return '本轮已保存，可在「实操记录」中对照每次结果。'
    if (phase() === 0) return '先选一个预测。实验完成后，回头看看你的判断。'
    if (isChem()) return '把纯水瓶拖到烧杯上方，或点按水瓶加水。每次以当前剂量加入。'
    if (isFlight())
      return s.landed
        ? '拖动游标接近金球，再拖放大尺微调，让蓝线对准球心。用距离除以飞行时间。'
        : '上下拖动蓝色发射架调高度，选好挡位后同时释放。两球侧视重合，释放后分开。'
    return s.atoms.length < 4
      ? '从原子盒拖向空位，或选择原子后点编号。拖动画面可以旋转。'
      : '依次点两个氢原子，测量它们与中心碳形成的键角。'
  }
  function desc() {
    if (isChem())
      return `原液 100 g，含溶质 ${s.recipe.solute} g。只加纯水，把质量分数降至 <b>${s.recipe.target}%</b>。`
    if (isFlight()) return '用刻度尺和计时器反推金球的初速度。忽略空气阻力，取 g = 9.81 m/s²。'
    return '以一个碳原子为中心，搭建 CH₄，再选择两个氢原子测量键角。'
  }
  function clearReplay() {
    disposeReplay?.()
    disposeReplay = null
  }
  function stopPour() {
    if (pourFrame) {
      cancelAnimationFrame(pourFrame)
      pourFrame = 0
      if (stage) liquidFrame(1)
    }
    if (!pouring) return
    for (const animation of pouring) animation.cancel()
    pouring = null
  }
  function stop() {
    clearReplay()
    if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
    stopPour()
    clearDrag()
    stage?.dispose()
    stage = null
  }
  function close() {
    board?.dispose();board=null
    stop()
    historyOpen = false
    if (frame.open) frame.close()
    frame.replaceChildren()
    save('v7-practice-open', false)
    afterClose()
  }
  function open(which, index) {
    if (!Object.hasOwn(topics, which)) {
      which = read('v7-last', 'dilute')
      index = undefined
    }
    if (!Object.hasOwn(topics, which)) which = 'dilute'
    if (!frame.open) frame.showModal()
    historyOpen = false
    select(which, index)
    save('v7-practice-open', true)
    frame.tabIndex = -1
    frame.focus({ preventScroll: true })
  }
  function select(which, index) {
    board?.dispose();board=null
    stop()
    frame.classList.remove('pa-expanded','pd-guide-open')
    id = which
    lesson = topics[id]
    const r =
      id === 'dilute' && index !== undefined
        ? Math.max(
            0,
            recipes.findIndex((x) => x.scene === index),
          )
        : id === 'dilute'
          ? recipeIndex
          : 0
    if (isChem()) recipeIndex = r
    const stateKey = id === 'dilute' ? id + r : id
    s = states.get(stateKey) ?? init(r)
    states.set(stateKey, s)
    save('v7-last', id)
    historyOpen = false
    const backLabel = isStudio()
      ? '返回实验室'
      : document.body.classList.contains('desktop10-open')
        ? '返回桌面'
        : '返回课堂'
    frame.dataset.course = id
    frame.innerHTML = `<div class="pa-top">
      <div class="pa-logo"><img alt="" src="${logo}">星穹课堂<small>1.0</small></div><button type="button" data-home10 class="home10-inline" title="回到星穹桌面">⌂ 桌面</button>
      <div class="pa-tabs" role="group" aria-label="切换动手实验">${Object.entries(topics)
        .map(([k, t]) => button('go-' + k, t.name, t.icon, '', `aria-pressed="${k === id}"`))
        .join('')}</div>
      <div class="pa-actions">${button('log', '<span>实操记录</span>', History, '', 'aria-label="实操记录"')}${button('back', `<span>${backLabel}</span>`, X, 'pa-back', `aria-label="关闭动手实验，${backLabel}" title="关闭动手实验 (Esc)"`)}</div></div>
    <div class="pa-wrap">
      <div class="pa-head"><div><div class="pa-kicker">${icon(Hand, 16)}动手实验 <i>/</i> ${lesson.field} <i>/</i> ${lesson.name}</div><h1>${lesson.title}</h1><p>${desc()}</p></div>
      <div class="pa-links">${button('learn', '原理课堂', BookOpen)}${button('studio', '3D 实验室', FlaskConical)}</div></div>
      <div class="pa-layout"><div class="pa-board"><div class="pa-visual"><div class="pa-scene"></div><div class="pa-toolbox">${isChem() ? button('sample', '看整杯', null, '', 'title="切换取样镜的观察范围"') : ''}${button('reset', '重来', RotateCcw, '', 'title="重新开始本轮"')}${boardButton(false)}${button('task-panel', '操作任务', null, '', 'aria-pressed="false"')}${button('expand', '大屏授课', Scan, '', 'title="大屏授课"')}</div></div><div class="pa-values"></div></div>
      <div class="pa-guide"><div class="pa-steps"></div><div class="pa-body"></div><div class="pa-help" role="status"></div></div></div>
      <div class="pa-foot"><span>${icon(isChem() ? Scale : isFlight() ? Ruler : Rotate3d, 17)}${isChem() ? '天平显示溶液净质量。点取样镜可切换整杯和 100 g 样品，微粒数量和液面为示意。' : isFlight() ? '理想模型 · 标尺读数以球心为准，计时器显示物理时间。' : '理想球棍模型 · 键角按空间坐标计算，视角不改变读数。'}</span><span>${icon(History, 16)}<span id="paSaved"></span></span></div></div>
      <div class="pa-log" hidden></div>`
    if (isChem())
      q('.pa-visual').style.setProperty(
        '--photo7',
        `url("${window.media?.['daylab.webp'] || './covers/daylab.webp'}")`,
      )
    render()
    board=attachBoard({root:frame,target:q('.pa-visual'),
      context:()=>({course:'practical-'+stateKey,title:lesson.name,caption:q('.pa-values').innerText.trim().split(/\s+/).join(' ')}),
      prepare:()=>{clearDrag();stopPour()},
      snapshot:()=>practicalImage(q('.pa-visual'),stage),
    })
    teachingChanged(frame)
    frame.scrollTop = 0
  }
  teachingSource(frame,()=>{
    if(!frame.open||!s||historyOpen||!lesson)return null
    const active=s,key=id
    const prepare=()=>{board?.close(false);clearDrag();stopPour();if(raf){cancelAnimationFrame(raf);raf=0;render()}}
    return {title:lesson.name,question:{prompt:lesson.question,options:lesson.answers,correct:lesson.correct,explain:lesson.reason},
      step:{kind:'hands',id},pause:prepare,prepare,valid:()=>frame.open&&id===key,runLabel:'运行实操验证',
      observe(){
        if(!frame.classList.contains('pa-expanded'))expand()
        const copy=init(active.index);copy.prediction=lesson.correct;copy.height=active.height;copy.setting=active.setting
        s=copy;render();let mark=-1
        return {ms:3300,step(f){
          if(s!==copy)return
          if(isFlight()){
            copy.landed=true;copy.playback=f;renderFlight(q('.pa-scene'),copy,f);stage?.show(copy,f)
          }else if(isChem()){
            const next=Math.round(f*20)*5
            if(mark!==next){mark=next;copy.added=next;art();values()}
          }else{
            const next=Math.min(4,Math.floor(5*f))
            if(mark!==next){mark=next;copy.atoms=[0,1,2,3].slice(0,next);copy.pair=next===4?[0,1]:[];art();values()}
            copy.yaw=-.5+f*1.15;rotateMethane(q('.pa-art'),copy);stage?.show(copy,0)
          }
        },end(){if(s===copy){s=active;if(frame.open)render()}}}
      }}
  })
  function art() {
    const n = q('.pa-scene')
    stopPour()
    n.innerHTML = isChem() ? liquidArt(s) : isFlight() ? launchArt(s) : methaneArt(s)
    n.firstElementChild.setAttribute('aria-disabled', s.prediction === null || s.complete)
    stage ??= practicalStage(n, id)
    stage?.show(s, isChem() ? 1 : s.landed ? s.playback : 0)
    if (isFlight()) renderFlight(n, s, s.landed ? s.playback : 0)
    if (isChem()) {
      const toggle = q('[data-pr=sample]')
      if (toggle) {
        toggle.textContent = s.whole ? '看 100 g 取样' : '看整杯'
        toggle.setAttribute('aria-pressed', String(s.whole))
      }
    }
  }
  function values() {
    const n = q('.pa-values')
    if (isChem()) {
      const m = concentration(s.recipe, s.added)
      n.innerHTML =
        value('已加纯水', s.added, 'g') +
        value('溶液净质量', m.total, 'g') +
        value('溶质质量', s.recipe.solute, 'g') +
        value('质量分数', s.result || s.complete ? rounded(m.percent) + '%' : '待验证')
    } else if (isFlight()) {
      const m = flight(s.height, s.setting)
      n.innerHTML =
        value('发射高度', s.height.toFixed(2), 'm') +
        value('飞行时间', s.landed ? m.time.toFixed(3) : '—', 's') +
        value('游标读数', s.position.toFixed(2), 'm') +
        value('初速度', s.complete ? m.speed.toFixed(2) : '待测', s.complete ? 'm/s' : '')
    } else
      n.innerHTML =
        value('中心原子', 'C') +
        value('已接氢原子', s.atoms.length, '/ 4') +
        value('已选键', s.pair.length, '/ 2') +
        value('H–C–H 键角', s.pair.length === 2 ? angle() : '待测')
    q('#paSaved').textContent = `本机实操记录 ${records.length} 条`
  }
  function note() {
    q('.pa-help').className = 'pa-help' + (s.hint && s.hint !== hints[id] ? ' warning' : '')
    q('.pa-help').innerHTML = icon(Lightbulb, 18) + `<span>${esc(s.hint || hintText())}</span>`
  }
  function warn(text, error = false) {
    s.hint = text
    if (error) s.mistakes++
    note()
  }
  function instructions() {
    const body = q('.pa-body'),
      step = phase()
    q('.pa-steps').innerHTML = titles()
      .map(
        (t, i) =>
          `<div ${i === step ? 'aria-current="step"' : ''} class="${i === step ? 'active' : i < step ? 'done' : ''}"><b>${i < step ? icon(Check, 15) : i + 1}</b>${t}</div>`,
      )
      .join('')
    if (!step) {
      body.innerHTML = `<small class="pa-label">先想一想</small><h2>${lesson.question}</h2><div class="pa-predict">${lesson.answers.map((t, i) => button('pick' + i, `<b>${'ABC'[i]}</b><span>${t}</span>`, null, '', `aria-pressed="${i === s.pick}"`)).join('')}</div>${button('begin', '开始实验' + icon(ArrowRight, 18), null, 'pa-primary', s.pick === null ? 'disabled' : '')}`
    } else if (s.complete) {
      const same = s.prediction === lesson.correct
      body.innerHTML = `<div class="pa-success">${icon(Check, 21)}实验完成</div><h2>${same ? '预测得到验证' : '用实验修正预测'}</h2><p>${s.result}</p><div class="pa-review">你的预测　${lesson.answers[s.prediction]}<br><b>${lesson.reason}</b></div>${button('again', isChem() ? '换一组配方' : isFlight() ? '换挡再测' : '再搭一次', RotateCcw, 'pa-primary')}${button('log', '对照实操记录', History, 'pa-minor')}`
    } else if (isChem()) {
      body.innerHTML = `<h2>称量并加入纯水</h2><p>选择每次加入的质量，观察天平读数。</p>${group(
        [1, 10, 50].map((n) => n + ' g'),
        [1, 10, 50].indexOf(s.dose),
        'dose',
      )}<div class="pa-pair">${button('add', '加水 ' + s.dose + ' g', Droplets, 'pa-accent')}${button('undo', '撤销', Undo2, '', s.steps.length ? '' : 'disabled')}</div><div class="pa-review">${s.steps.length ? '已加水 ' + s.steps.length + ' 次　·　共 ' + s.added + ' g' : '原液 100 g　·　目标 ' + s.recipe.target + '%'}<div class="pa-gauge"><i style="width:${s.added / 3}%"></i></div>加水上限 300 g</div>${button('verify', '称量完成，验算', Check, 'pa-primary', s.added ? '' : 'disabled')}${button('hint', '查看计算提示', Lightbulb, 'pa-minor')}`
    } else if (isFlight()) {
      body.innerHTML = `<h2>${s.landed ? '读尺，计算初速度' : '设置发射条件'}</h2>${s.landed ? `<div class="pa-review-time"><label class="pa-range">慢放回看 <b id="paSlice">${Math.round(s.playback * 100)}%</b><input id="paScrub" aria-label="观察飞行进度" type="range" min="0" max="100" step="1" value="${Math.round(s.playback * 100)}"></label>${button('land', '看落点', null, 'pa-minor')}</div><label class="pa-range">水平距离 <b id="paReading">${s.position.toFixed(2)} m</b><input id="paRuler" aria-label="水平读数" type="range" min="0" max="4" step="0.01" value="${s.position}"></label><label class="pa-input">初速度 (m/s)<input id="paV" type="number" min="0" step="0.01" inputmode="decimal" placeholder="输入计算结果" value="${esc(s.estimate)}"></label>${button('verify', '提交测量结果', Check, 'pa-primary')}${button('retry', '重新发射', RotateCcw, 'pa-minor')}` : `<p>发射高度</p>${group(['1.00 m', '1.50 m', '2.00 m'], [1, 1.5, 2].indexOf(s.height), 'h')}<p>发射挡位</p>${group(['一挡', '二挡', '三挡'], s.setting, 'gear')}${button('fire', '同时释放两球', Play, 'pa-primary')}`}${button('hint', '查看测量提示', Lightbulb, 'pa-minor')}`
    } else {
      const full = s.atoms.length === 4
      body.innerHTML = `<h2>${full ? '测量 H–C–H 键角' : '选择原子，填入空位'}</h2>${full ? '<p>点选两个不同的氢原子。</p>' : group(['H　氢原子', 'O　氧原子'], s.selected === 'H' ? 0 : 1, 'element')}<div class="pa-sites">${[0, 1, 2, 3].map((i) => button('site' + i, (s.atoms.includes(i) ? 'H' : '空位 ') + (i + 1), null, '', `aria-pressed="${s.pair.includes(i)}"`)).join('')}</div><div class="pa-pair">${button('left', '左转', ChevronLeft)}${button('right', '右转', ChevronRight)}${button('undo', '撤销', Undo2, '', s.atoms.length ? '' : 'disabled')}</div>${full ? `<div class="pa-pair">${button('frame', s.frame ? '隐藏四面体' : '显示四面体', Eye, 'pa-minor')}${button('front', '正视键角', Scan, 'pa-minor', s.pair.length === 2 ? '' : 'disabled')}</div>` : ''}${button('verify', '验证结构与键角', Check, 'pa-primary', s.pair.length === 2 ? '' : 'disabled')}${button('hint', '查看搭建提示', Lightbulb, 'pa-minor')}`
    }
    note()
  }
  function render() {
    art()
    values()
    instructions()
  }
  function record(ok, detail) {
    if (!ok) s.mistakes++
    records.unshift({
      id,
      round: s.round,
      evidence: evidence(id, s),
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      guess: lesson.answers[s.prediction],
      correct: s.prediction === lesson.correct,
      ok,
      detail,
      mistakes: s.mistakes,
    })
    records.splice(100)
    save('v7-log', records)
    if (ok) {
      s.complete = true
      s.result = detail
      s.hint = ''
    } else {
      s.result = 'checked'
      s.hint = detail
    }
    render()
  }
  function verify() {
    if (s.complete || historyOpen || phase() !== 2) return
    if (isChem()) {
      const m = concentration(s.recipe, s.added),
        pct = rounded(m.percent) + '%'
      const text = `加水 ${s.added} g，${s.recipe.solute} ÷ ${m.total} × 100% ${Math.abs(rounded(m.percent) - m.percent) < 1e-9 ? '=' : '≈'} ${pct}。`
      record(
        !m.remaining,
        text +
          (m.remaining
            ? `目标 ${s.recipe.target}%，${m.remaining > 0 ? '还需加水 ' + m.remaining + ' g。' : '多加了 ' + -m.remaining + ' g。请撤销后用小剂量调整。'}`
            : `原液已有 ${100 - s.recipe.solute} g 水，现在共 ${m.water} g 水。`),
      )
    } else if (isFlight()) {
      if (s.playback !== 1) scrub(1)
      if (!s.estimate.trim() || !Number.isFinite(+s.estimate) || +s.estimate <= 0 || +s.estimate > 100)
        return warn('请填入大于 0 且不超过 100 m/s 的初速度。')
      const m = gradeLaunch(s.height, s.setting, s.position, +s.estimate)
      const text = `${s.height} m · ${s.setting + 1} 挡 · 读尺 ${s.position.toFixed(2)} m，计时 ${m.time.toFixed(3)} s。`
      record(
        m.passed,
        text +
          (!m.aligned
            ? `游标偏${m.offset > 0 ? '右' : '左'}，请对准球心，允许偏差 2.5 cm。`
            : `你填了 ${s.estimate} m/s，参考值 ${m.speed} m/s，误差 ${Math.abs(m.error).toFixed(1)}%。${m.passed ? '测量合格。' : Math.abs(m.error) <= 3.000001 ? '相对误差已在 3% 内。用游标读数除以时间，与填写值之差应不超过 0.08 m/s。' : '用水平距离除以时间，核对计算，目标误差不超过 3%。'}`),
      )
    } else if (s.pair.length === 2)
      record(true, `CH₄ · 连接四个氢原子，测得 H${s.pair[0] + 1}–C–H${s.pair[1] + 1} 键角约 ${angle()}。`)
  }
  function liquidFrame(t) {
    const total = stage.show(s, t) ?? 100 + s.added
    const scale = q('#paMass')
    if (!scale) return
    scale.textContent = total.toFixed(1) + ' g'
    const y = 406 - total * 0.64,
      tether = q('#paSampleLine')
    tether.querySelector('line').setAttribute('y1', y)
    tether.querySelector('circle').setAttribute('cy', y)
    const cells = frame.querySelectorAll('.pa-values strong')
    const mass = Number(total.toFixed(1)),
      water = Number((mass - 100).toFixed(1))
    cells[0].firstChild.nodeValue = String(water)
    cells[1].firstChild.nodeValue = String(mass)
    const gauge = q('.pa-gauge')
    if (gauge) {
      gauge.firstChild.style.width = water / 3 + '%'
      gauge.parentElement.firstChild.textContent =
        (t < 1 ? '第 ' + s.steps.length + ' 次加水中' : '已加水 ' + s.steps.length + ' 次') +
        '　·　共 ' +
        water +
        ' g'
    }
  }
  function add() {
    if (s.added + s.dose > 300) return warn('这次加水会超过上限，请减小剂量或先验算。')
    s.added += s.dose
    s.steps.push(s.dose)
    s.result = ''
    render()
    revealApparatus()
    if (!reduced.matches && q('.pa-scene').dataset.model === 'dilute') {
      const start = performance.now()
      function pour(now) {
        const t = clamp((now - start) / 1020, 0, 1)
        liquidFrame(t)
        pourFrame = t < 1 ? requestAnimationFrame(pour) : 0
      }
      pour(start)
    } else if (!reduced.matches) {
      const bottle = q('[data-part=bottle]')
      bottle.style.transformOrigin = '149px 192px'
      const cap = q('#paCap')
      const opening = cap.animate(
        [{ opacity: 1 }, { opacity: 0, offset: 0.16 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }],
        { duration: 850 },
      )
      const stream = q('#paStream').animate(
        [
          { opacity: 0 },
          { opacity: 0, offset: 0.42 },
          { opacity: 0.9, offset: 0.49 },
          { opacity: 0.9, offset: 0.67 },
          { opacity: 0, offset: 0.74 },
          { opacity: 0 },
        ],
        { duration: 850 },
      )
      const tilt = bottle.animate(
        [
          { transform: 'none' },
          { transform: 'translate(242px,-128px) rotate(103deg)', offset: 0.46 },
          { transform: 'translate(242px,-128px) rotate(103deg)', offset: 0.66 },
          { transform: 'none' },
        ],
        { duration: 850, easing: 'ease-in-out' },
      )
      const fluid = q('#paFluid').animate([{ opacity: 0.78 }, { opacity: 1 }], {
        duration: 320,
        delay: 375,
      })
      pouring = [opening, stream, tilt, fluid]
      tilt.onfinish = () => {
        if (pouring?.includes(tilt)) pouring = null
      }
    }
  }
  function site(i, element = s.selected) {
    if (s.atoms.length === 4) {
      s.pair = s.pair.includes(i) ? s.pair.filter((n) => n !== i) : [...s.pair.slice(-1), i]
    } else if (s.atoms.includes(i)) return warn('这个位置已经连接了氢原子，请选一个空位。')
    else if (element !== 'H') return warn('氧原子不能组成甲烷。看看 CH₄ 里的 H，换成氢原子试试。', true)
    else s.atoms.push(i)
    render()
    revealApparatus()
  }
  function revealApparatus() {
    const board = q('.pa-board')
    const top = q('.pa-top').getBoundingClientRect().bottom
    const rect = board.getBoundingClientRect()
    if (rect.top < top || rect.bottom > frame.clientHeight || (innerWidth < 901 && rect.top > top + 13)) {
      frame.scrollTop += rect.top - top - 8
    }
  }
  function fire() {
    revealApparatus()
    const visual = q('.pa-scene'),
      duration = reduced.matches ? 0 : flight(s.height, s.setting).time * 3800
    for (const b of q('.pa-body').querySelectorAll('button')) b.disabled = true
    q('[data-pr=fire]').textContent = '观察两球…'
    let elapsed = 0,
      previous = null
    function animate(t) {
      // A hidden tab can skip many seconds between animation frames.
      if (previous !== null) elapsed += clamp(t - previous, 0, 90)
      previous = t
      const p = duration ? clamp(elapsed / duration, 0, 1) : 1
      renderFlight(visual, s, p)
      stage?.show(s, p)
      if (p < 1) raf = requestAnimationFrame(animate)
      else {
        raf = 0
        s.landed = true
        s.playback = 1
        stage?.show(s, 1)
        renderFlight(visual, s, 1)
        visual.firstElementChild.setAttribute('aria-disabled', 'false')
        values()
        instructions()
      }
    }
    raf = requestAnimationFrame(animate)
  }
  function showLog() {
    board?.close(false)
    clearDrag()
    clearReplay()
    if (raf) {
      stop()
      render()
    }
    stopPour()
    historyOpen = true
    q('[data-pr=log]').setAttribute('aria-pressed', 'true')
    frame.dataset.course = id
    const log = q('.pa-log')
    log.hidden = false
    // SVG gradient IDs are document-wide, so only one apparatus can be mounted.
    q('.pa-wrap').hidden = true
    stage?.dispose()
    stage = null
    q('.pa-wrap .pa-scene').replaceChildren()
    log.innerHTML =
      `<div class="pa-logtop">${button('resume', '回到实验', ArrowLeft)}<h2>实操记录</h2><div>${button('report', '实验报告', BookOpen, '', records.length ? '' : 'disabled')}${button('csv', '导出 CSV', Download, '', records.length ? '' : 'disabled')}</div></div><div class="pa-total">${summary(
        records,
      )
        .map(([text, v]) => value(text, v))
        .join('')}</div><p>按提交时间倒序保留本机最近 100 条记录。答错后再验证，可以对照两次操作。</p>` +
      (records
        .map(
          (r, i) =>
            `<div class="pa-row"><span class="${r.ok ? 'ok' : ''}">${r.ok ? '通过' : '待修正'}</span><div><b>${esc(topics[r.id].name)}</b>　${esc(r.time)}<p>${esc(r.detail)}</p><small>预测　${esc(r.guess)}　·　${r.correct ? '正确' : '有偏差'}　·　累计操作或验证失误 ${esc(r.mistakes)} 次</small></div>${recover(r) ? `<div class="pa-rowtools">${button('replay' + i, '过程回放', Play)}${button('restore' + i, '还原现场', RotateCcw)}</div>` : ''}</div>`,
        )
        .join('') || '<div class="pa-empty">还没有记录。完成一次实验验证后，这里会留下读数和反馈。</div>')
    q('[data-pr=resume]').focus()
    frame.scrollTop = 0
  }
  function csv() {
    const rows = records.map((r) => [
      r.time,
      topics[r.id].name,
      r.guess,
      r.correct ? '正确' : '有偏差',
      r.ok ? '通过' : '待修正',
      r.mistakes,
      r.detail,
    ])
    const quote = (v) =>
      '"' +
      String(v)
        .replace(/^([\s]*[=+@-])/, "'$1")
        .replaceAll('"', '""') +
      '"'
    downloadText(
      '\ufeff' +
        [['时间', '课题', '预测', '预测结果', '操作结果', '失误次数', '数据与反馈'], ...rows]
          .map((r) => r.map(quote).join(','))
          .join('\r\n'),
      '星穹课堂-实操记录.csv',
      'text/csv',
    )
  }
  function resume() {
    clearReplay()
    historyOpen = false
    q('[data-pr=log]').setAttribute('aria-pressed', 'false')
    q('.pa-log').hidden = true
    q('.pa-log').replaceChildren()
    q('.pa-wrap').hidden = false
    art()
    q('[data-pr=log]').focus()
  }
  function taskPanel(on=!frame.classList.contains('pd-guide-open')) {
    frame.classList.toggle('pd-guide-open',on)
    const b=q('[data-pr=task-panel]')
    b.setAttribute('aria-pressed',String(on));b.textContent=on?'收起任务':'操作任务'
  }
  function expand() {
    taskPanel(false)
    const on = frame.classList.toggle('pa-expanded')
    const b = q('[data-pr=expand]')
    b.innerHTML = icon(on ? Minimize : Scan) + (on ? '退出授课' : '大屏授课')
    b.setAttribute('aria-pressed', String(on))
    b.title = on ? '还原视图 (Esc)' : '放大器材'
    frame.scrollTop = 0
  }
  function change(action) {
    if (action === 'back') {
      close()
      return
    }
    if (action === 'studio') {
      close()
      if (!isStudio()) openStudio(id)
      return
    }
    if (action === 'learn') {
      close()
      classroom(id, isChem() ? s.recipe.scene : isFlight() ? 1 : 2)
      return
    }
    if (action === 'log') return historyOpen && !disposeReplay ? resume() : showLog()
    if (action === 'resume') return resume()
    if (action === 'csv') return csv()
    if (action === 'report') return report(records, topics)
    if (action.startsWith('replay')) {
      const row = records[Number(action.slice(6))]
      frame.dataset.course = row.id
      disposeReplay = replay(
        q('.pa-log'),
        row,
        topics[row.id].name,
        button,
        { icon, play: Play, pause: Pause, back: ArrowLeft },
        showLog,
      )
      return
    }
    if (action.startsWith('restore')) {
      const row = records[Number(action.slice(7))],
        snapshot = recover(row)
      if (!snapshot) return
      const state = Object.assign(init(), snapshot, {
        hint: '已还原这次提交。可以修改条件后重新验证。',
        prediction: Math.max(0, topics[row.id].answers.indexOf(row.guess)),
        mistakes: Number(row.mistakes) || 0,
      })
      if (!row.ok && typeof row.round === 'string') state.round = row.round
      states.set(row.id === 'dilute' ? row.id + state.index : row.id, state)
      select(row.id, state.recipe.scene)
      return
    }
    if (action === 'task-panel') return taskPanel()
    if (action === 'expand') return expand()
    if (action === 'sample' && isChem() && !historyOpen) {
      s.whole = !s.whole
      art()
      q('.pa-help').classList.remove('warning')
      q('.pa-help span').textContent = s.whole
        ? `这里观察整杯。只加水时，杯中溶质仍是 ${s.recipe.solute} g。`
        : '每次都观察 100 g 均匀溶液。加水越多，这份样品里的溶质越少。'
      return
    }
    if (action.startsWith('go-')) {
      select(action.slice(3))
      q('.pa-tabs [aria-pressed="true"]').focus({ preventScroll: true })
      return
    }
    if (['reset', 'again'].includes(action)) {
      stop()
      const next = action === 'again',
        index = isChem() && next ? (s.index + 1) % recipes.length : s.index,
        setting = s.setting
      const k = isChem() ? id + index : id
      s = init(index)
      if (next && isFlight()) s.setting = (setting + 1) % 3
      states.set(k, s)
      select(id, recipes[index].scene)
      return
    }
    if (raf || s.complete) return
    const n = Number(action.slice(-1))
    s.hint = ''
    if (action.startsWith('pick')) {
      s.pick = n
      for (const option of frame.querySelectorAll('.pa-predict button'))
        option.setAttribute('aria-pressed', String(option.dataset.pr === action))
      q('[data-pr=begin]').disabled = false
      note()
      return
    }
    if (action === 'begin') {
      s.prediction = s.pick
      render()
      revealApparatus()
      return
    }
    if (action === 'hint') return warn(hints[id])
    if (action === 'verify') return verify()
    if (action === 'add') return add()
    if (action === 'fire') return fire()
    if (action === 'land') {
      scrub(1)
      revealApparatus()
      return
    }
    if (action === 'retry') {
      s.playback = 1
      s.landed = false
      s.estimate = ''
      s.position = 1
      s.round = init().round
      s.mistakes = 0
    }
    if (action === 'undo') {
      if (isChem()) {
        s.added -= s.steps.pop() || 0
        s.result = ''
      } else if (s.pair.length) s.pair.pop()
      else s.atoms.pop()
    }
    if (action.startsWith('dose')) s.dose = [1, 10, 50][n]
    if (/^h\d$/.test(action)) s.height = [1, 1.5, 2][n]
    if (action.startsWith('gear')) s.setting = n
    if (action.startsWith('element')) s.selected = n ? 'O' : 'H'
    if (action === 'left' || action === 'right') {
      s.yaw += action === 'left' ? -0.35 : 0.35
      rotateMethane(q('.pa-art'), s)
      stage?.show(s)
      note()
      return
    }
    if (action === 'front' && s.pair.length === 2) {
      Object.assign(s, faceBonds(s.pair, s.yaw, s.pitch))
      render()
      revealApparatus()
      q('.pa-help span').textContent = '两根选中的键已转到正面。另两个氢一前一后，拖动模型可以把它们分开。'
      return
    }
    if (action === 'frame') s.frame = !s.frame
    if (action.startsWith('site')) return site(n)
    render()
    if (action === 'undo' || action === 'frame') revealApparatus()
  }
  frame.onclick = (e) => {
    const b = e.target.closest('[data-pr]')
    if (!b || b.disabled) return
    const keyboard = e.detail === 0
    const key = b.dataset.pr
    change(key)
    if (keyboard && !b.isConnected && frame.open && !frame.contains(document.activeElement)) {
      const candidate =
        q(`[data-pr="${key}"]:not(:disabled)`) ||
        q('.pa-body :is(input,button):not(:disabled)') ||
        q('[data-pr=back]')
      candidate?.focus({ preventScroll: true })
    }
  }
  function position(x) {
    const next = clamp(rounded(x), 0, 4)
    if (s.playback !== 1) scrub(1)
    if (next === s.position) return
    s.position = next
    stage?.show(s, 1)
    flightLens(q('.pa-scene'), s)
    q('#paRuler').value = s.position
    q('#paReading').textContent = s.position.toFixed(2) + ' m'
    q('#paCursor').setAttribute('transform', `translate(${153 + s.position * 175} 0)`)
    q('.pa-values > div:nth-child(3) strong').firstChild.nodeValue = s.position.toFixed(2)
    if (s.hint) {
      s.hint = ''
      note()
    }
  }
  function scrub(t) {
    s.playback = t
    q('#paScrub').value = Math.round(t * 100)
    q('#paSlice').textContent = Math.round(t * 100) + '%'
    renderFlight(q('.pa-scene'), s, t)
    stage?.show(s, t)
    q('#paCursor').setAttribute('visibility', t === 1 ? 'visible' : 'hidden')
    q('.pa-values > div:nth-child(2) small').textContent = t === 1 ? '飞行时间' : '落地用时'
    q('.pa-help').classList.remove('warning')
    q('.pa-help span').textContent =
      t === 1
        ? hintText()
        : `此刻两球都下落了 ${(s.height * t * t).toFixed(3)} m。拖动时间轴比较高度，点「看落点」继续测量。`
  }
  frame.oninput = (e) => {
    if (e.target.id === 'paScrub') scrub(+e.target.value / 100)
    if (e.target.id === 'paRuler') position(+e.target.value)
    if (e.target.id === 'paV') {
      s.estimate = e.target.value
      if (s.hint) {
        s.hint = ''
        note()
      }
    }
  }
  frame.onkeydown = (e) => {
    if (e.isComposing) return
    if (e.key === 'Escape') {
      // Handle consecutive escapes explicitly. Native dialog cancellation can
      // become non-cancelable after a previous Escape, bypassing inner views.
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) back()
      return
    }
    if (e.key === 'Enter' && e.target.id === 'paV') {
      e.preventDefault()
      verify()
    }
  }
  const point = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      drag?.matrix ?? q('.pa-art').getScreenCTM().inverse(),
    )
    return [p.x, p.y]
  }
  function clearDrag() {
    if (!drag) return
    const { node, pointer, part } = drag
    if (dragFrame) {
      cancelAnimationFrame(dragFrame)
      dragFrame = 0
    }
    drag = null
    if (node && !isFlight()) {
      node.removeAttribute('transform')
      node.style.opacity = ''
      stage?.move(part, 0, 0)
    }
    if (frame.hasPointerCapture(pointer)) frame.releasePointerCapture(pointer)
  }
  frame.onpointerdown = (e) => {
    if (!historyOpen && isChem() && e.isPrimary && e.button === 0 && e.target.closest('[data-part=sample]'))
      return change('sample')
    if (!e.isPrimary || e.button !== 0 || !e.target.closest('.pa-art') || historyOpen || raf || s.complete)
      return
    const node = e.target.closest('[data-part]'),
      part = node?.dataset.part,
      site = e.target.closest('[data-site]')?.dataset.site
    if (s.prediction === null) {
      if (node || site != null) warn('先在预测区选择一项，点「开始实验」后再动手。')
      return
    }
    if ((isChem() && part !== 'bottle') || (isFlight() && !s.landed && part !== 'height')) return
    stopPour()
    const [x, y] = point(e)
    drag = {
      node,
      part,
      site,
      x,
      y,
      pointer: e.pointerId,
      origin: s.position,
      yaw: s.yaw,
      pitch: s.pitch,
      moved: false,
      matrix: q('.pa-art').getScreenCTM().inverse(),
    }
    frame.setPointerCapture(e.pointerId)
    if (s.hint) {
      s.hint = ''
      note()
    }
    e.preventDefault()
  }
  function move(x, y) {
    const dx = x - drag.x,
      dy = y - drag.y
    drag.moved ||= Math.hypot(dx, dy) > 6
    if (isFlight() && !s.landed) {
      const h = clamp(Math.round((396 - y) / 87.5) / 2, 1, 2)
      if (drag.moved && h !== s.height) {
        s.height = h
        render()
      }
    } else if (isFlight()) position(drag.part === 'lens' ? drag.origin - dx / 700 : (x - 153) / 175)
    else if (drag.node) {
      drag.node.setAttribute('transform', `translate(${dx} ${dy})`)
      drag.node.style.opacity = '.81'
      stage?.move(drag.part, dx, dy)
    } else if (drag.moved) {
      s.yaw = drag.yaw + dx * 0.009
      s.pitch = drag.pitch + dy * 0.009
      rotateMethane(q('.pa-art'), s)
      stage?.show(s)
    }
  }
  frame.onpointermove = (e) => {
    if (!drag || drag.pointer !== e.pointerId) return
    drag.latest = point(e)
    if (!dragFrame)
      dragFrame = requestAnimationFrame(() => {
        dragFrame = 0
        if (drag) move(...drag.latest)
      })
  }
  frame.onpointerup = (e) => {
    if (!drag || drag.pointer !== e.pointerId) return
    const [x, y] = point(e)
    move(x, y)
    const { part, site: idx, moved } = drag
    clearDrag()
    if (isChem())
      return !moved || (x >= 318 && x <= 641 && y >= 45 && y < 411)
        ? add()
        : warn('把纯水瓶拖进烧杯区域后再松手。')
    if (isFlight()) return
    if (part) {
      if (!moved) {
        s.selected = part
        stage?.show(s)
        instructions()
        return
      }
      const p = project(s.yaw, s.pitch)
        .sort((a, b) => b.z - a.z)
        .find((n) => Math.hypot(n.x - x, n.y - y) < n.r + 22)
      if (!p) return warn('请把原子拖到编号圆圈内。')
      if (s.atoms.length === 4) return warn('四个位置已满，点选两个氢原子测角。')
      site(p.i, part)
    } else if (idx != null && !moved) site(+idx)
  }
  frame.onpointercancel = frame.onlostpointercapture = (e) => {
    if (drag?.pointer === e.pointerId) clearDrag()
  }
  window.addEventListener('resize', clearDrag)
  frame.addEventListener('scroll', clearDrag, { passive: true })
  function back() {
    if(board?.escape())return
    if (drag) clearDrag()
    else if (disposeReplay) showLog()
    else if (historyOpen) resume()
    else if (frame.classList.contains('pd-guide-open')) taskPanel(false)
    else if (frame.classList.contains('pa-expanded')) expand()
    else close()
  }
  frame.oncancel = (e) => {
    if (!e.cancelable) return close()
    e.preventDefault()
    back()
  }
  return {
    open,
    present(which){open(which);if(!frame.classList.contains('pa-expanded'))expand();return frame},
    openLog: () => {
      open()
      showLog()
    },
    close,
    visible: () => frame.open,
  }
}

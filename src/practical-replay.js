import { practicalStage } from './practical-stage.js'
import { bondAngle, concentration, flight } from './practical-model.js'
import { liquidArt, launchArt, methaneArt, renderFlight } from './practical-art.js'
import { recover } from './practical-record.js'
import { esc } from './offline.js'

// Reconstruct discrete operations or sample the physical time axis. Never write to the active lesson.
export function replay(host, row, title, button, icons, close) {
  const s = recover(row)
  if (!s) return
  const chem = row.id === 'dilute',
    ball = row.id === 'projectile'
  const frames = chem ? s.steps.length : ball ? 100 : 5
  let step = 0,
    playing = false,
    raf = 0
  const count = chem ? '次加水' : ball ? '%' : '步'
  const trajectory = ball ? flight(s.height, s.setting) : null
  const totals = [0]
  if (chem) for (const dose of s.steps) totals.push(totals.at(-1) + dose)
  host.innerHTML = `<div class="pa-logtop">${button('endReplay', '返回记录', icons.back)}<h2>${esc(title)} · 过程回放</h2><small>${esc(row.time)}</small></div>
    <div class="pa-replay"><div class="pa-visual"><div class="pa-scene"></div></div>
    <div class="pa-readback"><b></b><span></span></div>
    <div class="pa-timeline">${button('playRecord', '播放', icons.play)}${button('previousRecord', '上一步', null)}<input type="range" min="0" max="${frames}" value="0" step="1" aria-label="回放进度">${button('nextRecord', '下一步', null)}</div></div>
    <div class="pa-evidence"><strong>当时的预测　${esc(row.guess)}</strong><p>${esc(row.detail)}</p><p>${chem ? '按当时的加水顺序还原，每次加水为一步。' : ball ? '按当时的高度与挡位计算两球运动，每一步为飞行时间的 1%。' : '按连接顺序展示原子，最后一步展示当时测量的两根键。'}回放不改动课堂和记录。</p></div>`
  const el = (x) => host.querySelector(x),
    act = (x) => el(`[data-pr=${x}]`),
    art = el('.pa-scene'),
    seek = el('input'),
    stage = practicalStage(art, row.id)
  if (chem)
    el('.pa-visual').style.background =
      `linear-gradient(110deg,#eefaff12,#a4cbe428),url("${window.media?.['daylab.webp'] || './covers/daylab.webp'}") center/cover no-repeat`
  if (ball) art.innerHTML = launchArt(s)
  function show(n) {
    step = Math.min(frames, Math.max(0, n))
    seek.value = step
    el('.pa-readback b').textContent = `${step} / ${frames} ${count}`
    let text = ''
    if (chem) {
      const added = totals[step],
        m = concentration(s.recipe, added)
      const solution = { ...s, added, dose: s.steps[Math.max(0, step - 1)] }
      art.innerHTML = liquidArt(solution)
      stage?.show(solution)
      text = `${step ? '本次加 ' + s.steps[step - 1] + ' g' : '初始原液'}　·　共加 ${added} g　·　质量分数 ${m.percent.toFixed(2)}%`
    } else if (ball) {
      renderFlight(art, s, step / 100)
      stage?.show(s, step / 100)
      const t = (trajectory.time * step) / 100
      text = `${t.toFixed(3)} s　·　水平 ${(t * trajectory.speed).toFixed(3)} m　·　两球下落 ${(4.905 * t * t).toFixed(3)} m`
    } else {
      const model = {
        ...s,
        atoms: s.atoms.slice(0, step),
        pair: step === 5 ? s.pair : [],
      }
      art.innerHTML = methaneArt(model)
      stage?.show(model)
      text =
        step === 5
          ? '量取两键夹角 ' + bondAngle(...s.pair).toFixed(2) + '°'
          : step === 0
            ? '从一个碳原子开始'
            : `在 ${s.atoms[step - 1] + 1} 号位置连接氢原子`
    }
    el('.pa-readback span').textContent = text
    act('previousRecord').disabled = step === 0
    act('nextRecord').disabled = step === frames
  }
  function pause() {
    playing = false
    cancelAnimationFrame(raf)
    act('playRecord').innerHTML = buttonIcon(false)
  }
  const buttonIcon = (on) =>
    icons.icon(on ? icons.pause : icons.play) + (on ? '暂停' : step === frames ? '重播' : '播放')
  function play() {
    if (playing) return pause()
    if (step === frames) show(0)
    playing = true
    act('playRecord').innerHTML = buttonIcon(true)
    const at = performance.now(),
      base = step,
      ms = ball ? 37 : Math.min(930, 15000 / frames)
    function tick(t) {
      if (!playing) return
      const next = Math.floor((t - at) / ms) + base
      if (next > step) show(next)
      if (step === frames) pause()
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }
  seek.oninput = () => {
    show(+seek.value)
    pause()
  }
  host.onclick = (e) => {
    const button = e.target.closest('button')
    if (!button) return
    e.stopPropagation()
    const a = button.dataset.pr
    if (a === 'endReplay') return close()
    if (a === 'playRecord') return play()
    if (a === 'previousRecord' || a === 'nextRecord') {
      show(step + (a === 'nextRecord' ? 1 : -1))
      pause()
    }
  }
  const hidden = () => {
    if (document.hidden) pause()
  }
  document.addEventListener('visibilitychange', hidden)
  show(0)
  act('endReplay').focus()
  host.closest('dialog').scrollTop = 0
  return () => {
    pause()
    stage?.dispose()
    host.onclick = null
    document.removeEventListener('visibilitychange', hidden)
  }
}

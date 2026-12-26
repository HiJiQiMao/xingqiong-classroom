import {stationDisplay} from './podium/station-display.js'
import { stations, initialValues, solve, fixed } from './physics3.js'
// The same model and physical quantities as the full studio. This dialog owns only the current run.
export function attachRig(id, pause) {
  const d = stations[id],
    v = initialValues(id),
    dialog = document.createElement('dialog')
  const pose = {
    rx: id === 'bend' ? 0.08 : id === 'planets' ? 0.31 : 0.22,
    ry: id === 'planets' ? 0 : -0.22,
    zoom: 1,
  }
  const launch = document.getElementById('rig')
  launch.hidden = false
  launch.textContent = '3D · ' + d.name
  dialog.id = 'device'
  dialog.className = 'paperScene'
  dialog.innerHTML = `<div class="dHead"><strong>${d.name}</strong><button id="leaveRig">返回单课 ×</button></div><div class="dLayout"><div class="dMain"><div id="model"></div><div class="bar"><button id="startRig">${d.launch}</button><input type="range" id="track" min="0" max="1000" value="0" aria-label="实验回放"><button id="center">正视</button></div></div><aside><small>三维探究</small><h3>${d.heading}</h3><p>${d.handle}</p>${d.variables.map(([key, label, range, , unit]) => `<label class="dField">${label}<output id="out-${key}"></output>${key === 'g' ? `<select aria-label="${label}" id="param-${key}">${range.map(([name, n]) => `<option value="${n}">${name}</option>`).join('')}</select>` : `<input id="param-${key}" type="range" aria-label="${label}" min="${range[0]}" max="${range[1]}" step="${range[2]}">`}</label>`).join('')}<div id="rigRead"></div><p>${d.missions[2]}</p><button id="selfCheck">检验挑战</button><p id="rigHint" role="status"></p><details><summary>观察提示与模型条件</summary><p>${d.equation}</p><p>${d.insight}</p><p>${d.assume}</p></details></aside></div>`
  document.body.append(dialog)
  const $ = (sel) => dialog.querySelector('#' + sel)
  let model,
    p = 0,
    raf = 0,
    rebuild = 0,
    previous = 0,
    measurement
  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
    previous = 0
    $('startRig').textContent = p >= 1 ? '再试一次' : p ? '继续' : d.launch
  }
  function show() {
    model.render(p, true)
    $('track').value = Math.round(p * 1000)
  }
  function build() {
    cancelAnimationFrame(rebuild)
    rebuild = 0
    measurement = solve(id, v)
    model.build(id, v, pose, p, true)
    $('track').value = p * 1000
    for (const [k, , , , unit] of d.variables) {
      $('param-' + k).value = v[k]
      $('out-' + k).textContent = v[k] + ' ' + unit
    }
    $('rigRead').textContent =
      `${d.label}　${fixed(measurement.a, 3)} ${d.unit}\n${d.other}　${fixed(measurement.b, 3)} ${d.otherUnit}`
  }
  function change(key, value) {
    v[key] = value
    p = 0
    stop()
    $('rigHint').textContent = ''
    if (!rebuild) rebuild = requestAnimationFrame(build)
  }
  for (const [key] of d.variables) $('param-' + key).oninput = (e) => change(key, +e.target.value)
  function run(now) {
    if (previous) p = Math.min(1, p + Math.min(100, now - previous) / 1000 / measurement.duration)
    previous = now
    show()
    if (p >= 1) stop()
    else raf = requestAnimationFrame(run)
  }
  $('startRig').onclick = () => {
    if (raf) return stop()
    if (p >= 1) p = 0
    raf = requestAnimationFrame(run)
    $('startRig').textContent = '暂停'
  }
  $('track').oninput = (e) => {
    p = Number(e.target.value) / 1000
    stop()
    show()
  }
  $('center').onclick = () => {
    Object.assign(pose, { rx: 0, ry: 0, zoom: 1 })
    show()
  }
  $('selfCheck').onclick = () => {
    const r = solve(id, v)
    $('rigHint').textContent = d.ok(v, r.a, r.b) ? '✓ 挑战完成。' + d.insight : d.hint
  }
  $('leaveRig').onclick = () => dialog.close()
  dialog.onclose = () => {
    stop();cancelAnimationFrame(rebuild);rebuild=0;model?.dispose();model=null
  }
  function describe(){
    $('center').hidden=model.flat
    $('aside small').textContent=model.flat?'动态图解':'三维探究'
    $('aside p').textContent=model.flat?'使用参数和时间轴观察变化':d.handle
  }
  launch.onclick = () => {
    pause()
    dialog.showModal()
    try {
      model ??= stationDisplay($('model'), change, () => {},null,describe)
      describe()
      build()
    } catch {
      dialog.close()
      launch.disabled = true
      launch.textContent = '需要 WebGL 2'
    }
  }
  if (location.hash === '#rig' || JSON.parse(document.getElementById('lesson').textContent).showRig)
    launch.click()
}

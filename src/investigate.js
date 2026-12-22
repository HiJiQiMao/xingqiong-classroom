import { stations, solve, fixed, planets, csv, observation, evaluate, analysis } from './physics3.js'
const escape = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function sweep(id, v, key) {
  const d = stations[id],
    def = d.variables.find(([k]) => k === key)
  if (!def || key === 'g') throw new Error('请选择一个连续变量')
  const [min, max, step] = def[2],
    count = Math.round((max - min) / step)
  return Array.from({ length: count + 1 }, (_, j) =>
    observation(id, { ...v, [key]: +(min + j * step).toFixed(4) }, ''),
  )
}
function file(download, raw, type, name) {
  const url = URL.createObjectURL(new Blob([raw], { type: type + ';charset=utf-8' }))
  download(url, name)
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
export function openScan({ popup, showInfo, id, v, apply, download }) {
  const d = stations[id],
    defs = d.variables.filter(([k]) => k !== 'g')
  const defaultKey = id === 'bend' ? 'n' : d.change
  showInfo(
    `${d.name} · 变量扫描`,
    `<div class="sweep"><div class="sweepHead"><label>改变<select id="sweepX">${defs.map(([k, name]) => `<option value="${k}" ${k === defaultKey ? 'selected' : ''}>${name}</option>`).join('')}</select></label><label>观察<select id="sweepY"><option value="a">${d.label}</option><option value="b">${d.other}</option></select></label><span id="sampleCount"></span></div>
 <p class="sweepConditions"></p><div class="scanChart"></div><input type="range" aria-label="选择模拟点" min="0" id="probe"><div class="probeValues"></div><p class="sweepInsight"></p><div class="sheetActions"><button id="saveScan" class="outlined">导出扫描 CSV</button><button class="labPrimary" id="applyScan">用选中条件做实验</button></div></div>`,
  )
  const q = (sel) => popup.querySelector(sel),
    slider = q('#probe')
  let data, key, mode, field
  function update() {
    key = q('#sweepX').value
    mode = q('#sweepY').value
    data = sweep(id, v, key)
    field = defs.find(([k]) => k === key)
    q('#sampleCount').textContent = `${data.length} 个模拟点`
    q('.sweepConditions').textContent =
      '固定条件　' +
      d.variables
        .filter(([k]) => k !== key)
        .map(([k, name, , , u]) => (k === 'g' ? planets[v.g].name : `${name} ${v[k]} ${u}`))
        .join('　·　')
    slider.max = data.length - 1
    slider.value = data.findIndex((row) => row.v[key] === v[key])
    plot()
  }
  function plot() {
    const values = data.map((r) => r[mode]),
      min = Math.min(...values),
      max = Math.max(...values),
      gap = Math.max((max - min) * 0.12, max * 0.05, 0.005),
      bottom = Math.max(0, min - gap),
      top = max + gap
    const x = (i) => 80 + (i / (values.length - 1)) * 604,
      y = (a) => 222 - ((a - bottom) / (top - bottom)) * 174,
      idx = +slider.value,
      r = data[idx]
    const points = values.map((a, i) => [x(i), y(a)].join(',')).join(' '),
      pretty = (n) => fixed(n, max < 2 ? 3 : 2)
    const h = mode === 'a' ? d.label : d.other,
      unit = mode === 'a' ? d.unit : d.otherUnit
    q('.scanChart').innerHTML =
      `<svg viewBox="0 0 724 272" role="img" aria-label="${field[1]}与${h}的预测关系"><defs><linearGradient id="scanFill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#60d3ff" stop-opacity=".34"/><stop offset="1" stop-color="#5571fd" stop-opacity=".04"/></linearGradient></defs><text x="16" y="25">${h} (${unit})</text>${[0, 0.25, 0.5, 0.75, 1].map((a) => `<path d="M80 ${222 - a * 174}h604" stroke="#c9deff30" stroke-dasharray="4 4"/><text x="69" y="${227 - a * 174}" text-anchor="end">${pretty(bottom + a * (top - bottom))}</text>`).join('')}<polygon points="80,222 ${points} 684,222" fill="url(#scanFill)"/><polyline points="${points}" stroke="#6ce8f5" fill="none" stroke-width="3"/><path d="M${x(idx)} 43V222" stroke="#ffcd88" stroke-dasharray="4 4"/><circle cx="${x(idx)}" cy="${y(r[mode])}" r="11" fill="#ffb84b42"/><circle cx="${x(idx)}" cy="${y(r[mode])}" r="5" fill="#ffca80"/><text x="80" y="251">${field[2][0]}</text><text x="382" y="251" text-anchor="middle">${field[1]} ${field[4]}</text><text x="684" y="251" text-anchor="end">${field[2][1]}</text></svg>`
    slider.style.setProperty('--fill', (100 * idx) / (values.length - 1) + '%')
    q('.probeValues').innerHTML = [
      [field[1], r.v[key], field[4]],
      [d.label, pretty(r.a), d.unit],
      [d.other, pretty(r.b), d.otherUnit],
    ]
      .map(([n, a, u]) => `<div>${n}<b>${a} ${u}</b></div>`)
      .join('')
    q('.sweepInsight').textContent =
      `${field[1]}从 ${field[2][0]} 增至 ${field[2][1]} ${field[4]} 时，${h}${max - min < 1e-8 ? '保持不变' : `从 ${pretty(values[0])} 变为 ${pretty(values.at(-1))}`} ${unit}。拖动滑杆或点曲线选取条件。扫描只作模型预测，不计入实验任务。`
  }
  q('#sweepX').onchange = q('#sweepY').onchange = update
  slider.oninput = plot
  q('.scanChart').onclick = (e) => {
    const rect = q('.scanChart svg').getBoundingClientRect()
    slider.value = Math.round(
      ((((e.clientX - rect.left) * 724) / rect.width - 80) / 604) * (data.length - 1),
    )
    plot()
  }
  q('#saveScan').onclick = () =>
    file(download, csv(id, data), 'text/csv', d.name + '-' + field[1] + '-模型扫描.csv')
  q('#applyScan').onclick = () => apply(key, data[+slider.value].v[key])
  update()
}
export function reportHTML(id, rows, chart, note) {
  const d = stations[id],
    all = evaluate(id, rows),
    metrics = d.variables.map(([k, name, , , unit]) => `<th>${name} ${unit}</th>`).join('')
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d.name} · 实验报告</title><style>*{box-sizing:border-box}body{font:15px/1.65 'Microsoft YaHei',sans-serif;color:#142747;max-width:980px;margin:auto;padding:4vw}header{border-top:5px solid #536afa;padding-top:24px;color:#4754ba;letter-spacing:.1em}h1{margin:10px 0}h2{font-size:18px;margin:24px 0 6px}p{margin:8px 0}article{white-space:pre-wrap;overflow-wrap:anywhere}table{border-collapse:collapse;text-align:left;width:100%;font-size:13px}td,th{padding:7px 5px;border-bottom:1px solid #d0dcf1}th{color:#365185;background:#edf3ff}section{overflow:auto}.chartBlock{break-inside:avoid;color:white;padding:16px;background:#152646;border-radius:12px;print-color-adjust:exact}.chartBlock svg{fill:white;display:block;width:100%;max-height:240px}.chartBlock span{color:#61e8d0}.chartBlock em{color:#ffc972}tr{break-inside:avoid}footer{margin-top:25px;color:#567098;font-size:13px}@media print{body{padding:0}section{overflow:visible}table{font-size:10px}h2{break-after:avoid}}</style></head><body><header>星穹课堂 12.0　/　${new Date().toLocaleDateString('zh-CN')}　/　理想模型实验</header><h1>${d.name} · 实验报告</h1><b>${d.heading}</b><p>${d.equation}</p><p>${d.assume}</p><h2>探究进度　${all.filter(Boolean).length} / 3</h2>${d.missions.map((m, i) => `<div>${all[i] ? '✓ 已完成' : '○ 待完成'}　${m}</div>`).join('')}<h2>数据与对照　${rows.length} 轮</h2>${chart}<section><table><thead><tr><th>轮次</th>${metrics}<th>预估 ${d.unit}</th><th>${d.label} ${d.unit}</th><th>${d.other} ${d.otherUnit}</th><th>偏差</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td>${d.variables.map(([k]) => `<td>${Number(r.v[k])}</td>`).join('')}<td>${r.prediction ?? '—'}</td><td>${fixed(r.a, 3)}</td><td>${fixed(r.b, 3)}</td><td>${r.error === null ? '—' : fixed(r.error) + '%'}</td></tr>`).join('')}</tbody></table></section><h2>最近记录分析</h2><p>${analysis(id, rows)}</p><h2>我的结论</h2><article>${escape(note) || '____________________________________________'}</article><footer>模拟数据仅用于课堂探究。偏差按预估值与模型值的差除以模型值计算。</footer></body></html>`
}
export function openReport({ popup, showInfo, id, rows, chart, read, save, download }) {
  const key = 'v4-report-' + id,
    d = stations[id]
  showInfo(
    `${d.name} · 实验报告`,
    `<h3>${d.heading}</h3><div class="law">${analysis(id, rows)}</div><p>将导出本装置 ${rows.length} 轮数据、任务进度、模型说明、可用的对照图与下方结论。打开报告可以打印或另存为 PDF。</p><label for="conclusion">我的结论</label><textarea id="conclusion" maxlength="1600" placeholder="我改变了什么？有什么证据？还有什么疑问？"></textarea><p>结论自动保存在本机，导出前请检查内容。</p><div class="sheetActions"><button data-lab="backlog" class="outlined">返回记录</button><button class="labPrimary" id="downloadReport">保存离线报告</button></div>`,
  )
  const editor = popup.querySelector('#conclusion')
  editor.value = read(key, '')
  editor.oninput = () => save(key, editor.value)
  popup.querySelector('#downloadReport').onclick = () =>
    file(
      download,
      reportHTML(id, rows, chart, editor.value),
      'text/html',
      `星穹课堂-${d.name}-实验报告.html`,
    )
}

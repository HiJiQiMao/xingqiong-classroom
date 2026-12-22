import { esc, downloadText } from './offline.js'
import { recipes, flight } from './practical-model.js'

// Store only reproducible experimental conditions, never a DOM snapshot or a student's name.
export function evidence(id, s) {
  if (id === 'dilute') return { recipe: s.index, doses: s.steps.slice() }
  if (id === 'projectile')
    return { height: s.height, setting: s.setting, position: s.position, speed: Number(s.estimate) }
  return {
    atoms: s.atoms.slice(),
    pair: s.pair.slice(),
    yaw: s.yaw,
    pitch: s.pitch,
    frame: s.frame !== false,
  }
}
export function recover(row) {
  const v = row?.evidence
  if (!v) return null
  if (row.id === 'dilute') {
    if (
      !Number.isInteger(v.recipe) ||
      !recipes[v.recipe] ||
      !Array.isArray(v.doses) ||
      !v.doses.length ||
      v.doses.length > 300 ||
      v.doses.some((x) => ![1, 10, 50].includes(x))
    )
      return null
    const added = v.doses.reduce((a, b) => a + b, 0)
    if (added > 300) return null
    return {
      index: v.recipe,
      recipe: recipes[v.recipe],
      steps: v.doses.slice(),
      added,
      dose: v.doses.at(-1),
    }
  }
  if (row.id === 'projectile') {
    if (
      ![1, 1.5, 2].includes(v.height) ||
      ![0, 1, 2].includes(v.setting) ||
      !Number.isFinite(v.position) ||
      v.position < 0 ||
      v.position > 4 ||
      !Number.isFinite(v.speed) ||
      v.speed <= 0 ||
      v.speed > 100
    )
      return null
    return {
      height: v.height,
      setting: v.setting,
      position: v.position,
      landed: true,
      estimate: String(v.speed),
    }
  }
  const valid = (arr, n) =>
    Array.isArray(arr) &&
    arr.length === n &&
    new Set(arr).size === n &&
    arr.every((i) => [0, 1, 2, 3].includes(i))
  if (
    row.id !== 'molecules' ||
    !Number.isFinite(v.yaw) ||
    !Number.isFinite(v.pitch) ||
    !valid(v.atoms, 4) ||
    !valid(v.pair, 2)
  )
    return null
  return {
    atoms: v.atoms.slice(),
    pair: v.pair.slice(),
    yaw: v.yaw,
    pitch: v.pitch,
    frame: v.frame !== false,
  }
}
export function summary(records) {
  const submitted = records.length,
    passed = records.filter((r) => r.ok).length
  const rounds = new Map()
  for (const r of records) {
    if (!r.round) continue
    const round = rounds.get(r.round) ?? { ok: false, corrected: false }
    if (!r.ok && round.ok) round.corrected = true
    if (r.ok) round.ok = true
    rounds.set(r.round, round)
  }
  return [
    ['验证次数', submitted],
    ['通过次数', passed],
    ['纠正后通过的实验轮数', [...rounds.values()].filter((r) => r.corrected).length],
  ]
}
function breakdown(row) {
  const v = recover(row)
  if (!v) return ''
  if (row.id === 'dilute') {
    let sum = 0
    const n = v.steps.length
    const cells = v.steps.map((dose, i) => {
      sum += dose
      return [
        i + 1,
        '+' + dose + ' g',
        sum + ' g',
        100 + sum + ' g',
        ((v.recipe.solute * 100) / (100 + sum)).toFixed(2) + '%',
      ]
    })
    return (
      `<div>目标 ${v.recipe.target}%　·　${n} 次加水</div>` +
      table(
        ['步骤', '本次加水', '累计加水', '总质量', '质量分数'],
        n > 8 ? [...cells.slice(0, 3), ['…', '…', '…', '…', '…'], ...cells.slice(-4)] : cells,
      )
    )
  }
  if (row.id === 'projectile') {
    const ideal = flight(v.height, v.setting)
    return table(
      ['飞行时间', '尺上读数', '理论落点', '位置偏差', '填写的初速度'],
      [
        [
          ideal.time.toFixed(3) + ' s',
          v.position.toFixed(2) + ' m',
          ideal.range.toFixed(3) + ' m',
          ((v.position - ideal.range) * 100).toFixed(2) + ' cm',
          v.estimate + ' m/s',
        ],
      ],
    )
  }
  return `<div>连接顺序　${v.atoms.map((x) => 'H' + (x + 1)).join(' → ')}　·　测量 ${v.pair.map((x) => 'H' + (x + 1)).join('–C–')}</div>`
}
function table(head, rows) {
  return `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
export function makeReport(records, topics) {
  const metrics = summary(records)
    .map(([name, n]) => `<div>${name}<strong>${n}</strong></div>`)
    .join('')
  const content = records
    .map(
      (r, i) =>
        `<article><small>${records.length - i}　/　${esc(r.time)}</small><h2>${esc(topics[r.id].name)}　<span class="${r.ok ? 'pass' : 'review'}">${r.ok ? '通过' : '待修正'}</span></h2><p>预测　${esc(r.guess)}　·　${r.correct ? '正确' : '与结论不符'}</p><p>${esc(r.detail)}</p>${breakdown(r)}<p>${esc(topics[r.id].reason)}</p></article>`,
    )
    .join('')
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>星穹课堂 12.0 · 实操报告</title><style>*{box-sizing:border-box}body{margin:30px auto;max-width:950px;padding:0 16px;color:#344762;background:#f3f6fb;font:15px/1.65 system-ui,'Microsoft YaHei',sans-serif}h1,h2{color:#132745;margin:4px 0 10px}h2{font-size:21px}small{color:#57637a}article,section{background:white;border:1px solid #e0e6ed;padding:21px 25px;border-radius:18px;margin:16px 0;break-inside:avoid}section{display:flex;justify-content:space-around;text-align:center;gap:6px}strong{display:block;color:#0066d1;font-size:26px}p{margin:7px 0}.pass{color:#067451}.review{color:#ad5200}table{width:100%;border-collapse:collapse;font-size:14px;margin:14px 0}th,td{text-align:left;padding:6px;border-bottom:1px solid #dce6f3}th{color:#26558a;background:#eef6ff}@media(max-width:600px){body{padding:0 8px;font-size:13px}table{font-size:11px}th,td{padding:4px}article,section{padding:13px}}@media print{body{margin:0;background:white;padding:0}article{border-radius:0}}</style></head><body><small>星穹课堂 12.0　/　${esc(new Date().toLocaleDateString('zh-CN'))}</small><h1>动手实验报告</h1><p>本机最近 ${records.length} 次验证，按时间倒序。纠正次数按同一实验轮次中先出错再通过统计。实验结果来自理想化模型。</p><section>${metrics}</section>${content}</body></html>`
}
export const report = (records, topics) =>
  downloadText(makeReport(records, topics), '星穹课堂-动手实验报告.html')

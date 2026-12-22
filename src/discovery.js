import { courses } from './courses.js'
import { stations } from './physics3.js'
import { learning, profile } from './learning.js'
import { keyOf, getCourse, lesson } from './arena.js'
import { choices } from './questions.js'
import { esc } from './offline.js'

const tidy = (s) =>
  s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\s，。？、\-·]/g, '')
const entry = (c, index, rig) => {
  const scene = c.scenes[index],
    station = rig ? stations[c.id] : null
  const name = station?.name || scene.name,
    question = station?.heading || scene.question
  const type = rig ? '3D 探究' : c.instrument ? '实验台' : '3D 场景'
  const tags = [c.title, c.unit, c.subject, type, ...learning[c.id], station?.sub].filter(Boolean)
  const keywords = [
    ...new Set(
      [name, station?.sub, learning[c.id][1], ...learning[c.id][2].split(' ')]
        .filter((v) => v?.length > 1)
        .map(tidy),
    ),
  ]
  return {
    key: rig ? '@' + c.id : keyOf({ id: c.id, index }),
    id: c.id,
    course: c,
    index,
    rig,
    type,
    name,
    question,
    keywords,
    fields: [name, c.title, station?.sub || '', question, scene.guide, tags.join(' ')].map(tidy),
  }
}
export const entries = [
  ...Object.entries(stations).map(([id, s]) => entry(getCourse({ id }), s.focus, true)),
  ...courses.flatMap((c) => c.scenes.map((_, i) => entry(c, i, false))),
]
export const lookup = new Map(entries.map((x) => [x.key, x]))
export function findItems(q, recents = []) {
  const terms = q.trim().split(/\s+/).map(tidy).filter(Boolean)
  const scores = entries
    .map((x) => {
      let score = 0
      for (const t of terms) {
        const rank = x.fields.findIndex((f) => f.includes(t))
        if (rank < 0) return null
        score += [14, 9, 8, 6, 4, 2][rank] + (x.fields[rank] === t ? 10 : 0)
      }
      const recent = recents.indexOf(x.key)
      return { x, score: score + (recent < 0 ? 0 : (10 - recent) / 20) }
    })
    .filter(Boolean)
  return scores.sort((a, b) => b.score - a.score).map((t) => t.x)
}
export function suggest(text) {
  const contents = tidy(text.slice(0, 45000))
  return entries
    .map((x) => ({
      x,
      score: x.keywords.reduce((v, k) => v + (contents.includes(k) ? Math.min(k.length, 7) : 0), 0),
    }))
    .filter((o) => o.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((o) => o.x)
}
export function normalizeTitle(name) {
  // The input allows 38 UTF-16 units. Do not split an emoji at the boundary.
  return name.trim().slice(0, 38).replace(/[\uD800-\uDBFF]$/, '').trimEnd() || '我的课单'
}
export function cleanPlan(value) {
  if (
    !value ||
    typeof value.title !== 'string' ||
    !Array.isArray(value.rows) ||
    value.rows.length > 10 ||
    !value.rows.length
  )
    throw Error('课单必须包含 1 至 10 站')
  const seen = new Set()
  const rows = value.rows.map((r) => {
    if (
      typeof r?.id !== 'string' ||
      !Number.isInteger(r.index) ||
      !getCourse(r)?.scenes[r.index] ||
      seen.has(keyOf(r))
    )
      throw Error('课单中有无效或重复场景')
    seen.add(keyOf(r))
    return {
      id: r.id,
      index: r.index,
      ...(r.rig === true && stations[r.id]?.focus === r.index ? { rig: true } : {}),
    }
  })
  return { title: normalizeTitle(value.title), rows, live: false }
}
export function reviewPlan(mistakes, minutes) {
  const count = Math.min(10, Math.floor(minutes / 5))
  const rows = profile(courses, mistakes)
    .revisit.slice(0, count)
    .map(({ id, index }) => ({ id, index }))
  return rows.length ? { title: '错题回练 · ' + rows.length * 5 + ' 分钟', rows, live: false } : null
}
export function worksheet(plan, teacher) {
  const title = esc(plan.title) + (teacher ? ' · 教师讲解' : ' · 学生探究单')
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{max-width:780px;margin:32px auto;padding:0 5%;font:16px/1.65 'Microsoft YaHei',sans-serif;color:#15264a}small{letter-spacing:.12em;color:#3959ac}article{break-inside:avoid;padding:14px 0;border-top:1px solid #9babc9}h2{font-size:19px;margin:4px 0}p{margin:8px 0}.solution{color:#075a59}button{float:right;padding:8px 16px}@media print{button{display:none}body{margin:0;padding:0;font-size:12pt}}</style><button onclick="window.print()">打印</button><small>星穹课堂　/　${plan.rows.length} 站</small><h1>${title}</h1>${teacher ? '' : '<p>班级 __________　姓名 __________　日期 __________</p>'}${plan.rows
    .map((r, i) => {
      const s = lesson(r),
        opts = choices[r.id][r.index],
        shift = (i + r.index + 1) % 3
      return `<article><small>第 ${i + 1} 站　${getCourse(r).title}</small><h2>${s.name}</h2><p>${s.guide}</p><strong>${s.question}</strong><p>${opts.map((_, j) => 'ABC'[j] + '　' + esc(opts[(j + shift) % 3])).join('　　　')}</p>${teacher ? `<p class="solution">参考答案 ${'ABC'[(3 - shift) % 3]}　${s.answer}</p>` : '<p>我的预测 ____________________　观察结果 ____________________</p><p>我这样解释 __________________________________________________</p>'}</article>`
    })
    .join('')}</html>`
}

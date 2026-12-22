import { courses } from './courses.js'
import { stations, fixed } from './physics3.js'
import { chapters, settings, task, valueText } from './explore-model.js'

export const sources = {
  featured: '精品课',
  practice: '动手实验',
  rig: '三维实验',
  course: '基础课堂',
}
const practical = { dilute: '溶液稀释', projectile: '平抛测速', molecules: '搭建甲烷' }
const list = a => Array.isArray(a) ? a : []
const validTime = n => Number.isFinite(n) && n > 0 && n <= 8640000000000000 ? n : 0
const text = s => typeof s === 'string' ? s : ''
const pad = n => String(n).padStart(2, '0')

// Practical sessions before 10.0 store a localized wall clock, without a UTC offset.
function practiceTime(r) {
  if (validTime(r.at)) return r.at
  const parts = /^(\d{4})[./年-](\d{1,2})[./月-](\d{1,2})日?\s+(\d{1,2}):(\d{2}):(\d{2})$/.exec(text(r.time))
  if (!parts) return 0
  const [, y,m,d,h,min,sec] = parts.map(Number)
  const date = new Date(y,m-1,d,h,min,sec)
  return date.getMonth()+1===m && date.getDate()===d && h<24 && min<60 && sec<60 ? validTime(date.getTime()) : 0
}
export function recordTime(at) {
  if (!at) return ''
  const d = new Date(at)
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function attempts(rows, entries) {
  for (const r of list(entries)) {
    if (!Number.isInteger(r?.i) || !Number.isInteger(r.j) || typeof r.ok !== 'boolean') continue
    const ch = chapters[r.i], step = ch?.steps[r.j]
    if (!step || !Array.isArray(r.v) || r.v.length !== 4) continue
    const controls = settings(r.i,r.j)
    if (!controls.every(([,lo,hi],i)=>Number.isFinite(r.v[i]) && r.v[i]>=lo && r.v[i]<=hi)) continue
    const values = controls.map(([name,,,,unit],i)=>name+' '+valueText(r.v[i],unit))
    if (r.i===1 && r.j===3 && Number.isInteger(r.face) && r.face>0 && r.face<=6) values.push('所选面 '+r.face)
    rows.push({
      type:'featured', key:`featured:${r.i}:${r.j}`, at:validTime(r.at),
      title:ch.name, subtitle:`第 ${r.j+1} 步 · ${r.variant ? '变式' : '原题'}`,
      status:r.ok?'正确':'答错', result:r.ok?'pass':'miss',
      summary:step[0],
      details:[['验证任务',task(r.i,r.j,r.variant)],['提交参数',values.join('，')]]
    })
  }
}

function practice(rows,entries) {
  for (const r of list(entries)) {
    if (!Object.hasOwn(practical,r?.id) || !text(r.detail) || typeof r.ok!=='boolean') continue
    const details = [['操作结果',r.detail]]
    if (text(r.guess)) details.push(['实验前预测',r.guess])
    if (Number.isInteger(r.mistakes) && r.mistakes>=0) details.push(['本轮累计失误',r.mistakes+' 次'])
    rows.push({
      type:'practice', key:'practice:'+r.id, at:practiceTime(r),
      title:practical[r.id], subtitle:typeof r.correct==='boolean' ? (r.correct?'预测正确':'预测有偏差') : '实操验证',
      status:r.ok?'通过':'未通过', result:r.ok?'pass':'miss', summary:r.detail, details
    })
  }
}

function experiments(rows, logs) {
  for (const [id,d] of Object.entries(stations)) {
    const data = list(logs?.[id])
    // Legacy measurements have no dates. Keep them in reverse round order within each rig.
    for(let i=data.length-1;i>=0;i--) {
      const r=data[i]
      if(!Number.isFinite(r?.a) || !Number.isFinite(r.b) || !d.variables.every(([k])=>Number.isFinite(r.v?.[k])))continue
      const vars = d.variables.map(([k,name,range,,unit])=>{
        const value=Array.isArray(range[0]) && range.find(x=>x[1]===r.v[k])
        return name+' '+(value ? value[0] : r.v[k]+' '+unit)
      })
      const summary=d.label+' '+fixed(r.a,3)+' '+d.unit
      const details=[['实验参数',vars.join('，')],['模型读数',summary+'，'+d.other+' '+fixed(r.b,3)+' '+d.otherUnit]]
      if(Number.isFinite(r.prediction)) details.push(['预估值',r.prediction+' '+d.unit])
      if(Number.isFinite(r.error)) details.push(['相对偏差',fixed(r.error)+'%'])
      rows.push({
        type:'rig', key:'rig:'+id, at:validTime(r.at), title:d.name, subtitle:`第 ${i+1} 轮`,
        status:'已记录', result:'other', summary, details,
      })
    }
  }
}

function scenes(rows,read) {
  const history=read('v2-history',{}), answers=read('v2-answers',{}), book=read('v2-book',{})
  // A visit, a quiz and an A/B comparison share a single scene. Do not turn them into separate attempts.
  for(const course of courses) course.scenes.forEach((scene,index)=>{
    const key=course.id+'-'+index
    const visit=history?.[key], at=validTime(visit?.date), answer=answers?.[key]
    const graded=Number.isInteger(answer?.total) && answer.total>0 && Number.isInteger(answer.correct)
      && answer.correct>=0 && answer.correct<=answer.total
    const values=[]
    for(const slot of ['A','B']){
      const pair=book?.[key]?.[slot]
      if(Number.isFinite(pair?.param)) values.push(slot+' 组 '+text(pair.control)+' '+pair.param+text(pair.unit))
    }
    if(!at && !graded && !values.length && !visit?.solved)return
    const details=[['课堂提问',scene.question]]
    if(graded) details.push(['累计答题',`共 ${answer.total} 次，答对 ${answer.correct} 次`])
    if(visit?.solved) details.push(['实验目标','已完成验证'])
    if(values.length) details.push(['对照条件',values.join('，')])
    const pending=graded && answer.pending===true
    const status=pending ? '待订正' : visit?.solved ? '已达标' : graded ? '已作答' : values.length ? '已记录' : '已浏览'
    rows.push({
      type:'course', key:`course:${course.id}:${index}`, at, title:course.title, subtitle:course.subject,
      summary:scene.name, details, status, result:pending?'miss':visit?.solved?'pass':'other'
    })
  })
}

export function allRecords(read) {
  const rows=[]
  attempts(rows,read('v8-attempts',[]))
  practice(rows,read('v7-log',[]))
  experiments(rows,read('v3-logs',{}))
  scenes(rows,read)
  return rows.sort((a,b)=>b.at-a.at)
}

export function filterRecords(rows,{type='',query='',result='',since=0}={}) {
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return rows.filter(r=>{
    if ((type && r.type!==type) || (result && r.result!==result) || (since && r.at<since))return false
    if (!words.length)return true
    const doc=[sources[r.type],r.title,r.subtitle,r.summary,r.status,...r.details.flat()].join(' ').toLowerCase()
    return words.every(w=>doc.includes(w))
  })
}

export function recordsCSV(rows) {
  const field = value => {
    const str = String(value)
    const safe = /^\s*[=+@-]/.test(str) ? "'"+str : str
    return '"'+safe.replaceAll('"','""')+'"'
  }
  return '\ufeff'+[
    ['记录时间或最近访问','来源','课题','分类','摘要','结果','详情'],
    ...rows.map(r=>[recordTime(r.at),sources[r.type],r.title,r.subtitle,r.summary,r.status,r.details.map(([k,v])=>k+' '+v).join(' ｜ ')])
  ].map(row=>row.map(field).join(',')).join('\r\n')
}

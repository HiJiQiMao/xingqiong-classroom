// A comparison in a teaching step records the two controlled settings and
// normalized cursor. All displayed readings are recomputed on the target device.
import {stations,solve,refraction,fixed} from '../physics3.js'
import {snapTo} from '../library/parameters.js'
import {questionSpec} from './prediction.js'

function stationVariable(id,key){
  return stations[id].variables.find(([k])=>k===key&&k!=='g')
}
export function pairState(step,course,source){
  if(!source)return
  const {a,b,variable,position}=source
  if(!Number.isFinite(a)||!Number.isFinite(b))return
  let next
  if(step.kind==='station'){
    const spec=stationVariable(step.id,variable)
    if(!spec)return
    const [lo,hi,stride]=spec[2]
    const sanitize=n=>Math.max(lo,Math.min(hi,+(lo+stride*Math.round((n-lo)/stride)).toFixed(6)))
    next={variable,a:sanitize(a),b:sanitize(b)}
  }else if(step.kind==='lesson'&&course?.mode==='space'&&step.guideIndex==null&&!step.showMethod&&!step.slice){
    const sanitize=n=>snapTo(course,Math.max(0,Math.min(1,n)))
    next={a:sanitize(a),b:sanitize(b)}
    if(source.curve===true)next.curve=true
  }else return
  if(Number.isFinite(position))next.position=Math.max(0,Math.min(1,position))
  return next
}
function ask(prompt,values,explain){
  const [a,b]=values
  return questionSpec({prompt,options:['A 组更大','B 组更大','两组相等'],correct:Math.abs(a-b)<1e-9?2:a>b?0:1,explain})
}
export function pairQuestion(row,conditions,chart,measure){
  const settings=[conditions.a,conditions.b]
  const input=`A 组${measure(settings[0])}，B 组${measure(settings[1])}`
  if(chart){
    const [x,y,fn,format]=chart
    const values=settings.map(fn)
    // Don't set a comparison that can only be answered with hidden decimals.
    if(values.every(Number.isFinite)&&(Math.abs(values[0]-values[1])<1e-9||format(values[0])!==format(values[1]))){
      return ask(`${x}设为${input}。按这两组条件比较，哪一组的${y}更大？`,values,
        `${y}在 A 组为 ${format(values[0])}，B 组为 ${format(values[1])}。再改变${x}，检查这一关系。`)
    }
  }
  if(Math.abs(settings[0]-settings[1])<1e-9)return questionSpec({prompt:`${input}。同一模型采用相同条件和进度时，读数能否重合？`,options:['能重合','不能重合'],correct:0,explain:'两组共用同一模型和时间轴，设置相同时计算结果相同。'})
  return questionSpec({prompt:'同步运行这两组实验，老师预先改变的条件是什么？',options:[row[8],'两侧计时的快慢','两侧镜头的缩放倍数'],correct:0,explain:`${row[8]}的设置为${input}。两组使用同一个镜头和演示时钟。`})
}
export function stationPairQuestion(id,conditions){
  const {variable:[key,name,,,unit],values}=conditions
  const labels=values.map(v=>v[key]+unit)
  const input=`${name}分别为 A 组 ${labels[0]}、B 组 ${labels[1]}`
  if(id==='bend'){
    const result=values.map(v=>refraction(v))
    const options=['仅 A 组','仅 B 组','两组都发生','两组都不发生']
    const correct=result[0]===null?(result[1]===null?2:0):(result[1]===null?1:3)
    const reading=result.map(r=>r===null?'发生全反射':`折射角为 ${fixed(r)}°`)
    return questionSpec({prompt:`光从介质射向空气，${input}。哪组发生全反射？`,options,correct,
      explain:`A 组${reading[0]}，B 组${reading[1]}。当入射角超过对应的临界角时，光不再射入空气。`})
  }
  const data=stations[id]
  const nameResult=id==='pendulum'?'单摆周期':id==='projectile'?'落地时间':id==='ohm'?'闭合后的电流':id==='lever'&&['a','left'].includes(key)?'左侧力矩':data.label
  const primary=!['单摆周期','落地时间','左侧力矩'].includes(nameResult)
  const outputs=values.map(v=>solve(id,v)[primary?'a':'b'])
  const suffix=primary?data.unit:data.otherUnit
  const format=v=>fixed(v,Math.abs(outputs[0]-outputs[1])<.01?4:2)+' '+suffix
  return ask(`${input}。比较${nameResult}，哪组更大？`,outputs,
    `${nameResult}在 A 组为 ${format(outputs[0])}，B 组为 ${format(outputs[1])}。${data.insight}`)
}

// Local-only data for roll call and group scores. Never include this state in
// a lesson export. Stable numeric positions avoid collisions with object keys.
export const MAX_ROSTER=180
const count=n=>Number.isInteger(n)?Math.min(99999,Math.max(0,n)):0
const clean=(t,n)=>typeof t==='string'?Array.from(t.replace(/[\u0000-\u001F\u007F]/g,' ').trim()).slice(0,n).join(''):''
const numbers=(list,limit)=>[...new Set(Array.isArray(list)?list.filter(i=>Number.isInteger(i)&&i>=0&&i<limit):[])]
const rows=a=>Array.isArray(a)?a:[]
export const groupNames=['第一组','第二组','第三组','第四组']
export function rosterFrom(text){
  if(typeof text!=='string'||text.length>64000)throw new Error('请导入文本或 CSV 名单')
  const names=[],seen=new Set(),duplicates=[]
  const lines=text.replace(/^\ufeff/,'').split(/\r\n?|\n/).map(s=>s.trim()).filter(Boolean)
  const split=s=>s.split(/[，,\t]/u).map(s=>s.trim().replace(/^"|"$/g,''))
  const header=lines.length?split(lines[0]):[],index=header.findIndex(s=>/^(姓名|学生姓名|名字|name|student name)$/i.test(s))
  const isTable=index>=0||lines.length>1&&lines.every(s=>/^\s*\d+[，,\t]/.test(s))
  for(const line of lines.slice(index>=0?1:0)){
    const cells=split(line)
    const list=isTable?[cells[index>=0?index:1]]:cells.flatMap(s=>s.split(/[、；;]/))
    for(const raw of list){
      const name=clean(raw,36)
      if(!name)continue
      if(seen.has(name)){duplicates.push(name);continue}
      if(names.length===MAX_ROSTER)throw Error(`每班最多 ${MAX_ROSTER} 人，请分班导入`)
      seen.add(name);names.push(name)
    }
  }
  if(!names.length)throw Error('没有识别到姓名，请每行输入一名学生')
  return {names,duplicates}
}
function classState(input={}){
  const list=[],previous=new Map()
  for(const [i,name] of rows(input?.roster).slice(0,MAX_ROSTER).entries()){
    const label=clean(name,36);if(!label||list.includes(label))continue
    previous.set(i,list.length);list.push(label)
  }
  const map=arr=>numbers(arr,MAX_ROSTER).filter(i=>previous.has(i)).map(i=>previous.get(i))
  const stars=Array.from(previous.keys(),i=>count(input?.stars?.[i]))
  return {label:clean(input?.label,32)||'我的班级',roster:list,seen:map(input?.seen),absent:map(input?.absent),stars,
    groups:groupNames.map((v,i)=>clean(input?.groups?.[i],16)||v),points:groupNames.map((_,i)=>count(input?.points?.[i])),
    rounds:[...new Set(rows(input?.rounds).map(s=>clean(s,96)).filter(Boolean))].slice(-100)}
}
export function restoreClassroom(data){
  const classes=rows(data?.classes).slice(0,30).map(classState)
  if(!classes.length)classes.push(classState(data?.v===1||!data?.v?data:{}))
  return {v:2,classes,active:Math.min(classes.length-1,count(data?.active)),groups:[1,2,3,4].includes(data?.groups)?data.groups:2}
}
export function changeRoster(room,label,names,newClass=false){
  if(!Array.isArray(names)||!names.length||names.length>MAX_ROSTER)throw Error('请检查名单人数')
  if(newClass&&room.classes.length>=30)throw Error('最多保留 30 个班级，请先切换到要更新的班级')
  const index=newClass?room.classes.length:room.active,old=room.classes[index]||classState()
  const prior=names.map(name=>old.roster.indexOf(name))
  const next=classState({...old,label,roster:names,stars:prior.map(i=>old.stars[i]||0),
    seen:prior.map((p,i)=>old.seen.includes(p)?i:-1),absent:prior.map((p,i)=>old.absent.includes(p)?i:-1)})
  room.classes[index]=next;room.active=index;return next
}
export function available(c){return c.roster.map((_,i)=>i).filter(n=>!c.absent.includes(n)&&!c.seen.includes(n))}
export function callName(c,random=Math.random){
  const candidates=available(c)
  if(!candidates.length)return -1
  const next=candidates[Math.min(candidates.length-1,Math.floor(random()*candidates.length))]
  c.seen.push(next);return next
}
export function changeScore(c,type,index,delta){
  const list=type==='person'?c.stars:type==='group'?c.points:null
  if(!list||!Number.isInteger(index)||index<0||index>=list.length||!Number.isInteger(delta))return 0
  const was=list[index];list[index]=count(was+delta);return list[index]-was
}
export function countdown(data,now=Date.now()){
  const length=data?.length>0&&Number.isFinite(data.length)?Math.min(5999000,Math.max(1000,Math.round(data.length))):60000
  const deadline=Number.isFinite(data?.deadline)&&data.deadline>0?data.deadline:0
  const paused=Number.isFinite(data?.remaining)?data.remaining:length
  const remaining=Math.max(0,Math.min(length,deadline?deadline-now:paused))
  return {length,deadline:remaining?deadline:0,remaining}
}
export function timeText(ms){const value=Math.ceil(Math.max(0,ms)/1000);return String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0')}

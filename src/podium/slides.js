// Only teaching parameters cross a device boundary. In particular, never spread
// untrusted imports, saved browser records, student names or per-page notes.
import {fieldMode,fieldFor,hallByCourse} from '../field/courses.js'
import {stations,initialValues} from '../physics3.js'
import {instruments} from '../library/rigs/scales.js'
import {meterRanges} from '../library/measurement-steps.js'
import {guidance} from '../library/observations.js'
import {readMode} from '../library/word-gap.js'
import {cleanSlice} from '../library/sections.js'
import {cleanPlan} from '../discovery.js'
import {questionSpec} from './prediction.js'
import {pairState} from './paired-steps.js'
import {hands} from './course-index.js'

export const slideLimit=60
export const sheetLimit=64*1024*1024
const clean=(s,n)=>typeof s==='string'?Array.from(s.replace(/[\0-\x1f\x7f]/g,' ').trim()).slice(0,n).join(''):''
export const slideTitle=t=>clean(t,60)||'我的串讲课单'
export const newSlides=()=>({type:'xingqiong-slides',v:2,title:'我的串讲课单',steps:[]})
const range=(v,min,max,otherwise)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):otherwise
const mark=()=>{throw Error('无法识别教学步骤，请检查课单版本或课程编号')}
const keyPattern=/^[a-z0-9-]{8,80}$/i
export const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`
export function cleanStation(id,v){
  if(!Object.hasOwn(stations,id))return mark()
  const values=initialValues(id)
  for(const [key,,options] of stations[id].variables){
    const raw=v?.[key]
    if(!Number.isFinite(raw))continue
    if(Array.isArray(options[0])){if(options.some(([,n])=>n===raw))values[key]=raw;continue}
    const [min,max,step]=options
    values[key]=Number((min+Math.round((range(raw,min,max,min)-min)/step)*step).toFixed(6))
  }
  return values
}
export function teachingStep(source,byId){
  const {kind,id}=source||{},s={kind,id}
  if(typeof id!=='string')return mark()
  if(kind==='paper'){
    if(!keyPattern.test(id))return mark()
    return {kind,id,title:clean(source.title,96)||'教材选页'}
  }
  if(kind==='station'){
    s.v=cleanStation(id,source.v);s.p=range(source.p,0,1,0);s.guide=source.guide!==false
    const pose=source.pose
    if(pose&&[pose.rx,pose.ry,pose.zoom].every(Number.isFinite))s.pose={rx:range(pose.rx,-1.55,1.55,0),ry:pose.ry%(2*Math.PI),zoom:range(pose.zoom,.35,4,1)}
  }else if(kind==='hands'){
    if(!Object.hasOwn(hands,id))return mark()
  }else{
    const c=byId.get(id)
    if(!c)return mark()
    if(kind==='classic'){
      const index=source.index??0
      if(c.group||!Number.isInteger(index)||!c.legacy?.scenes[index])return mark()
      return {kind,id,index}
    }
    if(!c.group)return mark()
    if(kind==='activity'){
      if(!c.practice)return mark()
    }else if(kind==='lesson'){
      if(Number.isFinite(source.value))s.value=range(source.value,0,1,0)
      if(Number.isFinite(source.time))s.time=range(source.time,0,3600,0)
      if(source.view==='flat'||source.view==='3d')s.view=source.view
      if(id==='physics-84'&&meterRanges.includes(source.meterRange))s.meterRange=source.meterRange
      if(c.group==='physics'&&instruments[c.index]&&source.showMethod===true)s.showMethod=true
      if(guidance(id,source.guideIndex))s.guideIndex=source.guideIndex
      if(c.group==='english'&&readMode(source.readingMode))s.readingMode=source.readingMode
      if(c.group==='english'&&hallByCourse.has(id)&&['illustration','photo'].includes(source.picture))s.picture=source.picture
      const slice=cleanSlice(id,source.slice);if(slice)s.slice=slice
      if(source.reveal===true)s.reveal=true
      const camera=source.camera
      if(c.mode==='space'&&Array.isArray(camera)&&camera.length===3&&camera.every(Number.isFinite)){
        s.camera=[camera[0]%(2*Math.PI),range(camera[1],-Math.PI/2,Math.PI/2,0),range(camera[2],.56,2.8,1)]
      }
      if(c.mode==='space'&&source.labels===false)s.labels=false
      if(clean(source.label,46))s.label=clean(source.label,46)
    }else return mark()
  }
  const pair=pairState(s,byId.get(id),source.pair)
  if(pair)s.pair=pair
  if(kind==='lesson'&&source.view==='field'&&fieldFor(id)&&!pair&&!s.slice&&s.guideIndex==null){
    s.view='field';s.fieldMode=fieldMode(id,source.fieldMode);delete s.reveal;delete s.camera
  }
  if(source.predict===true){s.predict=true;if(source.question)s.question=questionSpec(source.question)}
  return s
}
export function validateSlides(input,byId,{empty=false}={}){
  if(input?.data)input=input.data['teaching-slides-2']??input.data['v2-plan']
  if(!input?.steps&&input?.rows){
    const old=cleanPlan(input)
    input={...newSlides(),title:old.title,steps:old.rows.map(r=>({kind:r.rig?'station':'classic',id:r.id,index:r.index}))}
  }
  if(input?.type!=='xingqiong-slides'||input?.v!==2||!Array.isArray(input.steps))return mark()
  if(input.steps.length>slideLimit||!empty&&!input.steps.length)throw Error(`课单须包含 1 到 ${slideLimit} 个步骤`)
  return {...newSlides(),title:slideTitle(input.title),steps:input.steps.map(s=>teachingStep(s,byId))}
}
export function unpackSlides(text){
  // Never parse an imported HTML document as a DOM, even temporarily. Only
  // consume the inert JSON written by the 1.0 and 2.0 portable exporters.
  const trimmed=text.replace(/^\ufeff/,'').trimStart()
  if(trimmed.startsWith('{'))return JSON.parse(trimmed)
  const start=trimmed.indexOf('<script type="application/json" id="orbit-lesson">')
  const begin=trimmed.indexOf('>',start)+1,end=trimmed.indexOf('</script>',begin)
  if(start<0||end<=begin)throw Error('没有找到随身课件的教学步骤，请选择课单 JSON 或导出的随身 HTML')
  return JSON.parse(trimmed.slice(begin,end))
}
export function sheetIds(deck){return [...new Set(deck.steps.filter(s=>s.kind==='paper').map(s=>s.id))]}
export function checkSheets(deck,images){
  const sheets={};let size=0
  for(const id of sheetIds(deck)){
    const image=Object.hasOwn(images??{},id)&&images[id]
    if(typeof image!=='string'||!image.startsWith('data:image/png;base64,iVBORw0KGgo')||image.length<62)throw Error('教材页不完整，请从教材资料重新加入这一页')
    if((size+=image.length)>sheetLimit)throw Error('教材选页太大，请分两份课单导出')
    const bytes=atob(image.slice(22,54))
    const int=i=>[0,1,2,3].reduce((v,b)=>v*256+bytes.charCodeAt(i+b),0)
    if(int(12)!==0x49484452||int(16)<1||int(20)<1||int(16)*int(20)>20000000||Math.max(int(16),int(20))>8192||/[^a-z\d+/=]/i.test(image.slice(22)))throw Error('教材图像格式异常，请重新加入这一页')
    sheets[id]=image
  }
  return sheets
}
export const forExport=(input,byId,sheets)=>{
  const deck=validateSlides(input,byId)
  return {...deck,sheets:checkSheets(deck,sheets)}
}
export function importSlides(input,byId){
  const deck=validateSlides(input,byId),images=checkSheets(deck,(input?.data?.['teaching-slides-2']??input)?.sheets)
  // Imported keys always get a new local identity, even on a re-import.
  const remap=new Map(),sheets={}
  for(const [id,png] of Object.entries(images)){
    const next=uid();sheets[next]=png;remap.set(id,next)
  }
  for(const s of deck.steps)if(s.kind==='paper')s.id=remap.get(s.id)
  return {deck,sheets}
}
export function shiftSlide(deck,i,delta){
  const j=i+delta
  if(!Number.isInteger(i)||!Number.isInteger(j)||!deck.steps[i]||!deck.steps[j])return false
  deck.steps.splice(j,0,...deck.steps.splice(i,1));return true
}

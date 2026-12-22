import {createElement,ScanSearch,Move3d,Target,X,Check,ArrowRight,Lightbulb,ChevronRight} from 'lucide'
import {instruments,scaleReading} from './rigs/scales.js'
const icon=(name,w=16)=>createElement(name,{width:w,height:w,'stroke-width':1.85,'aria-hidden':true}).outerHTML
const spans=[2.5,10,50]
const challenges={80:[7,2,8,0,5,9,4,1,6,3],81:[23,41,2,36,17,49,12,0,25,32],84:[45,68,26,80,12,55,76,50,34,90]}
export function measurement(d,c,record,api){
 const spec=instruments[c.index];if(c.group!=='physics'||!spec)return null
 const q=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)]
 const isMeter=c.index===84
 let focused=false,round=null,range=spans.includes(record.range)?record.range:10,old=null,complete=false
 d.classList.add('m12-scale');d.dataset.instrument=String(c.index)
 q('.l12-kind').insertAdjacentHTML('beforeend',`<div class="mg-tools"><button data-gauge="lens" aria-label="刻度特写" aria-pressed="false" title="刻度特写">${icon(ScanSearch,18)}<span>刻度特写</span></button><button data-gauge="practice" aria-label="读数练习" title="读数练习">${icon(Target)}<span>读数练习</span></button></div>`)
 if(isMeter)q('.w12-meter').insertAdjacentHTML('afterbegin',`<div class="mg-range"><span>量程</span><div>${spans.map(v=>`<button data-span="${v}">${v} V</button>`).join('')}</div></div>`)
 function setRange(value){
  if(!isMeter)return
  range=spans.includes(value)?value:10;if(!round)record.range=range
  all('[data-span]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.span===range)))
  api.range(range)
 }
 function lens(on){
  focused=!!on;d.classList.toggle('mg-detail',focused);api.lens(focused)
  const btn=q('[data-gauge=lens]'),msg=focused?'完整仪器':'刻度特写'
  btn.innerHTML=icon(focused?Move3d:ScanSearch,18)+`<span>${msg}</span>`;btn.setAttribute('aria-pressed',String(focused));btn.title=msg;btn.setAttribute('aria-label',msg)
 }
 function question(){
  const set=challenges[c.index],cursor=record.measurement?.total||0
  const tick=set[cursor%set.length];round={tick,tries:0,assisted:false};complete=false
  if(isMeter)setRange([10,2.5,50][cursor%3])
  api.jump(tick/spec.last);lens(true)
  const el=q('.mg-test'),digits=c.index===81?3:c.index===84&&range===2.5?3:1
  el.innerHTML=`<div class="mg-goal"><b>${icon(Target,18)}第 ${cursor+1} 题 · ${isMeter?range+' V 量程':spec.name}</b><span role="status">${isMeter?'读出电压值':c.index===81?'读到毫米的千分位，整格时末位填 0':'读出圆环外径，保留一位小数'}</span></div>
   <div class="mg-answer"><label><input inputmode="decimal" maxlength="12" aria-label="输入测量结果" autocomplete="off" placeholder="${'0.'+'0'.repeat(digits)}">${spec.unit}</label><button data-gauge="check">核对${icon(Check)}</button><button data-gauge="hint">${icon(Lightbulb)}提示</button></div><button data-gauge="end" aria-label="结束读数练习" title="结束读数练习">${icon(X,18)}</button>`
  if(innerWidth>950)el.querySelector('input').focus({preventScroll:true})
  else el.querySelector('[data-gauge=check]').focus({preventScroll:true})
 }
 function practice(){
  if(round)return
  old={range,t:api.current(),lens:focused};api.prepare();d.classList.add('mg-exam')
  q('.l12-left').insertAdjacentHTML('beforeend','<section class="mg-test" aria-label="读数练习"></section>')
  q('.l12-live').inert=true;question()
 }
 function submit(){
  if(complete)return question()
  const field=q('.mg-test input'),answer=field.value.trim().normalize('NFKC').replace('。','.').replace(',','.'),msg=q('.mg-goal span')
  const data=scaleReading(c.index,round.tick/spec.last,range)
  if(!/^\d{0,5}(?:\.\d{1,6})?$/.test(answer)||!answer){msg.textContent='请输入数字，单位已标在右侧。';return}
  if(Math.abs(Number(answer)-data.value)>1e-7){
   round.tries++;field.setAttribute('aria-invalid','true')
   msg.textContent=c.index===81&&Math.abs(Number(answer)+.5-data.value)<1e-7?'还差半毫米，检查基准线下方。':round.tries===1?'再看一遍刻线，留意分度值。':isMeter?`每格为 ${range/100} V。用它乘指针格数。`:spec.prompt
   field.select();return
  }
  if(c.index===81&&answer.split('.')[1]?.length!==3){field.setAttribute('aria-invalid','true');msg.textContent='数值正确。请写足三位小数，补上最后一位估读。';return}
  complete=true;field.disabled=true;field.removeAttribute('aria-invalid');q('.mg-test [data-gauge=hint]').hidden=true
  q('.mg-test [data-gauge=check]').innerHTML=`下一题${icon(ArrowRight)}`
  const history=record.measurement||{total:0,first:0};history.total++;if(!round.tries&&!round.assisted)history.first++
  history.last=data.caption;record.measurement=history;api.save()
  q('.mg-goal b').innerHTML=icon(Check,18)+'读数正确';msg.textContent=data.caption
 }
 function finish(){
  if(!round)return
  round=null;d.classList.remove('mg-exam');q('.mg-test')?.remove();q('.l12-live').inert=false
  setRange(old.range);lens(old.lens);api.jump(old.t);q('[data-gauge=practice]')?.focus({preventScroll:true})
 }
 function click(b){
  const {span,gauge,act,tab}=b.dataset
  if(round&&(!gauge||gauge==='practice'||gauge==='lens')){
   if(tab!=null||['prev','next','close','focus','flat','space'].includes(act))finish()
   else return true
  }
  if(span!=null){setRange(Number(span));api.refresh();api.save();return true}
  if(['flat','compare','home'].includes(act)&&focused){lens(false);api.refresh()}
  if(!gauge)return false
  if(gauge==='lens'){lens(!focused);api.refresh()}
  if(gauge==='practice')practice()
  if(gauge==='hint'){round.assisted=true;q('.mg-goal span').textContent=spec.prompt}
  if(gauge==='check')submit()
  if(gauge==='end')finish()
  return true
 }
 if(isMeter)setRange(range)
 function pair(on){
  if(!isMeter)return
  const range=q('.mg-range');if(on)q('.l12-kind').append(range);else q('.w12-meter').prepend(range)
 }
 return {pair,click,finish,submit,setRange,interrupt(){finish();if(focused)lens(false)},get range(){return isMeter?range:undefined},get exam(){return !!round},get value(){return round?old.t:api.current()},get detail(){return focused}}
}

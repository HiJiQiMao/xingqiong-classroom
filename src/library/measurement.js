import {meterTools,numberPad} from '../podium/meter.js'
import {meterRanges as spans} from './measurement-steps.js'
import {createElement,Keyboard,ScanSearch,Move3d,Target,X,Check,ArrowRight,Lightbulb,ChevronRight} from 'lucide'
import {instruments,scaleReading} from './rigs/scales.js'
const icon=(name,w=16)=>createElement(name,{width:w,height:w,'stroke-width':1.85,'aria-hidden':true}).outerHTML
const challenges={1:[330,180,450,120,510,600,0,370,250,530],18:[10,21,5,28,0,15,25,14,8,30],83:[40,80,20,100,0,120,90,30,10,60],80:[7,2,8,0,5,9,4,1,6,3],81:[23,41,2,36,17,49,12,0,25,32],84:[45,68,26,80,12,55,76,50,34,90]}
export function measurement(d,c,record,api){
 const spec=instruments[c.index];if(c.group!=='physics'||!spec)return null
 const q=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)]
 const isMeter=c.index===84
 let pad,focused=false,round=null,range=spans.includes(record.range)?record.range:10,old=null,complete=false
 d.classList.add('m12-scale');d.dataset.instrument=String(c.index)
 q('.l12-kind').insertAdjacentHTML('beforeend',`<div class="mg-tools"><button data-gauge="lens" aria-label="刻度特写" aria-pressed="false" title="刻度特写">${icon(ScanSearch,18)}<span>刻度特写</span></button><button data-gauge="practice" aria-label="读数练习" title="读数练习">${icon(Target)}<span>读数练习</span></button></div>`)
 if(isMeter)q('.w12-meter').insertAdjacentHTML('afterbegin',`<div class="mg-range"><span>量程</span><div>${spans.map(v=>`<button data-span="${v}">${v} V</button>`).join('')}</div></div>`)
 const steps=meterTools(d,c,{state:()=>({t:api.current(),range}),prepare:api.prepare,ensureFocus:api.focus,resize:api.refresh,exam:practice})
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
  api.cover(true);lens(q('.l12-view').dataset.view==='3d');api.jump(tick/spec.last)
  const el=q('.mg-test'),digits=isMeter&&range===2.5?3:spec.precision
  el.innerHTML=`<div class="mg-goal"><b>${icon(Target,18)}第 ${cursor+1} 题 · ${isMeter?range+' V 量程':spec.name}</b><span role="status">${spec.question||(isMeter?'读出电压值':c.index===81?'读到毫米的千分位，整格时末位填 0':'读出圆环外径，保留一位小数')}</span></div>
   <div class="mg-answer"><label><input inputmode="decimal" maxlength="12" aria-label="输入测量结果" autocomplete="off" placeholder="${digits?'0.'+'0'.repeat(digits):'0'}">${spec.unit}</label><button type="button" data-gauge="keys" title="数字键盘" aria-label="数字键盘">${icon(Keyboard,20)}</button><button data-gauge="check">核对${icon(Check)}</button><button data-gauge="hint">${icon(Lightbulb)}提示</button></div><button data-gauge="end" aria-label="结束读数练习" title="结束读数练习">${icon(X,18)}</button>`
  pad=numberPad(el)
  if(innerWidth>950)el.querySelector('input').focus({preventScroll:true})
  else el.querySelector('[data-gauge=check]').focus({preventScroll:true})
 }
 // The instrument stays at the centre. Only use empty space above and below it
 // for close-ups, and draw again from geometry at the requested pixel density.
 const live=q('.l12-live')
 let crops=[],stamp=''
 function clearDetails(){for(const f of crops)f.remove();crops=[];stamp=''}
 function refreshDetails(){
  if(!round){steps.render();return}
  const flat=!focused,idx=c.index,t=round.tick
  if(!flat&&idx!==1&&idx!==83)return
  const w=live.clientWidth,h=live.clientHeight,dpr=Math.min(3,Math.max(1.5,window.devicePixelRatio))
  const stampNow=[w,h,dpr,t,range,flat].join('/')
  if(stampNow===stamp)return
  clearDetails();stamp=stampNow
  const spare=(h-w*(flat?520/900:.43))/2
  if(w>610||spare<127)return
  const a=Math.PI*(1.2+.006*t)
  const regions={
   1:[['左端 · cm',234,258,268,140],['右端 · cm',306+.72*t,258,268,140]],
   83:[['起点 · mm',181,253,231,150],['末端 · mm',Math.min(748,270+t*4.5),253,231,150]],
   18:[['原水面 · mL',270,235,204,98],['浸没后 · mL',682,Math.max(119,389-3.85*(45+t)),204,98]],
   80:[['游标前半段 · mm',355,218,372,192],['游标后半段 · mm',653,218,386,192]],
   81:[['固定刻度 · mm',333,217,242,140],['微分筒',459+.916*t,225,228,183]],
   84:[['指针与外圈刻线',450+290*Math.cos(a),404+290*Math.sin(a),224,118]]
  }[idx]
  for(const [j,[label,x,y,width,height]]of regions.entries()){
   const f=document.createElement('figure'),caption=document.createElement('figcaption'),canvas=document.createElement('canvas')
   f.className='mg-crop '+(j||regions.length===1?'mg-bottom':'mg-top')
   const k=Math.min((w-32)/width,(spare-44)/height,1.6)
   f.style.width=Math.round(k*width)+'px';caption.textContent=label
   canvas.width=Math.round(width*k*dpr);canvas.height=Math.round(height*k*dpr)
   api.detail(canvas.getContext('2d',{alpha:false}),{x,y,scale:canvas.width/width})
   f.append(caption,canvas);live.append(f);crops.push(f)
  }
 }
 function practice(){
  if(round)return
  old={range,t:api.current(),lens:focused};api.prepare();d.classList.remove('pd-precision');d.classList.add('mg-exam')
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
  if([1,80,81].includes(c.index)&&answer.split('.')[1]?.length!==spec.precision){
   round.tries++;field.setAttribute('aria-invalid','true')
   msg.textContent=c.index===81?'数值正确。请写足三位小数，补上最后一位估读。':c.index===1?'数值正确。按厘米记两位小数，保留末位估读。':'数值正确。请按游标分度值记一位小数。';return
  }
  complete=true;pad?.close();field.disabled=true;field.removeAttribute('aria-invalid');q('.mg-test [data-gauge=hint]').hidden=true
  q('.mg-test [data-gauge=check]').innerHTML=`下一题${icon(ArrowRight)}`
  const history=record.measurement||{total:0,first:0};history.total++;if(!round.tries&&!round.assisted)history.first++
  history.last=data.caption;record.measurement=history;api.save()
  q('.mg-goal b').innerHTML=icon(Check,18)+'读数正确';msg.textContent=data.caption
  q('.mg-test [data-gauge=check]').focus({preventScroll:true})
 }
 function finish(){
  if(!round)return
  round=null;pad=null;clearDetails();d.classList.remove('mg-exam');q('.mg-test')?.remove();q('.l12-live').inert=false
  api.cover(false);setRange(old.range);lens(old.lens);api.jump(old.t);q('[data-gauge=practice]')?.focus({preventScroll:true})
 }
 function click(b){
  const {span,gauge,act,tab}=b.dataset
  if(round&&(!gauge||gauge==='practice'||gauge==='lens')){
   if(tab!=null||['prev','next','close','focus','flat','space'].includes(act))finish()
   else return true
  }
  if(!round&&steps.handle(b))return true
  if(gauge==='keys'){pad?.toggle();return true}
  if(span!=null){setRange(Number(span));api.refresh();api.save();return true}
  if(['flat','compare','home'].includes(act)&&focused){lens(false);api.refresh()}
  if(!gauge)return false
  if(gauge==='lens'){lens(!focused);api.refresh()}
  if(gauge==='practice')practice()
  if(gauge==='hint'){round.assisted=true;q('.mg-goal span').textContent=isMeter?`当前量程 ${range} V，每格 ${range/100} V。乘以指针所指的格数。`:spec.prompt}
  if(gauge==='check')submit()
  if(gauge==='end')finish()
  return true
 }
 if(isMeter)setRange(range)
 function pair(on){
  if(!isMeter)return
  const range=q('.mg-range');if(on)q('.l12-kind').append(range);else q('.w12-meter').prepend(range)
 }
 return {pair,click,finish,submit,closeSteps:steps.close,openSteps:()=>{if(!steps.active)steps.handle(q('.ms-open'))},get steps(){return steps.active},setRange,refreshDetails,interrupt(){finish();if(focused)lens(false)},get range(){return isMeter?range:undefined},get exam(){return !!round},get value(){return round?old.t:api.current()},get detail(){return focused}}
}

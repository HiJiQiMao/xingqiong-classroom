import {extremePair,numberTag} from './bottles.js'
import {seaGauge} from './plan.js'

export function samplerTabs(){
 return `<div class="co-sample-tabs" role="group" aria-label="采水架任务">
  <button type="button" data-coast="gauges" aria-pressed="true">深度与压强</button>
  <button type="button" data-coast="bottles" aria-pressed="false">分层采水</button>
 </div>`
}
export function samplerTools(){
 return `<section class="co-samples" aria-label="分层采水" hidden>
   <div class="co-bottle-head"><strong>选择采水瓶</strong><span data-sealed-count></span></div>
   <div class="co-bottle-deck" role="group" aria-label="轮换采水瓶">
   ${Array.from({length:8},(_,i)=>`<button type="button" data-bottle="${i}" aria-pressed="false">${numberTag(i)}</button>`).join('')}
   </div>
   <div class="co-bottle-reading">
    <div><small data-sample-label>瓶心深度</small><b data-sample-depth>—</b></div>
    <div><small>海水压强</small><b data-sample-pressure>—</b></div>
   </div>
   <div class="co-sample-actions">
    <button type="button" data-coast="seal" class="co-collect">下放采水架</button>
    <button type="button" data-coast="section" aria-pressed="true">看整瓶</button>
   </div>
   <p data-intake></p>
   <div class="co-water-list" hidden>
    <div class="co-sample-log" aria-live="polite"></div>
    <button type="button" data-coast="empty">清空样本</button>
   </div>
  </section>`
}

function update(el,value){if(el.textContent!==value)el.textContent=value}
function toggle(el,on){if(el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',String(on))}
export function samplingPanel(panel,gear){
 const q=s=>panel.querySelector(s),cmd=s=>q('[data-coast='+s+']')
 const deck=q('.co-samples'),collect=cmd('seal'),cut=cmd('section')
 const indicator=q('[data-sealed-count]'),log=q('.co-sample-log'),list=q('.co-water-list')
 const label=q('[data-sample-label]'),depth=q('[data-sample-depth]'),pressure=q('[data-sample-pressure]')
 const note=q('[data-intake]'),rack=gear.rack,buttons=[...q('.co-bottle-deck').children]
 let previousCount=-1,confirmed=false
 function confirm(on=false){
  confirmed=on
  update(cmd('empty'),on?'再次点按，清空全部样本':'清空样本')
 }
 function sync(){
  if(!rack.open)return
  const i=rack.index,num=numberTag(i),sample=rack.stored[i]
  const rotating=rack.focus!==rack.turn
  const watching=gear.submerged&&rack.center>=.54
  const canSeal=gear.submerged&&rack.ready&&gear.target===null&&!rotating
  const busy=gear.target!==null
  const next=rack.stored.indexOf(null)
  const text=busy?'停止升降':rotating?'转动中…':sample?(next<0?'已全部封存':'换到 '+numberTag(next)+' 号'):!canSeal?
    (!gear.submerged&&gear.height<-.314?'进入水下':'下放至深水'):'封存 '+num+' 号'
  collect.disabled=!busy&&(rotating||!!sample&&next<0)
  update(collect,text)
  cut.disabled=!watching
  toggle(cut,rack.cut);update(cut,rack.cut?'看整瓶':'看剖面')
  const live=rack.center>0&&!rotating
  update(label,sample?num+' 号留样深度':'瓶心深度')
  update(depth,sample?sample.depth.toFixed(2)+' m':live?rack.center.toFixed(2)+' m':'—')
  update(pressure,sample?sample.pressure.toFixed(1)+' kPa':live?seaGauge(-rack.center).toFixed(1)+' kPa':'—')
  update(note,rotating?'转动采水架，对准 '+num+' 号瓶。':sample?
   num+' 号双阀已闭，保留取样时的读数。':busy?'等采水架停稳再封瓶，也可以拖动滑杆停在任意深度。':
   canSeal?rack.cut?'剖面中的微粒示意水体交换。封瓶后，两端阀门同时关闭。':'记录瓶心处的深度和海水压强。底环比瓶心更深。':
   gear.submerged?'上瓶口还没完全浸没，请继续放缆。':'下放并进入水下，等瓶口完全浸没后封瓶。')
 }
 function refresh(){
  deck.hidden=!rack.open
  toggle(cmd('gauges'),!rack.open);toggle(cmd('bottles'),rack.open)
  if(!rack.open)return
  confirm()
  buttons.forEach((b,i)=>{
   toggle(b,i===rack.index)
   b.classList.toggle('co-sealed',!!rack.stored[i])
   b.setAttribute('aria-label',numberTag(i)+' 号瓶，'+(rack.stored[i]?'已封存':'未取样'))
  })
  update(indicator,'已封存 '+rack.count+' / 8')
  if(rack.count!==previousCount){
   previousCount=rack.count
   list.hidden=!rack.count
   const pair=extremePair(rack)
   update(log,pair?
    numberTag(pair.high.id)+' 与 '+numberTag(pair.low.id)+' 号相差 '+pair.span.toFixed(2)+' m，压强相差 '+pair.difference.toFixed(1)+' kPa。':
    '改变放缆长度，再选一支空瓶比较两个深度。')
  }
  sync()
 }
 return {sync,refresh,askReset(){if(confirmed)return true;confirm(true);return false}}
}

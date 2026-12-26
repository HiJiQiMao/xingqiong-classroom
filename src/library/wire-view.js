import {wiringPlan,evaluateCable,nextCable} from './wire-logic.js'
import {circuitState} from './rigs/electricity.js'
import {esc} from '../offline.js'
import {createElement,Cable,Undo2,RotateCcw,Lightbulb,PlugZap,X,Check,MousePointer2} from 'lucide'
const glyph=(icon,w=16)=>createElement(icon,{width:w,height:w,'stroke-width':1.8,'aria-hidden':true}).outerHTML
const button=(key,label,icon)=>`<button data-connect="${key}" title="${label}" aria-label="${label}">${glyph(icon,17)}<span>${label}</span></button>`
export function exercise(d,model,c,t,onFinish,onRefresh,onExit){
 const plan=wiringPlan(c.index,circuitState(c.index,t)),wires=[],q=s=>d.querySelector(s),board=q('.l12-model'),evs=new AbortController(),options={signal:evs.signal}
 let lastWidth=0,lastHeight=0,diameter=34
 let selected=-1,pointer=null,done=false,showHint=[],origin=null,failed=false
 d.classList.add('wiring');q('.l12-left').insertAdjacentHTML('beforeend',`<section class="wlab-panel"><div class="wlab-brief"><b>${glyph(Cable,18)}${esc(plan.title)}</b><span>${esc(plan.goal)}</span></div><div class="wlab-controls"><strong data-wire-count></strong>${button('undo','撤销',Undo2)}${button('clear','重接',RotateCcw)}${button('hint','提示',Lightbulb)}${button('end','结束练习',X)}</div></section>`)
 q('.l12-summary').insertAdjacentHTML('beforeend',`<div class="wlab-status" role="status" aria-live="polite"></div>`)
 const work=document.createElement('div');work.className='wlab-pins';work.setAttribute('role','group');work.setAttribute('aria-label','选择两个接线柱，或从一个拖向另一个')
 work.innerHTML=`<svg width="100%" height="100%" aria-hidden="true"><path stroke="#1268ec" stroke-width="4" fill="none" stroke-dasharray="6 8" stroke-linecap="round"/></svg>`+plan.labels.map((label,k)=>`<button data-jack="${k}" aria-label="${esc(plan.names[k])}" title="${esc(plan.names[k])}">${esc(label.trim())}</button>`).join('')
 board.append(work);const pins=[...work.querySelectorAll('button')],path=work.querySelector('path'),state=q('.wlab-status')
 const pos=[]
 function message(text,bad=false){state.classList.toggle('bad',bad);state.classList.toggle('ok',done);state.innerHTML=glyph(done?Check:bad?PlugZap:MousePointer2,17)+`<span>${esc(text)}</span>`}
 function highlight(){pins.forEach((el,k)=>{el.setAttribute('aria-pressed',String(selected===k));el.classList.toggle('used',wires.some(([a,b])=>a===k||b===k));el.classList.toggle('marked',showHint.includes(k));el.disabled=done})}
 function render(){
  q('[data-wire-count]').textContent=`${wires.length} / ${plan.count}`
  q('[data-connect=undo]').disabled=!wires.length;q('[data-connect=clear]').disabled=!wires.length&&selected<0
  q('[data-connect=hint]').disabled=done
  q('[data-connect=end]').querySelector('span').textContent=done?'返回实验台':'结束练习'
  highlight();model.setLeads(wires,done);onRefresh()
 }
 function choose(k){
  if(done||k<0)return;showHint=[]
  if(selected===k){selected=-1;message('选择两个接线柱，或从一个拖至另一个。');highlight();return}
  if(selected<0){selected=k;message(`已选${plan.names[k]}，再选一个接线柱。`);highlight();return}
  const issue=evaluateCable(plan,wires,selected,k)
  if(issue){failed=true;message(issue,true);selected=-1;highlight();return}
  const last=selected;wires.push([selected,k]);selected=-1;done=nextCable(plan,wires)===null
  render();if(done){message('连接正确，模拟电源已开启。对照指针和下方读数。');onFinish(plan.title,failed)}
  else message(`${plan.names[last]}和${plan.names[k]}已连接。`)
 }
 function reset(removeOne){selected=-1;showHint=[];done=false;if(removeOne)wires.pop();else{wires.length=0;failed=false}render();message('电源已断开，继续连接剩余端子。')}
 function hint(){failed=true;showHint=nextCable(plan,wires)||[];selected=-1;highlight();if(showHint.length===2)message(`下一条可以连接${plan.names[showHint[0]]}和${plan.names[showHint[1]]}。`)}
 function nearest(x,y){let k=-1,min=30;for(const [j,p]of pos.entries()){if(!p)continue;const gap=Math.hypot(p[0]-x,p[1]-y);if(gap<min){k=j;min=gap}}return k}
 const xy=e=>{const r=work.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 let dragged=false,startPt=null
 work.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||done||e.button!==0||pointer!=null)return;e.preventDefault();pointer=e.pointerId;origin=+b.dataset.jack;dragged=false;startPt=xy(e);b.setPointerCapture(pointer)},options)
 work.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const [x,y]=xy(e),[a,b]=pos[origin];if(!dragged&&Math.hypot(x-startPt[0],y-startPt[1])<9)return
  if(!dragged){selected=origin;showHint=[];highlight();dragged=true}
  const k=nearest(x,y),[X,Y]=k>=0?pos[k]:[x,y];path.setAttribute('d',`M${a} ${b} Q${(a+X)/2} ${Math.max(b,Y)+Math.min(60,Math.abs(X-a)*.31)} ${X} ${Y}`)
 },options)
 function cancel(){pointer=null;origin=null;dragged=false;path.removeAttribute('d')}
 work.addEventListener('pointerup',e=>{if(e.pointerId!==pointer)return;const k=dragged?nearest(...xy(e)):origin;cancel();if(k===-1){selected=-1;highlight();message('将导线末端移到另一个圆形端子。')}else choose(k)},options)
 for(const name of ['pointercancel','lostpointercapture'])work.addEventListener(name,e=>{if(e.pointerId===pointer)cancel()},options)
 // A cancelled touch pointerdown still produces a compatibility click with detail=0
 // in Chromium. pointerup already connected that pin. Keep keyboard activation.
 work.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b&&e.detail===0&&!e.pointerType&&!e.sourceCapabilities?.firesTouchEvents)choose(+b.dataset.jack)
 },options)
 q('.wlab-panel').addEventListener('click',e=>{const b=e.target.closest('[data-connect]');if(b)({undo:()=>reset(true),clear:()=>reset(false),hint,end:onExit})[b.dataset.connect]()},options)
 model.pins=(positions,available,h)=>{
  if(available!==lastWidth||h!==lastHeight){
   lastWidth=available;lastHeight=h;diameter=pins[0]?.clientWidth||29
  }
  const dist=diameter+9
  for(let j=0;j<positions.length;j++)pos[j]=[...positions[j]]
  for(let n=0;n<7;n++)for(let a=0;a<pos.length;a++)for(let b=a+1;b<pos.length;b++){
   const x=pos[b][0]-pos[a][0],y=pos[b][1]-pos[a][1],r=Math.hypot(x,y);if(r>=dist)continue
   const ratio=(dist-r)/Math.max(.1,2*r),dx=r<.1?dist/2:x*ratio,dy=y*ratio
   pos[a][0]-=dx;pos[a][1]-=dy;pos[b][0]+=dx;pos[b][1]+=dy
  }
  for(const [k,p]of pos.entries()){
   const [x,y]=p,el=pins[k],hidden=x<0||y<0||x>available||y>h
   const transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`
   if(el.style.transform!==transform)el.style.transform=transform
   if(el.hidden!==hidden)el.hidden=hidden
  }
 }
 message('电源已断开。点选两个接线柱，或拖动连线。');render()
 // Only paint the instrument terminals. Names, notes and tool palettes are outside the capture.
 function decorate(g,area){
  if(done)return
  const bounds=work.getBoundingClientRect(),r=diameter/2
  g.save();g.translate(bounds.x-area.x,bounds.y-area.y);g.font=`650 ${Math.max(11,diameter*.42)}px system-ui`
  g.textAlign='center';g.textBaseline='middle'
  for(const [k,[x,y]]of pos.entries()){
   if(pins[k].hidden)continue
   g.fillStyle=k%2?'#132e53':'#ce2b31';g.strokeStyle=showHint.includes(k)||k===selected?'#2178ee':'#fff';g.lineWidth=showHint.includes(k)||k===selected?4:2
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#fff';g.fillText(plan.labels[k],x,y+1)
  }
  g.restore()
 }
 return {get done(){return done},decorate,caption:()=>`${plan.title} · ${wires.length} / ${plan.count} · ${done?'通电验证完成':'断电接线'}`,dispose(){evs.abort();d.classList.remove('wiring');work.remove();q('.wlab-panel')?.remove();state.remove();model.pins=null;model.setLeads(null,false)}}
}

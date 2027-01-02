import {turn,induction,traceAction,setTrace,positive} from './instruments.js'
import {clamp,shortTurn} from './plan.js'

const phases=[0,90,180,270]
const btn=(key,text)=>`<button type="button" data-lab="${key}">${text}</button>`
export const phasePanel=t=>`
 <div class="co-number"><span>P01　/　定格分析</span><button type="button" class="co-back" data-lab="live" aria-label="回到手摇发电机">×</button></div>
 <h2>线圈转过一周</h2>
 <div class="co-telemetry">
  <div><span>相位</span><b data-meter="angle">—</b><small>°</small></div>
  <div><span>相对磁通量</span><b data-meter="flux">—</b></div>
  <div><span>相对电动势</span><b data-meter="emf">—</b></div>
 </div>
 <div class="co-phase-plot">
  <canvas width="720" height="284" tabindex="0" aria-label="线圈相位与相对磁通量、相对电动势。点选曲线或按左右方向键改变相位。" role="slider" aria-valuemin="0" aria-valuemax="360"></canvas>
  <div><span>磁通量</span><span>电动势</span><small data-phase-speed></small></div>
 </div>
 <div class="co-phase-stops">${phases.map(a=>btn('phase'+a,a+'°')).join('')}</div>
 <label class="co-hoist"><span>转速<output data-output="speed"></output></span>
 <input type="range" data-track="speed" min="-60" max="60" step="1" aria-label="定格分析转速" value="${t.rate}"></label>
 <div class="co-switches">${btn('flip','互换磁极')}${btn('reverse','反转线圈')}</div>
 <div class="co-switches">${btn('mark','记下这组')}${btn('lens','近看线圈')}</div>
 <p class="co-compare" hidden></p>
 <p class="co-rule"></p>
 <button type="button" data-lab="live" class="co-cover">返回实时发电机</button>`
const fmt=x=>(Math.abs(x)<.005?0:x).toFixed(2)
const angle=x=>x/360*639+49
const height=x=>116-88*x
function graph(g,t){
 g.clearRect(0,0,720,284)
 g.lineJoin=g.lineCap='round'
 const line=(x,y,u,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 g.strokeStyle='#d2e3eb';g.lineWidth=2
 for(let a=0;a<=360;a+=45)line(angle(a),17,angle(a),215)
 for(let j=-1;j<=1;j+=.5)line(49,height(j),688,height(j))
 g.strokeStyle='#a6bdc9';line(49,116,688,116)
 g.fillStyle='#49677b';g.font='26px "Segoe UI",sans-serif';g.textAlign='center'
 for(let a=0;a<=360;a+=90)g.fillText(a+'°',angle(a),256)
 for(let j=-1;j<=1;j++)g.fillText(String(j),20,height(j)+8)
 const draw=(key,color,rpm,polarity)=>{
  g.beginPath()
  for(let a=0;a<=360;a+=2){
   const frame=induction(a*turn/360,rpm*turn/60,true,polarity)
   g.lineTo(angle(a),height(frame[key]))
  }
  g.strokeStyle=color;g.stroke()
 }
 if(t.remember){
  const {rate,polarity,phase}=t.remember
  g.lineWidth=3;g.setLineDash([8,9])
  draw('flux','#548eb7',rate,polarity);draw('emf','#b47b53',rate,polarity)
  g.strokeStyle='#8296a3';line(angle(phase),13,angle(phase),216);g.setLineDash([])
 }
 g.lineWidth=5
 draw('flux','#1772b4',t.rate,t.polarity);draw('emf','#ce6125',t.rate,t.polarity)
 const cursor=angle(t.phase)
 g.lineWidth=3;g.strokeStyle='#163d56';line(cursor,12,cursor,218)
 for(const [v,c] of [[t.flux,'#1772b4'],[t.emf,'#ce6125']]){
  g.beginPath();g.arc(cursor,height(v),9,0,turn);g.fillStyle=c;g.fill();g.strokeStyle='#f9fdff';g.stroke()
 }
}
export function phaseTools(panel,s,wake,exit){
 const trace=s.trace
 const get=q=>panel.querySelector(q),lab=k=>get('[data-lab="'+k+'"]')
 const g=get('.co-phase-plot canvas').getContext('2d')
 const caption=get('.co-rule'),previous=get('.co-compare'),rate=get('[data-track=speed]')
 let last=''
 function sync(){
  const t=s.trace
  if(t!==trace)return
  const stamp=[t.phase,t.rate,t.polarity,t.loaded,t.showField,!!t.remember,s.close].join('_')
  if(stamp===last)return
  last=stamp
  g.canvas.setAttribute('aria-valuenow',String(t.phase))
  g.canvas.setAttribute('aria-valuetext',t.phase+' 度')
  for(const [k,value] of [['angle',t.phase],['flux',fmt(t.flux)],['emf',fmt(t.emf)]]){
   get('[data-meter='+k+']').textContent=value
  }
  get('[data-phase-speed]').textContent=t.polarity>0?'N → S':'S ← N'
  for(const a of phases)lab('phase'+a).setAttribute('aria-pressed',String(t.phase%360===a))
  for(const [key,flag] of [['mark',!!t.remember],['flip',t.polarity<0],['reverse',t.rate<0],['lens',s.close]])
   lab(key).setAttribute('aria-pressed',String(flag))
  lab('mark').textContent=t.remember?'清除对照':'记下这组'
  lab('lens').textContent=s.close?'查看整机':'近看线圈'
  lab('reverse').disabled=!t.rate
  lab('reverse').textContent=t.rate<0?'恢复正转':'反转线圈'
  rate.value=t.rate;get('[data-output=speed]').textContent=t.rate+' 转/分'
  previous.hidden=!t.remember
  if(t.remember){
   const r=t.remember
   previous.textContent='虚线为 '+r.phase+'°、'+r.rate+' 转/分时的对照。磁通量 '+fmt(r.flux)+'，电动势 '+fmt(r.emf)+'。'
  }
  const text=!t.rate?'线圈静止，电动势为零。':t.phase%180===0?'磁通量的绝对值最大，瞬时电动势为零。':
   t.phase%90===0?'磁通量为零，瞬时电动势的绝对值最大。':'拖动曲线，比较蓝线的斜率和橙线的正负。'
  caption.textContent=(t.loaded?(t.rate?'设定转速下的瞬时值。':''):'灯泡断开，仍可测电动势。')+text
  graph(g,t)
 }
 function refresh(){s.dirty=true;sync();wake()}
 function change(a){
  trace.phase=clamp(Math.round(a),0,360)
  setTrace(trace);refresh()
 }
 function point(e){
  const r=g.canvas.getBoundingClientRect()
  change(((e.clientX-r.left)/r.width*720-49)*360/639)
 }
 g.canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  g.canvas.setPointerCapture(e.pointerId);point(e)
 })
 g.canvas.addEventListener('pointermove',e=>{if(g.canvas.hasPointerCapture(e.pointerId))point(e)})
 g.canvas.addEventListener('keydown',e=>{
  const step=e.shiftKey?15:1
  const a={ArrowLeft:trace.phase-step,ArrowRight:trace.phase+step,Home:0,End:360}[e.key]
  if(a!=null){e.preventDefault();e.stopPropagation();change(a)}
 })
 function act(k){
  if(k==='live'){exit();return}
  if(k==='lens'){
   s.close=!s.close;s.zoom=1
   s.pitch=s.close?.93:s.opts.pitch;s.yaw=s.close?-.293:s.opts.angle
  }else traceAction(trace,k)
  refresh()
 }
 function input(el){if(el===rate){trace.rate=+rate.value;setTrace(trace);refresh()}}
 function down(hit,x,y){
  if(hit?.key!=='crank')return
  hit.first=Math.atan2(y-hit.y,x-hit.x)
  hit.phase=trace.phase
 }
 function move(hit,x,y){
  if(hit?.key!=='crank')return false
  if(Math.hypot(y-hit.y,x-hit.x)>7){
   const radians=hit.phase*turn/360+shortTurn(Math.atan2(y-hit.y,x-hit.x)-hit.first)
   change(positive(radians)*360/turn)
  }
  return true
 }
 function up(hit,tap){
  if(!tap||!hit)return
  if(hit.key==='crank')change((trace.phase+45)%360)
  else act(hit.key)
 }
 sync()
 return {act,input,sync,down,move,up}
}

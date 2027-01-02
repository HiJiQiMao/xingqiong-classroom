import {fieldFor,fieldMode} from './courses.js'
import {imageFor} from '../library/registry.js'
import {questions,focusText,fieldState,sceneBox,nearest,ascent,waterTrail,bearingAt,hitOnCircle,bound} from './state.js'
import {lighting,base,tag,ocean} from './paint.js'
import {nature} from './nature.js'
import {human} from './life.js'
import {experiment} from './lab.js'
import {math} from './math.js'
import {exhibit} from './exhibits.js'
import {mission} from './mission.js'
import {increment} from '../library/parameters.js'
import './stage.css'

const photos={'geo-25':nature,'geo-22':nature,'geoPlus-6':nature,'geo-26':nature,'physics-15':human,'bio-0':human,
 'physics-27':experiment,'physics-31':experiment,'chem-31':experiment,'chem-8':experiment,'math-6':math,'math-7':math}
const animates=new Set(['physics-31','geoPlus-6','geo-25','chem-8','math-7','bio-0'])
function elevation(id,s){
 const {mode,state}=s
 if(mode===1){
  if(id==='geo-25')return [1.54,...state.at]
  if(id==='geoPlus-6')return [1.65,.5,state.high]
  if(id==='chem-8')return [2.26,.5,.49]
  if(id==='bio-0')return [1.68,...(s.pan||[.5,.5])]
 }
 return [1,.5,.5]
}
// A single gesture belongs to one authoring surface. Pinching cancels the
// previous drag, and a released pointer never turns into a second tap.
export function fieldStage(host,course,art,index,api){
 const id=course.id,spec=fieldFor(id),paint=photos[id],cancel=new AbortController(),opts={signal:cancel.signal}
 const face=document.createElement('canvas'),ground=document.createElement('canvas')
 const baseCtx=ground.getContext('2d',{alpha:false}),g=face.getContext('2d')
 const s={id,course,g,art,w:0,h:0,px:1,t:0,phase:0,mode:fieldMode(id,index),labels:true,clock:0,zoom:1,images:{},state:null}
 let hasUpdate=false,disposed=false,ready=false,scene=null,cache='',frame=0,last=0,until=0,locked=null,pinch=null,visible=true,failed=false
 let inputFrame=0,queued=null
 const points=new Map(),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const film=document.createElement('div');film.className='field-window';film.append(ground,face)
 host.replaceChildren(film);host.classList.add('field-view');host.dataset.field=id
 ground.className='field-ground';ground.setAttribute('aria-hidden','true')
 face.className='field-face';face.tabIndex=0;face.setAttribute('role','group')
 face.setAttribute('aria-label',course.title)
 const dock=document.createElement('div');dock.className='field-ui'
 dock.innerHTML=`<div class="field-copy"><strong></strong><span></span></div>
 <div class="field-modes" role="group" aria-label="实景视角">${spec.modes.map((name,i)=>`<button type="button" data-field-mode="${i}">${name}</button>`).join('')}<button type="button" data-field-task aria-pressed="false">任务</button></div>
 <div class="field-stops" role="group" aria-label="实景关键步骤" data-scrollable>${spec.stops.map(([name,v])=>`<button type="button" data-field-stop="${v}">${name}</button>`).join('')}</div>
 <div class="field-ask"><b>想一想</b>${questions[id]}</div>
 <span class="field-wait" role="status">正在打开实景…</span>`
 host.append(dock)
 const goal=mission(host,dock,s,{...api,recall:place,inspect(value,time,mode){
  if(id==='chem-31'&&s.mode!==0)choose(0)
  api.set(value,time);choose(mode)
 }},()=>{resize();render()},cancel.signal)
 const headline=dock.querySelector('.field-copy strong'),detail=dock.querySelector('.field-copy span')
 const hint=host.closest('#lesson12')?.querySelector('.l12-touch')
 const special={
  'physics-15':'拖动镜片对照，拖动镜外区域调节矫正程度',
  'bio-0':'拖动显微视野，使用预设或滑块调节浓度',
  'chem-31':'拖动放大镜观察晶面，调节进度返回模拟',
  'physics-31':'在压载舱内上下拖动调节水位',
  'math-6':'沿圆周拖动船的位置，比较两条视线',
  'geo-22':'在温度曲线上拖动，读取不同海拔的气温',
  'geo-26':'在曲线上拖动，比较同一港口的潮差',
  'physics-27':'在曲线上拖动，或上下移动测压探头'
 }
 let shownHint
 function help(){
  const next=s.mode===1&&special[id]||spec.hint
  if(next===shownHint)return
  shownHint=next;face.title=next
  face.setAttribute('aria-label',course.title+'。'+next+'。方向键调节参数，加减键缩放，0 复位。')
  if(hint?.lastChild?.nodeType===Node.TEXT_NODE)hint.lastChild.textContent=next
 }
 const buttons=[...dock.querySelectorAll('[data-field-mode]')],stops=[...dock.querySelectorAll('[data-field-stop]')]
 const setActive=(button,on)=>{if(button.getAttribute('aria-pressed')!==String(on))button.setAttribute('aria-pressed',String(on))}
 function syncButtons(){
  help()
  const message=focusText(s)
  const title=id==='chem-31'&&s.mode?'晶体形态':s.state.headline
  if(headline.textContent!==title)headline.textContent=title
  if(detail.textContent!==message)detail.textContent=message
  let active=-1,dist=Infinity
  spec.stops.forEach(([,v],j)=>{
   const delta=Math.abs(v-s.t)
   if(delta<dist){active=j;dist=delta}
  })
  if(dist>.006)active=-1
  if(id==='geo-25')active=s.state.i
  if(id==='geo-22')active=spec.stops.findIndex(([label])=>s.state.belt.includes(label))
  if(id==='math-6')active=s.state.sight===60?0:s.state.sight===120?1:s.state.deg===30?2:3
  if(id==='physics-31')active=s.state.net>0?0:s.state.net===0?1:2
  if(id==='bio-0')active=s.state.d===0?1:s.state.d<0?0:s.t>.88?3:2
  for(const [j,b] of buttons.entries())setActive(b,j===s.mode)
  for(const [j,b] of stops.entries())setActive(b,j===active)
  if(face.getAttribute('aria-description')!==s.state.reading)face.setAttribute('aria-description',s.state.reading)
 }
 function resize(){
  s.cinema=!!host.closest('.l12-cinema')
  const a=host.clientWidth,b=host.clientHeight
  if(a<2||b<2)return false
  const onTask=goal.active()
  const ratio=a/b,layout=onTask?(a>605&&(ratio>1.42||b<535)?'wide':'tall'):ratio>2.14&&a>600?'wide':ratio<1.29&&b>290?'tall':'overlay'
  const wide=layout==='wide',tall=layout==='tall'
  const rail=onTask?bound(a*.285,Math.min(258,a*.41),410):bound(a-b*1.8,Math.min(222,a*.26),a*.31)
  const w=wide?Math.round(Math.min(b*2.02,a-rail)):a
  const review=host.classList.contains('field-solved')
  const reserved=onTask?Math.min(295,Math.max(216,b*.47),b*(review&&b<240?.70:.635)):113
  const h=tall?Math.floor(Math.min(b-reserved,a*(id==='geo-25'||id==='geo-22'?.658:.722))):b
  const px=Math.min(window.devicePixelRatio||1,2,2560/Math.max(w,1),1800/Math.max(h,1))
  if(s.w===w&&s.h===h&&px===s.px&&s.layout===layout)return false
  s.layout=layout;stop()
  host.dataset.fieldLayout=layout
  if(layout==='overlay'&&s.cinema){
   const bounds=host.getBoundingClientRect(),tools=host.closest('.l12-view')?.querySelector('.l12-model-tools')
   const lo=(tools?.getBoundingClientRect().right||bounds.left)-bounds.left
   const hi=dock.querySelector('.field-modes').getBoundingClientRect().left-bounds.left
   s.titleSpace=hi-lo;s.titleX=(lo+hi)/2
  }
  host.style.setProperty('--fw',w+'px');host.style.setProperty('--fh',h+'px')
  Object.assign(s,{w,h,px,fs:bound(Math.min(w/53,h/30),12,21)})
  for(const c of [ground,face]){c.width=Math.floor(w*px);c.height=Math.floor(h*px)}
  scene?.resize(w,h,px)
  cache='';return true
 }
 function backdrop(){
  const {w,h,px,box,mode,images}=s
  const image=id==='chem-31'&&!mode?images.dish:images[spec.image]
  const k=[box.left,box.top,box.width,mode,id==='physics-15'&&!mode?s.state.error:''].join('/')
  if(k===cache)return
  cache=k
  baseCtx.setTransform(px,0,0,px,0,0)
  const soft=id==='physics-15'
  // Fill the blur kernel beyond the viewport so clocktower edges do not darken.
  if(soft){
   const ax=box.width/box.height
   const width=Math.max(w,h*ax)*1.12,height=width/ax
   baseCtx.save();baseCtx.filter='blur('+Math.max(8,px*h*.037)+'px) brightness(58%)'
   baseCtx.drawImage(image,(w-width)/2,(h-height)/2,width,height);baseCtx.restore()
  }
  const blur=id==='physics-15'?(mode?1:s.state.error)*Math.max(3.5,box.height*.017):0
  base({...s,g:baseCtx},image,blur)
 }
 function fail(message){
  if(disposed||failed)return
  failed=true;cancelAnimationFrame(frame)
  queueMicrotask(()=>{if(!disposed)api.fallback(message)})
 }
 function render(){
  if(disposed||!ready||!s.w||!s.h||!s.state||failed)return
  const {px,w,h,labels,state}=s
  const [factor,x,y]=elevation(id,s)
  const ar=w/h
  const aspect=['chem-8','geo-22','geoPlus-6','physics-27'].includes(id)?bound(ar,1.63,2.04):1672/941
  s.box=sceneBox(w,h,scene&&id==='physics-31'?1:s.zoom*factor,x,y,aspect)
  s.chart=null;s.circle=null;s.glass=null
  try{
   backdrop()
   g.setTransform(px,0,0,px,0,0);g.clearRect(0,0,w,h)
   scene?.draw(s)
   g.save();paint(s);g.restore()
   lighting(s)
   if(labels&&s.layout==='overlay'&&w>410&&h>220&&(!s.cinema||s.titleSpace>13*s.fs)){
    const label=id==='chem-31'&&s.mode?'晶体形态':state.headline
    tag(s,label,s.cinema?s.titleX:Math.max(s.fs*3.4,Math.min(w*.12,117)),Math.max(29,s.fs*1.92),ocean,s.fs*1.06)
   }
  }catch(error){
   console.warn('实景绘制失败',id,error);fail('实景资源暂时无法显示，已切换到同步图解。')
  }
 }
 function pulse(now){
  frame=0
  if(disposed||!visible||document.hidden||failed||!ready||reduce.matches)return
  if(now>=until||api.playing()||host.closest('.pd-drawing')||document.querySelector('dialog[open]:not(#lesson12)'))return
  if(!last||now-last>=45){
   s.clock+=last?Math.min(90,now-last)/1000:0;last=now;render()
  }
  frame=requestAnimationFrame(pulse)
 }
 function wake(ms=2600){
  if(!animates.has(id)||reduce.matches||!ready||document.hidden||!visible)return
  until=performance.now()+ms
  if(!frame&&!api.playing()){last=0;frame=requestAnimationFrame(pulse)}
 }
 function stop(){cancelAnimationFrame(frame);frame=0;until=0;last=0}
 function update(t,phase,labels){
  if(disposed)return
  if(!s.w)resize()
  if(api.playing())s.clock+=Math.max(0,Math.min(.15,phase-s.phase))
  const changed=t!==s.t,advanced=phase!==s.phase
  if(hasUpdate&&changed&&id==='chem-31'&&s.mode){s.mode=0;s.zoom=1;s.viewer=null;cache='';scene?.reset(0);api.select(0)}
  hasUpdate=true
  Object.assign(s,{t,phase,labels,state:fieldState(id,t,phase,art)})
  if(ready&&(changed||advanced))goal.changed()
  syncButtons();render()
  if(changed&&!api.playing())wake(1600)
  return s.state.reading
 }
 function reset(){s.zoom=1;s.viewer=null;s.pan=null;scene?.reset(s.mode);cache='';render();wake()}
 function zoom(f){
  if(id==='physics-31'&&scene)scene.zoom(f)
  else s.zoom=bound(s.zoom*f,1,2.6)
  render()
 }
 function choose(i){
  s.mode=fieldMode(id,i);syncButtons();reset();api.select(s.mode)
 }
 function place(value,time){
  if(id==='chem-31'&&s.mode)choose(0)
  api.set(value,time)
 }
 dock.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.fieldMode!=null)choose(+b.dataset.fieldMode)
  if(b.dataset.fieldStop!=null)place(+b.dataset.fieldStop,id==='physics-31'?0:undefined)
 },opts)
 function local(e){
  const b=face.getBoundingClientRect()
  return [(e.clientX-b.left)*s.w/b.width,(e.clientY-b.top)*s.h/b.height]
 }
 function distance(){
  const [[x,y],[a,b]]=[...points.values()]
  return Math.max(3,Math.hypot(x-a,y-b))
 }
 function gesture(x,y,move){
  const {box,mode,w,h,chart}=s
  const [u,v]=box.uv(x,y),dx=x-locked.x,dy=y-locked.y
  if(locked.lens&&s.glass){
   const {r}=s.glass
   s.viewer=[bound(x-locked.lens[0],r+7,w-r-7)/w,bound(y-locked.lens[1],r+7,h-r-7)/h]
   render();return
  }
  if(mode===1&&id==='bio-0'){
   const [cx,cy]=locked.center
   s.pan=move?[bound(cx-dx/box.width,.23,.77),bound(cy-dy/box.height,.37,.63)]:[bound(u,.23,.77),bound(v,.37,.63)]
   render();wake(1400);return
  }
  if(locked.plot&&chart)return api.set(bound((x-chart.x)/chart.a))
  if(id==='physics-31'){
   if(mode===1&&s.sub){
    const {k,project}=s.sub
    // Sample the pressure tank in screen space, even after a zoom.
    const base=project(0,-.5,.67)[1],cap=project(0,.5,.67)[1]
    return api.set(bound(move?locked.value-dy/Math.max(1,k):(base-y)/Math.max(1,base-cap)),0)
   }
   if(move){scene?.turn(x-locked.lastX,y-locked.lastY);render();wake(1150)}
   return
  }
  let t
  if(locked.map&&s.circle){
   const {cx,cy}=s.circle
   if(Math.hypot(x-cx,y-cy)>5)t=bearingAt(x,y,cx,cy)
  }else switch(id){
   case 'geo-25':case 'geo-22':
    t=nearest(id==='geo-25'?waterTrail:ascent,u,v)
    break
   case 'physics-27':t=(v-.195)/.6;break
   case 'math-7':t=.5+(x-w/2)/(6*s.unit);break
   case 'geoPlus-6':t=move?locked.value+dy/(h*.57):(v-.14)/.7;break
   case 'chem-8':
    if(!move)t=locked.value>.5?0:1
    else t=locked.value-dy/(h*.42)+dx/(w*.83)
    break
   default:t=move?locked.value+dx/(w*.73):(x/w-.10)/.80
  }
  if(Number.isFinite(t))api.set(bound(t))
 }
 // One update per paint even on high frequency pen and trackpad devices.
 function flushMove(){
  inputFrame=0
  if(!queued||disposed||!locked)return
  const [x,y]=queued;queued=null
  gesture(x,y,true);locked.lastX=x;locked.lastY=y
 }
 function clearMove(){
  cancelAnimationFrame(inputFrame);inputFrame=0;queued=null
 }
 face.addEventListener('pointerdown',e=>{
  if(e.button!==0||!s.box||disposed)return
  face.setPointerCapture(e.pointerId)
  const [x,y]=local(e),c=s.circle,q=s.chart,l=s.glass
  const offset=l&&Math.hypot(x-l.x,y-l.y)<=l.r?[x-l.x,y-l.y]:id==='chem-31'&&l?[0,0]:null
  points.set(e.pointerId,[x,y])
  if(points.size>1){clearMove();locked=null;pinch=distance();return}
  locked={x,y,lastX:x,lastY:y,value:s.t,lens:offset,center:s.pan||[.5,.5],moved:false,map:c&&hitOnCircle(x,y,c.cx,c.cy,c.r),
   plot:q&&x>=q.x-8&&x<=q.x+q.a+8&&y>=q.y-12&&y<=q.y+q.b+12}
 },opts)
 face.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return
  const [x,y]=local(e);points.set(e.pointerId,[x,y])
  if(pinch&&points.size===2){const next=distance();zoom(next/pinch);pinch=next;return}
  if(!locked||!locked.moved&&Math.hypot(x-locked.x,y-locked.y)<(e.pointerType==='touch'?5:2))return
  locked.moved=true;queued=[x,y]
  if(!inputFrame)inputFrame=requestAnimationFrame(flushMove)
 },opts)
 function release(e){
  if(!points.delete(e.pointerId))return
  if(locked&&e.type==='pointerup'){
   if(!locked.moved)gesture(...local(e),false)
   else if(queued){cancelAnimationFrame(inputFrame);flushMove()}
  }
  clearMove();pinch=null;locked=null
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])face.addEventListener(name,release,opts)
 face.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))},{...opts,passive:false})
 face.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  const dir={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]
  if(dir)api.set(bound(s.t+dir*increment(course)*(e.shiftKey?5:1)))
  else if(e.key==='0')reset()
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.14:1.14)
  else return
  e.preventDefault();e.stopPropagation()
 },opts)
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(!visible)stop()
  else if(ready){render();wake(1350)}
 }):null
 observer?.observe(host)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(visible)render()},opts)
 async function open(){
  if(window.OrbitPending)await window.OrbitPending
  if(disposed)return
  const assets=await Promise.all(spec.assets.map(async key=>[key,await imageFor('field-'+key)]))
  if(disposed)return
  if(assets.some(([,image])=>!image))return fail('实景图片缺失，已切换到同步图解。')
  s.images=Object.fromEntries(assets)
  // Reuse the globe texture already packed with the astronomy lessons.
  if(id==='geo-26'){
   const lunarMap=await imageFor('relief-satellite')
   if(disposed)return
   s.images.moon=lunarMap
  }
  if(['physics-31','geoPlus-6','chem-31'].includes(id)){
   scene=exhibit(id,s.images,()=>fail('设备三维显示已中断，已切换到同步图解。'))
   if(!scene)return fail('当前设备无法使用 WebGL，已显示互动图解。')
   scene.canvas.className='field-web';face.before(scene.canvas)
   if(s.w)scene.resize(s.w,s.h,s.px)
   scene.reset(s.mode)
  }
  ready=true;dock.querySelector('.field-wait').remove();goal.restore();resize();render();host.dataset.ready='true';wake(4200)
 }
 open().catch(error=>{if(!disposed){console.warn('实景资源未能载入',error);fail('当前设备无法载入实景，已切换到同步图解。')}})
 function snapshot(){
  if(!ready||failed||disposed)throw Error('场景加载中')
  stop();render()
  const c=document.createElement('canvas');c.width=face.width;c.height=face.height
  const ctx=c.getContext('2d')
  ctx.drawImage(ground,0,0)
  if(scene)ctx.drawImage(scene.canvas,0,0)
  ctx.drawImage(face,0,0)
  return c.toDataURL('image/png')
 }
 function dispose(){
  if(disposed)return
  disposed=true;stop();clearMove();cancel.abort();observer?.disconnect();points.clear();scene?.dispose();scene=null
  host.classList.remove('field-view','field-on-task','field-solved','field-variant');delete host.dataset.field;delete host.dataset.ready
  delete host.dataset.fieldLayout;host.style.removeProperty('--fw');host.style.removeProperty('--fh')
  host.replaceChildren();face.width=ground.width=1;face.height=ground.height=1;s.images={}
 }
 return {update,resize,zoom,reset,snapshot,dispose,escape(){if(s.zoom>1||s.viewer||s.pan||scene?.adjusted){reset();return true}return goal.escape()},
  pause(){stop()},get ready(){return ready},get hint(){return spec.hint}}
}

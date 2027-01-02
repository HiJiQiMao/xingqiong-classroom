import {Wind,Video,ChevronDown,ChevronLeft,ChevronRight,X,Sun,CloudSun,CloudSnow,Pause,Play,ArrowUpRight,RotateCcw} from 'lucide'
import {svg} from './markup.js'
import {skies,bearings,setWatch,setSpeed,equilibrate} from './tidewatch.js'
import {newTrack,boardTrack,advanceTrack,trackFrame,tracks,swingTrack} from './tracking.js'
import './watch.css'

const text=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const button=(key,label,icon='',glyph=false)=>`<button type="button" data-ops="${key}" title="${label}" aria-label="${label}">${icon?svg(icon,18):''}${glyph?'':label}</button>`
const range='<input type="range" min="2" max="14" step="0.5" data-breeze aria-label="设定模拟风速，单位米每秒">'
const markup=()=>`
 <section class="co-mixer" aria-label="搅拌对照模拟" hidden>
  <div><strong>搅拌对照</strong><small>教学模拟</small></div>
  <div><span>01　恒速</span><b>12 转/分</b></div>
  <label for="co-rpm"><span>02　调速</span><b data-rate></b></label>
  <input id="co-rpm" type="range" min="0" max="100" step="1" value="80" aria-label="调节二号罐搅拌强度">
  <div class="co-mixes">${button('low','低速')}${button('high','高速')}</div>
 </section>
 <section class="co-met" aria-label="海湾控制" hidden>
  <div class="co-met-row">
   <button type="button" data-ops="weather" aria-expanded="false" aria-controls="co-atmos" title="调整天气和风向">
    ${svg(Wind,21)}<b data-airspeed>7.7</b><small>m/s</small>${svg(ChevronDown,15)}
   </button>
   <label class="co-met-speed" title="拖动调节风速">${range}</label>
   ${button('film','实时跟拍',Video)}
  </div>
  <section class="co-wx" id="co-atmos" hidden aria-label="海湾气象模拟">
   <div class="co-wx-title"><div>海湾气象<span>教学模拟</span></div>${button('close','收起气象台',X,true)}</div>
   <div class="co-wx-modes">${Object.keys(skies).map((k,i)=>button(k,skies[k].name,[CloudSun,Sun,Wind,CloudSnow][i])).join('')}</div>
   <div class="co-wx-flow"><label>风速 <b data-airspeed></b> m/s</label>${range}
   <div>${button('west',bearings.west)}${button('east',bearings.east)}</div></div>
   <div class="co-wx-meter">
    <span>风机相对功率<b data-power></b><i></i></span>
    <span>海面起伏<b data-surface></b><i></i></span>
   </div>
   <p data-reason></p>
   <div class="co-wx-pairs">${button('snapshot','记下 A 组')}${button('erase','重新记录',RotateCcw,true)}</div>
   <div data-comparison hidden></div>
   <div class="co-wx-jump"><button type="button" data-point="power">发电实验 ${svg(ArrowUpRight,15)}</button><button type="button" data-point="buoy">测浪浮标 ${svg(ArrowUpRight,15)}</button></div>
  </section>
 </section>
 <aside class="co-response" hidden aria-label="风力响应">
 <div><span>相对功率</span><b></b></div><div><span>海面起伏</span><b></b></div>
 <svg viewBox="0 0 166 39" aria-hidden="true"><path d="M0 37H166M0 20H166M0 3H166"/><polyline/><polyline/></svg>
 </aside>
 <section class="co-track" hidden aria-label="跟拍机位">
  <div class="co-track-guide"><b></b><span></span></div>
  <div class="co-track-buttons">
   ${button('prev','上个机位',ChevronLeft,true)}
   <div role="group" aria-label="锁定机位">${tracks.map(([id,name])=>button(id,name)).join('')}</div>
   ${button('next','下个机位',ChevronRight,true)}
   ${button('autoCut','自动运镜',Play)}
   ${button('back','退出跟拍',X,true)}
  </div>
 </section>`

export function watchPanel(root,watch,{opts,reduced,closeDrawer,focus,api,paused,manual,hold}){
 root.querySelector('.co-live').insertAdjacentHTML('beforeend',markup())
 const q=s=>root.querySelector(s),btn=k=>q('[data-ops="'+k+'"]')
 const mixer=q('.co-mixer'),mixRange=q('#co-rpm'),rate=q('[data-rate]')
 const panel=q('.co-met'),control=q('.co-wx'),deck=q('.co-track'),flight=newTrack()
 const fields=[...root.querySelectorAll('[data-airspeed]')]
 const ranges=[...root.querySelectorAll('[data-breeze]')]
 const load=q('[data-power]'),waves=q('[data-surface]'),status=q('[data-reason]')
 const power=load.nextElementSibling,water=waves.nextElementSibling
 const note=q('[data-comparison]'),save=btn('snapshot'),erase=btn('erase')
 const guide=q('.co-track-guide b'),caption=q('.co-track-guide span')
 const clock=btn('autoCut'),toggle=btn('film'),drop=btn('weather')
 const response=q('.co-response'),numbers=response.querySelectorAll('b'),lines=response.querySelectorAll('polyline')
 const plot=[],samples=39
 let reportUntil=-1
 const on=(key,v)=>btn(key).setAttribute('aria-pressed',String(v))
 let stamp=-1,previous=null,shots=[],lastIndex='',lastScale=0
 function board(open){
  control.hidden=!open
  root.classList.toggle('co-weather',open)
  mixer.hidden=open||tracks[flight.index]?.[0]!=='chem'
  drop.setAttribute('aria-expanded',String(open))
  if(open)closeDrawer()
  update(true)
 }
 function update(force=false){
  if(panel.hidden||!force&&watch.t>=stamp&&watch.t-stamp<.158)return
  stamp=watch.t
  if(!mixer.hidden){
   text(rate,Math.round((.64+6.45*watch.mix)*30/Math.PI)+' 转/分')
   on('low',watch.mixGoal===.06);on('high',watch.mixGoal===1)
  }
  for(const el of fields)text(el,watch.wind.toFixed(1))
  const v=watch.mode==='manual'?watch.setpoint:watch.wind
  const level=Math.min(100,Math.max(0,(v-2)*100/12))
  for(const range of ranges){
   const target=Math.max(2,Math.min(14,Math.round(2*v)*.5))
   if(+range.value!==target)range.value=target
   if(force||Math.abs(level-lastScale)>.6)range.style.setProperty('--fill',level.toFixed(1)+'%')
  }
  if(force||Math.abs(level-lastScale)>.6)lastScale=level
  const n=Math.round(100*watch.output),s=Math.round(100*watch.sea)
  if(!force||!plot.length){
   plot.push([n,s])
   if(plot.length>samples)plot.shift()
  }
  response.hidden=!control.hidden||!mixer.hidden||watch.t>=reportUntil
  if(!response.hidden){
   text(numbers[0],n+'%');text(numbers[1],s<18?'微弱':s<52?'平缓':s<79?'明显':'强烈')
   for(let k=0;k<2;k++)lines[k].setAttribute('points',plot.map((pair,i)=>((i+samples-plot.length)*165/(samples-1)).toFixed(1)+','+(37-.34*pair[k]).toFixed(1)).join(' '))
  }
  if(control.hidden)return
  if(force){
   for(const id in skies)on(id,watch.mode===id)
   for(const id in bearings)on(id,watch.bearing===id)
  }
  text(load,n+'%');text(waves,s<18?'微弱':s<52?'平缓':s<79?'明显':'强烈')
  power.style.setProperty('--fill',n+'%');water.style.setProperty('--fill',s+'%')
  text(status,manual()?'采水架由你操控。比较风速改变后叶片和海面的响应。':watch.hoisting?'强风触发收缆。风速回落后，海浪还会持续一会儿。':'拖动风速，对比叶片和海面谁先变化。风大时，船尾会自动收缆。')
 }
 function compare(reset=false){
  if(reset)shots=[]
  else{
   if(shots.length===2)shots=[]
   shots.push([watch.wind.toFixed(1),Math.round(100*watch.output),Math.round(100*watch.sea)])
  }
  note.hidden=erase.hidden=!shots.length
  text(save,['记下 A 组','记下 B 组','重新记录 A 组'][shots.length])
  note.replaceChildren()
  for(const [i,[speed,p,s]]of shots.entries()){
   const row=document.createElement('div')
   row.textContent=(i?'B':'A')+'　'+speed+' m/s　功率 '+p+'%　起伏指数 '+s
   note.append(row)
  }
 }
 function displayTrack(){
  const {index:i,auto}=flight,active=i>=0,key=i+':'+auto
  if(lastIndex===key)return
  lastIndex=key
  root.classList.toggle('co-tracking',active)
  deck.hidden=!active
  mixer.hidden=!active||tracks[i][0]!=='chem'||!control.hidden
  if(active)update(true)
  on('film',active)
  toggle.title=active?'退出跟拍':'依次跟拍基地作业'
  if(!active)return
  text(q('.co-place'),tracks[i][1]+'跟拍')
  text(guide,'0'+(i+1)+'  /  '+tracks[i][1])
  text(caption,tracks[i][2])
  clock.innerHTML=svg(auto?Pause:Play,16)+'<span>'+(auto?'锁定机位':'自动运镜')+'</span>'
  clock.setAttribute('aria-label',auto?'锁定当前机位':'自动运镜')
  clock.title=clock.getAttribute('aria-label')
  clock.setAttribute('aria-pressed',String(auto))
  for(const [j,[id]]of tracks.entries())on(id,i===j)
  fitTrack()
 }
 function fitTrack(){
  if(flight.index<0||deck.hidden)return
  const el=btn(tracks[flight.index][0]),rail=el.parentElement
  if(rail.scrollWidth>rail.clientWidth){
   rail.scrollLeft=el.offsetLeft-(rail.clientWidth-el.offsetWidth)/2
  }
 }
 function track(id,auto=false){
  board(false);closeDrawer()
  boardTrack(flight,id,auto,previous,reduced)
  displayTrack();focus();api.request(true)
 }
 function adjusted(){
  if(flight.auto){flight.auto=false;displayTrack()}
  hold()
  reportUntil=watch.t+7.5
  if(paused())equilibrate(watch)
  update(true);api.touch()
 }
 function action(key){
  if(key==='low'||key==='high'){changeMix(key==='low'?6:100);return}
  if(key==='weather'){board(control.hidden);return}
  if(key==='close'){board(false);drop.focus({preventScroll:true});return}
  if(key==='snapshot'||key==='erase'){compare(key==='erase');return}
  if(key==='autoCut'){flight.auto=!flight.auto;displayTrack();focus();api.request(true);return}
  if(key==='film'||key==='back'){return flight.index<0?track(tracks[0][0],true):track('')}
  if(key==='prev'||key==='next')return track(tracks[(flight.index+tracks.length+(key==='prev'?-1:1))%tracks.length][0])
  if(tracks.some(c=>c[0]===key))return track(key)
  setWatch(watch,key);adjusted()
 }
 function changeMix(num){
  if(flight.auto){flight.auto=false;displayTrack()}
  watch.mixGoal=num*.01
  if(paused())watch.mix=watch.mixGoal
  mixRange.value=String(num)
  mixRange.style.setProperty('--pct',num+'%')
  update(true);api.touch()
 }
 const observer=new ResizeObserver(fitTrack)
 observer.observe(deck)
 opts.signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
 mixRange.addEventListener('input',()=>changeMix(+mixRange.value),opts)
 for(const range of ranges)range.addEventListener('input',()=>{setSpeed(watch,+range.value);adjusted()},opts)
 for(const range of ranges)range.addEventListener('change',()=>{if(document.activeElement===range&&range.matches(':not(:focus-visible)'))range.blur()},opts)
 compare(true)
 return {
  action,track,close:()=>board(false),
  get subject(){return tracks[flight.index]?.[0]},
  get tracking(){return flight.index>=0},get auto(){return flight.auto},get open(){return !control.hidden},
  reset(){reportUntil=-1;response.hidden=true;board(false);boardTrack(flight,'');displayTrack();previous=null},
  visibility(allowed){panel.hidden=!allowed;if(!allowed){board(false);response.hidden=true}else update(true)},
  frame(shot,aspect,dt,simDt){
   if(flight.index>=0||flight.from){
    advanceTrack(flight,dt,simDt,previous,reduced)
    trackFrame(shot,flight,watch,aspect);displayTrack()
   }
   previous=shot.pose
   update()
  },
  orbit(dx,dy,zoom){swingTrack(flight,dx,dy,zoom);displayTrack();api.touch()}
 }
}

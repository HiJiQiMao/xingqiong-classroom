import {approachBay,debutDuration} from './arrival.js'
import {watchPanel} from './watch-panel.js'
import {createWatch,advanceWatch} from './tidewatch.js'
import {buildCoast} from './world.js'
import {desks,newDesk,resetCamera,moveCamera,endTrace} from './instruments.js'
import {deskMarkup,controls} from './desk-ui.js'
import {centers,mainViews,viewpoints,voyage,clamp,stationFor,cableState,seaGauge,wetLens,moonTarget,scopeOffset} from './plan.js'
import {lunarView,showLunar} from './lunar.js'
import {macroFocus,nearText} from './closeup.js'
import {observation,markStation,faceStation} from './solar.js'
import {dialState,changeHour,setRod,benchView,restoreBench,tickSweep,benchPose,traceDay,toggleSweep,timeWindow} from './gnomon.js'
import {adjustSun,refreshSun,setLatitude,sundialPanel,showShadow} from './sundial.js'
import './sundial.css'
import {pierWalk} from './stroll.js'
import {stationCamera} from './camera.js'
import {campusMarkup,zoneMarkup,vehicleMarkup,samplerMarkup,opticsMarkup,filmMarkup,functions,iconOnly} from './markup.js'
import './style.css'
import './panel-fit.css'
import {wavePanel,waveMarkup} from './wave-panel.js'
import {addLevel,syncDepth} from './depth-meter.js'
import {bottleLens,createSampler,tickSampler,selectBottle,collectBottle,resetBottles} from './bottles.js'
import {samplingPanel} from './sampling-panel.js'
import './sampling.css'
import {switchStops} from './destinations.js'
import {openOptics,closeOptics} from './polarization.js'
import './destinations.css'
import {newWave,progressWave} from './swell.js'
import './waves.css'

function fill(root){
 if(!root.isConnected)return
 for(const i of root.querySelectorAll('img[data-cover]:not([src])')){
  const name=i.dataset.cover
  if(window.media?.[name])i.src=window.media[name]
  else if(!window.OrbitLocal?.embedded)i.src=new URL('./covers/'+name,document.baseURI).href
 }
}
const focus=el=>el?.focus({preventScroll:true})
const dist=points=>Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y)

export function coastalCenter(dialog,api){
 const {signal,reduced}=api,opts={signal}
 const root=document.createElement('section')
 root.className='co-shore';root.hidden=true;root.setAttribute('aria-label','星穹国际科考站')
 root.innerHTML=campusMarkup();dialog.append(root)
 const q=s=>root.querySelector(s),btn=key=>q('[data-coast="'+key+'"]')
 const landing=q('.co-welcome'),live=q('.co-live'),picture=q('.co-photo img')
 const progress=q('.co-loading span')
 const drawer=q('.co-drawer'),panel=q('.co-zone'),film=q('.co-film'),wait=q('.co-loading')
 const pins=q('.co-pins'),veil=q('.co-veil'),area=q('.co-touch'),hint=q('.co-hint'),flatTip=q('.co-flat')
 const more=q('.co-more')
 const buttons=[...pins.children],stops=[...q('.co-ticks').children]
 const lens=stationCamera(reduced),fingers=new Map(),places=new Map()
 const study={...observation(),dial:dialState()}
 const dial=study.dial
 const wave=newWave(reduced),watch=createWatch()
 let waveUI=null
 const scope={altitude:32,azimuth:13,active:false,guide:true,cover:0,closed:false,viewer:false,degrees:135,zoom:1}
 const gear={position:0,target:null,height:0,wet:false,lens:wetLens(),lamp:true,samples:[],rack:createSampler()}
 let samplesUI,cableInput,cableReading,heightReading,heightStamp='',diveCopy,pressureReading,depthTip
 const rig={lift:.86,grip:0,clamp:false,yaw:0,motor:false,angle:0}
 const inspect=macroFocus(rig,reduced)
 let desk=null,tools=null,activePart=null,deviceMoving=false
 const savedDesk=new Map()
 let warmId=0
 let ready=false,active='',world,loading=null,serial=0,flat=false,night=false,clean=false,paused=reduced,visited=false
 let voyageIndex=-1,elapsed=0,playing=false,clock=0,first=true,moving=false
 let custom=false,gesture=null,soon=0,sx=0,sy=0
 let w=0,h=0,panelBias=0,panelRise=0,aspect=1
 const isTour=()=>voyageIndex>=0
 const visible=()=>active==='explore'||active==='map'
 const repaint=()=>api.request(true)
 const ops=watchPanel(root,watch,{opts,reduced,api,closeDrawer:()=>closeDrawer(),focus:()=>focus(area),paused:()=>paused,manual:()=>gear.manual,hold:()=>endFly(true)})
 let debut=null,opening=0,autoEnter=false
 let closeRange=false,localView='',freeLabel=''
 const whereLabel=q('.co-place')
 function updateLocation(shot){
  if(ops.tracking||isTour()||desk||study.open||!['bay','deck','vessel','pier'].includes(lens.view))return
  const [x,y,z]=shot.eye
  closeRange=lens.view==='bay'&&Math.hypot(x,y,z)<44
  localView=closeRange&&Math.hypot(x+17,z-12)<22?'power':closeRange&&Math.hypot(x-17,z-12)<17?'chem':''
  const next=localView?viewpoints[localView].name:closeRange?'中央栈桥':viewpoints[lens.view].name
  if(freeLabel!==next||whereLabel.textContent!==next){freeLabel=next;whereLabel.textContent=next}
  if(!debut&&lens.view==='bay'&&pins.hidden!==closeRange){
   pins.hidden=closeRange
   if(closeRange)places.clear()
  }
 }
 function endFly(adopt=false){
  if(!debut)return
  if(adopt&&debut.eye){lens.adopt(debut,aspect);custom=true}
  debut=null;opening=0;root.classList.remove('co-flying');btn('takeover').hidden=true
  if(!isTour()&&!flat&&lens.view==='bay'){pins.hidden=adopt&&closeRange;places.clear()}
 }
 const walk=pierWalk(root,reduced,repaint,()=>choose('hall'),()=>lens.skipBlend())
 q('.co-path input').addEventListener('input',e=>walk.seek(+e.target.value/1000),opts)
 const photo=()=>{
  if(!picture.hasAttribute('src')){
   picture.dataset.cover='coast-arrival.webp'
   if(window.OrbitPending)Promise.resolve(window.OrbitPending).then(()=>fill(root))
   else fill(root)
  }
 }
 function show(mode){
  active=mode
  root.hidden=!mode
  dialog.classList.toggle('bay-shore',!!mode)
  if(mode)dialog.dataset.status=mode
  root.dataset.state=mode
  landing.hidden=visible()
  live.hidden=!visible()
  const pending=mode==='boarding'
  wait.hidden=!pending
  root.setAttribute('aria-busy',String(pending))
  for(const b of landing.querySelectorAll('.co-entry-actions button'))b.disabled=pending
  flatTip.hidden=!flat
  root.classList.toggle('co-fallback',flat)
  if(mode==='arrival'||pending||flat)photo()
  const preview=q('.co-boarding-scene img')
  if(!reduced&&!flat&&(mode==='arrival'||pending||root.classList.contains('co-starting'))){
   preview.dataset.cover='coast-window.webp'
   if(window.OrbitPending)window.OrbitPending.then(()=>{if(preview.isConnected&&preview.dataset.cover)fill(root)})
   else fill(root)
  }else{
   delete preview.dataset.cover;preview.removeAttribute('src')
  }
 }
 const closeDrawer=()=>{
  drawer.hidden=true;btn('centers').setAttribute('aria-expanded','false')
  root.classList.remove('co-menu')
 }
 const setClean=on=>{
  clean=on;root.classList.toggle('co-bare',clean)
  closeDrawer();ops.close()
  measure();focus(area);repaint()
 }
 function hide(){
  endFly();ops.reset();autoEnter=false;root.classList.remove('co-warming')
  study.open=dial.active=dial.playing=false;study.meridian=null
  leaveDesk()
  serial++;cancelWarm();fingers.clear();gesture=null
  closeDrawer()
  clean=false;root.classList.remove('co-bare','co-starting')
  voyageIndex=-1;playing=false
  show('')
 }
 function arrival(auto=false){
  api.suspend()
  hide();show('arrival')
  focus(btn('explore'))
  // Draw the entrance immediately. While the first real frame is compiled
  // every action remains available. A later explicit choice owns the serial.
  if(auto&&!reduced&&!visited)enter('bay',false,true)
 }
 function lose(){
  world?.dispose();world=null;flat=true
  if(active==='boarding'||visible()||autoEnter){
   serial++;autoEnter=false;root.classList.remove('co-warming');start(lens.view)
  }
 }
 async function prepare(){
  if(world||flat)return
  if(!loading)loading=api.prepare().then(async result=>{
   const active=()=>!signal.aborted&&!flat
   if(!result||!active())return
   const stage=await buildCoast(result.studio,result.images,active)
   if(active())world=stage
   else stage.dispose()
  }).catch(error=>{
   if(signal.aborted||flat)return
   console.warn('切换到科考站导览图',String(error).slice(0,130))
   flat=true
  }).finally(()=>{loading=null})
  await loading
 }
 async function enter(id='bay',tour=false,fly=false){
  api.suspend()
  autoEnter=fly
  root.classList.toggle('co-warming',fly)
  const ticket=++serial
  if(!ready&&!flat){
   progress.textContent='正在展开科考设备'
   if(fly){wait.hidden=false;root.setAttribute('aria-busy','true')}
   else show('boarding')
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   if(ticket!==serial||signal.aborted)return
   await prepare()
   const connected=()=>ticket===serial&&!signal.aborted&&!!world&&!flat
   if(connected()){
    try{
     await world.prime(connected,text=>{progress.textContent=text})
     if(connected())ready=true
    }catch(error){
     if(!connected())return
     console.warn('切换到科考站导览图',String(error).slice(0,128))
     world.dispose();world=null;flat=true
    }
   }
  }
  if(ticket!==serial||signal.aborted)return
  root.classList.remove('co-warming')
  autoEnter=false
  start(id,tour)
  if(fly&&!flat){
   debut={};opening=0;root.classList.add('co-flying');btn('takeover').hidden=false
   pins.hidden=true
  }
 }
 function start(id='bay',tour=false){
  visited=true;first=true
  if(!flat&&!root.dataset.render)root.classList.add('co-starting')
  else root.classList.remove('co-starting')
  voyageIndex=-1;playing=false;clean=false
  root.classList.remove('co-bare')
  show(flat?'map':'explore')
  if(!flat)dialog.dataset.campusParts=String(world.parts)
  if(tour&&!flat)shot(0,true)
  else navigate(flat&&!viewpoints[id]?.sites?'bay':id,0,true)
  focus(area)
  if(!flat)api.activate()
  else measure()
 }
 function homeFor(site){return enter(stationFor(site)?.id||'bay')}
 function scrollCue(box){
  const extra=panel.scrollHeight-panel.clientHeight
  const showMore=box&&!panel.hidden&&!clean&&extra>10&&panel.scrollTop<6
  if(!showMore&&document.activeElement===more)focus(area)
  more.hidden=!showMore
  if(showMore){
   const low=box.width<300
   const across=w<751&&h>495
   more.style.left=(box.right-(low?109:123))+'px'
   more.style.top=(box.top+(h<550?6:across?7:10))+'px'
  }
 }
 panel.addEventListener('scroll',()=>scrollCue(panel.getBoundingClientRect()),{...opts,passive:true})
 function measure(){
  if(!visible())return
  w=Math.max(1,dialog.clientWidth);h=Math.max(1,dialog.clientHeight)
  const narrow=w<751&&h>495
  const box=panel.hidden||clean?null:panel.getBoundingClientRect()
  scrollCue(box)
  panelBias=box&&!narrow?(w-box.left)*.47:0
  // Centre optical and water views in the area between the toolbar
  // and the sheet so their edges remain usable on shorter phones.
  const inset=wave.active||gear.submerged||desk?.polarStage?58:scope.viewer||dial.active?48:0
  panelRise=box&&narrow?(inset?Math.max(0,(h-box.top-inset)*.5):(h-box.top-23)*.43):0
  aspect=Math.max(.29,(w-panelBias*2)/Math.max(1,h-panelRise*2))
  if(flat){
   const scale=Math.min(w/1672,(h-155)/941)
   const anchor=[w*.5,h*.48],dim=[1672*scale,941*scale]
   for(const [j,el]of buttons.entries()){
    const [px,py]=centers[j].pin
    setPin(el,anchor[0]+(px-.5)*dim[0],anchor[1]+(py-.5)*dim[1],true)
   }
  }
 }
 function leaveDesk(){
  if(!desk)return
  desk.grabbing=false
  if(desk.polarStage)closeOptics(desk)
  if(desk.trace)endTrace(desk)
  desk=tools=activePart=null;deviceMoving=false
  root.classList.remove('co-workshop','co-polar-stage','co-rotation')
  delete root.dataset.desk
 }
 function displayDesk(){
  root.classList.toggle('co-polar-stage',!!desk.polarStage)
  root.classList.toggle('co-rotation',!!desk.trace)
  panel.innerHTML=deskMarkup(desk)
  panel.scrollTop=0
  tools=desk.pending||desk.failed?null:controls(panel,desk,api.touch,()=>{displayDesk();focus(area);repaint()})
  q('.co-place').textContent=desk.polarStage?'偏光转台':desk.trace?'发电机定格分析':desk.opts.name
  measure()
 }
 async function enterDesk(id,reset=false,polar=false){
  if(flat||!desks[id]||!world||lens.view!==id)return
  leaveDesk()
  if(reset)savedDesk.delete(id)
  desk=savedDesk.get(id)??newDesk(id)
  desk.reduced=reduced
  if(polar&&!desk.pending&&!desk.failed)openOptics(desk)
  if(reduced&&id==='earth'&&!desk.allowMotion)desk.weather=false
  const pending=desk
  root.classList.add('co-workshop')
  root.dataset.desk=id
  displayDesk();repaint()
  if(desk.pending){
   try{
    await new Promise(resolve=>requestAnimationFrame(resolve))
    if(signal.aborted||pending!==desk||!world)return
    await world.deskRoom().prepare(id)
    if(signal.aborted||!world)return
    pending.pending=false
    savedDesk.set(id,pending)
   }catch(error){
    if(signal.aborted)return
    pending.pending=false;pending.failed=true
    console.warn('实验台加载异常',String(error).slice(0,120))
   }
   if(pending!==desk)return
   if(polar&&!desk.failed)openOptics(desk)
   displayDesk()
  }
  if(!reduced)area.animate?.([{backgroundColor:'#092238cc'},{backgroundColor:'transparent'}],{duration:370,easing:'ease-out'})
  focus(area)
  repaint()
 }
 function exitDesk(){
  leaveDesk()
  refresh();repaint();focus(area)
 }
 function showExhibit(delta){
  if(lens.view!=='hall'||isTour()||study.open)return
  lens.screen(delta);refresh();focus(area);repaint()
 }
 function studyGlobe(open,bench=false){
  if(lens.view!=='hall'||flat||isTour())return
  if(open){
   if(lens.panel!=='hall')lens.screen(0)
   lens.faceExhibit()
   if(bench)restoreBench(dial)
  }
  if(dial.active&&open&&!bench&&!Number.isFinite(study.meridian))faceStation(study)
  if(!open)study.meridian=null
  else if(!bench)lens.aimPoint(study.meridian,study.spinAngle)
  dial.playing=false;dial.active=open&&bench
  study.open=open
  refresh();focus(area);repaint()
 }
 function refresh(){
  const tour=isTour(),where=lens.view,c=viewpoints[where]
  wave.active=where==='buoy'&&!tour&&!flat
  waveUI=null
  const hasPanel=(Boolean(c.sites)||wave.active||where==='sub'||where==='sampler'||where==='optic'||study.open)&&!tour
  root.dataset.view=where
  root.classList.toggle('co-solar',study.open)
  root.classList.toggle('co-gnomon',dial.active)
  q('.co-exhibits').hidden=flat||tour||where!=='hall'||study.open
  if(where==='hall'){
   const title=lens.panel==='hall'?'昼夜与季节':'进入'+viewpoints[lens.panel].short
   q('.co-planet span').textContent=title
   root.dataset.exhibit=lens.panel
  }else delete root.dataset.exhibit
  scope.active=where==='optic'
  root.classList.toggle('co-open',hasPanel)
  root.classList.toggle('co-touring',tour)
  film.hidden=!tour
  panel.hidden=!hasPanel
  if(hasPanel){
   panel.innerHTML=study.open?sundialPanel(dial.active):wave.active?waveMarkup():where==='optic'?opticsMarkup(scope):where==='sampler'?samplerMarkup(gear):where==='sub'?vehicleMarkup(rig):zoneMarkup(c,flat)
   if(wave.active)waveUI=wavePanel(panel,wave)
   if(study.open)refreshSun(panel,study)
   if(where==='optic'&&!scope.viewer)setShutter(scope.closed)
   if(where==='sampler'){
    cableInput=q('[data-cable]');cableReading=q('.co-hoist output');heightReading=q('.co-gauge strong');heightStamp=''
    pressureReading=q('.co-pressure output');diveCopy=q('.co-depth span');depthTip=q('.co-info')
    syncDepth(panel,gear)
    samplesUI=samplingPanel(panel,gear);samplesUI.refresh()
   }
   panel.scrollTop=0
   fill(panel)
  }
  const stop=where==='bay'||where==='deck'
  ops.visibility(!flat&&!tour&&(stop||where==='vessel'||where==='pier'))
  pins.hidden=tour||!stop
  q('.co-place').textContent=flat?'基地导览图':tour?'沉浸巡航':c.name
  q('.co-aft').hidden=flat||tour||where!=='vessel'
  walk.show(!flat&&!tour&&where==='pier')
  hint.hidden=flat||hasPanel||tour||where==='vessel'||where==='pier'||where==='hall'
  hint.textContent=where==='hall'?'拖动地球自转 · 拖动周围环视 · 点馆牌进入':stop?'点选建筑进入实验 · 拖动环视':'拖动环视 · 双指或滚轮缩放'
  for(const b of root.querySelectorAll('.co-views button,.co-doors button'))b.setAttribute('aria-pressed',String(b.dataset.point===where))
  if(tour){
   q('.co-film-copy').innerHTML=filmMarkup(voyageIndex)
   for(const [j,b]of stops.entries()){
    b.setAttribute('aria-current',String(j===voyageIndex))
    b.firstElementChild.style.transform='scaleX('+(j<voyageIndex?1:0)+')'
   }
  }
  syncPause()
  iconOnly(btn('play'),playing?functions.Pause:functions.Play,playing?'暂停巡航':'继续巡航')
  if(scope.viewer)iconOnly(btn('light'),functions.Moon,'切换模拟月相')
  else iconOnly(btn('light'),night?functions.Sun:functions.Moon,night?'切换至清晨':'切换至蓝调时刻')
  measure()
 }
 function syncPause(){
  const unavailable=dial.active&&timeWindow(study)[0]===720
  btn('pause').disabled=unavailable
  if(dial.active){
   iconOnly(btn('pause'),dial.playing?functions.Pause:functions.Play,
    unavailable?'极夜没有日照':dial.playing?'暂停日影演示':'播放日影变化')
   return
  }
  const stopped=wave.active?!wave.running:paused
  iconOnly(btn('pause'),stopped?functions.Play:functions.Pause,wave.active?stopped?'播放波浪':'暂停波浪':stopped?'恢复环境':'暂停环境')
 }
 function setWave(action,v){
  if(!wave.active||!waveUI)return
  const running=wave.running
  waveUI.act(action,v)
  if(running!==wave.running)syncPause()
  api.touch()
 }
 function cancelWarm(){
  if(warmId)(window.cancelIdleCallback||clearTimeout)(warmId)
  warmId=0
 }
 function prepareWater(){
  if(warmId||!world||flat)return
  const schedule=window.requestIdleCallback||((fn)=>setTimeout(fn,42))
  warmId=schedule(()=>{
   warmId=0
   if(signal.aborted||!world||!visible()||document.hidden||gear.wet)return
   if(lens.view==='vessel'||lens.view==='sampler')world.warmSea()
  },{timeout:580})
 }
 function navigate(id,seconds,exact=false){
  if(!viewpoints[id])return
  endFly(true);ops.reset();closeRange=false;localView=''
  leaveDesk()
  closeDrawer()
  exitEyepiece()
  if(id==='sampler'||id==='vessel')prepareWater()
  else cancelWarm()
  if(id!=='sampler')gear.target=null
  // A shortcut can open the sampler and request a dive before the next
  // render. The last deck reading belonged to the automatic winch.
  if(!gear.manual&&id==='sampler')gear.height=cableState(gear.position).base
  gear.manual=id==='sampler'
  gear.rack.open=false;gear.rack.dolly=0;samplesUI=null
  gear.wet=gear.submerged=false;root.classList.remove('co-undersea','co-wet-view','co-bottles')
  inspect.clear()
  custom=false
  study.open=dial.active=dial.playing=false;study.meridian=null
  walk.show(false)
  lens.navigate(id,seconds,exact)
  refresh()
  repaint()
 }
 function shot(index,initial=false){
  if(index>=voyage.length){
   voyageIndex=-1;playing=false;navigate('bay');return
  }
  voyageIndex=Math.max(0,index);elapsed=0;playing=true
  const [id,duration]=voyage[voyageIndex]
  navigate(id,initial?0:id==='hall'||id==='pier'?duration*.823:1.86,initial)
 }
 function take(){
  if(!isTour())return
  voyageIndex=-1;playing=false;refresh()
  focus(area);repaint()
 }
 function setPin(el,x,y,visible){
  if(!visible){if(!el.hidden)el.hidden=true;return}
  x=Math.round(x);y=Math.round(y)
  if(el.hidden)el.hidden=false
  if(el._pinX===x&&el._pinY===y)return
  el._pinX=x;el._pinY=y
  el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-100%)'
 }
 function project(){
  if(pins.hidden||clean||ops.tracking||debut)return
  places.clear()
  const occupied=[]
  const small=w<825||h<483
  const dx=small?40:113,dy=small?39:44
  const margin=small?18:54
  for(const [i,el]of buttons.entries()){
   const c=centers[i],[x,y,z]=c.at
   const [u,v,safe]=world.project([x,y+(c.id==='sky'?7.84:c.id==='earth'?6.59:c.id==='ocean'?5.26:4.17),z],w,h)
   const p=world.project([x,y+2.3,z],w,h)
   places.set(c.id,p)
   if(!safe||u<0||u>w||v<8||v>h-41){el.hidden=true;continue}
   const left=clamp(u,margin,w-margin)
   let top=clamp(v,small?92:123,h-(small?71:96))
   const overlap=pos=>occupied.some(([x,y])=>Math.abs(x-left)<dx&&Math.abs(y-pos)<dy)
   if(overlap(top)){
    const next=[top-dy,top+dy,top-2*dy,top+2*dy].find(t=>t>82&&t<h-72&&!overlap(t))
    if(next===undefined){el.hidden=true;continue}
    top=next
   }
   occupied.push([left,top])
   setPin(el,left,top,true)
  }
  places.set('hall',world.project([0,7.65,0],w,h))
  places.set('pier',world.project([0,3.6,30],w,h))
  places.set('vessel',world.project([36.9,3.5,0],w,h))
 }
 function setShutter(closed){
  scope.closed=closed
  const shutter=btn('shutter')
  shutter.querySelector('span').textContent=closed?'开启穹顶':'收镜关顶'
  shutter.setAttribute('aria-pressed',String(closed))
  btn('viewer').disabled=btn('angle').disabled=btn('guide').disabled=q('[data-optic=altitude]').disabled=closed
  repaint()
 }
 function exitEyepiece(){
  scope.viewer=false
  scope.altitude=Math.round(scope.altitude);scope.azimuth=Math.round(scope.azimuth)
  root.classList.remove('co-eyepiece')
 }
 function viewer(on){
  if(on&&scope.closed)return
  if(on){scope.viewer=true;scope.zoom=1;root.classList.add('co-eyepiece')}
  else exitEyepiece()
  refresh()
  if(on){readAim();showLunar(panel,scope,scope.degrees)}
  focus(area);repaint()
 }
 function readAim(){
  const button=btn('lock')
  if(!button)return
  const angle=scopeOffset(scope.altitude,scope.azimuth)
  button.textContent=angle<.125?(scope.zoom>=3.5?'看完整月面':'已对准 · 放大'):'对准月球'
  button.setAttribute('aria-pressed',String(angle<.125))
 }
 function pointLens(altitude,azimuth,zoom){
  scope.altitude=clamp(altitude,10,60)
  scope.azimuth=clamp(azimuth,-48,48)
  scope.zoom=clamp(zoom,.63,4.21)
  for(const key of ['altitude','azimuth']){
   const range=q('[data-optic='+key+']')
   range.value=Math.round(scope[key])
   range.closest('label').querySelector('output').textContent=+scope[key].toFixed(1)+'°'
  }
  readAim();api.touch()
 }
 function cable(value){
  gear.position=clamp(value)
  cableInput.value=Math.round(gear.position*100)
  const text=cableState(gear.position).cable.toFixed(2)+' m'
  if(cableReading.textContent!==text)cableReading.textContent=text
 }
 function selectSample(index){
  const rack=gear.rack
  const entering=!rack.open
  rack.open=index!==null
  rack.moving=true
  root.classList.toggle('co-bottles',rack.open)
  if(rack.open)selectBottle(rack,index,reduced||!gear.submerged)
  samplesUI?.refresh()
  if(entering||!rack.open)panel.scrollTop=0
  measure();repaint()
 }
 function takeSample(){
  const rack=gear.rack
  if(!rack.open)return
  if(gear.target!==null){gear.target=null;repaint();return}
  if(rack.stored[rack.index]){
   const next=rack.stored.findIndex(x=>!x)
   if(next!==-1)selectSample(next)
   return
  }
  if(!gear.submerged||!rack.ready){
   if(!gear.wet)dive(true)
   if(!rack.ready)act('lower')
   return
  }
  if(collectBottle(rack)){
   samplesUI.refresh();measure();repaint()
  }
 }
 function dive(on){
  gear.wet=on
  root.classList.toggle('co-undersea',on)
  btn('dive').setAttribute('aria-pressed',String(on))
  depthTip.textContent=on?'深度从当下水面量到底环。压强只计海水，取密度 1 025 kg/m³，g 取 9.8 m/s²。':'先看吊环离水面多高，再放缆。缆绳长 7 米时，采水器也在水下 7 米吗？'
  if(on&&gear.height>=-.314&&gear.target!==1)act('lower')
  gear.lens=wetLens()
  heightStamp='';panel.scrollTop=0;measure();repaint()
 }
 function draw(dt,level){
  if(active!=='explore'||!world)return false
  if(first)dt=0
  const shutter=Number(scope.closed)
  if(scope.cover!==shutter){
   const delta=shutter-scope.cover
   scope.cover=reduced?shutter:scope.cover+Math.sign(delta)*Math.min(dt*.36,Math.abs(delta))
  }
  const model=lens.view==='sub'
  if(model){
   rig.grip+=(Number(rig.clamp)-rig.grip)*(reduced?1:1-Math.exp(-dt*6.3))
   if(Math.abs(rig.grip-Number(rig.clamp))<.003)rig.grip=Number(rig.clamp)
   if(rig.motor)rig.angle=(rig.angle+dt*3.99)%(Math.PI*2)
  }
  if(isTour()&&playing){
   elapsed+=dt
   if(elapsed>=voyage[voyageIndex][1])shot(voyageIndex+1)
  }
  const progress=isTour()?clamp(elapsed/voyage[voyageIndex][1]):0
  if(isTour())stops[voyageIndex].firstElementChild.style.transform='scaleX('+progress.toFixed(4)+')'
  const startTime=clock
  if(wave.active){
   if(wave.running){clock+=dt;progressWave(wave,dt);waveUI?.update()}
  }else if(!paused&&!isTour()||isTour()&&playing)clock+=dt
  advanceWatch(watch,clock-startTime)
  if(lens.view==='pier'&&walk.playing)walk.advance(dt)
  const station=study.open&&!dial.active&&Number.isFinite(study.meridian)?study.lat:null
  const shotData=lens.frame(dt,aspect,{height:h,walk:walk.at,walking:walk.playing,bias:panelBias,vertical:panelRise,travel:reduced?0:progress,station})
  if(dial.active){
   if(tickSweep(study,dt)){
    showShadow(panel,study)
    if(!dial.playing)syncPause()
   }
   shotData.pose=benchPose(dial,w,h,shotData.bias,shotData.vertical)
  }
  if(debut){
   opening+=clock-startTime
   debut=approachBay(opening,aspect,shotData.pose)
   shotData.pose=debut
   if(opening>=debutDuration)endFly()
  }
  ops.frame(shotData,aspect,dt,clock-startTime)
  updateLocation(shotData.pose)
  if(shotData.veil>.005){
   veil.hidden=false;veil.style.opacity=String(shotData.veil)
  }else veil.hidden=true
  if(gear.target!==null){
   const amount=gear.target-gear.position
   const step=Math.min(Math.abs(amount),dt*.24)
   cable(gear.position+Math.sign(amount)*step)
   if(Math.abs(gear.position-gear.target)<.0001)gear.target=null
  }
  if(model)shotData.pose=inspect.frame(shotData.pose,dt,aspect,h/Math.max(1,h-2*panelRise))
  if(gear.rack.moving)tickSampler(gear.rack,dt,reduced)
  const wasUnder=gear.submerged
  deviceMoving=!!world.draw({...shotData,rig,gear,scope,desk,study,wave,watch,dt,time:clock,w,h,level})
  if(desk)tools?.sync(!deviceMoving)
  if(lens.view==='sampler'){
   if(gear.submerged!==wasUnder&&!reduced){
    area.animate?.([{backgroundColor:'#0730489e'},{backgroundColor:'transparent'}],{duration:273,easing:'ease-out'})
   }
   if(gear.wet&&!gear.submerged&&gear.target===null&&gear.position===0)dive(false)
   if(root.classList.contains('co-wet-view')!==gear.submerged){
    root.classList.toggle('co-wet-view',gear.submerged)
    measure();repaint()
   }
   if(gear.rack.open)samplesUI?.sync()
   const value=Math.abs(gear.height)<.05?'接触水面':(gear.height>0?'水上 ':'水下 ')+Math.abs(gear.height).toFixed(1)+' m'
   const pressure=seaGauge(gear.height).toFixed(1)+' kPa'
   const tip=gear.wet?(gear.submerged?'返回船尾视角':'关闭自动跟拍'):gear.height>=-.314?'下放并水下跟拍':'水下跟拍'
   if(heightStamp!==value+pressure+tip){
    heightReading.textContent=value;pressureReading.textContent=pressure;diveCopy.textContent=tip
    heightStamp=value+pressure+tip
   }
  }
  if(first||moving||!shotData.settled||custom||isTour()||!pins.hidden)project()
  if(first){
   root.dataset.render='3d';root.classList.remove('co-starting');first=false
   const preview=q('.co-boarding-scene img')
   delete preview.dataset.cover;preview.removeAttribute('src')
  }
  moving=!shotData.settled
  if(dial.active)return moving||dial.playing
  if(desk)return moving||deviceMoving
  if(wave.active)return moving||wave.running
  if(scope.viewer)return moving||scope.cover!==shutter
  return gear.rack.moving||walk.playing||inspect.moving||scope.cover!==shutter||gear.target!==null||moving||isTour()&&playing||!isTour()&&!paused||model&&(rig.motor||rig.grip!==Number(rig.clamp))
 }
 function focusPart(key){
  inspect.select(key)
  q('.co-instruction').textContent=nearText[key]
  const input=q('[data-hoist]')
  input.value=Math.round(rig.lift*100);q('.co-hoist output').textContent=input.value+'%'
  for(const button of panel.querySelectorAll('[data-detail]'))button.setAttribute('aria-pressed',String(button.dataset.detail===key))
  custom=key!=='wide'
  repaint()
 }
 function directStop(k){
  if(flat||!world)return
  if(k==='shadow'){
   choose('hall');studyGlobe(true,true)
  }else if(k==='sampler'){
   choose('sampler');selectSample(gear.rack.index)
   if(gear.position<.99)act('lower')
   dive(true)
  }else if(k==='polar'){
   choose('chem');enterDesk('chem',false,true)
  }else if(desks[k]){
   choose(k);enterDesk(k)
  }else if(k==='optic'||k==='sub'||k==='buoy')choose(k)
 }
 function switchDrawer(){
  ops.close()
  if(!drawer.hidden){closeDrawer();focus(area);return}
  drawer.hidden=false;root.classList.add('co-menu')
  btn('centers').setAttribute('aria-expanded','true')
  const first=switchStops(drawer,'centers',flat)
  fill(first)
  focus(first.querySelector('button'))
 }
 function turn(x,y,factor){
  if(flat)return
  if(ops.tracking){ops.orbit(x,y,factor);return}
  endFly(true)
  if(dial.active){
   const wasOverhead=dial.overhead
   benchView(dial,x,y,factor)
   if(dial.overhead!==wasOverhead)showShadow(panel,study)
   api.touch();return
  }
  if(isTour())take()
  if(desk){
   moveCamera(desk,x,y,factor);api.touch();return
  }
  if(scope.viewer){
   pointLens(scope.altitude+y*10.9/scope.zoom,scope.azimuth-x*9.21/scope.zoom,scope.zoom*factor)
   return
  }
  if(gear.submerged&&lens.view==='sampler'){
   if(gear.rack.open&&gear.rack.center>=.27){
    const z=gear.rack.lens
    z.yaw=clamp(z.yaw+x,-.58,.58);z.pitch=clamp(z.pitch+y,-.56,.55)
    z.zoom=clamp(z.zoom*factor,.79,2.66)
    api.touch();return
   }
   const z=gear.lens
   z.yaw=clamp(z.yaw+x,-1.17,1.17);z.pitch=clamp(z.pitch+y,-.47,.71)
   z.zoom=clamp(z.zoom*factor,.78,2.41)
   api.touch();return
  }
  if(lens.view==='sub'){
   if(inspect.orbit(x,y,factor)){custom=true;api.touch();return}
   rig.yaw-=x*1.51;x=0
  }
  custom=true;lens.orbit(x,y,factor,study.open||gesture?.onGlobe)
  api.touch()
 }
 function choose(point){
  if(flat&&!viewpoints[point]?.sites)point='bay'
  if(clean)setClean(false)
  if(isTour())take()
  navigate(point)
  focus(area)
 }
 function act(key){
  switch(key){
   case 'takeover':endFly(true);focus(area);repaint();break
   case 'exit':api.exit();break
   case 'landing':arrival();break
   case 'explore':enter();break
   case 'catalog':api.catalog();break
   case 'cruise':if(visible()&&!flat){shot(0);focus(area)}else enter('bay',true);break
   case 'previous':shot((voyageIndex+voyage.length-1)%voyage.length);break
   case 'next':shot(voyageIndex+1);break
   case 'take':take();break
   case 'play':playing=!playing;iconOnly(btn('play'),playing?functions.Pause:functions.Play,playing?'暂停巡航':'继续巡航');repaint();break
   case 'light':if(scope.viewer){act('phase');break}
    night=!night;lens.switchLight();iconOnly(btn('light'),night?functions.Sun:functions.Moon,night?'切换至清晨':'切换至蓝调时刻');repaint();break
   case 'quality':api.quality();break
   case 'full':api.full();break
   case 'dive':dive(!gear.wet);break
   case 'bottles':
    if(!gear.rack.open)selectSample(gear.rack.index)
    break
   case 'gauges':if(gear.rack.open)selectSample(null);break
   case 'seal':takeSample();break
   case 'section':
    gear.rack.cut=!gear.rack.cut;samplesUI.refresh();repaint();break
   case 'empty':
    if(samplesUI.askReset()){
     resetBottles(gear.rack);samplesUI.refresh();measure();repaint()
    }
    break
   case 'record':if(gear.submerged){
    addLevel(gear);syncDepth(panel,gear);measure()
    if(gear.samples.length){
     const bottom=q('.co-levels').getBoundingClientRect().bottom
     panel.scrollTop+=Math.max(0,bottom-panel.getBoundingClientRect().bottom+11)
    }
    repaint()
   }break
   case 'lamp':if(gear.submerged){gear.lamp=!gear.lamp;syncDepth(panel,gear);repaint()}break
   case 'solar':if(lens.panel!=='hall')choose(lens.panel);else studyGlobe(!study.open);break
   case 'east':showExhibit(1);break
   case 'west':showExhibit(-1);break
   case 'hallway':choose('hall');break
   case 'walk':if(lens.view==='pier'){walk.go();focus(area)}break
   case 'reset':if(ops.tracking){ops.track('');focus(area);repaint();break}
    endFly()
    if(dial.active){restoreBench(dial);showShadow(panel,study);repaint();break}
    if(desk){resetCamera(desk);tools?.sync(true);repaint();break}
    if(scope.viewer){pointLens(32,13,1);break}
    if(gear.wet){gear.lens=wetLens();gear.rack.lens=bottleLens();repaint();break}
    if(lens.panel!=='hall'){showExhibit(0);break}
    if(lens.view==='pier')walk.show(true,true)
    if(lens.view==='sub')focusPart('wide')
    if(study.open&&Number.isFinite(study.meridian))lens.aimPoint(study.meridian,study.spinAngle,true)
    else lens.center()
    custom=false;repaint();break
   case 'ocean':choose('ocean');break
   case 'vessel':choose('vessel');break
   case 'sky':choose('sky');break
   case 'shutter':setShutter(!scope.closed);break
   case 'viewer':viewer(!scope.viewer);break
   case 'lock':pointLens(moonTarget.altitude,moonTarget.azimuth,scopeOffset(scope.altitude,scope.azimuth)>=.125||scope.zoom>=3.5?2.456:3.68);break
   case 'phase':if(scope.viewer)showLunar(panel,scope,lunarView(scope.degrees).next)
    repaint();break
   case 'guide':scope.guide=!scope.guide
    btn('guide').textContent=scope.guide?'隐藏光轴':'显示光轴'
    btn('guide').setAttribute('aria-pressed',String(scope.guide))
    repaint();break
   case 'angle':{
    const input=q('[data-optic=altitude]')
    input.value=45
    input.dispatchEvent(new Event('input',{bubbles:true}))
    break
   }
   case 'lower':case 'lift':{
    const target=key==='lower'?1:0
    if(reduced){gear.target=null;cable(target)}else gear.target=target
    repaint();break
   }
   case 'grip':case 'motor':{
    const state=key==='motor'?'motor':'clamp'
    rig[state]=!rig[state]
    const control=btn(key)
    control.setAttribute('aria-pressed',String(rig[state]))
    control.textContent=key==='motor'?(rig.motor?'停止桨叶':'转动桨叶'):(rig.clamp?'松开夹爪':'收拢夹爪')
    repaint();break
   }
   case 'pause':if(dial.active){toggleSweep(study);showShadow(panel,study);syncPause();repaint()}
    else if(wave.active)setWave('run')
    else{paused=!paused;syncPause();repaint()}
    break
   case 'clean':setClean(true);break
   case 'restore':setClean(false);break
   case 'centers':switchDrawer();break
   case 'more':focus(area);panel.scrollBy({top:Math.max(72,panel.clientHeight*.68),behavior:reduced?'instant':'smooth'});break
   case 'hide':closeDrawer();focus(area);break
   case 'zoom-in':turn(0,0,1.124);break
   case 'zoom-out':turn(0,0,.89);break
   case 'overview':choose('bay');break
  }
 }
 panel.addEventListener('input',e=>{
  if(study.open&&e.target.matches('[data-local-clock]')){
   changeHour(study,+e.target.value);refreshSun(panel,study);api.touch();return
  }
  if(dial.active&&e.target.matches('[data-gnomon]')){
   setRod(study,+e.target.value);showShadow(panel,study);syncPause();api.touch();return
  }
  if(dial.active&&e.target.matches('[data-solar-minute]')){
   changeHour(study,+e.target.value);showShadow(panel,study);syncPause();api.touch();return
  }
  if(study.open&&e.target.matches('[data-latitude]')){
   dial.playing=false
   setLatitude(study,+e.target.value);refreshSun(panel,study);if(dial.active)syncPause();api.touch();return
  }
  if(e.target.dataset.swell){setWave(e.target.dataset.swell,+e.target.value);return}
  if(e.target.matches('[data-track]')){tools?.input(e.target);return}
  if(scope.viewer&&e.target.matches('[data-lunar]')){
   showLunar(panel,scope,+e.target.value);api.touch();return
  }
  if(e.target.matches('[data-optic]')){
   const key=e.target.dataset.optic
   if(key==='altitude'||key==='azimuth')scope[key]=+e.target.value
   e.target.closest('label').querySelector('output').textContent=e.target.value+'°'
   if(scope.viewer)readAim()
   api.touch();return
  }
  if(e.target.matches('[data-cable]')){
   gear.target=null;cable(+e.target.value/100);api.touch();return
  }
  if(!e.target.matches('[data-hoist]'))return
  const height=+e.target.value
  if(height<56&&inspect.current!=='wide'){
   focusPart('wide')
   e.target.value=height
  }
  rig.lift=clamp(height/100)
  q('.co-hoist output').textContent=Math.round(rig.lift*100)+'%'
  api.touch()
 },opts)
 root.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  e.stopPropagation()
  const {coast,point,experiment,shot:index}=button.dataset
  if(button.dataset.ops){
   if(button.dataset.ops==='film')endFly()
   ops.action(button.dataset.ops)
  }else if(coast){ops.close();act(coast)}
  else if(button.dataset.shelf)fill(switchStops(drawer,button.dataset.shelf,flat))
  else if(button.dataset.stop)directStop(button.dataset.stop)
  else if(study.open&&(button.dataset.sol||button.dataset.season!=null)){
   const target=button.dataset.sol
   if(target==='bench'||target==='globe'){
    if((target==='bench')!==dial.active)studyGlobe(true,target==='bench')
    return
   }
   adjustSun(study,button.dataset);refreshSun(panel,study);if(dial.active)syncPause();measure();repaint()
  }
  else if(button.dataset.bottle!=null)selectSample(+button.dataset.bottle)
  else if(button.dataset.wave)setWave(button.dataset.wave)
  else if(button.dataset.workshop)enterDesk(button.dataset.workshop)
  else if(button.dataset.lab){
   const cmd=button.dataset.lab
   if(cmd==='stage'||cmd==='bath'){
    tools?.act(cmd);displayDesk();focus(area);repaint()
   }
   else if(cmd==='return')exitDesk()
   else if(cmd==='restore'&&desk)enterDesk(desk.id,true)
   else tools?.act(cmd)
  }
  else if(button.dataset.detail)focusPart(button.dataset.detail)
  else if(point)choose(point)
  else if(experiment)api.experiment(+experiment,flat,scope.viewer?lunarView(scope.degrees).t:undefined)
  else if(index!=null)shot(+index)
 },opts)
 // A touch can open a drawer on pointerup. Some browsers re-hit-test the
 // following synthetic click against the new DOM. Consume just that click,
 // never the next physical tap, a keyboard action or an assistive click.
 let canvasTap=null
 dialog.addEventListener('pointerdown',()=>{canvasTap=null},{...opts,capture:true})
 dialog.addEventListener('click',e=>{
  const p=canvasTap
  canvasTap=null
  if(!p||!e.isTrusted||!e.detail||e.timeStamp-p.time>850)return
  if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)return
  e.preventDefault();e.stopImmediatePropagation()
 },{...opts,capture:true})
 area.addEventListener('pointerdown',e=>{
  if(e.button!==0||flat||fingers.size>=2)return
  if(!drawer.hidden){act('hide');return}
  if(ops.open){ops.close();focus(area);return}
  area.setPointerCapture(e.pointerId)
  const point={x:e.clientX,y:e.clientY}
  fingers.set(e.pointerId,point)
  if(fingers.size===1){
   gesture={...point,moved:false,id:e.pointerId};sx=e.clientX;sy=e.clientY
   if(dial.active&&world){
    gesture.trace=traceDay(study,sx,sy,point=>world.project(point,w,h),e.pointerType==='touch')
    if(gesture.trace&&dial.playing){dial.playing=false;syncPause();showShadow(panel,study)}
   }
   if(lens.view==='hall'&&lens.panel==='hall'&&world&&!study.open){
    const r=area.getBoundingClientRect()
    gesture.onGlobe=world.pickGallery((sx-r.left)/r.width,(sy-r.top)/r.height)?.latitude!=null
   }
   if(tools&&desk){
    activePart=world.deskRoom().hit(desk,sx,sy,w,h)
    tools.down(activePart,sx,sy,e.timeStamp)
   }
  }else{
   if(desk&&activePart){tools?.up(activePart,false);activePart=null}
   gesture.trace=null;gesture.moved=true;soon=dist([...fingers.values()])
  }
 },opts)
 area.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId)||!gesture)return
  const point={x:e.clientX,y:e.clientY}
  fingers.set(e.pointerId,point)
  if(fingers.size===2){
   const span=dist([...fingers.values()])
   if(span>2&&soon>2)turn(0,0,clamp(span/soon,.81,1.26))
   soon=span;return
  }
  if(!gesture.moved&&Math.hypot(point.x-gesture.x,point.y-gesture.y)<5)return
  gesture.moved=true
  if(dial.active&&gesture.trace){
   changeHour(study,gesture.trace(point.x,point.y));showShadow(panel,study);api.touch();return
  }
  if(desk&&tools?.move(activePart,point.x,point.y,e.timeStamp))return
  turn((sx-point.x)*4.16/Math.max(580,w),(point.y-sy)*2.4/Math.max(420,h),1)
  sx=point.x;sy=point.y
 },opts)
 function release(e){
  if(!fingers.delete(e.pointerId))return
  if(fingers.size){
   const p=fingers.values().next().value;sx=p.x;sy=p.y;return
  }
  const tap=e.type==='pointerup'&&gesture&&!gesture.moved
  if(tap&&dial.active&&gesture.trace){
   changeHour(study,gesture.trace(e.clientX,e.clientY));showShadow(panel,study);api.touch()
  }
  if(e.type==='pointerup')canvasTap={x:e.clientX,y:e.clientY,time:e.timeStamp}
  gesture=null
  if(desk){tools?.up(activePart,tap);activePart=null;return}
  if(!tap||clean||!pins.hidden&&moving)return
  if(isTour()){take();return}
  if(ops.tracking){
   if(['power','chem'].includes(ops.subject))choose(ops.subject)
   return
  }
  if(world&&['bay','deck','pier','vessel'].includes(lens.view)){
   const r=area.getBoundingClientRect()
   const actor=world.pickTraffic((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
   if(actor){endFly();ops.track(actor);return}
  }
  if(localView&&lens.view==='bay'&&closeRange){choose(localView);return}
  if(debut){endFly(true);repaint();return}
  if(lens.view==='pier'){
   if(walk.playing)walk.go()
   else choose('hall')
   return
  }
  if(lens.view==='hall'&&world){
   if(dial.active)return
   const r=area.getBoundingClientRect()
   const hit=world.pickGallery((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
   if(hit?.bench)studyGlobe(true,true)
   else if(hit?.center&&!study.open)choose(hit.center)
   else if(hit?.latitude!=null){
    if(lens.panel!=='hall')showExhibit(0)
    else if(!study.open)studyGlobe(true)
    else{
     markStation(study,hit);setLatitude(study,hit.latitude)
     lens.aimPoint(study.meridian,hit.angle)
     refreshSun(panel,study);measure();repaint()
    }
   }
   return
  }
  if(lens.view==='sampler'&&gear.submerged&&world){
   const r=area.getBoundingClientRect()
   const id=world.pickBottle((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
   if(id>=0){
    if(gear.rack.open&&gear.rack.index===id)act('section')
    else selectSample(id)
    focus(area)
   }
   return
  }
  if((lens.view==='vessel'||wave.active)&&world){
   const r=area.getBoundingClientRect()
   if(world.pickBuoy((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)){
    if(wave.active)setWave('run')
    else choose('buoy')
   }
   return
  }
  if(lens.view==='sub'&&world){
   const r=area.getBoundingClientRect()
   const key=world.pickSub((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
   if(key&&inspect.current!==key)focusPart(key)
   else if(key==='screw')act('motor')
   else if(key==='hand')act('grip')
   else if(inspect.current!=='wide')focusPart('wide')
   return
  }
  if(pins.hidden)return
  let pick=null,r=Math.max(28,Math.min(87,w*.061))
  for(const [id,[x,y,on]]of places){
   const length=Math.hypot(x-e.clientX,y-e.clientY)
   if(on&&length<r){r=length;pick=id}
  }
  if(pick)choose(pick)
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(type,release,opts)
 area.addEventListener('wheel',e=>{
  e.preventDefault();turn(0,0,Math.exp(clamp(-e.deltaY*(e.deltaMode===1?.043:.00113),-.23,.23)))
 },{...opts,passive:false})
 const observer=new ResizeObserver(()=>{if(visible()){measure();repaint()}})
 observer.observe(root);observer.observe(panel)
 function escape(){
  if(active==='arrival')return api.exit()
  if(active==='boarding')return arrival()
  if(clean)return setClean(false)
  if(ops.open){ops.close();focus(area);return}
  if(ops.tracking){ops.track('');return}
  if(debut){endFly();repaint();return}
  if(!drawer.hidden)return act('hide')
  if(isTour())return take()
  if(desk?.trace){tools?.act('live');return}
  if(desk?.polarStage){tools?.act('bath');displayDesk();focus(area);repaint();return}
  if(desk?.micro)return tools?.act('micro')
  if(desk)return exitDesk()
  if(dial.active)return studyGlobe(true)
  if(study.open)return studyGlobe(false)
  if(lens.panel!=='hall')return showExhibit(0)
  if(scope.viewer)return viewer(false)
  if(lens.view==='optic')return choose('sky')
  if(lens.view==='sub'&&inspect.current!=='wide')return focusPart('wide')
  if(lens.view==='sub')return choose('ocean')
  if(gear.rack.open)return selectSample(null)
  if(gear.wet)return dive(false)
  if(lens.view==='sampler'||lens.view==='buoy')return choose('vessel')
  if(lens.view!=='bay')return choose('bay')
  if(custom)return act('reset')
  arrival()
 }
 function key(e){
  if(!visible()||e.target.tagName==='INPUT'||e.target.tagName==='BUTTON'&&e.code==='Space')return
  if(!drawer.hidden){
   if(['ArrowRight','ArrowLeft'].includes(e.key)&&!flat){
    e.preventDefault();e.stopPropagation()
    const shelf=q('.co-doors').hidden?'centers':'devices'
    fill(switchStops(drawer,shelf,flat));focus(q('[data-shelf='+shelf+']'))
   }
   return
  }
  if(lens.view==='pier'&&!isTour()&&['ArrowUp','ArrowDown','w','s','W','S'].includes(e.key)){
   const ahead=e.key==='ArrowUp'||e.key.toLowerCase()==='w'
   e.preventDefault();e.stopPropagation()
   if(ahead&&walk.at>=1)choose('hall')
   else walk.seek(walk.at+(ahead?1:-1)*(e.repeat?.012:.04))
   return
  }
  const delta=['ArrowRight','PageDown'].includes(e.key)?1:['ArrowLeft','PageUp'].includes(e.key)?-1:0
  const command={'0':'reset','+':'zoom-in','=':'zoom-in','-':'zoom-out',' ':isTour()?'play':'pause'}[e.key]
  if(!delta&&!command)return
  e.preventDefault();e.stopPropagation()
  if(delta){
   if(ops.tracking)return ops.action(delta===1?'next':'prev')
   if(isTour())return act(delta===1?'next':'previous')
   const list=flat||viewpoints[lens.view].sites?centers:mainViews
   const i=list.findIndex(c=>c.id===lens.view)
   choose(list[(i+delta+list.length)%list.length].id)
  }else if(!flat)act(command)
 }
 return {arrival,enter,homeFor,hide,lose,measure,draw,key,escape,
  get active(){return !!active},get live(){return active==='explore'},
  get animating(){return !desk&&!scope.viewer&&!dial.active&&(wave.active?wave.running:isTour()?playing:!paused)},
  get moving(){return !!debut||ops.tracking&&ops.auto&&!paused||gear.rack.moving||dial.playing||walk.playing||deviceMoving||moving||lens.moving||inspect.moving||lens.view==='sub'&&(rig.motor||rig.grip!==Number(rig.clamp))||playing||gear.target!==null||scope.cover!==Number(scope.closed)},
  get visited(){return visited},get view(){return lens.view},
  get flat(){return flat},
  dispose(){serial++;cancelWarm();observer.disconnect();world?.dispose();world=null;root.remove()}
 }
}

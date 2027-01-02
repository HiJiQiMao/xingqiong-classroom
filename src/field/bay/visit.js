import {classroomImages} from '../../classroom-images.js'
import {cabinets} from './coast/gallery.js'
import {decodeModel} from './coast/submersible.js'
import {coastalCenter} from './coast/controller.js'
import {challenges} from './challenges.js'
import {stationDirectory} from './directory.js'
import {deviceQuality} from './quality.js'
import {buildBay} from './world.js'
import {director,itinerary,autoFrame,runFrame} from './motion.js'
import {sites,viewAt} from './course.js'
import {inputs,markers,observationPoints} from './hands.js'
import {surfaceUI} from './interface.js'
import {loadGroup,imageFor} from '../../library/registry.js'
import {bound} from '../state.js'

// Celestial bodies need full equirectangular maps. Circular catalog covers
// have transparent corners that turn into holes on a rotating sphere.
async function sphereMap(name){
 const src=window.textures?.[name]
 if(!src&&window.OrbitLocal?.embedded)return null
 const image=new Image()
 image.src=src||new URL('./assets/'+name,document.baseURI).href
 try{await image.decode();return image.naturalWidth>=1.95*image.naturalHeight?image:null}
 catch{return null}
}
export function visitBay({initial=0,explore=false,seed=null,launch,autostart=true,browse=false}){
 if(document.querySelector('#xq-bay'))return
 const cancel=new AbortController(),{signal}=cancel,opts={signal}
 const ui=surfaceUI(document.body),d=ui.dialog,cam=director()
 const directory=stationDirectory(d)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let tourStart=explore?8:0
 const readPhoto=classroomImages(signal)
 const settings={paused:reduced,play:false,tour:autostart&&(!initial||explore)&&!reduced,reveal:!!initial,concealed:false}
 let bay,art,frames,site=initial,clean=false,started=false,disposed=false,failed=false
 let w=0,h=0,ratio=1,bias=0,vertical=0,frameId=0,previous=0,repaint=true,animTime=0,runTime=0,segment=0
 let nextPanel=0,prevVertical=0,lastInput=0,initialFrame=true
 const now=()=>performance.now(),budget=deviceQuality()
 let drawScale=1,allocation=1,probeUntil=0,qualityStamp='',dragUntil=0,geometryDirty=false
 const updateQuality=(announce=false)=>{
  const stamp=budget.mode+'-'+budget.level+'-'+budget.fps+'-'+budget.calibrated
  if(announce||qualityStamp!==stamp){qualityStamp=stamp;ui.quality(budget,announce)}
 }
 const maps={}
 let creating,entered=false,lastScreen='arrival',fromCampus=false
 let warmTimer=0,warmDelay=0,harbourReady=false
 function preheat(){
  // The harbour belongs to the lesson player. Give the active camera,
  // the first paint and calibration priority over its offscreen materials.
  if(harbourReady||warmTimer||warmDelay||disposed||failed||!coast.live||document.hidden||coast.moving)return
  const delay=Math.max(lastInput+480,dragUntil+90)-now()
  if(delay>0){
   warmDelay=setTimeout(()=>{warmDelay=0;preheat()},Math.ceil(delay))
   return
  }
  const schedule=window.requestIdleCallback||((fn)=>setTimeout(fn,38))
  warmTimer=schedule(deadline=>{
   warmTimer=0
   if(disposed||failed||!coast.live||document.hidden||!bay||coast.moving)return
   if(now()>dragUntil+90&&(!deadline||deadline.didTimeout||deadline.timeRemaining()>3)){
    try{harbourReady=bay.warmHarbour()}catch(e){console.warn('预备实验区时出错',String(e));return}
   }
   if(!harbourReady){
    warmDelay=setTimeout(()=>{warmDelay=0;preheat()},25)
   }
  },{timeout:390})
 }
 function cancelPreheat(){
  clearTimeout(warmDelay);warmDelay=0
  if(warmTimer)(window.cancelIdleCallback||clearTimeout)(warmTimer)
  warmTimer=0
 }
 const siteFrame=()=>frames?.[site]
 const coast=coastalCenter(d,{
  signal,reduced,request,touch,full,exit:close,catalog:pick,prepare:prepareCampus,
  quality(){ui.toggleQuality(ui.qualityPanel.hidden)},
  suspend(){
   forgetLab();directory.toggle(false)
   if(clean)cleanView(false)
   ui.toggleQuality(false,false);halt();cancelTouches();ui.setChallenge(0)
   cancelAnimationFrame(frameId);frameId=previous=0
  },
  activate(){
   attach();budget.scene(15);updateQuality();fit();probe(true);request(true)
  },
  experiment(index,flat,moonPosition){
   if(flat){site=index;lesson(true);return}
   if(index===7&&frames&&Number.isFinite(moonPosition)){
    frames[index]=viewAt(index,moonPosition,0,0,art)
   }
   fromCampus=true
   choose(index)
  }
 })
 const controller={
  stage:()=>({i:site,frame:siteFrame(),cam:bay?.camera,w,h,moving:cam.moving}),
  take:manual,value:change,orbit,reset,
  spread(v){manual();siteFrame().spread=v;touch(true)}
 }
 const cancelTouches=inputs(ui.screen,signal,controller)
 function request(instant=false){
  if(disposed||failed||!started||document.hidden||directory.open||coast.active&&!coast.live)return
  if(instant){repaint=true;lastInput=now()}
  if(!frameId)frameId=requestAnimationFrame(tick)
 }
 // A paused simulation can still be manipulated. Only the short tail of
 // the gesture needs live drawing before the final full-resolution frame.
 function touch(geometry=false){
  dragUntil=now()+145
  geometryDirty||=geometry
  request(true)
 }
 function probe(force=false){
  probeUntil=budget.mode==='auto'&&(force||!settings.paused)&&!budget.calibrated?now()+6000:0
 }
 function sync(){ui.sync(site,siteFrame(),art,settings)}
 function place(){
  const r=ui.panel.getBoundingClientRect()
  nextPanel=0;prevVertical=0
  if(site&&!clean&&!settings.concealed){
   if(r.width>=w*.68)prevVertical=(h-r.top-48)*.5
   else nextPanel=(w-r.left-30)*.5
  }
 }
 function fit(){
  if(!bay||failed||directory.open||coast.active&&!coast.live)return
  if(coast.live)coast.measure()
  w=Math.max(1,d.clientWidth);h=Math.max(1,d.clientHeight);ui.refresh();place()
  ratio=Math.min(devicePixelRatio||1,2,2560/w,1800/h)
  budget.resize(w,h,ratio);allocation=budget.allocation();drawScale=1
  bay.resize(w,h,ratio*allocation);bay.viewport(w,h,1);request(true)
 }
 function goto(i,duration=1.15,mode){
  if(!sites[i]||!bay)return
  forgetLab();cancelTouches()
  if(site!==i&&(site>=8||i>=8)&&!reduced)ui.screen.animate?.([{opacity:.23},{opacity:1}],{duration:460,easing:'ease-out'})
  entered=true;site=i;segment=0;settings.play=settings.resuming=false;runTime=0
  budget.scene(i)
  geometryDirty=true;dragUntil=0;probe()
  updateQuality()
  if(site){
   settings.reveal=true
   if(mode!==undefined){
    const f=siteFrame()
    frames[site]=viewAt(site,f.t,f.phase,mode,art)
   }
  }
  settings.concealed=false
  d.classList.remove('bay-fold')
  ui.openSite(site,!!seed&&site===initial);sync();place();ui.panel.scrollTop=0
  cam.select(site,siteFrame(),settings.reveal,reduced?0:duration)
  if(!duration||reduced){bias=nextPanel;vertical=prevVertical}
  request(true)
 }
 function halt(){
  const on=settings.tour||settings.play
  settings.tour=settings.play=false
  if(on)sync()
 }
 function manual(){
  if(!bay)return
  halt();settings.resuming=false;request(true)
 }
 function change(t){
  if(!site||!bay)return
  manual()
  const f=siteFrame()
  frames[site]={...viewAt(site,bound(t),0,f.mode,art),spread:f.spread};sync();touch(true)
 }
 function mode(index,auto=false){
  if(!site||!sites[site].modes[index])return
  if(!auto)manual()
  const f=siteFrame()
  frames[site]={...viewAt(site,f.t,f.phase,index,art),spread:site===12&&index===3&&f.mode!==3?1:f.spread};geometryDirty=true
  cam.select(site,siteFrame(),true,reduced?0:.77);sync();place();request(true)
 }
 function openBuilding(on){
  settings.reveal=on
  cam.select(0,null,on,reduced?0:1.65)
  sync();request(true)
 }
 function orbit(dx,dy,factor){
  if(!bay)return
  cam.orbit(site,siteFrame(),settings.reveal,dx,dy,factor)
  touch()
 }
 function reset(){
  if(!bay)return
  manual();cam.select(site,siteFrame(),settings.reveal,reduced?0:.72);request(true)
 }
 function cleanView(on){
  clean=on;d.classList.toggle('bay-clean',on)
  place();request(true)
 }
 function full(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>ui.caption('可用 F11 进入浏览器全屏'))
  else ui.caption('可用浏览器菜单进入全屏')
 }
 function play(){
  if(!site||!bay)return
  ui.setChallenge(0)
  if(settings.play){manual();settings.resuming=true;return}
  settings.tour=false
  if(site===1&&[1,3].includes(siteFrame().mode))mode(2,true)
  if(site>=12&&!settings.resuming)change(0)
  const current=siteFrame()
  if(site===1)runTime=(current.phase>=.999?0:current.phase)-(cam.moving&&!reduced?.96:0)
  else if(site===6)runTime=current.t<=.001?0:1-current.t
  else runTime=current.t>=.997?0:current.t
  settings.resuming=false;settings.play=true;settings.paused=false
  sync();previous=0;request(true)
 }
 function tour(){
  if(!bay)return
  if(settings.tour){manual();return}
  settings.play=false;settings.tour=true;settings.paused=false
  tourStart=site>=12?12:site>=8?8:0
  if(tourStart)frames[tourStart]=firstFrame(tourStart)
  settings.reveal=!!tourStart;goto(tourStart,1.42,0);previous=0;request(true)
 }
 function firstFrame(i){
  const {t,phase=0,mode}=autoFrame(i,0)
  return viewAt(i,t,phase,mode,art)
 }
 function tickStep(dt){
  if(settings.tour){
   segment+=dt
   if(segment>=itinerary[site]){
    if(site===sites.length-1||tourStart===8&&site===11){
     settings.tour=false;goto(tourStart,1.12,0);return
    }
    const next=site+1
    frames[next]=firstFrame(next)
    goto(next,1.1)
   }
   const update=autoFrame(site,segment)
   if(site){
    if(update.mode!==siteFrame().mode)mode(update.mode,true)
    frames[site]=viewAt(site,update.t,update.phase||0,update.mode,art)
    if(site===6)frames[site].angle=update.t*360
    if(site>=8)frames[site].position=update.t
    if(site===12)frames[site].spread=update.spread
   }else if(update.open!==settings.reveal)openBuilding(update.open)
   ui.progress(site,segment,tourStart)
  }else if(settings.play){
   runTime=Math.min(1,runTime+dt/(sites[site].seconds||(site===1?1:site===6?7.2:4.6)))
   const data=runFrame(site,Math.max(0,runTime)),f=siteFrame()
   frames[site]=viewAt(site,data.t??f.t,data.phase||0,f.mode,art)
   if(site===12)frames[site].spread=f.mode===3?Math.sin(runTime*Math.PI):f.spread
   if(site===6)frames[site].angle=data.t*360
   if(site>=8)frames[site].position=data.t
   if(runTime>=1)settings.play=false
  }
  sync()
 }
 let preparing=null;
 function forgetLab(){
   if(!preparing)return;
   clearTimeout(preparing.timer);preparing=null;
   ui.screen.removeAttribute('aria-busy');
   ui.dialog.querySelector('.bay-loading').hidden=true;
 }
 function needsLab(){
   if(bay.warmed(site)){forgetLab();return false}
   if(preparing?.site===site)return true;
   forgetLab();
   const task=preparing={site:site};
   const alive=()=>!disposed&&!failed&&!coast.active&&!directory.open&&preparing===task&&task.site===site;
   previous=0;budget.idle();ui.screen.setAttribute('aria-busy','true');
   task.timer=setTimeout(()=>{
     if(!alive())return;
     ui.loading(site,1,1);ui.dialog.querySelector('.bay-loading').hidden=false;
   },140);
   bay.prepareLab(site,alive).then(()=>{
     if(!alive())return;
     forgetLab();previous=0;probe();request(true);
   }).catch(error=>{
     if(!alive())return;
     forgetLab();fail(error);
   });
   return true;
 }
 function tick(stamp){
  frameId=0
  if(disposed||document.hidden||!started||!bay||failed||directory.open||coast.active&&!coast.live)return
  const probing=stamp<probeUntil&&!budget.calibrated&&budget.mode==='auto'
  const ambient=!settings.paused,dragging=stamp<dragUntil
  const active=probing||dragging||(coast.live?coast.moving||coast.animating:cam.moving||settings.tour||settings.play||ambient&&stamp-lastInput<1050)
  if(!repaint&&previous&&stamp-previous<(active?12:31)){request();return}
  const scale=budget.scale(previous?stamp-previous:0,active,allocation)
  if(scale!==drawScale){
   drawScale=scale;bay.viewport(w,h,scale)
  }
  // Do not teleport the camera to catch up with a delayed first shader upload.
  const dt=previous?Math.max(0,Math.min(.07,(stamp-previous)/1000)):0
  previous=stamp
  const pass=repaint;repaint=false
  try{
   if(coast.live){
    // No animation is requested for this preparation. Use only an already
    // scheduled, idle scene frame and restore the viewport before displaying it.
    if(!pass&&!dragging&&!coast.moving&&stamp-lastInput>520)bay.readyLayouts()
    const busy=coast.draw(dt,budget.level)
    preheat();updateQuality()
    if(busy||probing||dragging||scale<1)request()
    else{previous=0;budget.idle()}
    return
   }
   if(needsLab())return
   if(ambient)animTime+=dt
   if(settings.play||settings.tour)tickStep(dt)
   else if(pass)sync()
   if(needsLab())return
   const f=siteFrame(),shot=cam.update(dt,site,f,settings.reveal,animTime,settings.tour)
   const pose={...shot.pose},reveal=shot.reveal
   const step=reduced?1:1-Math.exp(-dt*6)
   bias+=(nextPanel-bias)*step;vertical+=(prevVertical-vertical)*step
   const shift=Math.abs(nextPanel-bias)+Math.abs(prevVertical-vertical)>.75
   if(!shift){bias=nextPanel;vertical=prevVertical}
   const available=Math.max(.1,(w-bias*2)/h)
   const fovRatio=Math.min(2.18,Math.max(1,(site===0?1.641:site===6?1.26:site===10&&f.mode===0?1.52:site===11?.92:1.238)/available))
   // Enlarge the camera's framing, without refitting the world in a 2D layer.
   if(fovRatio>1){
    const scale=site>=8?Math.min(1.19,fovRatio**.34):fovRatio**.63
    pose.fov=site>=8?Math.min(88,2*Math.atan(Math.tan(pose.fov*Math.PI/360)*fovRatio/scale)*180/Math.PI):Math.min(74,pose.fov*(fovRatio**.42))
    pose.eye=pose.eye.map((v,i)=>pose.focus[i]+(v-pose.focus[i])*scale)
    if(site===9||site===8)pose.eye[1]=Math.max(.285,pose.eye[1])
   }
   updateQuality()
   const refresh=geometryDirty&&!dragging
   if(refresh)geometryDirty=false
   bay.draw({w,h,pose,time:animTime,reveal,bias,vertical,frames,selected:site,level:budget.level,
    dt,instant:initialFrame||reduced,reset:initialFrame||refresh&&settings.paused,detail:site===0||site>=5||cam.moving})
   if(site>=12){
    const show=f.mode===0&&!clean&&!cam.moving&&!cam.custom&&!settings.concealed&&!settings.tour&&!settings.play&&ui.quest.hidden&&w>=800&&h>=555
    if(pass||shift||show===ui.focus.hidden)observationPoints(ui.focus,site,f,bay.camera,w,h,show)
   }
   if(!site||pass)markers(ui,bay.camera,w,h,!site&&settings.reveal&&reveal>.99&&!clean&&w>=610)
   if(initialFrame){
    initialFrame=false;ui.ready();previous=0
    d.dataset.parts=String(bay.parts)
   }
   if(probing||dragging||cam.moving||settings.tour||settings.play||ambient||shift||scale<1)request()
   else{previous=0;budget.idle()}
  }catch(e){
   if(coast.live){console.warn('科考站已开启导览图',String(e).slice(0,144));coast.lose();return}
   fail(e)
  }
 }
 const size=new ResizeObserver(()=>fit())
 function fail(error){
  if(disposed||failed)return
  forgetLab();cancelPreheat()
  settings.tour=settings.play=false
  directory.toggle(false)
  ui.toggleQuality(false,false)
  failed=true;cancelAnimationFrame(frameId);size.disconnect()
  const campus=coast.active
  coast.lose();bay?.dispose();bay=null
  if(campus)return
  // A named course can continue directly in its own interactive diagram.
  // From the overview, keep all course choices available without WebGL.
  if(error)console.warn('科考站已切换到图解',String(error).slice(0,182))
  if(site){
   queueMicrotask(()=>{if(!disposed)lesson(true)})
   return
  }
  ui.ready(true)

 }
 function close(){
  if(disposed)return
  disposed=true;forgetLab();cancelPreheat();budget.save();cancel.abort();size.disconnect();cancelTouches()
  cancelAnimationFrame(frameId);coast.dispose();bay?.dispose();bay=null
  ui.dispose()
 }
 function lesson(fallback=false){
  const f=siteFrame(),id=sites[site||1].id
  close()
  launch(id,f?.t??seed?.t??sites[site||1].t,fallback?'flat':[8,12,14].includes(site)?'3d':'field',site>=9?Math.min(1,f?.mode||0):site===1?(f?.mode===3?1:f?.mode??0):site===3||site===5||site===6&&f?.mode===1?f?.mode:0,site===1?f?.phase:undefined)
 }
 function pick(){
  forgetLab()
  lastScreen=coast.active?(coast.live||coast.flat&&coast.visited?'base':'arrival'):'station'
  coast.hide()
  ui.toggleQuality(false,false);halt();cancelTouches()
  cancelAnimationFrame(frameId);frameId=previous=0
  d.dataset.status='directory';directory.toggle(true,entered?site:-1)
 }
 function choose(index,cruise=false){
  const leavingCampus=coast.active||lastScreen!=='station'
  if(directory.open)fromCampus=false
  coast.hide()
  directory.toggle(false);ui.screen.focus({preventScroll:true})
  if(failed){
   if(index){site=index;lesson(true)}
   else ui.ready(true)
   return
  }
  if(!started){
   initial=site=index;settings.tour=cruise;settings.paused=reduced&&!cruise
   settings.reveal=!!index;d.dataset.status='loading'
   ui.loading(site,1,1);install().catch(fail)
  }else{
   d.dataset.status='ready';previous=0
   settings.tour=false
   if(cruise){
    frames[index]=firstFrame(index);settings.reveal=true;settings.tour=true;settings.paused=false;goto(index,0)
   }else if(!entered||index!==site||leavingCampus)goto(index,leavingCampus?0:1.15)
   fit();probe();request(true)
  }
 }
 function act(action){
  if(action==='exit'){close();return}
  if(action==='base'){
   if(directory.open)return lastScreen==='base'?coast.enter(coast.view):coast.arrival()
   return coast.homeFor(site)
  }
  if(action==='resume'){choose(site);return}
  if(action==='cruise'){tourStart=12;choose(12,true);return}
  if(action==='diagram'){
   site=Number(d.querySelector('#bay-alternative').value)||1
   lesson(true);return
  }
  if(!bay||!started)return
  switch(action){
   case 'directory':pick();return
   case 'dismiss':ui.setChallenge(0);request(true);return
   case 'challenge':{
    if(!site)return
    if(!ui.quest.hidden){ui.setChallenge(0);request(true);return}
    const [view,t]=challenges[site]
    settings.concealed=false;d.classList.remove('bay-fold')
    change(t);mode(view);ui.setChallenge(site);place();request(true);return
   }
   case 'quality':ui.toggleQuality(ui.qualityPanel.hidden);return
   case 'calibrate':
    budget.recalibrate();fit();probe(true);previous=0
    ui.toggleQuality(false);updateQuality();ui.caption('正在检测当前场景，画质将自动调整');request(true);return
   case 'full':case 'fullscreen':return full()
   case 'restore':return cleanView(false)
   case 'clean':return cleanView(true)
   case 'panels':
    if(!site){cleanView(true);return}
    settings.concealed=!settings.concealed;sync();place();request(true);return
   case 'fold':{
    const folded=d.classList.toggle('bay-fold'),el=ui.panel.querySelector('[data-bay-act=fold]')
    el.title=folded?'展开实验面板':'折叠实验面板';el.setAttribute('aria-label',el.title)
    place();request(true);return
   }
   case 'motion':settings.paused=!settings.paused
    if(settings.paused)halt()
    probe()
    previous=0;sync();request(true);return
   case 'in':case 'out':manual();orbit(0,0,action==='in'?1.15:.87);return
   case 'tour':tour();return
   case 'study':lesson();return
   case 'run':play();return
   case 'reset':reset();return
   case 'reveal':manual();openBuilding(!settings.reveal);return
   case 'next':case 'prev':manual();goto(directory.navigate(site,action==='next'?1:-1));return
  }
 }
 d.addEventListener('pointerdown',e=>{
  if(!ui.qualityPanel.hidden&&!e.target.closest('#bay-quality,[data-bay-act=quality],[data-coast=quality]'))ui.toggleQuality(false,false)
 },opts)
 d.addEventListener('focusin',e=>{
  if(!ui.qualityPanel.hidden&&!e.target.closest('#bay-quality,[data-bay-act=quality],[data-coast=quality]'))ui.toggleQuality(false,false)
 },opts)
 d.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el)return
  e.stopPropagation()
  const {baySite,bayAct,bayMode,bayPin,bayStop,quality}=el.dataset
  if(directory.open&&baySite!=null){choose(Number(baySite));return}
  if(quality&&bay&&started){
   budget.select(quality);fit();probe()
   ui.toggleQuality(false);updateQuality(true);previous=0;request(true);return
  }
  if(bayAct)return act(bayAct)
  if(!started||!bay)return
  if(baySite!=null||bayPin!=null){manual();goto(+(baySite??bayPin));return}
  if(el.dataset.observe){
   const view=+el.dataset.observe
   if(site===13)change(view===1?.216:.699)
   mode(view)
   ui.screen.focus({preventScroll:true})
   return
  }
  if(bayStop!=null)return change(+bayStop)
  if(bayMode!=null)return mode(+bayMode)
 },opts)
 d.addEventListener('input',event=>{
  if(event.target.id==='bay-spread'){
   controller.spread(bound(Number(event.target.value)/100));return
  }
  if(event.target.id!=='bay-value')return
  const {min=0,max}=sites[site]
  change((Number(event.target.value)-min)/(max-min))
 },opts)
 const escape=()=>{
  if(coast.active){
   if(!ui.qualityPanel.hidden)return ui.toggleQuality(false,false)
   return coast.escape()
  }
  if(directory.open){
   if(directory.resetSearch())return
   if(lastScreen==='arrival')return coast.arrival()
   if(lastScreen==='base')return coast.enter(coast.view)
   return entered?choose(site):close()
  }
  if(failed||!started)return close()
  if(!ui.qualityPanel.hidden)return ui.toggleQuality(false)
  if(clean)return cleanView(false)
  if(!ui.quest.hidden)return act('dismiss')
  if(settings.concealed){act('panels');return}
  if(settings.tour){manual();return}
  if(cam.custom&&bay){reset();return}
  if(site&&bay){manual();if(fromCampus)return coast.homeFor(site);pick();return}
  close()
 }
 // Hiding the current tool on a touch device can put focus back on the
 // document. Consume Escape before a native close request can skip a layer.
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.isComposing||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return
  if(!d.open||!coast.active||e.target!==document.body&&e.target!==document.documentElement)return
  if(document.querySelector('dialog[open]:not(#xq-bay)'))return
  e.preventDefault();e.stopPropagation()
  if(!e.repeat)escape()
 },{signal,capture:true})
 d.addEventListener('cancel',e=>{e.preventDefault();escape()},opts)
 d.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'&&!e.isComposing){e.stopPropagation();e.preventDefault();if(!e.repeat)escape();return}
  if(coast.active){if(ui.qualityPanel.hidden)coast.key(e);return}
  if(directory.open||failed||!ui.qualityPanel.hidden||e.target.tagName==='INPUT')return
  if(e.code==='Space'&&e.target.tagName==='BUTTON')return
  const key=({ArrowRight:'next',ArrowLeft:'prev',PageDown:'next',PageUp:'prev','+':'in','=':'in','-':'out','0':'reset',' ':site?'run':'tour'})[e.key]
  if(key){e.preventDefault();e.stopPropagation();if(!e.repeat||key==='in'||key==='out')act(key)}
 },opts)
 document.addEventListener('fullscreenchange',()=>{ui.fullscreen(!!document.fullscreenElement);fit()},opts)
 document.addEventListener('visibilitychange',()=>{
  budget.idle()
  cancelAnimationFrame(frameId);frameId=0;previous=0
  if(!document.hidden){probe();request(true)}
  else {cancelPreheat();budget.save()}
 },opts)
 d.addEventListener('close',close,{once:true,signal})
 window.addEventListener('pagehide',close,{once:true,signal})
 d.showModal();ui.screen.focus({preventScroll:true})
 ui.fullscreen(!!document.fullscreenElement)
 async function createWorld(){
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  if(disposed)return
  if(window.OrbitPending)await window.OrbitPending
  if(disposed)return
  // Acquire once, before decoding images that a diagram cannot use.
  bay=buildBay(()=>fail(),maps)
  const [physics,fish,...images]=await Promise.all([loadGroup('physics',31),imageFor('bay-clownfish'),...['earth.jpg','2k_moon.jpg','2k_sun.jpg','2k_earth_clouds.jpg'].map(name=>readPhoto(window.textures?.[name],()=>sphereMap(name)))])
  if(disposed||failed)return
  art=physics.art
  frames=sites.map((s,i)=>i?viewAt(i,s.t,0,0,art):null)
  if(initial&&seed)frames[initial]=viewAt(initial,seed.t,initial===1?seed.phase:0,0,art)
  if(initial&&settings.tour)frames[initial]=firstFrame(initial)
  const sw=d.clientWidth||innerWidth,sh=d.clientHeight||innerHeight
  budget.resize(sw,sh,Math.min(devicePixelRatio||1,2,2560/sw,1800/sh))
  Object.assign(maps,{fish,planet:images[0],satellite:images[1],sun:images[2],clouds:images[3]})
 }
 function assemble(){return creating??=createWorld()}
 function attach(){
  if(started||disposed||failed)return
  ui.screen.append(bay.canvas);size.observe(d)
  started=true
  if(coast.live)ui.dialog.querySelector('.bay-loading').hidden=true
 }
 async function prepareCampus(){
  if(window.OrbitPending)await window.OrbitPending
  if(disposed||failed)return
  const names=['fjord','granite','lab','spruce','sward','scrub','engineering','botany']
  const [,art,models,night,plates]=await Promise.all([assemble(),Promise.all(names.map(n=>readPhoto(window.media?.['coast-'+n+'.webp'],()=>imageFor('coast-'+n)))),
   Promise.all(['sub','ship','optics','dock','reef','landing','atlas','buoy','launch','rover','scout','wind','engine','process','relay'].map(decodeModel)),
   readPhoto(window.textures?.['2k_earth_nightmap.jpg'],()=>sphereMap('2k_earth_nightmap.jpg')),Promise.all(cabinets.map(c=>imageFor('bay-scene-'+c[3])))])
  if(disposed||failed)return
  if(art.some(item=>!item))throw Error('科考站环境贴图不完整')
  const [vehicle,ship,optics,dock,reef,landing,atlas,buoy,launch,rover,scout,wind,engine,process,relay]=models
  return {studio:bay.studio,images:{...maps,vehicle,ship,optics,dock,reef,landing,atlas,buoy,launch,rover,scout,wind,engine,process,relay,night,plates,...Object.fromEntries(names.map((key,i)=>[key,art[i]]))}}
 }
 async function install(){
  await assemble()
  if(disposed||failed)return
  // Warm the incoming routes on the same tiny buffer. A direct lesson visit
  // prepares only its own station, while continuous tours pre-load each room.
  const queue=settings.tour?[...new Set([initial,...sites.flatMap((s,i)=>s.create&&i>=tourStart&&(tourStart!==8||i<=11)?[i]:[])])]:[initial]
  for(const [k,index] of queue.entries()){
   ui.loading(index,k+1,queue.length)
   await new Promise(r=>requestAnimationFrame(r))
   if(disposed||failed)return
   budget.scene(index)
   await bay.prepareLab(index,()=>!disposed&&!failed)
   if(disposed||failed)return
   bay.prime(frames,index,budget.level)
  }
  await new Promise(r=>requestAnimationFrame(r))
  if(disposed||failed)return
  attach()
  goto(initial,initial||!settings.tour?0:1.87)
  fit();request(true)
 }
 if(browse)coast.arrival(true);else install().catch(fail)
 return {close}
}

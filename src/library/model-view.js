import {comparisonRows} from './frame-bounds.js'
import {T,clamp,point} from './rigs/kit.js'
import {acquireStudio} from './renderer-lease.js'
import {specimen} from './specimen.js'
import {splitRects,viewBetween,pointerSession} from './view-geometry.js'
import {annotate} from './annotations.js'

export function createModelView(host,spec,course,request,fallback,setValue,art={}){
  const lease=acquireStudio(),{renderer}=lease,web=renderer.domElement
  const overlay=document.createElement('canvas'),ctx=overlay.getContext('2d')
  let disposed=false,primary,second=null,frame=0,animation=0
  const invalidate=()=>{if(!disposed)request()}
  const build=()=>specimen(lease,spec,course,art,invalidate)
  try{primary=build()}catch(error){lease.release(true);throw error}
  let {lab,instance}=primary,parked=null
  const camera=new T.OrthographicCamera(-5,5,3,-3,.01,160)
  let home=instance.pose||[.34,.34,1],center=point(...(instance.center||[0,0,0])),[sizeX,sizeY]=instance.size||[10,5.9]
  let [azimuth,pitch,mag=1]=home,px=1,width=0,height=0,rects=[],dragging=null,editing=null
  let lens=false,span=10,current=0,elapsed=0,labels=true,peerValue=0,peerTime=0,peerChange
  let highlight=-1,targets=[],teaching=false
  const pointers=pointerSession(),ray=new T.Raycaster(),abort=new AbortController(),opts={signal:abort.signal}
  web.tabIndex=0;web.dataset.highlight='-1';web.dataset.views='1';web.setAttribute('role','group')
  web.setAttribute('aria-label',course.title+'。拖动或用方向键旋转，双指或加减键缩放，按 0 复位。点标注高亮，按 Esc 取消高亮。')
  overlay.className='l12-annotate';overlay.style.pointerEvents='none';overlay.setAttribute('aria-hidden','true');host.replaceChildren(web,overlay)
  function schedule(){if(!frame&&!disposed)frame=requestAnimationFrame(()=>{frame=0;invalidate()})}
  function project(rect){
    const detail=lens&&instance.detail,target=detail?point(detail[0],detail[1],0):center
    const r=rect.width/rect.height,v=detail?Math.max(detail[3],detail[2]/r):Math.max(sizeY,sizeX/r)/mag
    camera.left=-v*r*.5;camera.right=v*r*.5;camera.bottom=-v*.5;camera.top=v*.5;camera.updateProjectionMatrix()
    if(detail)camera.position.copy(target).add(point(0,0,22))
    else{
      const cp=Math.cos(pitch)
      camera.position.set(22*Math.sin(azimuth)*cp,22*Math.sin(pitch),22*Math.cos(azimuth)*cp).add(center)
    }
    camera.lookAt(target);camera.updateMatrixWorld()
  }
  function resize(){
    if(disposed)return
    const w=host.clientWidth,h=host.clientHeight,ratio=Math.min(window.devicePixelRatio||1,2,2200/Math.max(1,w))
    const large=!!host.closest('.l12-cinema')
    if(w<2||h<2)return false
    const changed=width!==w||height!==h||px!==ratio
    if(!changed&&teaching===large&&rects.length===(second?2:1))return false
    teaching=large
    if(changed){
      width=w;height=h;px=ratio
      // Set both dimensions and DPR together. Setting the ratio first would
      // also allocate the previous lesson's framebuffer at the new ratio.
      renderer.setDrawingBufferSize(w,h,px)
      overlay.width=web.width;overlay.height=web.height
    }
    rects=splitRects(w,h,!!second);project(rects[0]);return true
  }
  function pass(unit,rect,value,time,index){
    const view=unit.instance
    if(second&&view.variant&&instance.variant)view.variant.value=instance.variant.value
    const output=view.update(value,time,labels&&!lens,span)
    if(!rect)return output
    const {x,y,width:w,height:h}=rect
    project(rect)
    if(second){renderer.setViewport(x,height-h-y,w,h);renderer.setScissor(x,height-h-y,w,h)}
    unit.render(camera)
    if(view.wiring?.pins){
      view.wiring.pins(view.wiring.nodes.map(node=>{const p=node.clone().project(camera);return [(p.x*.5+.5)*w,(.5-p.y*.5)*h]}),w,h)
    }else if(labels&&!lens&&unit.lab.tags.length){
      ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
      targets[index]=annotate(ctx,unit.lab.tags,camera,w,h,highlight,teaching)
      ctx.restore()
    }
    return output
  }
  let otherReading=''
  function update(t,phase,show){
    if(disposed)return
    current=t;elapsed=phase;labels=show
    if(!width||!height)resize()
    ctx.setTransform(px,0,0,px,0,0);ctx.clearRect(0,0,width,height);targets=[]
    if(second)renderer.setScissorTest(true)
    try{
      const value=pass(primary,rects[0],t,phase,0)
      if(second)otherReading=pass(second,rects[1],peerValue,peerTime,1)
      return value
    }finally{
      if(second){renderer.setScissorTest(false);renderer.setViewport(0,0,width,height)}
    }
  }
  function pair(on,change){
    if(disposed||!!second===on)return
    pointers.clear();dragging=editing=null
    if(on){second=build();second.setReveal(primary.reveal);peerChange=change}
    else{second.dispose();second=null;otherReading='';peerChange=null;renderer.renderLists.dispose()}
    web.dataset.views=on?'2':'1';resize()
  }
  function stopFlight(){cancelAnimationFrame(animation);animation=0}
  // An optional study scene borrows the same renderer. Park the original pose,
  // labels and rig so closing the investigation returns to the same lesson.
  function study(factory){
    if(disposed||second||!!factory===!!parked)return
    stopFlight();pointers.clear();dragging=editing=null
    if(factory){
      const active=specimen(lease,factory,{...course,group:'section'},art,invalidate)
      parked={primary,azimuth,pitch,mag,highlight,lens}
      primary=active;highlight=-1;lens=false
    }else{
      primary.dispose();renderer.renderLists.dispose()
      ;({primary,azimuth,pitch,mag,highlight,lens}=parked);parked=null
      renderer.shadowMap.enabled=course.group==='math'
    }
    ;({lab,instance}=primary)
    home=instance.pose||[.34,.34,1];center=point(...(instance.center||[0,0,0]));[sizeX,sizeY]=instance.size||[10,5.9]
    if(factory)[azimuth,pitch,mag]=home
    web.dataset.highlight=String(highlight);targets=[];resize()
  }
  function focusOn(index,pose){
    if(typeof index==='string')index=lab.tags.findIndex(tag=>String(tag.text).includes(index))
    highlight=Number.isInteger(index)&&lab.tags[index]?index:-1
    web.dataset.highlight=String(highlight)
    if(pose)fly(pose);else schedule()
  }
  function changeZoom(value){if(lens)return;stopFlight();mag=clamp(value,.56,2.8);schedule()}
  function zoom(f){changeZoom(mag*f)}
  function fly(to){
    stopFlight()
    const from=[azimuth,pitch,mag],start=performance.now()
    const instant=matchMedia('(prefers-reduced-motion: reduce)').matches
    const next=now=>{
      animation=0
      if(disposed)return
      const f=instant?1:Math.min(1,(now-start)/270)
      ;[azimuth,pitch,mag]=viewBetween(from,to,f)
      invalidate()
      if(f<1&&!disposed)animation=requestAnimationFrame(next)
    }
    if(instant)next(start);else animation=requestAnimationFrame(next)
  }
  function reset(){fly([home[0],home[1],home[2]||1])}
  function align(mode){fly([mode==='side'?Math.PI/2:0,mode==='top'?Math.PI/2-.00001:0,1])}
  function rotate(dx,dy){
    if(lens)return
    stopFlight()
    azimuth-=dx*5/Math.max(330,rects[0]?.width||width)
    pitch=clamp(pitch+dy*3.3/Math.max(300,rects[0]?.height||height),-1.52,1.52);schedule()
  }
  function cast(e,locked){
    const bounds=web.getBoundingClientRect(),x=(e.clientX-bounds.left)*width/bounds.width,y=(e.clientY-bounds.top)*height/bounds.height
    const index=locked??(second&&(x>=rects[0].width||y>=rects[0].height)?1:0)
    const rect=rects[index],unit=index?second:primary
    if(!rect||!unit)return null
    const localX=x-rect.x,localY=y-rect.y
    project(rect)
    ray.setFromCamera({x:2*localX/rect.width-1,y:1-2*localY/rect.height},camera)
    const tag=targets[index]?.find(b=>Math.abs(localX-b.cx)<b.w/2+3&&Math.abs(localY-b.cy)<b.h/2+3)
    return {index,unit,tag,value:index?peerValue:current,change:index?peerChange:setValue}
  }
  function pick(items){
    if(!items.length)return null
    for(const hit of ray.intersectObjects(items.map(o=>o.object),true)){
      let node=hit.object,choice=null,visible=true
      while(node){if(!node.visible)visible=false;choice=choice??items.find(h=>h.object===node);node=node.parent}
      if(visible&&choice)return {hit,item:choice}
    }
    return null
  }
  function grip(hit,initial){
    if(!hit)return null
    const normal=hit.item.normal==='screen'?ray.ray.direction.clone():point(...hit.item.normal).normalize()
    if(Math.abs(ray.ray.direction.dot(normal))<.08)return null
    const plane=new T.Plane().setFromNormalAndCoplanarPoint(normal,hit.hit.point),memo={normal}
    if(hit.item.normal==='screen'){
      memo.up=point(0,1,0).applyQuaternion(camera.quaternion)
      memo.right=point(1,0,0).applyQuaternion(camera.quaternion)
    }
    return {plane,target:hit.item,initial,origin:hit.hit.point.clone(),memo}
  }
  function hover(e){
    if(e.pointerType==='touch'||lens||!rects.length)return
    const target=cast(e);if(!target)return
    const {lab,instance}=target.unit
    const choice=instance.wiring?.pins?null:pick(lab.grips)||pick(lab.handles)
    web.style.cursor=choice?(choice.item.fn?'move':'pointer'):target.tag?'pointer':'grab'
    const title=choice?.item.name||(target.tag?`高亮 · ${target.tag.text}`:'拖动空白处旋转，滚轮缩放')
    if(web.title!==title)web.title=title
  }
  function selectTag(index){
    highlight=index===highlight?-1:index;web.dataset.highlight=String(highlight);schedule()
  }
  web.addEventListener('pointerdown',e=>{
    if(e.button!==0||!rects.length)return
    stopFlight();web.setPointerCapture(e.pointerId)
    if(!pointers.down(e.pointerId,e.clientX,e.clientY)){dragging=editing=null;return}
    editing=cast(e)
    if(!editing)return
    dragging=editing.unit.instance.wiring?.pins?null:grip(pick(editing.unit.lab.grips),editing.value)
    web.style.cursor=dragging?'move':'grabbing'
  },opts)
  web.addEventListener('pointermove',e=>{
    const action=pointers.move(e.pointerId,e.clientX,e.clientY,e.pointerType==='touch'?6:3)
    if(action.type==='hover')return hover(e)
    if(action.type==='pinch')return zoom(action.ratio)
    if(action.type!=='drag'||!editing)return
    if(!dragging)return rotate(action.dx,action.dy)
    const {target,plane,origin,initial,memo}=dragging
    cast(e,editing.index)
    const pos=ray.ray.intersectPlane(plane,point());if(!pos)return
    const value=target.fn(pos.clone().sub(origin),initial,pos,origin,memo)
    if(Number.isFinite(value))editing.change?.(clamp(value))
  },opts)
  function pointerUp(e){
    const result=pointers.up(e.pointerId)
    if(!result)return
    const last=editing
    dragging=editing=null;web.style.cursor=''
    if(!last||!result.tap||e.type!=='pointerup'||last.unit.instance.wiring?.pins)return
    const point=cast(e,last.index);if(!point)return
    const hit=pick(last.unit.lab.handles)
    if(hit){
      const value=typeof hit.item.value==='function'?hit.item.value(hit.hit,last.value):hit.item.value
      if(Number.isFinite(value))return last.change?.(clamp(value))
    }
    if(point.tag)selectTag(point.tag.index)
    else if(highlight!==-1)selectTag(-1)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])web.addEventListener(name,pointerUp,opts)
  web.addEventListener('dblclick',()=>{if(!lens)reset()},opts)
  web.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))},{...opts,passive:false})
  web.addEventListener('keydown',e=>{
    const fn={ArrowLeft:()=>rotate(-30,0),ArrowRight:()=>rotate(30,0),ArrowUp:()=>rotate(0,24),ArrowDown:()=>rotate(0,-24),'+':()=>zoom(1.13),'=':()=>zoom(1.13),'-':()=>zoom(1/1.13),'0':reset}[e.key]
    if(fn){e.preventDefault();fn()}
  },opts)
  web.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!disposed){dispose();fallback()}},{...opts,once:true})
  function snapshot(crop=false,transparent=false){
    update(current,elapsed,labels)
    const c=document.createElement('canvas');c.width=web.width;c.height=web.height
    const g=c.getContext('2d');g.drawImage(web,0,0);g.drawImage(overlay,0,0)
    if(transparent)return c.toDataURL('image/png')
    const rows=crop&&c.height>c.width*.8?comparisonRows(g.getImageData(0,0,c.width,c.height).data,c.width,c.height):{top:0,height:c.height}
    const bg=g.createRadialGradient(c.width*.5,c.height*.36,0,c.width*.5,c.height*.5,c.width*.72);bg.addColorStop(0,'#ffffff');bg.addColorStop(1,'#e9f1fb')
    g.globalCompositeOperation='destination-over';g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)
    if(rows.height===c.height)return c.toDataURL('image/png')
    const cropped=document.createElement('canvas');cropped.width=c.width;cropped.height=rows.height
    cropped.getContext('2d').drawImage(c,0,-rows.top);return cropped.toDataURL('image/png')
  }
  function dispose(){
    if(disposed)return
    disposed=true;abort.abort();pointers.clear();stopFlight();cancelAnimationFrame(frame)
    second?.dispose();parked?.primary.dispose();parked=null;primary.dispose();second=null;peerChange=editing=dragging=null
    targets=[];overlay.remove();overlay.width=overlay.height=1;lease.release()
  }
  function escape(){
    if(highlight>=0){selectTag(-1);return true}
    return false
  }
  return {update,resize,reset,align,zoom,dispose,snapshot,pair,study,focusOn,escape,
    get cameraPose(){return [azimuth,pitch,mag]},
    setCamera(pose){if(pose){stopFlight();[azimuth,pitch,mag]=pose}},restoreCamera(pose){if(pose)fly(pose);else reset()},
    peer(value,time){peerValue=value;peerTime=time},get otherReading(){return otherReading},
    get canReveal(){return lab.shells.size>0},get canHighlight(){return lab.tags.length>0},
    reveal(on){primary.setReveal(on);second?.setReveal(on);schedule()},
    nextTag(){
      const visible=lab.tags.map((t,i)=>t.visible&&t.text?i:-1).filter(i=>i>=0)
      selectTag(visible[visible.indexOf(highlight)+1]??-1)
      return lab.tags[highlight]?.text
    },
    setLens(on){lens=!!on&&!!instance.detail},setRange(v){span=v},variant:instance.variant,wiring:instance.wiring,
    clock:!!instance.clock,hint:lab.grips[0]?.name||lab.handles[0]?.name}
}

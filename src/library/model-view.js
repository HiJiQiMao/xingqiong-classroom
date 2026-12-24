import { createRenderer } from '../webgl.js'
import {comparisonRows} from './frame-bounds.js'
import {daylight,placeLights,ink} from './daylight.js'
import {T,kit,clamp,point,TAU} from './rigs/kit.js'
let pool,environment
const shared=()=>{
 if(pool&&!pool.getContext().isContextLost())return pool
 pool=createRenderer({alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
 pool.setClearColor(0,0);pool.toneMapping=T.ACESFilmicToneMapping;pool.toneMappingExposure=.99
 environment=daylight(pool);return pool
}
export function createModelView(host,spec,course,request,fallback,setValue,art={}){
 const renderer=shared(),web=renderer.domElement,overlay=document.createElement('canvas'),ctx=overlay.getContext('2d')
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3,-3,.01,160),base=new T.Group(),lab=kit(base)
 lab.art=art
 scene.add(base);scene.environment=environment;scene.environmentIntensity=.78
 let lens=false,span=10,current=0,elapsed=0,labels=true,disposed=false,instance
 lab.invalidate=()=>{if(!disposed)request()}
 try{instance=spec(lab,course)}catch(e){lab.dispose();throw e}
 const releaseLighting=placeLights(renderer,scene,base,course)
 const home=instance.pose||[.34,.34,1],center=point(...(instance.center||[0,0,0])),[sizeX,sizeY]=instance.size||[10,5.9]
 let [azimuth,pitch,mag=1]=home,px=1,W=0,H=0,frame=0,moved=false,mouseStart=null,initialPinch=0
 const pointers=new Map(),ray=new T.Raycaster(),abort=new AbortController(),opts={signal:abort.signal}
 web.tabIndex=0;web.setAttribute('role','group');web.setAttribute('aria-label',course.title+'。拖动或用方向键旋转，按加减键缩放，按 0 恢复视角。')
 overlay.className='l12-annotate';overlay.style.pointerEvents='none';overlay.setAttribute('aria-hidden','true');host.replaceChildren(web,overlay)
 function schedule(){if(!frame&&!disposed)frame=requestAnimationFrame(()=>{frame=0;if(!disposed)request()})}
 function project(){
  const detail=lens&&instance.detail
  const target=detail?point(detail[0],detail[1],0):center
  const r=W/H,v=detail?Math.max(detail[3],detail[2]/r):Math.max(sizeY,sizeX/r)/mag;camera.left=-v*r*.5;camera.right=v*r*.5;camera.bottom=-v*.5;camera.top=v*.5;camera.updateProjectionMatrix()
  if(detail){camera.position.copy(target).add(point(0,0,22));camera.lookAt(target);camera.updateMatrixWorld();return}
  const cp=Math.cos(pitch);camera.position.set(22*Math.sin(azimuth)*cp,22*Math.sin(pitch),22*Math.cos(azimuth)*cp).add(center);camera.lookAt(center);camera.updateMatrixWorld()}
 function resize(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight,ratio=Math.min(window.devicePixelRatio||1,2,2200/Math.max(1,w));if(w<2||h<2||W===w&&H===h&&px===ratio)return
  W=w;H=h;px=ratio;renderer.setPixelRatio(px);renderer.setSize(W,H,false);overlay.width=Math.round(W*px);overlay.height=Math.round(H*px);project()}
 function annotate(){
  ctx.setTransform(px,0,0,px,0,0);ctx.clearRect(0,0,W,H);if(!labels||lens||!lab.tags.length)return
  const scale=Math.min(1.3,Math.max(.8,Math.min(W/780,H/440))),boxes=[],fs=Math.max(11,14*scale),step=fs+12
  ctx.font=`550 ${fs}px -apple-system, "PingFang SC", sans-serif`;ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineCap='round'
  for(const entry of lab.tags){
   if(!entry.visible||!entry.text||(W<520&&entry.category==='detail'))continue
   const p=entry.anchor.getWorldPosition(point()).project(camera),x=(p.x*.5+.5)*W,y=(.5-p.y*.5)*H
   if(x<0||x>W||y<0||y>H||Math.abs(p.z)>1)continue
   const [dx,dy]=entry.offset,unit=Math.min(W/10,H/6),text=String(entry.text),w=Math.min(W-14,ctx.measureText(text).width+fs*1.4),h=step
   const centerX=clamp(x+dx*unit,w/2+6,W-w/2-6);let centerY=clamp(y-dy*unit,h/2+5,H-h/2-5),placed=false
   for(let index=0;index<11;index++){
    const cy=centerY+Math.ceil(index/2)*(index%2?1:-1)*(step+5)
    if(cy<h/2+3||cy>H-h/2-3)continue
    if(!boxes.some(b=>Math.abs(b.cx-centerX)<(b.w+w)/2+6&&Math.abs(b.cy-cy)<step+4)){centerY=cy;placed=true;break}
   }
   if(!placed)continue
   boxes.push({cx:centerX,cy:centerY,w,x,y,text,color:ink(entry.color)})
  }
  for(const {x,y,cx,cy,color}of boxes){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(cx,cy);ctx.strokeStyle=color+'a8';ctx.lineWidth=1.15;ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,2.35*scale,0,TAU);ctx.fill()}
  for(const {cx,cy,w,text,color}of boxes){ctx.beginPath();ctx.roundRect(cx-w/2,cy-step/2,w,step,8);ctx.shadowColor='#1c518b24';ctx.shadowBlur=9;ctx.shadowOffsetY=2;ctx.fillStyle='#ffffffef';ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=color+'32';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle=color;ctx.fillText(text,cx,cy+.6,w-8)}
 }
 function update(t,phase,show){current=t;elapsed=phase;labels=show;if(!W||!H)resize();const value=instance.update(t,phase,show&&!lens,span);if(W&&H){project();renderer.render(scene,camera);if(instance.wiring?.pins){ctx.clearRect(0,0,overlay.width,overlay.height);instance.wiring.pins(instance.wiring.nodes.map(node=>{const p=node.clone().project(camera);return [(p.x*.5+.5)*W,(.5-p.y*.5)*H]}))}else annotate()}return value}
 function changeZoom(v){if(lens)return;mag=clamp(v,.56,2.8);schedule()}
 function zoom(f){changeZoom(mag*f)}
 function reset(){[azimuth,pitch,mag=1]=home;schedule()}
 function align(mode){azimuth=mode==='side'?Math.PI/2:0;pitch=mode==='top'?Math.PI/2-.00001:0;mag=1;schedule()}
 function rotate(dx,dy){if(lens)return;azimuth-=dx*5/Math.max(330,W);pitch=clamp(pitch+dy*3.3/Math.max(300,H),-1.52,1.52);schedule()}
 const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
 let dragging=null
 function cast(e){const b=web.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)}
 function pick(items){if(!items.length)return null
  for(const hit of ray.intersectObjects(items.map(o=>o.object),true)){
   let node=hit.object,choice=null,visible=true
   while(node){if(!node.visible)visible=false;choice=choice??items.find(h=>h.object===node);node=node.parent}
   if(visible&&choice)return {hit,item:choice}
  }return null
 }
 const setGrip=(e)=>{
  cast(e);if(instance.wiring?.pins)return null;const hit=pick(lab.grips);if(!hit)return null
  const normal=hit.item.normal==='screen'?ray.ray.direction.clone():point(...hit.item.normal).normalize()
  if(Math.abs(ray.ray.direction.dot(normal))<.08)return null
  const plane=new T.Plane().setFromNormalAndCoplanarPoint(normal,hit.hit.point)
  // Screen-relative grips must remain vertical or horizontal after a change
  // of camera angle. Other grips still receive the full world-space vector.
  const memo={normal}
  if(hit.item.normal==='screen'){
   memo.up=point(0,1,0).applyQuaternion(camera.quaternion)
   memo.right=point(1,0,0).applyQuaternion(camera.quaternion)
  }
  return {plane,target:hit.item,initial:current,origin:hit.hit.point.clone(),memo}
 }
 const hover=e=>{if(e.pointerType==='touch')return;if(instance.wiring?.pins){web.style.cursor='grab';web.title='拖动旋转';return}cast(e);const choice=pick(lab.grips)||pick(lab.handles);web.style.cursor=choice?(choice.item.fn?'move':'pointer'):'grab';web.title=choice?.item.name||'拖动空白处旋转，滚轮缩放'}
 web.addEventListener('pointerdown',e=>{if(e.button!==0)return;web.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===1){mouseStart=[e.clientX,e.clientY];moved=false;dragging=setGrip(e);web.style.cursor=dragging?'move':'grabbing'}else {dragging=null;moved=true;initialPinch=distance()}},opts)
 web.addEventListener('pointermove',e=>{const prev=pointers.get(e.pointerId);if(!prev){if(!pointers.size)hover(e);return}
  const dx=e.clientX-prev[0],dy=e.clientY-prev[1];pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const next=distance();if(initialPinch>8)zoom(next/initialPinch);initialPinch=next;return}
  if(!moved&&mouseStart&&Math.hypot(mouseStart[0]-e.clientX,mouseStart[1]-e.clientY)>3)moved=true
  if(!moved||pointers.size!==1)return
  if(!dragging){rotate(dx,dy);return}
  const {target,plane,origin,initial,memo}=dragging;cast(e);const pos=ray.ray.intersectPlane(plane,point());if(!pos)return
  const value=target.fn(pos.clone().sub(origin),initial,pos,origin,memo);if(Number.isFinite(value))setValue?.(clamp(value))
 },opts)
 function pointerUp(e){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);dragging=null;web.style.cursor='';if(instance.wiring?.pins||e.type!=='pointerup'||moved||!lab.handles.length)return
  cast(e);const result=pick(lab.handles);if(!result)return
  const handle=result.item,value=typeof handle.value==='function'?handle.value(result.hit,current):handle.value;if(Number.isFinite(value))setValue?.(clamp(value))
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])web.addEventListener(k,pointerUp,opts)
 web.addEventListener('dblclick',()=>{if(!lens)reset()},opts)
 web.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))},{...opts,passive:false})
 web.addEventListener('keydown',e=>{const fn={ArrowLeft:()=>rotate(-30,0),ArrowRight:()=>rotate(30,0),ArrowUp:()=>rotate(0,24),ArrowDown:()=>rotate(0,-24),'+':()=>zoom(1.13),'=':()=>zoom(1.13),'-':()=>zoom(1/1.13),'0':reset}[e.key];if(fn){e.preventDefault();fn()}},opts)
 web.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!disposed)fallback()},{...opts,once:true})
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
 function dispose(){if(disposed)return;disposed=true;abort.abort();pointers.clear();cancelAnimationFrame(frame);instance.dispose?.();releaseLighting?.();lab.dispose();renderer.renderLists.dispose();host.replaceChildren();scene.clear()}
 return {update,resize,reset,align,zoom,dispose,snapshot,setLens(on){lens=!!on&&!!instance.detail},setRange(v){span=v},variant:instance.variant,wiring:instance.wiring,clock:!!instance.clock,hint:lab.grips[0]?.name||lab.handles[0]?.name}
}

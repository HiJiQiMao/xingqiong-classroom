import {Raycaster,Plane,Vector2} from 'three'
import {cyclePoint} from './watercycle.js'
import {enginePin} from './engine.js'
import {alpineCar} from './alpine.js'
import {V,pi,tau} from './kit.js'
import {bound} from '../state.js'

const pins=[null,[-9.6,6.835,-.77],[-2.8,6.835,-.77],[2.86,6.835,-.77],[9.49,6.835,-.77],[20.71,6.88,-.77],[-12.566,5.287,19.745],[-20.53,6.88,-.77]]
const plane=new Plane(V(0,1,0),0)
const pick=new Raycaster()
export const stationPoint=(v,camera,w,h)=>{
 const p=V(...v).project(camera)
 return {x:w*(.5+.5*p.x),y:h*(.5-.5*p.y),visible:p.z>=-1&&p.z<=1}
}
// Project the shortcuts in the same camera as the model. Only show them
// in an unobstructed overview, leaving drag targets and close-ups clear.
export function observationPoints(el,i,frame,cam,w,h,available){
 if(!available||!frame||frame.mode!==0||i<12||w<800||h<555){
  if(!el.hidden)el.hidden=true
  return
 }
 el.hidden=false
 const points=i===12?[[0,4.85,.15],[0,1.44,.56]]:i===13?[cyclePoint(.216),cyclePoint(.699)]:
  [[offsetRight,5.68-1.56*frame.t,.34],[-offsetRight,1.86,.07]]
 for(let k=0;k<2;k++){
  const button=el.children[k],p=stationPoint(points[k],cam,w,h)
  const dir=i===14?1-k:k
  const length=i===13?32:Math.round(Math.min(w*.105,171))
  const offset=i===13?1:dir===0?-1:1
  const end=p.x+offset*(length+90)
  button.hidden=!p.visible||end<46||end>w-Math.min(378,Math.max(290,w*.24))-26||p.y<87||p.y>h-114
  if(!button.hidden){
   button.dataset.side=offset<0?'left':'right'
   button.style.setProperty('--leader',length+'px')
   button.style.transform='translate3d('+Math.round(p.x)+'px,'+Math.round(p.y)+'px,0)'
  }
 }
}
const offsetRight=.94
export function markers(ui,cam,w,h,available){
 const used=[]
 ui.spots.forEach((pin,i)=>{
  const p=stationPoint(pins[i+1],cam,w,h)
  const clear=available&&p.visible&&p.x>47&&p.x<w-47&&p.y>84&&p.y<h-118
   &&used.every(({x,y})=>Math.abs(p.x-x)>84||Math.abs(p.y-y)>42)
  pin.hidden=!clear
  if(!clear)return
  used.push(p)
  pin.style.transform='translate3d('+Math.round(p.x)+'px,'+Math.round(p.y)+'px,0) translate(-50%,-50%)'
 })
}
export function inputs(surface,signal,api){
 const points=new Map(),opts={signal}
 const get=()=>api.stage()
 let pinch=0,drag=null
 const apart=()=>{const [[a,b],[x,y]]=[...points.values()];return Math.max(2,Math.hypot(a-x,b-y))}
 const circular=(x,y,camera,w,h,i)=>{
  pick.setFromCamera(new Vector2(2*x/w-1,1-2*y/h),camera)
  plane.constant=i===6?-.19:-3.34
  const at=pick.ray.intersectPlane(plane,V())
  if(!at)return null
  const [dx,dz]=i===6?[at.x,at.z-27]:[at.x+22.331,at.z]
  if(Math.hypot(dx,dz)<.18)return null
  return {t:((i===6?Math.atan2(-dz,dx):Math.atan2(dz,-dx))/tau+1)%1,r:Math.hypot(dx,dz)}
 }
 const crankPlane=new Plane(V(0,0,1),-.44)
 function crankAngle(x,y,cam,w,h){
  pick.setFromCamera(new Vector2(2*x/w-1,1-2*y/h),cam)
  const hit=pick.ray.intersectPlane(crankPlane,V())
  if(!hit||Math.hypot(hit.x,hit.y-1.44)<.12)return null
  return Math.atan2(hit.x,hit.y-1.44)
 }
 function grip(x,y){
  const {i,cam,w,h,frame,moving}=get()
  if(!cam||!i||(moving&&i<8))return null
  const project=a=>stationPoint(a,cam,w,h)
  if(i>=8){
   const c=project(cam.getWorldDirection(V()).add(cam.position).toArray())
   const radius=Math.min(h*.235,w*.25)
   const inZone=p=>Math.abs(x-p.x)<radius&&Math.abs(y-p.y)<radius*1.38
   if(i===12&&frame.mode===2){
    const p=project(enginePin(frame.t))
    if(Math.hypot(p.x-x,p.y-y)<Math.max(38,radius*.39))
     return {crank:true,dir:'x',angle:crankAngle(x,y,cam,w,h),position:frame.t}
   }
   if(i===13&&frame.mode!==1){
    const p=project(cyclePoint(frame.t))
    if(Math.hypot(p.x-x,p.y-y)<Math.max(25,radius*.16))return {water:true,dir:'x'}
   }
   if(i===14&&frame.mode<=1){
    for(const x of [-.94,.94])if(inZone(project([x,3.18,0])))return {local:true,dir:'y'}
   }
   if(i>=12&&inZone(c))return {local:true,dir:i===14&&frame.mode!==3?'y':'x'}
   if(inZone(c)||i===10&&inZone(project(alpineCar(frame.t))))return {local:true,dir:i===8?'x':'y'}
   return null
  }
  if(i===6||i===7){
   if(i===6&&frame.mode===2)return null
   const p=circular(x,y,cam,w,h,i)
   if(!p||Math.abs(p.r-(i===6?11.7:2.013))>(i===6?2.45:.86))return null
   return {ring:true}
  }
  const zones=[null,
   frame.mode===3?[[-9.545,3.81,2.828],3.6,2.18]:[[-9.62,3.34,3.29],1.31,.72],
   [[-3.181,3.39,-.16],1.37,1.63],
   frame.mode===1?[[2.89,3.17,1.681],1.97,1.03]:[[2.86,3.13,.06],1.11,1.11],
   [[9.5,3.294,-.21],1.232,1.095],
   [[20.7+.941*(frame.state.h-2),2.08,0],.904,.694]]
  if(i===1&&frame.mode!==1&&frame.mode!==3)return null
  const [[a,b,c],rw,rh]=zones[i]
  const p=project([a,b,c]),upper=project([a,b+rh,c]),side=project([a+rw,b,c])
  const vx=Math.max(25,Math.abs(p.x-side.x)),vy=Math.max(28,Math.abs(p.y-upper.y))
  if(Math.abs(x-p.x)>vx*1.24||Math.abs(y-p.y)>vy*1.2)return null
  return {vx,vy,parts:i===1&&frame.mode===3,dir:i===3||i===5||i===1&&frame.mode===3?'x':'y'}
 }
 surface.addEventListener('pointerdown',e=>{
  if(e.button!==0||!get().cam)return
  surface.setPointerCapture(e.pointerId);api.take()
  points.set(e.pointerId,[e.clientX,e.clientY])
  if(points.size>1){pinch=apart();drag=null;return}
  const {frame}=get()
  drag={x:e.clientX,y:e.clientY,t:frame?.t,spread:frame?.spread??1,zone:grip(e.clientX,e.clientY)}
 },opts)
 surface.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId)){
   if(e.pointerType==='mouse'){
    const zone=grip(e.clientX,e.clientY)
    surface.classList.toggle('pointer-grip',!!zone)
    if(zone)surface.dataset.axis=zone.dir||'x'
   }
   return
  }
  const {i,cam,w,h}=get()
  if(!cam)return
  const [x,y]=points.get(e.pointerId)
  points.set(e.pointerId,[e.clientX,e.clientY])
  if(pinch&&points.size===2){
   const dist=apart();api.orbit(0,0,dist/pinch);pinch=dist;return
  }
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?5:2))return
  drag.moved=true
  const z=drag.zone
  if(!z){api.orbit((e.clientX-x)*.006,(e.clientY-y)*.005,1);return}
  if(z.crank){
   const angle=crankAngle(e.clientX,e.clientY,cam,w,h)
   if(angle!=null&&z.angle!=null){
    const delta=angle-z.angle
    z.position=bound(z.position+Math.atan2(Math.sin(delta),Math.cos(delta))/(2*tau))
    api.value(z.position)
   }
   z.angle=angle;return
  }
  if(z.water){
   // Project the route in the current camera only while the marker is held.
   // Restrict each move to its neighbourhood at crossings and at the coast.
   let best=Infinity,t=get().frame.t
   const lo=Math.max(0,Math.round(t*300)-48),hi=Math.min(300,Math.round(t*300)+48)
   for(let j=lo;j<=hi;j++){
    const p=stationPoint(cyclePoint(j/300),cam,w,h)
    const dist=Math.hypot(p.x-e.clientX,p.y-e.clientY)
    if(dist<best){best=dist;t=j/300}
   }
   api.value(t);return
  }
  if(z.local){
   const range=Math.max(160,Math.min(w,h)*.45)
   if(i===12&&get().frame.mode===3){api.spread(bound(drag.spread+dx/range));return}
   api.value(bound(drag.t+(z.dir==='x'?dx:i===9||i===14?dy:-dy)/range))
   return
  }
  if(z.parts){api.spread(bound(drag.spread+dx/(z.vx*1.12)));return}
  if(z.ring){
   const p=circular(e.clientX,e.clientY,cam,w,h,i)
   if(p)api.value(p.t)
  }else{
   const delta=i===1?-dy/(1.3*z.vy):i===2?dy/(z.vy*1.42):i===5?dx/(6*z.vx):i===4?dy/(1.44*z.vy):dx/(1.61*z.vx)
   api.value(bound(drag.t+delta))
  }
 },opts)
 const done=e=>{
  if(!points.delete(e.pointerId))return
  const {cam,w,h,i}=get()
  if(drag&&!drag.moved&&e.type==='pointerup'&&drag.zone?.ring&&cam){
   const p=circular(e.clientX,e.clientY,cam,w,h,i)
   if(p)api.value(p.t)
  }
  pinch=0;drag=null
 }
 for(const key of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(key,done,opts)
 surface.addEventListener('wheel',e=>{
  if(!get().cam)return
  e.preventDefault();api.take();api.orbit(0,0,Math.exp(bound(-e.deltaY*.00135,-.43,.43)))
 },{signal,passive:false})
 surface.addEventListener('dblclick',api.reset,opts)
 return ()=>{points.clear();pinch=0;drag=null}
}

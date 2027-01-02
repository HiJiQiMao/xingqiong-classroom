import {clamp,ease,viewpoints} from './plan.js'
const start=viewpoints.pier.eye[2],end=viewpoints.hall.eye[2]
export const length=start-end
const blend=(a,b,t)=>a+(b-a)*t
// A person on the pier turns their head rather than orbiting the island.
// Camera and gaze are independent. The ground track is always in the 3.7 m
// clear aisle, including when the visitor looks squarely at a life ring.
export function approachPose(fraction,heading,tilt,zoom,aspect,sway=false){
 const f=clamp(fraction),door=ease((f-.709)/.291)
 const stride=f*length/1.602*Math.PI*2
 const weight=sway?Math.min(1,f*22,(1-f)*20):0
 const x=weight*Math.sin(stride)*.026
 const y=blend(viewpoints.pier.eye[1],viewpoints.hall.eye[1],door)+weight*Math.sin(stride*2)*.014
 const z=blend(start,end,f)
 const {pier,hall}=viewpoints
 const az=heading,pitch=tilt+blend(Math.atan2(pier.look[1]-pier.eye[1],start-pier.look[2]),Math.atan2(hall.look[1]-hall.eye[1],end-hall.look[2]),door)
 const aim=blend(start-pier.look[2],end-hall.look[2],door)
 const look=[x+Math.sin(az)*aim,y+Math.tan(pitch)*aim,z-Math.cos(az)*aim]
 const fit=clamp(blend(1.187,1.24,door)/Math.max(.24,aspect),1,2.33)
 const fov=clamp(Math.atan(Math.tan(blend(pier.fov,hall.fov,door)*Math.PI/360)*fit*zoom)*360/Math.PI,22,91)
 return {eye:[x,y,z],look,fov}
}
export function pierWalk(root,reduced,wake,finish,changed){
 const strip=root.querySelector('.co-path'),range=strip.querySelector('input')
 const step=strip.querySelector('[data-coast=walk]'),label=step.querySelector('span')
 const distance=strip.querySelector('output')
 let f=0,playing=false,last=-1
 function sync(){
  const n=Math.round(f*1000)
  if(n!==last){
   last=n
   range.value=n
   const metres=(length*(1-f)).toFixed(1)
   distance.textContent=metres+' m'
   range.setAttribute('aria-valuetext','距大厅地球仪展位 '+metres+' 米')
  }
  const title=reduced?(f<.855?'到玻璃门':'进入大厅'):playing?'停下看看':f>0?'继续前行':'沿桥漫步'
  if(label.textContent!==title){
   label.textContent=title;step.title=title;step.setAttribute('aria-label',title)
   step.setAttribute('aria-pressed',String(playing))
  }
 }
 function seek(t){
  f=clamp(t);playing=false;sync();changed();wake()
 }
 function go(){
  if(f>=.999||reduced&&f>=.855)return finish()
  if(reduced)return seek(.862)
  playing=!playing;sync();wake()
 }
 function advance(dt){
  if(!playing)return false
  f=Math.min(1,f+dt*.069)
  if(f>=1){playing=false;finish();return false}
  sync();return true
 }
 function show(visible,reset=false){
  strip.hidden=!visible
  if(!visible||reset){playing=false;f=0;last=-1}
  if(visible)sync()
 }
 return {go,advance,show,seek,get playing(){return playing},get at(){return f}}
}

// Look around from the current floor position. Raising the camera along an
// orbit would push the visitor up through the mezzanine in portrait mode.
export function lookAround(pose,heading,pitch){
 if(!heading&&!pitch)return pose
 const {eye,look,fov}=pose
 const dx=look[0]-eye[0],dz=look[2]-eye[2],flat=Math.hypot(dx,dz)
 const azimuth=Math.atan2(dx,-dz)+heading
 const altitude=clamp(Math.atan2(look[1]-eye[1],flat)+pitch,-1.13,1.29)
 return {eye,fov,look:[eye[0]+flat*Math.sin(azimuth),eye[1]+flat*Math.tan(altitude),eye[2]-flat*Math.cos(azimuth)]}
}

export const galleryStops=['power','earth','hall','life','chem']
export function monitorAt(id){
 const near=id==='power'||id==='chem',k=id==='power'||id==='earth'?-1:1
 return {near,k,x:k*(near?5.274:4.56),z:near?-.431:-4.21,yaw:-k*(near?.725:.51)}
}
export function screenPose(id,aspect,zoom=1){
 const {near,k,x,z}=monitorAt(id)
 const look=[x,5.38,z]
 // Approach the rear console past the front cabinet. On very narrow phones
 // step back a little along the sightline to keep the steel surround visible.
 const extra=clamp(.49/Math.max(.27,aspect),1,1.34)
 const eye=near?[x-k*2.063*extra,5.679,z+1.866*extra]:[x-k*1.407*extra,5.71,z+2.96*extra]
 const fit=Math.max(1,(near?1.122:1.08)/Math.max(.29,aspect))
 const fov=clamp(360/Math.PI*Math.atan(Math.tan((near?44:46)*Math.PI/360)*fit*zoom),27,86)
 return {look,eye,fov}
}

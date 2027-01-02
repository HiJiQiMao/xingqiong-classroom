import {framing} from './course.js'
import {bound,mix} from '../state.js'
const ease=t=>t*t*(3-2*t)
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

export function director(){
 let cut=null,pose={eye:[19.2,17.7,31.9],focus:[0,2.291,.79],fov:44},amount=0,current=0,glide=0,lock=0
 let tracked=null
 let azimuth=0,altitude=0,radius=0,dirty=false
 function target(i,frame,open){return framing(i,frame,open)}
 function select(i,frame,opened,duration=1.18){
  const past=current;current=i;dirty=false;tracked=null
  const dest=target(i,frame,opened)
  const separate=past!==i&&(past>=8||i>=8)
  const distance=separate?0:Math.hypot(...pose.focus.map((a,k)=>a-dest.focus[k]))
  const arc=past===i?0:Math.min(12,distance*.225)
  const from=separate?{...dest,fov:dest.fov*1.06}:pose
  glide=0;lock=0
  cut={start:from,progress:0,duration:duration?duration+Math.min(1.04,distance*.023):0,arc,amount}
 }
 function update(dt,i,frame,opened,time,drift=false){
  if(cut){
   cut.progress=cut.duration?bound(cut.progress+dt/cut.duration):1
   const p=ease(cut.progress),s=Math.sin(Math.PI*p)
   const dest=target(i,frame,opened)
   const eye=blend(cut.start.eye,dest.eye,p),focus=blend(cut.start.focus,dest.focus,p)
   eye[1]+=cut.arc*s;eye[2]+=s*cut.arc*.55
   const speed=opened?bound(cut.progress*1.58):bound((cut.progress-.49)*2.02)
   amount=mix(cut.amount,opened?1:0,ease(speed))
   pose={eye,focus,fov:mix(cut.start.fov,dest.fov,p)}
   if(cut.progress>=1)cut=null
  }else if(!dirty){
   const m=target(i,frame,opened)
   pose={...m,eye:m.eye.slice(),focus:m.focus.slice()}
   const float=drift&&!(i===6&&frame.mode!==0)
   glide=bound(glide+(float?dt:-dt)*1.47)
   if(glide){
    const factor=(i>=8?.023*Math.hypot(...m.eye.map((a,k)=>a-m.focus[k])):i?.345:1.24)*ease(glide)
    pose.eye[0]+=factor*Math.sin(time*.47)
    pose.eye[1]+=.198*factor*Math.sin(time*.546)
   }
  }else{
   if(amount!==+opened)amount=bound(amount+(opened?1:-1)*dt)
   if(tracked){
    // Keep the hand-selected offset when the car, droplet or bottle cap moves.
    const next=target(i,frame,opened).focus
    for(let k=0;k<3;k++){
     const shift=next[k]-tracked[k]
     pose.eye[k]+=shift
     pose.focus[k]+=shift
    }
    if(i===9)pose.eye[1]=bound(pose.eye[1],.3,7.22)
    tracked=next
   }
  }
  return {pose,reveal:amount}
 }
 function compute(){
  const diff=pose.eye.map((x,i)=>x-pose.focus[i])
  radius=Math.hypot(...diff)
  azimuth=Math.atan2(diff[0],diff[2]);altitude=Math.atan2(diff[1],Math.hypot(diff[0],diff[2]))
 }
 function orbit(i,frame,opened,dx,dy,factor=1){
  if(!dirty||cut){compute();lock=radius;cut=null;glide=0}
  dirty=true
  const base=target(i,frame,opened)
  if(i>=9&&!tracked)tracked=base.focus
  const d=Math.hypot(...base.eye.map((v,k)=>v-base.focus[k]))
  const limit=i>=1&&i<=4?Math.max(.99,Math.abs(azimuth)):Math.PI*6
  azimuth=bound(azimuth-dx,-limit,limit)
  radius=bound(radius/factor,Math.min(lock,d*(i===6?.47:i?.62:.42)),Math.max(lock,d*(i===6?1.58:1.831)))
  if(i>=8){
   if(i===9)radius=Math.min(radius,12.8)
   const low=i===10||i===12?-1e3:i===11||i===14?.14:.31
   const high=i===8&&frame.mode!==1?5.46:i===9?7.23:1e3
   const angle=y=>Math.asin(bound((y-pose.focus[1])/radius,-.998,.998))
   altitude=bound(altitude+dy,Math.max(i===10||i===13?-.14:-1.43,angle(low)),angle(high))
  }else altitude=bound(altitude+dy,Math.max(.013,Math.asin(Math.min(.86,Math.max(0,.29-pose.focus[1])/radius))),1.563)
  const a=radius*Math.cos(altitude)
  pose={...pose,eye:[pose.focus[0]+a*Math.sin(azimuth),pose.focus[1]+radius*Math.sin(altitude),pose.focus[2]+a*Math.cos(azimuth)]}
 }
 return {select,update,orbit,get moving(){return !!cut||glide>0&&glide<1||dirty&&amount>0&&amount<1},get custom(){return dirty}}
}

export const order=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]
export const itinerary=[4.9,10.65,6.15,7.35,6.74,6.36,9.18,6.96,10.5,9.6,10.5,9.6,16,18,15]
export const fullDuration=itinerary.reduce((n,q)=>n+q,0)
export function autoFrame(i,seconds){
 const a=Math.max(0,seconds-(i===1?1.55:1.32)),s=t=>ease(bound(t))
 switch(i){
  case 0:return {open:seconds>=2.45}
  case 1:return {mode:a<.34?0:a<2.96?3:a<6.04?1:2,t:.15+.6*s((a-3.12)/2.6),phase:bound(a-7.49)}
  case 2:return {mode:a<2.18?0:1,t:.135+.865*s(a/3.091)-.45*s((a-3.24)/1.09)}
  case 3:return {mode:a>=1.65?1:0,t:.36+.565*s((a-2.341)/2.88)}
  case 4:return {mode:a>2.294?1:0,t:.03+.97*s(a/3.94)}
  case 5:return {mode:a>=2.302?1:0,t:.177+.65*s(a/3.476)-.327*s((a-3.354)/1.243)}
  case 6:return {mode:a<1.78?0:a<5.39?1:2,t:.72-.477*s((a-.285)/2.66)+.527*s((a-3.12)/2.24)}
  case 8:return {mode:seconds<3.48?0:seconds<7.11?1:2,t:.67-.64*s((seconds-2.8)/1.88)+.87*s((seconds-4.97)/1.95)}
  case 9:return {mode:seconds<3.19?0:seconds<6.35?1:2,t:.25+.42*s((seconds-.24)/3.55)+.33*s((seconds-6.12)/3.13)}
  case 10:return {mode:seconds<2.62?0:seconds<7.42?1:2,t:.08+.92*s((seconds-.56)/9.13)}
  case 11:return {mode:seconds<2.34?0:seconds<5.67?1:2,t:s((seconds-2.63)/5.23)}
  case 12:{
   const mode=seconds<2.8?0:seconds<6.6?1:seconds<11.8?2:3
   return {mode,t:seconds<8?bound(seconds/8):seconds<12?(seconds-8)/4:1,
    spread:s((seconds-11.9)/1.6)-s((seconds-14.12)/1.53)}
  }
  case 13:return {mode:seconds<3?0:seconds<13?1:2,t:s((seconds-.2)/17.4)}
  case 14:return {mode:seconds<2.8?0:seconds<5.6?2:seconds<9?1:3,t:seconds<9?s(seconds/8.5):s((seconds-9)/5.45)}
  case 7:return {mode:a>=3.415?1:0,t:.25+.25*s(a/3.441)+.25*s((a-3.581)/1.599)}
 }
}
export function runFrame(i,time){
 const p=bound(time)
 if(i===1)return {phase:p}
 if(i===6)return {t:1-p}
 return {t:p}
}

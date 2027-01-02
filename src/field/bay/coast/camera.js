import {viewpoints,clamp,ease,canTrack,shortTurn} from './plan.js'
import {obliquity} from './solar.js'
import {approachPose,screenPose,galleryStops,lookAround} from './stroll.js'
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const radii={buoy:[4.7,13.4],optic:[8.4,22],sampler:[8,20],sub:[6.2,17],bay:[46,106],deck:[56,122],pier:[17,40],hall:[6.38,8.62],vessel:[18,34]}
const limits={buoy:[.035,.986],optic:[-.06,1.01],sampler:[.094,.89],sub:[.072,1.214],bay:[.087,1.28],deck:[.32,1.531],pier:[-.05,.184],hall:[-.264,.147],vessel:[.036,.66]}
// Move through the opening in the mezzanine before the camera can rise.
// Latitude is measured along the real tilted spindle, with +Z facing the pier.
// The apparent globe diameter stays constant as the camera approaches.
export function observatoryPose(pose,latitude,amount){
 if(amount<=0)return pose
 const center=[0,7.095,-.91],north=obliquity*Math.PI/180
 const q=clamp(latitude*.649,-31.9,47)*Math.PI/180
 const distance=5.38
 const away=Math.sin(q)*distance
 const eye=[Math.sin(north)*away,center[1]+Math.cos(north)*away,center[2]+Math.cos(q)*distance]
 const approach=lerp(pose.eye,[0,5.872,4.716],clamp(amount*2.5))
 const final=lerp(approach,eye,clamp((amount-.4)/.6))
 const dist=a=>Math.hypot(...a.map((v,i)=>v-center[i]))
 const radius=2.34
 const apparent=a=>Math.sqrt(Math.max(.1,dist(a)**2-radius**2))
 const mag=apparent(pose.eye)/apparent(final)
 const fov=2*Math.atan(Math.tan(pose.fov*Math.PI/360)*mag)*180/Math.PI
 return {eye:final,look:lerp(pose.look,center,amount),fov:clamp(fov,22,130)}
}
export function stationCamera(reduced=false){
 let panel='hall',heading=0,pitch=0,altitude=0,near=0,align=null
 let where='bay',aim=null,last=null,start=null,duration=0,age=0,cut=false,arc=false
 let yaw=0,tilt=0,range=0,spin=0,lens=1,night=0,targetNight=0,shift=0,elevation=0
 const reset=()=>{
  aim=viewpoints[where]
  const dist=aim.eye.map((v,i)=>v-aim.look[i])
  range=Math.hypot(...dist);yaw=Math.atan2(dist[0],dist[2]);tilt=Math.asin(dist[1]/range)
  lens=1;heading=0;pitch=0
  if(where==='pier')yaw=tilt=0
 }
 reset()
 function navigate(id,seconds,exact=false){
  if(!viewpoints[id])return
  start=last;align=null
  cut=(id==='buoy'||where==='buoy')&&where!==id||panel!=='hall'||(where==='hall'&&Math.abs(heading)>1.31)||!canTrack(where,id)||['sampler','vessel'].includes(where)&&['sampler','vessel'].includes(id)&&where!==id||where==='bay'&&(id==='hall'||id==='pier')&&Math.abs(shortTurn(yaw))>.2
  arc=where!==id&&!cut&&where!=='hall'&&id!=='hall'&&where!=='pier'&&id!=='pier'
  panel='hall';where=id;reset()
  duration=exact||!last||reduced?0:seconds??(cut?.77:arc?1.48:1.13)
  age=0
 }
 function screen(delta){
  if(where!=='hall')return
  const i=galleryStops.indexOf(panel)
  const next=delta?galleryStops[(i+delta+galleryStops.length)%galleryStops.length]:'hall'
  // Opposite sides of the plinth have no straight sightline between them.
  cut=Math.abs(heading)>1.31||panel!=='hall'&&next!=='hall'&&Math.sign(i-2)!==Math.sign(galleryStops.indexOf(next)-2)
  start=last;panel=next;arc=false;age=0;reset()
  duration=reduced||!last?0:cut?.59:.846
 }
 function orbit(x,y,factor=1,onGlobe=false){
  const [lo,hi]=limits[where]||[.109,1.05]
  const [min,max]=where==='bay'&&aim!==viewpoints.bay?[3.76,119]:radii[where]||[13.26,32]
  if(where==='pier'){
   yaw=clamp(yaw+x*.72,-1.954,1.954)
   tilt=clamp(tilt+y*.645,-.816,.674)
   lens=clamp(lens/factor,.427,1.13)
  }else if(where==='hall'){
   if(onGlobe&&panel==='hall'){
    if(x)align=null
    spin-=x*1.43*lens
   }
   else{
    const front=panel==='hall'
    heading=clamp(heading+x*.48*lens,front?-1.79:-.213,front?1.79:.213)
    pitch=clamp(pitch+y*.58*lens,front?-.99:-.253,front?1.058:.273)
   }
   lens=clamp(lens/factor,.465,1.13)
  }else{
   yaw+=x;tilt=clamp(tilt+y,where==='bay'&&aim!==viewpoints.bay?-.034:lo,hi)
   range=clamp(range/factor,min,max)
   if(aim.sites||where==='buoy'||where==='vessel'||where==='pier'||where==='sampler'||where==='optic'){
    const base=Math.atan2(aim.eye[0]-aim.look[0],aim.eye[2]-aim.look[2])
    const allowed=where==='pier'?.37:where==='vessel'?.81:where==='sampler'?.66:where==='buoy'?.94:.78
    yaw=base+clamp(shortTurn(yaw-base),-allowed,allowed)
   }
  }
  if(age<duration&&age>.48)duration=age
 }
 function frame(dt,aspect,{bias=0,vertical=0,travel=0,height=0,walk=0,walking=false,station=null}={}){
  age+=dt
  const u=duration?clamp(age/duration):1
  const progress=ease(u)
  const step=reduced||!last?1:1-Math.exp(-dt*7.31)
  night=mix(night,targetNight,step)
  shift=mix(shift,bias,step);elevation=mix(elevation,vertical,step)
  if(Math.abs(night-targetNight)<.002)night=targetNight
  if(Math.abs(shift-bias)<.25)shift=bias
  if(Math.abs(elevation-vertical)<.25)elevation=vertical
  const look=[...aim.look]
  const az=yaw+travel*(where==='bay'?.163:where==='pier'||where==='hall'?0:.171)
  const r=range*(1-.056*travel)
  const adjust=where==='bay'||where==='deck'?1.624:where==='hall'?1.24:where==='sub'?1.29:1.187
  const portrait=vertical>0&&height>0
  // The mobile drawer shifts the principal point. Recompute the cone using
  // its remaining height as well, otherwise the lower edge clips the deck.
  const inHall=portrait&&where==='hall'
  const fit=portrait&&['sub','sampler','optic','buoy'].includes(where)
  const span=fit||inHall?clamp(height/Math.max(1,height-2*vertical),1,2.55):1
  const framing=where==='sub'?1.12:where==='sampler'?1.036:1.02
  // Keep the rotor below the header at +55 cm and the waterline above
  // the drawer at -55 cm, including on a short portrait screen.
  const buoySpan=clamp(.864*height/Math.max(105,height-2*vertical-118),1.14,4.56)
  const factor=fit&&where==='buoy'?buoySpan:inHall?span*Math.max(.99,.91/aspect):fit?span*Math.max(1.08,framing/aspect):clamp(adjust/aspect,1,where==='bay'||where==='deck'?3.7:2.33)
  const dist=r*(inHall?Math.min(1.17,Math.sqrt(factor)):fit?Math.min(1.84,Math.sqrt(factor)):where==='bay'||where==='deck'?Math.min(1.88,Math.sqrt(factor)):1)
  const eye=[look[0]+Math.sin(az)*Math.cos(tilt)*dist,look[1]+Math.sin(tilt)*dist,look[2]+Math.cos(az)*Math.cos(tilt)*dist]
  let fov=2*Math.atan(Math.tan((aim.fov??42)*Math.PI/360)*factor*r/dist*lens)*180/Math.PI
  fov=clamp(fov,22,91)
  const active=where==='hall'&&panel==='hall'
  const locked=Number.isFinite(station)&&active
  // Tap a point near the limb to bring its meridian into view. Dragging
  // cancels the alignment immediately and preserves the local solar time.
  if(!locked)align=null
  if(align!==null){
   spin=mix(spin,align,step)
   if(Math.abs(spin-align)<.0007){spin=align;align=null}
  }
  const degree=locked?station:altitude,depth=+locked
  if(!active)near=0
  altitude=mix(altitude,degree,step)
  if(Math.abs(altitude-degree)<.023)altitude=degree
  const shiftDepth=reduced?1:dt*2.09
  near+=clamp(depth-near,-shiftDepth,shiftDepth)
  let final=where==='hall'?lookAround(panel==='hall'?{eye,look,fov}:screenPose(panel,aspect,lens),heading,pitch):
   where==='pier'?approachPose(walk,yaw,tilt,lens,aspect,walking&&!reduced):{eye,look,fov}
  if(near)final=observatoryPose(final,altitude,ease(near))
  let pose=final,veil=0
  if(u<1&&start){
   if(cut){
    veil=Math.sin(Math.PI*u)**3
    if(u<.5)pose=start
   }else{
    pose={eye:lerp(start.eye,final.eye,progress),look:lerp(start.look,final.look,progress),fov:mix(start.fov,final.fov,progress)}
    if(arc){
     const distance=Math.hypot(...start.eye.map((v,i)=>v-eye[i]))
     pose.eye[1]+=Math.min(16,distance*.428)*Math.sin(progress*Math.PI)
    }
   }
  }
  last=pose
  // Keep the contact between the sampling cage and the free surface visible
  // above a bottom drawer, including the instant when gauge pressure is zero.
  const waterline=fit&&where==='sampler'?Math.min(31,elevation*.153)*progress:0
  return {pose,veil,spin,dusk:night,bias:shift,vertical:elevation+waterline,settled:align===null&&near===depth&&altitude===degree&&u>=1&&night===targetNight&&shift===bias&&elevation===vertical}
 }
 // Adopt the current fly-in eye before orbiting, so a gesture never jumps
 // back to the initial wide shot. The standard centre button restores it.
 function adopt(pose,aspect){
  if(!pose||where!=='bay')return
  const fit=clamp(1.624/aspect,1,3.7),k=Math.min(1.88,Math.sqrt(fit))
  const v=pose.eye.map((x,i)=>x-pose.look[i]),d=Math.hypot(...v)
  aim={...viewpoints.bay,look:[...pose.look],fov:2*Math.atan(Math.tan(pose.fov*Math.PI/360)*k/fit)*180/Math.PI}
  range=d/k;yaw=Math.atan2(v[0],v[2]);tilt=Math.asin(v[1]/d)
  lens=1;last=pose;duration=0;age=0
 }
 return {adopt,navigate,orbit,frame,screen,get panel(){return panel},
  get view(){return where},
  get night(){return !!targetNight},
  switchLight(){targetNight=targetNight?0:1},
  aimPoint(meridian,rotation,resetZoom=false){
   if(where!=='hall'||panel!=='hall'||!Number.isFinite(meridian)||!Number.isFinite(rotation))return
   align=spin+shortTurn(meridian-rotation-Math.PI/2)
   if(resetZoom)lens=1
  },
  center(){spin=0;navigate(where,.63)},
  faceExhibit(){if(heading||pitch||lens!==1)navigate('hall',.41)},
  skipBlend(){age=duration},
  get moving(){return age<duration||night!==targetNight}
 }
}

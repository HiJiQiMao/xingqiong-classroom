import {dates,sunlight} from './solar.js'
import {clamp} from './plan.js'

// E, N and U are the components in the observer's local tangent frame.
// The zenith uses a vertical plumb line, not a latitude-aligned polar style.
const rad=Math.PI/180,EPS=1e-9
export const gnomonHeight=.20,scaleRadius=.574
export const site=[-2.417,3.49,5.152]
export const dialState=()=>({height:gnomonHeight,active:false,minute:720,playing:false,fromHere:false,trail:true,pin:null,yaw:-.302,tilt:.753,zoom:1,overhead:false})

export function sunPoint(lat,season,minute){
 const phi=clamp(lat,-89,89)*rad,dec=dates[season].tilt*rad
 const hour=(clamp(minute,0,1440)-720)*Math.PI/720
 const d=Math.cos(dec),q=d*Math.cos(hour),z=Math.sin(dec)
 const east=-d*Math.sin(hour)
 const north=Math.cos(phi)*z-Math.sin(phi)*q
 const up=clamp(Math.sin(phi)*z+Math.cos(phi)*q,-1,1)
 return {east,north,up}
}
export function setRod(s,cm){
 if(!Number.isFinite(cm))return
 s.dial.height=clamp(Math.round(cm),10,20)/100
 s.dial.playing=false
}
export function shadowAt(lat,season,minute,height=gnomonHeight){
 const {east,north,up}=sunPoint(lat,season,minute)
 const altitude=Math.asin(up)/rad,lit=up>EPS
 // In Three.js, +X is east, -Z north, +Y up. The intersection is measured
 // from the foot of the rod to the tip projected onto the enamel.
 const x=lit?-height*east/up:0,z=lit?height*north/up:0
 const length=lit?Math.hypot(x,z):null
 const overhead=lit&&length<EPS
 const bearing=lit&&!overhead?(Math.atan2(x,-z)/rad+360)%360:null
 const direction=bearing==null?'':directions[Math.round(bearing/45)%8]
 return {lat,season,minute,height,east,north,up,altitude,lit,x,z,length,bearing,direction,
  overhead,beyond:lit&&length>scaleRadius}
}
const directions=['北','东北','东','东南','南','西南','西','西北']
export function shadowLength({length}){
 if(length==null)return '无日影'
 if(length>=10)return length>=1000?'超出 1 千米':length.toFixed(1)+' 米'
 return (length*100).toFixed(1)+' 厘米'
}
export function clockText(t){
 const m=Math.round(clamp(t,0,1440))
 return [Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':')
}

export function timeWindow(state){
 const daylight=sunlight(state.lat,state.season).day
 return [720-daylight*30,720+daylight*30]
}
export function recordShadow(s){
 const dial=s.dial,ray=shadowAt(s.lat,s.season,dial.minute,dial.height)
 if(dial.pin){dial.pin=null;return}
 if(ray.lit){dial.pin=ray;dial.playing=false;dial.fromHere=true}
}
export function changeHour(s,minute){
 s.dial.playing=false
 if(Number.isFinite(minute)){
  s.dial.minute=clamp(Math.round(minute),0,1440)
  s.dial.fromHere=true
 }
}
export function continueDay(s){
 const [rise,set]=timeWindow(s)
 return s.dial.fromHere&&s.dial.minute>rise&&s.dial.minute<set-1
}
export function toggleSweep(s){
 const dial=s.dial
 if(dial.playing){dial.playing=false;return}
 const [rise,set]=timeWindow(s)
 if(set-rise<1)return
 if(!continueDay(s))dial.minute=rise
 dial.playing=true;dial.fromHere=true
}
export function tickSweep(s,dt){
 const dial=s.dial
 if(!s.open||!dial.active||!dial.playing)return false
 const [rise,set]=timeWindow(s)
 const at=dial.minute+Math.max(0,dt)*(set-rise)/16
 if(at>=set||rise===set){
  dial.minute=set;dial.playing=false;dial.fromHere=false
 }else dial.minute=at
 return true
}

export function benchView(dial,dx,dy,factor=1){
 if(dx||dy){
  dial.yaw-=dx*.879
  dial.tilt=clamp((dial.overhead?1.53:dial.tilt)+dy*.727,.332,1.508)
  dial.overhead=false
 }
 dial.zoom=clamp(dial.zoom*factor,.72,2.27)
}
export function restoreBench(dial){
 Object.assign(dial,{yaw:-.302,tilt:.753,zoom:1,overhead:false})
}

export function benchPose(dial,w,h,bias,rise){
 const a=dial.overhead?0:dial.yaw,p=dial.overhead?Math.PI*.49997:dial.tilt
 const distance=1.82
 const flat=distance*Math.cos(p)
 const lift=dial.overhead?0:.032*Math.cos(p)
 const [x,y,z]=site
 const look=[x,y+1.082+lift,z]
 const availableW=Math.max(w-2*bias,160)
 const availableH=Math.max(h-2*rise-(rise>0?100:Math.min(144,h*.208)),140)
 const diameter=Math.min(availableH,availableW*.963)
 const fov=2*Math.atan(.796*h/(diameter*distance*dial.zoom))/rad
 return {look,eye:[x+flat*Math.sin(a),look[1]+distance*Math.sin(p),z+flat*Math.cos(a)],fov:clamp(fov,12,105)}
}

// The orbital guide and the pointer snap use one projection. Do the camera
// work once on pointer down. Tiny course corrections cost no fresh raycasts.
export const sunReach=.47
export function beadPosition(s,t){
 const q=sunPoint(s.lat,s.season,t)
 return [site[0]+sunReach*q.east,site[1]+1.082+s.dial.height+q.up*sunReach,site[2]-q.north*sunReach]
}
// The rod tip is on a sphere of possible ray directions. The part of its
// shadow locus printed on the finite tabletop ends at elevation atan(h/R).
export function plateWindow(s){
 const p=s.lat*rad,d=dates[s.season].tilt*rad
 const height=s.dial?.height??gnomonHeight
 const limit=height/Math.hypot(height,scaleRadius)
 const edge=(limit-Math.sin(p)*Math.sin(d))/(Math.cos(p)*Math.cos(d))
 if(edge>=1)return null
 const span=Math.acos(Math.max(-1,edge))*720/Math.PI
 return [720-span,720+span]
}
export function platePosition(s,t){
 const r=shadowAt(s.lat,s.season,t,s.dial.height)
 return [site[0]+r.x,site[1]+1.0822,site[2]+r.z]
}
export function traceDay(s,x,y,project,touch=false){
 const [rise,set]=timeWindow(s)
 if(set-rise<1)return null
 const at=s.dial.minute
 const [sx,sy,inFront]=project(beadPosition(s,at))
 const sun=inFront&&at>=rise&&at<=set&&Math.hypot(sx-x,sy-y)<(touch?30:20)
 const band=plateWindow(s)
 const within=band&&at>=band[0]&&at<=band[1]
 const [px,py,on]=within?project(platePosition(s,at)):[0,0,false]
 const tip=on&&Math.hypot(px-x,py-y)<(touch?21:13)
 // A physical handle gets first refusal where the two paths cross.
 if(!sun&&band&&(tip||s.dial.trail)){
  const drag=acquirePath(s,x,y,project,platePosition,band,tip,touch?11:6)
  if(drag)return drag
 }
 return acquirePath(s,x,y,project,beadPosition,[rise,set],sun,22)
}
function acquirePath(s,x,y,project,position,[a,b],handle,halo){
 const count=128,step=(b-a)/count
 const points=[]
 let nearest=Infinity,cursor=s.dial.minute
 for(let i=0;i<=count;i++){
  const m=a+i*step,[px,py,on]=project(position(s,m))
  points.push([px,py,m,on])
  if(!on)continue
  const ds=(px-x)**2+(py-y)**2
  if(ds<nearest){nearest=ds;cursor=m}
 }
 if(handle)cursor=s.dial.minute
 else if(nearest>halo*halo)return null
 const lower=Math.floor(a)+1,upper=Math.ceil(b)-1
 return (x,y)=>{
  let best=Infinity,result=cursor
  for(let i=1;i<=count;i++){
   const [ax,ay,t,ok]=points[i-1],[bx,by,,nextOk]=points[i]
   if(!ok||!nextOk)continue
   const dx=bx-ax,dy=by-ay
   const u=clamp(((x-ax)*dx+(y-ay)*dy)/Math.max(.001,dx*dx+dy*dy))
   const m=t+step*u
   const cost=(x-ax-u*dx)**2+(y-ay-u*dy)**2+Math.min(100,Math.abs(m-cursor)*.26)
   if(cost<best){best=cost;result=m}
  }
  cursor=result
  if(position===platePosition){
   // The three enamel dots correspond to the three observation buttons.
   const hour=Math.round(cursor/180)*180
   if(hour>=540&&hour<=900&&Math.abs(cursor-hour)<3.5)cursor=hour
  }
  return clamp(Math.round(cursor),lower,upper)
 }
}

import {relayRadius,relayTrack,windPark} from './tidewatch.js'
import {clamp,centers} from './plan.js'

const {sin,cos,atan,tan,PI}=Math
export const tracks=[
 ['launch','测量艇','沿航迹看船首破浪和螺旋桨尾流',8.8],
 ['scout','巡检机','随镜头越过栈桥，俯看海岸站',7.9],
 ['wind','海上风机','观察机舱迎风转向和叶片转速',7.7],
 ['rover','样本车','跟随样本车往返码头和气闸门',6.6],
 ['power','动力舱','透过玻璃观察飞轮和连杆',6.8],
 ['chem','化学舱','寻找搅拌形成的旋涡和上浮的气泡',6.8],
 ['relay','转运环','跟随样本匣到站，观察升降杆伸缩和绿灯确认',8.7],
 ['wide','全景','在海上看整座基地协同运转',9.8]
]
export function newTrack(){
 return {index:-1,tower:0,auto:false,elapsed:0,age:0,yaw:0,pitch:0,zoom:1,from:null}
}
export function boardTrack(s,id,auto=false,prior=null,reduced=false){
 const [name,tower]=id.split(':')
 if(name==='wind'&&tower!=null&&windPark[+tower])s.tower=+tower
 s.index=tracks.findIndex(c=>c[0]===name);s.auto=s.index>=0&&auto
 s.elapsed=0;s.age=0;s.yaw=s.pitch=0;s.zoom=1;s.from=reduced?null:prior
}
export function swingTrack(s,dx,dy,zoom){
 s.auto=false
 s.yaw=clamp(s.yaw+dx,-1,1)
 s.pitch=clamp(s.pitch+dy,-.32,.66)
 s.zoom=clamp(s.zoom/zoom,.487,1.421)
}
export function advanceTrack(s,dt,simDt,prior,reduced){
 s.age+=dt
 if(s.from&&s.age>=.427)s.from=null
 if(!s.auto||s.index<0)return
 s.elapsed+=simDt
 const duration=tracks[s.index][3]
 if(s.elapsed>duration){
  const extra=s.elapsed-duration
  boardTrack(s,tracks[(s.index+1)%tracks.length][0],true,prior,reduced)
  s.elapsed=extra
 }
}
function labPose(key,phase,yaw,tilt){
 const lab=centers.find(c=>c.id===key)
 const [x,y,z]=lab.at,a=lab.angle
 const p=(dx,dy,dz)=>[x+dx*cos(a)+dz*sin(a),y+dy,z+dz*cos(a)-dx*sin(a)]
 const side=(key==='chem'?1.14:1.556)*sin(phase*.364-.342)
 return {eye:p(side+yaw*1.718,1.832+.256*sin(phase*.313)+1.97*tilt,8.882+.386*cos(.346*phase)),
  look:p(.125*side,1.588,1.831),fov:40.5}
}
export function trackPose(s,w,aspect){
 const {yaw:az,pitch:tilt,zoom,elapsed:t}=s
 const id=tracks[s.index][0]
 let eye,look,fov,span=1.18
 const pan=t*.41
 if(id==='launch'){
  const {x,z,dx,dz}=w.launch
  const phi=clamp(-.797+.711*sin(.771-pan*.673)+az*.88,-1.398,1.2)
  const aft=Math.sin(phi)*15.37,side=Math.cos(phi)*15.37
  // Stay seaward of the hull. The camera is stabilised independently
  // of the three wave probes so a swell never shakes the horizon.
  eye=[x-dz*side+dx*aft,Math.max(1.065,4.59+1.96*sin(.71*pan-.57)+9.3*tilt),z+dx*side+dz*aft]
  look=[x+dx*.821,1.633+.144*sin(.776*pan),z+dz*.821];fov=33.63;span=1.345
 }else if(id==='scout'){
  const {x,y,z}=w.flight
  const swing=az*.74-.57+.414*sin(.78*pan)
  eye=[x+sin(swing)*7.58,y+2.17+1.645*cos(.818*pan)+5.03*tilt,z+cos(swing)*7.58]
  look=[x,y-.54,z];fov=33.76
 }else if(id==='wind'){
  const a=.537+.373*sin(.343*t-1.282)+az
  const [x,z,scale]=windPark[s.tower],u=scale/windPark[0][2]
  eye=[x-32.37*sin(a)*u,(19.88+6.83*sin(.379*t-.713)+tilt*27.6)*u,z-32.37*cos(a)*u]
  look=[x+.8*u,20.37*u,z+.07*u];fov=52.92
 }else if(id==='rover'){
  const {x,z}=w.rover
  const side=-1.73+.401*sin(.556*t)+.81*az
  eye=[x+side,Math.max(4.126,5.243+.46*sin(.823*t)+tilt*2.31),z+3.77+.547*cos(.49*t)]
  look=[x,4.345,z];fov=36.5
 }else if(id==='relay'){
  const {angle,drop}=relayTrack(w.t)
  // Ride inside the upper guardrail, clear of the meridian globe. Damping
  // leaves the lift movement visible against the stationary docking saddle.
  const x=sin(angle),z=cos(angle),side=1.08*sin(.46*t-.76)+1.53*az
  eye=[x*4.69+z*side,9.53+tilt*1.32-drop*.15,z*4.69-x*side]
  look=[x*relayRadius,8.456-drop*.66,z*relayRadius]
  fov=47.6;span=1.224
 }else if(id==='power'||id==='chem'){
  const lab=labPose(id,t,az,tilt)
  eye=lab.eye;look=lab.look;fov=lab.fov;span=1.473
 }else{
  const a=.39*sin(.213*t-.973)+az
  const d=87.7-8*sin(.167*t)
  eye=[sin(a)*d,Math.max(8.3,24.9+7.84*cos(.332*t)+tilt*55),cos(a)*d]
  look=[0,4.97,3.51];fov=39.1;span=1.634
 }
 const ratio=clamp(span/aspect,1,3.6)
 const reach=Math.sqrt(ratio)
 if(reach>1){
  for(let i=0;i<3;i++)eye[i]=look[i]+(eye[i]-look[i])*reach
 }
 const fit=2*atan(tan(fov*PI/360)*reach*zoom)*180/PI
 return {eye,look,fov:clamp(fit,17,87)}
}
export function trackFrame(shot,s,w,aspect){
 if(s.index<0&&!s.from)return
 const q=s.index<0?shot.pose:trackPose(s,w,aspect)
 const k=s.from?clamp(s.age/.427):1
 shot.pose=k<.5?s.from:q
 shot.veil=k===1?0:sin(k*PI)**2
 shot.settled=k===1&&shot.settled
 shot.bias=shot.vertical=0
}

import {clamp,ease,shortTurn} from './plan.js'

export const nearText={
 wide:'点艇上的观察窗、夹爪或推进器近看，拖动旋转。也可用下方按钮。',
 dome:'透过弧形舷窗观察驾驶舱。移动吊架，看中央表针怎样变化。',
 hand:'再点一次机械臂，观察两侧夹垫如何合拢。拖动可从侧面看关节。',
 screw:'再点一次推进器，观察左右桨叶的旋向。护圈会跟着转吗？'
}
const choices={
 wide:{name:'整艇',yaw:0},
 dome:{name:'观察窗',yaw:-.75,local:[0,.36,2.41],distance:6.27,fov:29,tilt:.159},
 hand:{name:'机械臂',yaw:.004,local:[-1.305,-.539,3.683],distance:4.61,fov:29,tilt:.226},
 screw:{name:'推进器',yaw:2.05,local:[-.17,.281,-2.64],distance:6.39,fov:35,tilt:.213}
}
export const inspections=Object.entries(choices).map(([key,{name}])=>({key,name}))
const mix=(a,b,t)=>a+(b-a)*t
export function macroFocus(rig,reduced){
 let current='wide',lastPose=null,depart=null,time=0,yaw0=0,rotation=0,active=false,zoom=1,tilt=0,offset=0
 function select(id){
  if(!choices[id])return
  depart=lastPose
  current=id;time=0
  zoom=1;tilt=0;offset=0
  yaw0=rig.yaw
  rotation=shortTurn(choices[id].yaw-yaw0)
  if(id!=='wide')rig.lift=Math.max(.71,rig.lift)
  active=!!depart&&!reduced
  if(!active)rig.yaw=choices[id].yaw
 }
 function orbit(x,y,factor){
  if(current==='wide'){
   active=false
   return false
  }
  offset=clamp(offset+x,-.63,.63);tilt=clamp(tilt+y,-.142,.543);zoom=clamp(zoom/factor,.55,1.57)
  return true
 }
 function frame(wide,dt,aspect,drawerScale=1){
  const pick=choices[current]
  let goal=wide
  time+=dt
  const blend=active?ease(time/.712):1
  if(active)rig.yaw=yaw0+rotation*blend
  if(current!=='wide'){
   const [x,y,z]=pick.local
   const a=rig.yaw+.21,s=Math.sin(a),c=Math.cos(a)
   const az=-.709+offset,angle=pick.tilt+tilt
   const look=[-30.75+.816*(x*c+z*s),.238+rig.lift*2.27+y*.816,11.17+.816*(z*c-x*s)]
   // The drawer consumes almost half of a phone screen. Scale the angular
   // field in full-frame units, then step back just enough to avoid a fisheye.
   const fill=current==='screw'?1.31:current==='dome'?1.015:.955
   const scale=drawerScale>1?drawerScale*Math.max(1.025,fill/aspect):clamp(1.31/aspect,1,2.27)
   const extraDistance=drawerScale>1?clamp(Math.sqrt(scale/1.61),1,1.415):1
   const r=pick.distance*extraDistance
   const eye=[look[0]+r*Math.sin(az)*Math.cos(angle),look[1]+r*Math.sin(angle),look[2]+r*Math.cos(az)*Math.cos(angle)]
   const extra=scale/extraDistance
   goal={eye,look,fov:clamp(2*Math.atan(Math.tan(pick.fov*Math.PI/360)*extra*zoom)*180/Math.PI,16,88)}
  }
  if(active){
   const interpolate=(a,b)=>a.map((v,j)=>mix(v,b[j],blend))
   goal={eye:interpolate(depart.eye,goal.eye),look:interpolate(depart.look,goal.look),fov:mix(depart.fov,goal.fov,blend)}
   if(blend>=1)active=false
  }
  lastPose=goal
  return goal
 }
 return {select,orbit,frame,get moving(){return active},get current(){return current},
  clear(){lastPose=depart=null;current='wide';active=false;rig.yaw=0}}
}

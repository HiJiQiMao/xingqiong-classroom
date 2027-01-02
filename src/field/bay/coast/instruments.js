import {polarAdvance} from './polarization.js'
import {clamp,shortTurn} from './plan.js'
import {focusStep,centerSlide,seekSlide} from './micro-optics.js'

// A centre is a physical place. Its desk experiment is kept separate from
// the fourteen existing lessons so old URLs, numbering and saved plans work.
export const desks={
 life:{model:'microscope',name:'叶片显微观察',verb:'操作双目显微镜',station:'L01',entry:3,size:1.527,macro:.47,y:.495,angle:.691,pitch:.231,height:.81,base:[.328,.615],
  hint:'点目镜进入视野，拖动调焦轮或滑杆对焦。切换物镜，观察叶片表皮和气孔。'},
 earth:{model:'relief',name:'山地降雨沙盘',verb:'改变山地风向',station:'E03',entry:13,size:2.17,y:.45,angle:-.158,pitch:.486,height:.775,macro:.73,base:[.687,.681],
  hint:'点击山坡放下探针。保持水汽不变，反转风向，观察雨带和背风坡如何交换位置。'},
 chem:{model:'vessel',name:'晶体观察槽',verb:'观察晶体生长',station:'C03',entry:4,size:1.69,y:.428,angle:.255,pitch:.193,height:.676,macro:.274,base:[.58,.522],
  hint:'固定水量，改变降温进度。观察溶解和析出的份数，比较晶核多少对晶体大小的影响。'},
 power:{model:'alternator',name:'手摇发电机',verb:'摇动发电机',station:'P01',entry:12,next:'四冲程发动机',size:1.94,macro:.56,y:.338,angle:-.228,pitch:.291,
  hint:'拖动银色手轮，看看指针和灯泡怎样变化。断开灯泡后，表针还会动吗？'},
}
export const radians=Math.PI/180,turn=2*Math.PI
export const positive=x=>((x%turn)+turn)%turn
export function newDesk(id){
 const opts=desks[id]
 return {id,opts,pending:true,failed:false,yaw:opts.angle,pitch:opts.pitch,zoom:1,
  objective:1,ring:Math.PI*2/3,stage:51,focus:51,open:true,opening:1,micro:false,fieldX:0,fieldY:0,enlargement:1,
  wind:1,moisture:78,probeX:-.217,probeZ:.143,weather:true,contour:false,vane:0,breeze:0,
  polarStage:false,polarAngle:45,analyzer:true,reticle:true,sweep:45,scanning:false,polarTop:true,polarZoom:1,
  cool:.48,settled:.48,growth:0,many:false,crossed:false,impeller:1.26,elapsed:0,rate:36,auto:false,loaded:true,theta:1.19,omega:0,spin:0,drag:false,grabbing:false,needle:0,glow:0,emf:0,showField:false,close:false}
}
export function resetCamera(s){
 if(s.polarStage){s.polarZoom=1;s.polarTop=true;return}
 if(s.micro){centerSlide(s);return}
 s.yaw=s.opts.angle;s.pitch=s.opts.pitch;s.zoom=1;s.close=false
}
export function moveCamera(s,dx,dy,factor){
 if(s.polarStage){s.polarZoom=clamp(s.polarZoom*factor,.78,2.76);return}
 if(s.micro){seekSlide(s,dx,dy,factor);return}
 s.yaw=clamp(s.yaw+dx,-1.27,1.27)
 s.pitch=clamp(s.pitch+dy,.058,1.32)
 s.zoom=clamp(s.zoom*factor,.736,2.77)
}
// Ideal alternator. The first turn starts with the loop normal along B.
// Relative EMF is measured against the maximum at 60 revolutions/minute.
export function induction(theta,omega,closed,polarity=1){
 const direction=polarity<0?-1:1
 const emf=direction*omega/turn*Math.sin(theta)
 return {emf,power:closed?emf*emf:0,flux:direction*Math.cos(theta)}
}
// Freeze a phase of an ideal constant-speed rotation. The live rotor keeps
// its own momentum and lamp afterglow, both restored upon leaving the plot.
export function analyzeRotation(s){
 if(s.trace)return
 const rate=s.auto?s.rate:Math.abs(s.omega)>.02?Math.round(s.omega*60/turn):s.rate
 const phase=(s.auto||Math.abs(s.omega)>.02)?Math.round(positive(s.theta)*360/turn)%360:90
 const {yaw,pitch,zoom,close}=s
 s.trace={rate,phase,loaded:s.loaded,polarity:1,showField:true,remember:null,view:{yaw,pitch,zoom,close}}
 setTrace(s.trace)
}
export function setTrace(trace){
 trace.phase=clamp(Math.round(trace.phase),0,360)
 trace.rate=clamp(Math.round(trace.rate),-60,60)
 trace.theta=trace.phase*turn/360
 const frame=induction(trace.theta,trace.rate*turn/60,trace.loaded,trace.polarity)
 trace.emf=trace.needle=frame.emf
 trace.glow=frame.power;trace.flux=frame.flux
 return trace
}
export function traceAction(t,cmd){
 if(cmd==='flip')t.polarity*=-1
 else if(cmd==='reverse')t.rate=-t.rate
 else if(cmd==='load')t.loaded=!t.loaded
 else if(cmd==='mark')t.remember=t.remember?null:{phase:t.phase,rate:t.rate,emf:t.emf,flux:t.flux,polarity:t.polarity}
 else if(cmd==='field')t.showField=!t.showField
 else if(/^phase(0|90|180|270)$/.test(cmd))t.phase=+cmd.slice(5)
 setTrace(t)
}
export function endTrace(s){
 if(s.trace)Object.assign(s,s.trace.view)
 s.trace=null;s.grabbing=false;s.dirty=true
}
export function crankStep(s,angle,dt){
 const diff=shortTurn(angle-s.grabAngle)
 s.grabAngle=angle
 s.theta=positive(s.theta+diff)
 if(dt>0)s.omega=clamp(diff/Math.max(.01,dt),-turn,turn)
 s.sinceDrag=0
}
export function stepAlternator(s,dt){
 if(s.auto){
  s.omega=s.rate*turn/60
  s.theta=positive(s.theta+s.omega*dt)
 }else{
  s.sinceDrag=(s.sinceDrag||0)+dt
  if(!s.grabbing||s.sinceDrag>.085)s.omega*=Math.exp(-dt*24)
  if(Math.abs(s.omega)<.007)s.omega=0
 }
 const {emf,power}=induction(s.theta,s.omega,s.loaded)
 s.emf=emf
 s.needle+=(emf-s.needle)*(1-Math.exp(-dt*21))
 s.glow+=(power-s.glow)*(1-Math.exp(-dt*12))
 if(!s.omega&&Math.abs(s.needle)<.002)s.needle=0
 if(!power&&s.glow<.0017)s.glow=0
 return s.auto||s.grabbing||!!s.omega||!!s.glow||!!s.needle
}
// A normalized, reversible classroom model. At fixed solvent mass, a
// prescribed capacity falls from 100 to 40 arbitrary units. No real salt,
// temperature, reaction rate or lab preparation is encoded in these figures.
export function crystalBalance(cool){
 const solid=60*clamp(cool)
 return {solid,dissolved:100-solid,capacity:100-solid}
}
function stepCrystals(s,dt){
 if(s.growth){
  s.cool=clamp(s.cool+s.growth*dt*.132)
  if(s.cool===0||s.cool===1)s.growth=0
 }
 const lag=s.cool-s.settled
 s.settled+=lag*(s.reduced?1:1-Math.exp(-dt*9.3))
 if(Math.abs(lag)<.0003)s.settled=s.cool
 const busy=!!s.growth||s.cool!==s.settled
 if(busy)s.impeller+=dt*3.16
 return busy
}
export function simulate(s,dt){
 s.elapsed+=dt
 if(s.polarStage)return polarAdvance(s,dt)
 if(s.id==='life')return focusStep(s,dt)
 if(s.id==='earth'){
  const goal=s.wind===1?0:Math.PI
  if(s.weather)s.breeze+=dt
  const diff=goal-s.vane
  s.vane+=diff*(s.reduced?1:1-Math.exp(-dt*10))
  if(Math.abs(goal-s.vane)<.002)s.vane=goal
  return s.weather||s.vane!==goal
 }
 if(s.id==='chem')return stepCrystals(s,dt)
 return s.trace?false:stepAlternator(s,dt)
}

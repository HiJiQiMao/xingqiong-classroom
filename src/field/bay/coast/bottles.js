import {clamp,seaGauge} from './plan.js'

// Blender shackle Z 4.432, seats 2.690 and 3.690. The sea gauge on the
// lower guard ring and a bottle's mid-point are separate observations.
export const boreRadius=.371,midY=3.19-4.432,halfSpan=.5,stroke=.064
export const numberTag=i=>String(i+1).padStart(2,'0')
export const bottleIndex=(x,z)=>(Math.round(Math.atan2(x,-z)*4/Math.PI)+8)%8
export const bottleAxes=Array.from({length:8},(_,i)=>{
 const a=i*Math.PI/4
 return {x:Math.sin(a)*boreRadius,z:-Math.cos(a)*boreRadius}
})
export const bottleLens=()=>({yaw:0,pitch:.026,zoom:1})
export function createSampler(){
 return {open:false,index:0,cut:true,dolly:0,lens:bottleLens(),focus:0,turn:0,ready:false,
  center:0,head:0,stored:Array(8).fill(null),count:0,closing:new Float32Array(8),moving:false}
}
export function selectBottle(rack,id,jump=false){
 if(!Number.isInteger(id)||id<0||id>7)return
 rack.index=id
 rack.turn+=((id-rack.turn+4)%8+8)%8-4
 if(Math.abs(rack.turn)>160){
  const offset=rack.turn-id
  rack.focus-=offset;rack.turn=id
 }
 if(jump)rack.focus=rack.turn
 rack.lens=bottleLens()
 rack.ready=false
 rack.moving=true
}
export function setImmersion(rack,center,head){
 rack.center=center
 rack.head=head
 // Require the complete inlet to be submerged, including the plunger
 // clearance. Leave a small margin for the tilted lip on a moving ship.
 rack.ready=Number.isFinite(center)&&Number.isFinite(head)&&center>.5&&head>=stroke+.038
}
export function collectBottle(rack){
 const n=rack.index
 if(!rack.open||!rack.ready||rack.focus!==rack.turn||rack.stored[n])return false
 rack.stored[n]={depth:rack.center,pressure:seaGauge(-rack.center),order:++rack.count}
 rack.moving=true
 return true
}
export function resetBottles(rack){
 rack.count=0
 rack.stored.fill(null)
 rack.moving=true
}
export function tickSampler(rack,dt,reduced){
 const step=reduced?1:clamp(dt*2.65)
 let active=false
 const target=rack.open?1:0
 rack.dolly+=(target-rack.dolly)*(reduced?1:1-Math.exp(-dt*10.88))
 if(Math.abs(rack.dolly-target)<.004)rack.dolly=target
 else active=true
 // Shortest turn around the long axis, including across the 08/01 seam.
 rack.focus+=(rack.turn-rack.focus)*(reduced?1:1-Math.exp(-dt*10.5))
 if(Math.abs(rack.focus-rack.turn)<.003)rack.focus=rack.turn
 else active=true
 for(let i=0;i<8;i++){
  const goal=Number(!!rack.stored[i]),current=rack.closing[i]
  if(goal===current)continue
  rack.closing[i]=goal?Math.min(1,current+step):Math.max(0,current-step)
  if(goal!==rack.closing[i])active=true
 }
 rack.moving=active
 return active
}
export function extremePair(rack){
 let low,high
 rack.stored.forEach((value,id)=>{
  if(!value)return
  if(!low||value.depth<low.depth)low={...value,id}
  if(!high||value.depth>=high.depth)high={...value,id}
 })
 return rack.count>1?{low,high,span:high.depth-low.depth,difference:high.pressure-low.pressure}:null
}

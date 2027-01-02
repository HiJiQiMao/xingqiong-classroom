import {clamp} from './plan.js'

// One reference grain at the centre, with a uniform retardation. The meter
// is normalized to that grain's own peak. The two filters stay at 90°.
// See docs/coast-art.md for the optical model and scope of the colour map.
export const angle360=n=>Number.isFinite(n)?(Math.round(n)%360+360)%360:0
export const brightness=angle=>Math.sin(angle*Math.PI/90)**2
export function opticalStep(s,angle){
 s.polarAngle=angle360(angle)
 s.dirty=true
}
export function polarAdvance(s,dt){
 if(!s.scanning||s.grabbing)return false
 s.sweep=(s.sweep+clamp(dt,0,.1)*22.5)%360
 s.polarAngle=angle360(s.sweep)
 return true
}
export function dragStage(s,start,now,angle){
 if(!Number.isFinite(now)||!Number.isFinite(start))return
 s.scanning=false
 opticalStep(s,angle+(now-start)*180/Math.PI)
}
export function polarReadout(angle){
 const pct=brightness(angle)*100
 const brightnessText=pct<.05&&pct>1e-9?'<0.1':pct>99.95&&pct<100-1e-9?'>99.9':pct.toFixed(1)
 const note=angle%90===0?'中央晶粒处在消光位。转动 45°，观察同一晶粒。':
  angle%90===45?'中央晶粒达到最亮。再转 45°，观察它怎样变暗。':
  '看准十字中心。各晶粒取向不同，明暗变化的时刻也不同。'
 return {brightnessText,note}
}
export function openOptics(s){
 if(s.polarStage)return
 s.polarStage=true;s.scanning=false;s.grabbing=false;s.growth=0;s.polarZoom=1
}
export function closeOptics(s){
 s.polarStage=false;s.scanning=false;s.grabbing=false
}

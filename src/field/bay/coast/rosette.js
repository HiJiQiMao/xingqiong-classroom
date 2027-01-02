import * as T from 'three'
import {bottleAxes,bottleIndex,midY,stroke,halfSpan,setImmersion} from './bottles.js'

// A single batched vertex buffer serves the two cameras. Only the vertices
// on the actuated plug travel. The shader never has to animate a static rig.
export function makePlungers(sensor){
 const assembly=sensor.getObjectByName('BottleValves')
 if(!assembly)throw Error('缺少采水瓶阀组')
 const plugs=[]
 assembly.traverse(node=>{
  if(!node.isMesh)return
  const geometry=node.geometry,positions=geometry.attributes.position
  const groups=Array.from({length:8},()=>[])
  const rest=new Float32Array(positions.count)
  for(let i=0;i<positions.count;i++){
   const id=bottleIndex(positions.getX(i),positions.getZ(i))
   rest[i]=positions.getY(i)
   groups[id].push(i)
  }
  positions.setUsage(T.DynamicDrawUsage)
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius+=stroke
  plugs.push({positions,rest,groups})
 })
 const last=new Float32Array(8)
 return rack=>{
  for(let j=0;j<8;j++){
   const u=rack.closing[j]
   if(last[j]===u)continue
   last[j]=u
   const travel=stroke*u*u*(3-2*u)
   for(const {groups,positions,rest} of plugs){
    for(const k of groups[j])positions.setY(k,rest[k]+(rest[k]<midY?travel:-travel))
    positions.needsUpdate=true
   }
  }
 }
}
export function registerBottles(sensor,surface){
 const animate=makePlungers(sensor),point=new T.Vector3()
 const depthAt=(axis,y,t)=>{
  point.set(axis.x,y,axis.z).applyMatrix4(sensor.matrixWorld)
  return surface(point.x,point.z,t)-point.y
 }
 return (rack,t)=>{
  animate(rack)
  if(!rack.open)return
  sensor.updateWorldMatrix(true,false)
  const axis=bottleAxes[rack.index]
  setImmersion(rack,depthAt(axis,midY,t),depthAt(axis,midY+halfSpan,t))
 }
}

import * as T from 'three'
import {part} from '../kit.js'

import {windPark} from './tidewatch.js'

function actor(scene,model){
 model.userData.moving=true
 model.traverse(o=>{if(o.isMesh)o.castShadow=false})
 scene.add(model)
 return model
}
function turbines(scene,model){
 const units=windPark.map(([x,z,size],i)=>{
  // Share GPU geometry and paint between towers, retain the two joints.
  const tower=actor(scene,i?model.clone():model)
  tower.position.set(x,0,z);tower.scale.setScalar(size)
  const yaw=tower.getObjectByName('Nacelle'),rotor=tower.getObjectByName('Blades')
  return {tower,yaw,rotor,rate:(1-.013*i)/size}
 })
 const update=w=>{
  for(let i=0;i<units.length;i++){
   const {yaw,rotor,rate}=units[i]
   yaw.rotation.y=w.windYaw+Math.PI+.039*Math.sin(.49*w.t-.522*i)
   rotor.rotation.z=i*.794-w.rotor*rate
  }
 }
 update.towers=units.map(u=>u.tower)
 return update
}

// The motion blur belongs to the rotor discs, not to the camera. The
// independent blade meshes still turn and remain visible on pause.
function propWash(scout){
 const disk=new T.RingGeometry(.123,.61,36)
 const material=new T.MeshBasicMaterial({color:0x88a1ad,transparent:true,opacity:.144,
  side:T.DoubleSide,depthWrite:false})
 material.forceSinglePass=true
 const wash=new T.InstancedMesh(disk,material,4)
 const m=new T.Matrix4().makeRotationX(-Math.PI/2)
 for(let i=0;i<4;i++){
  const pivot=scout.getObjectByName('Prop'+i)
  wash.setMatrixAt(i,m.setPosition(pivot.position))
 }
 scout.add(wash)
 return wash
}

export function logistics(scene,b,images){
 const wind=turbines(scene,images.wind)
 const shuttle=actor(scene,images.rover)
 const left=shuttle.getObjectByName('ForwardAxle'),right=shuttle.getObjectByName('AftAxle')
 const lidar=shuttle.getObjectByName('LaserHead')
 const shadow=part(shuttle)
 b.shade(shadow,[0,.012,0],2.22,3.15)
 for(const k of [-1,1])for(const d of [-1,1])b.shade(shadow,[.592*k,.016,d*.617],.366,.793)
 const scout=actor(scene,images.scout)
 const lenses=scout.getObjectByName('CameraTilt')
 const blades=Array.from({length:4},(_,i)=>scout.getObjectByName('Prop'+i))
 propWash(scout)
 const point=new T.Vector3()
 // An overhead contact patch is visible only when the scout is actually
 // above the timber deck. On water the reflection is supplied by the mirror.
 const shade=part(scene);shade.userData.moving=true
 b.shade(shade,[0,0,0],3.19,2.94)
 return {towers:wind.towers,move(w,cam){
  wind(w)
  const {flight:f,rover:r,t}=w
  shuttle.position.set(r.x,3.509,r.z)
  left.rotation.x=right.rotation.x=r.z/.221
  lidar.rotation.y=-t*3.896
  scout.position.set(f.x,f.y+.074*Math.sin(.922*t),f.z)
  scout.rotation.set(f.pitch,f.yaw,f.bank,'YXZ')
  lenses.rotation.x=.553+.328*Math.sin(t*.609)
  for(let i=0;i<blades.length;i++)blades[i].rotation.y=(i%2?-1:1)*t*(34.7+.77*i)
  shade.position.set(f.x,3.521,f.z)
  shade.scale.setScalar(T.MathUtils.smoothstep(2.71-Math.abs(f.x),.05,1.56))
  shade.visible=shade.scale.x>.01
  const {x,y,z}=cam.position
  // Do not let the tracking camera intersect a moving airframe.
  scout.visible=point.set(x,y,z).distanceToSquared(scout.position)>1.92
 }}
}

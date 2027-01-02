import * as T from 'three'
import {cableState} from './plan.js'
import {seaHeight} from './fjord.js'
import {waveFloat} from './wave-float.js'
import {diveRig} from './submersible.js'
import {registerBottles} from './rosette.js'
import {part,cos,sin} from '../kit.js'
import {walkway} from './boardwalk.js'
const ice=0xf1eee4,ink=0x122c3d,steel=0x627380,rail=0xc3cbcf,gold=0xfabe34,verm=0xf3612a
function pier(scene,b,lit,x,from,to,width,y,light=null){
 const g=part(scene,x,y,from),length=to-from
 const long=!!light,count=Math.ceil(length/.378)
 b.box(g,[0,-.284,length/2],[width,.411,length],0x6a635d)
 if(long){
  walkway(g,b,width,length,light)
 }else for(let i=0;i<count;i++){
  b.box(g,[0,-.052,(i+.5)*length/count],[width,.101,length/count-.017],[0x9a8a7d,0xa89d90,0xb1a899,0x928a83,0x9d948b][i%5],null,'dull')
 }
 for(const s of [-1,1]){
  const p=s*(width/2-.149)
  b.box(g,[p,-.23,length/2],[.127,.632,length],steel)
  b.box(g,[p-.16*s,.004,length/2],[.068,.015,length],0xf2d890)
  const n=Math.ceil(length/2.02)
  for(let i=0;i<=n;i++){
   const z=i*length/n
   if(long){
    b.post(g,p,z,.04,1.137,.041,rail,'metal',8)
    if(i%2===0){
     for(const [h,c]of[[.061,steel],[.22,rail],[.41,0xffeac3],[.448,ink]])b.post(g,p-s*.13,z,h-.169,h,.083,c,h===.41?lit:'satin',10)
    }
   }
   if(i%2===0||i===n){
    b.post(g,p,z,-y-1,-.281,.199,ink,'dull',9)
    b.post(g,p,z,-.931,-.413,.24,steel,'metal',9)
    b.post(g,p,z,-y-.173,-y+.364,.206,0x243b3e,'dull',9)
    b.post(g,p-s*.33,z,.036,.19,.106,ink,'metal',10)
    b.post(g,p-s*.33,z,.19,.25,.136,steel,'metal',10)
   }
  }
  if(long)for(const h of [.29,.55,.794,1.127])b.tube(g,[p,h,0],[p,h,length],h===1.127?.046:.017,rail,'metal',8)
 }
 return g
}
function researchShip(scene,mesh){
 const root=part(scene,37.28,.06,-.24)
 root.userData.moving=true;root.add(mesh)
 // Opaque water hides the keel above sea level. The wet camera borrows these buffers.
 mesh.getObjectByName('Keelwork').visible=false
 const radar=mesh.getObjectByName('SweepRadar'),line=mesh.getObjectByName('SampleLine'),sensor=mesh.getObjectByName('WaterSampler')
 let roughness=0
 const updateRack=registerBottles(sensor,(x,z,t)=>seaHeight(x,z,t,roughness))
 return function move(t,gear,watch){
  roughness=watch.sea
  root.position.y=.079+(.059+.124*roughness)*sin(1.18*t)
  root.rotation.set(.013*cos(.94*t),.097+.008*sin(.62*t),(.012+.03*roughness)*sin(1.01*t))
  radar.rotation.y=t*1.13
  const measure=cableState(gear.manual?gear.position:watch.cable)
  line.scale.y=measure.cable
  sensor.position.y=measure.shackle
  sensor.rotation.y=gear.rack.focus*Math.PI/4-.23+.18*sin(t)
  updateRack(gear.rack,t)
  // Read the lowest hoop in world space, accounting for the vessel's roll.
  const draft=root.localToWorld(sample.set(sensor.position.x,measure.base,sensor.position.z))
  gear.height=draft.y-seaHeight(draft.x,draft.z,t,roughness)
  gear.x=draft.x;gear.z=draft.z;gear.elevation=draft.y
 }
}
const sample=new T.Vector3()
export function moorings(scene,b,lit,images,env){
 const light=env.dusk
 const stage=part(scene)
 const approach=pier(stage,b,lit,0,9.92,39.15,5.616,3.5,light)
 // Set the rescue point between rail posts instead of on their centre lines.
 const landing=images.landing
 landing.position.set(0,0,9.5*(39.15-9.92)/15)
 approach.add(landing)
 pier(stage,b,lit,31.54,-12.37,11.07,3.84,1.646)
 pier(stage,b,lit,-30.197,6.92,8.274,13.02,1.37)
 const buoy=waveFloat(stage,images.buoy,env)
 const ship=researchShip(stage,images.ship),sub=diveRig(stage,b,images.vehicle)
 b.box(stage,[27.536,1.381,1.94],[7.562,.476,2.861],rail)
 for(const k of [-1,1]){
  const x=-30.363+5.276*k
  b.tube(stage,[x,1.39,7.74],[x-k*.443,5.73,8.714],.131,gold)
  b.tube(stage,[x,1.39,6.982],[x-k*.443,5.73,8.714],.077,steel)

 }
 b.tube(stage,[-35.32,5.74,8.732],[-25.399,5.74,8.732],.158,gold)
 return {stage,move(t,rig,gear,wave,watch){
  ship(t,gear,watch);sub(t,rig);buoy(t,wave,watch)
 }}
}

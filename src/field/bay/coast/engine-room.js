import * as T from 'three'
import {part,mount} from '../kit.js'
import {wetLab} from './wet-lab.js'
import {crank} from './tidewatch.js'

// Cabinet backs, rails, recesses, power bus and low-level safety lighting
// are fixed. Glass, machinery and the floor all occupy different depths.
export function workcell(parent,b,c,lit,images,env){
 const room=part(parent,0,0,-1.495),hot=c.id==='power'
 const body=hot?images.engine:images.process
 const dark=0x142b3b,pale=0xaeb8bc,brass=0xae672a
 const beam=hot?0xfab34e:0x61ecf4
 const wall=0x3d5463
 const metal=new Set()
 b.box(room,[0,1.61,-1.736],[10.39,3.268,.16],wall)
 b.box(room,[0,.009,-.09],[10.39,.06,3.129],0x607585)
 for(let i=-4;i<=4;i++){
  const x=i*1.124
  b.box(room,[x,1.659,-1.623],[1.087,2.82,.094],i%2?0x405969:0x3c5261)
  b.box(room,[x,1.597,-1.55],[.981,2.19,.057],dark)
  for(let j=0;j<7;j++)b.box(room,[x,.695+.291*j,-1.492],[.89,.014,.107],0x516677)
  b.box(room,[x,2.901,-1.486],[1.06,.081,.163],beam,null,lit)
  b.box(room,[x,.14,-1.464],[1.042,.047,.166],0xfff4de,null,lit)
 }
 for(let j=0;j<5;j++){
  const r=j*.089+.203
  b.tube(room,[-4.92,r,-1.26],[4.92,r,-1.26],.038,j%2?brass:pale,'metal',9)
  b.tube(room,[-4.92,3.075,.366-r*2],[4.92,3.075,.366-r*2],.049,j%2?pale:dark,'metal',10)
 }
 for(const s of [-1,1]){
  b.box(room,[s*4.976,1.56,-.071],[.126,3.27,3.083],dark)
  b.box(room,[s*4.981,1.57,1.026],[.204,2.69,.078],beam,null,lit)
  for(let j=0;j<7;j++){
   const x=s*(3.257+.136*j)
   b.post(room,x,-1.126,.184,2.826,.038,j%2?0xd68b42:0x9aaab1,'metal',10)
   for(const y of [.606,2.184])b.post(room,x,-1.126,y-.037,y+.036,.058,dark,'satin',8)
  }
  b.box(room,[s*2.38,3.09,.897],[4.602,.055,.175],0xfffde7,null,lit)
  b.box(room,[s*2.38,.096,1.292],[4.648,.032,.054],beam,null,lit)
  b.shade(room,[2.37*s,.043,.051],6.416,2.698)
 }
 // Exclude the moving assemblies from the architecture shadow cache.
 body.userData.moving=true;body.position.y=.054
 body.traverse(m=>{
  if(!m.isMesh)return
  m.castShadow=false;m.receiveShadow=false
  if(m.material.emissive&&m.material.emissive.getHex()===0){
   m.material.emissive.setHex(hot?0x341903:0x03252b)
   m.material.emissiveIntensity=.207
   m.material.envMapIntensity=1.18
   metal.add(m.material)
  }
 })
 room.add(body)
 const light=()=>{
  const dusk=env.dusk.value
  for(const m of metal){
   m.envMapIntensity=1.17+1.96*dusk
   m.emissiveIntensity=.207+.93*dusk
  }
 }
 if(!hot){
  const stir=wetLab(room,body,env)
  return w=>{light();stir(w)}
 }
 const west=body.getObjectByName('IndicationWest'),east=body.getObjectByName('IndicationEast')
 const axle=body.getObjectByName('Drive')
 const arms=[-1,1].map(s=>{
  const key=s<0?'West':'East'
  return {s,arm:body.getObjectByName(key+'Arm'),piston:body.getObjectByName(key+'Piston')}
 })
 // Native rotating shaft + translating crossheads. No mesh scaling is
 // needed at the dead centres. Each rod keeps its 2.17 metre pin spacing.
 const live=new T.MeshBasicMaterial({color:0xffb249,toneMapped:false})
 const load=mount(room,new T.BoxGeometry(1,.053,.038),live,-4.52,2.838,1.006,false)
 b.box(room,[0,2.835,.967],[9.137,.11,.054],dark)
 return w=>{
  const {x,y,dx,angle}=crank(w.shaft)
  light()
  // Left dial indicates the relative drive speed, right the load.
  west.rotation.z=2.12-4.24*Math.min(1,w.spin/14)
  east.rotation.z=2.12-4.24*w.output
  axle.rotation.z=w.shaft
  for(const {s,arm,piston}of arms){
   arm.position.x=x;arm.position.y=1.518+y
   arm.rotation.z=s*angle
   piston.position.x=x+s*dx
  }
  load.scale.x=.036+8.99*w.output
  load.position.x=-4.524+load.scale.x/2
 }
}

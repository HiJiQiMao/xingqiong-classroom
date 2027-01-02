import * as T from 'three'
import {V,part,surface,mount} from '../kit.js'

function glowPlate(){
 const tex=surface(128,128,(c,w,h)=>{
  const halo=c.createRadialGradient(64,64,0,64,64,62)
  for(const [k,color]of [[0,'#fff8dd'],[.118,'#ffe2a1ce'],[.281,'#ffba5295'],[.63,'#ffa23421'],[1,'#ff853600']])halo.addColorStop(k,color)
  c.fillStyle=halo;c.fillRect(0,0,w,h)
 })
 return new T.Sprite(new T.SpriteMaterial({map:tex,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,transparent:true}))
}
function fieldLines(root){
 const markers=part(root,-.193,.389,-.025)
 const paint=new T.MeshBasicMaterial({color:0x13bbf7,transparent:true,opacity:.89,depthWrite:false,toneMapped:false})
 for(let i=-1;i<=1;i++){
  for(let j=-1;j<=1;j+=2){
   const path=new T.CatmullRomCurve3([V(-.191,i*.077,j*.124),V(-.11,i*.092,j*.161),V(.017,i*.091,j*.163),V(.19,i*.077,j*.124)])
   mount(markers,new T.TubeGeometry(path,16,.00292,6,false),paint,0,0,0,false)
   const tip=mount(markers,new T.ConeGeometry(.009,.035,8),paint,.073,.084*i,.155*j,false)
   tip.rotation.z=-Math.PI/2
  }
 }
 return markers
}
export function alternator(parent,model){
 const rotor=model.getObjectByName('Armature'),wheel=model.getObjectByName('Flywheel')
 const needle=model.getObjectByName('GaugeNeedle'),lever=model.getObjectByName('LoadSwitch')
 const lines=fieldLines(parent)
 const north=model.getObjectByName('PoleNorth'),south=model.getObjectByName('PoleSouth')
 const left=north.position.x,right=south.position.x
 const paint=[]
 let fieldDirection=0
 function magnets(polarity){
  if(fieldDirection===polarity)return
  fieldDirection=polarity
  north.position.x=polarity===1?left:right
  south.position.x=polarity===1?right:left
  lines.rotation.y=polarity===1?0:Math.PI
  for(const [m,col,other] of paint)m.color.copy(polarity===1?col:other)
 }
 // A thin amber arrow is attached to the winding's positive normal.
 // Its direction is in the same frame as the Blender shaft, so a quarter
 // turn takes it from parallel to perpendicular to the field.
 const axis=part(parent,-.193,.384,.206)
 const enamel=new T.MeshBasicMaterial({color:0xffb724,toneMapped:false})
 const guide=mount(axis,new T.CylinderGeometry(.0047,.0047,.141,10),enamel,.071,0,0,false)
 guide.rotation.z=-Math.PI/2
 const tip=mount(axis,new T.ConeGeometry(.014,.041,12),enamel,.159,0,0,false)
 tip.rotation.z=-Math.PI/2
 const bulb=glowPlate()
 bulb.position.set(-.742,.355,.172)
 bulb.renderOrder=23;parent.add(bulb)
 const light=new T.PointLight(0xffb452,.184,.91,1.39)
 light.position.set(-.742,.358,.167);parent.add(light)
 const filament=[],bulbs=[]
 model.traverse(o=>{
  if(o.material?.name==='Filament')filament.push(o.material)
  if(o.material?.name?.startsWith('Magnet /')){
   const m=o.material
   if(!paint.some(a=>a[0]===m))paint.push([m,m.color.clone()])
  }
  if(o.material?.name==='Vacuum envelope'){bulbs.push(o);o.renderOrder=3}
 })
 if(paint.length===2){
  paint[0][2]=paint[1][1];paint[1][2]=paint[0][1]
 }else paint.length=0
 function update(state){
  const s=state.trace||state
  magnets(s.polarity??1)
  axis.visible=!!state.trace&&s.showField
  axis.rotation.z=-s.theta
  rotor.rotation.z=-s.theta
  needle.rotation.z=-s.needle*1.23
  lever.rotation.x=s.loaded?-.56:.56
  lines.visible=s.showField
  const k=Math.sqrt(s.glow)
  for(const m of filament)m.emissiveIntensity=.031+k*12
  for(const o of bulbs)o.material.opacity=.144+k*.156
  bulb.visible=k>.026
  bulb.scale.setScalar(.137+.41*k)
  bulb.material.opacity=Math.min(1,k*1.71)
  light.intensity=k*.319
 }
 return {update,wheel,focus:V(-.193,.373,.118),pick(node,s){
  if(s.trace&&(node===north||node===south||node.material?.name?.startsWith('Magnet /')))return 'flip'
  if(node===needle)return s.trace?'live':'trace'
  if(node===wheel)return 'crank'
  if(node===lever)return 'load'
  if(node===rotor)return 'field'
 }}
}

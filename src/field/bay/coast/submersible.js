import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {V,part,pi} from '../kit.js'
import {clamp} from './plan.js'

const indoorNodes={
 relay:['PressureHull','Cradle'],
 engine:['PressureHull','Drive','WestPiston','EastPiston','WestArm','EastArm','IndicationWest','IndicationEast'],
 process:['PressureHull','MixerA','MixerB'],
 rover:['PressureHull','LaserHead','AftAxle','ForwardAxle'],
 scout:['PressureHull','CameraTilt','Prop0','Prop1','Prop2','Prop3'],
 wind:['PressureHull','Nacelle','Blades'],
 launch:['PressureHull','SurveyScanner'],
 buoy:['PressureHull','WindCups','Weathercock'],
 landing:['PressureHull'],atlas:['PressureHull','AtlasConsole','SolarBench','Gnomon200','GnomonSleeve','GnomonSocket'],
 studio:['PressureHull','Benchtop'],alternator:['PressureHull','Armature','Flywheel','GaugeNeedle','LoadSwitch','PoleNorth','PoleSouth'],
 vessel:['PressureHull','Impeller','BathCover','OpticalStage','SpecimenDrum'],
 relief:['PressureHull','Rotor','Vane','Relief','Forest'],microscope:['PressureHull','Nosepiece','Stage','FocusWheel','Eyepieces']
}
export async function decodeModel(id){
 const name='coast-'+id+'.glb',source=window.media?.[name]
 let data
 if(source){
  // Inline GLB has no texture URLs, codecs or worker dependencies. Do not
  // call fetch on a file: page, even for local data URLs.
  const encoded=source.slice(source.indexOf(',')+1)
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded)
  else{
   const raw=atob(encoded)
   bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  }
  if(source.startsWith('data:application/gzip;')){
   // Native streaming runs off the teaching thread on supporting engines.
   // Older offline browsers keep a bundled JS path without a worker URL.
   if(typeof DecompressionStream==='function'){
    const inflating=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    data=await new Response(inflating).arrayBuffer()
   }else{
    const file=gunzipSync(bytes)
    data=file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength)
   }
  }else data=bytes.buffer
 }else if(!window.OrbitLocal?.embedded){
  const res=await fetch(new URL('./covers/'+name,document.baseURI))
  if(!res.ok)throw Error('无法读取三维设备模型')
  data=await res.arrayBuffer()
 }else throw Error('缺少三维设备模型')
 if(id==='sub')return unpackSub(data)
 const {scene}=await new GLTFLoader().parseAsync(data,'')
 const axes=indoorNodes[id]??(id==='reef'?['PressureHull','Herring']:id==='dock'?['PressureHull']:id==='ship'?['SampleLine','WaterSampler','BottleValves','SweepRadar','Keelwork']:['OpticalTube','RoofShutter','AzimuthRing'])
 if(!axes.every(name=>scene.getObjectByName(name)))throw Error('缺失模型关节 '+id)
 scene.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})
 return scene
}
export async function unpackSub(data){
 const {scene}=await new GLTFLoader().parseAsync(data,'')
 scene.name='XQ02'
 const names=['Rotor','Elbow','Shoulder'].flatMap(stem=>[stem+'Port',stem+'Starboard'])
 for(const side of ['Port','Starboard'])for(const half of ['Inner','Outer'])names.push('Jaw'+side+half)
 names.push('Cabin','CabinNeedle')
 if(!names.every(name=>scene.getObjectByName(name)))throw Error('潜水器关节不完整')
 scene.traverse(m=>{
  if(!m.isMesh)return
  m.castShadow=true;m.receiveShadow=true
  if(m.material.name==='Pressure port optical glass'){
   m.material.envMapIntensity=1.45
   m.material.metalness=.59;m.material.roughness=.119
  }
 })
 return scene
}
export function diveRig(g,b,vehicle){
 const center=part(g,-30.75,0,11.17)
 const frame=part(center)
 center.userData.moving=true
 frame.add(vehicle)
 vehicle.scale.setScalar(.816)
 const needle=vehicle.getObjectByName('CabinNeedle')
 const arms=['Port','Starboard'].map((side,i)=>({
  rotor:vehicle.getObjectByName('Rotor'+side),side:i?1:-1,
  shoulder:vehicle.getObjectByName('Shoulder'+side),elbow:vehicle.getObjectByName('Elbow'+side),
  outer:vehicle.getObjectByName('Jaw'+side+'Outer'),inner:vehicle.getObjectByName('Jaw'+side+'Inner')
 }))
 // A hoist can be pitched along with the vessel; its line ends are tied
 // to the actual hardpoints. The electric drive has two separate propellers.
 const gantry=part(g,-30.75,0,11.17)
 for(const k of [-1,1]){
  const x=4.59*k
  b.tube(gantry,[x,5.73,-2.44],[x,5.73,.97],.11,0xf0b134)
  b.tube(gantry,[x,5.73,.916],[k*.45,5.73,0],.109,0xeb9d1b)
  b.tube(gantry,[x,4.23,-2.76],[x,5.73,.66],.074,0x384953)
 }
 b.box(gantry,[0,5.735,0],[2.11,.23,.86],0xf4ac23)
 b.box(gantry,[0,5.5,0],[1.45,.293,.64],0x2b3a46)
 for(const k of [-1,1])b.tube(gantry,[0,5.48,k*.27],[0,5.26,k*.27],.183,0x76808a)
 const cable=new T.CylinderGeometry(.017,.017,1,6)
 const metal=new T.MeshStandardMaterial({color:0x2d3e46,metalness:.76,roughness:.39})
 const lift=[]
 const hookJoint=part(center,0,5.29,0)
 hookJoint.userData.moving=true
 b.post(hookJoint,0,0,-.18,.04,.236,0x36414a,'metal')
 b.box(hookJoint,[0,-.219,0],[1.28,.126,1.51],0xe3a026)
 for(const x of [-.59,.59])for(const z of [-.697,.697]){
  b.ring(hookJoint,[x,-.312,z],.084,.018,0x485665,[0,0,0],'metal',16)
 }
 for(const sx of [-1,1])for(const z of [.615,-1.417]){
  const line=new T.Mesh(cable,metal)
  center.add(line)
  lift.push({line,attach:V(sx*.807,1.393,z).multiplyScalar(.816),hook:V(sx*.59,-.382,Math.sign(z)*.697)})
 }
 const start=V(),anchor=V(),delta=V(),up=V(0,1,0)
 return function move(t,{lift:height=.35,grip=0,yaw=0,angle=0}={}){
  const free=clamp(1-height*4.22)
  needle.rotation.z=(.5-height)*2.94
  frame.position.y=.238+height*2.27+free*.073*Math.cos(1.51*t)
  frame.rotation.set(free*.028*Math.sin(t),.21+yaw+.013*free*Math.sin(.9*t),free*.027*Math.cos(.87*t))
  frame.updateMatrix()
  hookJoint.rotation.y=frame.rotation.y;hookJoint.updateMatrix()
  for(const {line,attach,hook}of lift){
   start.copy(attach).applyMatrix4(frame.matrix)
   anchor.copy(hook).applyMatrix4(hookJoint.matrix)
   delta.subVectors(anchor,start)
   line.position.copy(start).lerp(anchor,.5)
   line.scale.y=delta.length()
   line.quaternion.setFromUnitVectors(up,delta.normalize())
  }
  for(const {rotor,shoulder,elbow,outer,inner,side}of arms){
   rotor.rotation.z=angle*side
   shoulder.rotation.x=-grip*.338;elbow.rotation.x=grip*.473
   outer.rotation.y=.239-grip*.371;inner.rotation.y=-outer.rotation.y
  }
 }
}

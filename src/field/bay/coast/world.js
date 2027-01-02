import * as T from 'three'
import {classroomCompile,classroomSlice} from '../preparation.js'
import {warmBuffers} from '../prepare-buffers.js'
import {kit,V,freeWorld} from '../kit.js'
import {coastalWater,coastalTexture} from './fjord.js'
import {shoreIsland} from './island.js'
import {rotunda,lampFinish} from './atrium.js'
import {campus} from './centers.js'
import {instrumentFinishes} from './finish.js'
import {coastalWeather} from './weather.js'
import {logistics} from './logistics.js'
import {surveyLaunch} from './launch.js'
import {moorings} from './harbour.js'
import {harbourLights} from './beacons.js'
import {underwaterCamera} from './plan.js'
import {laboratory} from './workshop.js'
import {eyepiece} from './eyepiece.js'
import {submergedView} from './immersion.js'

// Merge the stationary facades, rails and fixtures across local construction
// frames. Only the small number of genuinely moving parts need their own batch.
function consolidate(root,except){
 const batches=new Map()
 root.updateMatrixWorld(true)
 const gather=object=>{
  if(object.userData.moving||except.has(object))return
  if(object.isInstancedMesh){
   const k=object.geometry.uuid+object.material.uuid
   if(!batches.has(k))batches.set(k,[])
   batches.get(k).push(object)
  }else for(const item of object.children)gather(item)
 }
 gather(root)
 const inv=root.matrixWorld.clone().invert(),local=new T.Matrix4(),world=new T.Matrix4(),color=new T.Color()
 for(const list of batches.values()){
  if(list.length<=1)continue
  const first=list[0],n=list.reduce((acc,m)=>acc+m.count,0)
  const merged=new T.InstancedMesh(first.geometry,first.material,n)
  let j=0
  for(const piece of list){
   world.multiplyMatrices(inv,piece.matrixWorld)
   for(let i=0;i<piece.count;i++){
    piece.getMatrixAt(i,local)
    merged.setMatrixAt(j,local.premultiply(world))
    piece.getColorAt(i,color);merged.setColorAt(j++,color)
   }
   merged.castShadow||=piece.castShadow
   merged.receiveShadow||=piece.receiveShadow
   piece.removeFromParent();piece.dispose()
  }
  merged.computeBoundingSphere();merged.matrixAutoUpdate=false;root.add(merged)
 }
}

export async function buildCoast({renderer,environment},images,active){
 const checkpoint=classroomSlice(active)
 await checkpoint(true)
 const scene=new T.Scene(),b=kit()
 const camera=new T.PerspectiveCamera(37,1,.055,580)
 const sun=new T.DirectionalLight(0xffe4bc,3.14)
 const diffuse=new T.HemisphereLight(0xe0f2ff,0x807e72,.81)
 const rim=new T.DirectionalLight(0xcbe0ff,.661)
 sun.position.set(-47,26.28,-29.78);rim.position.set(26,18,44)
 scene.environment=environment;scene.environmentIntensity=.629
 scene.environmentRotation.y=-.24
 scene.fog=new T.FogExp2(0xbed5e0,.00305)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{near:.2,far:146,left:-49,right:49,bottom:-46,top:46})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00014;sun.shadow.normalBias=.041
 scene.add(sun,diffuse,rim)
 const fjord=coastalTexture(images.fjord,T.MirroredRepeatWrapping)
 const lab=coastalTexture(images.lab,T.MirroredRepeatWrapping)
 const stone=coastalTexture(images.granite,T.MirroredRepeatWrapping)
 const turf=coastalTexture(images.sward,T.MirroredRepeatWrapping),scrub=coastalTexture(images.scrub)
 const engineering=coastalTexture(images.engineering),botany=coastalTexture(images.botany)
 const environmentMaps={sky:{value:new T.Vector4()},air:{value:new T.Vector2()},vessel:{value:new T.Vector4()},swell:{value:new T.Vector4(0,0,0,0)},engineering:{value:engineering},botany:{value:botany},fjord:{value:fjord},lab:{value:lab},dusk:{value:0},t:{value:0}}
 const lit=lampFinish()
 let finish,sea,terrain,base,center,boats,launch,traffic,weather,lamps,wet,ocular,workshop,immersed=false,parts=0
 try{
  finish=await instrumentFinishes(environmentMaps,images,checkpoint)
  await checkpoint()
  sea=coastalWater(scene,renderer,environmentMaps)
  await checkpoint()
  terrain=await shoreIsland(scene,b,stone,coastalTexture(images.spruce),turf,scrub,environmentMaps,checkpoint)
  await checkpoint()
  base=campus(scene,b,environmentMaps,lit,images.optics,images.dock,images)
  await checkpoint()
  center=rotunda(scene,b,environmentMaps,images,lit)
  await checkpoint()
  boats=moorings(scene,b,lit,images,environmentMaps)
  await checkpoint()
  weather=coastalWeather(scene,environmentMaps)
  traffic=logistics(scene,b,images)
  await checkpoint()
  launch=surveyLaunch(scene,images.launch,environmentMaps)
  lamps=harbourLights(scene,images.ship,environmentMaps,images.buoy)
  await checkpoint()
  parts=b.seal()
  await checkpoint()
  const skip=new Set([terrain.detail,center.interior,base.exterior,boats.stage,terrain.land])
  for(const g of [base.exterior,center.interior,boats.stage,terrain.land,scene]){
   skip.delete(g);consolidate(g,skip);skip.add(g)
  }
 }catch(error){dispose();throw error}
 let lastLevel=-1,prevTime=-10,prevInside=null
 const focus=V(),p=V()
 const daytime=new T.Color(0xffe4bc),blue=new T.Color(0xb3ceff),haze=new T.Color(0xbed5e0),horizon=new T.Color(0x405581)
 const casting=new T.Raycaster(),hit=new T.Vector2()
 const reflectionSkip=[terrain.detail,center.interior,launch.drops,weather.layer]
 const facing=V()

 function pickTraffic(x,y){
  casting.setFromCamera(hit.set(x*2-1,1-y*2),camera)
  // Hull and gear use the same objects as rendering. Check the actual
  // foreground hit, so a boat on the far shore cannot be picked through a hall.
  const hits=casting.intersectObjects([images.scout,images.launch,images.rover,...traffic.towers,...center.carriers],true)
  if(!hits.length)return null
  const front=hits[0]
  if(front.distance>62){
   const stop=casting.far
   casting.far=front.distance-.2
   let blocked=false
   try{
    blocked=casting.intersectObjects([base.exterior,terrain.land,center.interior],true).some(i=>i.object.isMesh&&!i.object.material.transparent)
   }finally{casting.far=stop}
   if(blocked)return null
  }
  for(let node=front.object;node;node=node.parent){
   if(center.carriers.includes(node))return 'relay'
   if(node===images.launch)return 'launch'
   if(node===images.rover)return 'rover'
   if(node===images.scout)return 'scout'
   if(traffic.towers.includes(node))return 'wind:'+traffic.towers.indexOf(node)
  }
  return null
 }
 function pickGallery(x,y){
  casting.setFromCamera(hit.set(x*2-1,1-y*2),camera)
  return center.pick(casting)
 }
 function pickBuoy(x,y){
  casting.setFromCamera(hit.set(x*2-1,1-y*2),camera)
  return casting.intersectObject(images.buoy,true).some(i=>i.object.name!=='Harbour luminaires')
 }
 function pickSub(x,y){
  casting.setFromCamera(hit.set(x*2-1,1-y*2),camera)
  const first=casting.intersectObject(images.vehicle,true)[0]
  if(!first)return null
  const p=images.vehicle.worldToLocal(first.point)
  for(let node=first.object;node&&node!==images.vehicle;node=node.parent){
   if(/^(Jaw|Elbow|Shoulder)/.test(node.name))return 'hand'
   if(/^Rotor/.test(node.name))return 'screw'
   if(/^Cabin/.test(node.name))return 'dome'
  }
  if(p.z>2.24&&Math.hypot(p.x,p.y-.39)<1.14)return 'dome'
  if(p.z>2.29&&p.y<-.13&&Math.abs(p.x)>1.02)return 'hand'
  if(p.z< -1.988&&Math.abs(p.x)>1.12&&p.y>-.46)return 'screw'
  return null
 }
 const underwater=()=>wet??=submergedView(renderer,{ship:images.ship,reef:images.reef,stone,wind:sea.wind,fjord})
 function warmSea(){if(!wet)underwater().warm()}
 // Send the canvas and reflection variants to the driver together. The
 // browser remains free to repaint the landing or cancel between uploads.
 // Poll only while this scene still owns its WebGL resources.
 let primed=false
 async function prime(active,notify){
  if(primed||!active())return
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  renderer.shadowMap.enabled=true
  notify('正在准备光照与玻璃')
  await frame();if(!active())return
  const work=[],reflected=[]
  const collect=(root,mirror)=>{
   const show=mirror&&!reflectionSkip.includes(root)&&root.visible
   if(root.isMesh||root.isLine||root.isPoints||root.isSprite){
    work.push(root)
    if(show)reflected.push(root)
    return
   }
   for(const child of root.children)collect(child,show)
  }
  collect(scene,true)
  for(const [batch,offscreen]of [[work,false],[reflected,true]]){
   let since=performance.now()
   const entries=offscreen?batch.filter(mesh=>mesh!==sea.water):batch
   for(let first=0;first<entries.length;first+=24){
    if(!active())return
    classroomCompile(renderer,camera,scene,sea,entries,offscreen,first,Math.min(entries.length,first+24))
    if(performance.now()-since>8){
     await frame();since=performance.now()
    }
   }
  }
  if(!active())return
  const pending=new Set((renderer.info.programs||[]).filter(p=>p.isReady))
  const maps=new Set([fjord,stone,lab,sea.wind,turf,scrub,engineering,botany])
  scene.traverse(m=>{
   if(!m.material)return
   for(const k of ['map','normalMap','roughnessMap','alphaMap','bumpMap'])if(m.material[k])maps.add(m.material[k])
   const sky=m.material.uniforms
   if(sky?.daylight&&sky.afterdark&&sky.weather){
    for(const map of [sky.daylight,sky.afterdark,sky.weather])if(map.value?.isTexture)maps.add(map.value)
   }
  })
  notify('正在铺设海岸与展馆')
  let since=performance.now()
  for(const tex of maps){
   if(!active())return
   renderer.initTexture(tex)
   if(performance.now()-since>6){
    await frame();since=performance.now()
   }
  }
  if(!active())return
  notify('正在准备仪器表面')
  since=performance.now()
  for(const _ of warmBuffers(renderer,scene,()=>!active(),21)){
   if(performance.now()-since>8){
    await frame();since=performance.now()
   }
  }
  if(!active())return
  notify('正在校准水面反射')
  const until=performance.now()+3900
  while(pending.size&&performance.now()<until){
   await frame()
   if(!active())return
   for(const p of pending)if(!p.program||p.isReady())pending.delete(p)
  }
  // Resolve shader state before the first visible frame without blocking input.
  since=performance.now()
  for(const program of [...(renderer.info.programs||[])]){
   if(!active())return
   if(program.program&&program.isReady?.()){program.getUniforms();program.getAttributes()}
   if(performance.now()-since>7){await frame();since=performance.now()}
  }
  primed=true
 }
 function deskRoom(){
  return workshop??=laboratory(renderer,environment,fjord,stone)
 }
 function draw({pose,w,h,rig,gear,scope,desk,study,wave,watch,dt,time=0,spin=0,dusk=0,level=2,bias=0,vertical=0}){
  if(desk&&!desk.pending&&!desk.failed){
   prevTime=-10
   return deskRoom().draw({desk,dt,w,h,bias,vertical,level,dusk})
  }
  if(scope.active&&scope.viewer){
   ocular??=eyepiece(renderer,images.satellite)
   ocular.draw({scope,w,h,bias,vertical})
   return
  }
  environmentMaps.sky.value.set(watch.windX,watch.windZ,watch.sea,watch.cloud)
  environmentMaps.air.value.set(watch.driftX,watch.driftZ)
  boats.move(time,rig,gear,wave,watch)
  gear.submerged=underwaterCamera(gear.wet,immersed,gear.height)
  if(gear.submerged){
   underwater()
   if(!immersed)wet.reset()
   immersed=true
   wet.draw({time,dt,level,bias,vertical,dusk,w,h,gear})
   return
  }
  if(immersed){prevTime=-10;immersed=false}
  launch.move(watch,level)
  camera.position.fromArray(pose.eye)
  camera.fov=pose.fov
  camera.setViewOffset(w,h,bias,vertical,w,h)
  camera.lookAt(focus.fromArray(pose.look))
  camera.updateMatrixWorld()
  const inside=Math.hypot(camera.position.x,camera.position.z)<9.22&&camera.position.y<10
  const renew=level!==lastLevel||prevInside!==inside||time-prevTime>1.61||time<prevTime
  if(level!==lastLevel){
   const size=[1024,1536,2048][level]
   sun.shadow.mapSize.setScalar(size);sun.shadow.map?.setSize(size,size)
   lastLevel=level
  }
  // Shadows are cached for the stationary architecture. Water motion, radar,
  // door position, and the Earth's own rotation stay independent of that cache.
  renderer.shadowMap.enabled=true
  sun.color.copy(daytime).lerp(blue,dusk)
  sun.intensity=(3.45-3.07*dusk)*(1-.72*watch.cloud)
  scene.fog.density=.0026+.0028*watch.cloud+.0028*watch.snow
  diffuse.intensity=(.96-.618*dusk)*(1+.57*watch.cloud);rim.intensity=.939-.66*dusk
  scene.environmentIntensity=.72-.44*dusk
  scene.fog.color.copy(haze).lerp(horizon,dusk)
  lit.emissiveIntensity=1.11+2.07*dusk
  finish.update(dusk,camera.position);lamps(dusk)
  environmentMaps.t.value=time;environmentMaps.dusk.value=dusk
  terrain.move(time,level);center.move(time,camera,spin,study,dusk,watch.rover.z)
  traffic.move(watch,camera)
  weather.move(watch,h,level,inside)
  base.move(time,scope,watch)
  if(renew){
   renderer.shadowMap.needsUpdate=true
   prevTime=time;prevInside=inside
  }
  camera.getWorldDirection(facing)
  const eye=camera.position
  const axial=inside&&eye.z>2.88&&Math.abs(facing.x)<.27&&facing.z<-.85
  // Keep the macro model, controls and shadows live at every range where
  // they are visible. The rear of the island is opaque from the central aisle.
  boats.stage.visible=!axial
  terrain.detail.visible&&=!axial
  sea.reflect(camera,level,inside,reflectionSkip,rig,gear,wave)
  renderer.render(scene,camera)
 }
 function project(point,w,h){
  p.fromArray(point).project(camera)
  return [(p.x+1)*.5*w,(1-p.y)*.5*h,p.z>-1&&p.z<1]
 }
 function dispose(){
  workshop?.dispose()
  ocular?.dispose()
  if(wet)wet.dispose()
  else freeWorld(images.reef)
  center?.dispose();sea?.dispose();finish?.dispose();freeWorld(scene)
  fjord.dispose();stone.dispose();lab.dispose();turf.dispose();scrub.dispose();engineering.dispose();botany.dispose()
 }
 return {draw,parts,dispose,project,camera,pickTraffic,pickGallery,pickSub,pickBuoy,warmSea,prime,deskRoom,
  pickBottle:(x,y)=>immersed?wet.pick(x,y):-1}
}

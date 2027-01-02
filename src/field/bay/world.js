import * as T from 'three'
import {classroomCompile,classroomSlice} from './preparation.js'
import {presentationPass} from './prepare-buffers.js'
import {kit,freeWorld,V,part} from './kit.js'
import {acquireStudio} from '../../library/renderer-lease.js'
import {sites,visualFrame} from './course.js'
import {baySea,horizon} from './sea.js'
import {site} from './station.js'
import {fountain} from './jet.js'
import {harbour,tides} from './harbour.js'
import {diving,hydro} from './physics.js'
import {microscope,chemistry} from './specimens.js'

export function buildBay(onLost,images={}){
 const lease=acquireStudio('field-bay'),{renderer,environment}=lease
 const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.047,430)
 const clock={value:0},b=kit(),sun=new T.DirectionalLight(0xffe3bf,3.06)
 const equipment=part(scene)
 const target=V(),clip=new T.Matrix4(),volume=new T.Frustum()
 const bounds=[null,[-9.6,3.65,.5,5.87],[-2.77,3.5,0,4.65],[2.89,3.54,0,4.88],[9.5,3.48,0,5.15],[20.7,3.26,0,7.28],[0,2.2,27,16.2],[-20.7,3.38,0,7.8]]
  .map(p=>p&&new T.Sphere(V(...p.slice(0,3)),p[3]))
 let sea,closed=false,wind,building,machines,parts,shadowStamp=-10,prevOpen=-2
 // Separate spaces share the studio and its environment, never each other's draw pass.
 const rooms=new Map()
 function enter(index){
  if(rooms.has(index))return rooms.get(index)
  const space=new T.Scene()
  space.environment=environment
  const trip={scene:space}
  rooms.set(index,trip)
  trip.rig=sites[index].create(space,images)
  return trip
 }
 const lost=e=>{e.preventDefault();onLost()}
 const old={type:renderer.shadowMap.type,update:renderer.shadowMap.autoUpdate,exposure:renderer.toneMappingExposure}
 function dispose(){
  if(closed)return
  closed=true;canvas.removeEventListener('webglcontextlost',lost)
  initialization?.return();initialization=null
  for(const trip of rooms.values()){
   trip.rig?.dispose?.()
   freeWorld(trip.scene)
  }
  rooms.clear()
  sea?.dispose();freeWorld(scene)
  renderer.shadowMap.enabled=false;renderer.shadowMap.type=old.type;renderer.shadowMap.autoUpdate=old.update
  renderer.toneMappingExposure=old.exposure
  lease.release(true)
 }
 canvas.addEventListener('webglcontextlost',lost)
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.toneMappingExposure=.917
 // Split the older seven-bench scene into idle-time construction slices.
 // Direct visits drain the same generator. There can never be a second copy.
 let initialization=null,prepared=false,foreground=false,prepareLayouts=null,mirrorPending=false
 function* buildHarbour(){
  renderer.shadowMap.enabled=true
  scene.environment=environment;scene.environmentIntensity=.68;scene.environmentRotation.y=-.50
  scene.fog=new T.FogExp2(0xc0d9e7,.0119)
  sun.position.set(-26,26,7);sun.castShadow=true
  sun.shadow.mapSize.setScalar(2048);sun.shadow.normalBias=.022;sun.shadow.bias=-.00028
  Object.assign(sun.shadow.camera,{near:.45,far:95,left:-26,right:26,top:20,bottom:-20});sun.shadow.camera.updateProjectionMatrix()
  const rim=new T.DirectionalLight(0x9ccaff,.78);rim.position.set(3,7,-8)
  scene.add(sun,rim,new T.HemisphereLight(0xe4f3ff,0x7b99ae,.428))
  sea=baySea(scene,renderer,clock);yield
  wind=horizon(scene,b);yield
  building=site(scene,b);yield
  const benches=[null]
  for(const make of [()=>diving(equipment,b,clock),()=>hydro(equipment,b,clock),()=>microscope(equipment,b),
   ()=>chemistry(equipment,b),()=>fountain(equipment,b,clock),()=>harbour(scene,b),()=>tides(equipment,b,images)]){
   benches.push(make());yield
  }
  machines=benches
  parts=b.seal();yield
  // Prime the program cache for hidden cutaways too. Waiting on async
  // driver polling after a rapid close would race the released context.
  if(foreground)renderer.compile(scene,camera)
  else{
   const batches=[]
   scene.traverse(m=>{if(m.isMesh||m.isLine||m.isPoints)batches.push(m)})
   let start=performance.now()
   for(let first=0;first<batches.length;first+=20){
    classroomCompile(renderer,camera,scene,null,batches,false,first,Math.min(batches.length,first+20))
    if(!foreground&&performance.now()-start>=4){yield;start=performance.now()}
   }
  }
  yield
  const maps=new Set()
  scene.traverse(item=>{
   if(!item.isMesh)return
   for(const m of [item.material].flat())for(const name of ['map','normalMap','bumpMap','emissiveMap','roughnessMap']){
    const texture=m[name]
    if(texture?.image)maps.add(texture)
   }
  })
  for(const texture of maps){
   renderer.initTexture(texture)
   yield
  }
  if(!foreground)prepareLayouts=presentationPass(renderer,scene,camera)
  // The bay mirror shades into a linear render target. Its programs differ
  // from the canvas variants. Prime it before the first user-triggered draw.
  if(!foreground){
   const buffer=new T.WebGLRenderTarget(16,9)
   const work=[]
   // The mirror view never sees the seven bench assemblies or water itself.
   // Only compile the materials that will actually take part in this pass.
   for(const group of scene.children){
    if(group===equipment||group.renderOrder===900)continue
    group.traverse(item=>{
     if(item.isMesh||item.isLine||item.isPoints)work.push(item)
    })
   }
   let cursor=0
   try{
    while(cursor<work.length&&!foreground){
     const target=renderer.getRenderTarget()
     const saved=renderer.shadowMap.needsUpdate
     try{
      renderer.setRenderTarget(buffer)
      renderer.shadowMap.needsUpdate=false
      const start=performance.now()
      do{renderer.compile(work[cursor++],camera,scene)}
      while(cursor<work.length&&performance.now()-start<4)
     }finally{
      renderer.shadowMap.needsUpdate=saved
      renderer.setRenderTarget(target)
     }
     yield
    }
   }finally{buffer.dispose()}
   yield
   // This generator also advances from requestIdleCallback while an
   // instrument is paused. Queue the mirror here, but never clear or draw
   // anything from that idle callback.
   mirrorPending=!foreground
  }
 }
 function warmHarbour(){
  if(closed||prepared)return true
  if(!initialization)initialization=buildHarbour()
  const enabled=renderer.shadowMap.enabled
  try{
   renderer.shadowMap.enabled=true
   prepared=initialization.next().done
   if(prepared)initialization=null
   return prepared
  }finally{renderer.shadowMap.enabled=enabled}
 }
 function readyLayouts(){
  if(closed||foreground||!prepareLayouts&&!mirrorPending)return
  try{
   if(prepareLayouts){
    if(prepareLayouts())prepareLayouts=null
    return
   }
   // Reuse an ambient frame. A still scene can stay asleep indefinitely.
   mirrorPending=false
   const copy=camera.clone()
   copy.position.set(0,17,48);copy.lookAt(0,3,9);copy.updateMatrixWorld()
   const enabled=renderer.shadowMap.enabled
   try{
    renderer.shadowMap.enabled=true
    sea.reflect(copy,[equipment],true,1)
   }finally{renderer.shadowMap.enabled=enabled}
  }catch(error){
   prepareLayouts=null;mirrorPending=false
   console.warn('已跳过实验台预加载',String(error).slice(0,120))
  }
 }
 const classroomPrepared=new Set();
 const classroomKey=site=>sites[site].create?site:0;
 function warmed(site){return classroomPrepared.has(classroomKey(site))}
 async function prepareLab(site,active){
   if(warmed(site))return;
   const alive=()=>!closed&&active();
   const checkpoint=classroomSlice(alive);
   await checkpoint(true);
   if(!sites[site].create){
     while(!warmHarbour())await checkpoint();
   }else{
     const room=enter(site).scene;
     await checkpoint();
     const previous=renderer.shadowMap.enabled;
     try{renderer.shadowMap.enabled=false;renderer.compile(room,camera)}finally{renderer.shadowMap.enabled=previous}
     await checkpoint();
     const maps=new Set();
     room.traverse(node=>{if(!node.material)return;
       for(const mat of [node.material].flat()){
         for(const name of ['map','normalMap','alphaMap','bumpMap','emissiveMap','roughnessMap'])
           if(mat[name]?.image)maps.add(mat[name]);
         for(const uniform of Object.values(mat.uniforms||{})){
           const map=uniform?.value;
           if(map?.isTexture&&map.image&&!map.isRenderTargetTexture&&!map.isCubeTexture)maps.add(map);
         }
       }
     });
     for(const map of maps){await checkpoint();renderer.initTexture(map)}
   }
   // Do not synchronously wait for the driver to link the programs. Reuse
   // the same programs at draw time, leaving input and Escape responsive.
   const queued=new Set(renderer.info.programs||[]),limit=performance.now()+1200;
   while(queued.size&&performance.now()<limit){
     if(!alive())return;
     for(const program of queued){
       if(!program.program)queued.delete(program);
       else if(program.isReady()){
         program.getUniforms();program.getAttributes();queued.delete(program);await checkpoint();
       }
     }
     if(queued.size)await new Promise(next=>requestAnimationFrame(next));
   }
   if(alive())classroomPrepared.add(classroomKey(site));
 }
 function initBay(){
  prepareLayouts=null;mirrorPending=false
  foreground=true
  renderer.shadowMap.enabled=true
  while(!warmHarbour()){/* direct access can arrive mid-build */}
 }
 function resize(w,h,dpr){
  // A 1080p window and a 4K screen can hit the same pixel cap. Three still
  // needs the new ratio to map its logical viewport and scissor correctly.
  if(renderer.getPixelRatio()!==dpr||canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setDrawingBufferSize(w,h,dpr)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
 }
 // Change the rendered area inside the original multisample buffer. Reallocating
 // a screen-sized buffer mid-pan can block the GPU for an entire tenth of a second.
 function viewport(w,h,scale){
  const x=w*scale,y=h*scale
  renderer.setViewport(0,0,x,y)
  renderer.setScissor(0,0,x,y)
  renderer.setScissorTest(scale<1)
  canvas.style.transformOrigin='left bottom'
  canvas.style.transform=scale<1?'scale('+(1/scale)+')':''
 }
 let lastLevel=-1
 function lighting(level){
  const size=level===0?1024:level===1?1536:2048
  sun.shadow.mapSize.setScalar(size)
  sun.shadow.map?.setSize(size,size)
  lastLevel=level
 }
 function draw({w,h,pose,time,reveal,bias=0,vertical=0,frames,selected,reset=false,detail=true,dt=0,instant=reset,level=2}){
  if(closed)return
  clock.value=time
  camera.position.fromArray(pose.eye)
  camera.fov=pose.fov
  camera.setViewOffset(w,h,bias,vertical,w,h)
  camera.lookAt(target.fromArray(pose.focus));camera.updateMatrixWorld()
  if(sites[selected].create){
   renderer.shadowMap.enabled=false
   const trip=enter(selected)
   trip.rig.step(visualFrame(selected,frames[selected]),time,dt,instant,camera,level)
   renderer.render(trip.scene,camera)
   return
  }
  initBay()
  renderer.shadowMap.enabled=true
  volume.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const levelChanged=level!==lastLevel
  if(levelChanged)lighting(level)
  wind(time,level,camera);building.move(time,reveal)
  const shadow=levelChanged||reset||Math.abs(prevOpen-reveal)>(level===0?.31:.135)||
   (prevOpen!==reveal&&(reveal===1||reveal===0))||time-shadowStamp>(level===0?1.9:level===1?1.02:.69)
  for(let j=1;j<machines.length;j++){
   const rig=machines[j]
   const visible=selected===j||volume.intersectsSphere(bounds[j])
   // Keep the off-screen casters in the shared shadow pass. The two
   // articulated models finish retracting even after their station is left.
   rig.root.visible=visible||shadow||j===6&&detail&&level>0
   if(rig.root.visible||j===1||j===3)rig.step(frames[j],time,selected===j,dt,instant)
  }
  if(shadow){
   renderer.shadowMap.needsUpdate=true;shadowStamp=time;prevOpen=reveal
  }
  if(detail||reset||levelChanged)sea.reflect(camera,[equipment],reset||levelChanged,level)
  renderer.render(scene,camera)
 }
 // Some drivers defer creating a pipeline until its first draw. Exercise
 // the inspection layers on a tiny, detached backbuffer before the tour.
 function prime(frames,initial=0,level=2){
  if(closed)return
  resize(64,36,1)
  if(sites[initial].create){
   // The dashed normal uses instancing and its own shader. A dry pass
   // prevents a first-use pipeline stall at the air/water boundary.
   const primeView=(values)=>draw({w:64,h:36,pose:sites[initial].pose(values[initial]),time:0,
    frames:values,selected:initial,reset:true,level})
   // Both the reef ray diagram and the molecular room use materials
   // absent from their exterior views. Prepare them before the camera cut.
   if(initial===8||initial===14){
    const side=frames.slice()
    side[initial]={...frames[initial],mode:initial===8?1:3}
    primeView(side)
   }
   primeView(frames)
   return
  }
  initBay()
  lighting(level)
  wind(0,level,camera)
  camera.position.set(0,19,76);camera.fov=59
  camera.lookAt(0,3,11);camera.updateProjectionMatrix()
  // Touch cases which use a distinct GPU vertex layout or blend state.
  for(let j=1;j<machines.length;j++)machines[j].step({...frames[j],mode:j===1?3:1},0,true,0,true)
  const hidden=[],culled=[]
  scene.traverse(obj=>{
   if(!obj.visible){hidden.push(obj);obj.visible=true}
   if(obj.isMesh&&obj.frustumCulled){culled.push(obj);obj.frustumCulled=false}
  })
  try{
   // Reflections use linear output while the canvas uses sRGB. Drivers
   // compile those as distinct programs, even for the very same mesh.
   camera.updateMatrixWorld()
   sea.reflect(camera,[equipment],true,level)
   renderer.render(scene,camera)
  }finally{
   for(const obj of culled)obj.frustumCulled=true
   for(const obj of hidden)obj.visible=false
   for(let j=1;j<machines.length;j++)machines[j].step(frames[j],0,false,0,true)
  }
 }
 return {canvas,draw,dispose,resize,viewport,prime,camera,scene,warmHarbour,readyLayouts,prepareLab,warmed,studio:{renderer,environment},get parts(){return parts??rooms.size},
  stats:()=>({...renderer.info.render,...renderer.info.memory})}
}

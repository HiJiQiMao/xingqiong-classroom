import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sites} from '../src/field/bay/course.js'
import {centers,mainViews,stationFor,cableState,voyage,airlock,islandHeight,viewpoints,sightLine} from '../src/field/bay/coast/plan.js'
import {macroFocus,inspections} from '../src/field/bay/coast/closeup.js'
import {seaGauge,wetLens,underwaterCamera} from '../src/field/bay/coast/plan.js'
import {stationCamera} from '../src/field/bay/coast/camera.js'
import {seaHeight} from '../src/field/bay/coast/fjord.js'
import {renderBudget,preferenceKey} from '../src/field/bay/quality.js'

test('海岸基地 · 六个研究中心各有自己的实验，按原编号覆盖全部十四站',()=>{
 const ids=centers.flatMap(c=>c.sites)
 assert.equal(centers.length,6)
 assert.equal(new Set(ids).size,ids.length)
 assert.deepEqual(ids.slice().sort((a,b)=>a-b),sites.slice(1).map((_,i)=>i+1))
 for(const c of centers)for(const i of c.sites)assert.equal(stationFor(i).id,c.id)
 for(const [id,duration] of voyage){assert.ok(viewpoints[id]);assert.ok(duration>2)}
 assert.ok(centers.every(c=>voyage.some(([id])=>id===c.id)))
})
test('海岸基地 · 栈桥和船坞没有岩床穿插，进门之前门扇已避开镜头',()=>{
 for(let z=10;z<39;z+=.18)for(let x=-2.93;x<3;x+=.22)assert.ok(islandHeight(x,z)<3.48)
 for(let x=-35.5;x<-25.4;x+=.2)for(let z=-2.56;z<10;z+=.16)assert.ok(islandHeight(x,z)<1.25)
 const camera=stationCamera(false)
 camera.navigate('pier',0)
 camera.frame(0,1.77)
 camera.navigate('hall',2)
 let through=false
 for(let j=0;j<140;j++){
  const {pose}=camera.frame(1/60,1.77)
  if(Math.abs(pose.eye[2]-9.7)<.4){through=true;assert.ok(airlock(pose.eye[2])>.97)}
 }
 assert.equal(through,true)
})
test('海岸基地 · 各视角移动、横竖屏切换、近距缩放和减弱动画不生成非法相机坐标',()=>{
 for(const reduced of [true,false]){
  const cam=stationCamera(reduced)
  for(const view of [...mainViews,...Object.values(viewpoints)]){
   cam.navigate(view.id,.88)
   for(const aspect of [16/9,9/16,2.31,.37]){
    for(const zoom of [1,.49,13,1.1]){
     cam.orbit(-.42,.44,zoom)
     const {pose}=cam.frame(.24,aspect,{bias:124,vertical:48})
     assert.ok([...pose.eye,...pose.look,pose.fov].every(Number.isFinite))
     assert.ok(pose.eye[1]>.4,view.id)
     assert.ok(pose.fov>=22&&pose.fov<=91)
    }
   }
   cam.center()
   const last=cam.frame(1,16/9)
   assert.ok(last.pose.eye.every((v,i)=>Math.abs(v-view.eye[i])<.02),view.id)
  }
 }
})
test('海岸基地 · 放缆、采水器底环和海面读数保留各自的基准',()=>{
 assert.equal(cableState(-1).cable,1.6)
 assert.equal(cableState(2).cable,7)
 assert.ok(cableState(0).base>2.4)
 assert.ok(cableState(1).shackle<0)
 let previous=Infinity
 for(let i=0;i<=100;i++){
  const {base,shackle,cable}=cableState(i/100)
  assert.ok(Math.abs(shackle-base-1.95)<1e-7)
  assert.ok(Math.abs(cable+shackle-6.031)<1e-7)
  assert.ok(previous>base);previous=base
  assert.ok(Math.abs(seaHeight(36,-11.6,i))<=.115)
 }
})
test('海岸基地 · 十三套 Blender 模型均可离线读取，动作节点及材质均独立',()=>{
 const parts={'sub':['Cabin','CabinNeedle','PressureHull','ElbowPort','ShoulderStarboard','JawPortOuter','JawStarboardInner','RotorStarboard','RotorPort'],'ship':['SweepRadar','SampleLine','WaterSampler','Keelwork'],'optics':['RoofShutter','AzimuthRing','OpticalTube'],'dock':['PressureHull'],'reef':['PressureHull','Herring'],
  buoy:['PressureHull','WindCups','Weathercock'],landing:['PressureHull'],atlas:['PressureHull','AtlasConsole'],studio:['PressureHull','Benchtop'],
  alternator:['PressureHull','Flywheel','Armature','GaugeNeedle','LoadSwitch'],
  vessel:['PressureHull','BathCover','Impeller'],relief:['PressureHull','Relief','Forest','Rotor','Vane'],
  microscope:['PressureHull','Nosepiece','FocusWheel','Stage','Eyepieces']}
 assert.equal(Object.keys(parts).length,13)
 for(const [model,ids] of Object.entries(parts)){
  const data=readFileSync('public/covers/coast-'+model+'.glb')
  assert.equal(data.readUInt32LE(0),0x46546c67)
  assert.equal(data.readUInt32LE(4),2)
  assert.equal(data.readUInt32LE(8),data.length)
  const gltf=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
  const names=gltf.nodes.map(n=>n.name)
  assert.ok(gltf.meshes.every(m=>m.primitives.every(p=>Number.isInteger(p.attributes.COLOR_0))),model+' needs baked occlusion')
  assert.ok(ids.every(key=>names.includes(key)))
  assert.ok(gltf.materials.length>=10)
  assert.ok(gltf.buffers.every(v=>!v.uri))
  assert.ok(!gltf.images?.some(i=>i.uri))
  assert.equal(!!gltf.extensionsRequired?.includes('KHR_draco_mesh_compression'),false)
 }
})
test('海岸基地 · 独立测定环境渲染预算，保持旧实验画质档案',()=>{
 const mem=new Map(),storage={getItem:key=>mem.get(key),setItem:(key,v)=>mem.set(key,v)}
 const a=renderBudget(storage)
 a.resize(1920,1080,1)
 a.scene(15)
 for(let i=0;i<48;i++)a.scale(53,true)
 a.save()
 assert.ok(JSON.parse(mem.get(preferenceKey)).levels.room15.pressure>0)
 const b=renderBudget(storage)
 b.resize(1920,1080,1);b.scene(15)
 assert.ok(b.calibrated)
 b.scene(14);assert.equal(b.calibrated,false)
})

test('天文观测中心 · 转台绕竖轴旋转，不改变镜筒高度角',()=>{
 for(const e of [10,16,32,45,57,60]){
  for(const a of [-48,-20,0,12,35,48]){
   const dir=sightLine(e,a)
   assert.ok(Math.abs(Math.hypot(dir.x,dir.y,dir.z)-1)<1e-10)
   assert.ok(Math.abs(Math.asin(dir.y)*180/Math.PI-e)<1e-8)
   assert.ok(Math.abs(Math.atan2(dir.x,dir.z)*180/Math.PI-a)<1e-8)
  }
 }
})


test('科考船 · 水下镜头与船尾使用同一水面基准，静水压强只由底环吃水决定',()=>{
 assert.equal(seaGauge(1.6),0)
 assert.equal(seaGauge(0),0)
 assert.ok(Math.abs(seaGauge(-1)-10.045)<1e-8)
 assert.ok(Math.abs(seaGauge(-2)-2*seaGauge(-1))<1e-8)
 const initial=wetLens(),edited=wetLens()
 edited.zoom*=2
 assert.equal(initial.zoom,1)
 const {cable,base}=cableState(1)
 assert.ok(Math.abs(base+2.919)<1e-6)
 assert.ok(seaGauge(base)<seaGauge(-cable))
})
test('XQ-02 · 三种局部近看与整艇共用升降吊架，镜头可中途切换和复位',()=>{
 const base=viewpoints.sub
 for(const reduced of [true,false]){
  for(const aspect of [.57,1.32,2.32]){
   const rig={yaw:6.24,lift:.08},cam=macroFocus(rig,reduced)
   const step=()=>cam.frame(base,1/60,aspect)
   assert.equal(step(),base)
   for(const {key}of inspections.slice(1)){
    cam.select(key)
    assert.equal(cam.current,key)
    assert.ok(rig.lift>=.7)
    assert.equal(cam.moving,!reduced)
    for(let i=0;i<50;i++){
     const {eye,look,fov}=step()
     assert.ok([...eye,...look,fov].every(Number.isFinite))
     assert.ok(fov>=16&&fov<=88)
     assert.ok(eye[1]>.12)
    }
    assert.equal(cam.moving,false)
    assert.ok(cam.orbit(.5,.19,1.38))
    assert.notEqual(step(),base)
   }
   cam.select('hand');step();cam.select('wide')
   for(let i=0;i<53;i++)step()
   assert.equal(step(),base)
   assert.equal(cam.orbit(.29,.16,1),false)
   cam.clear()
   assert.equal(rig.yaw,0)
   assert.equal(cam.current,'wide')
  }
 }
})

test('船尾跟拍 · 水线附近保持上一机位，完全回收时返回甲板',()=>{
 assert.equal(underwaterCamera(false,true,-2),false)
 assert.equal(underwaterCamera(true,false,.87),false)
 assert.equal(underwaterCamera(true,false,-.111),false)
 assert.equal(underwaterCamera(true,false,-.41),true)
 assert.equal(underwaterCamera(true,true,-.111),true)
 assert.equal(underwaterCamera(true,true,.2),false)
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {approachPose,length} from '../src/field/bay/coast/stroll.js'
import {viewpoints,airlock,portal} from '../src/field/bay/coast/plan.js'
import {dayText,labelLat,sunlight,toSun,observation,obliquity,observerNormal,withClock,minuteAt,markStation,faceStation} from '../src/field/bay/coast/solar.js'
import {dialState,shadowAt} from '../src/field/bay/coast/gnomon.js'
import {setLatitude,adjustSun} from '../src/field/bay/coast/sundial.js'
import {macroFocus} from '../src/field/bay/coast/closeup.js'
import {stationCamera} from '../src/field/bay/coast/camera.js'
const eq=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b)
test('栈桥 · 头部转动与行进位置分离，路线接入大厅坐标',()=>{
 for(const [end,view] of [[0,'pier'],[1,'hall']]){
  const p=approachPose(end,0,0,1,16/9)
  for(const key of ['eye','look'])p[key].forEach((v,i)=>eq(v,viewpoints[view][key][i]))
  eq(p.fov,viewpoints[view].fov)
 }
 let doorway=0
 for(let j=0;j<=1000;j++){
  const f=j/1000
  const {eye:[x,y,z],look,fov}=approachPose(f,Math.sin(j)*1.8,.27*Math.cos(j),1,.41,true)
  eq(z,viewpoints.pier.eye[2]-f*length)
  assert.ok(Math.abs(x)<.04&&y>5.2&&y<5.7)
  if(Math.abs(z-portal.z)<.4){assert.ok(airlock(z)>.99);doorway++}
  assert.ok(look.every(Number.isFinite)&&fov>=22&&fov<=91)
 }
 assert.ok(doorway>20)
})
test('球面演示 · 半球换位、分至日、极昼和极夜均遵循同一光照几何',()=>{
 for(let lat=-89;lat<=89;lat++){
  const summer=sunlight(lat,1),winter=sunlight(lat,2)
  eq(sunlight(lat,0).day,12);eq(summer.day+winter.day,24)
  eq(sunlight(-lat,1).day,winter.day)
  eq(summer.day+summer.night,24)
  if(Math.abs(lat)>66.56)assert.equal(summer.polar,lat>0?'极昼':'极夜')
 }
 eq(sunlight(40,1).noon,73.44)
 assert.equal(dayText(sunlight(40,1).day),'14 时 51 分')
 assert.equal(dayText(24),'24 时 00 分')
 assert.equal(labelLat(-0),'赤道')
})
test('地球仪 · 球面着色与读数方向一致，自转不改变昼长',()=>{
 const rad=Math.PI/180
 for(let i=0;i<3;i++){
  for(const lat of [-82,-66,-40,0,24,66,81]){
   let sample=0
   for(let n=0;n<1440;n++){
    const angle=(n+.5)*Math.PI/720
    const [x,y,z]=toSun(angle,i)
    eq(Math.hypot(x,y,z),1)
    eq(y,Math.sin([0,obliquity,-obliquity][i]*rad))
    eq(-x*Math.sin(angle)+z*Math.cos(angle),0)
    if(x*Math.cos(lat*rad)+y*Math.sin(lat*rad)>0)sample++
   }
   eq(sunlight(lat,i).day,sample/60,1/60)
  }
 }
})
test('地球仪 · 触控拾取在纬线区间内，切换辅助线保留节气',()=>{
 const state=observation()
 setLatitude(state,95);assert.equal(state.lat,89)
 setLatitude(state,NaN);assert.equal(state.lat,89)
 adjustSun(state,{season:'2'});adjustSun(state,{sol:'reverse'})
 assert.equal(state.lat,-89)
 adjustSun(state,{sol:'grid'});assert.equal(state.grid,false)
 assert.equal(state.season,2)
})
test('科考站 · 窄屏展开仪器面板后，双桨和水线不被画面边缘裁掉',()=>{
 for(const [w,h,offset]of [[390,844,199],[360,780,187],[412,915,219]]){
  const available=h-2*offset,aspect=w/available
  const rig={yaw:0,lift:.86},lens=stationCamera(true)
  const macro=macroFocus(rig,true)
  lens.navigate('sub',0,true);macro.select('screw')
  const wide=lens.frame(0,aspect,{height:h,vertical:offset})
  const pose=macro.frame(wide.pose,0,aspect,h/available)
  const distance=Math.hypot(...pose.eye.map((a,i)=>a-pose.look[i]))
  const widthAtFocus=distance*2*Math.tan(pose.fov*Math.PI/360)*w/h
  assert.ok(widthAtFocus>4.8)
  lens.navigate('sampler',0,true)
  assert.ok(lens.frame(0,aspect,{height:h,vertical:offset}).vertical>offset+19)
 }
})
test('Blender · 栈桥与展厅使用内置有法线和遮蔽色的装配件，不依赖外部纹理',()=>{
 for(const [key,assembly] of [['landing',['PressureHull']],['atlas',['PressureHull','AtlasConsole','SolarBench','Gnomon200','GnomonSleeve','GnomonSocket','AtriumBay','AtriumPortal']]]){
  const bytes=readFileSync(new URL('../public/covers/coast-'+key+'.glb',import.meta.url))
  assert.equal(bytes.readUInt32LE(0),0x46546c67)
  assert.equal(bytes.readUInt32LE(8),bytes.length)
  const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
  assert.ok((json.buffers??[]).every(f=>!f.uri))
  assert.ok(!(json.images??[]).length)
  for(const name of assembly)assert.ok(json.nodes.some(n=>n.name===name),name)
  for(const m of json.meshes)for(const p of m.primitives){
   assert.ok(p.attributes.NORMAL!=null&&p.attributes.COLOR_0!=null)
  }
  assert.ok(!json.nodes.some(n=>n.name.startsWith('Reference Earth')))
 }
})
test('日照联动 · 经纬点、球面明暗与测影台太阳高度一致',()=>{
 for(const lat of [-89,-66,-48,-2,0,28,45,78,89]){
  for(const season of [0,1,2])for(const a of [-Math.PI,0,.385,5.718,16.27]){
   const point=observerNormal(lat,a)
   eq(Math.hypot(...point),1)
   for(let t=0;t<=1440;t+=6){
    const solar=withClock(a,t)
    const vec=toSun(solar,season)
    const cos=vec.reduce((total,v,i)=>total+v*point[i],0)
    const shadow=shadowAt(lat,season,t)
    eq(cos,shadow.up)
    if(t>0&&t<1440)assert.equal(minuteAt(a+4*Math.PI,solar),t)
   }
  }
 }
})
test('地球仪 · 点选另一个经线会改变当地太阳时，照明方向保持不变',()=>{
 const s={...observation(),dial:dialState(),spinAngle:.91}
 faceStation(s)
 const meridian=s.meridian
 eq(meridian,s.spinAngle+Math.PI/2)
 const a=withClock(meridian,720)
 markStation(s,{meridian:meridian+Math.PI/2,angle:0})
 assert.equal(s.dial.minute,360)
 eq(withClock(s.meridian,s.dial.minute),a)
 adjustSun(s,{sol:'pin'})
 assert.equal(s.meridian,null)
 markStation(s,{meridian:-Math.PI/2,angle:0})
 assert.equal(s.dial.minute,1080)
})

test('测影联动 · 对准观测点时平滑越过挑檐，复位后回到原始视角',()=>{
 for(const [w,h,bias,vertical] of [[1280,720,157,0],[390,844,0,222]]){
  const settings={height:h,bias,vertical}
  const aspect=(w-2*bias)/(h-2*vertical)
  const lens=stationCamera(false)
  lens.navigate('hall',0,true)
  const start=lens.frame(1/60,aspect,settings)
  const diameter=p=>1/Math.sqrt(Math.hypot(p.eye[0],p.eye[1]-7.095,p.eye[2]+.91)**2-2.34**2)/Math.tan(p.fov*Math.PI/360)
  lens.aimPoint(Math.PI/2+.72,0)
  for(const station of [-89,0,45,89,null]){
   let state
   for(let i=0;i<112;i++){
    state=lens.frame(1/60,aspect,{...settings,station})
    const [x,y,z]=state.pose.eye
    assert.ok(y>4.35&&y<11.2)
    if(y>6.32&&y<7.5)assert.ok(Math.hypot(x,z)<6.56)
    eq(diameter(state.pose),diameter(start.pose),.00001)
   }
   assert.ok(state.settled)
   eq(state.spin,.72)
   if(station===null)assert.deepEqual(state.pose,start.pose)
  }
 }
})
test('球面定位 · 越过经线接缝取近路，手指接管后不再自动旋转',()=>{
 const lens=stationCamera(false)
 lens.navigate('hall',0,true)
 const step=()=>lens.frame(.016,16/9,{station:20})
 step();lens.aimPoint(-Math.PI*1.5+.24,0)
 const turned=step().spin
 assert.ok(turned>0&&turned<.24)
 lens.orbit(.4,0,1,true)
 for(let n=0;n<92;n++)eq(step().spin,turned-.4*1.43)
})

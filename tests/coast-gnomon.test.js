import test from 'node:test'
import assert from 'node:assert/strict'
import {stationCamera} from '../src/field/bay/coast/camera.js'
import {observation} from '../src/field/bay/coast/solar.js'
import {gnomonHeight,shadowAt,sunPoint,dialState,benchPose,tickSweep,changeHour,recordShadow,timeWindow,toggleSweep,clockText,benchView,restoreBench} from '../src/field/bay/coast/gnomon.js'
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b)
const result=()=>({...observation(),open:true,dial:{...dialState(),active:true}})
test('展厅 · 只转头不升降，转地球与环视独立，复位后居中',()=>{
 for(const [w,h,rise]of [[1280,720,0],[390,844,248],[360,780,216]]){
  const c=stationCamera(true);c.navigate('hall')
  const sample=()=>c.frame(.016,w/h,{height:h,vertical:rise})
  const base=sample()
  c.orbit(.38,0,1,true)
  assert.notEqual(sample().spin,0)
  assert.deepEqual(sample().pose,base.pose)
  const before=sample()
  for(const [dx,dy]of [[1,1],[-4,-4],[5,6]]){
   c.orbit(dx,dy,1,false)
   assert.equal(sample().spin,before.spin)
   assert.deepEqual(sample().pose.eye,base.pose.eye)
   assert.notDeepEqual(sample().pose.look,base.pose.look)
  }
  c.faceExhibit()
  assert.deepEqual(sample().pose,base.pose)
  c.center();assert.equal(sample().spin,0)
 }
})
test('测影 · 春分正午北纬 45° 影长等于杆高，南北对称，直射无方向',()=>{
 const north=shadowAt(45,0,720),south=shadowAt(-45,0,720)
 close(north.length,gnomonHeight);close(north.bearing,0)
 close(south.length,north.length);close(south.bearing,180)
 const overhead=shadowAt(0,0,720)
 assert.equal(overhead.direction,'');close(overhead.length,0)
 assert.equal(overhead.bearing,null);assert.equal(overhead.overhead,true)
 for(const m of [0,360,1080,1440])assert.equal(shadowAt(0,0,m).length,null)
 assert.ok(shadowAt(45,0,364).beyond)
})
test('测影 · 逐个纬度核对光线长度、日出日落、昼长与投影交点',()=>{
 for(let lat=-89;lat<=89;lat++)for(const season of [0,1,2]){
  const [rise,set]=timeWindow({lat,season})
  if(set!==rise&&rise>0){close(sunPoint(lat,season,rise).up,0);close(sunPoint(lat,season,set).up,0)}
  for(let m=0;m<1440;m+=15){
   const s=shadowAt(lat,season,m)
   close(Math.hypot(s.east,s.north,s.up),1)
   assert.ok([s.x,s.z,s.altitude].every(Number.isFinite))
   if(set-rise===1440||m>rise+1e-6&&m<set-1e-6)assert.ok(s.lit)
   if(!s.lit){assert.equal(s.length,null);continue}
   close(s.x*s.up,-gnomonHeight*s.east)
   close(s.z*s.up,gnomonHeight*s.north)
   close(s.length,Math.hypot(s.x,s.z))
   close(s.length,shadowAt(lat,season,1440-m).length,1e-6)
   if(m<720)assert.ok(s.x<=1e-9);else assert.ok(s.x>=-1e-9)
  }
 }
})
test('测影 · 留影独立于当前季节，暂停停绘，极昼和极夜都能结束',()=>{
 const s=result(),d=s.dial
 recordShadow(s)
 assert.equal(d.pin.lat,40)
 const old={...d.pin}
 s.lat=-55;s.season=2;changeHour(s,540)
 assert.deepEqual(d.pin,old)
 toggleSweep(s);assert.ok(d.playing);tickSweep(s,.5)
 assert.ok(d.minute>540)
 changeHour(s,750);assert.equal(tickSweep(s,.5),false)
 assert.equal(d.minute,750)
 recordShadow(s);assert.equal(d.pin,null)
 s.lat=85;toggleSweep(s);assert.equal(d.playing,false)
 s.season=1;toggleSweep(s);tickSweep(s,19)
 assert.equal(d.playing,false);assert.equal(clockText(d.minute),'24:00')
 assert.equal(tickSweep(s,2),false)
})
test('测影 · 避开二楼平台并在透视俯视切换时保持稳定',()=>{
 const d=dialState()
 for(const [w,h,x,y]of [[1280,720,153,0],[390,844,0,251],[667,375,126,0]]){
  for(let i=0;i<=42;i++){
   benchView(d,.25,Math.sin(i),1+.1*Math.cos(i))
   d.overhead=i%4===0
   const {eye,look,fov}=benchPose(d,w,h,x,y)
   assert.ok([...eye,...look,fov].every(Number.isFinite))
   assert.ok(eye[1]<6.64&&eye[1]>4.57)
   assert.ok(Math.hypot(eye[0]-look[0],eye[2]-look[2])>.0001)
  }
 }
 restoreBench(d);assert.equal(d.tilt,dialState().tilt)
})

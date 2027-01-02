import test from 'node:test'
import assert from 'node:assert/strict'
import {viewpoints} from '../src/field/bay/coast/plan.js'
import {approachBay,debutDuration} from '../src/field/bay/coast/arrival.js'
import {advanceWatch,circuit,crank,createWatch,equilibrate,flightTrack,launchPose,launchTrack,relayDeck,relayRadius,relayTrack,setSpeed,setWatch,shuttleTrack,windPark} from '../src/field/bay/coast/tidewatch.js'
import {newTrack,boardTrack,trackPose,advanceTrack,swingTrack,trackFrame,tracks} from '../src/field/bay/coast/tracking.js'
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol,a+' ≠ '+b+' ± '+tol)
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))

test('海湾时钟可冻结，低帧率与高刷新屏得到相同的运动趋势',()=>{
 const w=createWatch(),rest=structuredClone(w)
 for(const dt of [0,-1,Number.NaN,Infinity])advanceWatch(w,dt)
 assert.deepEqual(w,rest)
 const simulate=fps=>{
  const s=createWatch()
  for(let k=0;k<fps*42;k++)advanceWatch(s,1/fps)
  return s
 }
 const a=simulate(16),b=simulate(120)
 near(a.t,42);near(b.t,42)
 for(const key of ['wind','spin','angle','sea','cable','shaft','stirAngle'])near(a[key],b[key],.025)
 near(a.launch.x,b.launch.x,.16);near(a.rover.z,b.rover.z)
})

test('调风后风机有惯性，强风收缆，海面晚于风速平静，风向平滑越过正北',()=>{
 const w=createWatch()
 setSpeed(w,1);equilibrate(w)
 assert.equal(w.setpoint,2);assert.equal(w.output,0)
 setSpeed(w,17);advanceWatch(w,.55)
 assert.ok(w.wind>w.spin&&w.spin>2&&w.wind<14)
 assert.ok(w.sea<.1)
 advanceWatch(w,11)
 assert.ok(w.hoisting&&w.output===1&&w.sea>.9)
 near(w.cable,.058)
 setWatch(w,'east');advanceWatch(w,.4);assert.ok(w.windX>0)
 advanceWatch(w,5);assert.ok(w.windX<0)
 setSpeed(w,2);advanceWatch(w,2)
 assert.ok(w.wind<5&&w.sea>.52&&!w.hoisting)
 advanceWatch(w,16);assert.ok(w.sea<.015&&w.cable>.5)
 const p=w.angle,t=w.t
 setWatch(w,'snow');equilibrate(w)
 assert.equal(w.snow,1);near(w.angle,p);near(w.t,t)
 setWatch(w,'west');setWatch(w,'calm');equilibrate(w)
 assert.equal(w.snow,0);assert.ok(w.windX>0)
})

test('曲柄销与两个十字头的销距恒定，各端活塞行程 0.9 米',()=>{
 for(let i=0;i<=720;i++){
  const {x,y,dx,angle}=crank(i*Math.PI/360)
  near(Math.hypot(x,y),.45)
  near(Math.hypot(dx,y),2.17)
  near(2.17*Math.sin(angle)+y,0)
  near(2.17*Math.cos(angle),dx)
 }
 near(crank(0).x-crank(Math.PI).x,.9)
})

test('测量艇航向与轨迹相切，巡检机、样本车和船体始终在作业范围内',()=>{
 const w=createWatch()
 let prior=null
 for(let i=0;i<2400;i++){
  const p=launchTrack(i*Math.PI/1200)
  near((p.x/circuit.x)**2+(p.z/circuit.z)**2,1)
  near(Math.hypot(p.dx,p.dz),1)
  near(p.x*p.dx/circuit.x**2+p.z*p.dz/circuit.z**2,0)
  const t=i*.05,flight=flightTrack(t),s=shuttleTrack(t)
  assert.ok(flight.y>11&&flight.z>12)
  assert.ok(s.z>=11.98-1e-6&&s.z<=36.82+1e-6&&s.x>0)
  if(prior)assert.ok(Math.abs(prior.z-s.z)<.14)
  prior=s
  advanceWatch(w,.05)
  const pose=launchPose(w)
  assert.ok(Math.abs(pose.y)<.55&&Math.abs(pose.pitch)<.23&&Math.abs(pose.roll)<.31)
  assert.ok(w.cable>=.058-1e-6&&w.cable<=.823+1e-6)
 }
})

test('环线转运先停车后降下，升回安全高度才开动，落座误差小于两毫米',()=>{
 const {rail,floor,guide,carrier,saddle,stroke}=relayDeck
 const clearance=rail-carrier-(floor+guide)
 assert.ok(clearance>.1)
 near(rail-carrier-stroke,floor+saddle,.002)
 assert.ok(relayRadius+.51<9.7&&relayRadius-.51>6.9)
 let last=relayTrack(0)
 for(let k=1;k<=4200;k++){
  const next=relayTrack(k*.01)
  if(next.drop>0||last.drop>0)near(next.angle,last.angle)
  if(next.contact>.96)assert.ok(next.drop>.51)
  if(next.drop>0)near(Math.cos(next.angle*6),-1)
  assert.ok(next.drop>=0&&next.drop<=stroke)
  last=next
 }
 near(Math.cos(last.angle),Math.cos(relayTrack(0).angle))
})

test('开场横竖屏都能平稳回到自由机位，八个跟拍机位的变焦和退出连续',()=>{
 const w=createWatch(),s=newTrack()
 assert.equal(tracks.length,8);assert.equal(new Set(tracks.map(v=>v[0])).size,tracks.length)
 for(const aspect of [390/844,1,1366/768,844/390]){
  const base=viewpoints.bay
  let prev=approachBay(0,aspect,base)
  for(let i=1;i<debutDuration*60;i++){
   const q=approachBay(i/60,aspect,base)
   assert.ok(q.fov>20&&q.fov<=91)
   assert.ok(dist(q.eye,prev.eye)<1.3)
   prev=q
  }
  assert.equal(approachBay(debutDuration,aspect,base),base)
  for(const [id]of tracks){
   boardTrack(s,id,true,base)
   for(const v of [-1,1]){
    swingTrack(s,v*5,v*5,v<0?.1:9)
    assert.equal(s.auto,false)
    for(let i=0;i<7;i++){
     advanceWatch(w,1)
     const shot=trackPose(s,w,aspect)
     assert.ok([...shot.eye,...shot.look,shot.fov].every(Number.isFinite))
     assert.ok(shot.fov>=17&&shot.fov<=87&&dist(shot.eye,shot.look)>2.5)
    }
   }
   boardTrack(s,'',false,base)
   const shot={pose:prev,settled:true}
   trackFrame(shot,s,w,aspect)
   assert.equal(shot.pose,base)
   advanceTrack(s,.5,0,base,false)
   assert.equal(s.from,null)
  }
 }
})

test('点选任一海上风机均对准对应坐标，锁定机位时仍保留船艇和转子的运转',()=>{
 const w=createWatch(),s=newTrack()
 for(const [i,[x,z]] of windPark.entries()){
  boardTrack(s,'wind:'+i,true,null)
  const q=trackPose(s,w,1.77)
  assert.ok(Math.hypot(q.look[0]-x,q.look[2]-z)<1)
 }
 boardTrack(s,'launch',true)
 advanceTrack(s,.3,0,null,false)
 assert.equal(s.elapsed,0)
 advanceTrack(s,.3,8.91,null,false)
 assert.equal(tracks[s.index][0],'scout')
 swingTrack(s,0,0,1.13)
 const index=s.index
 advanceTrack(s,15,15,null,false)
 assert.equal(s.index,index)
})

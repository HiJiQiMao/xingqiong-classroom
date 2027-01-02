import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {challenges} from '../src/field/bay/challenges.js'
import {cyclePoint} from '../src/field/bay/watercycle.js'
import {enginePin} from '../src/field/bay/engine.js'
import {renderBudget,preferenceKey} from '../src/field/bay/quality.js'
import {autoFrame,director,itinerary,fullDuration,order} from '../src/field/bay/motion.js'
import {viewAt,sites,framing} from '../src/field/bay/course.js'
import {fields} from '../src/field/courses.js'
import {snapTo} from '../src/library/parameters.js'
import {controlValue,mainReading,graph} from '../src/field/bay/readings.js'
let art,physics
runInNewContext(readFileSync(new URL('../public/subjects/physics.js',import.meta.url),'utf8'),{window:{OrbitSubject:(k,l,a)=>{art=a;physics=l}}})

test('十四座科考站与原课共享参数、读数，图表包含浮标重合的无定义点',()=>{
 assert.equal(sites.length,15)
 assert.deepEqual(sites.slice(8).map(s=>s.id),['physics-11','geoPlus-6','geo-22','chem-8','physics-42','geo-25','chem-4'])
 for(let i=1;i<sites.length;i++){
  const s=sites[i]
  if(i===8)assert.match(physics[11][0],/水下光线/)
  else if(i===12)assert.match(physics[42].join(),/冲程|汽油机|活塞/)
  else if(i===14)assert.equal(s.id,'chem-4')
  else assert.ok(fields[s.id])
  for(const [,v] of s.stops){
   const frame=viewAt(i,v,0,0,art)
   assert.equal(frame.t,v)
   const x=controlValue(i,v)
   assert.ok(x>=(s.min||0)&&x<=s.max)
   assert.doesNotMatch(mainReading(i,frame).join(),/NaN|undefined|Infinity/)
   const g=graph(i,frame,art)
   if(g.fn)assert.ok(g.fn(g.cursor)===null&&i===6||Number.isFinite(g.fn(g.cursor)))
  }
 }
 assert.equal(viewAt(2,.75,0,0,art).state.pressure,7.5)
 assert.equal(viewAt(6,1/12,0,0,art).state.sight,null)
 assert.equal(viewAt(6,5/12,0,0,art).state.sight,null)
 assert.equal(viewAt(6,.75,0,0,art).state.sight,60)
 assert.equal(viewAt(6,.25,0,0,art).state.sight,120)
 for(let m=0;m<4;m++)for(let j=0;j<=40;j++){
  const f=viewAt(1,j/40,1,m,art)
  assert.equal(f.state.mass,80+j)
  assert.equal(f.state.dy,art.trial(31,j/40).at(1).dy)
 }
})
test('新增四站的三组镜头、全档位读数和课堂交接参数一致',()=>{
 for(let i=8;i<12;i++){
  const s=sites[i]
  assert.equal(typeof s.create,'function')
  assert.equal(new Set(s.modes).size,3)
  assert.ok(s.stops.length>=3)
  assert.equal(viewAt(i,s.t,0,0,art).t,s.t,s.id+' 初始值')
  for(let n=0;n<=s.max;n+=s.step){
   const t=n/s.max,frame=viewAt(i,t,0,0,art),v=frame.state
   assert.equal(frame.t,t)
   assert.equal(controlValue(i,t),n)
   assert.equal(snapTo(s,t),t,s.id+' 交接参数 '+n)
   const poses=new Set()
   for(let mode=0;mode<3;mode++){
    const {eye,focus,fov}=framing(i,{...frame,mode},true)
    assert.ok([...eye,...focus,fov].every(Number.isFinite))
    assert.ok(fov>0&&fov<180)
    assert.ok(Math.hypot(...eye.map((x,j)=>x-focus[j]))>.01)
    poses.add(JSON.stringify([eye,focus,fov]))
   }
   assert.equal(poses.size,3,s.id+' 镜头重复')
   const g=graph(i,frame,art),[reading]=mainReading(i,frame)
   assert.equal(g.cursor,t)
   if(i===8){
    const rad=Math.PI/180
    assert.ok(Math.abs(v.incident-n)<1e-9)
    assert.ok(Math.abs(Math.sin(n*rad)-1.33*Math.sin(v.refracted*rad))<1e-9)
    assert.equal(g.fn(t),v.refracted)
    assert.ok(n?v.refracted>0&&v.refracted<n:v.refracted===0)
   }else if(i===9){
    assert.ok(Math.abs(v.low-v.high-(1-t)*(v.floor-v.roof))<1e-9)
    assert.equal(reading,n===0?'滴水沉积':n===100?'相接成柱':'两端生长')
   }else if(i===10){
    assert.equal(v.metres,n)
    assert.ok(Math.abs(g.fn(t)-v.temperature)<1e-9)
    assert.equal(v.temperature,24-.006*n)
   }else{
    assert.equal(reading,n<4?'密封':n<84?'分压下降':'低分压')
   }
  }
 }
})
test('发动机四冲程、海陆水循环和电解水与原课程及三维轨迹对应',()=>{
 for(const i of [12,13,14]){
  const s=sites[i]
  const n=s.max/s.step
  for(let j=0;j<=n;j++){
   const frame=viewAt(i,j/n,0,0,art)
   const {t,state}=frame
   assert.equal(frame.t,snapTo(s,t))
   if(i===12){
    const [x,y]=enginePin(t)
    assert.ok(Math.abs(Math.hypot(x,y-1.44)-.67)<1e-6)
    assert.equal(state.stage,Math.min(3,Math.floor(j/180)))
    const p=graph(i,frame,art).fn(t)
    assert.ok(p>=-1e-6&&p<=100.000001)
   }else if(i===13){
    assert.ok(cyclePoint(t).every(Number.isFinite))
    assert.equal(state.i,Math.min(4,Math.floor(j/200)))
   }else{
    assert.equal(state.hydrogen,state.oxygen*2)
    assert.equal(state.oxygen,graph(i,frame,art).other(t))
   }
   for(let m=0;m<s.modes.length;m++){
    const {eye,focus,fov}=framing(i,{...frame,mode:m},true)
    assert.ok([...eye,...focus,fov].every(Number.isFinite))
   }
  }
 }
})
test('每个站点都有初始未完成、可通过真实参数完成的动手挑战',()=>{
 for(const [i,s] of sites.entries()){
  if(!i)continue
  const [m,initial,goal,ok,reason]=challenges[i]
  assert.ok(s.modes[m]&&goal&&reason)
  assert.ok(!ok(viewAt(i,initial,0,m,art)),s.id+' 应先动手')
  const count=Math.round((s.max-(s.min||0))/s.step)
  assert.ok(Array.from({length:count+1},(_,j)=>j/count).some(t=>ok(viewAt(i,t,0,m,art))),s.id)
 }
})
test('整段巡航经过所有实验，视角有效，手动接管不跳镜头',()=>{
 const lens=director()
 assert.ok(fullDuration>40)
 assert.equal(itinerary.length,sites.length)
 assert.deepEqual([...order].sort((a,b)=>a-b),sites.map((_,i)=>i))
 for(let i=0;i<sites.length;i++){
  const seen=new Set()
  let prev=-1
  for(let k=0;k<itinerary[i]*30;k++){
   const d=autoFrame(i,k/30)
   const f=i?viewAt(i,d.t,d.phase||0,d.mode,art):null
   if(i){
    assert.ok(sites[i].modes[d.mode])
    assert.ok(d.t>=0&&d.t<=1)
    seen.add(d.mode)
   }
   if(!k||prev!==d.mode)lens.select(i,f,i>0||d.open)
   prev=d.mode
   const {pose,reveal}=lens.update(1/30,i,f,i>0||d.open,k/30,true)
   assert.ok([...pose.eye,...pose.focus,pose.fov,reveal].every(Number.isFinite))
   assert.ok(reveal>=0&&reveal<=1)
  }
  if(i)assert.equal(seen.size,sites[i].modes.length)
 }
 const f=viewAt(1,.5,0,1,art)
 lens.select(1,f,true,1.4)
 const before=lens.update(.23,1,f,true,0)
 lens.orbit(1,f,true,0,0,1)
 const after=lens.update(0,1,f,true,0)
 assert.ok(after.pose.eye.every((x,i)=>Math.abs(x-before.pose.eye[i])<.0001))
 assert.notEqual(framing(1,f,true).eye[2],framing(1,{...f,mode:3},true).eye[2])
})
test('调整近景角度后跟踪缆车和滴水点，保留缩放和偏转',()=>{
 for(const i of [9,10,11]){
  const lens=director(),f=t=>viewAt(i,t,0,1,art)
  lens.select(i,f(.2),true,0)
  lens.update(0,i,f(.2),true,0)
  lens.orbit(i,f(.2),true,.22,.01,1.13)
  const offset=p=>p.eye.map((v,k)=>v-p.focus[k])
  const initial=offset(lens.update(0,i,f(.2),true,0).pose)
  for(const t of [.48,.93,.08,1,0]){
   const frame=f(t),pose=lens.update(.017,i,frame,true,0).pose
   const dest=framing(i,frame,true)
   assert.ok(pose.focus.every((x,k)=>Math.abs(x-dest.focus[k])<1e-7))
   assert.ok(offset(pose).every((x,k)=>Math.abs(x-initial[k])<1e-7))
  }
 }
})
test('自动画质忽略单次波动，仅持续高负载时降低运动缓冲，静止恢复，原画档始终保持尺寸',()=>{
 const budget=renderBudget()
 budget.resize(1920,1080,1)
 for(let i=0;i<100;i++)assert.equal(budget.scale(i===2?74:16.67,true),1)
 for(let i=0;i<65;i++)budget.scale(35,true)
 assert.ok(budget.scale(28,true)<1)
 assert.equal(budget.scale(50,false),1)
 budget.select('compat');assert.equal(budget.level,0);assert.ok(budget.scale(16,true)<1)
 budget.select('standard');assert.equal(budget.level,1);assert.ok(budget.scale(16,true)<1)
 budget.select('ultra');assert.equal(budget.level,2)
 for(let i=0;i<200;i++)assert.equal(budget.scale(44,true),1)
 budget.select('auto');assert.equal(budget.mode,'auto')
 budget.resize(1040,650,1)
 for(let i=0;i<80;i++)assert.equal(budget.scale(45,true),1)
})
test('低帧率可降到轻量，连续顺畅后逐级恢复，不用单次卡顿和后台时间判断',()=>{
 const b=renderBudget()
 b.resize(1920,1080,1)
 const run=(n,dt)=>{for(let j=0;j<n;j++)b.scale(dt,true)}
 run(21,16.7);run(1,136);assert.equal(b.level,2)
 run(44,120);assert.equal(b.level,0);assert.ok(b.fps<10)
 run(120,2000);assert.equal(b.level,0)
 run(44,16.6);assert.equal(b.level,0)
 run(880,16.6);assert.equal(b.level,2)
 run(110,25);assert.equal(b.level,2) // Stable 40 Hz should retain full quality.
 run(44,38);assert.equal(b.level,1)
 run(44,38);assert.equal(b.level,0)
 b.select('ultra');run(220,95);assert.equal(b.level,2)
})
test('轻量档限制显存分配，手势不重复缩放，极慢设备仍能完成检测',()=>{
 const b=renderBudget()
 b.resize(2560,1440,1)
 b.select('compat')
 const allocation=b.allocation(),pixels=2560*1440*allocation**2
 assert.ok(Math.abs(1500000-pixels)<1)
 assert.ok(Math.abs(990000-pixels*b.scale(120,true,allocation)**2)<1)
 assert.equal(b.scale(16,false,allocation),1)
 b.select('ultra');assert.equal(b.allocation(),1)
 b.recalibrate()
 for(let i=0;i<16;i++)b.scale(120,true)
 assert.equal(b.level,0);assert.equal(b.calibrated,true)
 assert.equal(b.fps,8)
})
test('本机设置隔离场景和显示尺寸，手动档、记忆、重测、禁用存储都能工作',()=>{
 const map=new Map(),store={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
 const start=(storage=store)=>{const b=renderBudget(storage);b.resize(1920,1080,1);return b}
 const b=start()
 for(let j=0;j<70;j++)b.scale(37,true)
 assert.equal(b.level,0)
 b.scene(8);assert.equal(b.level,2)
 for(let i=0;i<44;i++)b.scale(35,true)
 b.save()
 const again=start();assert.equal(again.level,0)
 again.scene(8);assert.equal(again.level,1)
 again.resize(1280,720,1);assert.equal(again.level,2)
 again.select('standard');assert.equal(start().mode,'standard')
 again.select('ultra');assert.equal(start().level,2)
 again.select('compat');assert.equal(start().level,0)
 again.recalibrate();assert.equal(start().mode,'auto');assert.equal(start().calibrated,false)
 for(const bad of ['{','null','[]','{"mode":"foo"}','{"mode":"auto","levels":{"harbour":{"area":2073600,"pressure":-11}}}']){
  map.set(preferenceKey,bad)
  assert.equal(start().level,2)
 }
 const denied=start({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}})
 denied.select('compat');assert.equal(denied.level,0)
 denied.recalibrate();assert.equal(denied.mode,'auto')
})

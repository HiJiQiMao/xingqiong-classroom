import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {takeReading} from '../src/library/course-model.js'
import {restoreRecord} from '../src/library/progress.js'
let trial,forceBench
runInNewContext(readFileSync('public/subjects/physics.js','utf8'),{window:{OrbitSubject(k,rows,d){trial=d.trial;forceBench=d.forceBench}}})
const same=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,`${a} ≠ ${b}`)
test('实验时间不改变参数，停表读数始终落在本次实验内',()=>{
 for(const i of [2,19,22,24,31,33,70,72,73,74,75,76,86,87,88,103,105,106,107])for(let j=0;j<=100;j++){
  const e=trial(i,j/100);assert.ok(e.duration>0);same(e.at(-1).time,0);same(e.at(100).time,e.duration)
  assert.equal(e.marks.length,3);assert.ok(e.marks[1][0]>0&&e.marks[1][0]<e.duration)
  for(const [time,title]of e.marks){const s=e.at(time);same(s.time,time);assert.ok(title.length);assert.doesNotMatch(s.reading,/NaN|undefined|Infinity/)}
 }
})
test('气垫导轨 · 碰撞前后动量连续，车体不重叠，动能减少量与两车初速之差的平方成正比',()=>{
 for(let j=0;j<=60;j++){
  const e=trial(86,j/60),[contact]=e.marks[1],u=1+j/10,before=e.at(contact-1e-7),hit=e.at(contact)
  assert.equal(before.hit,false);assert.equal(hit.hit,true);same(before.v,u);same(before.w,0);same(hit.v,u/3);same(hit.v,hit.w)
  same(hit.x-before.x,u*1e-7);same(hit.y,before.y);same(hit.loss,u*u/3)
  for(let j=0;j<=100;j++){
   const s=e.at(e.duration*j/100);same(s.v+2*s.w,u);same(s.kinetic+s.loss,u*u/2)
   if(s.hit)same(s.y-s.x,1.2);else assert.ok(s.y-s.x>1.2-1e-8)
  }
 }
})
test('运动 · 匀速中点、刹停、不倒退、控制变量及非零时间位移比',()=>{
 for(let j=0;j<=100;j++){
  const t=j/100,r=trial(2,t);same(r.at(r.duration/2).x,1);same(r.at(10).x,2);same(r.at(0).v,2/(1+4*t))
  const br=trial(22,t);let x=0
  for(let k=0;k<=100;k++){
   const s=br.at(k/25);assert.ok(s.x>=x-1e-10&&s.v>=0);x=s.x
   if(s.stopped){same(s.v,0);same(s.x,4/t)}
   if(k>0){const pair=trial(73,t).at(k/50);same(pair.y/pair.x,.5+2*t)}
  }
  same(x,t<=.5?16-16*t:4/t)
  for(const id of [72,103]){const u=trial(id,t).at(1);same(u.m*u.a,u.F);same(u.x*2,u.a);same(u.v,u.a)}
 }
})
test('平抛 · 同高等时、等时等水平位移、对照射程与高度平方根关系',()=>{
 for(let j=0;j<=100;j++)for(const id of [74,75,87,105]){
  const e=trial(id,j/100),b=e.at(e.duration);same(b.y,b.h);same(b.vy,10*e.duration);same(b.x,b.range);same(b.y,5*e.duration**2)
  for(let k=1;k<=5;k++){
   const a=e.at(e.duration*k/5),p=e.at(e.duration*(k-1)/5);same(a.y,5*a.time**2);same(a.x-p.x,b.range/5)
   if(id===74)same(a.x2,0)
   if(id===87)same(a.x+a.x2,k/5)
   if(id===105)same(b.x**2,5*b.h)
  }
 }
})
test('同一参数下保存多帧，零秒有效，重记只替换原帧，旧读数和量程继续可用',()=>{
 let data=takeReading([],.5,'初始','',undefined,0)
 data=takeReading(data,.5,'粘连','',undefined,.67);data=takeReading(data,.5,'原点','',undefined,0)
 data=takeReading(data,.5,'旧记录','');assert.deepEqual(data.map(d=>d.reading),['粘连','原点','旧记录'])
 const source={time:'-1',samples:[...data,{value:1,time:Infinity,reading:'终点'}]},clean=restoreRecord(source)
 assert.equal(clean.time,undefined);assert.equal(clean.samples.length,4);assert.equal(clean.samples[1].time,0);assert.equal(clean.samples[3].time,undefined);assert.equal(source.samples[3].time,Infinity)
 for(let k=1;k<=10;k++)data=takeReading(data,.5,'新','',undefined,k)
 assert.deepEqual(data.map(d=>d.time),[5,6,7,8,9,10]);assert.equal(restoreRecord({time:0}).time,0)
})
test('计时实验 · 单摆计满二十次，四分之一圈和一圈的时间按角速度变化，动能满足平方关系',()=>{
 for(let j=0;j<=100;j++){
  const t=j/100,pend=trial(88,t),P=pend.duration/20
  same(P*P*9.8/(4*Math.PI*Math.PI),.25+t)
  for(let n=1;n<=20;n++){
   assert.equal(pend.at(n*P).completed,n);assert.equal(pend.at(n*P-.0001).completed,n-1)
   same(pend.at(n*P).theta,8*Math.PI/180);same(pend.at((n-.25)*P).theta,0)
  }
  for(const id of [76,106]){
   const run=trial(id,t),first=run.at(0),quarter=run.at(run.duration/4),last=run.at(run.duration)
   same(quarter.theta-first.theta,Math.PI/2);same(last.theta-first.theta,Math.PI*2);same(first.force,first.speed**2/first.r);same(first.w*run.duration,Math.PI*2)
  }
  const k=trial(33,t).at(.5);same(k.x,2.5*t);same(k.energy,25*t*t)
 }
})
test('静摩擦与滑动摩擦 · 只在超过 6 N 后滑动，独立起动与匀速对照',()=>{
 for(let j=0;j<=100;j++){
  const t=j/100,s=trial(70,t).at(1),a=trial(24,t).at(2)
  same(s.N,20);same(s.pull,j/10);same(s.friction,j>60?4:j/10);same(s.a,(s.pull-s.friction)/2);same(s.x,s.a/2);same(s.v,s.a)
  assert.equal(s.sliding,j>60);assert.equal(s.state,j===60?'最大静摩擦':j>60?'滑动摩擦':'静摩擦')
  same(a.N,5+t*20);same(a.friction,.3*a.N);same(a.pull,a.friction);same(a.a,0);same(a.v,1);same(a.x,2)
 }
 same(trial(70,.61).at(1).a,1.05);same(trial(70,.6).at(1).x,0)
})
test('合力、测力计和压强 · 角度与合力单调、接触面积与压强的乘积恒定',()=>{
 let previous=Infinity
 for(let j=0;j<=180;j++){
  const t=j/180,s=forceBench(71,t),a=forceBench(26,t),m=forceBench(66,t)
  same(Math.hypot(s.x,s.y),5);same(s.net,2*s.x);same(s.net*s.net,50+50*Math.cos(Math.PI*t));assert.ok(s.net<previous);previous=s.net
  same(a.area*a.pressure,200);same(m.pull,8*t);same(forceBench(23,t).net,10*t-5);same(forceBench(25,t).net,16*t-4)
 }
 same(forceBench(71,2/3).net,5);assert.equal(forceBench(71,1).net,0);same(forceBench(26,0).pressure/forceBench(26,.75).pressure,4)
})
test('磁效应示意 · 磁铁两侧切线连续，双板静止同角释放，开槽增加时振幅衰减变慢',()=>{
 const e=trial(19,1);same(e.shift(1),1);same(e.shift(.21),0);same(e.at(2.7).tangent,2)
 for(let j=0;j<=100;j++){
  const x=j/100;assert.equal(trial(19,0).at(3*x).shift,0)
  same((e.shift(x+1e-6)-e.shift(x-1e-6))/2e-6,e.at(3*x).tangent,1e-5)
 }
 let amplitude=0
 for(let j=0;j<=6;j++){
  const f=trial(107,j/6),s=f.at(0),h=1e-6
  same(s.angle,26*Math.PI/180);same(s.solid,s.angle);same((f.at(h).angle-s.angle)/h,0,1e-5)
  assert.equal(s.cuts,j);assert.equal(f.illustration,true)
  const w=Math.sqrt(4.3**2-(1.15/(1+j*1.35))**2),peak=f.at(4*Math.PI/w).angle
  assert.ok(peak>amplitude);amplitude=peak
  for(let k=0;k<=60;k++){const a=f.at(k/10);assert.ok(Math.abs(a.angle)<=s.angle);same(a.solid,trial(107,0).at(k/10).angle)}
 }
})

test('潜艇 · 同一排水量下，合力、加速度和第一秒位移方向一致，悬浮时不漂移',()=>{
 for(let j=0;j<=80;j++){
  const e=trial(31,j/80),m=80+j/2,F=1000-10*m
  for(const k of [0,.25,.5,.75,1]){
   const s=e.at(k);same(s.mass,m);same(s.net,F);same(s.a*m,F);same(s.v,k*F/m);same(s.dy,k*k*F/(2*m))
   assert.equal(s.state,j===40?'悬浮':j<40?'上浮':'下沉')
   assert.ok(s.dy<=1.25&&s.dy>=-5/6)
  }
 }
})

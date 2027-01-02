import test from 'node:test'
import assert from 'node:assert/strict'
import {dates,observation} from '../src/field/bay/coast/solar.js'
import {setRod,recordShadow,changeHour,continueDay,gnomonHeight,dialState,plateWindow,platePosition,scaleRadius,shadowAt,site,tickSweep,timeWindow,toggleSweep,traceDay} from '../src/field/bay/coast/gnomon.js'

function bench(lat,season){
 return {...observation(),open:true,lat,season,dial:{...dialState(),active:true}}
}
const near=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<epsilon,a+' != '+b)
test('影尖轨迹 · 盘缘、大圆直射和两半球的投影都在同一条有向圆锥曲线上',()=>{
 for(let lat=-89;lat<=89;lat++)for(let season=0;season<3;season++){
  const s=bench(lat,season),span=plateWindow(s)
  const p=lat*Math.PI/180,declination=dates[season].tilt*Math.PI/180
  if(span&&span[0]>0){
   near(shadowAt(lat,season,span[0]).length,scaleRadius)
   near(shadowAt(lat,season,span[1]).length,scaleRadius)
  }
  for(let minute=0;minute<=1440;minute+=15){
   const r=shadowAt(lat,season,minute)
   const visible=!!span&&minute>=span[0]&&minute<=span[1]
   assert.equal(visible,r.lit&&!r.beyond)
   if(!visible)continue
   const [x,,z]=platePosition(s,minute)
   near((z-site[2])*Math.cos(p)+gnomonHeight*Math.sin(p),Math.sin(declination)*Math.hypot(gnomonHeight,x-site[0],z-site[2]))
  }
 }
 assert.equal(plateWindow(bench(89,2)),null)
 assert.equal(plateWindow(bench(82,0)),null)
 assert.deepEqual(plateWindow(bench(89,1)),[0,1440])
})
test('影尖轨迹 · 拖动橙点和绿线反求太阳时，关闭轨迹后可在空白处转动台面',()=>{
 const s=bench(45,0)
 const proj=([x,y,z])=>[480+410*(x-site[0]),360+410*(z-site[2]),true]
 const at=t=>proj(platePosition(s,t)).slice(0,2)
 const drag=traceDay(s,...at(720),proj)
 assert.equal(typeof drag,'function')
 for(const m of [540,545,581,613,712,720,755,857,898,900]){
  const to=drag(...at(m))
  near(to,m,3)
 }
 assert.equal(traceDay(s,...at(540),proj)(...at(900)),900)
 s.dial.trail=false
 assert.equal(traceDay(s,...at(540),proj),null)
 assert.equal(typeof traceDay(s,...at(720),proj),'function')
})
test('日影播放 · 首次从日出完整播放，暂停续播和手动选时保持原位置',()=>{
 const s=bench(40,1),d=s.dial
 const [rise,set]=timeWindow(s)
 assert.equal(continueDay(s),false)
 toggleSweep(s);near(d.minute,rise)
 tickSweep(s,8);near(d.minute,720)
 toggleSweep(s);assert.equal(d.playing,false)
 assert.equal(continueDay(s),true)
 toggleSweep(s);near(d.minute,720)
 tickSweep(s,8.01);near(d.minute,set)
 assert.equal(d.playing,false)
 assert.equal(continueDay(s),false)
 toggleSweep(s);near(d.minute,rise)
 changeHour(s,550);toggleSweep(s);near(d.minute,550)
})
test('套筒测影 · 收缩时保持旧的留影，十一档的杆高、读数和可见轨迹联动',()=>{
 const s=bench(45,0)
 recordShadow(s)
 near(s.dial.pin.length,.2)
 for(let h=10;h<=20;h++){
  setRod(s,h)
  const d=s.dial
  near(d.height,h/100)
  near(d.pin.height,.2);near(d.pin.length,.2)
  near(platePosition(s,720)[2]-site[2],-h/100)
  assert.equal(d.playing,false)
  for(const season of [0,1,2]){
   const q=bench(42,season)
   setRod(q,h)
   for(const m of plateWindow(q))near(shadowAt(q.lat,q.season,m,d.height).length,scaleRadius)
  }
 }
 setRod(s,33);near(s.dial.height,.20)
 setRod(s,0);near(s.dial.height,.10)
 setRod(s,NaN);near(s.dial.height,.10)
})

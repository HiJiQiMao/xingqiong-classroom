import test from 'node:test'
import assert from 'node:assert/strict'
import {altitude,throat,loadBalance,rainBudget} from '../src/library/rigs/geography.js'
import {stream} from '../src/library/rigs/channel.js'
import {dragPath} from '../src/library/rigs/path-drag.js'
import {point} from '../src/library/rigs/kit.js'
import {models} from '../src/library/models.js'
import {guides} from '../src/library/prompts.js'
import {snapTo} from '../src/library/parameters.js'
const close=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,`${a} ≠ ${b}`)
test('地理沙盘 • 每个观察位置都能通过标尺精确到达',()=>{
 for(const id of ['geo-8','geo-10','geo-22','geo-25','geoPlus-0','geoPlus-13']){
  assert.equal(typeof models[id],'function')
  for(const [v] of guides[id].stops)close(snapTo({id},v),v)
 }
})
test('海拔和气温 • 零度线、林线两侧及山麓峰顶',()=>{
 assert.deepEqual([0,.2,.3998,.4,.6,.8,1].map(v=>altitude(v).belt),['阔叶林','针叶林','针叶林','高山草甸','裸岩','冰雪','冰雪'])
 for(let j=0;j<=50;j++){const {metres,temperature}=altitude(j/50);assert.equal(metres,j*100);close(temperature,24-.6*j)}
})
test('河道 • 流量守恒，轨迹单调，浮标过窄段的速度与读数成比例',()=>{
 for(let j=0;j<=150;j++){
  const t=j/150,{width,area,speed}=throat(t);close(area,2*width);close(area*speed,400)
  const track=stream(t),centre=track.length/2;close(track.x(centre),0)
  close((track.x(centre+.001)-track.x(centre-.001))/.002,speed/2,1e-5)
  for(let k=1;k<=100;k++)assert.ok(track.x(track.length*k/101)>track.x(track.length*(k-1)/101))
 }
})
test('来沙恒定时的冲淤转折和 100 份降雨收支',()=>{
 assert.deepEqual([34,35,36].map(i=>loadBalance(i/70).state),['淤积','平衡','冲刷'])
 for(let n=0;n<=100;n++){
  const {flow,soak}=rainBudget(n/100),{input,output,change}=loadBalance(n/100)
  assert.equal(flow+soak,100);assert.equal(input,50);assert.equal(output+change,input)
 }
 assert.deepEqual(rainBudget(.64),{flow:65,soak:35})
})
test('旋转相机后拖动轨迹 • 正视、侧视、俯视和斜视均保留抓取偏移',()=>{
 const at=t=>[4*t,2*t,t*t*3],a=point(...at(.2)),b=point(...at(.8))
 for(const normal of [point(0,0,1),point(1,0,0),point(0,1,0),point(-.4,.3,.5).normalize()]){
  const l={drag(object,name,fn,mode){assert.equal(mode,'screen');const memo={normal};close(fn(point(),.2,null,null,memo),.2);close(fn(b.clone().sub(a).projectOnPlane(normal),.2,null,null,memo),.8)}}
  dragPath(l,null,'测试',at)
 }
})

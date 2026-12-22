import {test} from 'node:test'
import assert from 'node:assert/strict'
import {leafState,contactState,chargingState} from '../src/library/rigs/laws.js'
import {increment,snapTo} from '../src/library/parameters.js'
test('验电器的正负电荷张角相同，放电后合拢',()=>{
 const c={id:'physics-43'}
 assert.equal(increment(c),.005);assert.equal(leafState(.5).angle,0)
 for(let k=1;k<=100;k++){
  const a=leafState(.5+k/200),b=leafState(.5-k/200)
  assert.equal(a.charge,-b.charge);assert.equal(a.angle,b.angle);assert.ok(a.rad>0);assert.ok(a.angle>0);assert.notEqual(a.sign,b.sign)
 }
})
test('继电器的 59 mA 与 60 mA 分属释放和吸合两侧',()=>{
 const c={id:'physics-62'}
 assert.equal(snapTo(c,.59+increment(c)),.6);assert.equal(contactState(62,.59).lit,false);assert.equal(contactState(62,.6).lit,true)
 for(let i=0;i<=100;i++){
  const state=contactState(62,i/100);assert.equal(state.lit,state.closed);assert.equal(state.tilt===0,state.closed);assert.equal(state.closed,i>=60)
 }
})
test('门磁开关在断开后点亮提示灯，闭合后熄灭',()=>{
 for(let i=0;i<=100;i++){
  const {lit,closed}=contactState(97,i/100);assert.equal(closed,i<=40);assert.equal(lit,!closed)
 }
})
test('充电曲线的电荷、能量和分压在全程保持一致',()=>{
 let last=-1
 for(let n=0;n<=1000;n++){
  const {u,i,tau,energy,charge}=chargingState(n/1000)
  assert.equal(tau,1);assert.ok(Math.abs(u+i-6)<1e-12);assert.ok(Math.abs(u*charge/2-energy)<1e-12);assert.ok(energy>last);last=energy
 }
 assert.equal(chargingState(0).i,6);assert.equal(chargingState(.2).u.toFixed(2),'3.79');assert.equal(chargingState(1).i.toFixed(2),'0.04')
})

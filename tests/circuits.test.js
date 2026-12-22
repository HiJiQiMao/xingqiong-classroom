import test from 'node:test'
import assert from 'node:assert/strict'
import {circuitState,electricLessons} from '../src/library/rigs/electricity.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} 与 ${b} 不符`)
test('电学装置 • 干路与支路、分压及能量守恒，电表不超量程',()=>{
 for(const index of electricLessons)for(let k=0;k<=1000;k++){
  const z=circuitState(index,k/1000);if(z.status!=='closed')continue
  assert.ok(z.value>=0&&z.value<=z.scale+1e-8);near(z.source*z.current,z.power+z.heat)
  if(z.parallel){near(z.u1,z.source);near(z.u2,z.source);near(z.i1+z.i2,z.current)}
  else{near(z.u1+z.u2,z.source);near(z.i1,z.current)}
 }
})
test('电路状态 • 开路、旁路、两支路及传感器临界点',()=>{
 near(circuitState(44,.1).current,0);near(circuitState(44,.5).power,6);assert.equal(circuitState(44,.9).current,null);near(circuitState(44,.9).power,0)
 near(circuitState(45,0).current,.5);near(circuitState(45,1).current,2);near(circuitState(47,0).current,.5);near(circuitState(47,0).heat,0)
 near(circuitState(52,1).power,2/3);near(circuitState(54,0).value,5);near(circuitState(55,.5).current,.5);near(circuitState(57,.5).power,.75)
 assert.equal(circuitState(98,0).lit,true);assert.equal(circuitState(98,5/9).lit,false);near(circuitState(108,0).u2,3);near(circuitState(108,1).u2,5)
})
import {wiringPlan,evaluateCable,nextCable} from '../src/library/wire-logic.js'
test('接线练习 • 以电气节点核对，可逆序接入，拒绝重复、跨接与短路',()=>{
 for(const i of electricLessons.filter(n=>n!==44))for(const v of [0,1]){
  const plan=wiringPlan(i,circuitState(i,v)),cables=[]
  assert.match(evaluateCable(plan,[],1,0),/短接/);assert.match(evaluateCable(plan,[],4,5),/绕过/)
  for(let k=0;k<plan.count;k++){const [a,b]=nextCable(plan,cables);assert.equal(evaluateCable(plan,cables,b,a),'');cables.push([b,a]);assert.match(evaluateCable(plan,cables,b,a),/已经/)}
  assert.equal(nextCable(plan,cables),null)
 }
 const par=wiringPlan(45,circuitState(45,1)),links=[[4,6],[7,5],[3,1],[0,6],[2,5]]
 for(let j=0;j<links.length;j++)assert.equal(evaluateCable(par,links.slice(0,j),...links[j]),'')
 assert.equal(nextCable(par,links),null)
})

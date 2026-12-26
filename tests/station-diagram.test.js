import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initialValues,stations,solve} from '../src/physics3.js'
import {timeFrame} from '../src/podium/station-diagram.js'
import {stationStops} from '../src/podium/station-stops.js'

test('图解沿用六台装置的实际参数，起始与结束无异常数值',()=>{
  for(const id of Object.keys(stations))for(const {values}of stationStops(id)){
    for(const t of [0,.079,.08,.5,1]){
      const f=timeFrame(id,values,t)
      for(const [key,n]of Object.entries(f))assert.ok(Number.isFinite(n)||typeof n==='boolean'||n===null&&key==='exit',`${id} ${key}`)
    }
  }
})
test('图解的等时落地、五个周期和圆轨道与实验室读数相符',()=>{
  for(const g of [1.62,3.71,9.81]){
    const v={...initialValues('projectile'),g},T=solve('projectile',v)
    for(const p of [0,.13,.77,1]){
      const f=timeFrame('projectile',v,p)
      assert.equal(f.seconds,T.b*p);assert.ok(Math.abs(f.x-v.v*f.seconds)<1e-8)
      assert.ok(Math.abs(f.y-.5*g*f.seconds*f.seconds)<1e-8)
    }
    const pend={...initialValues('pendulum'),g},s=timeFrame('pendulum',pend,1)
    assert.equal(s.count,5);assert.equal(s.seconds,5*s.period);assert.ok(Math.abs(s.angle+Math.PI*8/180)<1e-7)
    const orbit={...initialValues('planets'),g},h=timeFrame('planets',orbit,.5)
    assert.equal(h.minutes,solve('planets',orbit).a/2);assert.equal(h.orbit,Math.PI/2)
  }
})
test('图解中杠杆左右力矩、临界折射和串联电路开合都是连续状态',()=>{
  for(const {values:v}of stationStops('lever'))assert.equal(Math.sign(timeFrame('lever',v,1).angle),Math.sign(v.b*v.right-v.a*v.left))
  assert.equal(timeFrame('bend',{n:1.5,angle:42},1).exit,null)
  assert.equal(timeFrame('bend',{n:1.5,angle:41},1).exit.toFixed(2),'79.77')
  const v=initialValues('ohm'),f=timeFrame('ohm',v,.08)
  assert.equal(timeFrame('ohm',v,.079).current,0);assert.equal(f.first+f.second,v.voltage)
  assert.equal(timeFrame('ohm',{...v,r2:0},1).second,0)
})

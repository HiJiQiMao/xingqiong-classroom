import {test} from 'node:test'
import assert from 'node:assert/strict'
import {renderBudget,preferenceKey} from '../src/field/bay/quality.js'
import {classroomSlice} from '../src/field/bay/preparation.js'
import {classroomImages} from '../src/classroom-images.js'

function display(storage){
 const budget=renderBudget(storage)
 budget.resize(1920,1080,1)
 budget.scene(15)
 function run(delta,count){
  for(let i=0;i<count;i++)budget.scale(delta,true)
  return budget.level
 }
 return {budget,run}
}

test('原画可在稳定 30 Hz 下保持，切到后台或单次停顿不降低画质',()=>{
 const {budget,run}=display()
 assert.equal(run(1000/30,220),2)
 assert.equal(run(1700,1),2)
 assert.equal(run(1000/30,45),2)
 assert.equal(run(600,2),2)
 budget.idle()
 assert.equal(run(600,1),2)
 assert.equal(run(16.7,35),2)
})

test('连续超过半秒的帧也会触发轻量，恢复流畅后逐级回到原画',()=>{
 const {budget,run}=display()
 assert.equal(run(650,3),0)
 assert.equal(run(650,3),0)
 assert.equal(budget.calibrated,true)
 assert.equal(run(16.7,180),0)
 assert.equal(run(16.7,180),1)
 assert.equal(run(16.7,180),2)
})

test('负载反弹后等待稳定，不会在相邻档反复切换',()=>{
 const {run}=display()
 assert.equal(run(40,22),2)
 assert.equal(run(16.7,44),2)
 assert.equal(run(40,44),1)
 assert.equal(run(16.7,200),2)
 assert.equal(run(40,39),1)
 assert.equal(run(40,21),0)
 assert.equal(run(16.7,500),0)
 assert.equal(run(16.7,800),2)
})

test('保留旧版偏好，手动旗舰、标准和轻量不受帧率检测影响',()=>{
 const old='xq-bay-render-v2'
 const data=new Map([[old,'{"mode":"compat"}']])
 const {budget,run}=display({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
 assert.equal(budget.mode,'auto')
 for(const [mode,level] of [['ultra',2],['standard',1],['compat',0]]){
  budget.select(mode)
  assert.equal(run(800,88),level)
  assert.equal(run(16.7,880),level)
 }
 budget.recalibrate()
 assert.equal(budget.mode,'auto')
 assert.equal(budget.calibrated,false)
 assert.equal(JSON.parse(data.get(preferenceKey)).mode,'auto')
 assert.equal(data.get(old),'{"mode":"compat"}')
})

test('退出后中止待装配的模型，并阻止迟到的贴图重新装入',async()=>{
 let open=true
 const checkpoint=classroomSlice(()=>open)
 open=false
 await assert.rejects(checkpoint(),{name:'AbortError'})
 const controller=new AbortController()
 const read=classroomImages(controller.signal)
 const fallback=()=>42
 assert.equal(await read(null,fallback),42)
 controller.abort()
 assert.equal(await read(null,fallback),null)
})

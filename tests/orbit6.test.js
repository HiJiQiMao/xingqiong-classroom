import test from 'node:test'
import assert from 'node:assert/strict'
import { onSheetClose } from '../src/dialog-life.js'
import { density } from '../src/quality.js'
import { snapshot } from '../src/sequence.js'
import { bindHandle } from '../src/handle.js'

test('同一弹窗快速换页后，前一次关闭事件不会释放新画面', () => {
  const host = new EventTarget()
  const old = {isConnected:true}, active = {isConnected:true}, closed = []
  onSheetClose(host,old,()=>closed.push('catalog'))
  old.isConnected = false
  host.open = true
  onSheetClose(host,active,()=>closed.push('twins'))
  host.dispatchEvent(new Event('close'))
  assert.deepEqual(closed,['catalog'])
  host.open = false
  host.dispatchEvent(new Event('close'))
  host.dispatchEvent(new Event('close'))
  assert.deepEqual(closed,['catalog','twins'])
})

test('自动画质保持高采样，慢帧不触发分辨率下调，低分辨率仅由用户明确选择', () => {
  assert.equal(density('auto',4),2)
  assert.equal(density('auto',2,.7),2)
  assert.equal(density('auto',.5),1.5)
  assert.equal(density('auto',1.75),1.75)
  assert.equal(density('fast',3,.7),1)
  assert.equal(density('sharp',3,.7),1.5)
  assert.equal(density('ultra',1,.7),2)
  assert.equal(density('eco',2),.72)
})

test('实验步骤保留当时条件与视角，不带入私人记录', () => {
  const rig = {v:{altitude:800},pose:{zoom:1},guide:true,reference:920,strokes:['ink'],note:'private'}
  const step = snapshot(rig,'高度变化后呢？')
  rig.v.altitude = 1500
  rig.pose.zoom = 2
  assert.deepEqual(step,{v:{altitude:800},pose:{zoom:1},guide:true,reference:920,question:'高度变化后呢？'})
})

test('双组实验金色控制点仅响应已捕获的指针，松开后停止调节', () => {
  const host={clientWidth:500,classList:{add(){},remove(){}},setPointerCapture(id){this.captured=id}}
  const mapping={coord:e=>[e.x,e.y],hx:205,hy:100,convert:x=>x/5}
  const values=[]
  bindHandle(host,()=>mapping,()=>41,v=>values.push(v))
  host.onpointerdown({x:5,y:0,button:0,pointerId:1})
  assert.equal(host.captured,undefined)
  host.onpointerdown({x:209,y:103,button:0,pointerId:2})
  assert.equal(host.captured,2)
  host.onpointermove({x:269,y:103,pointerId:1})
  host.onpointermove({x:269,y:103,pointerId:2})
  host.onlostpointercapture()
  host.onpointermove({x:319,y:103,pointerId:2})
  assert.deepEqual(values,[53])
})

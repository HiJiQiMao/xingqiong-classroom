import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {presentationPass,warmBuffers} from '../src/field/bay/prepare-buffers.js'
import {observation} from '../src/field/bay/coast/solar.js'
import {dialState,beadPosition,traceDay} from '../src/field/bay/coast/gnomon.js'

function fixture(count){
 const scene=new T.Scene()
 const light=new T.DirectionalLight()
 const camera=new T.PerspectiveCamera(44,1.77,.05,60)
 light.layers.enable(31)
 scene.add(light)
 const bodies=[]
 for(let i=0;i<count;i++){
  const item=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial())
  if(i%2)item.layers.enable(5)
  item.frustumCulled=!!(i%3)
  bodies.push(item);scene.add(item)
 }
 const state={
  output:null,viewport:new T.Vector4(31,32,920,704),clip:new T.Vector4(311,132,290,104),
  clipping:false,shadowMap:{enabled:false,needsUpdate:true},
  getViewport(v){return v.copy(this.viewport)},getScissor(v){return v.copy(this.clip)},
  getScissorTest(){return this.clipping},getRenderTarget(){return this.output},
  setViewport(...args){if(args[0]?.isVector4)this.viewport.copy(args[0]);else this.viewport.set(...args)},
  setScissor(...args){if(args[0]?.isVector4)this.clip.copy(args[0]);else this.clip.set(...args)},
  setScissorTest(v){this.clipping=v},setRenderTarget(v){this.output=v}
 }
 const snapshot=()=>[state.output,...state.viewport,...state.clip,state.clipping,{...state.shadowMap},light.layers.mask,...bodies.map(x=>[x.layers.mask,x.frustumCulled,x.parent===scene])]
 return {scene,light,camera,bodies,state,snapshot}
}
test('科考站预加载 · 每帧仅触及目标模型，恢复相机层、阴影与裁剪状态',()=>{
 const {scene,camera,light,state,bodies,snapshot}=fixture(31)
 const hidden=new T.Group();hidden.visible=false;scene.add(hidden)
 hidden.add(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()))
 const start=snapshot(),sizes=[]
 state.render=(scene2,cam)=>{
  assert.equal(scene2,scene);assert.notEqual(cam,camera)
  assert.ok(light.layers.test(cam.layers))
  const set=bodies.filter(x=>x.layers.test(cam.layers))
  assert.ok(set.every(x=>!x.frustumCulled))
  sizes.push(set.length)
  assert.deepEqual(state.clip.toArray(),[0,0,2,2]);assert.equal(state.clipping,true)
  assert.equal(state.shadowMap.needsUpdate,false)
 }
 const run=presentationPass(state,scene,camera)
 for(let j=0;j<4;j++){assert.equal(run(),j>=2);assert.deepEqual(snapshot(),start)}
 assert.deepEqual(sizes,[14,14,3])
 assert.equal(camera.layers.mask,1)
})
test('科考站预加载 · 切换渲染目标、驱动异常、关闭时不污染主画面',()=>{
 const {scene,camera,state,snapshot}=fixture(18)
 const start=snapshot(),run=presentationPass(state,scene,camera)
 state.output={preview:1}
 state.render=()=>{throw Error('driver')}
 assert.equal(run(),false);state.output=null
 assert.throws(run,/driver/);assert.deepEqual(snapshot(),start)
 assert.throws(()=>warmBuffers(state,scene,()=>false,4).next(),/driver/)
 assert.deepEqual(snapshot(),start)
})
test('科考站预加载 · 重用网格只上传一次，中止后释放临时目标并保留原模型',()=>{
 const {scene,state,snapshot,bodies}=fixture(11)
 scene.add(bodies[2].clone())
 const start=snapshot(),uploaded=new Set()
 let cancelled=false,targetDisposals=0,sourceDisposals=0
 bodies.forEach(x=>x.geometry.addEventListener('dispose',()=>sourceDisposals++))
 let target=null
 state.render=other=>{
  if(!target){target=state.output;target.addEventListener('dispose',()=>targetDisposals++)}
  assert.equal(state.output,target)
  other.traverseVisible(m=>{if(m.isMesh){assert.ok(!uploaded.has(m.geometry));uploaded.add(m.geometry)}})
 }
 const iter=warmBuffers(state,scene,()=>cancelled,3)
 for(let i=1;i<=3;i++){assert.equal(iter.next().done,false);assert.equal(uploaded.size,3*i);assert.deepEqual(snapshot(),start)}
 cancelled=true
 assert.equal(iter.next().done,true)
 assert.equal(sourceDisposals,0);assert.equal(targetDisposals,1)
 assert.deepEqual(snapshot(),start)
})
test('测影 · 拖动沿金色太阳轨迹取时，偏离轨迹可旋转台面，极夜不接受取时',()=>{
 const state={...observation(),dial:dialState()}
 const projection=([x,y,z])=>[320+x*370,y*150+z*200,true]
 for(const lat of [-48,0,41])for(const season of [0,1,2]){
  state.lat=lat;state.season=season
  const point=t=>projection(beadPosition(state,t)).slice(0,2)
  const get=traceDay(state,...point(720),projection)
  assert.equal(typeof get,'function')
  for(let m=720;m>=555;m-=15)assert.ok(Math.abs(get(...point(m))-m)<=1)
  assert.equal(traceDay(state,-900,-900,projection),null)
 }
 state.lat=86;state.season=2
 assert.equal(traceDay(state,...projection(beadPosition(state,720)).slice(0,2),projection),null)
})

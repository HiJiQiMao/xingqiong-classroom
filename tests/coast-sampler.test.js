import test from 'node:test'
import assert from 'node:assert/strict'
import {createSampler,numberTag,bottleIndex,bottleAxes,extremePair,collectBottle,selectBottle,
 tickSampler,setImmersion,resetBottles,midY,stroke} from '../src/field/bay/coast/bottles.js'
import {makePlungers,registerBottles} from '../src/field/bay/coast/rosette.js'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
test('分层采水 · 八瓶编号、最短转动路径和暂停时的立即定位',()=>{
 const rack=createSampler()
 rack.open=true
 for(let j=0;j<1600;j++){
  const i=(j*7+7)%8,from=rack.turn
  const {x,z}=bottleAxes[i]
  assert.equal(bottleIndex(x,z),i);assert.equal(numberTag(i),'0'+(i+1))
  selectBottle(rack,i,j%2===0)
  assert.equal(((rack.turn%8)+8)%8,i)
  if(Math.abs(from)<155)assert.ok(Math.abs(from-rack.turn)<=4)
  tickSampler(rack,1/60,true)
  assert.equal(rack.focus,rack.turn);assert.equal(rack.moving,false)
  assert.equal(rack.dolly,1)
 }
 selectBottle(rack,-1);assert.equal(rack.index,0)
 rack.open=false
 for(let j=0;j<50;j++)tickSampler(rack,1/60,false)
 assert.equal(rack.dolly,0)
})
test('分层采水 · 不能在水面、切换中、已封存或视图外重复取样',()=>{
 const rack=createSampler()
 setImmersion(rack,1,.5)
 assert.equal(collectBottle(rack),false)
 rack.open=true
 for(const h of [-.001,.083,0,NaN]){
  setImmersion(rack,h+.5,h);assert.equal(collectBottle(rack),false)
 }
 selectBottle(rack,7)
 setImmersion(rack,1.28,.78);assert.equal(collectBottle(rack),false)
 for(let t=0;t<55;t++)tickSampler(rack,.016,false)
 assert.ok(collectBottle(rack))
 tickSampler(rack,.14,false)
 assert.ok(rack.closing[7]>0&&rack.closing[7]<1)
 setImmersion(rack,1.52,1.02)
 assert.equal(collectBottle(rack),false);assert.equal(rack.stored[7].depth,1.28)
 assert.equal(extremePair(rack),null)
 for(let i=0;i<7;i++){
  selectBottle(rack,i,true);setImmersion(rack,1+i*.2,.5+i*.2)
  assert.ok(collectBottle(rack))
 }
 assert.equal(rack.count,8)
 const {high,low,span,difference}=extremePair(rack)
 assert.equal(high.id,6);assert.equal(low.id,0)
 close(span,1.2);close(difference,span*1.025*9.8)
 tickSampler(rack,.002,true);assert.ok(rack.closing.every(v=>v===1))
 resetBottles(rack);tickSampler(rack,0,true)
 assert.equal(rack.count,0);assert.ok(rack.closing.every(v=>v===0))
 assert.ok(rack.stored.every(v=>v===null))
})
test('分层采水 · 实际 Blender 坐标、双端行程和船体倾斜下的取样位置',async()=>{
 const bytes=await readFile(new URL('../public/covers/coast-ship.glb',import.meta.url))
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const sensor=scene.getObjectByName('WaterSampler'),valves=scene.getObjectByName('BottleValves')
 assert.equal(valves.parent,sensor)
 const pieces=[]
 valves.traverse(node=>{
  if(!node.isMesh)return
  const p=node.geometry.attributes.position
  pieces.push({p,rest:Array.from({length:p.count},(_,j)=>p.getY(j))})
 })
 assert.ok(pieces.length>0)
 const move=makePlungers(sensor),rack=createSampler()
 for(let bottle=0;bottle<8;bottle++){
  rack.closing.fill(0);rack.closing[bottle]=1;move(rack)
  let top=0,bottom=0
  for(const {p,rest} of pieces){
   for(let i=0;i<p.count;i++){
    const id=bottleIndex(p.getX(i),p.getZ(i))
    const delta=p.getY(i)-rest[i]
    if(id!==bottle){close(delta,0);continue}
    if(rest[i]>midY){close(delta,-stroke);top++}
    else{close(delta,stroke);bottom++}
   }
  }
  assert.ok(top>60&&bottom>60)
 }
 rack.closing.fill(0);move(rack)
 const surface=(x,z,t)=>.07*Math.cos(z*2+t)+.035*x
 const update=registerBottles(sensor,surface)
 rack.open=true
 sensor.rotation.set(.073,.64,-.133);sensor.position.y=-.6
 for(let i=0;i<8;i++){
  selectBottle(rack,i,true);update(rack,3.1)
  const {x,z}=bottleAxes[i]
  const ref=sensor.localToWorld(new T.Vector3(x,midY,z))
  close(rack.center,surface(ref.x,ref.z,3.1)-ref.y)
  const top=sensor.localToWorld(new T.Vector3(x,midY+.5,z))
  close(rack.head,surface(top.x,top.z,3.1)-top.y)
 }
})

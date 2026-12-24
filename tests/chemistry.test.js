import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {models} from '../src/library/models.js'
import {guides} from '../src/library/prompts.js'
import {T,kit} from '../src/library/rigs/kit.js'
import {airBalance,tubeMeasures,flameState} from '../src/library/rigs/gas-lab.js'
import {reactionAt,ionBalance} from '../src/library/rigs/solutions.js'
import {snapTo,increment,measure} from '../src/library/parameters.js'

const chem=[0,1,4,7,8,9,14,19,21,25,26,31,32,35,36,45,46,49,50,53,56,58,59,66,67,69,70,72,73,77,88,91,99]
let table,diagram
runInNewContext(readFileSync('public/subjects/core/chem.js','utf8'),{window:{OrbitSubject(_key,r,d){table=r;diagram=d}}})
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`)

test('化学实验 · 每个关键位置均可精确定位，标尺和图解都有对应操作',()=>{
 for(const i of chem){
  const id='chem-'+i,c={id,index:i,group:'chem'},guide=guides[id]
  assert.equal(typeof models[id],'function',id)
  assert.ok(guide?.prompt&&guide.reason&&guide.caution,id)
  assert.ok(new Set(guide.stops.map(x=>x[0])).size>=2,id)
  for(const [t] of guide.stops){assert.ok(t>=0&&t<=1,id);close(snapTo(c,t),t);assert.ok(measure(c,table[i],t),id)}
 }
 for(const [index,n] of [[0,10],[1,10],[4,60],[25,100],[29,12],[32,14],[33,14],[44,1],[45,12],[48,6],[56,12],[67,1],[68,1],[90,2],[91,1]]){
  const c={id:'chem-'+index}
  for(let k=1;k<=n;k++)close(snapTo(c,(k-1)/n+increment(c)),k/n)
  assert.ok(diagram.surface(index),String(index))
 }
 assert.equal(measure({id:'chem-32'},table[32],.5),'pH 7')
 assert.equal(measure({id:'chem-48'},table[48],5/6),'S')
 assert.equal(measure({id:'chem-90'},table[90],.5),'钠')
})

test('钟罩、量管与气层 · 分母、增量和熄灭顺序',()=>{
 for(let k=0;k<=1000;k++){
  const t=k/1000,{count,remaining,fraction,below}=airBalance(t),[h,o]=tubeMeasures(t)
  assert.equal(count+remaining,10);close(fraction*100+below,20);close(fraction,count/50)
  close(h,2*o);assert.deepEqual(flameState(t),[401-298*t>289,401-298*t>170])
 }
 assert.deepEqual(airBalance(.8),{count:8,remaining:2,fraction:.16,below:4});assert.deepEqual(tubeMeasures(0),[0,0]);assert.deepEqual(tubeMeasures(1),[6,3])
})

test('沉淀 · 两次澄清、可逆显色和固液之间的粒子守恒',()=>{
 for(const i of [36,50]){
  const before=reactionAt(i,0),during=reactionAt(i,.5),after=reactionAt(i,1)
  assert.equal(before.extent,0);assert.equal(during.extent,1);assert.equal(after.extent,0)
  assert.notEqual(before.caption,after.caption)
 }
 for(let k=0;k<=12;k++)assert.deepEqual(ionBalance(k/12),{free:12-k,bound:k})
})

test('化学三维模型 · 往返拖动后读数复现，批量粒子有限，离课时注销交互',()=>{
 for(const i of chem){
  const id='chem-'+i,c={id,index:i,group:'chem'},g=kit(new T.Group())
  // Canvas-backed labels and shadows are exercised in the offline browser test.
  g.disk=g.label=()=>{}
  try{
   const rig=models[id](g,c),update=t=>rig.update(t,2*t),readings=new Set()
   if(![19,58,59,72,77].includes(i))assert.ok(g.handles.length||g.grips.length,id)
   const first=update(0)
   for(const v of [0,.021,.35,.5,.68,.98,1,.59,.04,0]){
    const reading=update(v);assert.ok(typeof reading==='string'&&reading.trim(),id)
    assert.doesNotMatch(reading,/NaN|undefined|Infinity/,id);readings.add(reading)
    g.root.updateWorldMatrix(true,true)
    g.root.traverse(m=>{
     assert.ok(m.matrixWorld.elements.every(Number.isFinite),id)
     if(m.isInstancedMesh){assert.ok(Number.isInteger(m.count)&&m.count>=0&&m.count<=m.instanceMatrix.count,id);assert.ok(m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite),id)}
    })
   }
   assert.ok(readings.size>=2,id);assert.equal(update(0),first,id)
  }finally{g.dispose()}
  for(const refs of [g.grips,g.handles,g.tags,g.root.children])assert.equal(refs.length,0,id)
 }
})

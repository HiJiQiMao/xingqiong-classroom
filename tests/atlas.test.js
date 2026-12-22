import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {models} from '../src/library/models.js'
import {guides} from '../src/library/prompts.js'
import {snapTo} from '../src/library/parameters.js'
import {termAt,tideState,daytime,horizonPoint} from '../src/library/rigs/astronomy.js'
import {encodeDirectory,decodeDirectory} from '../src/library/directory.js'
import {subjectIndex} from '../scripts/subject-index.mjs'
import {describe} from '../src/library/course-model.js'

let geo
runInNewContext(readFileSync('public/subjects/geo.js','utf8'),{window:{OrbitSubject(_,rows,draw){geo=draw}}})
const close=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<epsilon,`${a} ≠ ${b}`)

test('星图 · 二十四节气与圆盘逐点对应，二分二至直射点正确',()=>{
 const steps='春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 惊蛰'.split(' ')
 const dial=geo.surface(9)
 steps.forEach((name,j)=>{
  const a=j*Math.PI/12,{name:got,deg,delta}=termAt(j/23)
  assert.equal(got,name);assert.equal(deg,j*15);close(dial.at(450+292*Math.cos(a),260-228*Math.sin(a),0,true),j/23)
  if(j%6===0)close(delta,[0,23.44,0,-23.44][j/6])
 })
 for(const id of ['geo-9','geo-11','geo-26']){
  assert.ok(models[id]);for(const [p] of guides[id].stops)close(snapTo({id},p),p)
 }
})

test('太阳日轨 · 北纬四十度，日出日落在地平圈上且昼长随直射点北移而增加',()=>{
 let last=0
 for(let j=0;j<=200;j++){
  const state=daytime(j/200),am=horizonPoint(state,0),pm=horizonPoint(state,1),noon=horizonPoint(state,.5)
  assert.ok(state.hours>last);last=state.hours
  close(am[1],0);close(pm[1],0);assert.ok(am[0]>0&&pm[0]<0);close(am[0],-pm[0]);close(am[2],pm[2])
  close(Math.asin(noon[1])*180/Math.PI,state.altitude)
  close(Math.hypot(...horizonPoint(state,.37)),1);assert.ok(noon[2]>0)
 }
 close(daytime(.5).hours,12);close(daytime(.5).altitude,50);close(daytime(0).altitude,26.56);close(daytime(1).altitude,73.44)
})

test('朔望和两弦 · 理想潮汐分量相加、抵消并保持半月对称',()=>{
 for(const t of [0,.5,1]){close(tideState(t).relative,1);assert.ok(tideState(t).spring)}
 for(const t of [.25,.75]){close(tideState(t).relative,.54/1.46);assert.ok(!tideState(t).spring)}
 for(let i=0;i<=180;i++)close(tideState(i/360).relative,tideState(i/360+.5).relative)
})

test('目录 · 仅首次搜索解码全文，同步检查主课和拓展的检索范围',()=>{
 const source=subjectIndex(),{catalog,search}=encodeDirectory(source);let calls=0
 const restored=decodeDirectory(JSON.parse(JSON.stringify(catalog)),()=>{calls++;return search})
 const rich=restored.map(c=>describe(c,models))
 assert.equal(calls,0);assert.equal(restored.length,source.length)
 restored.forEach((entry,i)=>{
  assert.deepEqual({...entry,search:entry.search},source[i],entry.id)
  const original=describe(source[i],models)
  for(const key of ['keyTitle','keyPractice','keyTopic','keyFull'])assert.equal(rich[i][key],original[key],entry.id)
 })
 assert.equal(calls,1)
})

import {T,kit} from '../src/library/rigs/kit.js'
import {shoreLevel,meanderState} from '../src/library/rigs/geography.js'
import {groundLine,shoreX} from '../src/library/rigs/coasts.js'
import {slopeWind} from '../src/library/rigs/weather.js'
import {calcite} from '../src/library/rigs/karst.js'

let extra
runInNewContext(readFileSync('public/subjects/core/geoPlus.js','utf8'),{window:{OrbitSubject(_,rows,draw){extra=draw}}})
test('地理图解 · 每一课的操作点、离线素材和缩略图均可用',()=>{
 for(const [group,count,draw] of [['geo',31,geo],['geoPlus',15,extra]]){
  for(let i=0;i<count;i++){
   const id=group+'-'+i,field=draw.surface(i)
   assert.ok(guides[id]?.stops.length>=3&&guides[id].reason&&guides[id].caution,id)
   for(const [t] of guides[id].stops)close(snapTo({id},t),t)
   assert.ok(field.description&&typeof field.at==='function',id);assert.ok(typeof draw.cover==='function',id)
   for(const n of draw.assets(i))assert.ok(readFileSync(`public/covers/${n}.webp`).length>600,n)
   const values=[]
   for(let y=50;y<520;y+=40)for(let x=50;x<900;x+=40){const v=field.at(x,y,.5,true);if(v!=null){assert.ok(Number.isFinite(v),id);values.push(v)}}
   assert.ok(Math.max(...values)-Math.min(...values)>.74,id)
  }
 }
 for(const p of [0,.2,.43,.615,.77,1]){
  close(geo.surface(15).at(625,260+79*p),p);close(extra.surface(7).at(167,381-104*p),p)
  close(extra.surface(10).at(282,76+360*p),p);close(extra.surface(1).at(450,256-126*p),p)
 }
})
test('海岸风险 · 按厘米判断连通路面、住宅与观景台，剖面和水面相交',()=>{
 let lastX=-Infinity
 for(let k=0;k<=100;k++){
  const {level,rise,road,homes,deck}=shoreLevel(k/100),x=shoreX(level)
  close(level,80+k);close(rise,k);assert.equal(road,k>=30);assert.equal(homes,k>=90);assert.ok(!deck)
  close(groundLine(x),level,1e-6);assert.ok(x>lastX);lastX=x
 }
})
test('地貌演化 · 边滩逐渐加宽，主流线偏向凹岸，最后两处沉积恰好相接',()=>{
 let gap=Infinity
 for(let i=0;i<=30;i++){
  const {mid,bank,fast,bar}=meanderState(i/30)
  assert.ok(fast(0)<=mid(0)&&bar(0)<=bank(0));assert.ok(fast(3.5)>=mid(3.5))
  const g=calcite(i/30);assert.ok(g.gap>=0&&g.gap<gap);gap=g.gap;close(g.stalactite-g.stalagmite,g.gap)
 }
 close(gap,0);assert.ok(calcite(1,1.21,.032,.72).gap>.1)
 for(const t of [0,.2,.4,.5]){
  close(slopeWind(t).speed,slopeWind(1-t).speed);close(slopeWind(t).sign,-slopeWind(1-t).sign)
 }
 assert.equal(slopeWind(0).sign,1);assert.equal(slopeWind(.5).sign,0)
})
test('地理沙盘 · 所有几何坐标有限，临界点往返与操作注册一致',()=>{
 for(const id of ['geo-24','geoPlus-6','geoPlus-7','geoPlus-1']){
  const [group,n]=id.split('-'),l=kit(new T.Group());l.disk=l.label=()=>{}
  try{
   const c={id,group,index:Number(n)},rig=models[id](l,c)
   for(const [t] of guides[id].stops)close(snapTo(c,t),t)
   assert.ok(l.grips.length);const first=rig.update(0,0)
   for(const t of [0,.29,.3,.5,.89,.9,1,.783,.035]){
    assert.doesNotMatch(rig.update(t,t*3),/NaN|undefined|Infinity/);l.root.updateWorldMatrix(true,true)
    const checked=new Set();l.root.traverse(obj=>{
     assert.ok(obj.matrixWorld.elements.every(Number.isFinite),id)
     const geo=obj.geometry;if(!geo||checked.has(geo))return;checked.add(geo)
     for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite),id)
    })
   }
   assert.equal(first,rig.update(0,0))
  }finally{l.dispose()}
  assert.equal(l.root.children.length+l.tags.length+l.grips.length+l.handles.length,0)
 }
})

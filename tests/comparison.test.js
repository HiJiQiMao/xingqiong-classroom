import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {kit} from '../src/library/rigs/kit.js'
import {splitRects,pointerSession,viewBetween} from '../src/library/view-geometry.js'
import {pairExperiment,initialPeer} from '../src/podium/experiment.js'
import {stationSeries} from '../src/podium/station-series.js'
import {initialValues,stations} from '../src/physics3.js'

test('horizontal and portrait splits share one boundary and cover all the pixels',()=>{
 for(const [w,h] of [[1281,561],[1919,845],[375,613],[387,705],[505,501]]){
   const rects=splitRects(w,h,true),[l,r]=rects
   assert.equal(l.width*l.height+r.width*r.height,w*h)
   assert.ok(l.width===r.x||l.height===r.y)
   assert.equal(r.x+r.width,w);assert.equal(r.y+r.height,h)
   assert.deepEqual(splitRects(w,h,false),[{x:0,y:0,width:w,height:h}])
 }
})
test('pinch from a grip suppresses part editing and taps until all fingers leave',()=>{
 const ptr=pointerSession();assert.equal(ptr.down(1,0,0),true);assert.equal(ptr.move(1,2,2,5).type,'ignore')
 assert.equal(ptr.down(2,102,2),false);assert.deepEqual(ptr.move(2,202,2),{type:'pinch',ratio:2})
 ptr.down(3,20,150);assert.equal(ptr.move(3,40,160).type,'ignore');ptr.up(3)
 assert.equal(ptr.up(1).tap,false);assert.equal(ptr.move(2,290,20).type,'ignore');assert.deepEqual(ptr.up(2),{tap:false,last:true})
 assert.equal(ptr.up(2),null);ptr.down(4,0,0);assert.deepEqual(ptr.up(4),{tap:true,last:true})
})
test('view flies across the short arc, logarithmic scale and exact end pose',()=>{
 const current=viewBetween([Math.PI-.1,0,1],[-Math.PI+.1,.4,2],.5)
 assert.ok(Math.abs(current[0]-Math.PI)<1e-10);assert.equal(current[1],.2);assert.equal(current[2],Math.sqrt(2))
})
test('one physical clock holds the early landing until its partner lands',()=>{
 const e=pairExperiment({id:'physics-105'},0,1,t=>({duration:.5+t}))
 assert.equal(e.unit,'s');e.seek(.72);assert.deepEqual(e.sample().map(s=>[s.t,s.time,s.held]),[[0,.5,true],[1,.72,false]])
 e.swap();assert.equal(e.at,null);e.seek(99);assert.equal(e.at,1.5);assert.equal(e.sample()[0].t,1)
 e.set(1,.8);assert.equal(e.at,null);e.set(1,Infinity);assert.equal(e.sample()[1].t,.8)
})
test('non-time courses expose progress, discrete contour levels snap and never invent seconds',()=>{
 const e=pairExperiment({id:'geo-2'},1,0)
 assert.equal(e.unit,'%');assert.equal(e.sample()[0].t,1);e.seek(.2);assert.equal(e.sample()[0].t,0)
 assert.equal(initialPeer([{value:.1},{value:.4},{value:1}],.4),1)
 assert.equal(initialPeer([],1),0)
})
test('every classic comparison changes just the selected variable and leaves saved conditions untouched',()=>{
 for(const id of Object.keys(stations)){
   const original=initialValues(id),s=stationSeries(id,original)
   for(const [key,,[lo,hi]] of s.variables){
     s.choose(key);s.change(0,lo-100);s.change(1,hi+100)
     for(const k of Object.keys(original))assert.equal(s.values[0][k]===s.values[1][k],k!==key)
     for(const f of [0,.5,1])assert.ok(s.compareAt(f).frames.every(t=>Number.isFinite(t)&&t>=0))
     const results=[s.reading(0),s.reading(1)];assert.ok(results.every(x=>!(/undefined|NaN|Infinity/.test(x))))
     s.swap();assert.equal(s.reading(0),results[1]);assert.deepEqual(original,initialValues(id))
   }
 }
 const bend=stationSeries('bend',{...initialValues('bend'),angle:41});assert.match(bend.reading(1),/全反射/)
 const swing=stationSeries('pendulum',initialValues('pendulum'));assert.equal(swing.reading(0),swing.reading(1));swing.choose('length');assert.notEqual(...swing.compareAt(.5).frames)
})
test('shared textures survive; private textures, material, geometry and callbacks are released exactly once',()=>{
 const root=new THREE.Group(),lab=kit(root),shared=new THREE.Texture(),local=new THREE.Texture(),geo=new THREE.BoxGeometry(),mat=new THREE.MeshStandardMaterial({map:shared,normalMap:local,roughnessMap:local})
 shared.userData.shared=true
 const mesh=new THREE.InstancedMesh(geo,mat,2);root.add(mesh);lab.shell(mesh)
 const released=[]
 for(const [i,asset] of [shared,local,geo,mat,mesh].entries())asset.addEventListener('dispose',()=>released.push(i))
 lab.onRelease(()=>released.push(5));lab.dispose();lab.dispose();assert.deepEqual(released.sort(),[1,2,3,4,5]);assert.equal(root.children.length,0);assert.equal(lab.shells.size,0)
})

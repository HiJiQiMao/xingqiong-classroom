import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {ribbonPoints,sectorShape} from '../src/library/rigs/geometry.js'
import {plotSize} from '../src/library/rigs/glasshouse.js'
import {kit,T} from '../src/library/rigs/kit.js'
import {mathPaths} from '../src/library/math-paths.js'
import {models} from '../src/library/models.js'
import {guides} from '../src/library/prompts.js'
import {plateNames} from '../src/library/registry.js'
import {snapTo} from '../src/library/parameters.js'

const same=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`)
const length=(a,b=[0,0,0])=>Math.hypot(...a.map((x,j)=>x-b[j]))

test('纸盒 · 每一度的两段线都在折痕相接且各长五格',()=>{
 for(let i=0;i<=90;i++){
  const [a,m,b]=ribbonPoints(i/90)
  same(length(a,m)/.8,5);same(length(b,m)/.8,5)
  same(length(a,b)/.8,Math.sqrt(82+18*Math.sin(i*Math.PI/180)))
 }
 same(length(ribbonPoints(1)[0],ribbonPoints(1)[2])/.8,10)
})
test('纸样 · 181 个圆心角逐档卷起，母线和弧长保持不变，末端两条边准确闭合',()=>{
 for(let alpha=90;alpha<=270;alpha++){
  for(const v of [0,.04,.3,.5,.9,.999,1]){
   const shape=sectorShape(alpha,v),point=shape.point
   same(shape.arc,8*alpha*Math.PI/180);same(shape.sweep*shape.r,shape.arc)
   for(let i=0;i<=10;i++)same(length(point(i/10)),8)
   same(length(point(.348001),point(.348))*1e6,shape.arc,1e-7)
   if(v===1){same(length(point(0),point(1)),0);same(shape.r,alpha/45);same(point(0)[1],-shape.h)}
   if(v===0)for(let j=0;j<=8;j++)same(point(j/8)[2],0)
  }
 }
})
test('温室 · 所有宽度乘长度均为十二平方米，种植与窗框实例始终在容量内',()=>{
 const lab=kit(new T.Group());lab.disk=()=>lab.group()
 try{
  const rig=models['math-9'](lab)
  for(let i=0;i<=60;i++){
   const {width,depth,area}=plotSize(i/60);same(width,2+i/10);same(width*depth,area);same(area,12)
   assert.match(rig.update(i/60),/12 m²/)
   lab.root.traverse(o=>{if(o.isInstancedMesh){assert.ok(o.count>0&&o.count<=o.instanceMatrix.count);assert.ok(o.instanceMatrix.array.every(Number.isFinite))}})
  }
 }finally{lab.dispose()}
})
test('数学精讲 · 每课只解码对应场景，每步目标和三维预设都可用滑杆精确达到',()=>{
 let diagram
 runInNewContext(readFileSync('public/subjects/core/math.js','utf8'),{window:{OrbitSubject(k,rows,d){assert.equal(k,'math');assert.equal(rows.length,12);diagram=d}}})
 let n=0
 for(const [i,steps] of mathPaths.entries()){
  const id='math-'+i,c={id,index:i,group:'math'},assets=plateNames(c.group,diagram,i)
  for(const file of assets)assert.ok(readFileSync(`public/covers/${file}.webp`).length>600,file)
  assert.ok(assets.length<=4);assert.deepEqual([...assets],[...diagram.assets(i)])
  for(const [,target] of steps){same(snapTo(c,target),target);n++}
  if(models[id])for(const [target]of guides[id].stops)same(snapTo(c,target),target)
 }
 assert.equal(n,48)
})

import {bearing} from '../src/library/rigs/harbour.js'
import {proofPieces} from '../src/library/rigs/dissection.js'
test('海湾 · 逐度以视线向量独立求角，两个重合位置没有定义，240° 弧不会误取补角',()=>{
 const A=bearing(30/360).spot,B=bearing(150/360).spot
 for(let i=0;i<=360;i++){
  const {spot:p,arc,intercept,sight}=bearing(i/360),distA=length(p,A),distB=length(p,B)
  same(Math.hypot(p[0],p[2]),2.7)
  if(!distA||!distB){assert.equal(sight,null);assert.equal(arc,null);assert.equal(intercept,null);continue}
  const dot=p.reduce((z,v,j)=>z+(A[j]-v)*(B[j]-v),0)
  same(Math.acos(dot/distA/distB)*180/Math.PI,sight)
  same(intercept,sight*2);same(intercept,arc[1]-arc[0]);assert.ok(i<=arc[0]||i>=arc[1])
 }
})
test('重排方砖 · 101 次移动中四个全等三角形各边不变，两种摆法准确覆盖外框余下部分',()=>{
 for(let i=0;i<5;i++)for(let j=0;j<=100;j++){
  const {a,b,s,free,pieces}=proofPieces(i/4,j/100)
  same(free,a*a+b*b);same(free+2*a*b,s*s)
  for(const {corners:[O,A,B],lift} of pieces){
   assert.ok(lift>=0);same(length(O,A),a);same(length(O,B),b);same(length(A,B),Math.sqrt(free))
   for(const [x,z] of [O,A,B])assert.ok(x>=-1e-8&&x<=s+1e-8&&z>=-1e-8&&z<=s+1e-8)
  }
  if(j!==0&&j!==100)continue
  // Independently classify points in a fine lattice away from the edges.
  for(let m=0;m<s*8;m++)for(let n=0;n<s*8;n++){
   const x=(m+.314)/8,z=(n+.745)/8
   const inside=pieces.filter(({ang,x:X,z:Z})=>{
    const p=(Math.cos(ang)*(x-X)+Math.sin(ang)*(z-Z))/a
    const q=(Math.cos(ang)*(z-Z)-Math.sin(ang)*(x-X))/b
    return p>=0&&q>=0&&p+q<1
   })
   assert.ok(inside.length<=1)
   if(!j)assert.equal(!inside.length,(x<a&&z<a)||(x>a&&z>a))
   else{
    const u=(x-a)*b+z*a,v=-(x-a)*a+z*b
    assert.equal(!inside.length,u>=0&&u<=free&&v>=0&&v<=free)
   }
  }
 }
})

import {jetState} from '../src/library/rigs/parabola.js'
test('喷泉 · 平移 61 档后，顶点、落点和每条水柱的跨度不变',()=>{
 for(let i=0;i<=60;i++){
  const {at,h,top,left,right}=jetState(i/60)
  same(h,i/10-3);same(top,4);same(right-left,4);same(at(0)[0],left);same(at(1)[0],right)
  for(let j=0;j<=128;j++){
   const [x,y]=at(j/128)
   same(y,4-(x-h)**2);same(y,at(1-j/128)[1]);if(j===64)same(top,y)
  }
 }
})

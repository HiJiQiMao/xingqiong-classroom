import {scaleReading,instruments} from '../src/library/rigs/scales.js'
import assert from 'node:assert/strict'
import test from 'node:test'
test('every vernier alignment matches its indicated main-scale division',()=>{
 for(let j=0;j<=9;j++){
  const {value,tick}=scaleReading(80,j/9);assert.equal(j,tick);assert(Math.abs(value+j*.9-(12+j))<1e-9)
  for(let k=0;k<10;k++)assert.equal(Math.abs(value+k*.9-Math.round(value+k*.9))<1e-9,j===k)
 }
})
test('micrometer travel follows the 0.5 mm screw pitch, the voltmeter reads 10 V at full scale',()=>{
 for(let j=0;j<=49;j++){
  const {value,turn}=scaleReading(81,j/49);assert(Math.abs((value-3.5)-.5*turn/(2*Math.PI))<1e-9)
 }
 assert.equal(scaleReading(81,1).reading,'3.990 mm')
 for(let j=0;j<=100;j++)assert.equal(scaleReading(84,j/100).value,j/10)
 for(const [i,s] of Object.entries(instruments))assert.equal(scaleReading(+i,1).tick,s.last)
})
import {takeReading} from '../src/library/course-model.js'
test('changing meter range preserves the pointer angle and independent notebook samples',()=>{
 let samples=[]
 for(const span of [10,50,2.5,10]){
  const a=scaleReading(84,.6,span);assert.equal(a.tick,60);assert.equal(a.value,.6*span)
  samples=takeReading(samples,.6,a.caption,'60 格',span)
 }
 assert.deepEqual(samples.map(x=>x.span),[50,2.5,10]);assert.equal(scaleReading(84,.01,2.5).reading,'0.025 V')
})
import {displacementStone} from '../src/library/rigs/fluids.js'
import {Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
test('排水法 · 真实几何体积对应 35 mL，31 个档位全部能放进量筒并完全浸没',()=>{
 const r=.875,unit=.0477,geo=displacementStone(r,unit),p=geo.attributes.position
 const a=new Vector3(),b=new Vector3(),c=new Vector3();let volume=0
 for(let j=0;j<p.count;j+=3){
  a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,j+1);c.fromBufferAttribute(p,j+2)
  for(const v of [a,b,c]){assert.ok(Math.hypot(v.x,v.z)<r);assert.ok(v.y>=-1e-6)}
  volume+=a.dot(b.cross(c))/6
 }
 assert.ok(Math.abs(Math.abs(volume)/(Math.PI*r*r*unit)-35)<1e-4)
 for(let j=0;j<=30;j++){
  const {total,value}=scaleReading(18,j/30);assert.equal(total,40+value)
  assert.ok(geo.boundingBox.max.y*Math.cbrt(value/35)<total*unit)
 }
 geo.dispose()
})
test('六种仪器逐格核对 · 图解与三维读数相同，练习画布隐藏结果，切量程保留格数',()=>{
 let draw;runInNewContext(readFileSync('public/subjects/physics.js','utf8'),{window:{OrbitSubject(k,rows,d){draw=d}}})
 const drawn=[]
 const context=new Proxy({fillText(v){drawn.push(String(v))}}, {get(obj,k){return obj[k]||(()=>({addColorStop(){}}))}})
 for(const [id,{last}] of Object.entries(instruments))for(const voltRange of [+id===84?2.5:10,...(+id===84?[10,50]:[])]){
  for(let j=0;j<=last;j++){
   const t=j/last,expected=scaleReading(+id,t,voltRange),key=id+' '+j+'/'+last
   for(const exam of [false,true]){
    drawn.length=0;assert.equal(draw(context,+id,t,0,{voltRange,exam}),expected.caption,key)
    assert.equal(drawn.includes(expected.caption),!exam,key)
   }
  }
 }
})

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

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mooring,cycle,newWave,waveControl,progressWave,sampleWave,waveNumber} from '../src/field/bay/coast/swell.js'

test('测浪浮标 · 改变周期不会改变波高，峰谷之差始终为振幅两倍',()=>{
 const s=newWave(false)
 for(let a=0;a<=55;a++){
  waveControl(s,'amplitude',a)
  for(const period of [26,36,44,56]){
   waveControl(s,'period',period)
   waveControl(s,'crest')
   const crest=sampleWave(s)
   assert.equal(s.running,false)
   assert.ok(Math.abs(crest.speed)<1e-12)
   waveControl(s,'trough')
   const bottom=sampleWave(s)
   assert.equal(crest.height,a/100)
   assert.equal(crest.height-bottom.height,2*a/100)
   assert.equal(crest.height-bottom.height,crest.span)
   assert.ok(Math.abs(bottom.speed)<1e-12)
  }
 }
})

test('测浪浮标 · 固定标尺与系泊中心同相，一波长以外复现相同水位',()=>{
 const s=newWave(false)
 const {x,z,dx,dz}=mooring
 for(const t of [26,31,42,51,56]){
  waveControl(s,'period',t)
  const length=cycle/waveNumber(s.period)
  for(let i=0;i<=240;i++){
   waveControl(s,'phase',i/240)
   const sample=sampleWave(s)
   const ruler=sampleWave(s,x+2.068*dz,z-2.068*dx)
   const next=sampleWave(s,x+dx*length,z+dz*length)
   assert.ok(Math.abs(sample.height-ruler.height)<1e-10)
   assert.ok(Math.abs(sample.height-next.height)<1e-10)
   const nx=(sampleWave(s,x-.00005,z).height-sampleWave(s,x+.00005,z).height)/.0001
   const nz=(sampleWave(s,x,z-.00005).height-sampleWave(s,x,z+.00005).height)/.0001
   assert.ok(Math.abs(nx-sample.nx)+Math.abs(nz-sample.nz)<1e-8)
  }
 }
})

test('测浪浮标 · 切换视角、暂停与步进独立于画面刷新率',()=>{
 for(const fps of [24,30,50,60,90,120]){
  const s=newWave(true)
  s.active=true;progressWave(s,1)
  assert.equal(s.phase,0)
  waveControl(s,'run')
  for(let j=0;j<fps*3;j++)progressWave(s,s.period/(fps*4))
  assert.ok(Math.abs(s.phase-.75)<1e-10)
  s.active=false
  const previous=s.phase
  progressWave(s,123)
  assert.equal(previous,s.phase)
  waveControl(s,'reset')
  for(let i=1;i<=8;i++){
   waveControl(s,'step');assert.equal(s.phase,i%8*.125)
  }
  assert.equal(s.running,false)
  waveControl(s,'phase',2);assert.equal(s.phase,1)
  waveControl(s,'amplitude',NaN);assert.equal(s.amplitude,.42)
  waveControl(s,'period',-1);assert.equal(s.period,2.6)
 }
})

import {addLevel,depthComparison} from '../src/field/bay/coast/depth-meter.js'

test('船尾采水 · 压强对照保留两个水面相对深度，差值由未舍入读数计算',()=>{
 const gear={submerged:false,height:2,samples:[]}
 addLevel(gear);assert.deepEqual(gear.samples,[])
 gear.submerged=true;gear.height=-1.7514;addLevel(gear)
 assert.equal(depthComparison(gear.samples),null)
 gear.height=-2.746;addLevel(gear)
 const result=depthComparison(gear.samples)
 assert.ok(Math.abs(result.depth-.9946)<1e-10)
 assert.ok(Math.abs(result.pressure-.9946*1.025*9.8)<1e-10)
 gear.height=-2.28
 assert.deepEqual(depthComparison(gear.samples),result)
 gear.samples.reverse()
 assert.equal(depthComparison(gear.samples).pressure,-result.pressure)
 addLevel(gear);assert.deepEqual(gear.samples,[])
})


import {lunarView,moonNames} from '../src/field/bay/coast/lunar.js'
test('目镜寻月 · 八个典型月相与潮汐的黄经差逐度衔接',()=>{
 for(let i=0;i<=360;i++){
  const m=lunarView(i),other=lunarView(360-i)
  assert.ok(Math.abs(m.t*360-i)<1e-9)
  assert.ok(Math.abs(m.lit-other.lit)<1e-9)
  assert.ok(Math.abs(m.lit-(1+Math.cos(m.lightAngle))/2)<1e-9)
  if(i%45===0)assert.equal(m.name,moonNames[(i/45)%8])
  if(i>0&&i<180)assert.ok(Math.sin(m.lightAngle)>0)
  if(i>180&&i<360)assert.ok(Math.sin(m.lightAngle)<0)
 }
 assert.equal(lunarView(180).lit,1)
 assert.equal(lunarView(360).lit,0)
 assert.equal(lunarView(90).next,135)
})

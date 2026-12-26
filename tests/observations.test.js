import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {routes,guidance} from '../src/library/observations.js'
import {instruments,scaleReading} from '../src/library/rigs/scales.js'
import {numberKey,meterRanges,measurementStory} from '../src/library/measurement-steps.js'
import {snapTo} from '../src/library/parameters.js'
import {teachingStep} from '../src/podium/slides.js'

const files={}
for(const group of ['bio','physics','geo','chem']){
 runInNewContext(readFileSync('public/subjects/'+(group==='chem'?'core/':'')+group+'.js','utf8'),{window:{OrbitSubject:(id,rows,draw)=>{files[id]={rows,draw}}}})
}
test('分步探究 · 14 门课所有探究点在原滑杆和真实时间轴范围内，序列化时不写入讲稿',()=>{
 let n=0
 for(const [id,list]of Object.entries(routes)){
  const [group,i]=id.split('-'),index=+i,course={id,group,index},byId=new Map([[id,course]])
  const {rows,draw}=files[group];assert.ok(rows[index]);assert.ok(list.length>2)
  for(const [k,mark]of list.entries()){
    const {t,time}=mark;assert.ok(t>=0&&t<=1&&time>=0);assert.ok(Math.abs(t-snapTo(course,t))<1e-8,id)
    const trial=draw.trial?.(index,t);if(time>0)assert.ok(trial&&time<=trial.duration,id)
    if(trial)assert.doesNotMatch(trial.at(time).reading,/NaN|undefined/)
    assert.equal(guidance(id,k),mark);assert.equal(teachingStep({kind:'lesson',id,guideIndex:k},byId).guideIndex,k);n++
  }
  assert.equal(teachingStep({kind:'lesson',id,guideIndex:100},byId).guideIndex,undefined)
 }
 assert.equal(Object.keys(routes).length,14);assert.equal(n,51);assert.equal(guidance('toString',0),undefined)
})
test('分步探究 · 悬浮、临界滑移、质量翻倍和平抛读数与演示一致',()=>{
 const states=n=>routes['physics-'+n].map(({t,time})=>files.physics.draw.trial(n,t).at(time))
 assert.deepEqual(states(31).map(d=>d.net),[0,0,-50,50]);assert.deepEqual(states(70).map(d=>d.sliding),[false,false,true,true])
 assert.deepEqual(states(72).map(d=>d.x),[0,3,1.5,.75]);assert.deepEqual(states(74).map(d=>d.x),[0,3,6,10]);assert.deepEqual(states(74).map(d=>d.y),[0,1.25,5,5])
})
test('仪表 · 分步法覆盖六种量具和所有电压量程，最后一行与原仪表精度一致',()=>{
 for(const [index,{last}]of Object.entries(instruments))for(let i=0;i<=last;i++)for(const range of (+index===84?meterRanges:[10])){
   const steps=measurementStory(+index,i/last,range),sample=scaleReading(+index,i/last,range)
   assert.equal(steps.length,3);assert.equal(steps[2][1],sample.caption);assert.doesNotMatch(JSON.stringify(steps),/undefined|NaN/)
 }
 const byId=new Map([['physics-84',{group:'physics',index:84}]])
 const clean=r=>teachingStep({kind:'lesson',id:'physics-84',showMethod:true,meterRange:r},byId)
 for(const r of meterRanges)assert.equal(clean(r).meterRange,r)
 assert.equal(clean(3).meterRange,undefined);assert.equal(clean(2.5).showMethod,true)
})
test('仪表 · 大屏数字键与选中改写、小数点、末位补零和删除',()=>{
 assert.equal(numberKey('','.').value,'0.');assert.equal(numberKey('0.','.' ).value,'0.')
 assert.equal(numberKey('4.3','0').value,'4.30');assert.equal(numberKey('4.30','back').value,'4.3')
 assert.deepEqual(numberKey('1.30','3',0,1),{value:'3.30',cursor:1});assert.deepEqual(numberKey('1.30','back',2,4),{value:'1.',cursor:2})
 assert.equal(numberKey('12.4','clear').value,'');assert.equal(numberKey('1','e').value,'1')
})

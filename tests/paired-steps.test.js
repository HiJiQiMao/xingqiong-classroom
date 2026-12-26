import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initialValues,stations,solve} from '../src/physics3.js'
import {stationSeries} from '../src/podium/station-series.js'
import {pairQuestion,stationPairQuestion} from '../src/podium/paired-steps.js'
import {teachingStep,importSlides,newSlides} from '../src/podium/slides.js'
import {pairExperiment} from '../src/podium/experiment.js'
const c={id:'physics-72',group:'physics',mode:'space'},byId=new Map([[c.id,c],['english-0',{id:'english-0',group:'english',mode:'read'}]])

test('双屏课单只还原允许的控制量和合法镜头，过滤多余记录、脚本和非数值参数',()=>{
 const deck={...newSlides(),steps:[
  {kind:'station',id:'bend',v:{angle:35},pair:{variable:'angle',a:41.1,b:81.8,position:2,names:['a']}},
  {kind:'lesson',id:c.id,labels:false,camera:[0,4,22],pair:{a:-1,b:.999,curve:true,position:.3,notes:'only on teacher device'}},
  {kind:'lesson',id:c.id,pair:{a:0,b:1},guideIndex:0},
  {kind:'lesson',id:'english-0',pair:{a:0,b:1}},
 ]}
 const {steps}=importSlides(deck,byId).deck
 assert.deepEqual(steps[0].pair,{variable:'angle',a:41,b:80,position:1})
 assert.deepEqual(steps[1].pair,{a:0,b:1,position:.3,curve:true});assert.deepEqual(steps[1].camera,[0,Math.PI/2,2.8]);assert.equal(steps[1].labels,false)
 assert.equal(steps[2].pair,undefined);assert.equal(steps[3].pair,undefined)
 for(const pair of [{a:'foo',b:1,variable:'angle'},{a:0,b:0,variable:'g'},{a:1,b:1,variable:'__proto__'}])assert.equal(teachingStep({...steps[0],pair},byId).pair,undefined)
})
test('装置双屏猜想与真实条件绑定，交换 A、B 后自动更新答案',()=>{
 for(const id of Object.keys(stations)){
  const series=stationSeries(id,initialValues(id))
  for(const [key] of series.variables){
   series.choose(key)
   const before=stationPairQuestion(id,series)
   assert.ok(!/NaN|undefined|Infinity/.test(before.prompt+before.explain));series.swap();const after=stationPairQuestion(id,series)
   assert.equal(after.correct,before.correct>1?before.correct:1-before.correct)
  }
 }
 const b=stationSeries('bend',{angle:41,n:1.5});assert.equal(stationPairQuestion('bend',b).correct,1)
 const p=stationSeries('pendulum',initialValues('pendulum'));assert.equal(stationPairQuestion('pendulum',p).correct,2)
 const m=stationSeries('projectile',initialValues('projectile'));assert.equal(stationPairQuestion('projectile',m).correct,2)
 m.choose('h');assert.notEqual(solve('projectile',m.values[0]).b,solve('projectile',m.values[1]).b);assert.notEqual(stationPairQuestion('projectile',m).correct,2)
})
test('课堂双屏由同一组数值生成问题与图线，取消验证恢复静态比较',()=>{
 const chart=['质量','加速度',t=>6/(1+3*t),v=>String(v)]
 const exp=pairExperiment(c,.5,1)
 assert.equal(pairQuestion([],{a:0,b:1},chart,String).correct,0)
 assert.equal(pairQuestion([],{a:1,b:0},chart,String).correct,1)
 assert.equal(pairQuestion([],{a:1,b:1},chart,String).correct,2)
 const original=exp.sample();exp.seek(1);assert.notDeepEqual(original,exp.sample());exp.seek(null);assert.deepEqual(original,exp.sample())
})

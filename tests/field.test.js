import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {tasks,verifyStep,variations} from '../src/field/inquiry.js'
import {fieldState,sceneBox,waterTrail,ascent,nearest,along,bearingAt,focusText} from '../src/field/state.js'
import {fields,fieldCover,storyKeys,halls,mediaName} from '../src/field/courses.js'
import {photoAlbum} from '../src/field/books.js'
import {teachingStep,newSlides,importSlides} from '../src/podium/slides.js'
import {snapTo} from '../src/library/parameters.js'

const data=name=>readFileSync(new URL('../public/subjects/'+name,import.meta.url),'utf8')
let art
runInNewContext(data('physics.js'),{window:{OrbitSubject:(key,rows,draw)=>{art=draw}}})
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b)
const ids=halls.flatMap(hall=>hall.ids)
const byId=new Map(ids.map(id=>[id,{id,group:id.split('-')[0],index:+id.split('-')[1],mode:id.startsWith('english')?'read':'space'}]))

test('五馆的每个入口、预设、素材和封面都有对应的本地资源',()=>{
 assert.equal(halls.length,5)
 assert.equal(new Set(ids).size,18)
 assert.deepEqual(ids.filter(id=>!id.startsWith('english')).sort(),Object.keys(fields).sort())
 const artNames=new Set(ids.map(id=>'tile-'+fieldCover(id)))
 for(const [id,spec] of Object.entries(fields)){
  assert.ok(spec.modes.length>=2&&spec.stops.length>=3)
  for(const k of spec.assets)artNames.add(k)
  for(const [,v] of spec.stops){
   assert.ok(v>=0&&v<=1)
   const t=snapTo(byId.get(id),v),state=fieldState(id,t,0,art)
   for(const [mode] of spec.modes.entries()){
    const text=focusText({id,t,state,mode})
    for(const message of [state.reading,state.headline,text]){
     assert.ok(typeof message==='string'&&message.length>0,id)
     assert.doesNotMatch(message,/NaN|undefined|Infinity/)
    }
   }
  }
 }
 for(const key of Object.values(storyKeys))for(let n=1;n<=3;n++)artNames.add(key+n)
 const files=readdirSync(new URL('../public/covers/',import.meta.url)).filter(f=>f.startsWith('field-'))
 assert.deepEqual(files.sort(),[...artNames].map(mediaName).sort())
})
test('实景潜艇的 41 档压载量与 101 个释放时刻均满足原课读数和牛顿第二定律',()=>{
 for(let i=0;i<=40;i++){
  const trial=art.trial(31,i/40)
  for(let j=0;j<=100;j++){
   const s=fieldState('physics-31',i/40,j/100,art)
   near(s.mass,80+i);near(s.net,10*(20-i));near(s.a,s.net/s.mass)
   near(s.v,s.a*j/100);near(s.dy,.5*s.a*(j/100)**2)
   assert.equal(s.reading,trial.at(j/100).reading)
   assert.equal(s.fraction,i/40)
  }
 }
})
test('触控命中与示踪共用路线，横竖屏和特写可逆，切换站点不跳段',()=>{
 for(const path of [waterTrail,ascent])for(let i=0;i<=500;i++){
  const t=i/500,[x,y]=along(path,t)
  const box=sceneBox(700+i,780-i,1+t,x,y)
  const [u,v]=box.uv(...box.xy(x,y))
  near(u,x);near(v,y);near(nearest(path,u,v),t)
 }
 assert.deepEqual([0,.2,.4,.6,.8,1].map(t=>fieldState('geo-25',t).i),[0,1,2,3,4,4])
 for(let j=0;j<=50;j++){
  const t=j/50,s=fieldState('geo-22',t),k=fieldState('geoPlus-6',t)
  near(s.metres,100*j);near(s.temperature,24-.6*j)
  near(k.low-k.high,(k.floor-k.roof)*(1-t))
 }
 const span=t=>{const s=fieldState('geo-26',t);return s.low-s.high}
 near(span(0),span(.5));near(span(.25),span(.75));assert.ok(span(0)>span(.25))
})
test('俯视航线与船头共享圆周角，精确落在两座灯塔时没有角度',()=>{
 for(let j=0;j<=360;j++){
  const a=j*Math.PI/180
  const t=bearingAt(120+80*Math.cos(a),62-80*Math.sin(a),120,62)
  const s=fieldState('math-6',snapTo(byId.get('math-6'),t))
  assert.equal(s.sight,j===30||j===150?null:j>30&&j<150?120:60)
  if(s.sight)assert.equal(s.intercept,s.sight*2)
 }
})
test('喷泉轨迹、淡水压强和降温进度随预设联动，焦点和水分方向边界准确',()=>{
 for(let i=0;i<=100;i++){
  const t=i/100,s=fieldState('math-7',t),p=fieldState('physics-27',t)
  near(s.h,6*snapTo(byId.get('math-7'),t)-3);near(s.right-s.left,4);near(p.pressure,10*t)
  for(let j=0;j<=10;j++){
   const [x,y]=s.at(j/10);near(y,4-(x-s.h)**2)
  }
  near(fieldState('chem-31',t).extent,t)
 }
 near(fieldState('physics-15',0).error,1);near(fieldState('physics-15',1).error,0)
 assert.deepEqual([0,.5,1].map(t=>fieldState('bio-0',t).d),[-1,0,1])
})
test('六册写实绘本逐词保留原声与词义，54 个热点不重叠，缺帧回退至插画',async()=>{
 let total=0
 for(const id of [3,5,8,12,14,17]){
  let pages
  runInNewContext(data('panels/'+String(id).padStart(2,'0')+'.js'),{window:{OrbitPanels:(n,frames)=>{pages=frames}}})
  const original={pages},dual=await photoAlbum(id,original,async name=>({name}))
  assert.equal(dual.illustrations,pages)
  assert.equal(dual.pages.length,3)
  for(const [i,frame] of dual.pages.entries()){
   assert.equal(frame.audio,pages[i].audio)
   assert.equal(frame.image.name,'field-'+storyKeys[id]+(i+1))
   for(const [j,[word,zh,x,y]] of frame.spots.entries()){
    total++
    assert.equal(word,pages[i].spots[j][0]);assert.equal(zh,pages[i].spots[j][1])
    assert.ok(x>=30&&x<=870&&y>=30&&y<=490)
    for(const [,,a,b] of frame.spots.slice(0,j))assert.ok(Math.hypot(a-x,b-y)>95)
   }
  }
  assert.equal(await photoAlbum(id,original,async k=>k.endsWith('2')?null:{}),original)
  assert.equal(await photoAlbum(2,original,()=>assert.fail()),original)
 }
 assert.equal(total,54)
})
test('课单只保留已注册实景视角，过滤外部资源、冲突镜头和越界参数，旧课单不变',()=>{
 const id='physics-31',kind='lesson'
 const input={kind,id,value:.4,view:'field',fieldMode:2,labels:false}
 const deck={...newSlides(),steps:[{...input,camera:[1,2,3],reveal:true,url:'forbidden'}]}
 assert.deepEqual(importSlides(deck,byId).deck.steps[0],input)
 for(const mode of [3,-1,Infinity,'1',null,.5])assert.equal(teachingStep({...input,fieldMode:mode},byId).fieldMode,0)
 assert.equal(teachingStep({...input,id:'english-3'},byId).view,undefined)
 for(const view of ['3d','flat'])assert.deepEqual(teachingStep({kind,id,view},byId),{kind,id,view})
 assert.deepEqual(teachingStep({kind,id},byId),{kind,id})
})
test('每一项动手任务都有可达的预设和能区分操作的反馈，静止释放不记完成',()=>{
 assert.deepEqual(Object.keys(tasks).sort(),Object.keys(fields).sort())
 let count=0
 for(const [id,task] of Object.entries(tasks)){
  const results=fields[id].stops.map(([,v])=>{
   const t=snapTo(byId.get(id),v)
   return {state:fieldState(id,t,1,art),phase:1,t}
  })
  for(const [i] of task.steps.entries()){
   const tests=results.map(frame=>verifyStep(id,i,frame))
   assert.ok(tests.some(test=>test.ok&&test.observation&&test.sample.caption&&test.sample.reading),id+' 第 '+i+' 步可达')
   assert.ok(tests.some(test=>!test.ok&&test.hint),id+' 第 '+i+' 步会指出问题')
   count++
  }
  assert.equal(verifyStep(id,task.steps.length,results[0]),null)
 }
 assert.equal(count,26)
 const trial=verifyStep('physics-31',0,{state:fieldState('physics-31',.5,0,art),phase:0,t:.5})
 assert.ok(!trial.ok&&trial.release)
})
test('课单中的绘本画面可往返保存，不接收外部文件或不支持的图册',()=>{
 const kind='lesson'
 for(const picture of ['illustration','photo']){
  const step={kind,id:'english-12',picture,readingMode:'read'}
  assert.deepEqual(teachingStep(step,byId),step)
  assert.equal(teachingStep({...step,id:'geo-25'},byId).picture,undefined)
 }
 assert.equal(teachingStep({kind,id:'english-3',picture:'external-file'},byId).picture,undefined)
})

test('12 道变式均可在原课复验，观测结果与新的条件一致',()=>{
 const checks={
  'geo-25':s=>s.i===3,'geoPlus-6':s=>s.low<s.floor&&s.high<s.low,
  'geo-22':s=>s.metres===2500&&s.temperature===9,'geo-26':s=>s.relative===1&&s.spring,
  'bio-0':s=>s.d<0,'physics-15':s=>s.focus<s.retina&&s.error>0&&s.error<1,
  'physics-31':s=>s.mass===95&&s.net===50&&s.dy>0,
  'physics-27':s=>s.pressure===7.5,'chem-31':s=>!!s.caption,'chem-8':s=>s.headline==='分压下降',
  'math-6':s=>s.deg===210&&s.sight===60,'math-7':s=>s.h===-1&&s.right===1
 }
 assert.deepEqual(Object.keys(variations).sort(),Object.keys(fields).sort())
 for(const [id,{value,time,mode,choices,answer,reason,prompt}] of Object.entries(variations)){
  assert.equal(new Set(choices).size,2)
  assert.ok(fields[id].modes[mode]&&choices[answer]&&reason&&prompt,id)
  const t=snapTo(byId.get(id),value)
  assert.ok(checks[id](fieldState(id,t,time??0,art)),id)
 }
})

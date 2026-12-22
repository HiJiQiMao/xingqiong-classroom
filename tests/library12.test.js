import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {subjectIndex} from '../scripts/subject-index.mjs'
import {describe,select,orderFor,takeReading,nextToReview} from '../src/library/course-model.js'
import {loadGroup} from '../src/library/registry.js'
import {models} from '../src/library/models.js'
import {engineState,gasState,fluxState,reflect} from '../src/library/rigs/laws.js'
const lessons=subjectIndex().map(c=>describe(c,models)),keys=new Set(lessons.map(c=>c.id))
const near=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,`${a} ≠ ${b}`)
test('12.0 • 新课学科、学段、唯一键及三维封面完整',()=>{
 assert.equal(lessons.length,294);assert.equal(keys.size,lessons.length)
 assert.equal(new Set(lessons.map(c=>c.subject)).size,6)
 for(const id of Object.keys(models))assert.ok(keys.has(id),id)
 for(const c of lessons){assert.ok(c.title&&c.question&&c.level&&c.book&&c.topic,c.id);if(c.mode==='space')assert.ok(c.poster&&existsSync('public/'+c.poster),c.id)}
})
test('每节课的三选一题目和备选项均有效，英语词组对应原文',async()=>{
 for(const c of lessons){const row=(await loadGroup(c.group)).rows[c.index];assert.equal(row[0],c.title);assert.equal(new Set(row.slice(5,8)).size,3,c.id)
  for(let n=0;n<6;n++)assert.deepEqual([...orderFor(c.id,n)].sort(),[0,1,2])
  if(c.mode==='read'){assert.equal(row[11].lines.length,3);for(const [en,zh,phrase,hint]of row[11].lines){assert.ok(en&&zh&&phrase&&hint,c.id);assert.ok(en.toLowerCase().includes(phrase.toLowerCase()),`${c.id} ${phrase}`)}}
 }
})
test('搜索词、学科、进度与收藏同时生效',()=>{
 const fav=new Set(['physics-42','math-1']),past={'physics-42':{date:23,correct:false},'math-1':{date:33,correct:true}}
 const find=f=>select(lessons,f,fav,past).map(c=>c.id)
 assert.deepEqual(find({status:'recent'}),['math-1','physics-42']);assert.deepEqual(find({subject:'物理',saved:true,mode:'space',query:'曲轴 活塞'}),['physics-42']);assert.deepEqual(find({saved:true,status:'passed'}),['math-1']);assert.equal(nextToReview(past,lessons)[0].id,'physics-42')
})
test('记录保留最近六个参数并更新同位置的观察',()=>{
 let samples=[];for(let j=0;j<8;j++)samples=takeReading(samples,j/10,String(j),'')
 assert.equal(samples.length,6);samples=takeReading(samples,.4,'重新观察','');assert.equal(samples.length,6);assert.equal(samples.at(-1).reading,'重新观察');assert.equal(samples[0].value,.2)
})
test('四冲程曲柄半径、连杆长度、止点、气门与方向',()=>{
 for(let n=0;n<=720;n++){const {x,pin,piston,axis,r,length,stage,liftIn,liftOut}=engineState(n/720);near(Math.hypot(x,pin-axis),r);near(Math.hypot(x,pin-piston),length);near(liftIn*liftOut,0);if(stage===1||stage===2)near(liftIn+liftOut,0);if(n%180===0)near(piston,axis+length+(n%360===0?r:-r))}
 assert.deepEqual([.125,.375,.625,.875].map(t=>engineState(t).name),['吸气','压缩','做功','排气'])
})
test('等温与绝热模型分别满足对应的不变量，发电机电动势按正弦变号',()=>{
 for(let j=0;j<=1000;j++){const t=j/1000,a=gasState(t,true),b=gasState(t,false);near(a.pressure*a.volume,200);near(b.kelvin*b.fraction**.4,300);near(b.pressure*b.fraction**1.4,40);const pos=reflect(-3.5+t*25);assert.ok(pos>=0&&pos<=1)}
 for(const [j,u] of [0,10,0,-10,0].entries())near(fluxState(j/4).voltage,u)
})

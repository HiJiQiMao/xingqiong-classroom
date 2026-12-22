import test from 'node:test'
import assert from 'node:assert/strict'
import {subjectIndex} from '../scripts/subject-index.mjs'
import {primaryFile} from '../src/library/lesson-files.js'
import {liveMath} from '../src/library/math-live.js'
import {mathPaths} from '../src/library/math-paths.js'
import {describe,select} from '../src/library/course-model.js'
import {models} from '../src/library/models.js'
import {courses} from '../src/courses.js'
import {practicePage} from '../scripts/practice-page.mjs'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const lessons=subjectIndex().map(c=>describe(c,models)),extras=lessons.filter(c=>c.practice)
test('课程中心提供 325 个主课入口，147 节拓展按学科、下标和名称一一对应',()=>{
 assert.equal(lessons.length,294);assert.equal(courses.length,31);assert.equal(extras.length,147)
 assert.equal(new Set([...lessons,...courses].map(e=>e.id)).size,325)
 for(const [k,count] of Object.entries({math:12,chem:100,geoPlus:15,english:20})){
  const linked=extras.filter(c=>c.group===k);assert.equal(linked.length,count)
  const source=`public/subjects/${k}.js`;assert.notEqual(source,'public/'+primaryFile(k))
  runInNewContext(readFileSync(source,'utf8'),{window:{OrbitSubject(key,rows,draw){
   assert.equal(key,k);assert.equal(rows.length,count)
   rows.forEach(([title,question],i)=>{
    assert.equal(linked[i].index,i);assert.equal(linked[i].practice.title,title)
    assert.equal(linked[i].practice.question,question);assert.equal(linked[i].practice.spatial,draw.spatial?.includes(i)??false)
   })
  }}},{timeout:3000})
 }
})
test('拓展课标题能搜索，不重复主课数量，拓展与教材筛选可叠加',()=>{
 const choose=(mode,query='',subject='全部')=>select(lessons,{mode,query,subject},new Set(),{})
 assert.equal(choose('practice').length,147);assert.equal(choose('practice','','数学').length,12)
 assert.equal(choose('practice','','地理').length,15);assert.equal(choose('practice','','物理').length,0)
 for(const c of extras)assert(choose('',c.practice.title).includes(c))
 assert.equal(choose('practice','把斜边放进方框')[0].id,'math-3')
 const page=practicePage();assert(page.includes('id="exit-practice"'));assert(page.includes('orbit-activities'))
 assert(!/<script\s+src=|<img\s+src=|<link\s+/i.test(page))
})
test('十二节数学精讲的 48 步均可显示当前值，特殊位置与图一致',()=>{
 let count=0
 for(const [i,steps] of mathPaths.entries())for(const [j] of steps.entries()){
  for(let n=0;n<=1000;n++)assert.doesNotMatch(liveMath(i,j,n/1000),/NaN|undefined|Infinity|\+ −/)
  count++
 }
 assert.equal(count,48);assert.equal(liveMath(3,0,.75),'5² + 4² = 41 平方格')
 assert.equal(liveMath(3,3,.25),'c² = 7² − 24 = 25')
 assert.match(liveMath(4,2,.5),/甲 8 元，乙 8 元/)
 for(const angle of [30,150])assert.match(liveMath(6,0,angle/360),/无定义/)
 assert.match(liveMath(6,1,.25),/120°$/);assert.match(liveMath(6,1,.5),/60°$/)
 assert.match(liveMath(7,1,1/3),/x \+ 1/);assert.match(liveMath(7,1,5/6),/x − 2/)
 assert.match(liveMath(8,3,1),/± √5/);assert.match(liveMath(9,0,0),/= 6 m/)
 assert.match(liveMath(10,3,1/6),/≈ 2.67 cm/);assert.match(liveMath(11,0,.5),/0 = 0/)
})

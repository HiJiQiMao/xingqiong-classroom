import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeTitle} from '../src/discovery.js'
import {safeLessonTitle} from '../src/portable.js'
import {progressMap,restoreRecord} from '../src/library/progress.js'
import {bindSearch} from '../src/library/search.js'

test('随身课件标题去除非法字符、尾点和控制字符，截断不拆开汉字或表情',()=>{
  assert.equal(safeLessonTitle('  测验/周:三? . '),'测验_周_三_')
  assert.equal(safeLessonTitle('x\\y*"<a>|\x01'),'x_y___a___')
  assert.equal(normalizeTitle('甲'.repeat(37)+'🌍'),'甲'.repeat(37))
  assert.equal(normalizeTitle('甲'.repeat(36)+'🌍'),'甲'.repeat(36)+'🌍')
  assert.equal(safeLessonTitle('... '),'随身课件')
  assert.equal(safeLessonTitle('甲'.repeat(79)+'🙂乙'),'甲'.repeat(79)+'🙂')
  assert.equal(safeLessonTitle('甲'.repeat(79)+'.乙'),'甲'.repeat(79))
})
test('损坏的课堂记录不影响其他课程，保留同门课有效的观察、答案与笔记',()=>{
  for(const data of [true,9,null,undefined,[],'坏数据'])assert.deepEqual(progressMap(()=>data),{})
  const sample={value:.4,reading:'40 V',span:100}
  const saved={note:'今天',samples:[null,sample,{},'x'],chosen:0,order:[1,1,2],attempts:-1,measurement:{total:'2'},pictures:{0:null,2:[0,2,null]}}
  const record=restoreRecord(saved)
  assert.deepEqual(record.samples,[sample])
  assert.equal(record.note,'今天')
  assert.equal(record.attempts,0)
  assert.equal(record.correct,true)
  assert.equal(record.order,undefined)
  assert.equal(record.measurement,undefined)
  assert.deepEqual(record.pictures,{0:[],2:[0,2]})
  assert.equal(saved.samples.length,4)
  assert.deepEqual(restoreRecord({order:[1,0,2]}).order,[1,0,2])
})
test('中文候选、快速输入后按回车、清空、换页时的搜索结果',t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const events={},root={addEventListener:(name,fn)=>{events[name]=fn},contains:()=>true}
  const calls=[],target={matches:()=>true,value:'g'}
  const cancel=bindSearch(root,'input',v=>calls.push(v),()=>calls.push('进入'))
  const enter=()=>events.keydown({target,key:'Enter',preventDefault(){}})
  events.compositionstart({target})
  events.input({target});enter();t.mock.timers.tick(600)
  assert.deepEqual(calls,[])
  target.value='勾股';events.compositionend({target})
  for(const value of ['p','py','pyt']){target.value=value;events.input({target});t.mock.timers.tick(50)}
  assert.deepEqual(calls,['勾股'])
  enter();t.mock.timers.tick(150)
  assert.deepEqual(calls,['勾股','pyt','进入'])
  target.value='z';events.input({target});cancel();t.mock.timers.tick(200)
  target.value='';events.input({target})
  assert.deepEqual(calls,['勾股','pyt','进入',''])
})

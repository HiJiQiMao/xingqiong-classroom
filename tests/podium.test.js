import test from 'node:test'
import assert from 'node:assert/strict'
import { pointInRect, containRect, inkStack } from '../src/podium/ink.js'

test('白板归一化坐标对齐画面，越界收笔钳制到页边', () => {
  const rect = {left:300,top:60,width:900,height:520}
  assert.deepEqual(pointInRect(525,320,rect),[.25,.5])
  assert.deepEqual(pointInRect(1400,-10,rect),[1,0])
  assert.deepEqual(containRect(1920,1080,1.5),{x:150,y:0,width:1620,height:1080})
  assert.deepEqual(containRect(600,500,2),{x:0,y:100,width:600,height:300})
  assert.deepEqual(containRect(420,720,null),{x:0,y:0,width:420,height:720})
})

test('清屏可以撤回，连续清屏不重复入栈，新笔画终止重做', () => {
  const stack=inkStack(), snapshot=()=>{const list=[];stack.visit(l=>list.push(l.type));return list}
  stack.clear(); assert.equal(stack.canUndo,false)
  stack.add({type:'pen'});stack.add({type:'arrow'});stack.clear();stack.clear();stack.add({type:'erase'})
  assert.deepEqual(snapshot(),['erase']);stack.undo();assert.equal(stack.empty,true)
  stack.undo();assert.deepEqual(snapshot(),['pen','arrow']);stack.redo();assert.deepEqual(snapshot(),[])
  stack.redo();assert.deepEqual(snapshot(),['erase']);stack.clear();stack.undo();assert.deepEqual(snapshot(),['erase'])
  stack.undo();stack.undo();stack.undo();stack.add({type:'highlight'})
  assert.equal(stack.canRedo,false);assert.deepEqual(snapshot(),['pen','highlight'])
})

import { setNotebookScope, addPicture, pictures, removePicture } from '../src/podium/notebook.js'
test('无 IndexedDB 时课堂截图仅在当前会话可取，课程、独立随身课件隔离',async()=>{
  const blob=new Blob(['test'],{type:'image/png'})
  const page=await addPicture({course:'bio-1',title:'膜',caption:'第一组',blob})
  assert.equal(page.temporary,true)
  assert.equal((await pictures('bio-1')).length,1);assert.deepEqual(await pictures('bio-2'),[])
  setNotebookScope('orbit-lesson-abc-');assert.deepEqual(await pictures('bio-1'),[])
  setNotebookScope('orbit-');await removePicture(page);assert.deepEqual(await pictures('bio-1'),[])
  await assert.rejects(addPicture({course:'bad',blob:new Blob([])}))
})

import {lessonStops} from '../src/podium/presets.js'
import {guides} from '../src/library/prompts.js'
import {models} from '../src/library/models.js'
import {subjectIndex} from '../scripts/subject-index.mjs'
import {loadGroup} from '../src/library/registry.js'
import {kindFor} from '../src/library/course-model.js'
import {snapTo} from '../src/library/parameters.js'

test('294 门学科课使用原参数精度，三维课、绘本与图解均有可到达的关键位置',async()=>{
  const catalog=subjectIndex()
  assert.equal(catalog.length,294)
  let rigs=0
  for(const c of catalog) {
    const {rows}=await loadGroup(c.group,c.index)
    const stops=lessonStops({...c,mode:kindFor(c,models)},rows[c.index],guides[c.id])
    if(models[c.id])rigs++
    assert.ok(stops.length>=2,c.id)
    assert.equal(new Set(stops.map(s=>s.value)).size,stops.length,c.id)
    for(const {value,label} of stops) {
      assert.ok(value>=0&&value<=1,c.id);assert.ok(label?.trim(),c.id);assert.equal(snapTo(c,value),value)
    }
    if(c.id==='physics-31')assert.equal(stops.find(s=>s.label.includes('悬浮')).value,.5)
    if(c.id==='physics-70')assert.deepEqual(stops.map(s=>s.value),[.5,.6,.61,1])
  }
  assert.ok(rigs>=160)
})

import { stationStops, sameConditions } from '../src/podium/station-stops.js'
import { stations, solve, refraction } from '../src/physics3.js'
test('六台经典实验的 20 个预设均合法，单变量且符合实验结论',()=>{
  let count=0
  const rows={}
  for(const [id,def] of Object.entries(stations)){
    const series=stationStops(id);count+=series.length
    assert.ok(series.length>=3)
    for(const {values,key} of series){
      assert.ok(sameConditions(values,{...series[0].values,[key]:values[key]}))
      for(const [name,,range] of def.variables){
        const value=values[name]
        if(name==='g'){assert.ok(range.some(pair=>pair[1]===value));continue}
        assert.ok(value>=range[0]&&value<=range[1]);const n=(value-range[0])/range[2]
        assert.ok(Math.abs(n-Math.round(n))<1e-6)
      }
    }
    rows[id]=series.map(preset=>solve(id,preset.values))
  }
  assert.equal(count,20)
  assert.equal(rows.lever[1].a,rows.lever[1].b)
  assert.ok(rows.projectile.every(v=>v.b===rows.projectile[0].b))
  assert.ok(rows.pendulum.every(v=>v.a===rows.pendulum[0].a))
  assert.equal(rows.ohm[1].a,rows.ohm[0].a*2)
  assert.ok(rows.planets[0].a<rows.planets[2].a)
  const angles=stationStops('bend').map(item=>refraction(item.values))
  assert.ok(rows.bend[1].b<rows.bend[1].a&&rows.bend[2].b>rows.bend[2].a)
  assert.ok(angles[1]>70);assert.equal(angles[2],null)
})

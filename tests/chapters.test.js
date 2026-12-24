import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,chapterId,chapterKeys} from '../src/library/chapters.js'
import {teachingBlocks} from '../scripts/teaching-blocks.mjs'
import {guides} from '../src/library/prompts.js'
import {mathPaths} from '../src/library/math-paths.js'
import {subjectIndex} from '../scripts/subject-index.mjs'
test('讲解、推理、关键读数与四步推导按科目延迟读取，随身课件中不丢失',()=>{
 const units=subjectIndex(),content=teachingBlocks(units),blocks=Object.fromEntries([...content.matchAll(/id="([\w-]+)">([^<]*)<\/script>/g)].map(m=>[m[1],m[2]]))
 const calls=[],get=chapters(id=>{calls.push(id);return blocks[id]})
 const first=units.find(c=>c.id==='physics-86')
 assert.deepEqual(calls,[]);assert.deepEqual(get(first).guide,guides[first.id]);assert.deepEqual(calls,[chapterId('physics')])
 for(let j=0;j<3;j++)for(const c of units){const entry=get(c);assert.deepEqual(entry.guide,guides[c.id]);assert.deepEqual(entry.steps,c.group==='math'?mathPaths[c.index]:undefined)}
 assert.deepEqual([...calls].sort(),chapterKeys.map(chapterId).sort())
 assert.throws(()=>teachingBlocks(units.filter(c=>c!==first)),/physics-86/)
})

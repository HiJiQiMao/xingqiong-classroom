import {chapterKeys,chapterId} from '../src/library/chapters.js'
import {mathPaths} from '../src/library/math-paths.js'
import {guides} from '../src/library/prompts.js'
export function teachingBlocks(rows){
 const found=new Set(),groups=Object.fromEntries(chapterKeys.map(key=>[key,{}]))
 for(const row of rows){
  const {id,index,group}=row,guide=guides[id],steps=group==='math'?mathPaths[index]:undefined
  if(!guide&&!steps)continue
  if(!groups[group]||groups[group][index])throw Error('课内讲解编号错误 '+id)
  groups[group][index]={guide,steps};found.add(id)
 }
 for(const id of Object.keys(guides))if(!found.has(id))throw Error('讲解未绑定课程 '+id)
 return chapterKeys.map(key=>{
  const json=JSON.stringify(groups[key]).replaceAll('<','\\u003c')
  return `<script type="application/json" id="${chapterId(key)}">${json}</script>`
 }).join('\n')
}

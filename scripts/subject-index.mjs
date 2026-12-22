import { runInNewContext } from 'node:vm'
import { readFileSync, existsSync } from 'node:fs'
import {primaryFile,hasPractice} from '../src/library/lesson-files.js'
import concepts from '../src/library/topics.json' with { type:'json' }
import scope from '../src/library/scope.json' with { type:'json' }
import { register, groups } from '../src/library/registry.js'

// Only ship the search index in the shell. Independent lesson renderers load when opened.
export function subjectIndex(watch = ()=>{}) {
  return groups.flatMap(group=>{
    const file = 'public/'+primaryFile(group)
    const activities=[]
    if(hasPractice(group)){
      const alt=`public/subjects/${group}.js`;watch(alt)
      runInNewContext(readFileSync(alt,'utf8'),{window:{OrbitSubject(key,rows,draw){
        if(key!==group||activities.length||rows.length!==scope[group].length)throw Error(`拓展课与目录不符 ${group}`)
        rows.forEach((r,id)=>activities.push({title:r[0],question:r[1],spatial:draw.spatial?.includes(id)??false}))
      }}},{filename:alt,timeout:3000})
      if(!activities.length)throw Error(`拓展课未注册 ${group}`)
    }
    if (!existsSync(file)) return []
    watch(file)
    let entries
    runInNewContext(readFileSync(file,'utf8'), {window:{OrbitSubject(key,rows,draw){
      if(key!==group||entries)throw Error(`注册名与文件不符 ${group}`)
      register(key,rows,draw)
      entries=rows.map(([title,question, ,explanation, , , , ,variable],index)=>{
        const [subject,level,book]=scope[group][index]
        const id=`${group}-${index}`, poster=existsSync(`public/posters/${id}.webp`)?`./posters/${id}.webp`:undefined
        const practice=activities[index]
        return {id,poster,group,index,subject,level,book,title,question,practice,topic:concepts[group][index],search:[variable,explanation,practice?.title,practice?.question].filter(Boolean).join(' ')}
      })
    }}},{filename:file,timeout:3000})
    if(!entries)throw Error(`未注册 ${group}`)
    return entries
  })
}

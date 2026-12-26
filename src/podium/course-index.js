// Shared global search and slide picker. Keep the index lightweight: do not
// hydrate posters, textbook documents, voice clips or experiments to search.
import {stations} from '../physics3.js'
export const hands={dilute:'溶液稀释',projectile:'平抛测速',molecules:'搭建甲烷'}
export function courseIndex(byId){
  const results=[]
  for(const [id,d] of Object.entries(stations))results.push({kind:'station',id,name:d.name,symbol:'box',detail:`经典实验 · ${d.sub}`,keywords:`3D 实验室 物理 ${d.heading} ${d.variables.map(v=>v[1]).join(' ')}`})
  for(const [id,name] of Object.entries(hands))results.push({kind:'hands',id,name,symbol:'hand',detail:'动手实验',keywords:`3D 实验室 ${id==='projectile'?'物理':'化学'}`})
  for(const c of byId.values()){
    const {id,title,level,subject,mode,practice,question,topic,book}=c
    const kind=c.group?'lesson':'classic'
    const label=mode==='space'?'3D 实验':mode==='read'?'有声绘本':c.group?'学科课堂':'经典课件'
    const keywords=`${question||''} ${topic||''} ${book||''} ${c.keyFull||c.search||''} ${id}`
    results.push({kind,id,name:title,detail:`${subject} · ${level||'综合'} · ${label}`,keywords,symbol:mode==='read'?'library':mode==='space'?'box':'paper'})
    if(practice)results.push({kind:'activity',id,name:practice.title,detail:`${subject} · 互动拓展`,keywords:`${title} ${keywords}`,symbol:'hand'})
  }
  return results
}

// The delivery format is a property of the idea being taught. Most diagrams benefit
// from an undistorted plane. Only tag a 3D lesson if its own rig has been registered.
export const palette={物理:'#72caff',化学:'#59dfc1',生物:'#a4e397',地理:'#7addf5',数学:'#b7a1ff',英语:'#ffbd87'}
export const modes={space:'3D 实验',plot:'互动探究',story:'图解课',read:'英语精读',classic:'多场景课'}
export const keyFor=(c)=>c.group+'-'+c.index
export function kindFor(item, models){
  if(!item.group)return 'classic'
  if(Object.hasOwn(models,item.id))return 'space'
  if(item.group==='english')return 'read'
  if(item.group==='chem'&&[2,6,12,13,16,17,20,22,23,28,30,34,37,39,42,47,52,54,57,60,61,74,75,79,81,82,83,84,85,86,87,94,95,96,98].includes(item.index))return 'story'
  if(item.group==='geo'&&[7,12,17,20,22,25,29].includes(item.index))return 'story'
  return 'plot'
}
export const normalize=t=>String(t??'').normalize('NFKC').toLowerCase().replace(/[\s，、·。-]/gu,'')
export function select(entries,filter,fav,history){
 const terms=(filter.query||'').trim().split(/\s+/).map(normalize).filter(Boolean)
 const score=c=>terms.reduce((sum,t)=>sum+(c.keyTitle.includes(t)?6:c.keyPractice?.includes(t)?5:c.keyTopic.includes(t)?3:0),0)
 const result=entries.filter(c=>(!filter.subject||filter.subject==='全部'||filter.subject===c.subject)&&
   (!filter.level||c.level.includes(filter.level))&&(!filter.book||c.book===filter.book)&&
   (!filter.mode||filter.mode===c.mode||(filter.mode==='practice'&&c.practice))&&(!filter.saved||fav.has(c.id))&&
   (!filter.status||filter.status==='recent'&&history[c.id]?.date||filter.status==='todo'&&history[c.id]?.correct===false||filter.status==='passed'&&history[c.id]?.correct===true)&&
   terms.every(w=>c.keyFull.includes(w)))
 if(filter.status==='recent')result.sort((a,b)=>history[b.id].date-history[a.id].date)
 else if(terms.length)result.sort((a,b)=>score(b)-score(a))
 return result
}
export function describe(entry,models,alias=''){
 const mode=kindFor(entry,models), keyTitle=normalize(entry.title), keyTopic=normalize(entry.topic)
 // Long explanations are only needed when searching. Keep first paint and
 // unfiltered navigation independent of their parsing and normalization.
 let full
 return {...entry,mode,keyTitle,keyTopic,keyPractice:normalize(entry.practice?.title),
  get keyFull(){return full??=normalize([entry.subject,entry.level,entry.book,entry.title,entry.topic,entry.question,entry.search,modes[mode],alias].join(' '))}}
}
export function orderFor(id,attempt=0){
 // Stable when a pupil returns. Vary the order on another attempt.
 let seed=0
 for(const ch of id)seed=(seed*31+ch.charCodeAt(0))>>>0
 const permutations=[[0,2,1],[1,0,2],[2,1,0],[0,1,2],[2,0,1],[1,2,0]]
 return permutations[(seed+attempt)%6]
}
export const presets=[0,.25,.5,.75,1]
export function takeReading(records,value,reading,caption,span,time){
 const sample={value,reading,caption,...(span?{span}:{}),...(Number.isFinite(time)?{time}:{})}
 return [...records.filter(r=>r.value!==value||sample.time!==r.time||(span&&(r.span||10)!==span)),sample].slice(-6)
}
export function nextToReview(records,entries){
 return entries.filter(c=>records[c.id]?.correct===false).sort((a,b)=>records[b.id].date-records[a.id].date)
}

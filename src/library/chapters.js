// These blocks contain only course content, never the teacher's notes or scores.
// The entry page needs the titles. Open a guide only on entering its subject.
export const chapterKeys=['math','physics','chem','bio','geo','geoPlus']
export const chapterId=key=>'orbit-guide-'+key
export function chapters(read){
 const data=new Map()
 return course=>{
  const {group,index}=course
  if(!chapterKeys.includes(group))return {}
  if(!data.has(group))data.set(group,JSON.parse(read(chapterId(group))))
  return data.get(group)[index]||{}
 }
}
export const chapterFor=chapters(id=>document.getElementById(id).textContent)

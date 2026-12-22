// Compact, inert catalog for file: URLs. Both the web build and exported lessons
// use the same representation. Search-only text is decoded on the first query.
export function encodeDirectory(rows){
 const catalog=[],search=[]
 for(const {group,index,subject,level,book,title,question,topic,practice,poster,search:full} of rows){
  const activity=practice?[practice.title,practice.question,+practice.spatial]:null
  catalog.push([group,index,subject,level,book,title,question,topic,activity,+!!poster])
  search.push(full)
 }
 return {catalog,search}
}
export function decodeDirectory(catalog,lookup){
 let extra
 return catalog.map(([group,index,subject,level,book,title,question,topic,activity,cover],i)=>{
  const id=group+'-'+index,poster=cover?`./posters/${id}.webp`:undefined
  const practice=activity?{title:activity[0],question:activity[1],spatial:!!activity[2]}:undefined
  const entry={id,poster,group,index,subject,level,book,title,question,practice,topic}
  Object.defineProperty(entry,'search',{get(){return (extra??=lookup())[i]}})
  return entry
 })
}
export function readDirectory(){
 const read=id=>JSON.parse(document.getElementById(id).textContent)
 return decodeDirectory(read('orbit-catalog'),()=>read('orbit-search'))
}

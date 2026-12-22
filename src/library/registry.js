import {primaryFile} from './lesson-files.js'
import scope from './scope.json' with { type: 'json' }
const cache=new Map(), pending=new Map()
export const groups=Object.keys(scope)
export function register(key,rows,draw){
  if(!groups.includes(key)||!Array.isArray(rows)||typeof draw!=='function') throw Error('无效学科 '+key)
  if(rows.length!==scope[key].length) throw Error(`${key} 应有 ${scope[key].length} 课，收到 ${rows.length} 课`)
  for(const [i,row] of rows.entries()) {
    if(!Array.isArray(row)||row.length<11||!row.slice(0,11).every(x=>typeof x==='string'&&x.trim())||new Set(row.slice(5,8)).size!==3) throw Error(`${key} 第 ${i+1} 课字段或选项有误`)
  }
  cache.set(key,{rows,draw})
}
if(typeof window!=='undefined')window.OrbitSubject=register
function loadSource(key){
  if(!groups.includes(key))return Promise.reject(Error('无此学科'))
  if(!cache.has(key))globalThis.OrbitLocal?.lessons[key]?.()
  if(cache.has(key))return Promise.resolve(cache.get(key))
  if(!pending.has(key))pending.set(key,new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src='./'+primaryFile(key)
    const done=()=>{pending.delete(key);s.remove();if(cache.has(key))resolve(cache.get(key));else reject(Error('课程模块加载失败 '+key))}
    s.onload=done;s.onerror=done;document.head.append(s)
  }))
  return pending.get(key)
}

// Overlay local Cycles renders on the exact geometry. Images are decoded before the first frame
// so saved PNGs, thumbnails and the lesson itself always use the same scene, also on file URLs.
const artSets={math:'tower boat cabin blue green purple gold diver bike greenhouse'}
const illustrations=new Map()
function preloadArt(key){
 if(typeof Image==='undefined'||!artSets[key])return Promise.resolve({})
 if(!illustrations.has(key))illustrations.set(key,Promise.all(artSets[key].split(' ').map(async name=>{
   const im=new Image(),file=`mini-${name}.webp`
   im.src=window.media?.[file]||new URL('./covers/'+file,document.baseURI).href
   try{await im.decode();return [name,im]}catch{return [name,null]}
 })).then(pairs=>Object.fromEntries(pairs)))
 return illustrations.get(key)
}
export async function loadGroup(key,index){
 const [course,art]=await Promise.all([loadSource(key),key==='english'?album(index):preloadArt(key)])
 return {...course,art}
}

// Each local picture book is a classic script, keeping image export available under file:.
// Drop the decoded originals when a book leaves the recent working set. Thumbnails are canvases.
const storyRequests=new Map(), openedBooks=new Map()
if(typeof window!=='undefined')window.OrbitPanels=(index,frames)=>storyRequests.get(index)?.accept(frames)
function album(index){
 if(typeof Image==='undefined'||!Number.isInteger(index)||index<0||index>=scope.english.length)return Promise.resolve({})
 if(openedBooks.has(index)){
  const cached=openedBooks.get(index);openedBooks.delete(index);openedBooks.set(index,cached);return cached
 }
 if(storyRequests.has(index))return storyRequests.get(index).request
 const script=document.createElement('script')
 let accept
 const frames=new Promise(resolve=>{accept=resolve})
 const request=frames.then(async frames=>{
  if(!Array.isArray(frames)||frames.length!==3)return {}
  const pages=await Promise.all(frames.map(async frame=>{
   const image=new Image();image.src=frame.src;await image.decode()
   return {image,spots:frame.spots}
  }))
  openedBooks.set(index,{pages});while(openedBooks.size>4)openedBooks.delete(openedBooks.keys().next().value)
  return {pages}
 }).catch(()=>({})).finally(()=>{storyRequests.delete(index);script.remove()})
 storyRequests.set(index,{request,accept})
 const local=globalThis.OrbitLocal?.panels[index]
 if(local){try{local()}catch{accept(null)}return request}
 script.src=`./subjects/panels/${String(index).padStart(2,'0')}.js`
 script.onerror=script.onload=()=>accept(null);document.head.append(script);return request
}

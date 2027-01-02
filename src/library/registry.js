import {photoAlbum} from '../field/books.js'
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

// Resolve just the teaching objects used by this view. An in-flight decode can be shared
// between a thumbnail and an opening lesson. Other image references are bounded by an LRU.
const images=new Map(),decoding=new Map()
export function imageFor(key){
 const image=images.get(key)
 if(image){images.delete(key);images.set(key,image);return image}
 if(decoding.has(key))return decoding.get(key)
 const file=key+'.webp',src=window.media?.[file]
 if(!src&&window.OrbitLocal?.embedded)return null
 const im=new Image()
 im.src=src||new URL('./covers/'+file,document.baseURI).href
 const request=im.decode().then(()=>{
  images.set(key,im)
  if(key.startsWith('field-')){
   const fieldKeys=[...images.keys()].filter(k=>k.startsWith('field-'))
   while(fieldKeys.length>9)images.delete(fieldKeys.shift())
  }
  while(images.size>40)images.delete(images.keys().next().value)
  return im
 }).catch(()=>null).finally(()=>decoding.delete(key))
 decoding.set(key,request)
 return request
}
export function plateNames(key,draw,index){
 const names=[]
 if(Number.isInteger(index)&&draw.assets)names.push(...draw.assets(index))
 return [...new Set(names)]
}
async function preloadArt(key,draw,index){
 if(typeof Image==='undefined')return {}
 const keys=plateNames(key,draw,index)
 const pairs=await Promise.all(keys.map(async name=>[name.replace(/^mini-/u,''),await imageFor(name)]))
 return Object.fromEntries(pairs)
}
export async function loadGroup(key,index){
 if(globalThis.OrbitPending)await globalThis.OrbitPending
 const source=loadSource(key)
 const [course,art]=await Promise.all([source,key==='english'?album(index).then(book=>photoAlbum(index,book,imageFor)):source.then(({draw})=>preloadArt(key,draw,index))])
 for(const key of ['trial','forceBench'])if(course.draw[key])art[key]=course.draw[key]
 return {...course,art}
}

// Each local picture book is a classic script, keeping image export available under file:.
// Drop the decoded originals when a book leaves the recent working set. Thumbnails are canvases.
const storyRequests=new Map(), openedBooks=new Map()
if(typeof window!=='undefined')window.OrbitPanels=(index,frames)=>storyRequests.get(index)?.accept(frames)
async function album(index){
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
   return {image,spots:frame.spots,audio:frame.audio}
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

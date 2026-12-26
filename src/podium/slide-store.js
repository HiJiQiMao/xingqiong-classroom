// Small drafts are stored under the caller's existing browser prefix. Only
// teacher-selected pages use IndexedDB. Keep the original PDF in its own reader.
import {sheetIds,checkSheets,validateSlides,newSlides,uid,teachingStep,slideLimit,forExport,importSlides} from './slides.js'
const key='teaching-slides-2',shelfKey='teaching-shelf-2'
function pageStore(prefix){
  const temporary=new Map()
  let connection
  async function access(mode,task){
    if(!connection)connection=new Promise((resolve,reject)=>{
      const req=indexedDB.open('xingqiong-classroom-sheets',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('pages')
      req.onerror=req.onblocked=()=>reject(Error('教材页存储不可用'))
      req.onsuccess=()=>{const db=req.result;db.onversionchange=db.onclose=()=>{db.close();connection=null};resolve(db)}
    }).catch(error=>{connection=null;throw error})
    const db=await connection
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('pages',mode),request=task(tx.objectStore('pages'))
      tx.oncomplete=()=>resolve(request?.result);tx.onabort=()=>reject(tx.error||Error('教材页未能存储'))
    })
  }
  return {
    async get(id){return temporary.get(id)||await access('readonly',store=>store.get(prefix+id)).catch(()=>null)},
    async write(images){
      if(!Object.keys(images).length)return true
      try{await access('readwrite',store=>{for(const [id,data] of Object.entries(images))store.put(data,prefix+id)});return true}
      catch{for(const [id,data] of Object.entries(images))temporary.set(id,data);return false}
    },
    async drop(ids){
      if(!ids.length)return
      for(const id of ids)temporary.delete(id)
      await access('readwrite',store=>{for(const id of ids)store.delete(prefix+id)}).catch(()=>{})
    },
    local(id){return temporary.has(id)}
  }
}
export function slideStore({byId,read,save,prefix,seed}){
  const pages=pageStore(prefix)
  const load=(raw,empty=false)=>{try{return validateSlides(raw,byId,{empty})}catch{return null}}
  let draft=load(read(key,null),true)||newSlides()
  const raw=read(shelfKey,[]),library=(Array.isArray(raw)?raw:[]).slice(0,32).map(v=>load(v)).filter(Boolean)
  // The original offline seed is immutable and serves as a fallback if storage
  // is denied by school policy. Don't copy its large payload into localStorage.
  let originals={}
  if(seed){try{originals=checkSheets(validateSlides(seed,byId),seed.sheets)}catch{}}
  const image=id=>originals[id]||pages.get(id)
  const referenced=()=>new Set([draft,...library].flatMap(sheetIds))
  let previous=referenced(),stored=true,lastDropped=[]
  function commit(){
    stored=save(key,draft)!==false
    const current=referenced()
    // Keep pages from the most recent edit alive for the one-step undo.
    if(stored){
      const dropped=[...previous].filter(id=>!current.has(id)&&!originals[id])
      if(dropped.length){pages.drop(lastDropped.filter(id=>!current.has(id)));lastDropped=dropped}
      previous=current
    }
  }
  function replace(value){draft=validateSlides(value,byId,{empty:true});commit()}
  async function append(step){
    if(draft.steps.length>=slideLimit)throw Error(`课单已有 ${slideLimit} 步，请先新建课单`)
    let item
    if(step.kind==='paper'){
      const id=uid();item=teachingStep({id,kind:'paper',title:step.title},byId)
      const url=await step.render()
      await pages.write(checkSheets({steps:[item]},{[id]:url}))
    }else item=teachingStep(step,byId)
    if(draft.steps.length>=slideLimit)throw Error('当前课单已满')
    draft.steps.push(item);commit();return item
  }
  async function restore(raw){
    const restored=importSlides(raw,byId)
    // Check that every selected page decodes before replacing a usable draft.
    for(const url of Object.values(restored.sheets)){
      const test=new Image();test.src=url;await test.decode().catch(()=>{throw Error('课单中的教材图像未能打开')})
    }
    await pages.write(restored.sheets);replace(restored.deck)
  }
  async function payload(){
    const deck=validateSlides(draft,byId),sheets={}
    for(const id of sheetIds(deck))sheets[id]=await image(id)
    return forExport(deck,byId,sheets)
  }
  function store(){
    const row=validateSlides(draft,byId),i=library.findIndex(x=>x.title===row.title)
    if(i>=0)library.splice(i,1)
    if(library.length>=32)throw Error('已保存 32 份，导出备份后可移除不用的课单')
    library.unshift(row);const ok=save(shelfKey,library)!==false;commit();return ok&&!temporary()
  }
  function remove(i){if(!library[i])return;library.splice(i,1);if(save(shelfKey,library)!==false)commit()}
  function temporary(){return !stored||sheetIds(draft).some(pages.local)}
  return {get draft(){return draft},library,commit,append,replace,store,restore,payload,remove,image,temporary,
    get dirty(){return !!draft.steps.length&&!library.some(v=>JSON.stringify(draft)===JSON.stringify(v))}}
}

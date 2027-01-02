import {visitBay} from '../field/bay/visit.js'
import {sites} from '../field/bay/course.js'
import {fieldGallery,showHall} from '../field/gallery.js'
import {halls,hallByCourse,fieldCover,mediaName} from '../field/courses.js'
import {bindSearch} from './search.js'
import {showPractice} from './practice.js'
import {readDirectory} from './directory.js'
import {esc} from '../offline.js'
import {createElement, ArrowUpRight, ArrowRight, Star, Search, BookOpen, ChevronLeft, ChevronRight, Grid2X2, List, RotateCcw, Check, Clock3, NotebookPen, Boxes, Shapes, BookOpenText, SlidersHorizontal, Microscope, HeartPulse, Sparkles, Bookmark, CircleCheck, X, Filter} from 'lucide'
import {modes,palette,select,describe,nextToReview,normalize} from './course-model.js'
import {progressMap} from './progress.js'
import {loadCovers} from './covers.js'
import {hydrate} from './artboards.js'
import {models} from './models.js'
import {createLesson} from './lesson.js'
import './catalog.css'
import {makeGallery,labTitles} from './gallery.js'
import './day.css'
const drawings=new Map()
function icon(ref,size=18){
 let variants=drawings.get(ref)
 if(!variants){variants=new Map();drawings.set(ref,variants)}
 if(!variants.has(size))variants.set(size,createElement(ref,{width:size,height:size,'stroke-width':1.8,'aria-hidden':true}).outerHTML)
 return variants.get(size)
}
const types={space:Boxes,plot:SlidersHorizontal,story:BookOpen,read:BookOpenText,classic:Shapes}
const exhibits={物理:'physics',化学:'chem',地理:'geo',生物:'bio',数学:'math',英语:'english'}
const groupNames=Object.keys(exhibits)
const specimen=s=>{const file=`exhibit-${exhibits[s]}.webp`;return `<img class="subject-exhibit" src="${window.media?.[file]||'./covers/'+file}" alt="" decoding="async">`}
const featured=['math-1','geo-14','physics-12','english-8','bio-0','chem-58','physics-42','geo-2','math-4','chem-65','bio-2','english-17','physics-74','math-10','geo-0','chem-72','bio-3','english-1','physics-88','geo-16','math-2','physics-35','geo-22','chem-48']
const frontPicks=['math-1','geo-14','bio-0','chem-58']
const options=(values,active)=>values.map(([key,text])=>`<option value="${esc(key)}" ${key===active?'selected':''}>${esc(text)}</option>`).join('')
const labelTime=value=>new Date(value).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'})
const perPage=24
const makeFilter=(saved=false)=>({saved,subject:'全部',level:'',book:'',status:'',query:'',mode:''})
export function library({root,stations,courses,learning,cover,read,save,fav,toggleStar,notify,navigate,launchCourse,subjects}){
 const history=()=>progressMap(read)
 const originals=courses.map(c=>describe({id:c.id,subject:c.subject,level:learning[c.id][0],book:'',title:c.title,question:c.unit,topic:learning[c.id][1],search:[...learning[c.id],...c.scenes.map(s=>s.name+' '+s.question)].join(' '),legacy:c},models))
 const units=readDirectory().map(x=>{
  const hall=hallByCourse.get(x.id)
  const alias=[labTitles.get(x.id),hall&&('实景探索 五馆 '+hall.name+' '+(x.group==='english'?'写实绘本 听故事排图':'动手任务'))].filter(Boolean).join(' ')
  const item=describe(x,models,alias)
  item.hasCover=!!x.poster
  if(x.poster&&window.OrbitLocal)Object.defineProperty(item,'poster',{enumerable:true,get:()=>window.OrbitLocal.poster[x.id]||x.poster})
  return item
 });const byId=new Map([...units,...originals].map(x=>[x.id,x]))
 const gallery=makeGallery(root,units,byId,stations)
 const positions=new Map(units.map((c,i)=>[c.id,i]))
 const ordered=[...new Set([...featured.map(k=>byId.get(k)).filter(Boolean),...originals.slice(0,9),...units,...originals])]
 const pageEl=()=>root.querySelector('.d10-main')
 const q=selector=>root.querySelector(selector)
 const lesson=createLesson({read,save,notify,fav,toggleStar,byId,units,refresh:refreshAfterLesson,
  stationFor:id=>sites.findIndex(s=>s.id===id),
  enterStation:(index,seed)=>bay(index,false,seed)
 })
 let selectedHall=0,entry=location.hash.startsWith('#field/')?location.hash.slice(7):''
 const requested=location.hash.startsWith('#bay/')?sites.findIndex(s=>s.id===location.hash.slice(5)):-1
 let bayEntry=requested>=1?requested:location.hash==='#bay'||(!location.hash&&document.documentElement.hasAttribute('data-bay-intro'))?0:-1
 function bay(initial,intro=false,seed=null){
  const explore=intro&&initial===0&&!location.hash&&document.documentElement.getAttribute('data-bay-intro')==='expedition'
  visitBay({initial:explore?8:initial,explore,seed,browse:!intro&&!initial,launch(id,t,view,fieldMode,time){
   const c=byId.get(id)
   if(!c)return
   if(seed&&sites[initial].id===id){seed.apply(t,time,view);return}
   launcher=null
   lesson.open(c,[c],t,{view,fieldMode,time},view==='field')
  }})
 }
 let filter=makeFilter(),page=0,layout=read('v12-layout','grid')==='list'?'list':'grid',release,activeSequence=[],deferred=null
 function progress(){const past=read('v2-history',{}),log=history();for(const u of originals){const dates=u.legacy.scenes.map((_,j)=>past?.[u.id+'-'+j]?.date||0);if(Math.max(...dates)>0)log[u.id]={date:Math.max(...dates)}}return log}
 const recent=()=>{const log=history();return units.filter(u=>log[u.id]?.date).sort((a,b)=>log[b.id].date-log[a.id].date)}
 const buttonFor=(id,ref,label,extra='')=>`<button data-hub="${id}" title="${label}" aria-label="${label}" ${extra}>${icon(ref,17)}</button>`
 const poster=c=>{
  const key=fieldCover(c.id)
  if(key)return `<img decoding="async" data-cover-id="${mediaName('tile-'+key)}" alt="">`
  if(c.legacy||c.hasCover||window.lessonPosters?.[c.id])return `<img decoding="async" data-cover-id="${c.id}" alt="">`
  return `<canvas width="360" height="208" aria-hidden="true" data-poster="${c.id}"></canvas>`
 }
 function artwork(container){
  const clear=hydrate(container,byId),unload=loadCovers(container,id=>{
   const item=byId.get(id)
   if(!item)return window.media?.[id]||'./covers/'+id
   return item.legacy?cover(item.legacy):item.poster||window.lessonPosters?.[id]
  },container.classList.contains('o12-showcase')?0:4)
  return ()=>{clear();unload()}
 }
 const statusLabel=status=>status?.date?`<span class="o12-state ${status.correct===true?'passed':status.correct===false?'review':''}">${icon(status.correct===true?CircleCheck:status.correct===false?RotateCcw:Clock3,14)}${status.correct===true?'已通过':status.correct===false?'待订正':'学过'}</span>`:''
 function tile(c,log){
  const term=normalize(filter.query)
  const activity=!!c.practice&&!!q('.o12-hub')&&(filter.mode==='practice'||(term&&c.keyPractice.includes(term)&&!c.keyTitle.includes(term)))
  const status=log?.[c.id],saved=fav.has(c.id),subtitle=c.legacy?`${c.legacy.scenes.length} 个场景`:c.book
  return `<div role="article" class="o12-card" style="--tone:${palette[c.subject]}" data-unit="${c.id}">
    <button class="o12-open" data-study="${c.id}" aria-label="进入课程 · ${esc(c.title)}"><span class="o12-art">${poster(c)}<i>${icon(types[c.mode],14)}${hallByCourse.has(c.id)?c.mode==='read'?'实景绘本':'实景 · 3D':modes[c.mode]}</i></span>
    <span class="o12-caption"><span class="o12-meta"><em>${c.subject}</em>${esc(c.level.replaceAll(' ',' / '))} · ${esc(subtitle)}</span><strong>${esc(c.title)}</strong>
    <span class="o12-subline">${esc(c.question||c.topic||'')}</span></span>
    ${statusLabel(status)}
    </button>${activity?`<button class="o12-practice-hit" data-practice-id="${c.id}">${icon(Sparkles,15)}<span>拓展 · ${esc(c.practice.title)}</span>${icon(ArrowRight,14)}</button>`:''}<button class="o12-heart" data-mark="${c.id}" aria-label="${saved?'取消收藏':'收藏'} · ${esc(c.title)}" aria-pressed="${saved}">${icon(Star,17)}</button></div>`
 }
 function catalog(saved){
  filter=deferred||makeFilter(saved);deferred=null;page=0
  return `<section class="o12-hub"><div class="v11-pagehead"><h1>${filter.saved?'我的收藏':'课程中心'}</h1>
  <label>${icon(Search,18)}<input type="search" data-o12-search autocomplete="off" placeholder="搜课程、章节或知识点" aria-label="搜索课程" value="${esc(filter.query)}"></label></div>
  <div class="o12-filterbar"><div class="v11-subjects" role="group" aria-label="按学科筛选">${['全部',...groupNames].map(name=>`<button data-o12-subject="${name}" aria-pressed="${name===filter.subject}">${icon(subjects[name]||Grid2X2,16)}${name}</button>`).join('')}</div>
  <div class="o12-selects"><select aria-label="学段" data-filter="level">${options([['','全部学段'],['小学','小学'],['初中','初中'],['高中','高中']],filter.level)}</select><select data-filter="book" aria-label="册别"></select>
  <select data-filter="mode" aria-label="课程形式">${options([['','所有形式'],...Object.entries(modes),['practice','含互动拓展']],filter.mode)}</select><select data-filter="status" aria-label="学习进度">${options([['','全部进度'],['recent','最近学习'],['todo','待订正'],['passed','已通过']],filter.status)}</select></div></div>
  <div class="o12-rail"><span aria-live="polite" data-total></span><button data-hub="reset">${icon(RotateCcw,14)}清除筛选</button><button data-hub="practice">${icon(Sparkles,16)}互动拓展</button><div class="o12-layout">${buttonFor('grid',Grid2X2,'封面视图')}${buttonFor('list',List,'列表视图')}</div></div>
  <div class="o12-grid"></div><div role="navigation" class="o12-pages" aria-label="课程分页"></div></section>`
 }
 function books(){
  const s=q('[data-filter="book"]');if(!s)return
  const items=[...new Set(units.filter(x=>(!filter.level||x.level===filter.level)&&(filter.subject==='全部'||x.subject===filter.subject)).map(x=>x.book))]
  if(!items.includes(filter.book))filter.book=''
  s.innerHTML=options([['','全部册别'],...items.map(i=>[i,i])],filter.book);s.hidden=items.length===0
 }
 function show(reset=false,goTop=false){
  const grid=q('.o12-grid');if(!grid)return
  release?.();release=null
  const log=progress();const results=select(ordered,filter,fav,log)
  // Within a subject, default to textbook order when no search ranking was requested.
  if(filter.subject!=='全部'&&!filter.query.trim()&&filter.status!=='recent')results.sort((a,b)=>a.group&&b.group?positions.get(a.id)-positions.get(b.id):a.group?-1:b.group?1:0)
  const count=results.length,total=Math.ceil(count/perPage)
  if(reset)page=0;page=Math.max(0,Math.min(page,total-1))
  const visible=results.slice(page*perPage,(page+1)*perPage)
  activeSequence=results.filter(x=>x.group)
  grid.dataset.layout=layout
  for(const b of root.querySelectorAll('.o12-layout button'))b.setAttribute('aria-pressed',String(layout===b.dataset.hub))
  q('[data-total]').textContent=`共 ${count} 门课程${count?`　·　第 ${page*perPage+1}–${page*perPage+visible.length} 门`:''}`
  q('[data-hub="reset"]').hidden=!filter.query&&!filter.level&&!filter.book&&!filter.mode&&!filter.status&&filter.subject==='全部'
  grid.innerHTML=visible.map(c=>tile(c,log)).join('')||`<div class="v11-empty">${icon(filter.saved?Star:Search,34)}<b>${filter.saved&&!fav.size?'还没有收藏课程':filter.status==='todo'?'没有需要订正的课':'没有匹配的课程'}</b><button class="v11-more" data-d10-page="courses">返回全部课程 ${icon(ArrowRight,16)}</button></div>`
  const pageList=Array.from({length:total},(_,v)=>v).filter(v=>v===0||v===total-1||Math.abs(v-page)<2)
  q('.o12-pages').innerHTML=total<2?'':`${buttonFor('back',ChevronLeft,'上一页',page===0?'disabled':'')}${pageList.map((v,j)=>`${j&&v>pageList[j-1]+1?'<span>…</span>':''}<button data-go-page="${v}" ${page===v?'aria-current="page"':''}>${v+1}</button>`).join('')}${buttonFor('more',ChevronRight,'下一页',page===total-1?'disabled':'')}`
  release=artwork(grid);if(goTop)pageEl().scrollTop=0
 }
 function recentStrip(){const r=recent()[0];if(!r)return ''
  const log=history(),status=log[r.id];return `<aside class="o12-resume"><button data-study="${r.id}">${icon(Clock3,17)}<span>继续学习</span><b>${esc(r.title)}</b><small>${r.subject} · ${labelTime(status.date)}</small>${icon(ArrowRight,17)}</button><button data-hub="recent">学习足迹</button></aside>`
 }
 function featureBlock(visit='',quick=''){
  const log=history(),picks=frontPicks.map(id=>byId.get(id))
  return `<section class="o12-showcase">
   <div class="o12-paths" role="group" aria-label="按学科探索课程">${groupNames.map(s=>`<button data-browse="${s}" style="--tone:${palette[s]}">${specimen(s)}<span><b>${s}</b><small>${ordered.filter(c=>c.subject===s).length} 门课</small></span></button>`).join('')}</div>
   ${fieldGallery(byId,selectedHall)}
   <div data-home-continue>${visit}</div>
   ${quick}
   <div class="v11-band"><h2>三维探究</h2><button class="v11-more" data-d10-page="courses">全部 ${ordered.length} 门 ${icon(ChevronRight,17)}</button></div>
   <div class="o12-grid o12-featured" data-layout="grid">${picks.map(c=>tile(c,log)).join('')}</div></section>`
 }
 function recordsBlock(){const r=recent(),log=history(),todo=nextToReview(log,units),ok=r.filter(c=>log[c.id]?.correct).length
  return `<section class="o12-rec"><div class="o12-rec-head"><strong>${icon(NotebookPen)}学科课记录</strong><span>学过 ${r.length} 课　已通过 ${ok} 课</span><button data-hub="todo" ${todo.length?'':'disabled'}>待订正 ${todo.length} ${icon(ChevronRight,14)}</button><button data-hub="recent">查看足迹 ${icon(ArrowUpRight,14)}</button></div>${r.length?`<div class="o12-records">${r.slice(0,4).map(c=>`<button data-study="${c.id}"><span style="color:${palette[c.subject]}">${c.subject}</span><b>${esc(c.title)}</b><small>${log[c.id].correct===true?'已通过':log[c.id].correct===false?'待订正':'学习中'}</small></button>`).join('')}</div>`:''}</section>`
 }
 // The same lesson can be available in the recent strip and the original grid.
 // Restore the actual launcher after the grid is refreshed, even after changing lessons.
 let launcher=null
 function remember(button){
  if(!button)return null
  const part=['.field-gallery','.sq-launches','.v11-recent','.v11-continue','.o12-resume','.o12-featured','.o12-records','.g12-heading','.g12-grid','.o12-grid'].find(s=>button.closest(s))
  if(!part)return null
  const box=button.getBoundingClientRect()
  return {part,id:button.dataset.fieldId||button.dataset.study||button.dataset.lessonId,y:box.y,inView:box.bottom>pageEl().getBoundingClientRect().top&&box.top<innerHeight}
 }
 function refreshAfterLesson(id){const scroll=pageEl()?.scrollTop||0
  if(gallery.live)gallery.mount()
  if(q('.o12-hub')){
   // Progress/favourites filters may change membership or order. Otherwise
   // only refresh the tiny state badges, preserving decoded canvases & focus.
   const query=q('[data-o12-search]').value
   if(query!==filter.query){filter.query=query;show(true)}
   else if(filter.saved||filter.status)show()
   else{
    const log=progress()
    for(const card of root.querySelectorAll('.o12-grid [data-unit]')){
     const id=card.dataset.unit,mark=card.querySelector('[data-mark]'),saved=fav.has(id)
     mark.setAttribute('aria-pressed',String(saved));mark.setAttribute('aria-label',(saved?'取消收藏':'收藏')+' · '+byId.get(id).title)
     card.querySelector('.o12-state')?.remove()
     if(log[id]?.date)card.querySelector('.o12-open').insertAdjacentHTML('beforeend',statusLabel(log[id]))
    }
   }
  }
  if(q('[data-recent-strip]'))q('[data-recent-strip]').innerHTML=recentStrip()
  if(q('.o12-rec'))q('.o12-rec').outerHTML=recordsBlock()
  if(q('.o12-showcase')){
   release?.()
   const log=history()
   root.dispatchEvent(new Event('orbit-refresh-continue'))
   q('.o12-featured').innerHTML=frontPicks.map(id=>tile(byId.get(id),log)).join('')
   release=artwork(q('.o12-showcase'))
  }
  const trigger=launcher&&q(`${launcher.part} [${launcher.part==='.field-gallery'?'data-field-id':launcher.part==='.sq-launches'?'data-lesson-id':'data-study'}="${launcher.id}"]`)
  const focus=trigger||q(`[data-study="${id}"]`)||q('[data-o12-search]')||q('[data-apparatus]')
  if(pageEl()){
   pageEl().scrollTop=scroll
   if(trigger&&launcher.inView)pageEl().scrollTop+=trigger.getBoundingClientRect().y-launcher.y
  }
  if(focus)focus.focus({preventScroll:true})
  launcher=null
 }
 function open(id,preview=false,button){const c=byId.get(id);if(!c)return
  launcher=remember(button)
  if(!c.group){const z=c.legacy.scenes.findIndex(x=>filter.query.trim()&&x.name.includes(filter.query.trim()));return launchCourse(c.id,Math.max(0,z))}
  if(gallery.live){gallery.stop(true);return lesson.open(c,gallery.sequence(c),preview?gallery.previewValue(id):undefined)}
  const batch=q('.o12-hub')&&activeSequence.some(x=>x.id===id)?activeSequence:units.filter(x=>x.subject===c.subject)
  const hall=hallByCourse.get(id)
  const enter=!!(q('.o12-hub')&&hall&&(/实景|五馆|动手任务|写实绘本/.test(filter.query)||filter.query.includes(hall.name)))
  return lesson.open(c,batch,undefined,null,enter)
 }
 function browse(attrs={},focus=false){deferred={...makeFilter(),...attrs};navigate('courses',deferred.saved);if(focus)q('[data-o12-search]')?.focus()}
 function find(){if(q('.o12-hub')){q('[data-o12-search]').focus();q('[data-o12-search]').select();pageEl().scrollTop=0}else browse({},true)}
 function click(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset
  if(d.bay!=null)return bay(0)
  if(d.fieldExplore!=null){
   const section=q('.field-gallery')
   section?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   section?.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
   return
  }
  if(d.hall!=null&&halls[+d.hall]){
   selectedHall=Number(d.hall);showHall(root,byId,selectedHall);return
  }
  if(d.fieldId){
   const c=byId.get(d.fieldId),series=halls[selectedHall].ids.map(id=>byId.get(id))
   if(!c||!series.includes(c))return
   launcher=remember(b)
   return lesson.open(c,series,undefined,null,true)
  }
  if(d.practiceId&&byId.get(d.practiceId)?.practice)return showPractice(byId.get(d.practiceId),'返回目录')
  if(d.hub==='practice')return showPractice(null,q('.o12-hub')?'返回目录':'返回桌面')
  if(d.browse)return browse({subject:d.browse})
  if(d.study)return open(d.study,b.matches('.g12-enter'),b)
  if(d.mark){toggleStar(d.mark);if(filter.saved&&q('.o12-hub')){show();return}const on=fav.has(d.mark);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'取消收藏':'收藏')+' · '+byId.get(d.mark).title);return}
  if(d.o12Subject){filter.subject=d.o12Subject;filter.book='';for(const el of root.querySelectorAll('[data-o12-subject]'))el.setAttribute('aria-pressed',String(el===b));books();show(true);return}
  if(d.goPage!=null){page=+d.goPage;show(false,true);return}
  switch(d.hub){case 'reset':return browse({saved:filter.saved});case 'recent':case 'todo':return browse({status:d.hub});case 'grid':case 'list':layout=d.hub;save('v12-layout',layout);return show();case 'more':case 'back':page+=d.hub==='more'?1:-1;show(false,true);return;case 'space':return browse({mode:'space'})}
 }
 root.addEventListener('click',click)
 const cancelSearch=bindSearch(root,'[data-o12-search]',value=>{
  if(value!==filter.query){filter.query=value;show(true)}
 },()=>q('.o12-grid [data-study]')?.click())
 root.addEventListener('change',e=>{const key=e.target.dataset.filter;if(!key)return;filter[key]=e.target.value;if(key==='level')books();show(true)})
 window.addEventListener('keydown',e=>{
  if(root.hidden||e.isComposing||document.querySelector('dialog[open]')||e.defaultPrevented)return
  if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!document.getElementById('sq-edge'))||(e.key==='/'&&!e.target.closest('input,select,textarea,[contenteditable]'))){e.preventDefault();e.stopPropagation();find()}
 },true)
 function mount(){
  if(gallery.live)gallery.mount()
  else if(q('.o12-hub')){books();show()}
  else if(q('.o12-showcase')){
   release=artwork(q('.o12-showcase'))
   if(bayEntry>=0){
    const initial=bayEntry;bayEntry=-1
    requestAnimationFrame(()=>{
     if(q('.field-gallery')&&!root.hidden&&!document.querySelector('dialog[open]'))bay(initial,true)
    })
   }
   const id=entry,hall=hallByCourse.get(id)
   entry=''
   if(hall)requestAnimationFrame(()=>{
    if(!q('.field-gallery')||root.hidden||document.querySelector('dialog[open]'))return
    selectedHall=halls.indexOf(hall);showHall(root,byId,selectedHall)
    q('.field-gallery').scrollIntoView({block:'center',behavior:'instant'})
    q(`[data-field-id="${id}"]`)?.click()
   })
  }
 }
 function quick(item,mode,button){launcher=remember(button);return lesson.quick(item,mode)}
 return {catalog,gallery,lesson,poster,quick,stopLesson:()=>lesson.close(false),featureBlock,recordsBlock,mount,find,open,byId,browse,close:()=>{launcher=null;cancelSearch();gallery.stop();release?.();release=null;lesson.close(false)},get count(){return units.length}}
}

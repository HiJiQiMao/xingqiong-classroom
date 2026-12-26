import {createElement,ArrowUpRight,ArrowRight,Search,Rotate3D,RotateCcw,Play,Pause,Box,ChevronRight,MousePointerClick,Layers3,ScanLine} from 'lucide'
import {esc} from '../offline.js'
import {normalize} from './course-model.js'
import {loadCovers} from './covers.js'
import {bindSearch} from './search.js'
import {family} from './workshop.js'
import {models} from './models.js'
import {createModelView} from './model-view.js'
import {labs11} from '../labs11.js'
const ico=(ref,size=18)=>createElement(ref,{width:size,height:size,'stroke-width':1.75,'aria-hidden':true}).outerHTML
const stories=[
 ['physics-42','四冲程发动机','转动曲柄，观察活塞、气门和曲轴怎样配合，在四个冲程中找出做功的一步。','热学',.605],
 ['physics-12','三棱镜与光谱','拖动接收屏，让七色光带在眼前展开，比较红光和紫光偏折的方向。','光学',.72],
 ['physics-52','滑动变阻器','左右拖动蓝色滑片，观察接入的线圈、灯丝亮度和表针怎样一起变化。','电学',.22],
 ['chem-31','晶体从哪里来','拖动杯身降低温度，转到俯视。观察最初的晶核如何长成有棱面的晶体。','化学',.84],
 ['geo-14','岩层的弯曲','从平坦的地层开始模拟挤压，用横截面追踪相邻岩层的变化。','地理',.7],
]
export const labTitles=new Map(stories.map(([id,title])=>[id,title]))
const featured=['physics-42','geoPlus-7','geo-25','physics-12','physics-15','physics-6','physics-90','physics-107','math-9','physics-31','physics-71','physics-3','physics-73','physics-0','physics-100','physics-86','physics-39','geoPlus-1','math-6','math-3','geo-22','chem-31','chem-21','geoPlus-6','physics-52','geoPlus-11','geo-8','physics-81','geoPlus-13','physics-62','physics-43','physics-79','physics-97','physics-99','physics-63','physics-35','physics-74','physics-27','physics-96','geo-1','chem-58','math-1','bio-3','physics-20','physics-29','physics-95','physics-60','geo-14','physics-17','math-10','geo-2']
export function makeGallery(root,units,byId,stations){
 const rigs=units.filter(c=>models[c.id]),projects=[...new Set([...featured.map(k=>byId.get(k)).filter(Boolean),...rigs])]
 const options=['全部','力学','光学','声学','热学','流体','电磁','测量','化学实验','微观结构','地球科学','生命科学','空间几何','经典实验']
 let gridImages=null,classicImages=null,listing=null,signature=null
 let active='全部',selected=0,release=null,filter='',current=[],savedT=null
 const q=s=>root.querySelector(s),stop=(temporary=false)=>{
  cancelSearch();release?.();release=null
  if(!temporary){classicImages?.();classicImages=null;gridImages?.();gridImages=null;listing=null;signature=null}
 }
 const heading=()=>{const [id,title,body,tag]=stories[selected];return `<span class="g12-tag">${ico(Box,17)}${tag}实验</span><h1>${esc(title)}</h1><p>${esc(body)}</p><button data-study="${id}" class="g12-enter">进入实验台 ${ico(ArrowRight,17)}</button>`}
 const slideButtons=()=>stories.map(([id,title],i)=>`<button data-spot="${i}" aria-pressed="${i===selected}" title="${title}" aria-label="预览${title}"><img alt="" src="${byId.get(id).poster}"></button>`).join('')
 function page(){return `<section class="g12-labs" aria-label="3D 实验室">
 <div class="g12-top"><div class="g12-heading">${heading()}</div><div class="g12-preview"><div class="g12-engine"></div><div class="g12-tools"><button data-demo="motion" aria-label="播放演示">${ico(Play,16)}</button><button data-demo="reset" aria-label="重新开始">${ico(RotateCcw,16)}</button><span>${ico(Rotate3D,16)}拖动旋转</span></div></div><div class="g12-slides">${slideButtons()}</div></div>
 <div class="g12-title"><h2>3D 实验室 <small data-available></small></h2><label>${ico(Search,17)}<input type="search" placeholder="搜索装置或知识点" aria-label="在实验室搜索" value="${esc(filter)}" data-apparatus></label></div>
 <div class="g12-choices" role="group" aria-label="实验分类">${options.filter(s=>['全部','经典实验'].includes(s)||projects.some(c=>family(c)===s)).map(s=>`<button aria-pressed="${s===active}" data-section="${s}">${s}</button>`).join('')}</div>
 <div class="g12-grid"></div><div class="g12-originals">${labs11(stations)}</div></section>`}
 function update(){
  const grid=q('.g12-grid');if(!grid)return
  const legacy=active==='经典实验',words=filter.trim().split(/\s+/).map(normalize).filter(Boolean)
  const stamp=JSON.stringify([active,...words])
  if(grid===listing&&signature===stamp)return
  gridImages?.();listing=grid;signature=stamp
  current=projects.filter(c=>(active==='全部'||family(c)===active)&&words.every(w=>c.keyFull.includes(w)||family(c).includes(w)))
  const region=q('.g12-originals');let classic=0
  region.querySelectorAll('.lab11-card').forEach(el=>{el.hidden=!words.every(w=>normalize(el.textContent).includes(w));if(!el.hidden)classic++})
  const showOriginal=legacy||active==='全部';if(!showOriginal)classic=0
  region.hidden=!classic;grid.hidden=!current.length&&!!classic
  q('[data-available]').textContent=(current.length+classic)+' 项'
  const cube=ico(Box,14),arrow=ico(ArrowUpRight,18)
  grid.innerHTML=current.map(c=>`<button class="g12-card" data-study="${c.id}"><span class="g12-still"><img decoding="async" data-cover-id="${c.id}" alt=""><small>${cube}${esc(family(c))}</small></span><strong>${esc(c.title)}${arrow}</strong><span>${esc(c.question)}</span></button>`).join('')||(!classic?`<p>没有找到符合条件的实验。<button data-section="全部">清除筛选</button></p>`:'')
  gridImages=loadCovers(grid,id=>byId.get(id)?.poster)
  for(const el of root.querySelectorAll('[data-section]'))el.setAttribute('aria-pressed',String(active===el.dataset.section))
 }
 function mount(){
  const input=q('[data-apparatus]');if(!input)return
  if(!classicImages)classicImages=loadCovers(q('.g12-originals'),name=>window.media?.[name]||'./covers/'+name,0)
  filter=input.value;update();preview()
 }
 function preview(){release?.();release=null;const host=q('.g12-engine');if(!host)return
  const [id,title,,,t0]=stories[selected],c=byId.get(id),button=q('[data-demo=motion]');let v,t=savedT??t0,frame=0,playing=false,last=0,p=0,observer,dir=1
  const refresh=()=>{v?.update(t,p,false);savedT=t}
  // Keep the teacher's play/pause choice across a modal, a scroll or a hidden tab.
  let inView=true,covered=false,viewObserver,dialogObserver,disposed=false
  const canPlay=()=>playing&&!disposed&&inView&&!covered&&!document.hidden
  function schedule(){
   cancelAnimationFrame(frame);frame=0;last=0
   if(canPlay())frame=requestAnimationFrame(loop)
  }
  const loop=now=>{if(!canPlay())return;frame=requestAnimationFrame(loop);if(now-last<35)return;const dt=last?Math.min(.1,(now-last)/1000):0;last=now;p+=dt;t+=dt*dir/10;if(t>1||t<0){if(id==='physics-42'||id==='chem-58')t=0;else{t=Math.max(0,Math.min(t,1));dir*=-1}}refresh()}
  const run=value=>{playing=value;schedule();button.innerHTML=ico(playing?Pause:Play,16);button.setAttribute('aria-label',playing?'暂停演示':'播放演示')}
  const clear=()=>{
   disposed=true;playing=false;cancelAnimationFrame(frame);observer?.disconnect()
   viewObserver?.disconnect();dialogObserver?.disconnect()
   document.removeEventListener('visibilitychange',schedule)
   v?.dispose();v=null;button.onclick=null;const reset=q('[data-demo=reset]');if(reset)reset.onclick=null}
  const fallback=()=>{clear();host.innerHTML=`<img src="${c.poster}" alt="${title}">`;q('.g12-tools').hidden=true}
  try{v=createModelView(host,models[id],c,refresh,fallback,value=>{run(false);t=value;refresh()});q('.g12-tools').hidden=false;v.resize();refresh();observer=new ResizeObserver(()=>{if(v?.resize())refresh()});observer.observe(host)
   viewObserver=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()})
   viewObserver.observe(host)
   const onDialog=()=>{covered=!!document.querySelector('dialog[open]');schedule()}
   dialogObserver=new MutationObserver(onDialog)
   dialogObserver.observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true})
   document.addEventListener('visibilitychange',schedule)
   onDialog()
   button.onclick=()=>run(!playing);q('[data-demo=reset]').onclick=()=>{run(false);v.reset();t=t0;refresh()};run(false);release=clear}
  catch{fallback()}
 }
 const cancelSearch=bindSearch(root,'[data-apparatus]',value=>{if(value!==filter){filter=value;update()}})
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return
  if(b.dataset.section){cancelSearch();active=b.dataset.section;const input=q('[data-apparatus]');if(active==='全部')input.value='';filter=input.value;update()}
  if(b.dataset.spot!=null){selected=Number(b.dataset.spot);savedT=null;q('.g12-heading').innerHTML=heading();root.querySelectorAll('[data-spot]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.spot===selected)));preview()}
 })
 return {page,mount,stop,previewValue(id){return id===stories[selected][0]?savedT:undefined},sequence(c){return current.includes(c)?current:projects},get count(){return projects.length},get live(){return !!q('.g12-labs')}}
}

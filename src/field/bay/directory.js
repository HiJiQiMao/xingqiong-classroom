import {createElement,ArrowLeft,ArrowUpRight,Compass,Play,Search,Rotate3D} from 'lucide'
import {sites} from './course.js'
import './directory.css'

const svg=(icon,w=19)=>createElement(icon,{width:w,height:w,'stroke-width':1.85,'aria-hidden':true}).outerHTML
const subjects={physics:'物理',geo:'地理',geoPlus:'地理',chem:'化学',bio:'生物',math:'数学'}
export const subjectAt=i=>subjects[sites[i].id?.split('-')[0]]||'海湾'
const index=[
 null,
 ['潜艇与浮力','给压载舱注水，让潜艇悬浮。','潜水艇 升降 力 平衡'],
 ['水下压强','下移探头，看水压如何变化。','水深 液体 压力'],
 ['显微镜下的细胞','改变外液浓度，观察细胞失水。','洋葱 液泡 渗透 质壁分离'],
 ['晶体的生长','给溶液降温，近看晶簇长大。','硝酸钾 析出 溶解度 饱和'],
 ['喷泉与抛物线','平移喷嘴，追踪两处落点。','平移 函数 二次'],
 ['灯塔与圆周角','沿航道拖船，测量两座浮标的夹角。','圆心角 几何'],
 ['月相与潮汐','转动月球，比较大潮和小潮。','地球 太阳 潮差'],
 ['珊瑚海里的折射','潜入水下，改变光线入射角。','小丑鱼 光路 折射角 潜水'],
 ['溶洞的形成','追踪一滴水，看钟乳石与石笋相接。','喀斯特 石柱 沉积'],
 ['雪山垂直地带','乘缆车上山，越过林线测气温。','海拔 山脉 植被'],
 ['汽水里的气泡','松开瓶盖，放大观察气泡。','二氧化碳 分压 溶解'],
 ['四冲程发动机','转动曲轴，找出推动活塞的那一刻。','汽油机 内燃机 机械 做功 点火 热机'],
 ['一滴水的旅程','跟着水汽越过山脊，走完一次水循环。','水循环 水汽 海陆 降水 汇流'],
 ['电解水实验','从量气管到分子，找出 2 ∶ 1 的由来。','氢气 氧气 电极 守恒 化学式']
]
export const featured=[12,13,14]
const order=[...featured,8,9,10,11,1,2,4,7,5,6,3]
const subjectList=['精选','物理','地理','化学','数学','生物']
const lookup=order.map(i=>[subjectAt(i),...index[i],sites[i].tag,sites[i].name,...sites[i].modes].join(' ').toLowerCase())
export function matches(subject,query=''){
 const words=query.trim().toLowerCase().split(/\s+/)
 if(subject==='精选'&&!query.trim())return featured.slice()
 return order.filter((i,k)=>(subject==='精选'||subjectAt(i)===subject)&&words.every(w=>lookup[k].includes(w)))
}
function card(i){
 const {id}=sites[i],[title,detail]=index[i]
 return `<button class="bd-card" type="button" data-bay-site="${i}">
 <span class="bd-picture"><img data-preview="bay-scene-${id}.webp" alt="" decoding="async"><span class="bd-chip">${subjectAt(i)}</span></span>
 <span class="bd-copy"><strong>${title}</strong><small>${detail}</small></span><span class="bd-open">${svg(ArrowUpRight,19)}</span></button>`
}
export function stationDirectory(dialog){
 const root=document.createElement('section')
 root.className='bay-index';root.hidden=true;root.setAttribute('aria-label','科考站目录')
 root.innerHTML=`<div class="bd-top"><div class="bd-row">
  <button data-bay-act="exit" type="button">${svg(ArrowLeft)}返回课堂</button>
  <div class="bd-links">
   <button data-bay-act="base" type="button">${svg(Compass,17)}科考站入口</button>
   <button data-bay-act="resume" hidden type="button">${svg(Rotate3D)}继续实验</button>
   <button data-bay-site="0" type="button">${svg(Compass)}海湾总览</button>
   <button data-bay-act="cruise" type="button">${svg(Play,17)}精选巡航</button>
  </div></div></div>
  <div class="bd-scroll"><div class="bd-wrap">
   <div class="bd-heading"><div><span>14 个互动实验</span><h1>3D 科考站</h1></div>
    <label>${svg(Search)}<input type="search" placeholder="搜索所有站点" aria-label="在科考站搜索" maxlength="64" autocomplete="off"></label>
   </div>
   <div class="bd-filters" role="group" aria-label="按学科选择">${subjectList.map(name=>`<button type="button" data-bay-subject="${name}" aria-pressed="${name==='精选'}">${name}<span>${matches(name).length}</span></button>`).join('')}</div>
   <div class="bd-title"><h2>精选实验</h2><span>点选场景进入，跟着「动手挑战」试一试</span></div>
   <section class="bd-main" aria-label="精选实验"><div class="bd-grid bd-featured">${featured.map(card).join('')}</div></section>
   <div class="bd-grid bd-all">${order.slice(3).map(card).join('')}</div>
   <div class="bd-empty" hidden>${svg(Search,30)}<strong>没有找到相关实验</strong><button type="button" data-bay-subject="精选">返回精选</button></div>
  </div></div>`
 dialog.append(root)
 const q=s=>root.querySelector(s),input=q('input'),scroll=q('.bd-scroll')
 const cards=[...root.querySelectorAll('.bd-card')],buttons=[...root.querySelectorAll('.bd-filters button')]
 const main=q('.bd-main'),others=q('.bd-all'),title=q('.bd-title')
 let subject='精选',list=featured.slice(),top=0
 function filter(){
  list=matches(subject,input.value)
  const all=subject==='精选'&&!input.value.trim()
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.baySubject===subject&&!input.value.trim()))
  for(const card of cards)card.hidden=!list.includes(+card.dataset.baySite)
  main.hidden=!list.some(i=>featured.includes(i))
  others.hidden=!list.some(i=>!featured.includes(i))
  title.hidden=!list.length
  title.querySelector('h2').textContent=all?'精选实验':input.value.trim()?'搜索结果 · '+list.length:subject+'实验'
  title.querySelector('span').textContent=all?'点选场景进入，跟着「动手挑战」试一试':'点选场景进入实验'
  root.dataset.cards=String(list.length)
  if(!root.hidden)fill()
  q('.bd-empty').hidden=!!list.length
  root.classList.toggle('bd-filtered',!all)
  scroll.scrollTop=0
 }
 input.addEventListener('input',()=>{subject='精选';filter()})
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-bay-subject]')
  if(!b)return
  subject=b.dataset.baySubject
  input.value=''
  filter()
  if(!b.closest('.bd-filters'))buttons[0].focus()
 })
 function fill(){
  if(!root.isConnected)return
  for(const pic of root.querySelectorAll('.bd-card:not([hidden]) img:not([src])')){
   const file=pic.dataset.preview,src=window.media?.[file]
   if(src)pic.src=src
   else if(!window.OrbitLocal?.embedded)pic.src=new URL('./covers/'+file,document.baseURI).href
  }
 }
 filter()
 function toggle(on,current=-1){
  if(!on)top=scroll.scrollTop
  root.hidden=!on
  dialog.classList.toggle('bay-picking',on)
  if(on){
   q('[data-bay-act=resume]').hidden=current<0
   for(const b of cards){
    if(+b.dataset.baySite===current)b.setAttribute('aria-current','true')
    else b.removeAttribute('aria-current')
   }
   if(window.OrbitPending)Promise.resolve(window.OrbitPending).then(fill)
   else fill()
   scroll.scrollTop=top
   q(current<0?'[data-bay-act=exit]':'[data-bay-act=resume]').focus({preventScroll:true})
  }
 }
 return {toggle,get open(){return !root.hidden},
  resetSearch(){if(!input.value)return false;input.value='';filter();return true},
  navigate(current,delta){
   const ordered=list.length>1&&list.includes(current)?list:order
   if(!current)return delta>0?ordered[0]:ordered.at(-1)
   return ordered[(ordered.indexOf(current)+delta+ordered.length)%ordered.length]
  }}
}

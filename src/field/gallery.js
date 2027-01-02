import {ArrowUpRight,ArrowRight,ChevronRight,createElement,Waves} from 'lucide'
import {halls,fieldFor,narratives,fieldCover,mediaName} from './courses.js'
import {esc} from '../offline.js'
import './gallery.css'

const arrow=(what,size=18)=>createElement(what,{width:size,height:size,'stroke-width':1.9,'aria-hidden':true}).outerHTML
const thumb=key=>mediaName('tile-'+key)
// data-cover-id participates in the desktop's lazy loader, including in exported lessons.
export function fieldGallery(byId,selected=0){
 const buttons=halls.map(({name,cover},i)=>`<button type="button" data-hall="${i}" aria-pressed="${i===selected}" aria-controls="field-program">
 <img data-cover-id="${thumb(cover)}" alt="" decoding="async"><span>${name}</span>${arrow(ArrowUpRight,16)}</button>`).join('')
 return `<section class="field-gallery" aria-labelledby="field-heading">
  <div class="field-heading"><h2 id="field-heading">实景探索</h2><span>五座主题馆</span><button class="bay-entrance" data-bay type="button">${arrow(Waves)}3D 科考站</button></div>
  <div class="field-gates" role="group" aria-label="选择主题馆">${buttons}</div>
  <div id="field-program" aria-live="polite">${program(byId,selected)}</div></section>`
}
function program(byId,selected){
 const hall=halls[selected]
 return hall.ids.map(id=>{
  const c=byId.get(id)
  return `<button type="button" data-field-id="${id}" aria-label="进入${hall.name} · ${esc(c.title)}">
  <img data-cover-id="${thumb(fieldCover(id))}" alt="" decoding="async"><span><strong>${esc(c.title)}</strong><small>${esc(fieldFor(id)?.lead||narratives[id])}</small></span>${arrow(ChevronRight,17)}</button>`
 }).join('')+(selected===4?`<button type="button" data-browse="英语" class="field-all">全部英语绘本 ${arrow(ArrowRight)}</button>`:'')
}
export function showHall(root,byId,index){
 if(!halls[index])return
 for(const b of root.querySelectorAll('[data-hall]'))b.setAttribute('aria-pressed',String(Number(b.dataset.hall)===index))
 const box=root.querySelector('#field-program')
 box.innerHTML=program(byId,index)
 for(const img of box.querySelectorAll('[data-cover-id]')){
  const file=img.dataset.coverId
  img.src=window.media?.[file]||'./covers/'+file
  img.removeAttribute('data-cover-id')
 }
}

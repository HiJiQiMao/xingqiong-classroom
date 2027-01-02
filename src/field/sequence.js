import {createElement,AudioLines,RefreshCw,BookOpen,X,Check,GalleryHorizontal} from 'lucide'
import {esc} from '../offline.js'
import './sequence.css'

const icon=(symbol,size=19)=>createElement(symbol,{width:size,height:size,'stroke-width':1.8,'aria-hidden':true}).outerHTML
const permutations=[[2,0,1],[1,2,0],[2,1,0],[0,2,1],[1,0,2]]

// Playback explicitly names the source chapter. Picking a tile must never
// change the current book page, reveal its order or create a second player.
export function pictureSequence({dialog,tools,title,pages,lines,say,quiet,complete,prepare}){
 const button=document.createElement('button')
 button.type='button';button.dataset.story='sequence';button.title='听故事，按顺序选出三幅图'
 button.setAttribute('aria-label','听故事排图')
 button.innerHTML=icon(GalleryHorizontal,17)+'<span>排图</span>'
 tools.append(button)
 let panel=null,index=0,selection=0,order=[],revealed=false,silent=false
 const q=s=>panel.querySelector(s)
 function showText(){
  const k=index<3?index:selection
  q('.fs-line').textContent=lines[k][0]
  q('.fs-line').hidden=!revealed&&!silent&&index<3
  const b=q('[data-seq=caption]')
  b.querySelector('span').textContent=revealed?'收起原文':'看原文'
  b.setAttribute('aria-pressed',String(revealed))
  b.hidden=index===3||silent
  q('[data-seq=replay] span').textContent=index===3?'听这一幕':'再听一遍'
 }
 function hear(){
  const k=index<3?index:selection
  const b=q('[data-seq=replay]')
  const text=lines[k][0]
  if(!pages[k].audio){silent=true;showText();return}
  say(text,b,k)
 }
 function sync(message){
  const finished=index===3
  q('.fs-status').textContent=message
  q('.fs-counter').textContent=finished?'3 / 3':(index+1)+' / 3'
  q('h2').textContent=finished?'顺序正确，试着复述故事':silent?'读原文，选择对应的图':'听第'+['一','二','三'][index]+'段，选出对应的图'
  for(const b of panel.querySelectorAll('[data-frame]')){
   const n=Number(b.dataset.frame),done=n<index
   b.disabled=done&&!finished
   b.classList.toggle('fs-done',done)
   b.setAttribute('aria-pressed',String(finished&&selection===n))
   b.querySelector('i').innerHTML=done?icon(Check,16)+['开篇','发展','结尾'][n]:'ABC'[order.indexOf(n)]
   b.setAttribute('aria-label',done?'第 '+(n+1)+' 幕':'图片 '+'ABC'[order.indexOf(n)])
  }
  showText()
 }
 function draw(){
  const gallery=q('.fs-frames')
  gallery.replaceChildren()
  for(const n of order){
   const b=document.createElement('button');b.type='button';b.dataset.frame=n
   const img=pages[n].image.cloneNode();img.alt=''
   b.append(img,document.createElement('i'));gallery.append(b)
  }
 }
 function start(){
  index=selection=0;revealed=false
  const choices=permutations.filter(p=>p!==order)
  order=choices[Math.floor(Math.random()*choices.length)]
  draw();sync('按故事顺序依次选图。');hear()
 }
 function choose(n){
  if(index===3){selection=n;sync(lines[n][1]);hear();return}
  if(n!==index){
   q('.fs-status').textContent='还没到这一幕。再听一次，找找句子里的线索。'
   hear();return
  }
  quiet();index++;revealed=false
  if(index===3){
   order=[0,1,2];selection=0;draw();sync('按顺序点图，可以重听每一段。');complete()
  }else{
   sync('选对了。接着听下一段。');hear()
  }
  q('[data-frame]:not([disabled])').focus({preventScroll:true})
 }
 function close(){
  if(!panel)return
  const current=panel;panel=null;quiet()
  current.close();current.remove()
  if(button.isConnected)button.focus({preventScroll:true})
 }
 function open(){
  if(panel)return
  prepare();quiet()
  panel=document.createElement('dialog')
  panel.className='field-sequence';panel.setAttribute('aria-labelledby','fs-title')
  panel.innerHTML=`<div class="fs-top"><span lang="en">${esc(title)}</span><button type="button" data-seq="close" autofocus aria-label="返回绘本">${icon(X,22)}</button></div>
  <div class="fs-head"><h2 id="fs-title"></h2><b class="fs-counter"></b></div>
  <div class="fs-frames"></div>
  <p class="fs-line" lang="en" hidden></p>
  <div class="fs-status" role="status"></div>
  <div class="fs-actions"><button type="button" data-seq="replay">${icon(AudioLines)}<span>再听一遍</span></button>
  <button type="button" data-seq="caption">${icon(BookOpen)}<span>看原文</span></button>
  <button type="button" data-seq="restart">${icon(RefreshCw,17)}重排</button></div>`
  dialog.append(panel)
  panel.addEventListener('cancel',e=>{e.preventDefault();close()})
  panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}})
  panel.addEventListener('click',event=>{
   event.stopPropagation()
   const b=event.target.closest('button');if(!b)return
   const action=b.dataset.seq
   if(b.dataset.frame!=null)choose(+b.dataset.frame)
   if(action==='close')close()
   if(action==='caption'){revealed=!revealed;showText()}
   if(action==='replay')hear()
   if(action==='restart'){quiet();start()}
  })
  panel.showModal();start()
 }
 return {open,close,setSilent(value){
  silent=value
  if(panel)sync(value?'暂时无法播放，可以先读原文。':q('.fs-status').textContent)
 }}
}

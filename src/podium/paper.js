import {teachingSource} from './source.js'
import { attachBoard, boardButton, picturesButton } from './board.js'
import { composeStage, drawPaperInk } from './capture.js'
import { podiumButton, icon } from './icons.js'
import './adapters.css'

// The included reader is a typeset HTML sheet. Paint only its teaching text,
// measured against its own DOM layout. A PDF or an image already has pixels.
function drawReading(g,sheet,area) {
  const spread=sheet.querySelector('.spread')
  if(!spread)return
  const walker=document.createTreeWalker(spread,NodeFilter.SHOW_TEXT)
  const range=document.createRange()
  g.textAlign='left';g.textBaseline='middle'
  while(walker.nextNode()){
    const text=walker.currentNode,style=getComputedStyle(text.parentElement)
    if(!text.textContent.trim()||style.display==='none')continue
    g.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    g.fillStyle=text.parentElement.closest('.fPhoto')?'#ffffff':style.color
    let start=0, end=0, line=0, rect
    function flush(){
      if(!rect||end<=start)return
      g.fillText(text.data.slice(start,end),rect.left-area.left,rect.top-area.top+rect.height*.5)
    }
    for(const s of text.data){
      range.setStart(text,end);range.setEnd(text,end+s.length)
      const box=range.getBoundingClientRect()
      if(!rect||Math.abs(box.top-line)>2){flush();start=end;line=box.top;rect=box}
      end+=s.length
    }
    flush()
  }
}
export function paperImage(sheet,{withInk=false}={}) {
  const raw=sheet.querySelector('.pageContent canvas,.pageContent img')
  if(!raw || raw.tagName==='IMG'&&!raw.naturalWidth)throw Error('请先等待教材页加载完成')
  if(!withInk&&!sheet.querySelector('.spread')){
    // Share only this clean rendered page, without teacher input or the PDF file.
    if(raw.tagName==='CANVAS')return raw
    const copy=document.createElement('canvas')
    const scale=Math.min(1,6144/Math.max(raw.naturalWidth,raw.naturalHeight),Math.sqrt(16_000_000/(raw.naturalWidth*raw.naturalHeight)))
    copy.width=Math.round(raw.naturalWidth*scale);copy.height=Math.round(raw.naturalHeight*scale)
    copy.getContext('2d').drawImage(raw,0,0,copy.width,copy.height)
    return copy
  }
  return composeStage(sheet,[raw],{background:'#fff',decor:(g,area)=>{
    drawReading(g,sheet,area)
    if(withInk)drawPaperInk(g,sheet,area)
  }})
}
export function bindPaperScreen(dialog,{get,reset,resize}) {
  const q=s=>dialog.querySelector(s), sheet=q('#sheet')
  const cluster=document.createElement('div');cluster.className='pd-paper-actions'
  cluster.innerHTML=boardButton(false)+podiumButton('screen','teach','大屏授课',true)
  q('.fBar').append(cluster)
  q('.fNote').insertAdjacentHTML('afterend',picturesButton())
  const add=document.createElement('button');add.type='button';add.className='sd-paper-add';add.dataset.lessonPaper='true'
  add.innerHTML=icon('addStep',19)+' 将本页加入串讲';q('.fNote').before(add)
  function step(){
    const info=get()
    return {kind:'paper',title:info.title,render(){
      if(q('.fMain').getAttribute('aria-busy')==='true'||info.course!==get().course)throw Error('请等待教材页打开后再加入')
      return paperImage(sheet).toDataURL('image/png')
    }}
  }
  teachingSource(dialog,()=>({title:get().title,step:step()}))
  add.onclick=()=>document.dispatchEvent(new CustomEvent('orbit-add-page',{detail:step()}))
  const screen=cluster.querySelector('[data-podium=screen]')
  const board=attachBoard({root:dialog,target:sheet,context:get,prepare:reset,snapshot:()=>paperImage(sheet,{withInk:true})})
  function toggle(on){
    dialog.classList.toggle('pd-teach-paper',on)
    reset();screen.innerHTML=icon(on?'shrink':'teach')+`<span>${on?'退出授课':'大屏授课'}</span>`
    screen.title=on?'退出授课':'大屏授课';screen.setAttribute('aria-label',screen.title);screen.setAttribute('aria-pressed',String(on))
    if(dialog.open)resize()
  }
  screen.onclick=()=>toggle(!dialog.classList.contains('pd-teach-paper'))
  dialog.addEventListener('cancel',e=>{
    if(!dialog.open||e.target!==dialog)return
    if(board.escape()){e.preventDefault();return}
    if(dialog.classList.contains('pd-teach-paper')){e.preventDefault();toggle(false)}
  })
  dialog.addEventListener('close',()=>{
    if(dialog.open)return
    board.close(false);toggle(false)
  })
  return board
}

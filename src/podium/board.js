import { containRect, inkStack, paintPointer, paintStroke, pointInRect } from './ink.js'
import { canvasBlob, composeStage } from './capture.js'
import { addPicture } from './notebook.js'
import { showAlbum, downloadImage } from './album.js'
import { icon, podiumButton } from './icons.js'
import './board.css'

const colors=[['#df264b','红色'],['#0a64ec','蓝色'],['#007b67','绿色'],['#ffb900','金色'],['#172840','墨色'],['#ffffff','白色']]
const tools=[['hand','操控'],['pen','画笔'],['arrow','箭头'],['highlight','荧光笔'],['erase','橡皮'],['laser','激光笔'],['spot','聚光灯']]
export const boardButton=(label=true)=>podiumButton('board','pen','悬浮白板',label?'批注':false)
export const picturesButton=()=>podiumButton('pictures','pictures','本课截图笔记',true)
function buildToolbar(){
  const toolbar=document.createElement('div')
  toolbar.className='pd-ink-tools';toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','悬浮白板工具')
  toolbar.innerHTML=`<div class="pd-palette" hidden>${colors.map(([color,name])=>`<button type="button" data-color="${color}" title="${name}" aria-label="${name}" style="--pd-swatch:${color}">${icon('ok',16)}</button>`).join('')}<i></i>${[3,5,8].map((n,i)=>`<button type="button" data-weight="${n}" aria-label="${['细笔','中笔','粗笔'][i]}"><b style="width:${2*n}px;height:${2*n}px"></b></button>`).join('')}</div>
  <div class="pd-toolstrip" data-scrollable>${tools.map(([type,name])=>podiumButton(type,type,name,['hand','pen'].includes(type))).join('')}
  ${podiumButton('color','color','颜色与粗细')}<i></i>${podiumButton('undo','undo','撤销')}${podiumButton('redo','redo','重做')}${podiumButton('clear','clear','清屏')}
  <i></i>${podiumButton('save','save','存入笔记',true)}${podiumButton('pictures','pictures','查看本课截图笔记')}${podiumButton('dock','up','移到上方')}</div>
  ${podiumButton('dismiss','close','收起白板')}`
  return toolbar
}

/** A board belongs to the native modal owning the current surface. It can move
 * between pages without writing stroke events into the lesson progress map. */
export function attachBoard({root, target, context, prepare, snapshot, aspect, onSave, onMode}) {
  const stacks=new Map(), abort=new AbortController(), opt={signal:abort.signal}
  let key, stack, overlay, layer, cache, surface, toolbar, observer, timer, hint, frame=0
  let active=false, mode='hand', weight=5, color=colors[0][0], pointer=null, laser=null, draft=null, disposed=false, busy=false
  let needsCache=true, bounds
  const info=()=>context()||{}
  const palette=()=>toolbar.querySelector('.pd-palette')
  const button=action=>toolbar.querySelector(`[data-podium="${action}"]`)
  const clicks=()=>root.querySelectorAll('[data-podium=board]')
  function message(text){
    if(disposed)return
    if(!hint){hint=document.createElement('div');hint.className='pd-ink-message';hint.setAttribute('role','status');root.append(hint)}
    clearTimeout(timer);hint.hidden=false;hint.textContent=text;timer=setTimeout(()=>hint.hidden=true,3200)
  }
  function initSurface(){
    if(overlay)return
    overlay=document.createElement('canvas');overlay.className='pd-ink-surface';overlay.hidden=true
    overlay.setAttribute('aria-hidden','true')
    layer=overlay.getContext('2d');cache=document.createElement('canvas');surface=cache.getContext('2d')
    target.append(overlay)
    observer=new ResizeObserver(()=>{if(overlay&&!overlay.hidden)resize()})
    observer.observe(target)
    overlay.addEventListener('pointerdown',start,opt)
    overlay.addEventListener('pointermove',move,opt)
    for(const name of ['pointerup','pointercancel','lostpointercapture'])overlay.addEventListener(name,finish,opt)
    overlay.addEventListener('pointerleave',()=>{if(pointer===null&&mode==='laser'){laser=null;invalidate()}},opt)
    overlay.addEventListener('contextmenu',e=>e.preventDefault(),opt)
  }
  function resize(){
    const w=target.clientWidth,h=target.clientHeight
    if(!w||!h||!overlay)return
    const scale=Math.min(2.5,Math.max(1.5,devicePixelRatio||1),4608/Math.max(w,h),Math.sqrt(9_000_000/(w*h)))
    const width=Math.round(w*scale),height=Math.round(h*scale)
    if(overlay.width!==width || overlay.height!==height){
      overlay.width=cache.width=width;overlay.height=cache.height=height;needsCache=true
    }
    bounds=containRect(width,height,aspect?.())
    needsCache=true;invalidate()
  }
  function syncButtons(){
    if(!toolbar)return
    for(const [name] of tools)button(name).setAttribute('aria-pressed',String(name===mode))
    toolbar.style.setProperty('--pd-pen',color)
    for(const swatch of toolbar.querySelectorAll('[data-color],[data-weight]')){
      const checked=swatch.dataset.color?swatch.dataset.color===color:Number(swatch.dataset.weight)===weight
      swatch.setAttribute('aria-pressed',String(checked))
    }
    button('undo').disabled=!stack.canUndo;button('redo').disabled=!stack.canRedo;button('clear').disabled=stack.empty
    button('save').disabled=busy
    button('color').setAttribute('aria-expanded',String(!palette().hidden))
  }
  function refresh(){
    if(!overlay)return
    overlay.hidden=!active&&stack.empty
    if(overlay.hidden){
      overlay.width=cache.width=1;overlay.height=cache.height=1;needsCache=true
    }else resize()
    syncButtons()
  }
  function sync(next=info().page||info().course){
    if(stack&&next===key)return
    clearTimeout(timer);if(hint)hint.hidden=true
    finish();laser=null;key=next
    stack=stacks.get(next)||inkStack()
    stacks.set(next,stack)
    // Only keep a bounded set of temporary, uncommitted drawings per window.
    if(stacks.size>48)stacks.delete(stacks.keys().next().value)
    refresh()
  }
  function invalidate(){
    if(!disposed&&!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})
  }
  function paint(){
    if(!overlay||overlay.hidden||!bounds)return
    if(needsCache){
      surface.clearRect(0,0,cache.width,cache.height)
      stack.visit(line=>paintStroke(surface,line,bounds));needsCache=false
    }
    layer.clearRect(0,0,overlay.width,overlay.height)
    if(!stack.empty)layer.drawImage(cache,0,0)
    if(draft)paintStroke(layer,draft,bounds)
    if(laser)paintPointer(layer,mode,laser,bounds,color)
  }
  function position(e){
    const b=overlay.getBoundingClientRect(),sx=b.width/overlay.width,sy=b.height/overlay.height
    return pointInRect(e.clientX,e.clientY,{left:b.left+bounds.x*sx,top:b.top+bounds.y*sy,width:bounds.width*sx,height:bounds.height*sy})
  }
  function start(e){
    if(!active||pointer!==null||mode==='hand'||!bounds||e.button!==0)return
    e.preventDefault();e.stopPropagation();pointer=e.pointerId;overlay.setPointerCapture(pointer)
    palette().hidden=true;button('color').setAttribute('aria-expanded','false')
    if(mode==='laser'||mode==='spot')laser=position(e)
    else {
      const scale=Math.min(bounds.width,bounds.height)*overlay.clientWidth/overlay.width
      const thickness=mode==='erase'?Math.max(36,weight*9):mode==='highlight'?weight*4.6:weight
      draft={type:mode,color,weight:thickness/Math.max(100,scale),points:[position(e)]}
    }
    invalidate()
  }
  function move(e){
    if(!active||!bounds||mode==='hand')return
    if(pointer===null && e.pointerType==='mouse' && (mode==='spot'||mode==='laser')){laser=position(e);invalidate();return}
    if(e.pointerId!==pointer)return
    if(draft){
      if(mode==='arrow')draft.points[1]=position(e)
      else {
        const events=e.getCoalescedEvents?.() || []
        for(const ev of events.length?events:[e]){
          const p=position(ev),last=draft.points[draft.points.length-1]
          if(Math.hypot((p[0]-last[0])*bounds.width,(p[1]-last[1])*bounds.height)>=1)draft.points.push(p)
        }
      }
    }else laser=position(e)
    invalidate()
  }
  function finish(e){
    if(pointer===null||e&&pointer!==e.pointerId)return
    const id=pointer;pointer=null
    if(overlay.hasPointerCapture(id))overlay.releasePointerCapture(id)
    if(draft){
      if(e?.type==='pointerup'){
        const p=position(e)
        if(mode==='arrow')draft.points[1]=p
        else draft.points.push(p)
      }
      if(mode!=='erase'||!stack.empty){
        if(!needsCache)paintStroke(surface,draft,bounds)
        stack.add(draft)
      }
      draft=null;syncButtons()
    }
    if(mode==='laser')laser=null
    invalidate()
  }
  function switchTool(value){
    finish();laser=null
    if(value!=='hand')prepare?.()
    mode=value;root.classList.toggle('pd-drawing',mode!=='hand')
    overlay.dataset.mode=value;palette().hidden=true
    if(mode==='spot')laser=[.5,.5]
    onMode?.(mode,active);syncButtons();invalidate()
  }
  async function savePicture(){
    if(busy)return
    finish();paint();busy=true;syncButtons()
    const meta=info()
    try {
      // WebGL with preserveDrawingBuffer=false is read in the same call stack
      // as the fresh render. Keep the current ink together with that frame.
      const stage=snapshot?snapshot():composeStage(target,target.querySelectorAll('canvas:not(.pd-ink-surface),img'))
      const marks=overlay&&!overlay.hidden?document.createElement('canvas'):null
      if(marks){marks.width=overlay.width;marks.height=overlay.height;marks.getContext('2d').drawImage(overlay,0,0)}
      const image=await stage
      if(marks)image.getContext('2d').drawImage(marks,0,0,image.width,image.height)
      const blob=await canvasBlob(image)
      const record=await addPicture({...meta,blob})
      if(record.temporary){downloadImage(record);message('仅在本页暂存，已请求下载 PNG，请保留下载文件。')}
      else message('已存入本课笔记，可在图册中回看')
      if(!disposed)onSave?.(record)
    } catch (error){message(error?.message?.length<48?error.message:'暂时无法截图，请待画面加载后重试。')}
    finally {busy=false;if(!disposed)syncButtons()}
  }
  function open(){
    if(disposed||active)return
    sync();initSurface()
    if(!toolbar){toolbar=buildToolbar();root.append(toolbar);toolbar.addEventListener('click',handle,opt)}
    toolbar.hidden=false;active=true;root.classList.add('pd-board-open')
    for(const el of clicks())el.setAttribute('aria-pressed','true')
    switchTool('pen');refresh()
    button('pen').focus({preventScroll:true})
  }
  function close(focus=true){
    if(!active)return
    clearTimeout(timer);if(hint)hint.hidden=true
    active=false;switchTool('hand');toolbar.hidden=true;root.classList.remove('pd-board-open')
    for(const el of clicks())el.setAttribute('aria-pressed','false')
    refresh()
    if(focus)Array.from(clicks()).find(el=>el.getClientRects().length)?.focus({preventScroll:true})
  }
  function escape(){
    if(!active)return false
    if(!palette().hidden){palette().hidden=true;syncButtons();button('color').focus()}
    else close()
    return true
  }
  function handle(e){
    e.stopPropagation()
    const b=e.target.closest('button');if(!b)return
    const {podium:name, color:swatch, weight:n}=b.dataset
    if(swatch||n){
      if(swatch)color=swatch
      if(n)weight=+n
      if(mode==='hand'||mode==='erase')switchTool('pen')
      palette().hidden=true;syncButtons();invalidate();return
    }
    if(tools.some(t=>t[0]===name))return switchTool(name)
    if(name==='dismiss')return close()
    if(name==='save')return savePicture()
    if(name==='pictures')return showAlbum(info())
    if(name==='color'){palette().hidden=!palette().hidden;syncButtons();return}
    palette().hidden=true
    if(name==='dock'){
      const top=toolbar.classList.toggle('pd-top')
      b.innerHTML=icon(top?'down':'up');b.title=top?'移到下方':'移到上方';b.setAttribute('aria-label',b.title)
    }
    if(['undo','redo','clear'].includes(name)){
      finish();stack[name]();needsCache=true;syncButtons();invalidate()
    }
  }
  root.addEventListener('click',e=>{
    const name=e.target.closest('[data-podium]')?.dataset.podium
    if(name==='board'){e.stopPropagation();if(active)close();else open()}
    if(name==='pictures'){e.stopPropagation();showAlbum(info())}
  },opt)
  root.addEventListener('keydown',e=>{
    if(!active||e.defaultPrevented||e.isComposing||e.target.closest('input,textarea,select,[contenteditable]'))return
    if(e.key==='Escape'&&escape()){e.preventDefault();e.stopImmediatePropagation();return}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
      e.preventDefault();e.stopImmediatePropagation();button(e.shiftKey?'redo':'undo').click()
    }
  },{capture:true,...opt})
  function dispose(){
    if(disposed)return
    close(false);disposed=true;abort.abort();observer?.disconnect();clearTimeout(timer);cancelAnimationFrame(frame)
    if(overlay){overlay.remove();overlay.width=cache.width=overlay.height=cache.height=1}
    toolbar?.remove();hint?.remove();stacks.clear()
  }
  return {open,close,sync,dispose,escape,savePicture,get drawing(){return mode!=='hand'},get active(){return active}}
}

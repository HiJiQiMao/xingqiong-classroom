// Runs only inside the isolated practice iframe. The host can ask for the
// active canvas and an animation, never for arbitrary DOM, files or storage.
export function bindPracticeScreen({board, state, pause, seek, paint, zoom}) {
  const id=name=>document.getElementById(name)
  const scope='orbit-activities'
  const send=(action,fields={})=>parent.postMessage({scope,action,...fields},'*')
  const tools=document.createElement('button')
  tools.type='button';tools.id='practice-board';tools.title='悬浮白板';tools.setAttribute('aria-label','悬浮白板')
  tools.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 15 17 3l4 4L9 19l-6 2zM14 6l4 4M12 21h9"/></svg><span>批注</span>'
  const guess=tools.cloneNode(false)
  guess.id='practice-guess';guess.title='猜想验证';guess.setAttribute('aria-label','猜想验证')
  guess.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 18c0-4-4-3-4-9a7 7 0 0 1 14 0c0 6-4 5-4 9zM10 21h4"/></svg><span>猜想</span>'
  guess.onclick=()=>{pause();layout();send('assist',{name:'poe'})}
  id('focus').before(guess,tools)
  let slides=false,frame=0, active='', last='',generation=0, suspended=false,inking=false
  function layout(){
    frame=0
    if(suspended)return
    const s=state(), key=s&&s.group+'-'+s.index
    if(key!==active){
      active=key;generation++;last=''
      if(s)send('lesson',{group:s.group,number:s.index,title:s.title,question:s.question,options:s.choices,explanation:s.explanation})
      else send('home')
    }
    if(!s)return
    const on=document.body.classList.contains('focus')
    const name=on?'退出授课':'大屏授课'
    if(id('focus-label').textContent!==name)id('focus-label').textContent=name
    id('focus').setAttribute('aria-label',name)
    const {left,top,width,height}=board.getBoundingClientRect(),rect=[left,top,width,height]
    const signature=rect.join('|')+on
    if(signature===last)return
    last=signature
    send('bounds',{rect,immersive:on})
  }
  function request(){if(!frame&&!suspended)frame=requestAnimationFrame(layout)}
  const changes=new MutationObserver(request)
  changes.observe(document.body,{attributes:true,attributeFilter:['class']})
  changes.observe(id('name'),{childList:true,characterData:true,subtree:true})
  const sizing=new ResizeObserver(request);sizing.observe(board);sizing.observe(id('frame'));sizing.observe(id('active-wrap'))
  addEventListener('resize',request);addEventListener('scroll',request,true)
  document.addEventListener('click',request,true)
  addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopImmediatePropagation();send('assist',{name:'search'});return}
    if(slides&&!e.isComposing&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&!e.target.closest('input,textarea,select,[contenteditable],[role=slider]')){
      const direction=({ArrowLeft:-1,ArrowRight:1,PageUp:-1,PageDown:1})[e.key]
      if(direction){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)send('turn',{direction});return}
    }
    if(inking&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();send('escape')}
  },true)
  tools.onclick=()=>{pause();if(zoom()!==1)id('fit').click();layout();send('board')}
  addEventListener('message',event=>{
    if(event.source!==parent||event.data?.scope!==scope)return
    const {action,ticket,enabled,value}=event.data
    if(action==='open'){slides=false;suspended=false;active=last='';request();return}
    if(action==='suspend'){inking=false;suspended=true;generation++;return}
    if(suspended||!state())return
    if(action==='inking'){inking=!!enabled;tools.setAttribute('aria-pressed',String(inking));return}
    if(action==='slides')slides=!!enabled
    if(action==='pause')pause()
    if(action==='teach'&&document.body.classList.contains('focus')!==Boolean(enabled))id('focus').click()
    if(action==='seek'&&Number.isFinite(value)){pause();seek(Math.min(1,Math.max(0,value)));paint();request()}
    if(action==='capture'){
      pause();paint()
      const snapshot=generation
      board.toBlob(blob=>{if(snapshot===generation&&blob)send('capture',{ticket,blob})},'image/png')
    }
  })
  request()
}

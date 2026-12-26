// The active player owns its controls, demo and state. A weak key does not
// keep a discarded dialog alive. Current dialogs can also be resolved when
// focus is inside an opaque-origin frame, which never receives local data.
const presenters=new WeakMap()
export function teachingSource(element,provide){
  presenters.set(element,provide)
  return ()=>presenters.delete(element)
}
export function teachingAt(element){
  const source=presenters.get(element)?.()
  return source?{root:element,...source}:null
}
export function teachingChanged(root){root.dispatchEvent(new CustomEvent('orbit-stage',{bubbles:true}))}
export function requestAssistant(name,detail={}){document.dispatchEvent(new CustomEvent('orbit-assist',{detail:{name,...detail}}))}
export function slideKey(e){
 if(e.defaultPrevented||e.isComposing||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return 0
 if(e.target.closest?.('input,select,textarea,[contenteditable],[role=slider]')&&!(e.key.startsWith('Page')&&e.target.matches?.('input[type=range]')))return 0
 return ({ArrowLeft:-1,ArrowRight:1,PageUp:-1,PageDown:1})[e.key]||0
}
export function currentDialog(){
  // Only a stack of multiple dialogs needs a hit test. Avoid a forced layout
  // after replacing the home or laboratory grid, before the first paint.
  const opened=document.querySelectorAll('dialog[open]')
  if(opened.length<2)return opened[0]||null
  const active=document.activeElement?.closest?.('dialog[open]')
  if(active)return active
  const hit=document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest?.('dialog[open]')
  if(hit)return hit
  return opened[opened.length-1]
}

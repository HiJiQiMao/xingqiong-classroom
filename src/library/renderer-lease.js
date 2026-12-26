// A canvas has exactly one owner. Rapid switches reuse a *released* context,
// never the canvas of a gallery that is still visible behind a lesson.
import { createRenderer } from '../webgl.js'
import { daylight, releaseDaylight } from './daylight.js'
import { ACESFilmicToneMapping } from 'three'

let spare=null
const cooling=1600
function retire(item){
  if(!item||item.dead)return
  item.dead=true;clearTimeout(item.timeout)
  if(spare===item)spare=null
  const {renderer,environment}=item,canvas=renderer.domElement
  releaseDaylight(environment)
  renderer.dispose()
  if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
  canvas.width=canvas.height=1
}
if(typeof window!=='undefined'){
  window.addEventListener('pagehide',()=>retire(spare))
  document.addEventListener('visibilitychange',()=>{if(document.hidden)retire(spare)})
}
function allocate(){
  const renderer=createRenderer({alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
  try{return {renderer,environment:daylight(renderer)}}
  catch(error){retire({renderer});throw error}
}
export function acquireStudio(role='model'){
  if(spare?.renderer.getContext().isContextLost())retire(spare)
  const item=spare||allocate(),{renderer,environment}=item,canvas=renderer.domElement
  clearTimeout(item.timeout);spare=null
  renderer.setClearColor(0,0);renderer.setScissorTest(false)
  renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=role==='practical'?1.02:.99
  renderer.shadowMap.enabled=false;renderer.localClippingEnabled=false
  canvas.className='';canvas.removeAttribute('style')
  for(const key of ['aria-label','aria-hidden','role','tabindex','title','data-views','data-highlight'])canvas.removeAttribute(key)
  canvas.dataset.engine=role
  let released=false
  return {renderer,environment,release(immediate=false){
    if(released)return
    released=true;canvas.remove();renderer.renderLists.dispose()
    if(immediate||document.hidden||renderer.getContext().isContextLost()){retire(item);return}
    // Keep at most one short-lived warm environment. A new course owns its own
    // scene, materials and geometries even when using a prewarmed renderer.
    retire(spare);spare=item;item.timeout=setTimeout(()=>retire(item),cooling)
  }}
}

// One animated preview is shared by both sizes. The home desk never creates
// a second WebGL scene to show the station, and the original model keeps its pose.
export function stationWindow(hero,cover){
 const poster=hero.querySelector('.bay-theater')
 const wide=poster.querySelector('img')
 const pad=hero.querySelector('.v11-pad'),stage=hero.querySelector('.v11-view')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const events=new AbortController(),opt={signal:events.signal}
 const button=()=>hero.querySelector('.bay-shortcut')
 let visible=false,delay,hideDelay,bounds
 const bind=()=>{
  const image=button()?.querySelector('img')
  if(!image)return
  const key=motion.matches?'coast-arrival.webp':'coast-window.webp'
  if(window.OrbitPending&&window.OrbitLocal?.embedded&&!window.media?.[key])return
  if(image.dataset.preview===key)return
  const source=id=>window.media?.[id]||'./covers/'+id
  image.dataset.preview=key
  image.onerror=()=>{image.onerror=null;image.src=source('coast-arrival.webp')}
  image.src=source(key)
  if(visible)wide.src=image.src
 }
 function present(on){
  clearTimeout(delay)
  if(!hero.isConnected||visible===on)return
  const image=button()?.querySelector('img')
  if(on){
   if(!image?.naturalWidth||hero.classList.contains('expanded')||!matchMedia('(min-width:681px)').matches||document.querySelector('dialog[open]'))return
   clearTimeout(hideDelay)
   wide.src=image.src
  }
  visible=on
  poster.inert=!on
  if(on)poster.hidden=false
  bounds=null
  pad.inert=stage.inert=on
  hero.classList.toggle('sq-coast-view',on)
  cover(on)
  if(!on)hideDelay=setTimeout(()=>{
   poster.hidden=true
   wide.removeAttribute('src')
  },motion.matches?0:300)
 }
 function leave(){
  clearTimeout(delay)
  if(visible)delay=setTimeout(()=>present(false),210)
 }
 function enter(e){
  if(e.pointerType==='touch')return
  clearTimeout(delay)
  delay=setTimeout(()=>present(true),125)
 }
 hero.addEventListener('pointerover',e=>{
  if(e.target.closest('.bay-shortcut,.bay-theater'))enter(e)
  else if(e.target.closest('button'))present(false)
 },opt)
 hero.addEventListener('pointerout',e=>{
  if(e.target.closest('.bay-shortcut,.bay-theater')&&!e.relatedTarget?.closest?.('.bay-shortcut,.bay-theater'))leave()
 },opt)
 // Allow a slow diagonal crossing of the gap. Do not add an overlay
 // on top of the lesson buttons or do any layout reads on normal mouse moves.
 hero.addEventListener('pointermove',e=>{
  if(!visible||e.pointerType==='touch'||e.target.closest('button'))return
  if(!bounds)bounds=[button().getBoundingClientRect(),poster.getBoundingClientRect()]
  const [a,b]=bounds
  const x=e.clientX,y=e.clientY
  const u=Math.min(1,Math.max(0,(x-a.left)/Math.max(1,b.left-a.left)))
  const v=Math.min(1,Math.max(0,(x-a.right)/Math.max(1,b.left-a.right)))
  const cross=x>=a.left&&x<=b.left+8&&y>=a.top+(b.top-a.top)*u-8&&y<=a.bottom+(b.bottom-a.bottom)*v+8
  if(cross)clearTimeout(delay)
  else leave()
 },opt)
 hero.addEventListener('pointerleave',leave,opt)
 window.addEventListener('resize',()=>{bounds=null},opt)
 window.addEventListener('scroll',()=>{bounds=null},opt)
 hero.addEventListener('focusin',e=>{
  if(e.target.matches('.bay-shortcut:focus-visible'))present(true)
 },opt)
 hero.addEventListener('focusout',e=>{
  // A mouse press on the large preview moves focus before pointerup.
  // Keep the same target under the pointer until its click is delivered.
  if(e.target.matches('.bay-shortcut,.bay-theater')&&!e.relatedTarget?.closest?.('.bay-shortcut,.bay-theater'))present(false)
 },opt)
 hero.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&visible){present(false);e.stopPropagation()}
 },opt)
 hero.addEventListener('click',e=>{
  if(e.target.closest('.bay-theater'))button()?.focus({preventScroll:true})
  if(e.target.closest('button'))present(false)
 },opt)
 const narrow=matchMedia('(max-width:680px)')
 narrow.addEventListener('change',()=>present(false),opt)
 motion.addEventListener('change',bind,opt)
 wide.addEventListener('error',()=>present(false),opt)
 return {
  bind,
  hide:()=>present(false),
  dispose(){
   clearTimeout(delay);clearTimeout(hideDelay)
   events.abort()
   wide.removeAttribute('src')
  }
 }
}

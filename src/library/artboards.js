import {loadGroup} from './registry.js'
export function drawFrame(c,course,group,t,phase,thumb=false,step=4,detail){
 const {width:w,height:h}=c.canvas
 c.save()
 try{
  if(detail){
   const {x,y,scale}=detail
   c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,w,h)
   c.setTransform(scale,0,0,scale,w/2-x*scale,h/2-y*scale)
   c.beginPath();c.rect(0,0,900,520);c.clip()
  }else{
   c.setTransform(w/900,0,0,h/520,0,0)
   c.fillStyle='#ffffff';c.fillRect(0,0,900,520)
  }
  c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round'
  if(thumb&&group.draw.cover&&group.draw.cover(c,course.index,t,phase,group.art))return
  return group.draw(c,course.index,t,phase,group.art,step)
 }finally{c.restore()}
}
// Lazily hydrate only thumbnails entering the viewport. An idle tile has no animation loop.
export function hydrate(host,lookup){
 let dead=false,frame=0,active=null,start=0,last=0
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const io=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){io.unobserve(entry.target);startTile(entry.target)}}},{rootMargin:'180px'})
 async function startTile(canvas){
  const course=lookup.get(canvas.dataset.poster)
  try{
   const group=await loadGroup(course.group,course.index)
   if(dead||!canvas.isConnected)return
   const context=canvas.getContext('2d',{alpha:false})
   const poster=()=>drawFrame(context,course,group,.58,1.25,true)
   canvas.width=630;canvas.height=364;poster()
   if(course.group==='english')return
   const card=canvas.closest('button')
   card.onpointerenter=e=>{
    if(e.pointerType!=='mouse'||media.matches)return
    stop();start=performance.now();last=0
    active={canvas,poster,render:(v,time)=>drawFrame(context,course,group,v,time,true)}
    frame=requestAnimationFrame(tick)
   }
   card.onpointerleave=()=>{if(active?.canvas===canvas)stop()}
  }catch{canvas.replaceWith(Object.assign(document.createElement('span'),{className:'o12-poster-empty',textContent:course.subject}))}
 }
 function tick(now){
  if(dead||!active||!active.canvas.isConnected||document.querySelector('dialog[open]'))return stop()
  if(now-last>50){const dt=(now-start)/1000;active.render(.5-.49*Math.cos(dt*1.65+1.74),dt+1.25);last=now}
  frame=requestAnimationFrame(tick)
 }
 function stop(){cancelAnimationFrame(frame);active?.poster();active=null}
 host.querySelectorAll('canvas[data-poster]').forEach(el=>io.observe(el))
 return ()=>{dead=true;stop();io.disconnect()}
}

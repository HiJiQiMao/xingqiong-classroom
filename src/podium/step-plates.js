// Thumbnails belong to the editor. Never borrow an active WebGL canvas, seek
// a live lesson, or play the book's sound to illustrate a step.
import {initialValues,refraction} from '../physics3.js'
import {cover as classicDiagram} from '../workbench.js'
import {loadGroup} from '../library/registry.js'
import {drawFrame} from '../library/artboards.js'
import {cutFor} from '../library/sections.js'
import {drawSection} from './section-charts.js'
import {icon} from './icons.js'

const media=file=>window.media?.[file]||'./covers/'+file
const size=[320,200]
const fit=(g,img,fill=false)=>{
  const [w,h]=size,iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height
  const scale=fill?Math.max(w/iw,h/ih):Math.min(w/iw,h/ih)
  g.drawImage(img,(w-iw*scale)/2,(h-ih*scale)/2,iw*scale,ih*scale)
}
async function drawImage(g,src,fill){
  if(!src)throw Error('无预览图')
  const img=new Image();img.src=src;await img.decode();fit(g,img,fill)
}
function sketch(g,step){
  const v={...initialValues(step.id),...step.v}
  const line=(points,color,width=3,dash=[])=>{
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y)
    g.setLineDash(dash);g.lineWidth=width;g.strokeStyle=color;g.stroke();g.setLineDash([])
  }
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  g.fillStyle='#f0f7ff';g.fillRect(0,0,...size);g.lineCap='round'
  for(let y=10;y<200;y+=20)for(let x=10;x<320;x+=20)dot(x,y,1.6,'#cfdeed')
  if(step.id==='bend'){
    const at=(a,r)=>[160+Math.sin(a*Math.PI/180)*r,100-Math.cos(a*Math.PI/180)*r]
    const grad=g.createLinearGradient(0,100,0,200);grad.addColorStop(0,'#c3e6ff');grad.addColorStop(1,'#f7fdff')
    g.fillStyle=grad;g.fillRect(0,100,320,100)
    line([[0,100],[320,100]],'#70bded');line([[160,4],[160,196]],'#6694b8',3,[5,8])
    const a=v.angle,r=refraction(v),p=[160,100],l=Math.min(145,90/Math.cos(a*Math.PI/180))
    const beam=(to,col,width)=>{line([p,to],col+'23',width*3);line([p,to],col,width)}
    beam(at(180+a,l),'#0766d6',7);beam(at(180-a,l),r==null?'#0469dc':'#69a9dc',r==null?7:4)
    if(r!=null)beam(at(r,Math.min(150,90/Math.cos(r*Math.PI/180))),'#ec7908',7)
    dot(...p,9,'#fff');dot(...p,5,'#0060ba')
  }else{
    const t=Math.sqrt(2*v.h/v.g),x=48,y=22,base=175,dx=v.v*t,k=Math.min(229/Math.max(3,dx),144/v.h)
    const at=u=>[x+k*dx*u,base-k*v.h*(1-u*u)]
    line([[13,base],[307,base]],'#98b3c8',4);line([[x,y],[x,base]],'#126cd0',4,[5,8]);line([[x+3*k-21,base],[x+3*k+21,base]],'#21a080',9)
    line(Array.from({length:80},(_,j)=>at(j/79)),'#ea8421',5)
    for(let j=0;j<=4;j++){
      const [px,py]=at(j/4);dot(px,py,9,'#fff');dot(px,py,6,'#ec881e');if(j)dot(x,py,6,'#1e7bdd')
    }
  }
}
async function render(canvas,step,byId,store){
  const {id,kind}=step,c=byId.get(id),g=canvas.getContext('2d',{alpha:false})
  g.fillStyle='#fff';g.fillRect(0,0,...size)
  if(kind==='paper')return drawImage(g,await store.image(id))
  if(kind==='station'&&step.v&&['bend','projectile'].includes(id))return sketch(g,step)
  if(kind==='station'||kind==='hands')return drawImage(g,media(`classic-${kind==='hands'&&id==='projectile'?'speed':id}.webp`),true)
  if(c?.legacy){const i=step.index||0;return drawImage(g,c.legacy.instrument?classicDiagram(c.legacy,i):media(`${id}-${i}.webp`),true)}
  if(!c)throw Error('无此课程')
  if(step.slice){
    const cut=cutFor(id,step.value??1,step.slice)
    // Reuse the exact edges and section calculated for teaching, in CSS pixels.
    drawSection(g,...size,cut,-.63,.43,false);return
  }
  if(c.poster&&step.view!=='flat'&&!(id==='math-1'&&step.value!=null))return drawImage(g,c.poster)
  const group=await loadGroup(c.group,c.index),t=step.value??.5
  if(c.group==='english')return fit(g,group.art.pages[Math.round((step.value??0)*2)].image,true)
  drawFrame(g,c,group,t,step.time??1.2,true)
}
export function plate(n,symbol){return `<i class="sd-plate" aria-hidden="true">${icon(symbol,22)}<canvas width="320" height="200" data-plate="${n}"></canvas></i>`}
// Each pane owns just one observer. Work which resolves after a search, step
// change or close may finish decoding but cannot paint into the new pane.
export function stepPlates(byId,store){
  const active=new Map(),cache=new Map()
  function stop(slot){active.get(slot)?.disconnect();active.delete(slot)}
  function mount(slot,root,rows){
    stop(slot)
    const present=async el=>{
      if(!el.isConnected||!el.clientWidth)return
      const s=rows[Number(el.dataset.plate)];if(!s)return
      const key=JSON.stringify([s.kind,s.id,s.index,s.value,s.time,s.view,s.v,s.slice])
      let work=cache.get(key)
      if(!work){
        const canvas=document.createElement('canvas');[canvas.width,canvas.height]=size
        work=render(canvas,s,byId,store).then(()=>canvas)
        cache.set(key,work);while(cache.size>40)cache.delete(cache.keys().next().value)
      }
      try{
        const image=await work
        if(!el.isConnected)return
        el.getContext('2d',{alpha:false}).drawImage(image,0,0,...size);el.parentElement.classList.add('sd-loaded')
      }catch{cache.delete(key);el.remove()}
    }
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);present(entry.target)}
    },{rootMargin:'130px 0px'})
    active.set(slot,observer);root.querySelectorAll('[data-plate]').forEach(el=>observer.observe(el))
  }
  return {mount,stop,dispose(){for(const slot of active.keys())stop(slot);cache.clear()}}
}

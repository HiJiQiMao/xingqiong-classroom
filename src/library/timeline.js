// Keep physical time distinct from the independent variable. Durations may
// change while paused, for example when the launch height or speed changes.
import './timeline.css'
export const seconds=p=>Number(p.toFixed(3))+' s'
export function experimentClock(root,seek){
 const controls=root.querySelector('.l12-control'),wrap=document.createElement('div')
 wrap.className='trial-controls'
 controls.before(wrap);wrap.append(controls)
 const line=document.createElement('section');line.className='trial-clock';line.setAttribute('aria-label','实验时间')
 line.innerHTML=`<span class="trial-display"><span data-elapsed></span><span data-duration></span></span>
 <div class="trial-scrub" role="slider" tabindex="0" aria-label="实验时间，左右拖动或用方向键逐帧查看" aria-valuemin="0"><div><i></i><b></b></div></div>
 <div class="trial-marks">${[0,1,2].map(k=>`<button type="button" data-moment="${k}"></button>`).join('')}</div>`
 line.prepend(controls.querySelector('[data-act=play]'))
 line.append(controls.querySelector('[data-act=rate]'))
 wrap.prepend(line)
 const q=s=>line.querySelector(s),axis=q('.trial-scrub'),rail=axis.firstChild,display=q('[data-elapsed]'),end=q('[data-duration]'),marks=[...line.querySelectorAll('[data-moment]')]
 let trial,elapsed=0,id=null
 const move=e=>{
  const box=rail.getBoundingClientRect()
  if(box.width<1)return
  const t=Math.max(0,Math.min(1,(e.clientX-box.left)/box.width))*trial.duration
  seek(Math.abs(t-trial.marks[1][0])*box.width<trial.duration*4?trial.marks[1][0]:t)
 }
 marks.forEach((button,k)=>{button.onclick=()=>seek(trial.marks[k][0])})
 axis.onpointerdown=e=>{if(id!=null||e.button!==0)return;e.preventDefault();id=e.pointerId;axis.setPointerCapture(id);axis.focus({preventScroll:true});move(e)}
 axis.onpointermove=e=>{if(e.pointerId===id)move(e)}
 axis.onpointerup=axis.onpointercancel=axis.onlostpointercapture=e=>{if(id===e.pointerId)id=null}
 axis.onkeydown=e=>{
  if(!['Home','End','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','PageUp','PageDown'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  const k=e.key,sign=['ArrowLeft','ArrowDown','PageDown'].includes(k)?-1:1,delta=k.startsWith('Page')?trial.duration*.1:e.shiftKey?.1:.01
  seek(k==='Home'?0:k==='End'?trial.duration:Math.round((elapsed+sign*delta)*1e6)/1e6)
 }
 return function paint(spec,time){
  if(trial!==spec){
   trial=spec
   axis.setAttribute('aria-label',(trial.illustration?'示意时间':'实验时间')+'，左右拖动或用方向键逐帧查看')
   line.classList.toggle('trial-demo',!!trial.illustration)
   const total=seconds(trial.duration)
   end.textContent=' / '+total
   axis.setAttribute('aria-valuemax',String(trial.duration))
   rail.style.setProperty('--key',trial.marks[1][0]*100/trial.duration+'%')
   marks.forEach((b,k)=>{const [moment,label]=trial.marks[k];b.textContent=label;b.title=`${label} · ${seconds(moment)}`})
  }
  elapsed=time
  rail.style.setProperty('--now',Math.min(100,time*100/trial.duration)+'%')
  display.textContent=time.toFixed(3)+' s'
  axis.setAttribute('aria-valuenow',String(time))
  axis.setAttribute('aria-valuetext',display.textContent+end.textContent)
  marks.forEach((b,k)=>{const on=String(Math.abs(time-trial.marks[k][0])<1e-7);if(b.getAttribute('aria-pressed')!==on)b.setAttribute('aria-pressed',on)})
 }
}

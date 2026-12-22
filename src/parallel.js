import { bindHandle } from './handle.js'
import { onSheetClose } from './dialog-life.js'
import { paint } from './bench.js'
import { quantize, reading } from './measure.js'

// Compare two independent parameters at the same point on a single clock.
// Neither side edits the teacher's original scene until explicitly applied.
export function parallelLab({ s, apply, show, modal }) {
  const { course, index } = s
  const scene = course.scenes[index]
  const [label, min, max, step, , unit] = scene.control || course.controls
  const other = scene.target !== s.param ? scene.target : s.param < (min+max)/2 ? max : min
  const values = [s.param, quantize(course, index, other ?? max)]
  let progress=s.progress, playing=false, request=0, last=0
  show('双组实验 · '+scene.name,`<div class="twins"><div class="pairGrid">${values.map((value,i)=>`<section>
    <h3><b>${i?'B':'A'}</b>${label}<output></output></h3>
    <canvas aria-label="${i?'B':'A'} 组实验画面"></canvas>
    <input type="range" aria-label="${i?'B':'A'} 组${label}" min="${min}" max="${max}" step="${step}" value="${value}">
    <div class="pairInfo"><span></span><button data-use="${i}">带回课堂</button></div></section>`).join('')}</div>
    <div class="pairClock"><button data-twin="play">同步播放</button><input type="range" aria-label="两组实验进度" min="0" max="1000" value="${Math.round(1000*progress)}"><button data-twin="swap">交换 A / B</button><button data-twin="same">复制 A 到 B</button></div>
    <p>${scene.question}</p></div>`,true)
  const box=modal.querySelector('.twins')
  const sections=[...box.querySelectorAll('section')], seek=box.querySelector('.pairClock input')
  const mappings = []
  const toggle=box.querySelector('[data-twin=play]')
  function update(i) {
    const section=sections[i], value=values[i]
    section.querySelector('input').value=value
    section.querySelector('output').textContent=value+' '+unit
    const [name,n,sub]=reading(course.id,scene.setting,value)
    section.querySelector('.pairInfo span').textContent=name+' '+n+'　'+sub
  }
  function queue(){
    if(!request && modal.open && box.isConnected && !document.hidden) request=requestAnimationFrame(render)
  }
  function render(now) {
    request=0
    if(!modal.open || !box.isConnected || document.hidden) return
    if(playing) {
      if(last) progress=(progress+Math.min(100,now-last)*s.speed/(1000*course.seconds))%1
      last=now
      seek.value=Math.round(progress*1000)
    }
    sections.forEach((section,i)=>mappings[i]=paint(section.querySelector('canvas'),{
      course,index,param:values[i],progress,labels:true,layers:[true,s.layers[1],true],
    }))
    if(playing) queue()
  }
  sections.forEach((section,i)=>{
    update(i)
    function setValue(n) {
      values[i]=quantize(course, index, n)
      update(i)
      queue()
    }
    section.querySelector('input').oninput=e=>setValue(+e.target.value)
    bindHandle(section.querySelector('canvas'), () => mappings[i], () => values[i], setValue)
  })
  const resize=new ResizeObserver(queue)
  resize.observe(box)
  box.onclick=e=>{
    const b=e.target.closest('button')
    if(!b) return
    if(b.dataset.use!==undefined){
      modal.close()
      apply(values[+b.dataset.use],progress)
      return
    }
    if(b.dataset.twin==='play') {
      playing=!playing
      last=0
      toggle.textContent=playing?'同步暂停':'同步播放'
    } else {
      if(b.dataset.twin==='swap') values.reverse()
      else values[1]=values[0]
      update(0)
      update(1)
    }
    queue()
  }
  seek.oninput=()=>{
    playing=false
    toggle.textContent='同步播放'
    progress=+seek.value/1000
    queue()
  }
  const wake=()=>{last=0; queue()}
  document.addEventListener('visibilitychange',wake)
  onSheetClose(modal, box, () => {
    resize.disconnect()
    document.removeEventListener('visibilitychange',wake)
    cancelAnimationFrame(request)
    box.replaceChildren()
  })
  queue()
}

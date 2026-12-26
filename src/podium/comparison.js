import { esc } from '../offline.js'
import { measure,increment } from '../library/parameters.js'
import {pairQuestion} from './paired-steps.js'
import { initialPeer,pairExperiment } from './experiment.js'
import { lessonStops } from './presets.js'
import { icon,podiumButton } from './icons.js'
import { chartFor } from '../library/workshop.js'
import { splitRects } from '../library/view-geometry.js'
import './comparison.css'

const text=(el,label)=>{if(el.textContent!==label)el.textContent=label}
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
const colors=['#0963d9','#ba570d']
const tag=i=>i?'B':'A'
const seconds=s=>`${Number(s.toFixed(3))} s`

// One timeline, two independent conditions. Nothing is written to the single
// experiment record while comparing. Closing always restores the base lesson.
export function comparison(d,course,row,guide,podium,api,preset){
  const q=s=>d.querySelector(s),launch=q('[data-podium=pair]'),plane=q('.l12-playground'),model=api.model()
  const wasTeaching=podium.teaching(),steps=lessonStops(course,row,guide),chart=chartFor(course)
  const {angle}=api.state(),exp=pairExperiment(course,angle,initialPeer(steps,angle),api.trial,!!model?.clock||api.clocked())
  if(preset){
    exp.set(0,preset.a);exp.set(1,preset.b)
    if(preset.position!=null)exp.seek(preset.position*exp.duration)
  }
  const block=document.createElement('section'),head=document.createElement('div'),flat=document.createElement('canvas')
  const rule=document.createElement('div'),scope=document.createElement('section')
  const items=steps.map(({value,label},j)=>`<option value="${j}">${esc(label)} · ${esc(measure(course,row,value))}</option>`).join('')
  block.className='pd-comparison';block.setAttribute('aria-label','对照条件和读数')
  block.innerHTML=[0,1].map(i=>`<section data-side="${i}"><div class="pd-condition"><strong>${tag(i)}</strong><label for="pd-param-${i}">${esc(row[8])}</label><b></b><input id="pd-param-${i}" aria-label="${tag(i)} 组${esc(row[8])}" data-pair-input="${i}" type="range" min="0" max="1" step="any"><label class="pd-select" title="选择${tag(i)}组预设">预设${icon('down',16)}<select data-pair-stops="${i}" aria-label="${tag(i)} 组预设"><option value="" disabled>预设</option>${items}</select></label></div><output></output></section>`).join('')
  head.className='pd-compare-head';head.setAttribute('role','group');head.setAttribute('aria-label','双屏同步控制')
  head.innerHTML=`<div class="pd-pair-heading">${icon('dual',22)}<strong>${esc(course.title)}</strong></div>
  ${podiumButton('parallel','play','同步演示',true)}${podiumButton('rewind','reset','回到起点')}
  <div class="pd-shared-clock"><input type="range" min="0" max="1" step="any" aria-label="同步进度" data-pair-clock><output></output></div>
  ${podiumButton('swap','swap','交换两组','交换')}${model?.canReveal?podiumButton('pair-reveal','scan','透视两组内部'):''}${chart?podiumButton('curve','curve','对照曲线','曲线'):''}${podiumButton('unpair','close','结束对照',true)}`
  flat.className='pd-dual-surface';flat.width=1800;flat.height=1040;flat.setAttribute('role','img');flat.setAttribute('aria-label',`${course.title} · B 组图解`)
  const context=flat.getContext('2d',{alpha:false}),side=[...block.querySelectorAll('[data-side]')].map(el=>({label:el.querySelector('b'),input:el.querySelector('input'),output:el.querySelector('output'),select:el.querySelector('select')}))
  const play=head.querySelector('[data-podium=parallel]'),timer=head.querySelector('.pd-shared-clock output'),scrub=head.querySelector('input'),plot=head.querySelector('[data-podium=curve]')
  rule.className='pd-midline';rule.innerHTML='<span>A</span><span>B</span>'
  let last=0,raf=0,playing=false,disposed=false,lastFlat,preview,chartPoints,chartValues
  let active3d=false
  function stylePlay(){
    const label=playing?'暂停':exp.at===exp.duration?'重播':exp.at>0?'继续':'同步演示'
    play.innerHTML=icon(playing?'pause':'play')+`<span>${label}</span>`;pressed(play,playing);play.title=label;play.setAttribute('aria-label',label)
  }
  function stop(){if(!playing)return;cancelAnimationFrame(raf);raf=0;playing=false;stylePlay()}
  function tick(now){
    if(!playing||disposed)return
    if(!last||now-last>=30){
      exp.seek((exp.at||0)+(last?Math.min(.1,(now-last)/1000):0));last=now
      if(exp.at===exp.duration)stop()
      api.draw()
    }
    if(playing)raf=requestAnimationFrame(tick)
  }
  function toggle(){
    if(playing){stop();return}
    if(exp.at==null||exp.at>=exp.duration)exp.seek(0)
    last=0;playing=true;stylePlay();raf=requestAnimationFrame(tick)
  }
  function seek(t){stop();exp.seek(t);stylePlay();api.draw()}
  function change(i,v){stop();exp.set(i,v);stylePlay();api.draw()}
  function adjust(i,v){change(i,v)}
  function onInput(event){
    const el=event.target
    if(el.hasAttribute('data-pair-input'))change(+el.dataset.pairInput,+el.value)
    else if(el.hasAttribute('data-pair-clock'))seek(+el.value*exp.duration)
    else return
    event.stopPropagation()
  }
  function onKey(e){
    const el=e.target,sign={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
    if(el.matches('input,select'))e.stopPropagation()
    if(!sign)return
    if(el.hasAttribute('data-pair-input'))change(+el.dataset.pairInput,+el.value+sign*increment(course)*(e.shiftKey?5:1))
    else if(el.hasAttribute('data-pair-clock'))seek((exp.at||0)+sign*(e.shiftKey?.1:.01))
    else return
    e.preventDefault()
  }
  for(const el of [head,block]){el.oninput=onInput;el.onkeydown=onKey}
  block.onchange=e=>{
    const el=e.target
    if(!el.hasAttribute('data-pair-stops')||!el.value)return
    const step=steps[+el.value];el.value='';change(+el.dataset.pairStops,step.value)
  }
  function graph(on){
    if(!chart)return
    pressed(plot,on);scope.hidden=!on
    if(!on)return
    if(!scope.parentElement){
      const [x,y,fn,,lo,hi]=chart
      const pos=t=>[8+304*t,113-104*(fn(t)-lo)/(hi-lo)]
      const path=Array.from({length:161},(_,i)=>pos(i/160).join(',')).join(' L')
      scope.className='pd-curve'
      scope.innerHTML=`<header><b>${esc(y)}</b>${podiumButton('curve','close','收起曲线')}</header><svg viewBox="0 0 320 122" role="img" aria-label="${esc(x)}与${esc(y)}的关系">
        <path d="M8 9H312M8 61H312M8 113H312M8 9V113M160 9V113M312 9V113" stroke="#d8e4f3" fill="none"/><path d="M${path}" stroke="#365478" fill="none" stroke-width="2.4"/>
        ${colors.map((c,i)=>`<g><path stroke="${c}" stroke-dasharray="3 4"/><circle r="${i?5:8}" fill="${c}" stroke="white" stroke-width="1.5"/></g>`).join('')}</svg>
        <footer>${[0,1].map(i=>`<b style="color:${colors[i]}"></b>`).join('')}<span>${esc(x)} →</span></footer>`
      plane.append(scope)
      chartPoints=[...scope.querySelectorAll('g')].map(el=>t=>{const [x,y]=pos(t);el.setAttribute('transform',`translate(${x} ${y})`);el.firstChild.setAttribute('d',`M0 0V${113-y}`)})
      chartValues=scope.querySelectorAll('footer b')
    }
    api.draw()
  }
  function click(name){
    if(name==='unpair')api.finish()
    else if(name==='parallel')toggle()
    else if(name==='rewind')seek(0)
    else if(name==='swap'){stop();exp.swap();stylePlay();api.draw()}
    else if(name==='curve')graph(scope.hidden||!scope.parentElement)
    else return false
    return true
  }
  function mode(){
    const on=api.state().view==='3d'&&!!api.model()
    if(active3d!==on){
      api.model()?.pair(on,v=>change(1,v));active3d=on
    }
    const reveal=head.querySelector('[data-podium=pair-reveal]')
    if(reveal){reveal.hidden=!on;pressed(reveal,q('[data-podium=reveal]').getAttribute('aria-pressed')==='true')}
    flat.hidden=on;lastFlat=undefined
    layout()
  }
  function layout(){
    const w=plane.clientWidth,h=plane.clientHeight
    d.classList.toggle('pd-stacked',!!splitRects(w,h,true)[1].y)
  }
  function before(){
    preview=exp.sample()
    const [a,b]=preview
    if(active3d)api.model()?.peer(b.t,b.time)
    return a
  }
  function after(first){
    const b=preview[1]
    let other=active3d?api.model()?.otherReading:null
    if(!other){
      if(!lastFlat||lastFlat.t!==b.t||lastFlat.time!==b.time)lastFlat={...b,reading:api.diagram(context,b.t,b.time)}
      other=lastFlat.reading
    }
    const current=exp.at??0
    const stamp=exp.unit==='s'?seconds(current):`${exp.unit==='示意'?'示意 ':''}${Math.round(100*(exp.at??(exp.kind==='sweep'?exp.duration:0))/exp.duration)}%`
    text(timer,stamp);scrub.value=String((exp.at??(exp.kind==='sweep'?exp.duration:0))/exp.duration)
    scrub.setAttribute('aria-valuetext',stamp)
    for(let i=0;i<2;i++){
      const {t,time,held,target}=preview[i],{input,label,output}=side[i],value=measure(course,row,t)
      text(label,value);input.value=String(target);input.setAttribute('aria-valuetext',measure(course,row,target))
      const detail=i?other:first
      text(output,(held?`已停在 ${seconds(time)} · `:'')+(detail||value))
      if(chartPoints&&!scope.hidden){chartPoints[i](t);text(chartValues[i],`${tag(i)}  ${chart[3](chart[2](t))}`)}
    }
  }
  function caption(){return side.map(({label,output},i)=>`${tag(i)}  ${label.textContent} · ${output.textContent}`).join(' ｜ ')}
  function decorate(ctx,area){
    const rects=splitRects(area.width,area.height,true)
    ctx.save();ctx.textAlign='left';ctx.textBaseline='middle';ctx.font=`600 ${Math.min(21,Math.max(12,area.width/74))}px "Microsoft YaHei", sans-serif`
    rects.forEach(({x,y,width,height},i)=>{
      ctx.fillStyle=colors[i];ctx.fillRect(x,y,width,2);ctx.fillStyle='#ffffffef';ctx.fillRect(x,y+height-34,width,34);ctx.fillStyle=colors[i]
      ctx.fillText(`${tag(i)}   ${side[i].label.textContent}  ·  ${side[i].output.textContent}`,x+9,y+height-17,width-20)
    });ctx.restore()
  }
  const observer=new ResizeObserver(layout)
  function mount(){
    if(!wasTeaching)podium.focus(true)
    d.classList.remove('pd-precision');d.classList.add('pd-dual');pressed(launch,true)
    q('.l12-stage-tools').prepend(head);q('.l12-left').append(block);q('.l12-live').append(flat,rule)
    observer.observe(plane);try{mode()}catch(error){dispose();throw error}
    play.focus({preventScroll:true})
  }
  function state(){
    const [a,b]=exp.sample().map(v=>v.target)
    return {a,b,...(exp.at==null?{}:{position:exp.at/exp.duration}),...(scope.parentElement&&!scope.hidden?{curve:true}:{})}
  }
  function question(){return pairQuestion(row,state(),chart,t=>measure(course,row,t))}
  function demonstrate(){
    const original=exp.at;stop()
    return {ms:3400,step(f){if(!disposed){exp.seek(f*exp.duration);api.draw()}},end(ok){if(!disposed)seek(ok?exp.duration:original)}}
  }
  function restore(){if(preset?.curve)graph(true);stylePlay()}
  function escape(){if(scope.parentElement&&!scope.hidden){graph(false);return true}return false}
  function dispose(restore=true){
    if(disposed)return
    disposed=true;stop();observer.disconnect();if(active3d)api.model()?.pair(false)
    for(const el of [block,head,flat,scope,rule])el.remove()
    flat.width=flat.height=1;d.classList.remove('pd-dual','pd-stacked');pressed(launch,false)
    if(!restore)return
    podium.board.close(false);podium.board.sync()
    if(!wasTeaching)podium.focus(false)
    launch.focus({preventScroll:true})
  }
  return {before,after,click,caption,mount,mode,decorate,adjust,toggle,stop,escape,dispose,restore,state,question,demonstrate}
}

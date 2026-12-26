import {stationPairQuestion} from './paired-steps.js'
import { stationSeries } from './station-series.js'
import { icon,podiumButton } from './icons.js'
import { esc } from '../offline.js'
import './station-pair.css'

// A temporary, fully isolated experiment. When it closes the original console,
// timestamp, teacher's ink and logged observations are still in place.
export function stationPair(frame,id,state,model,finish,preset){
  const series=stationSeries(id,state.v),pose={...state.pose},wasLarge=frame.classList.contains('theatre')
  const header=document.createElement('div'),panel=document.createElement('div'),layer=document.createElement('div')
  const host=frame.querySelector('.rigScreen')
  header.className='rp-bar';panel.className='rp-panel';layer.className='rp-axis'
  header.innerHTML=`<label>对照变量<select aria-label="对照变量">${series.variables.map(([key,label])=>`<option value="${key}">${esc(label)}</option>`).join('')}</select></label>
    ${podiumButton('rp-run','play','同步演示',true)}${podiumButton('rp-reset','reset','回到起点')}
    <input type="range" min="0" max="1000" step="1" value="0" aria-label="两组同步进度"><output></output>
    ${podiumButton('rp-swap','swap','交换两组','交换')}${podiumButton('board','pen','白板圈画','批注')}${podiumButton('rp-close','close','结束对照',true)}`
  panel.innerHTML=['A','B'].map((mark,i)=>`<section data-rig-side="${i}"><label><strong>${mark}</strong><b></b><input type="range" aria-label="${mark} 组条件"></label><output></output></section>`).join('')
  layer.innerHTML='<b>A</b><b>B</b>'
  const select=header.querySelector('select'),scrub=header.querySelector('input'),time=header.querySelector('output'),play=header.querySelector('button')
  const conditions=Array.from(panel.children,el=>({input:el.querySelector('input'),label:el.querySelector('b'),result:el.querySelector('output')}))
  let closed=null,p=0,raf=0,last=0,running=false,disposed=false,rebuild=true
  function paint(){
    if(disposed)return
    const {frames,label}=series.compareAt(p)
    if(id==='ohm'&&(rebuild||closed!==(p>=.08))){
      closed=p>=.08
      conditions.forEach(({result},i)=>{result.textContent=closed?series.reading(i):'断开 · 0 A  /  闭合后 '+series.reading(i)})
    }
    if(rebuild){model.both(id,series.values,pose,...frames,true);rebuild=false}
    else model.pairProgress(...frames)
    scrub.value=String(Math.round(p*1000));scrub.style.setProperty('--fill',p*100+'%');scrub.setAttribute('aria-valuetext',label)
    if(time.textContent!==label)time.textContent=label
  }
  function stop(){
    if(!running)return
    running=false;last=0;cancelAnimationFrame(raf);raf=0
    play.innerHTML=icon('play')+`<span>${p>=1?'重播':p?'继续':'同步演示'}</span>`;play.setAttribute('aria-label',play.querySelector('span').textContent);play.setAttribute('aria-pressed','false')
  }
  function frameTick(now){
    if(!running||disposed)return
    if(!last||now-last>=30){
      if(last)p=Math.min(1,p+Math.min(.1,(now-last)/1000)/series.duration)
      paint();last=now
      if(p>=1){stop();return}
    }
    raf=requestAnimationFrame(frameTick)
  }
  function toggle(){
    if(running)return stop()
    if(p>=1)p=0
    running=true;play.innerHTML=icon('pause')+'<span>暂停</span>';play.setAttribute('aria-label','暂停');play.setAttribute('aria-pressed','true')
    raf=requestAnimationFrame(frameTick)
  }
  function reset(){p=0;stop();paint()}
  function sync(){
    const [key,name,[lo,hi,step],,unit]=series.variable
    select.value=key
    conditions.forEach(({input,label,result},i)=>{
      const n=series.values[i][key],value=`${n}${unit==='°'?'':' '}${unit}`.trim()
      input.min=lo;input.max=hi;input.step=step;input.value=n;input.style.setProperty('--fill',100*(n-lo)/(hi-lo)+'%')
      input.setAttribute('aria-valuetext',value);input.setAttribute('aria-label',`${i?'B':'A'} 组${name}`)
      label.textContent=name+' '+value;result.textContent=series.reading(i)
    })
    rebuild=true;reset()
  }
  header.onclick=e=>{
    const name=e.target.closest('button')?.dataset.podium
    if(name==='rp-run')toggle()
    if(name==='rp-reset')reset()
    if(name==='rp-swap'){series.swap();sync()}
    if(name==='rp-close')finish()
  }
  scrub.oninput=()=>{stop();p=+scrub.value/1000;paint()}
  select.onchange=()=>{series.choose(select.value);sync()}
  conditions.forEach(({input},i)=>input.oninput=()=>{series.change(i,+input.value);sync()})
  const caption=()=>conditions.map(({label,result},i)=>`${i?'B':'A'} ${label.textContent} · ${result.textContent}`).join(' ｜ ')+` · ${time.textContent}`
  function decorate(g,w,h){
    const stacked=host.classList.contains('rigPortrait')
    const width=stacked?w:w/2,height=stacked?h/2:h
    g.save();g.font='600 15px sans-serif';g.textAlign='left';g.textBaseline='middle'
    conditions.forEach(({label,result},i)=>{
      const x=stacked?0:width*i,y=stacked?height*i:0
      g.fillStyle='#ffffffee';g.fillRect(x,y+height-35,width,35);g.fillStyle=i?'#ae4d06':'#0759c4'
      g.fillText(`${i?'B':'A'}   ${label.textContent}   ${result.textContent}`,x+10,y+height-17,width-20)
    });g.restore()
  }
  function turn(event){
    // Keep keyboard controls on the paired camera, never on the underlying
    // single experiment. Both views use the same camera object.
    if(model.flat)return
    switch(event.key){
      case 'ArrowLeft':pose.ry-=.12;break
      case 'ArrowRight':pose.ry+=.12;break
      case 'ArrowUp':pose.rx=Math.max(-1.18,pose.rx-.1);break
      case 'ArrowDown':pose.rx=Math.min(1.43,pose.rx+.1);break
      case '+':case '=':pose.zoom=Math.min(1.7,pose.zoom*1.1);break
      case '-':pose.zoom=Math.max(.72,pose.zoom/1.1);break
      case 'Home':Object.assign(pose,state.pose);break
      default:return
    }
    event.preventDefault();paint()
  }
  function plan(){
    const [variable]=series.variable
    const [a,b]=series.values.map(v=>v[variable])
    return {variable,a,b,position:p}
  }
  function demonstrate(){
    const old=p;stop()
    return {ms:Math.min(5400,series.duration*1000+600),step(f){if(!disposed){p=f;paint()}},end(ok){if(!disposed){p=ok?1:old;paint()}}}
  }
  function dispose(){
    disposed=true;stop();model.compare(false);panel.remove();layer.remove();header.remove()
    frame.classList.remove('rigCompare');frame.classList.toggle('theatre',wasLarge)
  }
  frame.classList.add('theatre','rigCompare');host.before(header);host.after(panel);host.append(layer)
  try{
    if(preset){series.choose(preset.variable);series.change(0,preset.a);series.change(1,preset.b)}
    sync()
    if(preset?.position){p=preset.position;paint()}
    play.focus({preventScroll:true})
  }catch(e){dispose();throw e}
  return {stop,toggle,paint,caption,dispose,decorate,turn,plan,demonstrate,question:()=>stationPairQuestion(id,series),get pose(){return {...pose}}}
}

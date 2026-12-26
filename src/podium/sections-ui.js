import {coneStops,cubeStops,cutFor,cutReading,cleanSlice,sectionQuestion} from '../library/sections.js'
import {sliceSolid} from '../library/rigs/sections.js'
import {icon} from './icons.js'
import {cutProfile,cutWire} from './section-charts.js'
import './sections.css'

// The native lesson stays mounted. Closing the study returns to the original
// fold angle, proof step, paper, camera and handwritten annotations.
export function sections(d,course,api,initial){
  const q=s=>d.querySelector(s),cone=course.id==='math-10',stops=cone?coneStops:cubeStops
  const ctx=api.state(),model=()=>api.model(),live=q('.l12-live')
  const title=q('.pd-teach-title b'),oldTitle=title.textContent
  const readout=q('.l12-readout'),plane=q('.l12-playground')
  const charts=document.createElement('canvas'),wire=document.createElement('canvas')
  const bar=document.createElement('div'),name=cone?'圆锥截面':'正方体截面'
  let owner=null,last=null,previousView=null,frame=0,disposed=false,az=-.34,pitch=.395,grab
  let state=cleanSlice(course.id,initial)||{tilt:cone?0:2,t:.5},cut=cutFor(course.id,ctx.angle,state)
  const label=()=>`${name} · ${cut.shape} · ${+(100*cut.t).toFixed(1)}%`
  title.textContent=name;charts.className='sx-profile';wire.className='sx-wire'
  wire.setAttribute('aria-label','截面空间图解，左右拖动旋转');wire.tabIndex=0;bar.className='sx-controls'
  bar.setAttribute('role','group');bar.setAttribute('aria-label','选择切法与截面位置')
  bar.innerHTML=`<div class="sx-presets" data-scrollable>${stops.map(([name],i)=>`<button type="button" data-slice="${i}">${name}</button>`).join('')}</div>
    <label><span>${cone?'从顶点向下':'沿法线移动'}</span><input type="range" aria-label="截面位置" min="2" max="98" step="1"><output></output></label>
    <button type="button" data-slice="front" title="正对截面" aria-label="正对截面">${icon('scan')}<span>正对截面</span></button>`
  const close=document.createElement('button');close.dataset.slice='close';close.type='button';close.innerHTML=`${icon('back')}<span>${cone?'返回灯罩':'返回折叠'}</span>`
  close.setAttribute('aria-label',close.textContent);close.title=close.textContent
  const slider=bar.querySelector('input'),percent=bar.querySelector('output'),choices=[...bar.querySelectorAll('.sx-presets button')]
  q('.l12-left').append(bar);q('.l12-summary').append(close);plane.append(charts);live.append(wire);d.classList.add('sx-active')
  function draw(force=false){
    if(disposed)return
    const {view,labels}=api.state(),gl=view==='3d'&&model()
    if(gl&&gl!==owner){
      gl.study(lab=>sliceSolid(lab,()=>cut));owner=gl
    }
    if(previousView!==view){wire.hidden=!!gl;previousView=view;force=true}
    if(gl)gl.update(cut.t,0,labels)
    else cutWire(wire,cut,az,pitch,labels)
    if(last===cut&&!force)return
    last=cut;cutProfile(charts,cut);readout.textContent=cutReading(cut)
    charts.setAttribute('aria-label',`${name}正视图 · ${cutReading(cut)}`)
    slider.value=String(100*cut.t);percent.textContent=Math.round(100*cut.t)+'%';slider.setAttribute('aria-valuetext',percent.textContent)
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(state.tilt===stops[i][1]&&Math.abs(state.t-stops[i][2])<.0001)))
  }
  function refresh(){if(disposed||frame)return;frame=requestAnimationFrame(()=>{frame=0;draw(true)})}
  const observer=new ResizeObserver(refresh);observer.observe(charts);observer.observe(wire)
  function set(t,tilt=state.tilt){
    if(disposed)return
    state=cleanSlice(course.id,{tilt,t});cut=cutFor(course.id,ctx.angle,state);draw()
  }
  function front(){
    const [x,y,z]=cut.normal;az=Math.atan2(x,z);pitch=Math.min(Math.PI/2-.00001,Math.asin(y))
    if(api.state().view==='3d')owner?.focusOn(-1,[az,pitch,1]);else draw()
  }
  function click(b){
    const {slice}=b.dataset
    if(slice==null)return false
    if(slice==='close')api.close()
    else if(slice==='front')front()
    else if(stops[+slice]){const [,tilt,t]=stops[+slice];set(t,tilt)}
    return true
  }
  slider.oninput=()=>set(+slider.value/100)
  wire.onpointerdown=e=>{if(e.button!==0||grab)return;wire.setPointerCapture(e.pointerId);grab={id:e.pointerId,x:e.clientX,y:e.clientY,a:az,b:pitch}}
  wire.onpointermove=e=>{if(grab?.id!==e.pointerId)return;az=grab.a-(e.clientX-grab.x)*.01;pitch=Math.min(1.56,Math.max(-1.56,grab.b+(e.clientY-grab.y)*.008));refresh()}
  wire.onlostpointercapture=()=>{grab=null}
  function dispose(){
    if(disposed)return
    disposed=true;cancelAnimationFrame(frame);observer.disconnect()
    if(owner===model())owner?.study(null)
    owner=null;d.classList.remove('sx-active');charts.remove();wire.remove();bar.remove();close.remove();title.textContent=oldTitle
  }
  function demonstrate(spec){
    const before={...state},from=spec.demo?.from??.2,to=spec.demo?.to??.5
    const tilt=cone?0:spec.custom?state.tilt:2
    if(api.state().view==='3d')owner?.reset();else{az=-.34;pitch=.395}
    return {ms:3000,step:f=>set(from+(to-from)*(3-2*f)*f*f,tilt),end:ok=>ok?set(to,tilt):set(before.t,before.tilt)}
  }
  return {draw,dispose,click,demonstrate,label,name,question:sectionQuestion(course.id),get slice(){return {...state}},
    nudge:delta=>set(Math.round((state.t+delta)*100)/100),start:()=>close.focus({preventScroll:true})}
}

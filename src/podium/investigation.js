import {guidance,routes,guideLabel} from '../library/observations.js'
import {icon} from './icons.js'
import './investigation.css'

// Route steps move real controls. A manual change to the observed conditions
// closes the explanation, so a stale conclusion cannot follow a moving model.
export function investigation(d,course,api){
  const q=s=>d.querySelector(s),group=routes[course.id],title=guideLabel(course.id)
  const bar=document.createElement('div'),panel=document.createElement('section')
  let index=-1,refreshing=false,expanded=false,disposed=false
  const original=api.state()
  bar.className='og-controls';bar.setAttribute('role','group');bar.setAttribute('aria-label',title)
  bar.innerHTML=`<div data-scrollable>${group.map(({label},i)=>`<button type="button" data-guide="${i}"><i>${i+1}</i>${label}</button>`).join('')}</div>
    <button type="button" data-guide="next">下一步 ${icon('later')}</button><button type="button" data-guide="close" title="结束${title}" aria-label="结束${title}">${icon('close')}<span>结束</span></button>`
  panel.className='og-copy';panel.setAttribute('aria-label','观察任务')
  panel.innerHTML=`<div><strong></strong><button type="button" data-guide="collapse" title="收起问题" aria-label="收起问题">${icon('down')}</button></div>
  <div class="og-prompt"><h2></h2><p></p></div><button type="button" data-guide="why">${icon('idea')}<span></span></button>`
  const names=Array.from(bar.querySelectorAll('div button')),why=panel.querySelector('[data-guide=why]'),question=panel.querySelector('h2'),info=panel.querySelector('p'),number=panel.querySelector('strong'),next=bar.querySelector('[data-guide=next]')
  d.classList.add('og-active');q('.l12-left').append(bar);q('.l12-view').append(panel)
  function fold(value){
    const b=panel.querySelector('[data-guide=collapse]');b.innerHTML=icon(value?'up':'down')
    b.title=value?'展开问题':'收起问题';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',String(!value))
    panel.classList.toggle('og-folded',value)
  }
  function explain(on){
    expanded=on;why.setAttribute('aria-expanded',String(on));why.querySelector('span').textContent=on?'收起解释':'看解释';info.hidden=!on
    panel.querySelector('.og-prompt').scrollTop=0
  }
  function point(){
    const mark=group[index]
    if(mark&&api.state().view==='3d')api.model()?.focusOn(mark.tag,mark.pose?[...mark.pose.slice(0,2),mark.pose[2]*.87]:undefined)
  }
  function go(i){
    const mark=guidance(course.id,i);if(!mark||disposed)return
    index=i;refreshing=true
    try{
      api.pause();api.closeBoard();api.set(mark.t,mark.time);api.inside(!!mark.inside)
      point();names.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
      number.textContent=`${String(i+1).padStart(2,'0')}　${mark.label}`;question.textContent=mark.ask;info.textContent=mark.explain
      next.innerHTML=i===group.length-1?`${icon('reset')}再看一遍`:`下一步 ${icon('later')}`
      fold(false);explain(false);names[i].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
    }finally{refreshing=false}
  }
  function click(b){
    const {guide}=b.dataset
    if(guide==null)return false
    if(guide==='close')api.close()
    else if(guide==='why')explain(!expanded)
    else if(guide==='collapse')fold(!panel.classList.contains('og-folded'))
    else if(guide==='next')go((index+1)%group.length)
    else go(Number(guide))
    return true
  }
  function escape(){
    if(expanded){explain(false);return true}
    return false
  }
  function dispose(restore){
    if(disposed)return
    disposed=true;d.classList.remove('og-active');bar.remove();panel.remove()
    api.model()?.focusOn(-1)
    if(restore){api.set(original.angle,original.phase);api.inside(original.reveal);api.model()?.restoreCamera(original.camera)}
  }
  return {go,point,click,escape,dispose,get index(){return index},get label(){return group[index]?.label},get setting(){return refreshing},
    shift:by=>go(Math.min(group.length-1,Math.max(0,index+by)))}
}

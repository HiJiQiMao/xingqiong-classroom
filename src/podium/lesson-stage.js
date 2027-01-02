import { esc } from '../offline.js'
import { measure } from '../library/parameters.js'
import { lessonStops } from './presets.js'
import { podiumButton, icon } from './icons.js'
import { attachBoard, boardButton } from './board.js'
import { composeStage } from './capture.js'
import './lesson-stage.css'
import './compact.css'

/** Keep the player's original measurement, language, wiring and time controls
 * mounted. Presentation switches the chrome, never the lesson or its progress. */
export function lessonStage(d, course, row, guide, api) {
  const q=selector=>d.querySelector(selector)
  const rig=d.classList.contains('w12'), book=course.mode==='read', trial=api.state().trial
  const plane=q('.l12-playground'), commands=q('.l12-stage-tools'), exit=q('.l12-exit')
  const stops=lessonStops(course,row,guide)
  const open=q('.l12-header [data-act=focus]')
  open.title='大屏授课 (F)';open.setAttribute('aria-label','大屏授课');open.setAttribute('aria-pressed','false')
  open.innerHTML=`${icon('teach')}<span>大屏授课</span>`
  open.insertAdjacentHTML('beforebegin',boardButton(false))
  exit.innerHTML=icon('shrink')+'<span>退出授课</span>';exit.title='退出授课 (Esc)';exit.setAttribute('aria-label','退出授课')
  const bar=document.createElement('div');bar.className='pd-head-actions'
  bar.innerHTML=podiumButton('poe','idea','发起猜想','猜想')+(rig?podiumButton('overlay','box','同步图解','叠图'):'')+boardButton()
  commands.append(bar);bar.append(exit)
  if(!book)commands.insertAdjacentHTML('afterbegin',`<div class="pd-teach-title"><b>${esc(course.title)}</b><span>${esc(course.subject)}</span></div>`)
  const controls=document.createElement('section')
  controls.setAttribute('aria-label','大屏教学关键步骤');controls.className='pd-steps'
  const canPlay=!!q('[data-act=play]')
  const presetButtons=stops.map(({value,label},i)=>`<button type="button" data-preset="${i}" title="${esc(label)} · ${esc(measure(course,row,value))}" aria-pressed="false">${esc(label)}</button>`).join('')
  if(!book){
    controls.innerHTML=`${canPlay?podiumButton('run','play','播放演示'):''}<div class="pd-step-group" data-scrollable><strong>${esc(row[8])}</strong>${presetButtons}</div>
      ${trial?`<div class="pd-phase" data-scrollable><output aria-label="当前时间"></output>${trial.marks.map(([,name],i)=>`<button type="button" data-phase="${i}">${esc(name)}</button>`).join('')}</div>`:''}
      ${podiumButton('precision','settings','精细调节','精调')}`
    q('.l12-left').append(controls)
  }
  const closeFine=podiumButton('precision','down','收起精调','关键步骤')
  if(!book){
    q('.l12-range-title')?.insertAdjacentHTML('afterbegin',closeFine)
  }
  const allPresets=[...controls.querySelectorAll('[data-preset]')],allPhases=[...controls.querySelectorAll('[data-phase]')]
  const run=controls.querySelector('[data-podium=run]'),clock=controls.querySelector('output')
  const toggleDiagram=bar.querySelector('[data-podium=overlay]')
  let inset, mini, overlay=false, oldTime=null,oldValue=null,oldTrial=null,oldRun=null,oldView=null,oldPage=null
  const cls=d.classList, teaching=()=>cls.contains('l12-cinema')
  const customView=()=>cls.contains('pd-dual')||cls.contains('mg-exam')||cls.contains('pd-paired')||cls.contains('wlab-active')
  function changeDiagram(on) {
    overlay=on
    if(!toggleDiagram)return
    if(on&&!inset){
      inset=document.createElement('figure');inset.className='pd-inset'
      inset.innerHTML=`<figcaption><span>同步图解</span>${podiumButton('overlay','close','收起同步图解')}</figcaption><canvas width="1080" height="624" aria-label="同步图解"></canvas>`
      plane.append(inset);mini=inset.querySelector('canvas').getContext('2d',{alpha:false})
    }
    toggleDiagram.setAttribute('aria-pressed',String(on))
    if(inset)inset.hidden=!on
    if(on)api.diagram(mini)
  }
  function info(){
    const {angle,phase,reading,view,trial}=api.state()
    const lessonPart=book?Math.round(angle*2)+1:0
    return {course:course.id, title:course.title,
      page:`${course.id}-${view}-${lessonPart}-${api.pairKey?.()||api.pictureKey?.()||''}`,
      caption:api.caption?.()||(book?`第 ${lessonPart} 幕 · ${row[1]}`:`${trial?`${Number(phase.toFixed(3))} s · `:''}${reading}`)}
  }
  function snapshot(){
    api.draw()
    const sources=plane.querySelectorAll('.l12-before img,.l12-canvas,.l12-model canvas,.pd-dual-surface,.pd-inset canvas,.pd-pair-visual canvas,.sx-profile,.sx-wire')
    return composeStage(plane,sources,{background:api.state().view==='flat'?'#ffffff':'#eff5fc',decor:api.decorate})
  }
  const board=attachBoard({root:d,target:plane,context:info,prepare:api.prepare, snapshot,
    aspect:()=>api.state().view==='flat'&&!api.pairKey?.()?900/520:undefined})
  const pressed=(b,on)=>{if(b&&b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on))}
  function playback(on){
    if(!run||on===oldRun)return
    oldRun=on;run.title=on?'暂停演示':'播放演示';run.setAttribute('aria-label',run.title)
    run.innerHTML=icon(on?'pause':'play',22);pressed(run,on)
  }
  function update({angle,phase,trial,playing,view}=api.state()) {
    if(oldView!==view || book&&oldPage!==Math.round(angle*2)) {
      if(toggleDiagram)toggleDiagram.hidden=view!=='3d'
      if(view!=='3d')changeDiagram(false)
      board.sync();oldView=view;oldPage=Math.round(angle*2)
    }
    if(overlay)api.diagram(mini)
    if(!teaching())return
    if(oldValue!==angle){
      oldValue=angle
      allPresets.forEach((button,i)=>pressed(button,Math.abs(angle-stops[i].value)<.00051))
    }
    if(trial && clock && (oldTime!==phase || oldTrial!==trial)){
      if(oldTrial!==trial){
        allPhases.forEach((button,i)=>{
          const [t,label]=trial.marks[i];button.textContent=label;button.title=`${label} · ${t.toFixed(3)} s`
        })
        oldTrial=trial
      }
      oldTime=phase;clock.textContent=phase.toFixed(2)+' s'
      allPhases.forEach((button,i)=>pressed(button,Math.abs(phase-trial.marks[i][0])<1e-6))
    }
    playback(playing)
  }
  function fine(on) {
    cls.toggle('pd-precision',on)
    if(teaching())q(on?'.l12-range-title [data-podium=precision]':'.pd-steps [data-podium=precision]')?.focus({preventScroll:true})
  }
  function focus(on=!teaching(),draw=true){
    if(teaching()===on)return
    board.close(false);cls.toggle('l12-cinema',on);cls.remove('pd-precision')
    if(!on)changeDiagram(false)
    pressed(open,on)
    if(!draw)return
    ;(on?exit:open).focus({preventScroll:true})
    d.scrollTop=0;q('.l12-content').scrollTop=0
    oldValue=oldTime=oldTrial=null
    api.resize();api.draw();update()
  }
  function escape(){
    if(board.escape())return true
    if(overlay){changeDiagram(false);return true}
    if(cls.contains('pd-precision')){fine(false);return true}
    return false
  }
  function click(b){
    const {podium,phase,preset}=b.dataset
    if(podium==='overlay')changeDiagram(!overlay)
    else if(podium==='precision')fine(!cls.contains('pd-precision'))
    else if(podium==='run')api.play()
    else if(phase!=null)api.seek(api.state().trial.marks[Number(phase)][0])
    else if(preset!=null)api.set(stops[Number(preset)].value)
    else {
      if(['flat','space','compare','wire','practice'].includes(b.dataset.act)||b.dataset.gauge){
        changeDiagram(false);board.close(false)
      }
      return false
    }
    return true
  }
  return {click,focus,escape,update,playback,board,teaching,changeDiagram,customView,dispose:()=>board.dispose()}
}

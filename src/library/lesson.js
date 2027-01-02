import {fieldFor} from '../field/courses.js'
import {fieldStage} from '../field/stage.js'
import {teachingSource,teachingChanged,requestAssistant} from '../podium/source.js'
import {predictionFor} from '../podium/prediction.js'
import {englishSpeech} from './english-speech.js'
import {experimentClock,seconds} from './timeline.js'
import {playSample} from './listening.js'
import {showPractice} from './practice.js'
import {measurement} from './measurement.js'
import {pictureBook,sentences} from './reader.js'
import {createElement,ArrowLeft,ChevronRight,ChevronLeft,Play,Pause,RotateCcw,ArrowRight,Star,NotebookPen,Trash2,Check,Lightbulb,PenTool,PencilLine,Volume2,Download,Microscope,BookOpen,BookOpenText,Layers,Camera,Expand,Shrink,SplitSquareHorizontal,ZoomIn,ZoomOut,Rotate3D,BookmarkPlus,ClipboardCheck,ArrowUpRight,Eye,EyeOff,Scan,Box,ChartSpline,Activity,Rows3,X,PanelRightOpen,Flag,Languages,SlidersHorizontal,StopCircle,Copy,Image as Picture} from 'lucide'
import {esc,downloadText} from '../offline.js'
import {progressMap,restoreRecord} from './progress.js'
import {loadGroup} from './registry.js'
import {palette,modes,orderFor,takeReading} from './course-model.js'
import {drawFrame} from './artboards.js'
import {models} from './models.js'
import {createModelView} from './model-view.js'
import {increment,snapTo,measure} from './parameters.js'
import {chapterFor} from './chapters.js'
import {bindCanvas} from './drag.js'
import './lesson.css'
import {bench} from './workshop.js'
import './porcelain.css'
import {exercise} from './wire-view.js'
import './wiring.css'
import {seminar} from './seminar.js'
import './seminar.css'
import './measurement.css'
import {magnifier} from './loupe.js'
import './study.css'
import {podiumButton} from '../podium/icons.js'
import {lessonStage} from '../podium/lesson-stage.js'
import {investigation} from '../podium/investigation.js'
import {guidance,guideLabel} from './observations.js'
import {sections} from '../podium/sections-ui.js'
import {hasSection} from './sections.js'
import {comparison} from '../podium/comparison.js'
import {picturesButton} from '../podium/board.js'
const symbols=new WeakMap()
function glyph(name,size=18){
 let sizes=symbols.get(name)
 if(!sizes){sizes=new Map();symbols.set(name,sizes)}
 if(!sizes.has(size))sizes.set(size,createElement(name,{width:size,height:size,'stroke-width':1.8,'aria-hidden':true}).outerHTML)
 return sizes.get(size)
}
const tool=(action,image,label,txt=false,props='')=>`<button type="button" data-act="${action}" aria-label="${esc(label)}" title="${esc(label)}" ${props}>${glyph(image,18)}${txt?`<span>${esc(label)}</span>`:''}</button>`
const clamp=t=>Math.min(1,Math.max(0,t)), pct=t=>Math.round(t*100)+'%', selectIndex=t=>Math.round(t*2)
const iconFor={space:Box,plot:ChartSpline,read:BookOpenText,story:Layers}
const textOnly=s=>esc(s).replaceAll('\n','<br>')
const tabNames=['探究','讲解','小测','笔记']
const piecesFor=row=>row[11]?.lines||null
const initialFor=c=>({'physics-27':.3,'physics-29':.5,'physics-30':.5,'physics-31':.625,'physics-32':.5,'physics-1':.55,'physics-16':.5,'physics-17':.5,'physics-18':1/3,'physics-20':.4,'physics-21':.4,'physics-68':.5,'physics-80':7/9,'physics-81':23/49,'physics-82':.375,'physics-83':1/3,'physics-84':.65,'physics-19':.89,'physics-23':.5,'physics-24':.5,'physics-25':.125,'physics-26':.25,'physics-66':.5,'physics-70':.6,'physics-71':2/3,'physics-107':2/3,'physics-33':.4,'physics-65':.75,'physics-67':.5,'physics-69':.5,'physics-76':1/3,'physics-77':.6,'physics-88':.75,'physics-91':1/3,'physics-104':.3,'physics-106':.75,'physics-2':.25,'physics-22':.75,'physics-72':1/3,'physics-73':.75,'physics-74':.75,'physics-75':.375,'physics-86':5/6,'physics-87':.6,'physics-103':.6,'physics-105':.5,'geoPlus-13':.5,'geoPlus-1':.73,'geo-24':.54,'geoPlus-6':.68,'geoPlus-11':.076,'geoPlus-7':.18,'geo-10':.35,'geoPlus-0':.2,'geo-8':2/3,'geo-25':.306,'physics-28':1,'physics-100':.25,'physics-15':0,'physics-90':1/3,'physics-101':.625,'physics-3':1,'physics-4':2/3,'physics-0':.55,'physics-6':.375,'physics-7':7/11,'physics-39':.5,'physics-43':.85,'physics-62':.68,'physics-79':.2,'physics-97':.635,'physics-42':.125,'physics-44':.5,'physics-45':0,'physics-52':.25,'physics-57':.83,'physics-98':.16,'physics-40':.16,'physics-41':.72,'physics-109':.85,'physics-95':.18,'physics-63':.18,'physics-34':.23,'math-0':.75,'math-1':.38,'math-2':.3,'math-3':.5,'math-4':.2,'math-5':.45,'math-7':.7,'math-8':1/3,'math-9':1/3,'math-11':.95,'math-6':.67,'math-10':.5,'geo-14':.58,'geo-1':.145,'geo-0':.31,'geo-2':.5,'geo-15':.77,'geo-16':.62,'geoPlus-8':.83,'geoPlus-9':.62,'chem-58':.038,'chem-59':0,'chem-72':.061,'chem-77':.097,'chem-19':0,'bio-0':.89,'bio-1':.83,'bio-3':.37}[c.id]??(c.mode==='story'||c.mode==='read'?0:.4))
function introCue(c,row,t){return `${row[8]} · ${measure(c,row,t)}`}
function directions(c,row){
 if(c.mode==='story'&&c.group==='chem')return '依次选中图中各项，比较每一项给出的证据。'
 if(c.mode==='read')return '先默读三段故事，再用自己的话复述。'
 if(c.mode==='space')return '旋转模型，从侧面再看一次。切换到图解核对读数。'
 return '改变一个条件，记下两组读数，比较前后差异。'
}
function highlight(text,word){
 const i=text.toLowerCase().indexOf(word.toLowerCase())
 return i<0?esc(text):esc(text.slice(0,i))+'<mark>'+esc(text.slice(i,i+word.length))+'</mark>'+esc(text.slice(i+word.length))
}
export function createLesson({read,save,notify,fav,toggleStar,byId,units,refresh,stationFor,enterStation}){
 const d=document.createElement('dialog');d.id='lesson12';d.setAttribute('aria-labelledby','l12-title');document.body.append(d)
 const q=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s))
  let course,row,group,series=[],record,ctx,frame=0,playing=false,last=0,phase=0,angle=0,dir=1,view,tab=0,nonce=0,reading='',timer=0,pending=0,observer,ref=null,compare=false,renderer=null,glFail=false,translation=false,voiceSlow=false,showLabel=true,stepIndex=-1,activeWord=false
 let fieldSeries=false,fieldIndex=0,fieldProgress
 let podium=null,pair=null,reveal=false,section=null,guide=null
 let chapter=null,controls=null,stops=[],sample=null,trial=null,clock=null
 let macro=false,gauge=null,reader=null,station=null,showPanel=false,speed=1,proof=null,tween=0,finishShape=null,wiring=null
 const labels=()=>course.group==='math'?['分步推导','讲解','小测','笔记']:course.mode==='read'?['精读','词句','小测','笔记']:tabNames
 const voice=englishSpeech(window,voiceState,{localOnly:!!document.getElementById('orbit-embedded')||!!window.OrbitLocal})
 const update=()=>{
  if(!course||!record)return
  // Another lesson may have been edited in a second tab since open().
  const log=progressMap(read)
  record.value=gauge?.value??angle
  if(trial)record.time=phase
  log[course.id]=record
  save('v12-progress',log)
 }
 function autoSave(){clearTimeout(pending);pending=setTimeout(update,200)}
 const inform=t=>{const b=q('.l12-notice');if(!b)return;clearTimeout(timer);b.textContent=t;b.hidden=false;timer=setTimeout(()=>{b.hidden=true},2600)}
 function stopSpeech(){voice.stop()}
 function voiceState(state,job,reason){
  reader?.follow.hear(state,job)
  const prompt=q('.r12-network')
  if(state==='offer'){
   if(!prompt)return voice.decide(false)
   prompt.showModal()
   return
  }
  if(prompt?.open)prompt.close()
  q('[data-sentence].speaking')?.classList.remove('speaking')
  if(state==='playing'||state==='done')reader?.setSilent(false)
  if(state==='failed'||state==='silent')reader?.setSilent(true)
  if(state==='playing'){
   const target=job.sentence!=null?q(`[data-sentence="${job.sentence}"]`):job.source
   target?.classList.add('speaking')
  }
  const b=q('[data-act=speak]'),active=!!voice.active
  if(b){
   const label=active?'停止朗读':'听本段'
   b.innerHTML=glyph(active?StopCircle:Volume2,18)+'<span>'+(active?'停止':'听本段')+'</span>'
   b.setAttribute('aria-label',label);b.title=label
  }
  if(state==='failed')inform({
   local:'离线录音未能播放，已切换为看词练习。请重试或使用完整的离线包。',
   playback:'录音播放中断，可以点句重听或先看词练习。',
   unsupported:'此浏览器不支持朗读，可以先看词练习。',
   offline:'当前已断网，可先看词练习，联网后点「听本段」重试',
   missing:'浏览器暂未提供英语语音，可先看词练习，稍后点「听本段」重试',
   network:'在线朗读连接失败，请检查网络后重试',
   'not-allowed':'浏览器未允许播放，请再次点「听本段」',
   timeout:'朗读响应超时，请稍后重试'
  }[reason]||'朗读暂时不可用，请稍后点「听本段」重试')
  if(state==='pending'){
   const notice=q('.l12-notice')
   if(notice)notice.hidden=true
  }
 }
 function speak(txt=piecesFor(row)?.[selectIndex(angle)]?.[0],source=null,part=selectIndex(angle)){
  const clips=group.art?.pages?.[part]?.audio
  const cues=txt&&txt===piecesFor(row)?.[part]?.[0]?sentences(txt):[txt]
  voice.speak(txt,voiceSlow?.72:.93,source,cues.map(key=>clips?.[key]))
 }
 function prepareSpeech(){
  d.insertAdjacentHTML('beforeend',`<dialog class="r12-network" aria-labelledby="r12-request" aria-describedby="r12-scope">
   <h2 id="r12-request">使用在线英语朗读？</h2>
   <p id="r12-scope">本机英语朗读暂不可用。浏览器会把要读的绘本英文发送给在线语音服务。本次打开课堂期间有效。</p>
   <div><button type="button" data-voice="text" autofocus>先看文字</button><button type="button" data-voice="online">${glyph(Volume2)}在线朗读</button></div>
  </dialog>`)
  const prompt=q('.r12-network')
  prompt.oncancel=e=>{e.preventDefault();voice.decide(false)}
  prompt.onkeydown=e=>e.stopPropagation()
  prompt.onclick=e=>{
   const button=e.target.closest('[data-voice]')
   if(!button)return
   prompt.close()
   voice.decide(button.dataset.voice==='online')
  }
 }
 function stopSample(){
  if(!sample)return
  const {dispose,button}=sample;sample=null;dispose()
  button.setAttribute('aria-pressed','false');button.innerHTML=glyph(Volume2,16)+'试听'
 }
 function listen(){
  if(sample){if(sample.started)pause();else stopSample();return}
  const button=q('[data-act=listen]'),started=!playing
  if(started){phase=0;toggle()}
  const done=()=>{if(started)pause();else stopSample()}
  const dispose=playSample(course.index,angle,done,()=>{done();inform('当前设备没有可用的声音输出，可以观察振动和图线。')})
  sample={button,started,dispose}
  button.setAttribute('aria-pressed','true');button.innerHTML=glyph(StopCircle,16)+'停止'
  if(course.index===3&&angle===0)inform('铃锤仍在振动，理想真空中没有空气传声。')
 }
 function tidy(){guide?.dispose(false);guide=null;section?.dispose();section=null;pair?.dispose(false);pair=null;reveal=false;podium?.dispose();podium=null;trial=clock=chapter=null;stopSample();loupe?.close(false);loupe=null;promptBox=null;controls=null;stops=[];station=null;macro=false;gauge=null;reader?.dispose();reader=null;wiring?.dispose();wiring=null;finishShape=null;cancelAnimationFrame(tween);tween=0;proof=null;cancelAnimationFrame(frame);frame=0;playing=false;stopSpeech();observer?.disconnect();observer=null;renderer?.dispose();renderer=null;clearTimeout(pending);clearTimeout(timer);ctx=null;ref=null;compare=false;phase=0;last=0;dir=1;stepIndex=-1;showLabel=true}
 function close(refreshPage=true){if(!d.open)return;const id=course?.id;nonce++;update();tidy();d.close();d.replaceChildren();if(refreshPage&&id)refresh(id);course=row=group=record=null}
 // Chromium can make the second native cancel event non-cancelable. Consume
 // keyboard Escape once, even after a disabled control has lost focus to body.
 function back(){if(podium?.escape()||reader?.escape())return;if(loupe?.active)return loupe.close();if(gauge?.closeSteps())return;if(guide)return guide.escape()||endGuide();if(renderer?.escape()||pair?.escape())return;if(section)return endSection();if(macro)return inspectDetail(false);if(pair)return endPair();if(reveal)return seeThrough(false);if(gauge?.exam)gauge.finish();else if(wiring)stopExercise();else if(d.classList.contains('l12-cinema'))focusMode();else if(station&&showPanel)actions.hidePanel();else close()}
 d.oncancel=e=>{e.preventDefault();back()}
 document.addEventListener('keydown',e=>{
  if(!d.open||e.key!=='Escape'||e.isComposing||e.defaultPrevented)return
  const active=e.target.closest?.('dialog')||document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('dialog')
  if(active!==d)return
  e.preventDefault();e.stopPropagation();if(!e.repeat)back()
 })
 window.addEventListener('pagehide',()=>{stopSpeech();stopSample();update()})
 document.addEventListener('visibilitychange',()=>{if(!d.open)return;if(document.hidden){stopSpeech();pair?.stop();pause();update()}else{last=0;draw()}})
 async function open(item,list=[item],previewValue,step=null,fromField=false){
  const token=++nonce;station=null;speed=1;showPanel=false
  if(d.open){update();tidy()}
  course=item;series=list;record=null;row=null;group=null;tab=0;translation=false;activeWord=false;view=models[item.id]&&step?.view!=='flat'?'3d':'flat';glFail=false;reading=''
  fieldSeries=fromField;fieldIndex=step?.fieldMode??0
  // Share plain observations across views, never a previous scene or lesson.
  fieldProgress={evidence:[],saved:false,expanded:false}
  if(fieldFor(item.id)&&(fromField||step?.view==='field'))view='field'
  d.style.setProperty('--tint',palette[item.subject]);d.className='';d.dataset.mode=item.mode;d.dataset.group=item.group
  d.innerHTML=`<div class="l12-wait"><strong id="l12-title">${esc(item.title)}</strong><p role="status">正在打开${item.mode==='space'?'实验室':item.subject+'课堂'}…</p>${tool('close',ArrowLeft,'返回',true)}</div>`
  if(!d.open)d.showModal()
  try{
   const loaded=await loadGroup(item.group,item.index)
   if(token!==nonce||!d.open)return
   group=loaded;chapter=chapterFor(item)
   if(step?.picture==='illustration'&&group.art?.illustrations)group.art.pages=group.art.illustrations.slice()
   if(['plot','story'].includes(item.mode)&&item.group!=='math')d.classList.add('l12-study')
   row=group.rows[item.index]
   record=restoreRecord(progressMap(read)[item.id])
   if(item.id==='physics-43'&&!record.signedCharge){
    // Earlier lessons stored positive magnitude in [0,1]. Preserve the original observation.
    if(typeof record.value==='number')record.value=.5+.5*record.value
    if(Array.isArray(record.samples))record.samples=record.samples.map(s=>({...s,value:.5+s.value*.5}))
    record.signedCharge=true
   }
   angle=snapTo(item,Number.isFinite(previewValue)?clamp(previewValue):typeof record.value==='number'?clamp(record.value):initialFor(item))
   trial=group.draw.trial?.(course.index,angle)
   if(trial)phase=Math.min(trial.duration,Number.isFinite(previewValue)?(step?.time??0):(record.time??0))
   update();renderShell()
   // Resolve the presentation mode and all layout changes *before* the first
   // draw. The initial ResizeObserver notification normally repeats that size.
   if(step?.meterRange&&gauge)gauge.setRange(step.meterRange)
   if(step)podium.focus(true,false)
   startStage(true);renderPanel()
   if(step?.camera&&view==='3d')renderer?.setCamera(step.camera)
   if(step?.labels===false)showLabel=false
   if(!showLabel)q('[data-act=labels]').innerHTML=glyph(EyeOff)
   renderer?.resize();sync()
   const title=q('#l12-title');title.setAttribute('tabindex','-1')
   const target=step?q('.l12-exit'):title
   target.focus({preventScroll:true});window.getSelection()?.removeAllRanges();teachingChanged(d)
  }catch(err){if(token!==nonce)return;console.error(err);tidy();d.innerHTML=`<div class="l12-wait"><strong id="l12-title">${esc(item.title)}</strong><p>课程加载失败，请检查离线包是否完整。</p>${tool('reload',RotateCcw,'重新加载',true)}${tool('close',ArrowLeft,'返回',true)}</div>`}
 }
 function renderShell(){
  const pos=series.indexOf(course),story=course.mode==='story'&&row.length>12,lang=course.mode==='read',rig=!!models[course.id]
  d.innerHTML=`<div role="group" class="l12-header"><div class="l12-heading">${tool('close',ArrowLeft,'返回',true)}<i></i><span class="l12-tag">${glyph(iconFor[course.mode],16)}${course.subject}</span><h1 id="l12-title">${esc(course.title)}</h1></div>
  <div class="l12-actions">${course.practice?`<button type="button" data-act="practice" aria-label="互动拓展 · ${esc(course.practice.title)}" title="${esc(course.practice.title)}">${glyph(Layers,17)}<span>互动</span>拓展</button>`:''}${tool('fav',Star,'收藏本课',false,`aria-pressed="${fav.has(course.id)}"`)}${tool('image',Camera,'保存画面')}${tool('focus',Expand,'专注展示')}<i></i>${tool('prev',ChevronLeft,'上一课',false,pos<=0?'disabled':'')}<span>${pos+1} / ${series.length}</span>${tool('next',ChevronRight,'下一课',false,pos>=series.length-1?'disabled':'')}</div></div>
  <div class="l12-content"><section class="l12-left"><div class="l12-view" data-view="${view}">
  <div class="l12-stage-tools"><div class="l12-kind">${rig?`<span class="l12-switch"><button data-act="space">${glyph(Box,16)}3D 模型</button><button data-act="flat">${glyph(ChartSpline,16)}图解</button></span>`:`<span>${glyph(iconFor[course.mode],16)}${modes[course.mode]}</span>`}</div>
  <span class="l12-model-tools" hidden>${tool('labels',Eye,'显示或隐藏标注')}${tool('zoom-in',ZoomIn,'放大')}${tool('zoom-out',ZoomOut,'缩小')}${tool('home',RotateCcw,'恢复视角')}</span>
  ${lang?`<div class="l12-lang-title" lang="en">${esc(row[1])}</div>`:''}
  <button class="l12-exit" data-act="focus">${glyph(Shrink,16)}退出专注</button></div>
  <div class="l12-playground"><figure class="l12-before" hidden><img alt="先前记录的画面"><figcaption></figcaption></figure><div class="l12-live"><canvas class="l12-canvas" width="1800" height="1040" aria-label="${esc(course.title)}的互动图示" role="img"></canvas><div class="l12-model" hidden></div></div></div>
  <div class="l12-summary"><output class="l12-readout"></output><span class="l12-touch" hidden>${glyph(Rotate3D,15)}拖动旋转</span>${!lang?`<button data-act="compare" aria-pressed="false">${glyph(SplitSquareHorizontal,16)}<span>定格对照</span></button>`:''}</div></div>
  ${lang?languageControls():story?stepsControl():variableControls()}</section>
  <aside class="l12-aside"><div role="navigation" class="l12-tabs" aria-label="学习环节">${labels().map((name,j)=>`<button data-tab="${j}" aria-pressed="false">${name}${j===2?'<i></i>':''}</button>`).join('')}</div><div class="l12-scroll" tabindex="0"></div><div role="group" class="l12-footer"></div></aside></div><div class="l12-notice" role="status" hidden></div>`
  if(lang)prepareSpeech()
  if(lang&&group.art?.pages)reader=pictureBook(d,row,group.art.pages,record,update,speak,stopSpeech,()=>translation,group.art)
  if(rig){
   station=bench(d,course,row,labels(),setValue,chapter.guide)
   if(fieldFor(course.id))q('.l12-switch').insertAdjacentHTML('afterbegin',`<button data-act="field" title="实景探索">${glyph(Picture,16)}实景</button>`)
   if(stationFor?.(course.id)>0)q('.l12-switch').insertAdjacentHTML('beforeend','<button type="button" data-act="expedition" title="带着当前参数进入三维科考站">科考站</button>')
   if(trial)clock=experimentClock(d,seek)
   if(['physics-3','physics-4'].includes(course.id))q('.l12-kind').insertAdjacentHTML('beforeend',`<button class="mg-inspect" data-act="listen" aria-pressed="false" title="试听当前条件下的模拟声音，约两秒">${glyph(Volume2,16)}试听</button>`)
   if(course.id==='physics-43')q('.l12-kind').insertAdjacentHTML('beforeend',`<button class="mg-inspect" data-act="reverse" title="切换正负，保留电荷量的绝对值">${glyph(RotateCcw,16)}切换正负</button>`)
   if(['physics-62','physics-97','physics-79'].includes(course.id))q('.l12-kind').insertAdjacentHTML('beforeend',`<button class="mg-inspect" data-act="macro" aria-pressed="false">${glyph(Scan,16)}${course.id==='physics-79'?'曲线特写':'触点特写'}</button>`)
   gauge=measurement(d,course,record,{
    detail:(g,detail)=>drawFrame(g,course,group,angle,phase,false,4,detail),
    current:()=>angle,cover:exam=>{group.art={...group.art,exam};lastFlat=-1},range:v=>{group.art={...group.art,voltRange:v};renderer?.setRange(v);lastFlat=-1},
    lens:on=>renderer?.setLens(on),focus:()=>{podium.focus(true);d.classList.remove('pd-precision')},prepare:()=>{pause();podium.board.close(false);podium.changeDiagram(false);loupe?.close(false);clearTimeout(timer);q('.l12-notice').hidden=true;if(pair)endPair();if(compare)freeze();if(showPanel)actions.hidePanel()},
    jump:t=>{angle=t;phase=0;renderer?.resize();sync()},refresh:()=>{renderer?.resize();sync()},save:update
   })
  }
  if(rig){
   if(hasSection(course.id))q('[data-act=compare]').insertAdjacentHTML('beforebegin',podiumButton('section','box','截面实验',true))
   q('[data-act=compare]').insertAdjacentHTML('beforebegin',podiumButton('reveal','scan','透视内部','透视')+podiumButton('pair','dual','双屏对照',true))
   q('.l12-model-tools [data-act=labels]').insertAdjacentHTML('afterend',podiumButton('locate','spot','依次高亮标注'))
  }
  if(guidance(course.id,0))q('[data-act=compare]').insertAdjacentHTML('beforebegin',podiumButton('guide','observe',guideLabel(course.id),true))
  if(course.group==='math')proof=seminar(d,course,row,record,rig,chapter.steps)
  controls={output:q('.l12-readout'),polarity:q('[data-act=reverse]'),input:q('.l12-axis input'),mini:q('.l12-range-mini'),choices:all('.l12-parts [data-value]'),badge:q('.l12-tabs [data-tab="2"] i')}
  if(rig||course.group==='math'||d.classList.contains('l12-study')){
   const slot=rig?q('[data-act=compare]'):q('.l12-kind')
   slot.insertAdjacentHTML(rig?'beforebegin':'beforeend',tool('loupe',ZoomIn,'局部放大',true,'aria-pressed="false"'))
   loupe=magnifier(q('.l12-canvas'),q('[data-act=loupe]'),(g,detail)=>drawFrame(g,course,group,angle,phase,false,tab===0&&proof?proof.step:4,detail))
  }
  ctx=q('.l12-canvas').getContext('2d',{alpha:false});dragHint=bindCanvas(ctx.canvas,course,()=>angle,setValue,group.draw.surface?.(course.index))
  podium=lessonStage(d,course,row,chapter.guide,{
   state:()=>({angle,phase,trial,view,playing,reading}),play:toggle,set:setValue,seek,draw,
   resize:()=>renderer?.resize(),pictureKey:()=>reader?.picture==='photo'?'photo':'',pairKey:()=>view==='field'?'field-'+fieldIndex+(compare?'-still':''):wiring?'wiring':section?'section':pair?'live':compare?'still':'',
   decorate:(g,area)=>{pair?.decorate(g,area);wiring?.decorate(g,area)},caption:()=>wiring?.caption()||section?.label()||pair?.caption(),
   prepare:()=>{pair?.stop();pause();stopSpeech();loupe?.close(false)},
   diagram:g=>drawFrame(g,course,group,angle,phase,false,tab===0&&proof?proof.step:4),
  })
 }
 function variableControls(){return `<div class="l12-control"><div class="l12-range-title"><b>${esc(row[8])}</b><span class="l12-range-mini"></span>${tool('record',BookmarkPlus,'记下读数',true)}</div>
  <div class="l12-track">${tool('play',Play,'自动演示')}<div class="l12-axis"><input type="range" aria-label="${esc(row[8])}" min="0" max="1000" step="any" value="${Math.round(1000*angle)}"><div><button data-value="0">${esc(row[9])}</button>${increment(course)===1||course.id==='physics-45'?'<span aria-hidden="true"></span>':`<button data-value="0.5">${course.id==='physics-44'?'通路':esc(measure(course,row,.5))}</button>`}<button data-value="1">${esc(row[10])}</button></div></div>${tool('reset',RotateCcw,'重置参数')}</div></div>`}
 function stepsControl(){const labels=row.slice(12).filter(v=>typeof v==='string').map(s=>s.split('~')[0]);return `<div class="l12-control"><div class="l12-range-title"><b>${esc(row[8])}</b>${tool('record',BookmarkPlus,'记下观察',true)}</div><div class="l12-parts">${labels.map((title,j)=>`<button data-value="${j/(labels.length-1)}"><i>${j+1}</i>${esc(title)}</button>`).join('')}</div></div>`}
 function languageControls(){return `<div class="l12-control l12-reading"><div class="l12-parts">${['开篇','发展','结尾'].map((name,j)=>`<button data-value="${j/2}"><i>0${j+1}</i>${name}</button>`).join('')}</div><div class="l12-voice">${tool('speak',Volume2,'听本段',true)}<button data-act="slow" aria-pressed="${voiceSlow}">慢速</button>${tool('translate',Languages,'译文',true,'aria-pressed="false"')}</div></div>`}
 function changeView(next){
  if(view===next)return
  const leaving=view==='field'
  if(leaving||next==='field'){
   if(pair)endPair()
   if(guide)endGuide(false)
   if(section)endSection()
   if(reveal)seeThrough(false)
   if(tween)pause()
   if(next==='field')podium.changeDiagram(false)
   podium.board.close(false);renderer?.dispose();renderer=null
  }
  view=next;startStage();teachingChanged(d)
 }
 function startStage(initial=false){
  const model=q('.l12-model'),flat=q('.l12-canvas'),isModel=view==='3d'
  const live=view==='field',spec=fieldFor(course.id)
  model.hidden=!isModel&&!live;flat.hidden=isModel||live
  d.classList.toggle('field-active',live)
  if(live&&!renderer){
   const key=nonce
   renderer=fieldStage(model,course,group.art,fieldIndex,{
    set:setValue,draw,play:toggle,pause,playing:()=>playing,progress:fieldProgress,
    save:samples=>{
     for(const sample of samples)record.samples=takeReading(record.samples,sample.value,sample.reading,sample.caption,null,sample.time)
     update();if(showPanel)renderPanel(true)
    },
    select:i=>{fieldIndex=i;podium.board.sync();teachingChanged(d)},
    fallback:message=>{
     if(key!==nonce||!d.open||view!=='field')return
     changeView('flat');inform(message)
    }
   })
  }
  if(isModel&&!renderer){
   try{renderer=createModelView(model,models[course.id],course,()=>{if(view==='3d'&&d.open)draw()},()=>{
    wiring?.dispose();wiring=null;glFail=true;renderer=null;reveal=false;view='flat';gauge?.interrupt();if(macro)inspectDetail(false);startStage();inform('三维显示已中断，已切换到同步图解。')
   },v=>pair?pair.adjust(0,v):setValue(v),group.art)}
   catch(e){console.warn('3D unavailable',e);glFail=true;view='flat';model.hidden=true;flat.hidden=false;inform('当前设备无法使用 WebGL，已显示互动图解。')}
  }
  const active=view==='3d';lastFlat=-1;q('.l12-view').dataset.view=view;q('.l12-model-tools').hidden=!active&&!live
  if(loupe){if(active||live)loupe.close(false);q('[data-act=loupe]').hidden=active||live}
  const hint=q('.l12-touch');hint.hidden=!active&&!dragHint;hint.innerHTML=active?glyph(Rotate3D,15)+esc(renderer?.hint?renderer.hint+' · 拖空白处旋转':'拖动旋转 · 滚轮或双指缩放'):dragHint?glyph(PenTool,15)+esc(dragHint):''
  if(spec){q('[data-act=field]').setAttribute('aria-pressed',String(live));if(live){hint.hidden=false;hint.innerHTML=glyph(PenTool,15)+esc(spec.hint)}}
  if(q('[data-act=space]')){q('[data-act=space]').disabled=glFail;q('[data-act=space]').setAttribute('aria-pressed',String(active));q('[data-act=flat]').setAttribute('aria-pressed',String(view==='flat'))}
  const variant=renderer?.variant
  if(variant&&!q('[data-act=transformModel]')){
   if(variant.stepValue&&proof)variant.value=variant.stepValue(proof.step)
   q('.l12-summary').insertAdjacentHTML('afterbegin',`<button class="l12-transform" data-act="transformModel">${esc(variant.labels[Math.round(variant.value)])}</button>`)
  }
  const morph=q('[data-act=transformModel]');if(morph)morph.hidden=!active
  if(renderer?.wiring&&!q('[data-act=wire]'))q('.l12-kind').insertAdjacentHTML('beforeend',`<button data-act="wire" class="wire-launch">${glyph(PenTool,16)}接线练习</button>`)
  if(q('[data-act=wire]'))q('[data-act=wire]').hidden=!active
  const lens=q('[data-podium=reveal]'),target=q('[data-podium=locate]')
  if(lens){lens.hidden=!active||!renderer?.canReveal;lens.setAttribute('aria-pressed',String(reveal))}
  if(target)target.hidden=!active||!renderer?.canHighlight
  pair?.mode();guide?.point()
  if(!observer){
   observer=new ResizeObserver(()=>{
    if(view!=='flat'&&renderer&&!renderer.resize())return
    loupe?.refresh(true);draw()
   })
   observer.observe(q('.l12-live'))
  }
  if(!initial){renderer?.resize();draw()}
 }
 let lastFlat=-1,dragHint=''
 function draw(){
  if(!ctx||!d.open||!row)return
  if(section){section.draw();podium?.update();return}
  const preview=pair?.before(),value=preview?.t??angle,now=preview?.time??phase
  if(view!=='flat'&&renderer){
    if(gauge?.range)renderer.setRange(gauge.range)
    const output=renderer.update(value,now,showLabel)
    if(output)reading=output
    else if(lastFlat!==value||!reading||trial&&pair){reading=drawFrame(ctx,course,group,value,now,false,tab===0&&proof?proof.step:4);lastFlat=value}
  }else reading=drawFrame(ctx,course,group,value,now,false,tab===0&&proof?proof.step:4)
  if(pair){pair.after(reading);podium?.update();return}
  if(view==='flat'&&dragHint){ctx.canvas.setAttribute('aria-valuenow',String(Math.round(100*angle)));ctx.canvas.setAttribute('aria-valuetext',reading)}
  gauge?.refreshDetails()
  podium?.update();clock?.(trial,phase);station?.sync(angle);proof?.sync(angle);reader?.sync(angle);syncPrompt();loupe?.refresh()
  const {output,polarity,input}=controls
  const message=compare&&trial?seconds(phase)+' · '+reading:reading
  if(output.textContent!==message)output.textContent=message
  if(polarity)polarity.disabled=Math.round(angle*200)===100
  if(input){const label=measure(course,row,angle)+'，'+reading;if(input.getAttribute('aria-valuetext')!==label)input.setAttribute('aria-valuetext',label)}
 }
 function sync(){
  const {input,mini,choices,badge}=controls
  if(input){input.value=String(angle*1000);input.style.setProperty('--position',pct(angle));const title=measure(course,row,angle);if(mini.textContent!==title)mini.textContent=title}
  for(const b of stops){const pressed=String(Math.abs(angle-Number(b.dataset.stop))<.00051);if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed)}
  if(choices.length){stepIndex=Math.round(angle*(choices.length-1));choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===stepIndex)))}
  const state=record.correct===true?'pass':record.correct===false?'miss':'';if(badge&&badge.className!==state)badge.className=state
  draw()
 }
 function cancelMove(){
  cancelAnimationFrame(tween);tween=0
  if(finishShape){const done=finishShape;finishShape=null;done()}
 }
 function pause(){if(view==='field')renderer?.pause();podium?.playback(false);stopSample();cancelMove();playing=false;last=0;cancelAnimationFrame(frame);frame=0;const b=q('[data-act=play]');if(b&&b.getAttribute('aria-pressed')==='true'){b.innerHTML=glyph(Play);b.title='自动演示';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed','false')}}
 function tick(now){if(!d.open||!playing)return;frame=requestAnimationFrame(tick);if(last&&now-last<30)return
  const dt=last?Math.min(.1,(now-last)/1000)*speed:0;last=now;phase+=dt
  if(trial){
   if(phase>=trial.duration){phase=trial.duration;draw();pause();update();return}
   draw();return
  }
  if(course.id==='physics-69')angle+=dt/2
  else if(course.id==='physics-77')angle=(Math.sqrt(angle)+dt/Math.SQRT2)**2
  else if(course.id==='physics-34'){
   // Keep the demonstration continuous at both turning points. The phase
   // variable recovers the current side after pausing or dragging the bob.
   const u=Math.acos(1-2*clamp(angle)),a=(dir===1?u:2*Math.PI-u)+1.85*dt
   angle=.5-.5*Math.cos(a);dir=Math.sin(a)>=0?1:-1
  }else if(!fixedParameter())angle+=dir*dt/12
  if(forwardOnly()&&angle>=1){angle=1;sync();pause();update();return}
  if(angle>=1||angle<=0){angle=clamp(angle);dir=angle===1?-1:1}sync()
 }
 function fixedParameter(){return view==='3d'?!!renderer?.clock:['physics-3','physics-4','physics-41','physics-99','physics-90','physics-101','physics-110','physics-91','geo-8','geo-10','geoPlus-0','geoPlus-1','geoPlus-13'].includes(course.id)}
 function forwardOnly(){return course.group==='geo'&&[1,9,12,13,14,15,16,17,20,24,25,26].includes(course.index)||course.group==='geoPlus'&&[6,8].includes(course.index)||course.group==='chem'&&[0,1,4,5,7,8,9,10,11,14,18,19,21,26,29,31,35,36,38,40,45,46,50,51,53,56,62,65,66,69,70,73,88,97,99].includes(course.index)||course.group==='physics'&&[0,6,7,39,40,42,63,69,77,79,94,95].includes(course.index)||course.group==='bio'&&[2,3].includes(course.index)}
 function toggle(){if(wiring)return;cancelMove();if(playing){pause();update();return}if(trial&&phase>=trial.duration)phase=0
  if(!trial&&forwardOnly()&&angle>=.999){angle=0;phase=0}playing=true;podium?.playback(true);if(course.id!=='physics-34')dir=angle>=.999?-1:1;const b=q('[data-act=play]');b.innerHTML=glyph(Pause);b.title='暂停演示';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed','true');frame=requestAnimationFrame(tick)}
 function seek(seconds){
  if(!trial||!Number.isFinite(seconds))return
  if(playing||tween)pause()
  phase=Math.max(0,Math.min(trial.duration,seconds));draw();autoSave()
 }
 function setValue(v,at){
  if(guide&&!guide.setting)endGuide(false)
  if(pair)return pair.adjust(0,v)
  if(wiring||gauge?.exam)return
  if(playing||tween)pause()
  stopSpeech();angle=snapTo(course,clamp(v))
  if(trial){
   const wasEnd=phase>=trial.duration,wasMark=phase===trial.marks[1][0]
   trial=group.draw.trial(course.index,angle)
   const time=Number.isFinite(at)?at:wasEnd?trial.duration:wasMark?trial.marks[1][0]:phase
   phase=Math.max(0,Math.min(trial.duration,time))
  }else phase=0
  proof?.sync(angle,true);sync();if(course.mode==='read'){translation=false;activeWord=false;q('[data-act=translate]').setAttribute('aria-pressed','false');reader?.follow.translated(false);if(tab>1)tab=0;renderPanel()}autoSave()}
 function seeThrough(on){
  if(!renderer?.canReveal)return
  reveal=on;renderer.reveal(on);q('[data-podium=reveal]').setAttribute('aria-pressed',String(on))
  q('[data-podium=pair-reveal]')?.setAttribute('aria-pressed',String(on))
  if(on&&!showLabel)actions.labels()
 }
 function endPair(){
  if(!pair)return
  const last=pair;pair=null;lastFlat=-1;last.dispose();renderer?.resize();sync();teachingChanged(d)
 }
 function startPair(preset){
  if(view==='field')changeView(glFail?'flat':'3d')
  if(guide)endGuide(false)
  if(pair||!station||gauge?.exam)return
  gauge?.closeSteps();if(gauge?.detail)gauge.click(q('[data-gauge=lens]'))
  pause();stopSpeech();if(wiring)stopExercise();if(macro)inspectDetail(false)
  if(compare)freeze();if(showPanel)actions.hidePanel()
  loupe?.close(false);podium.board.close(false);podium.changeDiagram(false)
  try{
   const next=comparison(d,course,row,chapter.guide,podium,{
    draw,model:()=>renderer,clocked:fixedParameter,state:()=>({angle,view}),finish:endPair,
    trial:t=>group.draw.trial?.(course.index,t),
    diagram:(g,t,now)=>drawFrame(g,course,group,t,now,false,tab===0&&proof?proof.step:4)
   },preset)
   next.mount();pair=next;next.restore();podium.board.sync();renderer?.resize();draw();teachingChanged(d)
  }catch(err){
   if(pair){endPair();inform('双屏资源暂时不足，请切换到图解再试。')}
   else{d.classList.remove('pd-dual','pd-stacked');inform('暂时无法开启对照。')}
   console.warn('双屏',err)
  }
 }
 function startGuide(index=0){
  if(guide||!guidance(course.id,index))return
  if(view==='field')changeView(glFail?'flat':'3d')
  prepareTeaching();podium.focus(true);d.classList.remove('pd-precision')
  if(!showLabel)actions.labels()
  guide=investigation(d,course,{
   model:()=>renderer,state:()=>({angle,phase,reveal,view,camera:renderer?.cameraPose}),close:endGuide,
   pause,closeBoard:()=>podium.board.close(false),set:setValue,inside:seeThrough,
  })
  renderer?.resize();guide.go(index);q('[data-guide=next]')?.focus({preventScroll:true});teachingChanged(d)
 }
 function endGuide(restore=true){
  if(!guide)return
  const current=guide;guide=null;podium.board.close(false);current.dispose(restore)
  renderer?.resize();sync();if(restore)q('[data-podium=guide]')?.focus({preventScroll:true});teachingChanged(d)
 }
 function startSection(initial){
  if(section||!hasSection(course.id))return
  if(view==='field')changeView(glFail?'flat':'3d')
  prepareTeaching();podium.focus(true);d.classList.remove('pd-precision')
  try{
   section=sections(d,course,{model:()=>renderer,state:()=>({angle,view,labels:showLabel}),close:endSection},initial)
   podium.board.sync();renderer?.resize();draw();section.start();teachingChanged(d)
  }catch(error){
   endSection();inform('无法显示截面，请切到图解后重试。');console.warn('截面实验',error)
  }
 }
 function endSection(){
  if(!section)return
  podium.board.close(false);section.dispose();section=null;lastFlat=-1
  podium.board.sync();renderer?.resize();sync();q('[data-podium=section]')?.focus({preventScroll:true});teachingChanged(d)
 }
 function focusMode(){gauge?.closeSteps();if(guide)endGuide();if(section)endSection();if(pair)return endPair();podium?.focus()}
 function capture(crop=false){draw();return view!=='flat'&&renderer?renderer.snapshot(crop):q('.l12-canvas').toDataURL('image/png')}
 function freeze(){
  if(!compare&&view==='field'&&!renderer?.ready){inform('实景准备中，稍后再定格。');return}
  loupe?.close(false);pause();clearTimeout(timer);q('.l12-notice').hidden=true
  const before=q('.l12-before'),image=before.querySelector('img'),cap=before.querySelector('figcaption'),live=q('.l12-live'),readout=q('.l12-readout')
  compare=!compare;podium?.board.sync();before.hidden=!compare;q('.l12-view').classList.toggle('paired',compare);gauge?.pair(compare)
  const button=q('[data-act=compare]');button.setAttribute('aria-pressed',String(compare));button.querySelector('span').textContent=compare?'结束对照':'定格对照'
  // Let the two frames settle at the same dimensions before taking the reference frame.
  if(compare){
   if(station){const second=document.createElement('div');second.className='w12-second';live.before(second);second.append(live,readout)}
   cap.textContent='A  ·  '+(trial?seconds(phase)+' · ':'')+reading
   renderer?.resize();draw()
   ref={url:view!=='flat'&&renderer?renderer.snapshot(false,true):capture(),reading};image.src=ref.url
   if(!station)inform('已定格 A，调节参数比较变化。')
  }else{
   if(station){const second=q('.w12-second');second.before(live);q('.l12-summary').prepend(readout);second.remove()}
   ref=null;image.removeAttribute('src');renderer?.resize();draw()
  }
 }
 const badge=(label,ref)=>`<div class="l12-eyebrow">${glyph(ref,16)}${esc(label)}</div>`
 const meta=()=>`<small class="l12-meta">${esc(course.level)} · ${esc(course.book)} · ${esc(course.subject)}</small>`
 const sampleCaption=s=>Number.isFinite(s.time)?seconds(s.time)+' · '+s.reading:s.reading
 function sampleList(){return record.samples.length?`<section class="l12-samples"><h3>我的观察 <small>${record.samples.length} / 6</small></h3>${record.samples.map((s,j)=>`<div><button data-recall="${j}" title="回到这组读数"><em>${j+1}</em><span>${esc(sampleCaption(s))}</span>${glyph(RotateCcw,14)}</button><button data-drop="${j}" aria-label="移除第 ${j+1} 条读数">${glyph(X,15)}</button></div>`).join('')}</section>`:''}
 let promptBox=null,loupe=null
 function syncPrompt(){
  if(!promptBox)return
  const current=group.draw.probe(course.index,angle)
  if(!current||String(current.key)===promptBox.dataset.key)return
  promptBox.dataset.key=String(current.key)
  const reason=promptBox.querySelector('details');reason.open=false
  promptBox.querySelector('strong').textContent=current.title
  promptBox.querySelector('h3').textContent=current.question
  reason.querySelector('p').textContent=current.answer
 }
 function labGuide(){
  if(group.draw.probe?.(course.index,angle))return `<section class="l12-prompt"><div>${glyph(Lightbulb,17)}想一想<span>·</span><strong></strong></div><h3></h3><details><summary>查看原因${glyph(ChevronRight,15)}</summary><p></p></details></section>`
  const g=chapter.guide;if(station&&g)return `<p class="l12-hint">${esc(g.prompt)}</p>`;if(!g)return `<p class="l12-hint">${esc(directions(course,row))}</p>`
  return `<section class="l12-guide">${badge('关键位置',SlidersHorizontal)}<div class="l12-stops">${g.stops.map(([pos,title])=>`<button data-stop="${pos}" aria-pressed="${Math.abs(angle-pos)<.00051}">${esc(title||measure(course,row,pos))}</button>`).join('')}</div><p>${esc(g.prompt)}</p></section>`
 }
 function inquiry(){if(proof)return proof.panel()+sampleList();return `${meta()}<h2>${esc(row[1])}</h2><div class="l12-task">${badge(course.mode==='story'?'读图任务':'动手试试',Microscope)}<p>${esc(row[2])}</p></div>
  ${models[course.id]&&!glFail&&!station?`<div class="l12-views"><span>视角</span>${[['home','初始'],['front','正视'],['side','侧视'],['top','俯视']].map(([key,label])=>`<button data-align="${key}">${label}</button>`).join('')}</div>`:''}${labGuide()}${sampleList()}`}
 function theory(){const g=chapter.guide,sentences=row[3].split(/(?<=。)/u).filter(Boolean)
  return `${badge('观察与解释',Lightbulb)}<h2>${esc(row[1])}</h2><div class="l12-copy">${sentences.map((s,j)=>`<p ${j===sentences.length-1?'class="key"':''}>${esc(s)}</p>`).join('')}</div>${g?`<section class="l12-why">${badge('推理过程',PenTool)}<p>${esc(g.reason)}</p></section><section class="l12-caution">${badge('容易混淆',Flag)}<p>${esc(g.caution)}</p></section>`:''}${sampleList()}`}
 function storyPanel(vocab){const parts=piecesFor(row),step=selectIndex(angle),[en,zh,word,hint]=parts[step]
  if(vocab)return `${badge('词组回看',BookOpenText)}<h2>${esc(row[1])}</h2><div class="l12-words">${parts.map(([en1,zh1,w,h],j)=>`<button data-value="${j/2}" aria-pressed="${j===step}"><b lang="en">${esc(w)}</b><small>${esc(h)}</small>${glyph(ChevronRight,16)}</button>`).join('')}</div><p class="l12-prose" lang="en">${highlight(en,word)}</p><p class="l12-zh">${esc(zh)}</p>`
  if(reader)return `<div class="l12-eyebrow r12-eyebrow">${glyph(BookOpenText,17)}第 ${step+1} 段<span>${group.art?.pages?.[step]?.audio?'离线点读 · 点句跟读':'点击句子听发音'}</span></div>
  <p class="l12-prose" lang="en">${sentences(en).map((sentence,j)=>`<button data-sentence="${j}" title="听这一句">${highlight(sentence,word)}</button>`).join(' ')}</p>
  ${translation?`<p class="l12-zh">${esc(zh)}</p>`:''}
  <div class="r12-key"><button data-story="word" title="听重点词句" aria-label="听重点词句">${glyph(Volume2)}</button><button data-act="gloss" class="l12-gloss" aria-expanded="${activeWord}"><strong lang="en">${esc(word)}</strong><span>${activeWord?esc(hint):'查看词义'}</span>${glyph(ChevronRight,15)}</button></div>
  <p class="l12-hint">${esc(row[2])}</p>`
  return `<div class="l12-eyebrow">${glyph(BookOpenText,17)}第 ${step+1} / 3 段</div><p class="l12-prose" lang="en">${highlight(en,word)}</p>${translation?`<p class="l12-zh">${esc(zh)}</p>`:''}
    <button data-act="gloss" class="l12-gloss" aria-expanded="${activeWord}"><strong lang="en">${esc(word)}</strong><span>${activeWord?esc(hint):'查看词义'}</span>${glyph(ChevronRight,15)}</button><p class="l12-hint">${esc(row[2])}</p>`
 }
 function quiz(){const answered=record.chosen!=null,correct=record.correct,order=record.order||orderFor(course.id,record.attempts)
  return `${badge('随堂检验',ClipboardCheck)}<h2 ${course.mode==='read'?'lang="en"':''}>${esc(row[4])}</h2><div class="l12-options">${order.map((v,j)=>`<button data-answer="${v}" class="${answered?(v===0?'yes':v===record.chosen?'no':''):''}" ${answered?'disabled':''}><i>${'ABC'[j]}</i><span>${esc(row[5+v])}</span>${answered&&v===0?glyph(Check,19):''}</button>`).join('')}</div>${answered?`<div role="status" class="l12-solution ${correct?'ok':'fix'}"><b>${correct?'回答正确':'再看一看证据'}</b><p>${esc(row[3])}</p></div>`:'<p class="l12-hint">选择一项后查看解析。</p>'}`
 }
 const wordLog=()=>{const words=[];for(const [k,indices] of Object.entries(record.pictures||{}))for(const i of indices){const spot=group.art?.pages?.[k]?.spots?.[i];if(spot)words.push(spot[0]+'　'+spot[1])}return [...new Set(words)]}
 function notes(){const words=wordLog(),successes=Object.keys(record.circuits||{});return `${successes.length?`<p class="wlab-solved">${glyph(Check,16)} 已完成接线练习 · ${successes.map(esc).join('、')}</p>`:''}${record.measurement?`<section class="mg-log">${badge('读数练习',ClipboardCheck)}<p>完成 ${record.measurement.total} 题，独立一次答对 ${record.measurement.first} 题</p><small>${esc(record.measurement.last??'')}</small></section>`:''}${reader&&words.length?`<section class="r12-log">${badge('点读词汇',BookOpenText)}<p>${words.map(esc).join(' · ')}</p><small>听音找物已完成 ${Object.keys(record.listening||{}).length} / 3 段</small></section>`:''}${badge('课堂笔记',NotebookPen)}<h2>留下你的发现</h2><textarea maxlength="2400" aria-label="本课笔记" rows="6" placeholder="我观察到……\n我还想验证……">${esc(record.note||'')}</textarea><p class="l12-hint">自动保存在本机 · <span data-count>${record.note?.length||0}</span> / 2400</p>${picturesButton()}${sampleList()}`}
 function renderPanel(keepPosition=false){
  const area=q('.l12-scroll'),lang=course.mode==='read',Y=keepPosition?area.scrollTop:0
  all('[data-tab]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tab)))
  area.innerHTML=tab===2?quiz():tab===3?notes():lang?storyPanel(tab===1):tab===0?inquiry():theory()
  station?.panel(tab,showPanel)
  if(station){const dock=q('.w12-landmarks');dock.innerHTML=showPanel||!record.samples.length?'':`<span>已记录</span>${record.samples.map((s,i)=>`<button data-recall="${i}" title="${esc(sampleCaption(s))}" aria-label="回看第 ${i+1} 组，${esc(sampleCaption(s))}"><i>${i+1}</i><span>${esc(s.span?`${s.span} V 档 · ${Math.round(100*s.value)} 格`:Number.isFinite(s.time)?seconds(s.time):measure(course,row,s.value))}</span></button>`).join('')}<button data-act="ledger">全部记录${glyph(ChevronRight,13)}</button>`
    if(!showPanel)for(const button of all('.l12-aside [data-recall]'))button.removeAttribute('data-recall')
  }
  stops=all('[data-stop]');promptBox=area.querySelector('.l12-prompt');syncPrompt()
  if(keepPosition||area.scrollTop)area.scrollTop=Y
  proof?.sync(angle)
  const lastInSeries=series.indexOf(course)===series.length-1,done=record.chosen!=null
  let main=tab===0?(lang&&selectIndex(angle)<2?['advance','读下一段']:['explain',lang?'回顾词句':'查看讲解']):tab===1?['quiz','试一试']:tab===3?['export','导出笔记与观察']:!done?['ask','回看课文']:!record.correct?['retry','再答一次']:lastInSeries?['close','返回课程']:['next','下一课']
  if(proof&&tab===0)main=proof.last?['explain','回顾解法']:['nextReason','下一步']
  const aux=proof&&tab===0&&proof.step>0?tool('prevReason',ChevronLeft,'上一步',true):tab===2&&done?(record.correct?tool('retry',RotateCcw,'重做',true):tool('explain',BookOpen,'讲解',true)):tab===0?tool('quiz',ClipboardCheck,'小测',true):tool('ask',ArrowLeft,lang?'精读':'再观察',true)
  q('.l12-footer').innerHTML=`${tab===2&&!done?'':aux}<button class="l12-cta" data-act="${main[0]}">${main[1]}${glyph(tab===3?Download:ArrowRight,17)}</button>`
 }
 function changeTab(v){if(tween)pause();showPanel=true;tab=v;renderPanel();sync()}
 function answer(chosen){if(record.chosen!=null)return;record.order=orderFor(course.id,record.attempts);record.chosen=chosen;record.correct=chosen===0;record.attempts+=1;record.checkedAt=Date.now();update();renderPanel(true);sync();q('.l12-solution')?.scrollIntoView({block:'nearest'})}
 function take(){pause();draw();const caption=introCue(course,row,angle)+(trial?' · '+seconds(phase):'');record.samples=takeReading(record.samples,angle,reading,caption,gauge?.range,trial?phase:undefined);update();if(tab!==3)tab=0;showPanel=false;renderPanel(true);if(!station)inform('已保存观察，可在笔记里回看。')}
 function exportNotes(){const lines=[course.title,`${course.subject} · ${course.book}`,row[1],'',...(record.circuits?['已完成接线练习 · '+Object.keys(record.circuits).join('、')]:[]),...(record.measurement?[`读数练习完成 ${record.measurement.total} 题，独立一次答对 ${record.measurement.first} 题`,record.measurement.last]:[]),record.note||'尚未记录文字笔记','',...(course.mode==='read'&&record.sequenceDone===true?['已完成三幕听故事排图']:[]),...wordLog(),...record.samples.map((x,j)=>`${j+1}. ${x.caption??''}　${x.reading}`)];downloadText(lines.join('\n'),course.title+'-观察笔记.txt','text/plain;charset=utf-8')}
 function image(){try{const a=document.createElement('a');a.href=capture();a.download=course.title+'-课堂画面.png';a.click()}catch{inform('此设备无法保存画面，可以使用系统截屏。')}}
 function jump(delta){const next=series[series.indexOf(course)+delta];if(next)open(next,series,undefined,null,fieldSeries)}
 function changeReason(k){
  if(!proof)return
  pause();proof.select(k);renderPanel();sync();update();showBoard()
  const variant=renderer?.variant
  if(variant?.stepValue&&variant.value!==variant.stepValue(k)){
   if(view==='3d')transformModel(variant.stepValue(k))
   else{variant.value=variant.stepValue(k);q('[data-act=transformModel]').textContent=variant.labels[variant.value]}
  }
 }
 function showBoard(){if(station||window.innerWidth>900)return;const box=q('.l12-content');if(box.scrollTop>45)box.scrollTop=0}
 function showMove(){
  if(!proof)return;pause();showBoard();const end=proof.target,from=Math.abs(end-angle)<.00051?(Math.abs(proof.previous-end)<.00051?(end>.5?0:1):proof.previous):angle
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){angle=end;sync();update();return}
  const time=performance.now(),duration=850+Math.abs(end-from)*930
  function move(now){const v=clamp((now-time)/duration);angle=snapTo(course,from+(end-from)*v*v*(3-2*v));phase=v;sync();if(v<1)tween=requestAnimationFrame(move);else{tween=0;angle=end;sync();update()}}
  tween=requestAnimationFrame(move)
 }
 // Model-only animation leaves the lesson parameter, observations and solved
 // stops alone. Navigation, manual input and visibility changes cancel this tween.
 function transformModel(destination){
  const state=renderer?.variant,button=q('[data-act=transformModel]')
  if(!state||!button||view!=='3d')return
  pause();const first=state.value,target=destination??1-Math.round(first),start=performance.now()
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1700*Math.abs(target-first)
  function move(now){
   const u=duration?clamp((now-start)/duration):1
   state.value=u===1?target:first+(target-first)*u*u*(3-2*u)
   const label=state.labels[Math.round(state.value)]
   if(button.textContent!==label)button.textContent=label
   if(u===1)finishShape=null
   draw();tween=u===1?0:requestAnimationFrame(move)
  }
  finishShape=()=>{state.value=target;button.textContent=state.labels[target];draw()}
  move(start)
 }
 function stopExercise(){
  if(!wiring)return
  podium.board.close(false);wiring.dispose();wiring=null;podium.board.sync()
  renderer?.resize();sync();teachingChanged(d);q('[data-act=wire]')?.focus({preventScroll:true})
 }
 function startExercise(){
  if(!renderer?.wiring||wiring||view!=='3d')return
  if(compare)freeze();pause();if(showPanel)actions.hidePanel()
  d.classList.remove('pd-precision');podium.board.close(false);podium.changeDiagram(false)
  renderer.reset();wiring=exercise(d,renderer.wiring,course,angle,(name,assisted)=>{record.circuits={...record.circuits,[name]:{at:Date.now(),revised:assisted}};update()},()=>{renderer.resize();draw()},stopExercise)
  podium.board.sync();sync();teachingChanged(d);q('[data-connect=hint]')?.focus({preventScroll:true})
 }
 function inspectDetail(on){
  macro=on;renderer?.setLens(on);d.classList.toggle('mg-detail',on)
  const btn=q('[data-act=macro]');btn.innerHTML=on?glyph(Box,16)+'完整装置':glyph(Scan,16)+(course.id==='physics-79'?'曲线特写':'触点特写');btn.setAttribute('aria-pressed',String(on));renderer?.resize();draw()
 }
 function expedition(){
  const index=stationFor(course.id),key=nonce
  if(index<1)return
  suspend()
  podium.board.close(false)
  loupe?.close(false)
  enterStation(index,{t:angle,phase,apply(t,time,next){
   if(key!==nonce||!d.open)return
   if(next==='flat')changeView('flat')
   setValue(t,time)
   q('[data-act=expedition]')?.focus({preventScroll:true})
  }})
 }
 const actions={expedition,listen,transformModel,loupe:()=>{pause();loupe?.toggle()},practice:()=>{if(!course.practice)return;pause();stopSpeech();update();showPractice(course,'返回主课')},reverse:()=>setValue(1-angle),macro:()=>inspectDetail(!macro),wire:startExercise,nextReason:()=>changeReason(proof.step+1),prevReason:()=>changeReason(proof.step-1),showMove,ledger:()=>{changeTab(3);const el=q('.l12-scroll');el.scrollTop=el.scrollHeight},hidePanel:()=>{showPanel=false;renderPanel(true)},earlier:()=>setValue(angle-increment(course)),later:()=>setValue(angle+increment(course)),rate:()=>{speed=({1:.5,.5:.25,.25:2,2:1})[speed];q('[data-act=rate]').textContent=speed+'×'},close:()=>close(),reload:()=>open(course,series,undefined,null,fieldSeries),fav:()=>{toggleStar(course.id);q('[data-act=fav]').setAttribute('aria-pressed',String(fav.has(course.id)));inform(fav.has(course.id)?'已加入收藏':'已取消收藏')},image,focus:focusMode,prev:()=>jump(-1),next:()=>jump(1),field:()=>changeView('field'),space:()=>changeView('3d'),flat:()=>{if(tween)pause();changeView('flat')},'zoom-in':()=>renderer?.zoom(1.17),'zoom-out':()=>renderer?.zoom(1/1.17),home:()=>renderer?.reset(),labels:()=>{showLabel=!showLabel;q('[data-act=labels]').innerHTML=glyph(showLabel?Eye:EyeOff);draw()},compare:freeze,play:toggle,reset:()=>setValue(initialFor(course),0),record:take,ask:()=>changeTab(0),explain:()=>changeTab(1),quiz:()=>changeTab(2),export:exportNotes,retry:()=>{delete record.chosen;delete record.order;update();changeTab(2)},advance:()=>setValue(angle+.5),translate:()=>{translation=!translation;reader?.follow.translated(translation);q('[data-act=translate]').setAttribute('aria-pressed',String(translation));changeTab(0)},gloss:()=>{activeWord=!activeWord;renderPanel(true)},speak:()=>voice.active?stopSpeech():speak(),slow:()=>{voiceSlow=!voiceSlow;q('[data-act=slow]').setAttribute('aria-pressed',String(voiceSlow));if(voice.active)speak(voice.active.text,voice.active.source)}}
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const x=b.dataset
  if(x.podium==='poe')gauge?.closeSteps()
  if(guide?.click(b))return
  if(x.podium==='guide')return startGuide()
  if(section?.click(b))return
  if(x.podium==='section')return startSection()
  if(pair?.click(x.podium))return
  if(x.podium==='poe')return requestAssistant('poe')
  if(x.podium==='pair')return startPair()
  if(x.podium==='reveal'||x.podium==='pair-reveal')return seeThrough(!reveal)
  if(x.podium==='locate'){
   if(!showLabel)actions.labels()
   const label=renderer?.nextTag?.();if(label)inform('标注 · '+label);return
  }
  if(wiring&&(x.tab!=null||['flat','space','record','play','compare'].includes(x.act)))stopExercise()
  if(macro&&['flat','home'].includes(x.act))inspectDetail(false)
  if(gauge?.click(b)||reader?.click(b)||podium?.click(b))return
  if(reader&&x.story==='photo'){podium.board.close(false);draw();podium.board.sync();teachingChanged(d);return}
  if(x.jog!=null)return setValue(angle+Number(x.jog)*increment(course));if(x.reason!=null)return changeReason(+x.reason);if(x.act)return actions[x.act]?.();if(x.align){if(view!=='3d')actions.space();if(x.align==='home')renderer?.reset();else renderer?.align(x.align);return}if(x.stop!=null){setValue(+x.stop);if(window.innerWidth<=900&&q('.l12-playground').getBoundingClientRect().bottom<100)q('.l12-stage-tools').scrollIntoView({block:'start'});return}if(x.tab!=null)return station&&showPanel&&+x.tab===tab?actions.hidePanel():changeTab(+x.tab);if(x.value!=null)return setValue(+x.value);if(x.answer!=null)return answer(+x.answer)
  if(x.recall!=null){gauge?.setRange(record.samples[+x.recall].span||10);setValue(record.samples[+x.recall].value,record.samples[+x.recall].time??0);if(station)actions.hidePanel();return}if(x.drop!=null){record.samples.splice(+x.drop,1);update();renderPanel(true)}
 })
 d.addEventListener('input',e=>{if(e.target.matches('.l12-axis input[type=range]'))setValue(+e.target.value/1000);if(e.target.matches('.l12-scroll textarea')){record.note=e.target.value;q('[data-count]').textContent=record.note.length;autoSave()}})
 d.addEventListener('keydown',e=>{if(e.isComposing||!row||e.metaKey||e.ctrlKey||e.altKey)return
  if(gauge?.exam){if(e.key==='Enter'&&e.target.matches('.mg-test input')){e.preventDefault();gauge.submit()}return}
  if(e.target.matches('.l12-axis input[type=range]')&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();setValue(angle+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*increment(course)*(e.shiftKey?5:1));return
  }
  if(e.target.closest('input,textarea,select,[contenteditable]'))return
  if(e.key.toLowerCase()==='f'&&!e.repeat){e.preventDefault();focusMode();return}
  if(guide){if(!e.defaultPrevented&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();guide.shift(e.key==='ArrowLeft'?-1:1)}return}
  if(section){if(!e.defaultPrevented&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();section.nudge(e.key==='ArrowLeft'?-.01:.01)}return}
  if(pair){if(e.key===' '&&!e.target.closest('button')){e.preventDefault();pair.toggle()}return}
  if(e.key===' '&&q('[data-act=play]')&&!e.target.closest('button')){e.preventDefault();toggle()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(e.target.closest('.l12-model'))return;const dir=e.key==='ArrowRight'?1:-1,count=all('.l12-parts [data-value]').length;e.preventDefault();setValue(angle+dir*(count>1?1/(count-1):e.shiftKey?increment(course)*5:increment(course)))}
 })
 function suspend(){if(!row)return;pause();stopSpeech();pair?.stop()}
 function prepareTeaching(){
  suspend();reader?.prepare();podium.board.close(false);if(pair)endPair();if(compare)freeze()
  gauge?.closeSteps();if(gauge?.exam)gauge.finish();if(wiring)stopExercise();if(macro)inspectDetail(false)
  loupe?.close(false);podium.changeDiagram(false);if(showPanel)actions.hidePanel()
 }
 function demonstrate(spec){
  if(guide)endGuide(false)
  const previous={angle,phase},token=nonce,from=spec.demo?.from??0,to=spec.demo?.to??1
  const story=course.mode==='story',book=course.mode==='read',levels=book?3:story?controls.choices.length:0
  prepareTeaching();podium.focus(true)
  // Advance the original rig and the original readout together. Time-based
  // trials spend the final portion running at the selected experimental state.
  const timeDriven=!!trial,drive=!!renderer?.clock&&view==='3d'
  let lastValue=-1
  function step(f){
   if(token!==nonce)return
   const u=(timeDriven||drive)?Math.min(1,f/.32):f
   const v=from+(to-from)*u
   const next=levels>1?Math.round(v*(levels-1))/(levels-1):snapTo(course,v)
   if(next!==lastValue){angle=next;lastValue=next;if(timeDriven)trial=group.draw.trial(course.index,angle)}
   phase=timeDriven?Math.max(0,(f-.32)/.68)*trial.duration:drive?f*4:f
   sync()
  }
  return {ms:timeDriven?3800:book?4200:3100,step,end(ok){
   if(token!==nonce)return
   if(!ok)setValue(previous.angle,previous.phase)
   else if(book)setValue(to)
   else{proof?.sync(angle,true);sync();autoSave()}
  }}
 }
 function source(){
  if(!row||!group||!podium||!d.open)return null
  if(wiring)return {title:course.title,pause:suspend}
  const token=nonce
  const step={kind:'lesson',id:course.id,value:angle,view,label:measure(course,row,angle),...(trial?{time:phase}:{}),...(reveal?{reveal:true}:{})}
  if(view==='field'){step.fieldMode=fieldIndex;if(!showLabel)step.labels=false}
  if(renderer&&view==='3d'&&!guide&&!section&&!gauge?.detail){step.camera=renderer.cameraPose;if(!showLabel)step.labels=false}
  if(gauge?.range)step.meterRange=gauge.range
  if(pair){
   const active=pair,config=active.state()
   step.pair=config;step.label=`A ${measure(course,row,config.a)} · B ${measure(course,row,config.b)}`
   return {title:course.title+' · 双屏对照',step,question:active.question(),pause:suspend,
    prepare(){suspend();podium.board.close(false)},observe:active.demonstrate,
    valid:()=>token===nonce&&d.open&&pair===active,runLabel:'同步运行两组验证'}
  }
  if(gauge?.steps)step.showMethod=true
  if(guide){step.guideIndex=guide.index;step.label=guide.label}
  if(reader?.follow.mode)step.readingMode=reader.follow.mode
  if(reader?.picture)step.picture=reader.picture
  if(section){
   const saved=section
   return {title:section.name,question:section.question,step:{...step,label:section.label(),slice:section.slice},pause:suspend,prepare:prepareTeaching,observe:section.demonstrate,
    valid:()=>token===nonce&&d.open&&section===saved,runLabel:view==='3d'?'运行 3D 截面验证':'运行截面验证'}
  }
  return {title:course.title,question:predictionFor(course.id,row),step,pause:suspend,prepare:prepareTeaching,observe:demonstrate,
   valid:()=>token===nonce&&d.open,runLabel:view==='field'?'运行实景验证':view==='3d'?'运行 3D 实验验证':course.mode==='read'?'回看绘本验证':'运行演示验证'}
 }
 teachingSource(d,source)
 async function present(item,step){
  await open(item,[item],step.value??initialFor(item),step)
  if(course!==item||!row||!podium||!d.open)throw Error('课程未能打开，请检查课单')
  if(step.reveal)seeThrough(true)
  if(step.pair)startPair(step.pair)
  if(step.guideIndex!=null)startGuide(step.guideIndex);if(step.slice)startSection(step.slice);if(step.readingMode)reader?.follow.open(step.readingMode);if(step.showMethod)gauge?.openSteps();return d
 }
 async function quick(item,mode){
  const opened=await present(item,{value:mode==='compare'?0:undefined})
  if(opened!==d||course!==item)return
  if(mode==='compare')startPair()
  if(mode==='predict')requestAssistant('poe')
 }
 return {open,close,suspend,present,quick}
}

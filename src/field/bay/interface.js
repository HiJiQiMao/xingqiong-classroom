import {createElement,Play,Pause,ArrowLeft,ChevronRight,ChevronLeft,ChevronDown,Plus,Minus,Maximize,Minimize,RotateCcw,Scan,Route,Layers,Waves,Move3d,BookOpen,PanelRightClose,PanelRightOpen,Gauge,Check,LayoutGrid,Target,X} from 'lucide'
import {challenges,modeHint} from './challenges.js'
import {subjectAt} from './directory.js'
import {choices} from './quality.js'
import {sites} from './course.js'
import {guidance,interaction,mainReading,graph,renderGraph,controlValue} from './readings.js'
import {itinerary,fullDuration} from './motion.js'
import './style.css'
const glyph=(s,size=18)=>createElement(s,{width:size,height:size,'stroke-width':1.88,'aria-hidden':true}).outerHTML
const action=(key,icon,title,visible=false)=>`<button type="button" data-bay-act="${key}" title="${title}" aria-label="${title}">${glyph(icon)}${visible?'<span>'+title+'</span>':''}</button>`
export function surfaceUI(parent){
 const dialog=document.createElement('dialog');dialog.className='bay';dialog.id='xq-bay'
 dialog.setAttribute('aria-label','3D 科考站 · 实时三维实验')
 dialog.innerHTML=`<div class="bay-screen" role="group" tabindex="0" aria-label="三维科考站。拖动旋转，滚轮或双指缩放，方向键切换站点。"></div>
 <aside class="bay-focus" aria-label="场景观察点" hidden></aside>
 <div class="bay-spots">${sites.slice(1,8).map((site,j)=>`<button type="button" data-bay-pin="${j+1}" hidden><i>0${j+1}</i><span>${site.tag}</span></button>`).join('')}</div>
 <header class="bay-header">
  <div class="bay-wordmark">${action('exit',ArrowLeft,'返回课堂',true)}${action('base',Route,'返回基地',true)}<b></b><div>${glyph(Waves,23)}<strong>海湾科考站</strong></div></div>
  <div class="bay-head-tools"><button type="button" data-bay-act="quality" title="画质设置" aria-label="画质设置，自动" aria-expanded="false" aria-controls="bay-quality">${glyph(Gauge)}<span>自动</span></button>${action('reset',RotateCcw,'复位镜头')}${action('panels',PanelRightClose,'隐藏面板')}${action('motion',Pause,'暂停环境动画')}${action('fullscreen',Maximize,'全屏')}${action('clean',Scan,'纯净画面')}</div>
 </header>
 <section class="bay-quality" id="bay-quality" aria-label="三维画质" hidden>
  <div><b>三维画质</b><span class="bay-level"></span></div>
  ${choices.map(({id,name,note})=>`<button type="button" data-quality="${id}" aria-pressed="false"><b>${name}</b><small>${note}</small>${glyph(Check,18)}</button>`).join('')}
  <div class="bay-quality-actions"><span class="bay-rate"></span><button type="button" data-bay-act="calibrate">${glyph(RotateCcw,15)}重新检测</button></div>
 </section>
 <section class="bay-panel" aria-label="实验操作台" hidden></section>
 <div class="bay-zoom">${action('in',Plus,'推近')}${action('out',Minus,'拉远')}</div>
 <div class="bay-home">
  <div class="bay-headline"><div class="bay-code"><i></i>星穹课堂　/　海洋科学</div>
   <strong>海湾科考站</strong><span>展开实验舱，点击标记进入海湾七座实验台。</span></div>
  <div class="bay-gate">${action('reveal',Layers,'展开实验舱',true)}</div>
 </div>
 <div class="bay-helper">${glyph(Move3d,17)}<span></span></div>
 <div class="bay-quest" hidden><div>${glyph(Target)}<b>动手挑战</b>${action('dismiss',X,'关闭挑战')}</div><span role="status"></span></div>
 <div class="bay-tour">
   ${action('directory',LayoutGrid,'站点目录',true)}
   ${action('challenge',Target,'动手挑战',true)}
   <button type="button" data-bay-act="tour"></button>
   <div class="bay-turns">${action('prev',ChevronLeft,'上一个站点')}${action('next',ChevronRight,'下一个站点')}</div>
   <div class="bay-progress"><i></i></div>
 </div>
 <div class="bay-caption" role="status"></div>
 <div class="bay-loading" role="status"><div>${glyph(Waves,50)}<strong>3D 科考站</strong><span>正在搭建三维场景</span><div></div></div></div>
 <div class="bay-error" hidden><strong>使用互动图解继续上课</strong><p>当前无法显示三维场景。选一节课，仍可调整参数、观察读数和做批注。</p>
 <label for="bay-alternative">选择课程</label>
 <select id="bay-alternative">${sites.slice(1).map((s,i)=>`<option value="${i+1}">${s.tag}　${s.name}</option>`).join('')}</select>
 <div>${action('exit',ArrowLeft,'返回课堂',true)}${action('diagram',BookOpen,'打开课程图解',true)}</div></div>
 ${action('restore',PanelRightOpen,'显示控制',true)}`
 parent.append(dialog)
 const q=s=>dialog.querySelector(s)
 const screen=q('.bay-screen'),panel=q('.bay-panel'),quest=q('.bay-quest')
 const spots=[...dialog.querySelectorAll('[data-bay-pin]')],focus=q('.bay-focus')
 const control=id=>q('[data-bay-act="'+id+'"]')
 const replace=(key,symbol,name,visible=false)=>{
  const el=control(key)
  if(!el||el.title===name)return
  el.title=name;el.setAttribute('aria-label',name);el.innerHTML=glyph(symbol)+(visible?'<span>'+name+'</span>':'')
 }
 let nodes=null,last='',reading='',lastTour=0,timeout=0,lastMode=-1
 function openSite(i,returning=false){
  const spec=sites[i]
  last=reading='';lastMode=-1;dialog.dataset.site=i
  q('.bay-wordmark strong').textContent=i?subjectAt(i)+' · '+spec.tag:'海湾科考站'
  focus.hidden=true
  const targets={12:['燃烧室','曲柄连杆'],13:['跟随水汽','俯瞰河谷'],14:['对比液面','电极气泡']}
  focus.innerHTML=(targets[i]||[]).map((label,k)=>`<button type="button" data-observe="${k+1}" aria-label="近看${label}"><span>${label}</span><i></i></button>`).join('')
  control('challenge').hidden=!i
  setChallenge(0)
  q('.bay-helper span').textContent=i?interaction[i]:guidance[0]
  panel.hidden=!i
  q('.bay-home').hidden=!!i
  panel.replaceChildren();nodes=null
  if(!i)return
  panel.innerHTML=`<div class="bay-station"><b>${String(i).padStart(2,'0')}</b><span>${spec.english}</span><em>${spec.name}</em>${action('fold',ChevronDown,'折叠实验面板')}</div>
   <h2>${spec.name}</h2>
   <div class="bay-buttons" role="group" aria-label="镜头视角">${spec.modes.map((m,j)=>`<button data-bay-mode="${j}" type="button">${m}</button>`).join('')}</div>
   <div class="bay-data"><strong></strong><small></small><span></span></div>
   <div class="bay-below">
    <div class="bay-setting"><label for="bay-value">${spec.action}</label><output for="bay-value"></output></div>
    <input type="range" id="bay-value" min="${spec.min||0}" max="${spec.max}" step="${spec.step}" value="${controlValue(i,spec.t)}">
    <div class="bay-stops">${spec.stops.map(([m,v])=>`<button data-bay-stop="${v}" type="button">${m}</button>`).join('')}</div>
    ${i===12?'<div class="bay-parts" hidden><div class="bay-setting"><label for="bay-spread">拆解程度</label><output for="bay-spread"></output></div><input type="range" id="bay-spread" min="0" max="100" step="1" value="100"></div>':''}
    <div class="bay-trend"><div><b></b><span></span></div><canvas width="576" height="201" aria-label="同步读数曲线" role="img"></canvas></div>
    <p>${guidance[i]}</p>
    <div class="bay-tools">${action('run',Play,i===1?'释放 1 秒':'运行演示',true)}${action('study',BookOpen,returning?'带回参数':'进入本课',true)}</div>
   </div>`
  nodes={parts:q('.bay-parts'),separation:q('#bay-spread'),ratio:q('.bay-parts output'),trend:q('.bay-trend'),hasChart:!matchMedia('(orientation:portrait),(max-width:669px)').matches,slider:q('#bay-value'),output:q('.bay-setting output'),value:q('.bay-data strong'),meta:q('.bay-data span'),hint:q('.bay-data small'),
   chart:q('.bay-trend canvas'),title:q('.bay-trend b'),legend:q('.bay-trend span'),modes:[...panel.querySelectorAll('[data-bay-mode]')],presets:[...panel.querySelectorAll('[data-bay-stop]')]}
 }
 function setChallenge(i){
  quest.hidden=!i;control('challenge').setAttribute('aria-pressed',String(!!i))
  dialog.classList.toggle('bay-task',!!i)
  if(i){
   quest.classList.remove('bay-solved');quest.querySelector('b').textContent='动手挑战'
   quest.querySelector('span').textContent=challenges[i][2]
  }
 }
 function sync(i,frame,art,options){
  const {tour,play,reveal,paused,concealed}=options
  const key=[i,tour,play,reveal,paused,concealed].join('|')
  if(key!==last){
   last=key;dialog.classList.toggle('bay-touring',tour)
   dialog.classList.toggle('bay-revealed',reveal)
   dialog.classList.toggle('bay-concealed',concealed)
   replace('tour',tour?Pause:Route,tour?'停止巡航':i>=12?'精选巡航':i>=8?'四站巡航':'自动巡航',true)
   replace('reveal',Layers,reveal?'收起实验舱':'展开实验舱',true)
   replace('panels',concealed?PanelRightOpen:PanelRightClose,concealed?'显示面板':'隐藏面板')
   replace('motion',paused?Play:Pause,paused?'继续环境动画':'暂停环境动画')
   if(i)replace('run',play?Pause:Play,play?'暂停演示':i===1?'释放 1 秒':'运行演示',true)
  }
  if(!i||!nodes)return
  const {t,phase,mode}=frame
  const split=i===12&&mode===3
  const ratio=split?Math.round(100*(frame.spread??1)):0
  const seq=i+'|'+t+'|'+Math.round(phase*100)+'|'+mode+'|'+ratio
  if(!quest.hidden&&!quest.classList.contains('bay-solved')&&challenges[i][3](frame)){
   quest.classList.add('bay-solved');quest.querySelector('b').textContent='挑战完成'
   quest.querySelector('span').textContent=challenges[i][4]
  }
  if(seq===reading)return
  reading=seq
  const value=controlValue(i,t),spec=sites[i]
  const [main,meta,hint]=mainReading(i,frame)
  const text=(el,str)=>{if(el.textContent!==str)el.textContent=str}
  text(nodes.value,main);text(nodes.meta,meta);text(nodes.hint,hint)
  if(Number(nodes.slider.value)!==value)nodes.slider.value=value
  nodes.slider.style.setProperty('--pct',100*t+'%')
  text(nodes.output,value+' '+spec.unit)
  if(i===14&&mode===3){
   text(nodes.value,t<.2?'2 H₂O':t<.8?'原子重组':'2 H₂ + O₂')
   text(nodes.meta,'氢原子 4 个　氧原子 2 个');text(nodes.hint,'数量守恒')
  }
  if(nodes.parts){
   if(mode!==lastMode){
    nodes.parts.hidden=!split;nodes.trend.hidden=split
    if(!split)nodes.hasChart=!!nodes.chart.offsetWidth
   }
   if(split){
    nodes.separation.value=String(ratio)
    nodes.separation.style.setProperty('--pct',ratio+'%')
    text(nodes.ratio,ratio+'%')
   }
  }
  if(mode!==lastMode){
   lastMode=mode
   for(const [j,button] of nodes.modes.entries())button.setAttribute('aria-pressed',String(j===mode))
   q('.bay-helper span').textContent=modeHint(i,mode)||interaction[i]
   const note=i===12?[
    '曲轴转两圈完成四个冲程。比较吸气和做功时的活塞运动与气门开合。',
    '把曲轴转到 360° 附近，观察火花塞点火。两气门关闭时，高温燃气推动活塞下行。',
    '拖动曲柄销绕轴转动。连杆把活塞的往复运动转化为曲轴的转动。',
    '在模型中央左右拖动，比较缸体、活塞、连杆与曲轴的安装位置。'
   ]:i===13?[
    '金色标记代表水的去向。海水蒸发后随风越过山脊，降到陆地，最后汇流入海。',
    '左右拖动，跟随标记从海面升到云层。标记指示水的路径，水汽本身看不见。',
    '顺着谷地向下游看，山坡上的径流汇入河道，河流又把水送回大海。'
   ]:i===14?[
    '从零刻度读起。比较同温同压下两管收集的气体体积，注意两边液面下降的距离。',
    '两管内径相同。比较相同起点下的两段气柱长度，读出氢气和氧气的体积比。',
    '观察负极附近的气泡。氢气在负极产生，氧气在正极产生。气泡个数仅作示意。',
    '白球代表氢原子，红球代表氧原子。观察原子重新组合。此为原子守恒示意，不代表实际反应路径。'
   ]:null
   if(note)q('.bay-below>p').textContent=note[mode]
  }
  for(const button of nodes.presets){
   const pressed=String(Math.abs(+button.dataset.bayStop-t)<1e-5)
   if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed)
  }
  if(!nodes.hasChart||split)return
  const info=graph(i,frame,art)
  text(nodes.title,info.name);text(nodes.legend,info.value)
  nodes.chart.setAttribute('aria-label',info.name+'，'+main+'，'+meta)
  renderGraph(nodes.chart,info)
 }
 const meter=q('.bay-progress i')
 function progress(i,t,start=0){
  const skipped=itinerary.slice(0,start).reduce((a,b)=>a+b,0)
  const duration=start===8?itinerary.slice(8,12).reduce((a,b)=>a+b,0):fullDuration-skipped
  const part=(itinerary.slice(start,i).reduce((a,b)=>a+b,0)+t)/duration
  const percent=Math.round(part*1000)
  if(percent!==lastTour)meter.style.transform='scaleX('+part+')'
  lastTour=percent
 }
 function caption(text){
  const el=q('.bay-caption')
  el.textContent=text;el.classList.add('bay-message')
  clearTimeout(timeout);timeout=setTimeout(()=>el.classList.remove('bay-message'),2100)
 }
 const qualityPanel=q('#bay-quality'),qualityButton=control('quality')
 const qualityItems=[...qualityPanel.querySelectorAll('[data-quality]')]
 const levelText=q('.bay-level'),rate=q('.bay-rate')
 let displayed=''
 function toggleQuality(on,focus=true){
  qualityPanel.hidden=!on
  qualityButton.setAttribute('aria-expanded',String(on))
  if(focus)(on?qualityPanel.querySelector('[aria-pressed=true]'):qualityButton)?.focus({preventScroll:true})
 }
 function showQuality(budget,announce=false){
  const {mode,level,fps,calibrated}=budget,auto=mode==='auto'
  const current=choices.find(c=>c.id===mode),name=choices[level+1].name
  const stamp=[mode,level,auto&&calibrated,auto&&fps].join('/')
  if(stamp!==displayed){
   displayed=stamp
   dialog.dataset.detail=String(level)
   dialog.dataset.quality=mode
   qualityButton.querySelector('span').textContent=current.name
   qualityButton.title='三维画质 · '+(auto?'自动 / ':'')+name
   qualityButton.setAttribute('aria-label',qualityButton.title)
   for(const b of qualityItems)b.setAttribute('aria-pressed',String(b.dataset.quality===mode))
   levelText.textContent=auto?'当前 · '+name:'手动选择'
   rate.textContent=auto?(fps?'近期约 '+fps+' 帧/秒':calibrated?'已沿用本机设置':'操作时自动检测'):current.note.split('，')[0]
  }
  if(announce)caption(current.name+' · '+current.note)
 }
 function ready(error=false){
  q('.bay-loading').hidden=true;dialog.dataset.status=error?'failed':'ready'
  if(error){
   dialog.classList.remove('bay-clean')
   q('.bay-error').hidden=false
   q('#bay-alternative').focus({preventScroll:true})
  }
 }
 return {dialog,screen,focus,quest,setChallenge,qualityPanel,toggleQuality,openSite,sync,caption,panel,spots,progress,ready,
  loading(index,n,total){
   q('.bay-loading strong').textContent=index?sites[index].name:'海湾科考站'
   q('.bay-loading span').textContent='正在准备'+(index>=8?sites[index].tag:'海湾')+(total>1?'　'+n+' / '+total:'')
  },
  refresh(){if(nodes){nodes.hasChart=!!nodes.chart.offsetWidth;reading=''}},
  quality:showQuality,
  fullscreen(on){replace('fullscreen',on?Minimize:Maximize,on?'退出全屏':'全屏')},
  dispose(){clearTimeout(timeout);dialog.close();dialog.remove()}}
}

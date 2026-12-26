import {esc} from '../offline.js'
import {icon} from './icons.js'
import {available,callName,changeRoster,changeScore,countdown,restoreClassroom,rosterFrom,timeText} from './classroom.js'
import {teachingAt,currentDialog} from './source.js'
import {predictionGame} from './prediction-ui.js'
import './assistant.css'

const btn=(action,glyph,title,style='')=>`<button type="button" data-sq="${action}" class="${style}">${glyph?icon(glyph):''}<span>${esc(title)}</span></button>`
const compact=(action,glyph,title)=>`<button type="button" data-sq="${action}" title="${esc(title)}" aria-label="${esc(title)}">${icon(glyph)}</button>`
const key='teaching-room-2',timerKey='teaching-timer-2'
const types={roll:'课堂点名',score:'小组记分',timer:'倒计时',search:'搜索课堂',poe:'猜想验证'}
export function classroomAssistant({read,save,openItem,items,onStep,onRunActive,notify}){
  const room=restoreClassroom(read(key,null)),current=()=>room.classes[room.active]
  const commit=()=>{save(key,room);updateEdge()}
  const panel=document.createElement('dialog'),edge=document.createElement('div'),rail=document.createElement('div')
  panel.id='sq-assistant';panel.setAttribute('aria-labelledby','sq-name')
  panel.innerHTML=`<div class="sq-heading"><div><button type="button" data-sq="back" aria-label="返回课堂助手">${icon('earlier',22)}</button><h2 id="sq-name">课堂助手</h2></div><span id="sq-status" role="status" hidden></span>${compact('close','close','关闭')}</div><div class="sq-pages"></div>`
  rail.className='sq-rail';edge.id='sq-edge'
  edge.innerHTML=`<button type="button" data-sq="timer" class="sq-time-pill" hidden></button><button type="button" data-sq="score" class="sq-star-pill" hidden></button><button type="button" class="sq-opener" aria-label="课堂助手" title="课堂助手" data-sq="menu" aria-expanded="false">${icon('school',23)}<span>助手</span></button>`
  rail.hidden=true;edge.prepend(rail);document.body.append(edge,panel)
  const main=panel.querySelector('.sq-pages'),q=s=>main.querySelector(s),pick=s=>edge.querySelector(s),clock=pick('.sq-time-pill'),bar=pick('.sq-star-pill')
  const info=panel.querySelector('#sq-status'),backButton=panel.querySelector('[data-sq=back]')
  const timerInitial=countdown(read(timerKey,null))
  let timer=timerInitial,timerHandle=0,tip=0,active='',origin=null,mounted=null,drawn=null,undo=null
  let pinned=read('teaching-pinned',false)===true,menu=false,showRoster=false,searchItems=null,searchRows=[],selected=0,delay=0
  const activeStage=()=>teachingAt(mounted)
  function message(s){clearTimeout(tip);info.textContent=s;info.hidden=false;tip=setTimeout(()=>info.hidden=true,3500)}
  function attach(){
    if(panel.open||poe.observing)return
    const top=currentDialog(),root=top||document.fullscreenElement||document.body
    // Keep the aid out of file confirmations, answers, print previews and forms.
    const allowed=!top||['lesson12','studio','practicum','orbit-practice','folio','explore','sq-paper'].includes(top.id)
    edge.hidden=!allowed
    if(!allowed)return
    if(mounted!==root||!edge.isConnected){
      closeMenu();mounted=root;root.append(edge)
    }
    edge.classList.toggle('sq-desk',!top&&document.body.classList.contains('desktop10-open'))
    edge.classList.toggle('sq-during',!!top)
  }
  const observer=new MutationObserver(()=>{attach();if(poe.observing&&mounted?.tagName==='DIALOG'&&!mounted.open)poe.cancel()})
  observer.observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']})
  document.addEventListener('fullscreenchange',attach)
  document.addEventListener('orbit-stage',attach)
  document.addEventListener('orbit-nav',attach)
  function updateEdge(){
    const c=current(),n=Math.max(2,room.groups)
    bar.hidden=!pinned;bar.setAttribute('aria-label','小组记分')
    if(pinned)bar.innerHTML=c.points.slice(0,n).map((v,i)=>`<b style="--team:var(--sq-t${i})">${esc(c.groups[i])} ${v}</b>`).join('')
  }
  function closeMenu(){menu=false;rail.hidden=true;pick('.sq-opener').setAttribute('aria-expanded','false')}
  function openMenu(){
    if(menu)return closeMenu()
    const source=activeStage()
    rail.innerHTML=`<div class="sq-mini-title">课堂助手 ${compact('flip','swap','移到另一侧')}</div>
      ${source?.question?btn('poe','idea','猜想验证','sq-activity-link'):''}
      ${btn('roll','people','课堂点名')}${btn('score','score','小组记分')}${btn('timer','timer','倒计时')}${btn('search','search','搜索课堂')}
      ${onStep&&!onRunActive?.()&&source?.step?btn('addStep','addStep','加入串讲'):''}`
    menu=true;rail.hidden=false;pick('.sq-opener').setAttribute('aria-expanded','true')
    rail.querySelector('[data-sq]:not([data-sq=flip])')?.focus({preventScroll:true})
  }
  function open(title,id){
    clearTimeout(delay);delay=0;clearTimeout(tip);info.hidden=true;active=id;closeMenu()
    if(!panel.open){origin=document.activeElement;panel.showModal()}
    panel.dataset.screen=id;panel.querySelector('#sq-name').textContent=title
    backButton.hidden=id==='search';main.replaceChildren();main.scrollTop=0
    panel.querySelector('[data-sq=close]').focus({preventScroll:true})
  }
  function hide(observing=false){
    clearTimeout(delay);clearTimeout(tip);active='';if(panel.open)panel.close();main.replaceChildren()
    if(observing){edge.hidden=true;return}
    attach()
    if(origin?.isConnected&&origin.getClientRects().length)origin.focus({preventScroll:true})
    if(mounted?.open&&!mounted.contains(document.activeElement))mounted.focus({preventScroll:true})
  }
  const poe=predictionGame({dialog:panel,main,room,current,save:commit,open,hide,message,changed:()=>{edge.hidden=poe.observing;if(!poe.observing)attach()},saveDeck:onStep?(step)=>onStep(step,true):null})
  function beginQuestion(seed){
    attach();const source=activeStage()
    if(!source?.question){notify('请打开学科课、实验室或互动拓展后发起猜想');return}
    closeMenu();poe.launch(source,seed)
  }
  function head(){return `<div class="sq-room"><label>${icon('school')}<select aria-label="选择班级" data-classroom>${room.classes.map((c,i)=>`<option value="${i}" ${room.active===i?'selected':''}>${esc(c.label)} · ${c.roster.length} 人</option>`).join('')}</select></label>${btn('roster','upload','导入名单')}${btn('new','add','新班级')}</div>`}
  function roll(){
    const c=current(),left=available(c).length,enabled=c.roster.length-c.absent.length
    const index=drawn!==null&&c.roster[drawn]!=null?drawn:c.seen.at(-1)
    const label=c.roster[index]||(!c.roster.length?'先导入班级名单':'准备点名')
    main.innerHTML=`<section class="sq-activity">${head()}<div class="sq-roll"><div><span>本轮剩余 ${left} / ${enabled}</span></div><h3 aria-live="polite">${esc(label)}</h3>
      ${index!=null?`<p>${icon('star',19)} ${c.stars[index]} 星　<button data-award="${index}">答对 +1</button></p>`:'<p>每位同学每轮最多点到一次</p>'}
      ${c.roster.length?btn(left?'draw':'restart',left?'shuffle':'reset',left?'随机点名':'开启下一轮','sq-primary'):btn('roster','upload','粘贴或选择名单','sq-primary')}
      </div>${c.roster.length?`<div class="sq-call">${btn('names','people',showRoster?'收起名单':'名单与缺席')}${btn('restart','reset','重置本轮')}<span>已点到 ${c.seen.length} 人</span></div>`:''}
      ${showRoster?`<div class="sq-names">${c.roster.map((n,i)=>`<button data-absent="${i}" aria-pressed="${c.absent.includes(i)}"><span>${esc(n)}</span><small>${c.absent.includes(i)?'缺席':c.seen.includes(i)?'已点':'在场'} · ${c.stars[i]}★</small></button>`).join('')}</div><small>轻点名字切换在场和缺席，已点到的同学在本轮不会重复。</small>`:''}
    </section>`
    q('[data-sq=draw]')?.focus({preventScroll:true})
  }
  function roster(add=false){
    open(add?'新建班级':'导入名单','roster')
    const c=current();main.innerHTML=`<div class="sq-activity"><label>班级名称<input data-class-name value="${esc(add?'':c.label)}" autocomplete="off" maxlength="32" placeholder="例如，七年级一班"></label>
    <label>学生姓名<textarea data-class-names spellcheck="false" rows="7" placeholder="可粘贴 Excel 的姓名列，或带姓名表头的表格。每人一行。">${add?'':esc(c.roster.join('\n'))}</textarea></label>
    <div class="sq-hint">名单和得分留在本机。同名请加学号区分，完全相同的名字只保留一行。${add?'':'更新后，同名学生保留原星数，移出的学生不保留星数。'}</div>
    <div class="sq-call"><input type="file" hidden accept=".txt,.csv,.tsv,text/plain,text/csv" data-class-file>${btn('load','upload','选择 TXT / CSV')}<span data-ready></span>${btn(add?'create':'update','ok',add?'建立班级':'保存名单','sq-primary')}</div></div>`
    const input=q('[data-class-names]'),note=q('[data-ready]')
    function preview(){try{const result=rosterFrom(input.value);note.textContent=result.names.length+' 人'+(result.duplicates.length?'，重复 '+result.duplicates.length+' 行':'')}catch(e){note.textContent=input.value.trim()?e.message:''}}
    input.oninput=preview;preview()
    q('[data-class-file]').onchange=async e=>{
      try{
        const file=e.target.files[0];if(!file)return
        if(file.size>240000)throw Error('文件过大，请只导入学生姓名列')
        const data=await file.arrayBuffer();if(!input.isConnected)return
        try{input.value=new TextDecoder('utf-8',{fatal:true}).decode(data)}catch{input.value=new TextDecoder('gb18030').decode(data)}
        preview()
      }catch(err){message(err.message||'读取失败，可粘贴名单')}
    }
    q(add?'[data-class-name]':'[data-class-names]').focus({preventScroll:true})
  }
  function scores(){
    const c=current(),n=Math.max(room.groups,2)
    main.innerHTML=`<div class="sq-activity">${head()}<div class="sq-group-count"><span>课堂小组</span>${[2,3,4].map(i=>`<button data-sq-n="${i}" aria-pressed="${n===i}">${i} 组</button>`).join('')}</div>
    <div class="sq-scores">${c.groups.slice(0,n).map((label,i)=>`<div style="--team:var(--sq-t${i})"><input aria-label="第 ${i+1} 组名称" data-team="${i}" maxlength="16" value="${esc(label)}"><strong>${c.points[i]}</strong><div><button data-score="${i}" data-sign="-1" aria-label="${esc(label)}减一星">${icon('minus')}</button><button data-score="${i}" data-sign="1" aria-label="${esc(label)}加一星">${icon('add')}</button></div></div>`).join('')}</div>
    <div class="sq-call">${btn('pin','star',pinned?'收起记分条':'固定到屏幕','sq-primary')}${btn('undo','undo','撤销')}${btn('zero','reset','小组清零')}</div><p class="sq-hint">点组名可以编辑。猜想验证和手动记分共用同一份星数。</p></div>`
    q('[data-sq=undo]').disabled=!undo||undo.c!==c
  }
  function updateTime(){
    clearTimeout(timerHandle);timerHandle=0
    const wasRunning=!!timer.deadline;timer=countdown(timer)
    const label=timeText(timer.remaining),ended=timer.remaining===0
    clock.hidden=!timer.deadline&&!ended&&timer.remaining===timer.length
    if(!clock.hidden){clock.textContent=ended?'时间到':label;clock.classList.toggle('sq-ended',ended);clock.setAttribute('aria-label','倒计时 '+clock.textContent)}
    if(active==='timer'&&q('.sq-tick')){
      q('.sq-tick').textContent=label;q('.sq-dial').style.setProperty('--angle',`${360*timer.remaining/timer.length}deg`)
      const go=q('[data-sq=tick]'),caption=timer.deadline?'暂停':ended?'重新计时':timer.remaining===timer.length?'开始计时':'继续'
      if(go.textContent!==caption)go.innerHTML=icon(timer.deadline?'pause':'play')+`<span>${caption}</span>`
      q('.sq-end').textContent=ended?'时间到':timer.deadline?'计时中':'课堂计时'
    }
    if(wasRunning&&ended){save(timerKey,timer);clock.setAttribute('aria-live','polite')}
    if(timer.deadline&&!document.hidden)timerHandle=setTimeout(updateTime,Math.max(30,timer.remaining%1000+10))
  }
  function storeTime(){save(timerKey,timer);updateTime()}
  function resetTime(ms=timer.length){timer=countdown({length:ms});storeTime()}
  function timerPage(){
    main.innerHTML=`<div class="sq-activity sq-timer"><div class="sq-dial"><div><strong class="sq-tick"></strong><small class="sq-end" role="status"></small></div></div><div class="sq-time-set">${[30,60,180,300,600].map(t=>`<button data-duration="${t}">${t>=60?t/60+' 分钟':t+' 秒'}</button>`).join('')}</div>
    <div class="sq-clock-edit"><label><input type="number" min="0" max="99" step="1" value="${Math.floor(timer.length/60000)}" aria-label="分钟" inputmode="numeric"> 分</label><label><input type="number" min="0" max="59" step="1" value="${timer.length/1000%60}" aria-label="秒钟" inputmode="numeric"> 秒</label>${btn('set','ok','设定')}</div>
    <div class="sq-call">${btn('resetClock','reset','重置')}${btn('tick','play','开始计时','sq-primary')}${btn('close','shrink','收至边缘')}</div></div>`
    updateTime()
  }
  function list(query=''){
    const phrase=query.toLowerCase().trim().split(/\s+/).filter(Boolean)
    const ranked=[]
    for(const item of searchItems){if(phrase.every(v=>item.text.includes(v)))ranked.push(item)}
    if(phrase.length)ranked.sort((a,b)=>Number(b.name.toLowerCase().includes(phrase[0]))-Number(a.name.toLowerCase().includes(phrase[0])))
    searchRows=ranked.slice(0,60);selected=0
    q('.sq-found').textContent=ranked.length>60?`显示前 60 / ${ranked.length} 项，输入关键词缩小范围`:`${ranked.length} 项结果`
    q('.sq-candidates').innerHTML=searchRows.map((item,i)=>`<button data-result="${i}" aria-selected="${!i}">${icon(item.symbol||'box',23)}<span><b>${esc(item.name)}</b><small>${esc(item.detail)}</small></span>${icon('later')}</button>`).join('')||'<p class="sq-hint">没有找到匹配内容，请换个词。</p>'
    q('.sq-candidates').scrollTop=0
  }
  function search(){
    searchItems=items().map(item=>({...item,text:[item.name,item.detail,item.keywords].join(' ').toLowerCase()}))
    main.innerHTML=`<div class="sq-search"><label>${icon('search',24)}<input type="search" autocomplete="off" placeholder="搜课程、实验、绘本或互动拓展" aria-label="全局搜索"><kbd>Esc</kbd></label><span class="sq-found"></span><div class="sq-candidates"></div></div>`
    const input=q('input');input.focus({preventScroll:true});list()
    input.oninput=e=>{if(e.isComposing)return;clearTimeout(delay);delay=setTimeout(()=>{delay=0;if(input.isConnected)list(input.value)},85)}
    input.oncompositionend=()=>{clearTimeout(delay);delay=0;list(input.value)}
    input.onkeydown=e=>{
      if(e.isComposing)return
      if(e.key==='Enter'){e.preventDefault();if(delay){clearTimeout(delay);delay=0;list(input.value)}if(searchRows[selected])choose(selected);return}
      if(!['ArrowUp','ArrowDown'].includes(e.key)||!searchRows.length)return
      e.preventDefault();if(delay){clearTimeout(delay);delay=0;list(input.value)}if(!searchRows.length)return;selected=Math.max(0,Math.min(searchRows.length-1,selected+(e.key==='ArrowDown'?1:-1)))
      main.querySelectorAll('[data-result]').forEach((el,i)=>el.setAttribute('aria-selected',String(i===selected)))
      q(`[data-result="${selected}"]`).scrollIntoView({block:'nearest'})
    }
  }
  function choose(index){const item=searchRows[index];if(!item)return;hide();openItem(item)}
  function page(name){
    if(poe.observing)return
    if(name==='poe')return beginQuestion()
    activeStage()?.pause?.()
    open(types[name]||'课堂助手',name)
    if(name==='roll')roll()
    if(name==='score')scores()
    if(name==='timer')timerPage()
    if(name==='search')search()
  }
  function closeLayer(){if(active==='poe'&&poe.back())return;if(active==='roster')return page('roll');hide()}
  const handle=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return
    e.stopPropagation();const d=b.dataset,c=current()
    if(panel.open&&active==='poe'&&poe.handle(b))return
    try{
      if(d.result!=null)return choose(+d.result)
      if(d.sqN!=null){room.groups=+d.sqN;commit();scores();return}
      if(d.award!=null){changeScore(c,'person',+d.award,1);commit();roll();return}
      if(d.absent!=null){const i=+d.absent;c.absent=c.absent.includes(i)?c.absent.filter(n=>n!==i):[...c.absent,i];commit();roll();return}
      if(d.score!=null){const i=+d.score,delta=changeScore(c,'group',i,+d.sign);if(delta)undo={c,i,delta};commit();scores();return}
      if(d.duration){resetTime(+d.duration*1000);timerPage();return}
      const action=d.sq
      if(Object.hasOwn(types,action))return page(action)
      if(action==='menu')return openMenu()
      if(action==='flip'){edge.classList.toggle('sq-left');save('teaching-left',edge.classList.contains('sq-left'));return}
      if(action==='back'){if(active==='poe'&&poe.back())return;if(active==='roster')return page('roll');hide();return openMenu()}
      if(action==='close')return hide()
      if(action==='addStep'){const source=activeStage();if(source?.step){onStep(source.step);closeMenu()}return}
      if(action==='roster'||action==='new')return roster(action==='new')
      if(action==='load')return q('[data-class-file]').click()
      if(action==='create'||action==='update'){
        const label=q('[data-class-name]').value.trim()||'我的班级',result=rosterFrom(q('[data-class-names]').value)
        changeRoster(room,label,result.names,action==='create');drawn=null;showRoster=false;undo=null;commit();page('roll');message(`已保存 ${current().roster.length} 人`);return
      }
      if(action==='names'){showRoster=!showRoster;roll();return}
      if(action==='draw'){const i=callName(c);if(i>=0)drawn=i;commit();roll();return}
      if(action==='restart'){c.seen=[];drawn=null;commit();roll();return}
      if(action==='pin'){pinned=!pinned;save('teaching-pinned',pinned);updateEdge();if(pinned)hide();else scores();return}
      if(action==='zero'){undo={c,points:[...c.points]};c.points.fill(0);commit();scores();return}
      if(action==='undo'&&undo?.c===c){if(undo.points)c.points=undo.points;else changeScore(c,'group',undo.i,-undo.delta);undo=null;commit();scores();return}
      if(action==='resetClock'){resetTime();timerPage();return}
      if(action==='tick'){
        timer=countdown(timer)
        if(timer.deadline)timer.deadline=0
        else{if(timer.remaining===0)timer.remaining=timer.length;timer.deadline=Date.now()+timer.remaining}
        storeTime();return
      }
      if(action==='set'){
        const values=[...main.querySelectorAll('input')].map(el=>Number(el.value)),[m,s]=values
        if(values.some(v=>!Number.isInteger(v)||v<0)||m>99||s>59||!(m+s))return message('请设置 1 秒到 99 分 59 秒之间的时间')
        resetTime(1000*(60*m+s));timerPage()
      }
    }catch(err){if(panel.open)message(err.message);else notify(err.message)}
  }
  edge.addEventListener('click',handle);panel.addEventListener('click',handle)
  panel.onchange=e=>{
    const el=e.target
    if(el.matches('[data-classroom]')){room.active=+el.value;drawn=undo=null;showRoster=false;commit();page(active)}
    if(el.dataset.team!=null){const c=current(),i=+el.dataset.team;c.groups[i]=el.value.trim().slice(0,16)||`第 ${i+1} 组`;el.value=c.groups[i];commit()}
  }
  panel.oncancel=e=>{e.preventDefault();closeLayer()}
  panel.onkeydown=e=>{e.stopPropagation();if(!e.isComposing&&e.key==='Escape'){e.preventDefault();if(!e.repeat)closeLayer()}}
  edge.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()})
  document.addEventListener('pointerdown',e=>{if(menu&&!edge.contains(e.target))closeMenu()},true)
  window.addEventListener('keydown',e=>{
    if(e.isComposing||e.defaultPrevented)return
    if(e.key==='Escape'&&(poe.observing||menu)){
      e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(menu)closeMenu();else poe.cancel()}return
    }
    if(poe.observing){
      if(!e.target.closest?.('[data-witness]')||!['Enter',' ','Tab'].includes(e.key))e.preventDefault()
      e.stopImmediatePropagation();return
    }
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!e.shiftKey){
      e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!poe.observing){if(active==='search')hide();else if(!panel.open&&!edge.hidden)page('search')}return
    }
    if(e.key==='/'&&!panel.open&&activeStage()?.question&&!e.target.closest('input,select,textarea,[contenteditable]')&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)beginQuestion()}
  },true)
  document.addEventListener('orbit-assist',({detail})=>{
    if(detail.name==='cancel'){poe.cancel();if(panel.open)hide();closeMenu();return}
    if(detail.name==='poeCancel'){poe.cancel();return}
    if(panel.open||poe.observing)return
    if(detail.name==='poe')beginQuestion(detail.seed)
    else if(detail.name==='search')page('search')
    else if(detail.name==='menu')openMenu()
  })
  document.addEventListener('visibilitychange',updateTime)
  edge.classList.toggle('sq-left',read('teaching-left',false)===true);updateEdge();updateTime();attach()
  return {beginQuestion,open:page,attach,get busy(){return panel.open||poe.observing||menu},cancel(){poe.cancel();hide();closeMenu()}}
}

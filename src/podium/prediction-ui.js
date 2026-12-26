import {esc} from '../offline.js'
import {icon} from './icons.js'
import {available,callName} from './classroom.js'
import {questionSpec,mixChoices,makeRound,lock,startObservation,settleRound} from './prediction.js'

const letters='ABCD'
const keyOf=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)
const confirmKey=(i,selected)=>`<option value="${i}" ${selected===i?'selected':''}>${letters[i]}</option>`
export function questionEditor(spec){
  const yes=spec?.options?.[0]||'是',no=spec?.options?.[1]||'否'
  return `<div class="sq-custom"><label>猜想题<input name="ask" type="text" autocomplete="off" maxlength="200" value="${esc(spec?.prompt||'')}" placeholder="例如，摆球越重，周期越长吗？"></label>
    <div>${[yes,no,spec?.options?.[2]||'',spec?.options?.[3]||''].map((v,i)=>`<label>${letters[i]}<input name="choice" value="${esc(v)}" maxlength="90" placeholder="${i<2?'填写选项':'可选'}"></label>`).join('')}</div>
    <label>验证答案<select name="answer">${[0,1,2,3].map(i=>confirmKey(i,spec?.correct??0)).join('')}</select></label>
    <label>揭晓时的解释<input name="explain" type="text" value="${esc(spec?.explain||'')}" maxlength="300" placeholder="选填，仅在揭晓时显示"></label>
  </div>`
}
export function readQuestion(el){
  const opts=[...el.querySelectorAll('[name=choice]')].map(input=>input.value.trim())
  while(opts.length&&!opts[opts.length-1])opts.pop()
  return questionSpec({prompt:el.querySelector('[name=ask]').value,options:opts,correct:Number(el.querySelector('[name=answer]').value),explain:el.querySelector('[name=explain]').value,custom:true})
}
export function predictionGame({dialog,main,room,current,save,changed,open,hide,message,saveDeck}){
  const q=s=>main.querySelector(s)
  let round,source,roster,spec,mode,initial,view,guest,observation=null,people=2
  const groupPicker=()=>`<div class="sq-group-count"><span>参加方式</span>${[1,2,3,4].map(n=>`<button type="button" data-voters="${n}" aria-pressed="${n===people}">${n===1?'单人':n+' 组'}</button>`).join('')}</div>`
  function participants(){
    const box=q('.sq-participant')
    if(!box)return
    box.innerHTML=people===1?`<label>回答人<select name="who"><option value="guest">临时同学</option>${roster.roster.map((name,i)=>`<option value="${i}" ${roster.absent.includes(i)?'disabled':''}>${esc(name)}</option>`).join('')}</select></label><button type="button" data-poe="pick" ${!available(roster).length?'disabled':''}>${icon('shuffle')}点名</button>`:`<div class="sq-players">${roster.groups.slice(0,people).map((name,i)=>`<span style="--team:var(--sq-t${i})">${esc(name)}</span>`).join('')}</div>`
    if(people===1&&guest!==undefined)q('[name=who]').value=String(guest)
    main.querySelectorAll('[data-voters]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.voters)===people)))
  }
  function setup(custom=false){
    view='setup';mode=custom?'custom':'built';dialog.dataset.screen='setup'
    main.innerHTML=`<div class="sq-activity"><div class="sq-poe-source">${icon('box',21)}<b>${esc(source.title)}</b><span>${esc(roster.label)}</span></div>
      <div class="sq-tabs"><button data-poe="built" aria-pressed="${!custom}">${initial.custom?'课单猜想':'本课猜想'}</button><button data-poe="custom" aria-pressed="${custom}">快速出题</button></div>
      ${custom?questionEditor(spec?.custom?spec:null):`<div class="sq-prompt"><h3>${esc(initial.prompt)}</h3><div class="sq-chips">${initial.options.map((v,i)=>`<span><i>${letters[i]}</i>${esc(v)}</span>`).join('')}</div></div>`}
      ${groupPicker()}<div class="sq-participant"></div>
      <div class="sq-call"><span>先锁定猜想，再用课堂画面验证。答对加 1 星。</span>${saveDeck&&source.step?`<button data-poe="save">${icon('add')}加入串讲</button>`:''}<button class="sq-primary" data-poe="start">开始猜想 ${icon('next')}</button></div></div>`
    participants()
    if(custom)q('[name=ask]').focus({preventScroll:true})
  }
  function launch(active,seed){
    if(!active?.question||!active.observe){message('请先打开有猜想活动的课程');return}
    active.prepare?.();source=active;roster=current();people=room.groups;guest=roster.seen.at(-1)
    if(guest!=null&&roster.absent.includes(guest))guest=undefined
    initial=questionSpec(seed||source.question);spec=initial.custom?initial:mixChoices(initial)
    if(!initial.custom)initial=spec
    round=null;open('猜想验证','poe');setup()
  }
  function getSpec(){return mode==='custom'?readQuestion(main):initial}
  function predict(){
    const next=getSpec(),selected=q('[name=who]')?.value
    const seats=people===1?[selected==='guest'?{type:'guest',label:'临时同学',index:0}:{type:'person',label:roster.roster[+selected],index:+selected}]:roster.groups.slice(0,people).map((label,index)=>({label,index,type:'group'}))
    round=makeRound(keyOf(),next,seats);spec=next;room.groups=people;save();view='predict';dialog.dataset.screen='predict'
    main.innerHTML=`<div class="sq-vote" data-count="${people}"><div class="sq-instruction"><small>01　猜想</small><h3>${esc(spec.prompt)}</h3></div>
      <div class="sq-zones">${seats.map(({label},i)=>`<section style="--team:var(--sq-t${i})" data-voter="${i}"><b>${esc(label)}</b><div class="sq-answers">${spec.options.map((opt,k)=>`<button type="button" data-lock="${k}"><i>${letters[k]}</i><span>${esc(opt)}</span></button>`).join('')}</div><div class="sq-locked" hidden>${icon('locked',25)} 已锁定</div></section>`).join('')}</div>
      <div class="sq-call"><button data-poe="retry">${icon('reset')}重新选择</button><strong role="status">已锁定 0 / ${people}</strong><button data-poe="observe" class="sq-primary" disabled>${icon('play')}${esc(source.runLabel||'运行实验验证')}</button></div></div>`
    main.scrollTop=0
  }
  function pick(button){
    const cell=button.closest('[data-voter]')
    if(!cell||!round||!lock(round,+cell.dataset.voter,+button.dataset.lock))return
    cell.querySelector('.sq-answers').hidden=true;cell.querySelector('.sq-locked').hidden=false
    const done=round.roster.filter(p=>p.answer!==null).length
    q('.sq-call strong').textContent=`已锁定 ${done} / ${people}`;q('[data-poe=observe]').disabled=done!==people
  }
  // A touch may emit its compatibility click after the answer panel has gone.
  // Reserve its cell and commit on pointer down, once per group. Keyboard users
  // get the same path through the native button's click event.
  main.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-lock]')
    if(b&&e.pointerType==='touch'&&e.button===0){e.preventDefault();pick(b)}
  })
  function cancel(){
    if(!observation)return
    const job=observation;observation=null;cancelAnimationFrame(job.raf);job.el.remove();job.shield.remove()
    job.run?.end?.(false);changed()
  }
  function observe(){
    if(!startObservation(round))return
    hide(true);view='observe'
    const el=document.createElement('div');el.className='sq-witness';el.setAttribute('role','group');el.setAttribute('aria-label','观察演示')
    el.innerHTML=`<div><strong>02　观察</strong><span>${esc(source.title)}</span></div><progress max="1" value="0"></progress><button type="button" data-witness="show">揭晓 ${icon('next',17)}</button><button type="button" data-witness="cancel" aria-label="取消验证">${icon('close')}</button>`
    const bar=el.querySelector('progress')
    let at=0,previous=0
    const shield=document.createElement('div');shield.className='sq-observe-shield';shield.setAttribute('aria-hidden','true')
    const job=observation={el,shield,raf:0,run:null}
    const fail=()=>{cancel();open('猜想验证','poe');setup(mode==='custom');message('未能完成演示，已取消本轮计分')}
    function render(done){
      if(job!==observation)return
      if(!source.root.isConnected||source.root.tagName==='DIALOG'&&!source.root.open||source.valid?.()===false){cancel();return}
      try{
        job.run.step(done?1:at);bar.value=done?1:at
        if(done){
          cancelAnimationFrame(job.raf)
          job.raf=requestAnimationFrame(()=>{
            if(job!==observation)return
            job.raf=requestAnimationFrame(()=>{
              if(job!==observation)return
              if(source.valid?.()===false||!source.root.isConnected||source.root.tagName==='DIALOG'&&!source.root.open){cancel();return}
              try{job.run.end?.(true)}catch{return fail()}
              observation=null;el.remove();shield.remove();reveal();changed()
            })
          })
        }
      }catch{fail()}
    }
    function tick(now){
      if(job!==observation)return
      if(!previous||now-previous>=30){
        at=Math.min(1,at+(previous?Math.min(100,now-previous):0)/(job.run.ms||3000));previous=now;render(at>=1)
      }
      if(at<1&&job===observation)job.raf=requestAnimationFrame(tick)
    }
    try{
      job.run=source.observe(spec)
      if(!job.run?.step)return fail()
      source.root.append(shield,el);el.querySelector('[data-witness=show]').focus({preventScroll:true});changed();render(false)
      if(job===observation)job.raf=requestAnimationFrame(tick)
    }catch{fail()}
    el.onclick=e=>{
      const target=e.target.closest('[data-witness]');if(!target)return
      if(target.dataset.witness==='cancel'){cancel();return}
      target.disabled=true;cancelAnimationFrame(job.raf);render(true)
    }
  }
  function reveal(){
    if(!settleRound(round,roster))return
    save();view='explain';open('猜想验证','poe');dialog.dataset.screen='explain'
    const hit=round.roster.filter(p=>p.answer===spec.correct).length
    main.innerHTML=`<div class="sq-activity"><div class="sq-instruction"><small>03　解释</small><h3>${esc(spec.prompt)}</h3></div>
      <div class="sq-resolution"><div>${icon('ok',22)} ${letters[spec.correct]}　${esc(spec.options[spec.correct])}</div><p>${esc(spec.explain||(spec.custom?'教师设置的答案。请结合演示，讲讲你的依据。':'请对照刚才的画面，说明你的判断依据。'))}</p></div>
      <div class="sq-results">${round.roster.map(p=>`<div class="${p.answer===spec.correct?'sq-hit':''}"><strong>${esc(p.label)}</strong><span>${letters[p.answer]}　${esc(spec.options[p.answer])}</span><b>${p.answer===spec.correct?(p.type==='guest'?'答对了':round.rewards.some(r=>r.type===p.type&&r.index===p.index)?'+1 ★':'已达上限'):'再观察'}</b></div>`).join('')}</div>
      <div class="sq-call"><span>${hit} / ${people} 预测正确${spec.custom?' · 教师设定答案':''}</span><button data-poe="again">换一题</button><button data-sq="close" class="sq-primary">继续上课 ${icon('next')}</button></div></div>`
  }
  function handle(button){
    const {voters,lock:choice,poe}=button.dataset
    if(voters){people=Number(voters);participants();return true}
    if(choice!=null){pick(button);return true}
    if(!poe)return false
    try{
      if(poe==='start'||poe==='retry'){
        if(poe==='retry'){guest=round.roster[0].type==='person'?round.roster[0].index:undefined;setup(mode==='custom')}
        else predict()
      }else if(poe==='observe')observe()
      else if(poe==='again'||poe==='custom'){if(poe==='again')spec=null;setup(true)}
      else if(poe==='built')setup(false)
      else if(poe==='save'){
        const data={...source.step,question:getSpec(),predict:true};button.disabled=true
        saveDeck(data).then(()=>{if(button.isConnected)message('猜想题和验证画面已加入串讲')},err=>{if(button.isConnected){button.disabled=false;message(err.message)}})
      }
      else if(poe==='pick'){
        const i=callName(roster);if(i>=0){guest=i;save();participants()}
      }
    }catch(e){message(e.message)}
    return true
  }
  function back(){if(view==='predict'){guest=round.roster[0].type==='person'?round.roster[0].index:undefined;setup(mode==='custom');return true}return false}
  return {launch,handle,back,cancel,get observing(){return !!observation}}
}

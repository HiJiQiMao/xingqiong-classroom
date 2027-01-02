import {tasks,verifyStep,variations} from './inquiry.js'

// Evidence is scoped to this lesson instance. Only the teacher's save action
// writes readings to the normal six-sample notebook.
export function mission(host,dock,s,api,layout,signal){
 const {id}=s,task=tasks[id],goals=task.steps,variant=variations[id]
 const toggle=dock.querySelector('[data-field-task]'),element=document.createElement('section')
 element.className='field-mission';element.hidden=true
 element.setAttribute('aria-label',task.name)
 element.innerHTML=`<div class="field-mission-title"><b></b><span></span></div>
  <strong></strong><ol></ol>
  <div class="field-signal" role="status" aria-live="polite"></div>
  <div class="field-responses"><button type="button" data-check="hint">提示</button><button type="button" data-check="vary" hidden>换个条件</button><button type="button" data-check="verify">验证</button></div>
  <div class="field-transfer" hidden>
   <div class="field-choices" role="group" aria-label="选择预测结果"><button type="button" data-pick="0"></button><button type="button" data-pick="1"></button></div>
   <p aria-live="polite"></p>
   <div class="field-return"><button type="button" data-check="return">返回记录</button><button type="button" data-check="inspect">再看一次</button></div>
  </div>`
 dock.append(element)
 const find=key=>element.querySelector(key)
 const title=find('b'),stage=find('span'),goal=find('strong'),outcome=find('.field-signal')
 const list=find('ol'),hint=find('[data-check=hint]'),submit=find('[data-check=verify]')
 const progress=api.progress,evidence=progress.evidence
 const vary=find('[data-check=vary]'),transfer=find('.field-transfer'),responses=find('.field-responses')
 const reveal=find('[data-check=inspect]'),back=find('[data-check=return]'),verdict=find('.field-transfer p')
 const options=[...transfer.querySelectorAll('[data-pick]')]
 let original=null
 function inspect(){
  api.pause();api.inspect(variant.value,variant.time,variant.mode)
 }
 function openVariant(){
  api.pause()
  original={value:s.t,time:s.phase,mode:s.mode}
  title.textContent='换个条件';stage.textContent='先预测';goal.textContent=variant.prompt
  list.hidden=responses.hidden=true;status('')
  options.forEach((b,i)=>{b.textContent=variant.choices[i];b.removeAttribute('data-outcome');b.disabled=false})
  transfer.hidden=false;reveal.hidden=verdict.hidden=true;verdict.textContent=''
  host.classList.add('field-variant');dock.scrollTop=0
  options[0].focus({preventScroll:true})
 }
 function closeVariant(restore=true){
  if(!original)return
  const {value,time,mode}=original
  original=null;host.classList.remove('field-variant')
  transfer.hidden=true;responses.hidden=false
  if(restore)api.inspect(value,time,mode)
  present();vary.focus({preventScroll:true})
 }
 function answer(index){
  if(!original||!verdict.hidden)return
  for(const [i,button] of options.entries()){
   button.dataset.outcome=i===variant.answer?'right':i===index?'miss':'other'
   button.disabled=true
  }
  const right=index===variant.answer
  const feedback=right?'预测正确':'再看读数'
  stage.textContent=feedback
  verdict.textContent=(right?'预测正确。':'观察结果是「'+variant.choices[variant.answer]+'」。')+variant.reason
  reveal.hidden=verdict.hidden=false
  inspect();back.focus({preventScroll:true})
 }
 vary.addEventListener('click',openVariant,{signal})
 reveal.addEventListener('click',inspect,{signal})
 back.addEventListener('click',()=>closeVariant(),{signal})
 options.forEach((button,i)=>button.addEventListener('click',()=>answer(i),{signal}))
 let open=false,release=false,miss=false
 function status(message,kind=''){
  outcome.textContent=message;outcome.hidden=!message;outcome.dataset.kind=kind
 }
 function present(){
  const i=evidence.length,done=i===goals.length
  miss=release=false
  host.classList.toggle('field-solved',done)
  vary.hidden=!done
  s.target=open&&!done?i:null
  title.textContent=task.name;stage.textContent=done?'已验证':(i+1)+' / '+goals.length
  goal.textContent=done?task.why:goals[i].instruction
  list.hidden=!done;list.replaceChildren()
  if(done)evidence.forEach(({observation},index)=>{
   const item=document.createElement('li'),review=document.createElement('button')
   review.type='button';review.dataset.review=index;review.dataset.ordinal=index+1;review.title=observation
   review.setAttribute('aria-label','回看第 '+(index+1)+' 次观察，'+observation)
   const description=document.createElement('span')
   description.textContent=observation
   review.append(description,'回看');item.append(review);list.append(item)
  })
  if(done)markReading()
  status(!done&&i?'上一步 · '+evidence.at(-1).observation:'','ok')
  hint.textContent=done?'重做':'提示'
  submit.textContent=done?progress.saved?'已保存':'存入笔记':'验证'
  submit.disabled=progress.saved
  submit.title=done?'保存本次读数到「我的观察」，保留最近 6 条':'按当前状态验证'
  dock.scrollTop=0
 }
 function setOpen(value){
  if(open===value)return
  if(!value)closeVariant(false)
  progress.expanded=open=value;api.pause();host.classList.toggle('field-on-task',open)
  toggle.setAttribute('aria-pressed',String(open));toggle.textContent=open?'收起':'任务'
  toggle.title=open?'收起任务，保留本次进度':task.name
  element.hidden=!open
  present();layout()
 }
 function markReading(){
  for(const button of list.querySelectorAll('[data-review]')){
   const {value,time}=evidence[button.dataset.review].sample
   const same=Math.abs(s.t-value)<1e-6&&(time==null||Math.abs(s.phase-time)<1e-5)
   if(button.getAttribute('aria-pressed')!==String(same))button.setAttribute('aria-pressed',String(same))
  }
 }
 list.addEventListener('click',e=>{
  const button=e.target.closest('[data-review]')
  if(!button)return
  const {value,time}=evidence[button.dataset.review].sample
  api.recall(value,time)
  markReading()
 },{signal})
 function changed(){
  if(open&&evidence.length===goals.length)markReading()
  if(!open||!miss)return
  if(release&&api.playing()&&s.phase<.999)return
  miss=false;release=false;submit.textContent='验证';status('')
 }
 function check(){
  const i=evidence.length,done=i===goals.length
  if(done){
   if(!progress.saved){api.save(evidence.map(e=>e.sample));progress.saved=true;present();status('已保存到「我的观察」。','ok')}
   return
  }
  api.pause()
  const result=verifyStep(id,i,s)
  if(result.ok){
   evidence.push(result);present();layout()
  }else{
   miss=true;release=result.release
   status(result.hint,'try')
   if(release)api.play()
  }
 }
 toggle.title=task.name
 toggle.addEventListener('click',()=>setOpen(!open),{signal})
 submit.addEventListener('click',check,{signal})
 hint.addEventListener('click',()=>{
  const i=evidence.length
  if(i===goals.length){evidence.length=0;progress.saved=false;present();layout()}
  else if(miss){status('');miss=release=false}
  else{miss=true;status(goals[i].hint,'try')}
 },{signal})
 return {changed,restore(){if(progress.expanded)setOpen(true)},active:()=>open,escape(){
  if(!open)return false
  if(original){closeVariant();return true}
  setOpen(false);toggle.focus({preventScroll:true});return true
 }}
}

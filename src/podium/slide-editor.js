import {fieldFor,fieldMode,hallByCourse} from '../field/courses.js'
import {plate,stepPlates} from './step-plates.js'
import {meterRanges} from '../library/measurement-steps.js'
import {instruments} from '../library/rigs/scales.js'
import {routes} from '../library/observations.js'
import {cubeStops,coneStops,hasSection} from '../library/sections.js'
import {esc,downloadText} from '../offline.js'
import {saveSlides,safeLessonTitle} from '../portable.js'
import {courseIndex} from './course-index.js'
import {icon} from './icons.js'
import {newSlides,shiftSlide,slideTitle,slideLimit,unpackSlides} from './slides.js'
import {stationStops,sameConditions} from './station-stops.js'
import {stations} from '../physics3.js'
import {loadGroup} from '../library/registry.js'
import {lessonStops} from './presets.js'
import {measure} from '../library/parameters.js'
import {questionEditor,readQuestion} from './prediction-ui.js'
import './slide-editor.css'

const two=i=>String(i).padStart(2,'0')
const button=(id,name,glyph='',cls='',disabled=false)=>`<button type="button" class="${cls}" data-deck="${id}"${disabled?' disabled':''}>${glyph?icon(glyph):''}${esc(name)}</button>`
const small=(action,label,symbol,disabled=false)=>`<button type="button" data-deck="${action}" title="${esc(label)}" aria-label="${esc(label)}"${disabled?' disabled':''}>${icon(symbol,19)}</button>`
const templates=[
  ['从折射到全反射','调角度，预测光路，再验证',
    [{kind:'station',id:'bend',v:{angle:20}},{kind:'station',id:'bend',v:{angle:41}},{kind:'station',id:'bend',v:{angle:42},predict:true},{kind:'station',id:'bend',v:{angle:60}}]],
  ['谁先落地？','平抛的水平运动和竖直运动',
    [{kind:'lesson',id:'physics-74',value:0},{kind:'station',id:'projectile',v:{v:1},predict:true},{kind:'station',id:'projectile',v:{v:4.7}},{kind:'hands',id:'projectile'}]],
  ['折一盏立方灯','从平面展开图走进立体几何',
    [{kind:'lesson',id:'math-1',value:0,label:'展开图'},{kind:'lesson',id:'math-1',value:.5,label:'折起 45°'},{kind:'lesson',id:'math-1',value:1,predict:true,label:'闭合'},{kind:'activity',id:'math-1'}]],
  ['绘本听读课','从逐句跟读到遮词，再看图复述',
    [0,.5,1].map((value,i)=>({kind:'lesson',id:'english-0',value,readingMode:['read','gap',''][i]})).concat({kind:'activity',id:'english-0'})],
  ['一刀能切出几条边','比较正方体的三、四、五、六边截面',
    [2,0,3,4].map((i,k)=>{const [label,tilt,t]=cubeStops[i];return {kind:'lesson',id:'math-1',value:1,slice:{tilt,t},label:'截面 · '+label,predict:k===3}})],
  ...[['植物细胞的吸水与失水','从完整外壁开始，透视液泡和间隙','bio-0'],['从一条染色体到两条','对照有丝分裂的四个时期','bio-3'],['静摩擦的临界点','从 6 N 到 6.1 N，寻找发生变化的证据','physics-70'],['同一股推力','让质量依次翻倍，读出位移','physics-72'],
    ['看见晶体长大','寻找晶核，比较降温前后的溶液','chem-31'],['一杯溶液的酸碱性','用试纸与比色尺读取 pH','chem-32'],
    ['太阳每天走同一条路吗','比较北纬 40° 四季的昼长与日高','geo-11'],['读出岩层的弯曲','找地层新老关系，辨认背斜和向斜','geo-14']].map(([name,description,id])=>
    [name,description,routes[id].map((step,guideIndex)=>({kind:'lesson',id,value:step.t,time:step.time,label:step.label,reveal:step.inside,guideIndex}))]),
]
const tabs=[['all','全部'],['station','实验室'],['lesson','学科课'],['book','绘本'],['activity','互动拓展'],['classic','经典课']]
const art={station:'box',activity:'hand',hands:'hand',paper:'paper',classic:'library',lesson:'school'}
export function slideEditor({store,byId,legacy,book,start}){
  const root=document.createElement('dialog');root.id='sq-deck';root.setAttribute('aria-labelledby','sq-deck-title');document.body.append(root)
  const q=s=>root.querySelector(s),deck=()=>store.draft
  const plates=stepPlates(byId,store)
  const items=courseIndex(byId),itemMap=new Map(items.map(x=>[x.kind+':'+x.id,x]))
  let current='browse',category='all',search='',selection=null,queryTimer=0,toastTimer=0,limit=35,revision=0,busy=false,undo=null
  const find=s=>itemMap.get(s.kind+':'+s.id)
  const title=s=>s.kind==='paper'?s.title:find(s)?.name||'课堂'
  const detail=s=>{
    if(s.kind==='classic')return byId.get(s.id).legacy.scenes[s.index].name
    if(s.kind==='paper')return '教材选页 · 无原始批注'
    if(s.pair){
      if(s.kind==='station'){
        const [,name,,,unit]=stations[s.id].variables.find(([k])=>k===s.pair.variable)
        return `双屏对照 · ${name} A ${s.pair.a}${unit} · B ${s.pair.b}${unit}`
      }
      return `双屏对照 · ${s.label||'A、B 两组'}`+(s.pair.curve?' · 曲线':'')
    }
    if(s.kind==='station'){
      const preset=stationStops(s.id).find(t=>sameConditions(t.values,s.v))
      return preset?.label||stations[s.id].variables.map(([k,,,def,unit])=>(s.v[k]??def)+unit).join(' · ')
    }
    const item=find(s),book=byId.get(s.id)?.mode==='read'
    const field=s.view==='field'&&fieldFor(s.id)
    if(field)return ['实景',field.modes[fieldMode(s.id,s.fieldMode)],s.label,s.time!=null?s.time.toFixed(2)+' s':''].filter(Boolean).join(' · ')
    if(s.kind==='lesson'&&s.value!=null){
      const value=book?'第 '+(1+Math.round(2*s.value))+' 幕':s.label||'进度 '+Math.round(s.value*100)+'%'
      const image=book&&hallByCourse.has(s.id)?s.picture==='illustration'?'插画':'实景':''
      return [image,s.view==='flat'&&!book?'图解':'',value,s.time!=null?s.time.toFixed(2)+' s':'',s.reveal?'透视':'',s.meterRange?s.meterRange+' V 量程':'',s.showMethod?'分步读数':'',s.readingMode==='gap'?'遮词':s.readingMode==='read'?'逐句跟读':''].filter(Boolean).join(' · ')
    }
    return item?.detail||''
  }
  function message(text){
    clearTimeout(toastTimer);const el=q('.sd-message');if(!el)return
    el.hidden=false;el.textContent=text;toastTimer=setTimeout(()=>{el.hidden=true},4300)
  }
  function showPanel(){
    plates.stop('library');clearTimeout(queryTimer);const area=q('.sd-library')
    root.querySelectorAll('[data-editor]').forEach(b=>b.setAttribute('aria-pressed',String(current===b.dataset.editor)))
    if(current==='saved'){
      const rows=store.library,old=legacy.snapshot()
      const compact=(t,count,attr,remove)=>`<div class="sd-file"><button type="button" ${attr}>${icon('library',24)}<span><b>${esc(t)}</b><small>${count} 个步骤</small></span>${icon('later')}</button>${remove!=null?small('drop-'+remove,'移除课单','clear'):''}</div>`
      area.innerHTML=`<div class="sd-files"><strong>本机课单</strong>${rows.map((r,i)=>compact(r.title,r.steps.length,`data-draft="${i}"`,i)).join('')||'<p>点「保存课单」后，可在这里切换。</p>'}${old.draft.rows.length||old.library.length?'<strong>经典课单 · 复制到串讲</strong>':''}${old.draft.rows.length?compact(old.draft.title,old.draft.rows.length,'data-legacy="draft"'):''}${old.library.map((r,i)=>compact(r.title,r.rows.length,`data-legacy="${i}"`)).join('')}</div>`
    }else if(current==='demo'){
      area.innerHTML=`<div class="sd-files sd-cases">${templates.map(([t,d,steps],i)=>`<div class="sd-file"><button type="button" data-template="${i}">${plate(i,i===3?'library':'box')}<span><b>${esc(t)}</b><small>${steps.length} 步 · ${esc(d)}</small></span>${icon('later')}</button></div>`).join('')}</div>`
      plates.mount('library',area,templates.map(([, ,steps])=>steps[0]))
    }else{
      area.innerHTML=`<label class="sd-query">${icon('search')}<input type="search" placeholder="搜课名、实验或知识点" aria-label="查找教学内容" value="${esc(search)}"></label><div class="sd-tabs">${tabs.map(([id,name])=>`<button type="button" data-category="${id}" aria-pressed="${id===category}">${name}</button>`).join('')}</div><div class="sd-options"></div>`
      const input=q('.sd-query input')
      const refresh=()=>{clearTimeout(queryTimer);search=input.value;limit=35;showResults()}
      input.oninput=e=>{if(!e.isComposing){clearTimeout(queryTimer);queryTimer=setTimeout(refresh,95)}}
      input.oncompositionend=refresh;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();refresh();q('[data-add]')?.focus()}}
      showResults()
    }
  }
  function showResults(more=false){
    const container=q('.sd-options');if(!container)return
    const tokens=search.trim().toLowerCase().split(/\s+/).filter(Boolean),lastPos=more?container.scrollTop:0
    const matches=items.filter(r=>{
      if(category==='book'?(r.kind!=='lesson'||byId.get(r.id).mode!=='read'):category==='station'?!['station','hands'].includes(r.kind):category!=='all'&&category!==r.kind)return false
      const text=(r.name+' '+r.detail+' '+r.keywords).toLowerCase();return tokens.every(k=>text.includes(k))
    })
    if(tokens.length)matches.sort((a,b)=>Number(b.name.toLowerCase().includes(tokens[0]))-Number(a.name.toLowerCase().includes(tokens[0])))
    container.innerHTML=matches.slice(0,limit).map((r,i)=>`<button type="button" data-add="${r.kind}:${r.id}">${plate(i,r.symbol)}<span><b>${esc(r.name)}</b><small>${esc(r.detail)}</small></span>${icon('add',20)}</button>`).join('')+(matches.length>limit?button('more',`再看 ${Math.min(35,matches.length-limit)} 项`,'down','sd-more'):!matches.length?'<p>没找到，试试缩短关键词。</p>':'')
    container.scrollTop=lastPos;plates.mount('library',container,matches)
  }
  function steps(focus=-1){
    const {steps:list}=deck(),el=q('.sd-list'),top=el.scrollTop
    q('.sd-count').textContent=`${list.length} / ${slideLimit}`
    q('[data-deck=undo]').disabled=!undo
    for(const c of ['save','play','json','pack']){const b=q(`[data-deck=${c}]`);if(b)b.disabled=!list.length}
    el.innerHTML=list.map((s,i)=>`<li data-order="${i}" draggable="true"><span class="sd-no">${two(i+1)}</span>
      <button type="button" class="sd-open" data-deck="go" title="从这里开始授课">${plate(i,art[s.kind])}<span><b>${esc(title(s))}</b><small>${s.predict?'<em>猜想验证</em> · ':''}${esc(detail(s))}</small></span></button>
      <div class="sd-actions">${!['classic','paper'].includes(s.kind)?`<button data-deck="predict" type="button" aria-pressed="${!!s.predict}" title="${s.predict?'取消':'添加'}猜想验证">${icon('idea',18)}猜想</button>`:''}${!['paper'].includes(s.kind)?small('settings','设置本步内容','settings'):''}${small('up','上移','up',i===0)}${small('down','下移','down',i===list.length-1)}${small('remove','删除这一步','clear')}</div></li>`).join('')||`<div class="sd-zero"><h3>这节课，从哪里开始？</h3><p>从资源库添加内容，或选一份示范课接着编排。</p>
      <div class="sd-starters">${[0,4,3].map((n,i)=>`<button type="button" data-starter="${n}" class="sd-start">${plate(i,'library')}<b>${esc(templates[n][0])}</b><small>${templates[n][2].length} 步</small></button>`).join('')}</div>
      ${button('example','全部示范课','library')}</div>`
    plates.mount('order',el,list.length?list:[0,4,3].map(n=>templates[n][2][0]))
    el.scrollTop=top
    if(focus>=0)q(`[data-order="${focus}"]`)?.scrollIntoView({block:'nearest'})
    q('.sd-hint').textContent=store.temporary()?'当前只能暂存，请及时导出课单。':'可拖动调整顺序，点标题从该步开始。'
  }
  function draw(){
    root.innerHTML=`<header><div><b>${icon('addStep',25)}</b><h2 id="sq-deck-title">串讲课单</h2></div><div class="sd-top">${button('empty','新建','add')}${button('import','导入','upload')}<input type="file" hidden accept=".html,.json,.htm" aria-label="导入课单或随身课件">${button('save','保存课单','ok')}${small('close','关闭串讲课单','close')}</div></header>
     <main><aside><nav>${[['browse','资源库'],['demo','示范课'],['saved','已保存']].map(([id,t])=>`<button type="button" data-editor="${id}">${t}</button>`).join('')}</nav><section class="sd-library"></section><div class="sd-book">${button('book','选择教材页','paper')}<small>在教材里选择一页后加入</small></div></aside>
     <section class="sd-main"><div class="sd-name"><input type="text" autocomplete="off" maxlength="60" value="${esc(deck().title)}" aria-label="串讲标题"><span class="sd-count"></span>${small('undo','撤销上一步','undo')}</div><ol class="sd-list"></ol>
     <div class="sd-footer"><small class="sd-hint"></small><div>${button('json','课单 JSON','download')}${document.getElementById('orbit-engine')?button('pack','随身课件','pack'):''}${button('play','开始授课','play','sd-primary')}</div></div></section></main>
     <div class="sd-message" role="status" hidden></div>`
    const input=q('.sd-name input')
    input.oninput=()=>{deck().title=slideTitle(input.value);store.commit()}
    input.onchange=()=>input.value=deck().title
    q('[type=file]').onchange=async e=>{
      const file=e.target.files[0];e.target.value='';if(!file||busy)return
      try{
        if(file.size>135*1024*1024)throw Error('文件超过 135 MiB，请分成较小的课单')
        const raw=unpackSlides(await file.text());if(!root.open||!e.target.isConnected||!allowReplace())return
        busy=true;root.inert=true
        await store.restore(raw);undo=null;draw();message(store.temporary()?'已导入，浏览器未能持久保存，请保留原件':'已导入教学步骤，未导入个人记录')
      }catch(error){message(error instanceof SyntaxError?'文件内容无法识别，请选课单 JSON 或随身 HTML':error.message)}
      finally{busy=root.inert=false}
    }
    steps();showPanel()
  }
  function show(tab='browse'){
    current=tab;category='all';search='';limit=35;undo=null;draw();if(!root.open)root.showModal()
  }
  function allowReplace(){return !store.dirty||confirm('当前串讲尚未存入课单库。确定替换这份草稿吗？')}
  function replace(raw){if(!allowReplace())return;store.replace(raw);undo=null;draw()}
  function note(){undo=structuredClone(deck().steps)}
  function order(i,delta){if(!deck().steps[i+delta])return;note();shiftSlide(deck(),i,delta);store.commit();steps(i+delta)}
  function closeEdit(){revision++;selection?.remove();selection=null}
  async function edit(i){
    const token=++revision,s=deck().steps[i],c=byId.get(s.id)
    let options=[],label=''
    if(s.kind==='station')options=stationStops(s.id).map(p=>[p.label,{v:p.values,p:0,guide:true}])
    if(s.kind==='classic')options=c.legacy.scenes.map((scene,index)=>[scene.name,{index}])
    if(s.kind==='lesson'){
      const group=await loadGroup(c.group,c.index)
      if(token!==revision||!root.open)return
      const row=group.rows[c.index]
      options=lessonStops(c,row).map(({label,value})=>[label,{value,label,time:undefined,slice:undefined,guideIndex:undefined}])
      if(hasSection(s.id))for(const [name,tilt,t]of s.id==='math-1'?cubeStops:coneStops){
        const label='截面 · '+name;options.push([label,{slice:{tilt,t},label}])
      }
      for(const [guideIndex,mark]of (routes[s.id]||[]).entries()){
        const label='探究 · '+mark.label;options.push([label,{guideIndex,value:mark.t,time:mark.time,label,reveal:mark.inside}])
      }
      label=s.pair?detail(s):s.slice||s.guideIndex!=null?s.label:s.value!=null?measure(c,row,s.value):''
    }
    const el=selection=document.createElement('dialog');el.className='sd-edit';el.setAttribute('aria-label','设置教学步骤')
    const guess=s.kind!=='classic',field=s.kind==='lesson'&&fieldFor(s.id)
    el.innerHTML=`<div class="sd-heading"><div><small>第 ${two(i+1)} 步</small><h3>${esc(title(s))}</h3></div>${small('discard','取消修改','close')}</div>
      ${options.length?`<label>打开时的状态<select data-state><option value="">保留 · ${esc(label||detail(s))}</option>${options.map(([name],n)=>`<option value="${n}">${esc(name)}</option>`).join('')}</select></label>`:''}
      ${s.kind==='lesson'&&s.id==='physics-84'?`<label>电压表量程<select data-meter><option value="">本机当前量程</option>${meterRanges.map(n=>`<option value="${n}" ${s.meterRange===n?'selected':''}>${n} V</option>`).join('')}</select></label>`:''}
      ${s.kind==='lesson'&&c.group==='physics'&&instruments[c.index]?`<label>读数方式<select data-method><option value="">自由观察</option><option value="steps" ${s.showMethod?'selected':''}>分步拆解</option></select></label>`:''}
      ${s.kind==='lesson'&&c.mode==='read'&&hallByCourse.has(s.id)?`<label>绘本画面<select data-picture><option value="photo">实景</option><option value="illustration" ${s.picture==='illustration'?'selected':''}>插画</option></select></label>`:''}
      ${s.kind==='lesson'&&c.mode==='read'?`<label>绘本讲法<select data-reading><option value="">绘本点读</option><option value="read" ${s.readingMode==='read'?'selected':''}>逐句跟读</option><option value="gap" ${s.readingMode==='gap'?'selected':''}>遮词听读</option></select></label>`:''}
      ${s.kind==='lesson'&&c.mode==='space'?`<label>显示方式<select data-view><option value="3d">3D 模型</option>${field?field.modes.map((label,i)=>`<option value="field-${i}" ${s.view==='field'&&fieldMode(s.id,s.fieldMode)===i?'selected':''}>实景 · ${label}</option>`).join(''):''}<option value="flat" ${s.view==='flat'?'selected':''}>互动图解</option></select></label>`:''}
      ${guess?`<label>猜想验证<select data-ask><option value="off">关闭</option><option value="built" ${s.predict&&!s.question?.custom?'selected':''}>使用本课猜想</option><option value="custom" ${s.predict&&s.question?.custom?'selected':''}>自定义题目</option></select></label><div class="sd-custom">${questionEditor(s.question?.custom?s.question:null)}</div>`:''}
      <div class="sd-end"><small role="status"></small>${button('saveEdit','完成','ok','sd-primary')}</div>`
    root.append(el);el.oncancel=e=>{e.preventDefault();closeEdit()}
    if(guess){const ask=q('[data-ask]');ask.onchange=()=>q('.sd-custom').hidden=ask.value!=='custom';ask.onchange()}
    el.onclick=e=>{
      e.stopPropagation();const a=e.target.closest('[data-deck]')?.dataset.deck
      if(a==='discard')return closeEdit()
      if(a!=='saveEdit')return
      try{
        const patch=options[q('[data-state]')?.value]?.[1],next={...s,...patch}
        // Choosing a new single-scene preset exits a captured comparison.
        if(patch){
          if(s.pair){delete next.pair;delete next.camera}
          if(s.guideIndex!=null&&!patch.guideIndex&&!patch.reveal)delete next.reveal
        }
        if(q('[data-method]')?.value==='steps')delete next.pair
        const ask=q('[data-ask]')?.value
        if(q('[data-meter]'))next.meterRange=+q('[data-meter]').value||undefined
        if(q('[data-method]'))next.showMethod=q('[data-method]').value==='steps'
        if(q('[data-picture]'))next.picture=q('[data-picture]').value
        if(q('[data-reading]'))next.readingMode=q('[data-reading]').value
        if(q('[data-view]')){
          const view=q('[data-view]').value
          delete next.fieldMode
          if(field&&view.startsWith('field-')&&patch?.guideIndex==null&&!patch?.slice){
            next.view='field';next.fieldMode=fieldMode(s.id,Number(view.slice(6)))
            for(const key of ['pair','camera','reveal','guideIndex','slice'])delete next[key]
          }else next.view=view.startsWith('field-')?'3d':view
        }
        delete next.question;delete next.predict
        if(ask&&ask!=='off')next.predict=true
        if(ask==='custom')next.question=readQuestion(el)
        note();deck().steps[i]=next;store.commit();closeEdit();steps(i)
      }catch(err){q('.sd-end small').textContent=err.message}
    }
    el.showModal()
  }
  async function handle(b){
    const a=b.dataset.deck,d=b.dataset,i=Number(b.closest('[data-order]')?.dataset.order),list=deck().steps
    if(a==='close'){root.close();return}
    if(d.editor){current=d.editor;return showPanel()}
    if(d.category){category=d.category;limit=35;return showPanel()}
    if(a==='more'){limit+=35;return showResults(true)}
    if(d.add){const r=itemMap.get(d.add);note();await store.append({id:r.id,kind:r.kind});steps(list.length-1);return}
    if(a==='empty')return replace(newSlides())
    if(a==='import')return q('[type=file]').click()
    if(a==='example'){current='demo';return showPanel()}
    if(d.template!=null||d.starter!=null){const [title,,steps]=templates[Number(d.template??d.starter)];return replace({...newSlides(),title,steps})}
    if(d.draft!=null)return replace(store.library[+d.draft])
    if(d.legacy!=null){const old=legacy.snapshot();return replace(d.legacy==='draft'?old.draft:old.library[+d.legacy])}
    if(a?.startsWith('drop-')){const n=+a.slice(5);if(confirm(`移除已保存的「${store.library[n].title}」吗？`)){store.remove(n);showPanel()}return}
    if(a==='settings')return edit(i)
    if(a==='up'||a==='down')return order(i,a==='up'?-1:1)
    if(a==='undo'&&undo){deck().steps=undo;undo=null;store.commit();steps();return}
    if(a==='remove'||a==='predict'){
      note();if(a==='remove')list.splice(i,1);else if(list[i].predict){delete list[i].predict;delete list[i].question}else list[i].predict=true
      store.commit();steps(Math.min(i,list.length-1));return
    }
    if(a==='book'){root.close();return book()}
    if(a==='play'||a==='go'){root.close();return start(a==='go'?i:0)}
    if(a==='save'){
      if(store.library.some(x=>x.title===deck().title)&&store.dirty&&!confirm('更新同名课单？换个标题可以另存。'))return
      const ok=store.store();current='saved';showPanel();message(ok?'已保存到本机课单库':'本机暂存空间不足，请及时导出');return
    }
    if(a==='json'||a==='pack'){
      message('正在准备所选内容…');const output=await store.payload()
      if(a==='json')downloadText(JSON.stringify(output),safeLessonTitle(output.title)+'.json','application/json')
      else await saveSlides(output)
      message('已导出。所选教材页包含在内，班级与课堂记录留在本机。')
    }
  }
  root.onclick=async e=>{
    const b=e.target.closest('button');if(!b||busy||b.disabled)return
    e.stopPropagation();busy=true
    try{await handle(b)}catch(err){message(err.message)}finally{busy=false}
  }
  let dragged=-1
  root.ondragstart=e=>{dragged=Number(e.target.closest('[data-order]')?.dataset.order);if(Number.isInteger(dragged))e.dataTransfer.effectAllowed='move'}
  root.ondragover=e=>{if(dragged>=0&&e.target.closest('[data-order]'))e.preventDefault()}
  root.ondrop=e=>{if(dragged<0)return;e.preventDefault();const i=Number(e.target.closest('[data-order]')?.dataset.order);if(Number.isInteger(i))order(dragged,i-dragged);dragged=-1}
  root.ondragend=()=>dragged=-1
  root.onclose=()=>{if(root.open)return;plates.dispose();closeEdit();clearTimeout(queryTimer);clearTimeout(toastTimer);root.replaceChildren()}
  root.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'&&!e.isComposing){e.preventDefault();if(e.repeat||root.inert)return;if(selection)closeEdit();else root.close()}}
  return {show,title}
}

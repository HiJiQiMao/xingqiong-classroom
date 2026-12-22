import './plan-library.css'
import {
  createElement, ArrowUp, ArrowDown, ArrowRight, ChevronDown, Play, Plus, FilePlus2, FileDown, FileUp,
  ListChecks, BookMarked, Pencil, CircleCheck, GripVertical, Trash2, X, Sun, Orbit, Waves, Mountain,
  FolderOpen, Search, PanelsTopLeft, MonitorPlay, ClipboardCheck, RefreshCw, Trophy, Files, Save
} from 'lucide'
import { routes } from './plan.js'
import { getCourse, lesson } from './arena.js'
import { stations } from './physics3.js'
import { esc } from './offline.js'

const icons = new Map()
function icon(ref,size=18) {
  const keyCache=icons.get(ref) || new Map()
  if(!icons.has(ref))icons.set(ref,keyCache)
  if(!keyCache.has(size))keyCache.set(size,createElement(ref,{width:size,height:size,'aria-hidden':true,'stroke-width':1.8}).outerHTML)
  return keyCache.get(size)
}
const control = (key,ref,label,sty='',extra='')=>
  `<button type="button" data-pl="${key}" class="${sty}" ${extra}>${ref?icon(ref):''}${label}</button>`
const smallControl = (key,ref,label,disabled=false)=>
  control(key,ref,'','pl10-small',`title="${esc(label)}" aria-label="${esc(label)}" ${disabled?'disabled':''}`)
const templates=[Sun,Orbit,Waves,Mountain]

function step(row,i,count) {
  const c=getCourse(row), name=row.rig?stations[row.id].name:lesson(row).name
  const desc=[c.subject,row.rig?'三维探究':c.instrument?'实验台':'三维场景',c.title].join(' · ')
  return `<li data-step-index="${i}">
    <span class="pl10-grip" draggable="true" title="拖动排序" aria-hidden="true">${icon(GripVertical,16)}</span>
    <span class="pl10-no">${String(i+1).padStart(2,'0')}</span>
    <button type="button" class="pl10-step" data-pl="go" title="从第 ${i+1} 站开始串讲">
      <strong>${esc(name)}</strong><small>${esc(desc)}</small>
    </button>
    <div class="pl10-order">
      ${smallControl('up',ArrowUp,'上移第 '+(i+1)+' 站',i===0)}
      ${smallControl('down',ArrowDown,'下移第 '+(i+1)+' 站',i+1===count)}
      ${smallControl('drop',X,'移除第 '+(i+1)+' 站')}
    </div>
  </li>`
}

function libraryRow(p,i,isDemo) {
  const subjects=[...new Set(p.rows.map(r=>getCourse(r).subject))]
  const description=isDemo?routes[i][1]:p.rows.map(r=>r.rig?stations[r.id].name:lesson(r).name).join('、')
  const sub=subjects.join(' · ') + '　' + p.rows.length + ' 站'
  return `<div class="pl10-file" data-file-index="${i}">
    <button type="button" data-pl="${isDemo?'template':'load'}" title="${isDemo?'使用示范课':'载入课单'} · ${esc(description)}">
      <span class="pl10-figure pl10-tone${isDemo?i:'-saved'}">${icon(isDemo?templates[i]:BookMarked,21)}</span>
      <span class="pl10-entry"><b>${esc(p.title)}</b><small>${esc(sub)}</small></span>
      ${isDemo?icon(ArrowRight,17):''}
    </button>
    ${isDemo?'':smallControl('remove',Trash2,'删除存档「'+p.title+'」')}
  </div>`
}
const presets=routes.map(([title,,items])=>({title,rows:items.map(([id,index])=>({id,index}))}))
const createBlank = () => `<div class="pl10-blank">
  <div class="pl10-paper" aria-hidden="true"><span></span><span></span><span>${icon(ListChecks,37)}</span><b>${icon(Plus,18)}</b></div>
  <strong>添加第一站</strong>
  <p>搜索课件和实验，按上课顺序放进课单。<br>也可以直接选用一份示范课。</p>
  ${control('search',Search,'快搜选课','pl10-main')}
</div>`

export function mountPlans(host,{plan,notify}){
  const api=plan.editor
  const root=document.createElement('div')
  root.className='pl10'
  host.replaceChildren(root)
  const q=(s)=>root.querySelector(s)
  let model=api.snapshot()
  let showDemo=!model.library.length, query='', tools=false, minutes=20, dragged=null, disposed=false
  const disabled=(condition)=>condition?'disabled':''
  const blank=()=>!model.draft.rows.length
  const say=(message)=>{
    if(notify)notify(message)
    else q('.pl10-status').textContent=message
  }
  function drafts() {
    const { draft }=model, rows=draft.rows, n=rows.length
    return `<div class="pl10-draft pl10-card">
      <div class="pl10-flex">
        <h2>当前课单</h2>
        <div class="pl10-buttons">${control('new',FilePlus2,'新建')}${control('import',FileUp,'导入')}</div>
      </div>
      <input type="file" accept=".json,application/json" hidden>
      <label class="pl10-name">
        ${icon(Pencil,17)}<input type="text" aria-label="课单名称" maxlength="38" placeholder="输入课单名称" value="${esc(draft.title)}" autocomplete="off">
        <span class="pl10-state"></span>
      </label>
      <div class="pl10-sequence pl10-flex">
        <b>教学顺序 <span>${n} / 10 站</span></b>
        ${n?control('search',Plus,'添加场景','pl10-add',disabled(n>=10)):''}
      </div>
      ${n ? `<ol class="pl10-steps">${rows.map((row,i)=>step(row,i,n)).join('')}</ol>`:createBlank()}
      <div class="pl10-bottom">
        ${control('tools',ChevronDown,'课单工具','pl10-tools',`aria-expanded="${tools}"`)}
        <div class="pl10-buttons">
          ${control('store',Save,'保存课单','pl10-store',disabled(!n))}
          ${control('start',Play,'开始串讲','pl10-main',disabled(!n))}
        </div>
      </div>
      <div class="pl10-extra" ${tools?'':'hidden'}>
        <div>${control('json',FileDown,'备份课单','',disabled(!n))}${control('paper',Files,'学生学案','',disabled(!n))}${control('key',ClipboardCheck,'教师答案','',disabled(!n))}
        ${api.canPack?control('pack',MonitorPlay,'随身课件','',disabled(!n)):''}${control('race',Trophy,'课单竞答','',disabled(!n))}
        ${draft.live?control('exit',PanelsTopLeft,'退出串讲'):''}</div>
        <div>
          <select aria-label="错题回练时长">${[10,20,30,45].map(t=>`<option value="${t}" ${minutes===t?'selected':''}>${t} 分钟</option>`).join('')}</select>
          ${control('review',RefreshCw,'按错题组课')}
        </div>
      </div>
      <div class="pl10-status" role="status"></div>
    </div>`
  }
  function status(){
    const saved=model.saved
    q('.pl10-state').innerHTML=saved?icon(CircleCheck,15)+'已保存':'草稿'
    q('.pl10-state').classList.toggle('saved',saved)
    q('[data-pl=store]').disabled=saved||blank()
  }
  function list(){
    const key=query.trim().toLowerCase()
    const items=showDemo?presets:model.library
    q('.pl10-files').innerHTML=items.map((p,i)=>{
      const match=showDemo||!key||[p.title,...p.rows.flatMap(r=>[getCourse(r).subject,getCourse(r).title,lesson(r).name,r.rig&&stations[r.id].name])].some(v=>v&&v.toLowerCase().includes(key))
      return match?libraryRow(p,i,showDemo):''
    }).join('')||`<div class="pl10-none">${icon(FolderOpen,32)}<b>${items.length?'没有匹配的课单':'还没有保存的课单'}</b><p>${items.length?'换个名称或学科试试。':'编排好教学顺序后，点「保存课单」即可在这里再次载入。'}</p></div>`
  }
  function renderLibrary(){
    q('.pl10-library').innerHTML=`
      <h2>课单库</h2>
      <div class="pl10-switch" role="group" aria-label="课单来源">
        ${control('saved',null,`已保存 ${model.library.length}`,'',`aria-pressed="${!showDemo}"`)}
        ${control('demos',null,'示范课','',`aria-pressed="${showDemo}"`)}
      </div>
      ${!showDemo&&model.library.length?`<label class="pl10-filter">${icon(Search,16)}<input type="search" value="${esc(query)}" aria-label="搜索已保存课单" placeholder="搜索课单、学科或场景"></label>`:''}
      <div class="pl10-files"></div>
      <p class="pl10-note">${showDemo?'选用示范课后，可调整站点或改名保存。':'保存在当前浏览器。改名后再保存，可以保留原课单。'}</p>`
    list()
  }
  function render(reason='state'){
    if(disposed)return
    model=api.snapshot()
    if(reason==='title'){
      status()
      return
    }
    if(reason==='library'){
      showDemo=false
      query=''
    }
    root.innerHTML=`<div class="pl10-board">${drafts()}<div class="pl10-library pl10-card"></div></div>`
    status()
    renderLibrary()
  }
  function focus(key,scope=root) {
    scope?.querySelector(`[data-pl="${key}"]:not(:disabled)`)?.focus({preventScroll:true})
  }
  function focusTitle(){
    const field=q('.pl10-name input')
    field.focus()
    field.select()
  }
  function order(i,j,action){
    if(!api.reorder(i,j))return
    const row=q(`[data-step-index="${j}"]`)
    focus(row.querySelector(`[data-pl="${action}"]:enabled`)?action:'go',row)
  }
  root.oninput=e=>{
    const f=e.target
    if(f.matches('.pl10-name input'))api.rename(f.value)
    if(f.matches('.pl10-filter input')){
      query=f.value
      list()
    }
  }
  root.onfocusout=e=>{
    if(e.target.matches('.pl10-name input'))e.target.value=model.draft.title
  }
  root.onkeydown=e=>{
    if(e.isComposing || e.key!=='Enter'||!e.target.matches('.pl10-name input'))return
    e.preventDefault()
    e.target.blur()
  }
  root.onchange=async e=>{
    if(e.target.matches('.pl10-extra select'))minutes=Number(e.target.value)
    if(!e.target.matches('input[type=file]'))return
    const source=e.target,file=source.files[0]
    if(!file)return
    source.value=''
    try{
      if(file.size>50000)throw Error()
      const fresh=JSON.parse(await file.text())
      if(!disposed&&root.contains(source)&&api.importDraft(fresh))say('已导入课单，可继续编辑')
    }catch{
      if(!disposed&&root.contains(source))say('导入失败，请选择有效的课单 JSON 文件')
    }
  }
  root.onclick=e=>{
    const b=e.target.closest('[data-pl]')
    if(!b||b.disabled)return
    const key=b.dataset.pl
    const i=Number(b.closest('[data-step-index]')?.dataset.stepIndex)
    const j=Number(b.closest('[data-file-index]')?.dataset.fileIndex)
    switch(key){
      case 'new':if(api.create())focusTitle();return
      case 'import':q('[type=file]').click();return
      case 'search':plan.search();return
      case 'store':if(api.store())say('已保存到课单库');return
      case 'start':plan.jump(0);return
      case 'go':plan.jump(i);return
      case 'up':order(i,i-1,key);return
      case 'down':order(i,i+1,key);return
      case 'drop':
        if(api.drop(i)){
          if(blank())focus('search')
          else focus('go',q(`[data-step-index="${Math.min(i,model.draft.rows.length-1)}"]`))
        }
        return
      case 'saved':
      case 'demos':
        showDemo=key==='demos'
        renderLibrary()
        focus(key)
        return
      case 'load':
      case 'template':
        if(key==='load'?api.load(j):api.use(j)){
          q('.pl10-draft').scrollIntoView({block:'nearest'})
          say(key==='load'?'已载入课单':'已应用示范课，可继续调整顺序')
        }
        return
      case 'remove':if(api.remove(j))say('已从课单库移除存档');return
      case 'tools':
        tools=!tools
        b.setAttribute('aria-expanded',String(tools))
        q('.pl10-extra').hidden=!tools
        if(tools)q('.pl10-extra').scrollIntoView({block:'nearest'})
        return
      case 'review':{
        const review=api.review(minutes)
        if(review===null)say('暂无错题。完成课堂测验后可按错题组课。')
        return
      }
      case 'exit':api.exit();return
      default:api.output(key)
    }
  }
  const mark=(r)=>{
    root.querySelectorAll('.pl10-target').forEach(el=>el.classList.remove('pl10-target'))
    r?.classList.add('pl10-target')
  }
  root.ondragstart=e=>{
    if(!e.target.matches('.pl10-grip'))return
    dragged=+e.target.closest('[data-step-index]').dataset.stepIndex
    e.dataTransfer.setData('text/plain',String(dragged+1))
    e.dataTransfer.effectAllowed='move'
  }
  root.ondragover=e=>{
    if(dragged===null)return
    const row=e.target.closest('[data-step-index]')
    if(!row)return mark(null)
    e.preventDefault()
    e.dataTransfer.dropEffect='move'
    if(!row.classList.contains('pl10-target'))mark(row)
  }
  root.ondrop=e=>{
    if(dragged===null)return
    e.preventDefault()
    const from=dragged
    dragged=null
    mark(null)
    order(from,Number(e.target.closest('[data-step-index]')?.dataset.stepIndex),'go')
  }
  root.ondragend=()=>{dragged=null;mark(null)}

  render()
  const unsubscribe=plan.subscribe(render)
  return ()=>{
    disposed=true
    unsubscribe()
    root.remove()
  }
}

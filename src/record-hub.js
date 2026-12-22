import './record-hub.css'
import {createElement, ClipboardList, ChartNoAxesCombined, ChevronRight, ChevronLeft, Download, Search, ArrowUpRight, Layers, BookOpen, Box, Hand, Presentation} from 'lucide'
import { allRecords, filterRecords, recordTime, recordsCSV, sources } from './record-index.js'
import { esc, downloadText } from './offline.js'

const icon=(token,size=18)=>createElement(token,{width:size,height:size,'stroke-width':1.85,'aria-hidden':true}).outerHTML
const categories={
  '':{icon:Layers, link:'progress', label:'学情分析', hint:'基础课堂按场景汇总，时间为最近访问。'},
  featured:{icon:BookOpen,link:'attempts',label:'练习记录',hint:'每次验证单独记录，可在练习记录中还原提交参数。'},
  practice:{icon:Hand,link:'practiceLog',label:'实操记录',hint:'每次提交单独记录，可在实操记录中回放操作。'},
  rig:{icon:Box,hint:'每次保存记为一轮。早期记录仅保留轮次。'},
  course:{icon:Presentation,link:'log',label:'课堂记录',hint:'每个场景汇总为一条，时间为最近访问。'},
}
const openLabels={course:'进入课堂',featured:'打开练习',practice:'进入实操',rig:'打开装置'}
const pageSize=10
function since(days){
  if(!days)return 0
  const d=new Date()
  d.setHours(0,0,0,0)
  d.setDate(d.getDate()-days+1)
  return d.getTime()
}
function rowMarkup(r,i) {
  const date=recordTime(r.at)
  return `<div class="rh-item">
    <button type="button" class="rh-entry" data-rh-row="${i}" aria-expanded="false" aria-controls="rh-detail-${i}">
      <span class="rh-lesson"><span class="rh-pict" data-kind="${r.type}">${icon(categories[r.type].icon)}</span><span class="rh-ident"><strong>${esc(r.title)}</strong><small>${sources[r.type]} · ${esc(r.subtitle)}</small></span></span>
      <span class="rh-summary">${esc(r.summary)}</span>
      <span class="rh-state" data-rh-result="${r.result}">${r.status}</span>
      <span class="rh-time">${date ? date.slice(0,16) : '时间未记录'}</span>
      ${icon(ChevronRight,16)}
    </button>
    <div class="rh-detail" id="rh-detail-${i}" hidden>
      <dl>${r.details.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <div class="rh-actions">
        ${categories[r.type].link?`<button type="button" data-rh-action="${categories[r.type].link}">${categories[r.type].label}${icon(ArrowUpRight,15)}</button>`:''}
        <button type="button" class="rh-solid" data-rh-launch="${r.key}">${openLabels[r.type]}${icon(ChevronRight,15)}</button>
      </div>
    </div>
  </div>`
}

function emptyMarkup(type,filtered){
  if(filtered)return `<div class="rh-blank"><span>${icon(Search,30)}</span><strong>没有匹配的记录</strong><p>试试其他关键词，或放宽筛选条件。</p><button type="button" data-rh-reset>清除筛选</button></div>`
  const options={
    '':['还没有教学记录','完成练习、保存实验或进入基础课堂后，就能在这里回看。','打开三角函数','featured:0:0'],
    featured:['还没有精品课练习','在任意一步点击「验证结果」，提交的答案和参数会保存在本机。','打开三角函数','featured:0:0'],
    practice:['还没有实操记录','完成一次配液、平抛测速或甲烷搭建后，提交结果即可回看。','开始溶液稀释','practice:dilute'],
    rig:['还没有三维实验数据','打开装置，设置实验参数，再点「运行并记录」。','打开卫星绕行','rig:planets'],
    course:['还没有上课记录','打开基础课堂后，这里会汇总各场景的最近访问和答题情况。','打开地球自转','course:earth:0']
  }
  const [title,hint,start,key]=options[type]
  return `<div class="rh-blank">
    <span>${icon(type?categories[type].icon:ClipboardList,35)}</span>
    <strong>${title}</strong><p>${hint}</p>
    <button type="button" class="rh-solid" data-rh-launch="${key}">${start} ${icon(ChevronRight,16)}</button>
  </div>`
}

export function mountRecords(host,{read,notify,launch,action}){
  const root=document.createElement('div')
  root.className='rh10'
  const q=sel=>root.querySelector(sel)
  let type='',page=0,rows=[],filtered=[]
  root.innerHTML=`
    <div class="rh-tabs" role="group" aria-label="记录来源">${Object.entries(categories).map(([key,cat])=>`<button type="button" data-rh-type="${key}">${icon(cat.icon)}<span>${sources[key] || '全部记录'}</span><small></small></button>`).join('')}</div>
    <div class="rh-panel">
      <div class="rh-toolbar">
        <label>${icon(Search,17)}<input type="search" aria-label="搜索教学记录" placeholder="搜索课题、场景或读数"></label>
        <select class="rh-results" aria-label="筛选结果"><option value="">全部结果</option><option value="pass">正确或达标</option><option value="miss">答错或未通过</option><option value="other">其他记录</option></select>
        <select class="rh-period" aria-label="筛选记录时间"><option value="0">全部时间</option><option value="1">今天</option><option value="7">近 7 天</option><option value="30">近 30 天</option></select>
        <button type="button" data-rh-export>${icon(Download,17)}导出 CSV</button>
      </div>
      <div class="rh-info"><div><strong role="status" class="rh-total"></strong><span></span></div><button type="button" data-rh-action=""></button></div>
      <div class="rh-columns" aria-hidden="true"><span>课题与来源</span><span>记录摘要</span><span>结果</span><span>时间</span></div>
      <div class="rh-rows"></div>
      <div class="rh-pages"><button type="button" data-rh-page="-1" aria-label="上一页">${icon(ChevronLeft)}</button><span></span><button type="button" data-rh-page="1" aria-label="下一页">${icon(ChevronRight)}</button></div>
    </div>
  `
  host.replaceChildren(root)
  const search=q('input'), result=q('.rh-results'), period=q('.rh-period')
  function render(){
    const query=search.value
    filtered=filterRecords(rows,{type,query,result:result.value,since:since(+period.value)})
    const filteredByUser=!!(query.trim()||result.value||+period.value)
    const pages=Math.ceil(filtered.length/pageSize)
    page=Math.max(0, Math.min(page,pages-1))
    const start=page*pageSize
    const cat=categories[type]
    for(const btn of root.querySelectorAll('[data-rh-type]')){
      btn.setAttribute('aria-pressed', String(btn.dataset.rhType===type))
    }
    q('.rh-toolbar').hidden=!rows.length
    q('.rh-total').textContent=(filteredByUser?'找到 ':'共 ')+filtered.length+' 条'
    q('.rh-info span').textContent=rows.length ? cat.hint : '仅当前浏览器'
    const shortcut=q('.rh-info button')
    shortcut.hidden=!cat.link
    if(cat.link){
      shortcut.dataset.rhAction=cat.link
      shortcut.innerHTML=icon(type?ClipboardList:ChartNoAxesCombined,17)+cat.label+icon(ArrowUpRight,15)
    }
    q('[data-rh-export]').disabled=!filtered.length
    q('[data-rh-export]').title='导出全部匹配记录，包括其他分页'
    q('.rh-columns').hidden=!filtered.length
    q('.rh-rows').innerHTML=filtered.length ? filtered.slice(start,start+pageSize).map((r,i)=>rowMarkup(r,start+i)).join('') : emptyMarkup(type,filteredByUser)
    q('.rh-pages').hidden=pages<=1
    q('.rh-pages span').textContent=`第 ${page+1} / ${pages} 页`
    q('[data-rh-page="-1"]').disabled=page===0
    q('[data-rh-page="1"]').disabled=page+1>=pages
  }
  function refresh(){
    rows=allRecords(read)
    for(const btn of root.querySelectorAll('[data-rh-type]')){
      const id=btn.dataset.rhType
      btn.querySelector('small').textContent=id ? rows.filter(r=>r.type===id).length : rows.length
    }
    render()
  }
  function reset(){
    page=0
    search.value=result.value=''
    period.value='0'
    render()
  }
  search.oninput=result.onchange=period.onchange=()=>{page=0;render()}
  root.onclick=e=>{
    const button=e.target.closest('button')
    if(!button||button.disabled)return
    const d=button.dataset
    if(d.rhLaunch)return launch(d.rhLaunch)
    if(d.rhAction)return action(d.rhAction)
    if(d.rhType!==undefined){
      type=d.rhType
      page=0
      render()
    }else if(d.rhReset!==undefined) reset()
    else if(d.rhRow!==undefined){
      const panel=q('#rh-detail-'+d.rhRow)
      panel.hidden=!panel.hidden
      button.setAttribute('aria-expanded',String(!panel.hidden))
    }else if(d.rhPage){
      page+=Number(d.rhPage)
      render()
      root.scrollIntoView({block:'start'})
      q('.rh-entry')?.focus({preventScroll:true})
    }else if(d.rhExport!==undefined && filtered.length){
      downloadText(recordsCSV(filtered), '星穹课堂-教学记录-'+recordTime(Date.now()).slice(0,10)+'.csv','text/csv')
      notify?.('已生成 '+filtered.length+' 条教学记录')
    }
  }
  refresh()
  return ()=>root.remove()
}

import { esc, downloadText } from '../offline.js'
import { pictures, removePicture } from './notebook.js'
import { icon, podiumButton } from './icons.js'

function time(date) {
  return new Date(date).toLocaleString('zh-CN', { month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit' })
}
function dataUrl(blob) {
  return new Promise((resolve,reject)=>{
    const reader = new FileReader()
    reader.onload=()=>resolve(reader.result); reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(blob)
  })
}
export function downloadImage(record) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(record.blob)
  a.download = `${String(record.title).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,68)}-${record.date}.png`
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href), 10000)
}
async function exportAlbum(items, title) {
  const pages=[]
  for(const item of [...items].reverse()) {
    const url=await dataUrl(item.blob)
    pages.push(`<figure><figcaption>${esc(time(item.date))}　${esc(item.caption||item.title)}</figcaption><img src="${url}" alt="${esc(item.title)}"></figure>`)
  }
  const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · 课堂图册</title><style>body{color:#142846;font:18px/1.6 system-ui,sans-serif;max-width:1260px;margin:auto;padding:3vw}h1{font-size:1.45em}figure{margin:2em 0;break-inside:avoid}img{width:100%;border:1px solid #e0e7f3;border-radius:16px}figcaption{padding-bottom:.65em}</style><h1>${esc(title)} · 课堂图册</h1>${pages.join('')}</html>`
  downloadText(html, String(title).slice(0,68)+'-课堂图册.html')
}

export function showAlbum({course, title}) {
  const trigger=document.activeElement
  const dialog=document.createElement('dialog')
  dialog.className='pd-album';dialog.setAttribute('aria-label','本课截图笔记')
  dialog.innerHTML=`<header><div><small>本课截图笔记</small><h2>${esc(title)}</h2></div>${podiumButton('album-close','close','关闭图册')}</header><div class="pd-pages"></div><footer><span role="status">正在读取本课笔记…</span>${podiumButton('album-export','download','导出图册',true)}</footer>`
  const content=dialog.querySelector('.pd-pages'),hint=dialog.querySelector('[role=status]'),output=dialog.querySelector('[data-podium=album-export]')
  document.body.append(dialog)
  let records=[],urls=[]
  const cleanup=()=>{urls.forEach(url=>URL.revokeObjectURL(url));urls=[]}
  function render() {
    cleanup()
    content.innerHTML=records.length ? records.map((item,i)=>{
      const url=URL.createObjectURL(item.blob);urls.push(url)
      return `<figure data-picture="${i}"><a href="${url}" aria-label="放大第 ${i+1} 张笔记"><img src="${url}" alt="${esc(item.title)}" loading="lazy"></a><figcaption><div><small>${item.temporary?'本页暂存 · ':''}${esc(time(item.date))}</small><p>${esc(item.caption||item.title)}</p></div>${podiumButton('download','download','保存这张 PNG')}${podiumButton('remove','clear','移除这张截图')}</figcaption></figure>`
    }).join('') : `<div class="pd-empty">${icon('save',34)}<strong>留下一张课堂画面</strong><p>打开白板，点「存入笔记」保存当前画面和批注。</p></div>`
    output.disabled=!records.length
    hint.textContent=records.some(x=>x.temporary)?'存在临时截图，请在关闭课堂前导出。':`共 ${records.length} 张 · 仅保存在本机`
  }
  dialog.onclose=()=>{cleanup();dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true})}
  dialog.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'&&content.querySelector('.pd-large')){e.preventDefault();content.querySelector('.pd-large').classList.remove('pd-large')}}
  dialog.onclick=async e=>{
    const link=e.target.closest('a'),button=e.target.closest('button')
    if(link){e.preventDefault();link.closest('figure').classList.toggle('pd-large');return}
    if(!button)return
    const action=button.dataset.podium
    if(action==='album-close')return dialog.close()
    const index=Number(button.closest('figure')?.dataset.picture)
    const item=records[index]
    if(action==='download'&&item)return downloadImage(item)
    if(action==='remove'&&item&&confirm('移除这张课堂截图？文字笔记和原教材都会保留。')){
      try { await removePicture(item);records.splice(index,1);render() }
      catch {hint.textContent='未能移除，请稍后再试。'}
    }
    if(action==='album-export'&&records.length){
      output.disabled=true;hint.textContent='正在生成离线图册…'
      try {await exportAlbum(records,title);hint.textContent='已生成离线图册，分享前请检查所选画面。'}
      catch {hint.textContent='导出失败，可逐张保存 PNG。'}
      finally {output.disabled=false}
    }
  }
  output.disabled=true;dialog.showModal()
  pictures(course).then(data=>{if(dialog.open){records=data;render()}})
}

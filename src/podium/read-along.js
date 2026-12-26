import {esc} from '../offline.js'
import {icon} from './icons.js'
import {wordGap,sentences,readMode} from '../library/word-gap.js'
import './read-along.css'

// Keep the illustration unobstructed. A right-hand page (bottom on phones)
// carries the original sentences. Only the selected word is withheld.
export function readAlong(dialog,lines,say,translate){
  const q=s=>dialog.querySelector(s),button=(k,word,glyph)=>`<button type="button" data-read="${k}" aria-pressed="false" title="${word}" aria-label="${word}">${icon(glyph,18)}<span>${word}</span></button>`
  const page=document.createElement('section');page.className='ra-page';page.setAttribute('aria-label','大屏跟读');page.hidden=true
  q('.l12-left').append(page)
  q('.l12-voice').insertAdjacentHTML('afterbegin',button('read','跟读','book')+button('gap','遮词','scan'))
  let mode='',part=-1,quiz=false,shown=false,zh=false,speaking=-1,lead=-1
  const teaching=()=>dialog.classList.contains('l12-cinema')
  const visible=()=>teaching()&&!!mode&&!quiz&&part>=0
  const focus=i=>{
    if(i===speaking)return
    speaking=i
    const live=page.querySelector('[data-echo].speaking')
    if(live)live.classList.remove('speaking')
    const current=i>=0?page.querySelector(`[data-echo="${i}"]`):null
    if(current){current.classList.add('speaking');current.scrollIntoView({block:'nearest',behavior:'instant'})}
  }
  const read=q('[data-read=read]'),gap=q('[data-read=gap]')
  function show(){
    const active=visible()
    dialog.classList.toggle('ra-open',active);dialog.classList.toggle('ra-gap',active&&mode==='gap')
    page.hidden=!active
    for(const el of [read,gap]){
      el.setAttribute('aria-pressed',String(active&&mode===el.dataset.read));el.disabled=quiz
    }
    if(!active)return
    const [line,translation,key,hint]=lines[part],masked=mode==='gap'&&!shown
    const entries=sentences(line).map((s,i)=>{
      const parts=wordGap(s,key)
      if(parts)lead=i
      const words=parts?`${esc(parts[0])}${masked?`<span class="ra-blank" role="img" aria-label="空格">${parts[1].trim().split(/\s+/).map(word=>`<i style="width:${Math.min(5,word.length*.48+.43)}em"></i>`).join('')}</span>`:`<mark>${esc(parts[1])}</mark>`}${esc(parts[2])}`:esc(s)
      return `<button type="button" lang="en" data-echo="${i}" ${speaking===i?'class="speaking"':''}><b>0${i+1}</b><span>${words}</span></button>`
    }).join('')
    page.innerHTML=`<div class="ra-header"><strong>${mode==='gap'?'听音补词':'逐句跟读'}</strong><small>第 ${part+1} 幕</small><button type="button" data-read="close" aria-label="收起跟读">${icon('close')}</button></div>
      <div class="ra-lines" tabindex="0">${entries}<p ${zh?'':'hidden'}>${esc(translation)}</p></div>
      <div class="ra-footer"><button type="button" data-read="key" class="ra-word" aria-label="听重点词句">${icon('play',17)}${masked?'听缺少的词':`<span lang="en">${esc(key)}</span>`}</button>
      ${mode==='gap'?`<button type="button" data-read="reveal" aria-pressed="${shown}">${shown?'再遮一次':'揭晓答案'}</button>`:`<span>${esc(hint)}</span>`}</div>`
  }
  function open(value){
    const next=readMode(value)
    if(quiz&&next)return
    mode=next;shown=false;show()
  }
  function escape(){
    if(!visible())return false
    if(mode==='gap'&&shown){shown=false;show();q('[data-read=reveal]')?.focus({preventScroll:true})}
    else{const target=mode==='gap'?gap:read;open('');target.focus({preventScroll:true})}
    return true
  }
  function click(el){
    const {read:action,echo}=el.dataset
    if(echo!=null){say(sentences(lines[part][0])[+echo],el);return true}
    if(!action)return false
    if(action==='key')say(lines[part][2],el)
    if(action==='close'){open('');read.focus({preventScroll:true})}
    if(action==='reveal'){
      shown=!shown;show();q('[data-read=reveal]').focus({preventScroll:true})
      if(shown)q(`[data-echo="${lead}"]`)?.scrollIntoView({block:'nearest',behavior:'instant'})
    }
    if(action==='read'||action==='gap')open(mode===action?'':action)
    return true
  }
  function hear(state,job){
    const step=job?.sentence??job?.source?.dataset?.echo??job?.source?.dataset?.sentence??(job?.source?.dataset?.read==='key'?lead:-1)
    focus(state==='playing'?Number(step):-1)
  }
  function sync(i,playing){
    if(i===part&&playing===quiz&&visible()===!page.hidden)return
    if(i!==part){part=i;shown=false;speaking=-1;lead=-1;zh=translate()}
    quiz=playing;show()
  }
  function translated(enabled){
    zh=enabled
    if(enabled&&teaching()&&!mode)open('read')
    const caption=page.querySelector('p')
    if(caption){caption.hidden=!enabled;if(enabled&&visible())caption.scrollIntoView({block:'nearest',behavior:'instant'})}
  }
  return {click,sync,open,hear,translated,escape,get mode(){return mode}}
}

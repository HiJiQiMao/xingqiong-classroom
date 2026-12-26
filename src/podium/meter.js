import {meterRanges,measurementStory,numberKey} from '../library/measurement-steps.js'
import {icon} from './icons.js'
import './meter.css'

export function meterTools(d,c,api){
  const q=s=>d.querySelector(s),volt=c.index===84
  const detail=document.createElement('div')
  const label=volt?'量程与读数':'分步读数'
  const host=q('.l12-summary')
  host.insertAdjacentHTML('beforeend',`<button class="ms-open" type="button" data-gauge="steps" aria-label="${label}" title="${label}" aria-pressed="false">${icon('settings')}<span>${label}</span></button>`)
  const button=q('[data-gauge=steps]')
  detail.className='ms-read';detail.hidden=true;detail.setAttribute('aria-label',label)
  detail.innerHTML=`<div class="ms-top"><strong>${label}</strong><button type="button" data-gauge="steps" aria-label="收起分步读数" title="收起分步读数">${icon('close')}</button></div>
    ${volt?`<div class="ms-ranges">${meterRanges.map(v=>`<button type="button" data-span="${v}" aria-label="${v} 伏量程">${v} V</button>`).join('')}</div>`:''}
    <div class="ms-formula">${['第一步','第二步','第三步'].map((text,i)=>`<button type="button" data-gauge="show" data-equation="${i}"><span><i>${i+1}</i><b>${text}</b></span><strong></strong></button>`).join('')}</div>
    <button type="button" data-gauge="exam">${icon('observe')}独立读数</button>`
  q('.l12-view').append(detail)
  const lines=[...detail.querySelectorAll('[data-equation]')]
  let previous,limit=-1
  function render(){
    if(detail.hidden)return
    const {t,range}=api.state(),key=t+'-'+range
    if(key===previous)return
    const rows=measurementStory(c.index,t,range);previous=key
    for(const [i,[label,data]]of rows.entries()){
      const el=lines[i],visible=i<=limit
      el.querySelector('b').textContent=label;el.querySelector('strong').textContent=visible?data:'点此揭开';el.setAttribute('aria-expanded',String(visible))
    }
  }
  function close(){
    if(detail.hidden)return false
    detail.hidden=true;d.classList.remove('ms-breakdown');button.setAttribute('aria-pressed','false');api.resize();button.focus({preventScroll:true});return true
  }
  function open(){
    api.prepare();api.ensureFocus();limit=-1;previous=null;d.classList.add('ms-breakdown');detail.hidden=false;button.setAttribute('aria-pressed','true')
    render();api.resize();lines[0].focus({preventScroll:true})
  }
  function handle(b){
    const {gauge,equation}=b.dataset
    if(gauge==='steps'){if(!close())open();return true}
    if(gauge==='show'){limit=Number(equation)===limit?limit-1:Number(equation);previous=null;render();return true}
    if(gauge==='exam'){close();api.exam();return true}
    if(gauge==='practice'||['compare','focus'].includes(b.dataset.act)||['pair','overlay','precision'].includes(b.dataset.podium))close()
    return false
  }
  return {render,handle,close,get active(){return !detail.hidden}}
}

// The pad writes to the actual input and selection. A keyboard or pasted number
// uses the existing validation, precision checks and saved exercise statistics.
export function numberPad(section){
  const input=section.querySelector('input'),btn=section.querySelector('[data-gauge=keys]')
  const pad=document.createElement('div');pad.className='ms-pad';pad.setAttribute('aria-label','输入读数')
  pad.innerHTML=['1','2','3','4','5','6','7','8','9','0','.','back','clear'].map(k=>`<button type="button" data-digit="${k}" aria-label="${k==='.'?'小数点':k==='back'?'退一位':k==='clear'?'重填':k}">${k==='back'?'⌫':k==='clear'?'重填':k}</button>`).join('')
  section.append(pad)
  function open(on){
    pad.hidden=!on;btn.setAttribute('aria-pressed',String(on));input.inputMode=on?'none':'decimal'
    if(on)input.focus({preventScroll:true})
  }
  function press(key){
    if(input.disabled)return
    const {value,cursor}=numberKey(input.value,key,input.selectionStart,input.selectionEnd)
    input.value=value;input.setSelectionRange(cursor,cursor);input.removeAttribute('aria-invalid');input.focus({preventScroll:true})
  }
  pad.onpointerdown=e=>e.preventDefault()
  pad.onclick=e=>{const k=e.target.closest('button')?.dataset.digit;if(k){e.stopPropagation();press(k)}}
  open(!!section.closest('.l12-cinema')&&innerWidth>=760&&innerHeight>=550)
  return {toggle:()=>open(pad.hidden),close(){open(false);btn.hidden=true}}
}

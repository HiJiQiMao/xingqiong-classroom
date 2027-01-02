import {seaGauge} from './plan.js'

// Keep the instrument's unrounded surface-relative observation. The same
// reading drives the gauge above water and the A/B comparison under it.
export function addLevel(gear){
 const saved=gear.samples
 if(saved.length>=2){saved.length=0;return}
 if(!gear.submerged)return
 saved.push({depth:Math.max(0,-gear.height),pressure:seaGauge(gear.height)})
}
export function depthComparison(samples){
 if(samples.length!==2)return null
 const [a,b]=samples
 return {depth:b.depth-a.depth,pressure:b.pressure-a.pressure}
}
export const levelMarkup=()=>`
 <div class="co-wet-meter">
  <div class="co-switches">
   <button type="button" data-coast="lamp" aria-pressed="true">关闭补光</button>
   <button type="button" data-coast="record">记录 A 点</button>
  </div>
  <div class="co-levels" aria-live="polite" hidden></div>
 </div>`
export function syncDepth(panel,gear){
 const samples=gear.samples
 const capture=panel.querySelector('[data-coast=record]')
 const lamp=panel.querySelector('[data-coast=lamp]')
 const display=panel.querySelector('.co-levels')
 lamp.setAttribute('aria-pressed',String(gear.lamp))
 lamp.textContent=gear.lamp?'关闭补光':'开启补光'
 capture.textContent=['记录 A 点','记录 B 点','清除记录'][samples.length]
 display.hidden=!samples.length
 const delta=depthComparison(samples)
 const signed=(x,n)=>Math.abs(x)<.5*10**(-n)?(0).toFixed(n):(x>0?'+':'')+x.toFixed(n)
 const rows=samples.map(({depth,pressure},i)=>[i?'B 点':'A 点',depth.toFixed(2),pressure.toFixed(1)])
 if(delta)rows.push(['B − A',signed(delta.depth,2),signed(delta.pressure,1)])
 display.replaceChildren(...rows.map(row=>{
  const values=document.createElement('div')
  for(const [i,k]of row.entries()){
   const span=document.createElement('span')
   span.textContent=k+['',' m',' kPa'][i]
   values.append(span)
  }
  return values
 }))
 if(samples.length){
  const help=document.createElement('small')
  help.textContent=delta?'差值先计算，后四舍五入。':'调整放缆长度，记录另一深度。'
  display.append(help)
 }
}

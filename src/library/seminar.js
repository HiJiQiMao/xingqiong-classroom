import {liveMath} from './math-live.js'
import {esc} from '../offline.js'
import {createElement,Check,Play,Target,Spline} from 'lucide'
const glyph=(icon,size=18)=>createElement(icon,{width:size,height:size,'stroke-width':1.8,'aria-hidden':true}).outerHTML
const topics=['有理数乘法','正方体展开图','轴对称与最短路径','勾股定理','一次函数','沿表面的最短路径','圆周角','二次函数的平移','配方法','反比例函数','圆锥的侧面展开图','不等式的性质']
export function seminar(d,course,row,record,isSpace,steps){
 const q=s=>d.querySelector(s),idx=course.index
 const completed=new Set(Array.isArray(record.mathSolved)?record.mathSolved.filter(n=>Number.isInteger(n)&&n>=0&&n<4):[])
 let step=Number.isInteger(record.mathStep)&&steps[record.mathStep]?record.mathStep:0,shown=null
 if(!isSpace){
  d.classList.add('seminar');q('.l12-tag').innerHTML=glyph(Spline,17)+'数学精讲'
  q('.l12-kind').innerHTML=`<small>${esc(course.book)}<i></i>${topics[idx]}</small><strong>${esc(row[1])}</strong>`
  q('.l12-control').append(q('[data-act=record]'))
  q('.l12-range-title').append(q('[data-act=reset]'))
  const input=q('.l12-axis input');input.setAttribute('aria-describedby','m12-goal')
 }else d.classList.add('seminar-3d')
 function panel(){
  const [,,title,reason,formula,goal]=steps[step];shown=null
  return `<div class="m12-flow">${isSpace?'':`<div class="m12-stage-count"><span>分步探究</span><span>0${step+1} <i>/</i> 04</span></div>`}
   <nav class="m12-nav" aria-label="推导步骤">${steps.map(([label],k)=>`<button data-reason="${k}" aria-pressed="${step===k}" ${step===k?'aria-current="step"':''} data-ok="${completed.has(k)}">${esc(label)}<i></i></button>`).join('')}</nav>
   <h2>${esc(title)}</h2><p>${esc(reason)}</p>
   <div class="m12-equation" lang="zh-Hans"><div class="m12-example"><small>本步示例</small><span>${esc(formula)}</span></div><div class="m12-current"><small>当前画面</small><span data-math-current></span></div></div>
   <section class="m12-goal"><div><b>${glyph(Target,16)}动手验证</b><button data-act="showMove">${glyph(Play,14)}演示这步</button></div>
   <p id="m12-goal">${esc(goal)}</p><p data-goal-status role="status" hidden></p></section></div>`
 }
 function sync(t,manual=false){
  const goal=q('[data-goal-status]');if(!goal)return
  // A moving animation can cross the target without completing a learner's task.
  const yes=Math.abs(t-steps[step][1])<.000501
  if(manual&&yes&&!completed.has(step)){
   completed.add(step);record.mathSolved=[...completed];q(`[data-reason="${step}"]`).dataset.ok='true'
  }
  const live=q('[data-math-current]'),value=liveMath(idx,step,t)
  if(live.textContent!==value)live.textContent=value
  const state=yes?completed.has(step)?'done':'preview':'try'
  if(shown===state)return
  shown=state;goal.hidden=!yes;goal.dataset.state=state
  const equation=q('.m12-equation'),same=steps[step][4].replace(/\s/g,'')===value.replace(/\s/g,'')
  equation.querySelector('.m12-example').hidden=yes&&same
  goal.innerHTML=yes?`${glyph(state==='done'?Check:Target,16)}<span>${esc(steps[step][6])}${state==='preview'?'<small>已到示例位置，自己调一次就能完成这步。</small>':''}</span>`:''
  q('.m12-goal').dataset.reached=String(yes)
 }
 return {get step(){return step},get target(){return steps[step][1]},get last(){return step===steps.length-1},get previous(){return steps[step-1]?.[1]??(steps[step][1]<.6?1:0)},select(k){if(steps[k]){step=k;record.mathStep=step}},panel,sync}
}

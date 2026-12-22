import {altitude,throat,loadBalance,rainBudget} from './rigs/geography.js'
import {esc} from '../offline.js'
import {createElement,ChevronRight,StepForward,StepBack,Move3d,MousePointer2,Target,ChartNoAxesCombined,Camera,Lightbulb,MousePointerClick,RotateCcw,ChevronDown,Check,Box,ArrowUpRight,Activity,X,AlignVerticalJustifyCenter,Orbit} from 'lucide'
import {measure,increment} from './parameters.js'
import {guides} from './prompts.js'
import {circuitState} from './rigs/electricity.js'
import {gasState,engineState,fluxState} from './rigs/laws.js'
const icon=(ref,size=16)=>createElement(ref,{width:size,height:size,'stroke-width':1.75,'aria-hidden':true}).outerHTML
const categories={测量:[80,81,84],光学:[8,9,10,11,12,13,14,15,89,90,101],热学:[0,3,5,6,7,39,40,41,42,99],流体:[18,27,28,29,30,31,32],电磁:[43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,78,79,84,85,91,92,93,94,95,96,97,98,102,107,108,109]}
export function family(c){if(c.group!=='physics')return {地理:'地球科学',数学:'空间几何',化学:'微观结构',生物:'生命科学'}[c.subject]||c.subject
 return Object.keys(categories).find(k=>categories[k].includes(c.index))||'力学'}
const tasks={
 42:['曲轴转角','活塞高度',t=>engineState(t).piston,v=>Math.round((v+.1)/1.34*100)+'%',-.1,1.24],
 41:['压缩程度','气体温度',t=>gasState(t,false).kelvin,v=>v.toFixed(1)+' K',300,410],
 99:['体积','气体压强',t=>gasState(t,true).pressure,v=>v.toFixed(1)+' kPa',0,200],
 35:['右力臂','右侧力矩',t=>4*(1+4*t),v=>+v.toFixed(1)+' N·m',0,20,12],
 34:['摆角','动能占比',t=>(Math.cos((2*t-1)*Math.PI*2/9)-Math.cos(2*Math.PI/9))/(1-Math.cos(2*Math.PI/9)),v=>Math.round(100*v)+'%',0,1],
 88:['摆长','周期',t=>2*Math.PI*Math.sqrt((.25+t)/9.8),v=>v.toFixed(3)+' s',0,2.5],
 95:['转角','感应电动势',t=>fluxState(t).voltage,v=>+v.toFixed(2)+' V',-10,10,0],
 69:['下落时间','下落距离',t=>t*t*20,v=>+v.toFixed(2)+' m',0,20],
 27:['深度','液体压强',t=>10*t,v=>+v.toFixed(1)+' kPa',0,10],
 29:['浸入比例','浮力',t=>t*10,v=>+v.toFixed(1)+' N',0,10],
 14:['物距','像距',t=>10*(15+15*t)/(5+15*t),v=>+v.toFixed(2)+' cm',10,30,20],
 11:['入射角','折射角',t=>Math.asin(Math.sin(75*t*Math.PI/180)/1.33)*180/Math.PI,v=>+v.toFixed(1)+'°',0,50],
 76:['角速度','向心力',t=>(1+t*3)**2,v=>+v.toFixed(2)+' N',0,16],
 105:['抛出高度','射程',t=>5*Math.sqrt((1+8*t)/5),v=>+v.toFixed(2)+' m',0,7],
}
for(const i of [20,21,68])tasks[i]=[i===68?'伸长量':i===21?'钩码质量':'拉力',i===68?'弹力':'伸长量',t=>t*(i===68?20:10),v=>+v.toFixed(2)+(i===68?' N':' cm'),0,i===68?20:10]
for(const [idx,x,label,key,unit,max,reference] of [
 [46,'负载电阻','回路电流','current','A',2],[47,'第二支路电流','干路电流','current','A',1.5],[48,'电源电压','电流','current','A',1],[49,'第二段电阻','第二段电压','u2','V',6,3],
 [51,'滑片位置','电路电流','current','A',1.2],[52,'调光电阻','灯泡功率','power','W',6],[54,'气敏电阻','信号电压','u1','V',6,3],[55,'电压','电流','current','A',1],
 [56,'第二段电阻','总电阻','total','Ω',6],[57,'灯端电压','灯泡功率','power','W',3],[98,'相对光照','信号电压','u2','V',6,3],[108,'外接电阻','端电压','u2','V',6]
])tasks[idx]=[x,label,t=>circuitState(idx,t)[key],v=>+v.toFixed(3)+' '+unit,0,max,reference]
const preset={35:[[.25,'左重'],[.5,'平衡'],[.75,'右重']],16:[[0,'20 g'],[.5,'60 g'],[1,'100 g']],34:[[0,'左端'],[.5,'最低点'],[1,'右端']],14:[[0,'放大'],[1/3,'等大'],[1,'缩小']],31:[[0,'上浮'],[.5,'悬浮'],[1,'下沉']],88:[[0,'0.25 m'],[.25,'0.5 m'],[.75,'1 m']],74:[[0,'2 m/s'],[.5,'6 m/s'],[1,'10 m/s']]}
const landscapes={
 'geoPlus-13':['不透水面','地表径流',t=>rainBudget(t).flow,v=>v+' 份',0,100,65],
 'geoPlus-0':['调水强度','河床收支',t=>loadBalance(t).change,v=>(v>0?'+':'')+v,-35,35,0],
 'geo-8':['河道宽度','平均流速',t=>throat(t).speed,v=>v.toFixed(2)+' m/s',0,8,4],
 'geo-22':['海拔','气温估值',t=>altitude(t).temperature,v=>v.toFixed(1).replace('-','−')+' ℃',-6,24,0]
}
const chartFor=c=>c.group==='physics'?tasks[c.index]:landscapes[c.id]
const chartPos=(chart,t)=>{const [,,fn,,lo,hi]=chart;return [6+188*t,66-60*(fn(t)-lo)/(hi-lo)]}
function scope(c){const chart=chartFor(c);if(!chart)return ''
 const [x,y,,,lo,hi,mark]=chart,path=Array.from({length:121},(_,i)=>chartPos(chart,i/120).join(',')).join(' L '),target=66-60*(mark-lo)/(hi-lo)
 return `<div class="w12-plot"><span>${icon(Activity)}${y}</span><b data-scope-reading></b><svg viewBox="0 0 200 74" data-chart tabindex="0" aria-label="${x}与${y}的关系曲线，横向拖动或按方向键调整" role="slider" aria-valuemin="0" aria-valuemax="100"><defs><linearGradient id="plotBlue" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#418aff" stop-opacity=".21"/><stop offset="1" stop-color="#418aff" stop-opacity="0"/></linearGradient></defs>
 ${Array.from({length:5},(_,j)=>`<path d="M${6+47*j} 6v60 M6 ${6+15*j}h188" stroke="#d8e5f5" fill="none" stroke-width=".8"/>`).join('')}
 <path d="M${path} V66 H6Z" fill="url(#plotBlue)"/><path d="M${path}" fill="none" stroke="#146bfc" stroke-linecap="round" stroke-width="1.8"/>${mark==null?'':`<path d="M6 ${target}h188" stroke="#f39128" stroke-dasharray="4 3"/>`}
 <g data-scope-dot><path d="M0 0V66" stroke="#1869ea" stroke-dasharray="2 2"/><circle r="4.1" fill="#146bfc" stroke="#fff" stroke-width="1.7"/></g></svg><small>${x}</small></div>`}
export function bench(d,c,row,labels,setValue){
 const q=s=>d.querySelector(s),tabs=q('.l12-tabs'),side=q('.l12-aside'),control=q('.l12-control'),g=guides[c.id],stops=g?.stops||(c.group==='physics'&&preset[c.index])||[[0,row[9]],[.5,'中间位置'],[1,row[10]]]
 d.classList.add('w12');d.dataset.family=family(c)
 q('.l12-tag').innerHTML=icon(Box,18)+'3D 实验室';q('.l12-header').insertBefore(tabs,q('.l12-actions'))
 side.insertAdjacentHTML('afterbegin',`<div class="w12-drawer-title"><strong></strong><button data-act="hidePanel" aria-label="收起面板">${icon(X,18)}</button></div>`)
 q('.l12-kind').insertAdjacentHTML('beforebegin',`<div class="w12-question"><small>${esc(c.subject)}<i></i>${esc(family(c))}</small><b>${esc(row[1])}</b></div>`)
 q('.l12-model-tools').insertAdjacentHTML('beforeend',`<i></i><div class="w12-orient">${[['front','正视'],['side','侧视'],['top','俯视'],['home','复位']].map(([key,label])=>`<button data-align="${key}">${label}</button>`).join('')}</div>`)
 q('.l12-model-tools').insertAdjacentElement('afterend',q('.l12-kind'))
 q('.l12-view').insertAdjacentHTML('beforeend',`<div class="w12-meter">${scope(c)}<div class="w12-steps">${stops.map(([v,name],j)=>`<button data-stop="${v}"><small>${String(j+1).padStart(2,'0')}</small>${esc(name||measure(c,row,v))}</button>`).join('')}</div></div>`)
 q(".l12-view").append(q(".l12-model-tools")); const axis=q('.l12-axis');axis.insertAdjacentHTML('beforebegin',`<button data-act="earlier" title="后退一格" aria-label="后退一格">${icon(StepBack,17)}</button>`);axis.insertAdjacentHTML('afterend',`<button data-act="later" title="前进一格" aria-label="前进一格">${icon(StepForward,17)}</button><button data-act="rate" title="演示速度" aria-label="演示速度">1×</button>`)
 q('.l12-range-mini').insertAdjacentHTML('beforebegin',`<button class="w12-nudge" data-jog="-1" aria-label="后退一格">${icon(StepBack,16)}</button>`)
 q('.l12-range-mini').insertAdjacentHTML('afterend',`<button class="w12-nudge" data-jog="1" aria-label="前进一格">${icon(StepForward,16)}</button>`)
 control.append(q('[data-act=record]'));q('.l12-range-title').append(q('[data-act=reset]'));q('.l12-summary').insertAdjacentHTML('beforeend','<div class="w12-landmarks"></div>')
 control.insertAdjacentElement('afterend',q('.w12-landmarks'))
 const chart=chartFor(c),dot=q('[data-scope-dot]'),meter=q('[data-scope-reading]')
 const diagram=q('[data-chart]');let last=0
 if(diagram){
  let pointer=null
  function locate(ev){const pt=diagram.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const screen=diagram.getScreenCTM();if(!screen)return
   const value=(pt.matrixTransform(screen.inverse()).x-6)/188;setValue(Math.max(0,Math.min(1,value)))}
  diagram.onpointerdown=ev=>{if(ev.button!==0||pointer!=null)return;pointer=ev.pointerId;diagram.setPointerCapture(pointer);ev.preventDefault();locate(ev)}
  diagram.onpointermove=ev=>{if(pointer===ev.pointerId)locate(ev)}
  diagram.onpointerup=diagram.onpointercancel=diagram.onlostpointercapture=ev=>{if(ev.pointerId===pointer)pointer=null}
  diagram.onkeydown=ev=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(ev.key))return
   ev.preventDefault();ev.stopPropagation();setValue(ev.key==='Home'?0:ev.key==='End'?1:last+increment(c)*(ev.shiftKey?5:1)*(['ArrowLeft','ArrowDown'].includes(ev.key)?-1:1))}
  diagram.insertAdjacentHTML('afterend',`<div class="w12-scale"><span>${esc(measure(c,row,0))}</span><span>${esc(measure(c,row,1))}</span></div>`)
 }
 return {sync(t){if(!chart)return;last=t;diagram.setAttribute('aria-valuenow',Math.round(100*t));diagram.setAttribute('aria-valuetext',measure(c,row,t)+'，'+chart[1]+chart[3](chart[2](t)));const [x,y]=chartPos(chart,t);dot.setAttribute('transform',`translate(${x} ${y})`);dot.firstChild.setAttribute('d',`M0 0V${66-y}`);meter.textContent=chart[3](chart[2](t))},panel(selected,open){d.classList.toggle('w12-open',open);q('.w12-drawer-title strong').textContent=labels[selected];side.inert=!open;for(const b of tabs.children)b.setAttribute('aria-pressed',String(open&&+b.dataset.tab===selected))}}
}

import {clamp} from './plan.js'
import {polarReadout,dragStage,openOptics,closeOptics,opticalStep} from './polarization.js'
import './optics.css'
import {optics,inFocus,centerSlide} from './micro-optics.js'
import {positive,turn,crankStep,crystalBalance,analyzeRotation,endTrace} from './instruments.js'
import {phasePanel,phaseTools} from './phase-meter.js'
import './phase-meter.css'

const pressed=(key,title,active=false)=>`<button type="button" data-lab="${key}" aria-pressed="${active}">${title}</button>`
const row=(a,b)=>'<div class="co-switches">'+a+b+'</div>'
const track=(key,title,value,min,max,step,reading)=>`<label class="co-hoist"><span>${title}<output data-output="${key}">${reading}</output></span>
 <input data-track="${key}" type="range" aria-label="${title}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
const meter=(key,title,unit='')=>`<div><span>${title}</span><b data-meter="${key}">—</b><small>${unit}</small></div>`
const powerPanel=s=>`
 <div class="co-telemetry">${meter('angle','线圈相位','°')}${meter('emf','相对电动势')}${meter('load','相对功率','%')}</div>
 <div class="co-trace"><canvas width="580" height="89" aria-label="最近三秒相对电动势曲线"></canvas><span>3 秒</span></div>
 ${track('rate','演示转速',s.rate,-60,60,1,s.rate+' 转/分')}
 ${row(pressed('run','自动摇动'),pressed('load','断开灯泡'))}
 ${row(pressed('field','显示磁场'),pressed('lens','近看线圈'))}
 <button type="button" data-lab="trace" class="co-cover">定格分析 · 磁通量与电动势</button>`
const chemistryPanel=s=>`
 <div class="co-telemetry">${meter('capacity','可溶上限','份')}${meter('solution','已溶解','份')}${meter('solid','已析出','份')}</div>
 ${track('cool','降温进度',Math.round(s.cool*100),0,100,1,Math.round(s.cool*100)+'%')}
 ${row(pressed('grow','逐渐降温'),pressed('melt','逐渐回温'))}
 ${row(pressed('seeds','增加晶核'),pressed('polar','偏光观察'))}
 ${row(pressed('lens','近看晶面'),'<button type="button" data-lab="stage" class="co-pol-btn">偏光转台</button>')}`
const polarPanel=s=>`
 <div class="co-number"><span>C03　/　晶体光学</span><button type="button" class="co-back" data-lab="bath" aria-label="返回晶体观察槽">×</button></div>
 <h2>偏光转台</h2>
 <p class="co-desk-info">拖动刻度环，观察十字线中央的晶粒。</p>
 <div class="co-telemetry">
  ${meter('rotation','转台角度','°')}${meter('luminance','中央相对亮度','%')}
 </div>
 ${track('dial','晶片方向',s.polarAngle,0,360,1,s.polarAngle+'°')}
 <div class="co-polar-angles" role="group" aria-label="转到指定角度">
  ${[0,45,90,135].map(a=>pressed('preset'+a,a+'°')).join('')}
 </div>
 ${row(pressed('scan','自动旋转'),pressed('analyzer','移去检偏器'))}
 ${row(pressed('reticle','隐藏十字线'),pressed('overhead','斜视仪器'))}
 <div class="co-rule" role="status"></div>
 <p class="co-optical-note">模拟薄片 · 干涉色示意。亮度按中央晶粒在正交偏光下的最亮值计算。</p>
 <button type="button" class="co-cover" data-lab="bath">返回晶体观察槽</button>`
const earthPanel=s=>`
 <div class="co-telemetry">${meter('high','模拟海拔','m')}${meter('slope','当前位置')}${meter('precip','降雨强度')}</div>
 ${track('moisture','水汽供给',s.moisture,0,100,1,s.moisture+'%')}
 ${row(pressed('west','西风 →'),pressed('east','← 东风'))}
 ${row(pressed('contour','等高线'),pressed('weather','暂停风雨'))}
 ${track('probe','探针横移',Math.round(50+s.probeX/.871*50),0,100,1,'')}
`
const lifePanel=s=>`
 <div class="co-telemetry">${meter('ocular','目镜','×')}${meter('zoom','光学倍率','×')}${meter('clear','焦点')}</div>
 <div class="co-switches co-micro-actions"><button type="button" class="co-eyes" data-lab="micro" aria-pressed="false">进入目镜</button>
 <button type="button" data-lab="center">定位气孔</button></div>
 <div class="co-switches co-objectives" role="group" aria-label="物镜倍率">${pressed('obj0','4×')}${pressed('obj1','10×')}${pressed('obj2','40×')}</div>
 ${track('focus','调焦',s.focus,0,100,1,s.focus)}
 ${row(pressed('sharp','一键对焦'),pressed('pore','气孔闭合'))}`
const panels={power:powerPanel,chem:chemistryPanel,earth:earthPanel,life:lifePanel}
export function deskMarkup(s){
 if(s.trace)return phasePanel(s.trace)
 if(s.polarStage)return polarPanel(s)
 if(s.pending||s.failed)return `<div class="co-number"><span>${s.opts.station}　/　现场实验</span><button type="button" data-lab="return" aria-label="返回研究中心">×</button></div>
  <h2>${s.opts.name}</h2><div class="co-prep" role="status">${s.failed?'暂时无法显示这台仪器，可返回中心打开原有实验。':'正在打开实验台…'}</div><button type="button" class="co-cover" data-lab="return">返回研究中心</button>`
 return `<div class="co-number"><span>${s.opts.station}　/　现场实验</span><button type="button" class="co-back" data-lab="return" aria-label="返回研究中心">×</button></div>
  <h2>${s.opts.name}</h2><p class="co-desk-info">${s.opts.hint}</p>
  ${panels[s.id](s)}
  <div class="co-rule" role="status"></div>
  <div class="co-next"><button type="button" data-lab="restore">重置实验</button><button type="button" data-lab="return">返回中心</button></div>`
}
export function controls(panel,s,wake,redraw){
 if(s.trace)return phaseTools(panel,s,wake,()=>{endTrace(s);redraw()})
 const find=key=>panel.querySelector(key)
 const fields=Object.fromEntries([...panel.querySelectorAll('[data-output]')].map(o=>[o.dataset.output,o]))
 const meters=Object.fromEntries([...panel.querySelectorAll('[data-meter]')].map(o=>[o.dataset.meter,o]))
 const buttons=Object.fromEntries([...panel.querySelectorAll('[data-lab]')].map(o=>[o.dataset.lab,o]))
 const text=(node,value)=>{const v=String(value);if(node&&node.textContent!==v)node.textContent=v}
 const toggle=(key,on,off,yes)=>{
  const b=buttons[key];if(!b)return
  if((b.getAttribute('aria-pressed')==='true')!==!!on)b.setAttribute('aria-pressed',String(!!on))
  text(b,on?yes:off)
 }
 const answer=find('.co-rule'),temp=find('[data-track=cool]')
 const dial=find('[data-track=dial]')
 const focus=find('[data-track=focus]')
 const pointer=find('[data-track=probe]')
 const curve=find('.co-trace canvas')?.getContext('2d')
 const trail=[]
 function scope(){
  if(!curve)return
  const c=curve,now=s.elapsed
  while(trail.length&&trail[0][0]<now-3.05)trail.shift()
  if(!trail.length||now>trail.at(-1)[0]+.018)trail.push([now,s.emf])
  c.clearRect(0,0,580,89)
  c.strokeStyle='#c5dbe5';c.lineWidth=1.75;c.beginPath()
  for(let i=0;i<7;i++){const x=i*88+6;c.moveTo(x,6);c.lineTo(x,82)}
  c.moveTo(5,44.5);c.lineTo(534,44.5);c.stroke()
  c.lineWidth=3.6;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#087f96';c.beginPath()
  for(const [time,v]of trail)c.lineTo(534-(now-time)*176,44.5-38*v)
  c.stroke();c.beginPath();c.arc(534,44.5-38*s.emf,5.5,0,turn);c.fillStyle='#da7127';c.fill()
 }
 let t=0
 function sync(force=false){
  if(!force&&s.elapsed-t<.032)return
  t=s.elapsed
  if(s.id==='life'){
   const {power,quality}=optics(s)
   text(meters.ocular,'10')
   text(meters.zoom,power)
   text(meters.clear,quality)
   text(fields.focus,Math.round(s.focus))
   if(+focus.value!==s.focus)focus.value=s.focus
   toggle('micro',s.micro,'进入目镜','返回显微镜')
   for(const [i,k]of ['4×','10×','40×'].entries())toggle('obj'+i,i===s.objective,k,k)
   toggle('pore',!s.open,'气孔闭合','气孔张开')
   text(buttons.center,s.micro?'气孔居中':'定位气孔')
   text(answer,!s.micro?'按下物镜倍率切换镜头。光学倍率等于目镜倍率与物镜倍率的乘积。':quality!=='清晰'?'拖动调焦滑杆，直到细胞边缘清晰。物镜倍率越高，可见的范围越小。':!s.open?'气孔闭合时，两侧保卫细胞之间的缝隙变窄。此处为显微结构模拟。':'拖动视野找气孔。成对的保卫细胞围着孔隙，可以控制它的开合。此处为模拟。')
  }
  if(s.id==='earth'){
   const r=s.reading
   if(r){
    text(meters.high,r.height)
    text(meters.slope,r.overWater?'水面':r.flank)
    text(meters.precip,r.rainfall)
    const v=Math.round(50+s.probeX/.871*50)
    if(+pointer.value!==v)pointer.value=v
    text(fields.probe,v===50?'中线':(v<50?'偏西 ':'偏东 ')+Math.abs(v-50)*2+'%')
    const direction=s.wind===1?'西':'东'
    text(answer,s.contour?'蓝线为等高线，间隔 500 米。线条越密，地势越陡。模型纵向已放大。':r.strength===0?'水汽供给不足。即使气流沿山坡抬升，模型中也没有形成降雨。':direction+'风从'+direction+'侧吹来，迎风气流抬升、冷却，易形成降雨。背风侧下沉增温。')
   }
   text(fields.moisture,s.moisture+'%')
   toggle('west',s.wind===1,'西风 →','西风 →')
   toggle('east',s.wind===-1,'← 东风','← 东风')
   toggle('weather',!s.weather,'暂停风雨','继续风雨')
   toggle('contour',s.contour,'等高线','隐藏等高线')
  }
  if(s.polarStage&&dial){
   const a=s.polarAngle
   const data=polarReadout(a)
   text(meters.rotation,a)
   text(meters.luminance,s.analyzer?data.brightnessText:'—')
   meters.luminance.nextElementSibling.hidden=!s.analyzer
   if(!(a===0&&+dial.value===360)&&+dial.value!==a)dial.value=a
   text(fields.dial,dial.value+'°')
   for(const n of [0,45,90,135])toggle('preset'+n,a===n,n+'°',n+'°')
   toggle('scan',s.scanning,'自动旋转','暂停旋转')
   toggle('analyzer',s.analyzer,'插入检偏器','移去检偏器')
   toggle('reticle',s.reticle,'显示十字线','隐藏十字线')
   toggle('overhead',!s.polarTop,'斜视仪器','垂直观察')
   text(answer,!s.analyzer?'已移去检偏器。转动同一薄片，比较明暗变化。':data.note)
   return
  }
  if(s.id==='chem'){
   const b=crystalBalance(s.settled)
   text(meters.capacity,b.capacity.toFixed(1))
   text(meters.solution,b.dissolved.toFixed(1))
   text(meters.solid,b.solid.toFixed(1))
   const v=Math.round(s.cool*100)
   text(fields.cool,v+'%')
   if(+temp.value!==v)temp.value=v
   toggle('grow',s.growth===1,s.cool>=1?'重演降温':'逐渐降温','暂停降温')
   toggle('melt',s.growth===-1,s.cool<=0?'重演回温':'逐渐回温','暂停回温')
   toggle('polar',s.crossed,'偏光观察','还原光照')
   toggle('seeds',s.many,'增加晶核','减少晶核')
   toggle('lens',s.close,'近看晶面','查看整台装置')
   text(answer,s.crossed?'偏光为示意色。转动视角，观察不同晶面。':s.many?'析出总量相同，晶核越多，分到每颗晶体的量越少。':'溶质总量不变，已溶解与已析出合计 100 份。')
  }
  if(s.id==='power'){
   scope()
   text(meters.angle,Math.round(positive(s.theta)*360/turn)%360)
   text(meters.emf,(Math.abs(s.emf)<.005?0:s.emf).toFixed(2))
   text(meters.load,Math.round((s.loaded?s.emf*s.emf:0)*100))
   if(force){
    toggle('run',s.auto,'自动摇动','停下手轮')
    toggle('field',s.showField,'显示磁场','隐藏磁场')
    toggle('load',!s.loaded,'断开灯泡','接通灯泡')
    toggle('lens',s.close,'近看线圈','看整机')
    text(fields.rate,s.rate+' 转/分')
   }
   text(answer,!s.loaded?'断开灯泡，线圈转动时仍有感应电动势。':Math.abs(s.omega)<.001?'线圈静止，磁通量不变。试着转动手轮。':'表针偏转方向表示电动势正负。每转半圈换一次方向。')
  }
 }
 function act(key){
  if(key==='trace'){analyzeRotation(s);redraw();return}
  if(key==='stage'){openOptics(s);wake();return}
  if(key==='bath'){closeOptics(s);wake();return}
  if(key==='scan'){s.scanning=!s.scanning;s.sweep=s.polarAngle}
  else if(key==='analyzer')s.analyzer=!s.analyzer
  else if(key==='reticle')s.reticle=!s.reticle
  else if(key==='overhead')s.polarTop=!s.polarTop
  else if(/^preset[0-9]+$/.test(key)){s.scanning=false;opticalStep(s,+key.slice(6))}
  else if(key==='lens'){
   s.close=!s.close;s.zoom=1
   if(s.id==='power'){s.pitch=s.close?.93:s.opts.pitch;s.yaw=s.close?-.293:s.opts.angle}
   if(s.id==='chem'){s.pitch=s.close?.242:s.opts.pitch;s.yaw=s.close?.084:s.opts.angle}
  }
  else if(key==='grow'){
   if(s.cool>=1){s.cool=s.settled=0}
   s.growth=s.growth===1?0:1
  }
  else if(key==='melt'){
   if(s.cool<=0){s.cool=s.settled=1}
   s.growth=s.growth===-1?0:-1
  }
  else if(key==='micro')s.micro=!s.micro
  else if(key==='sharp'||key==='fine')s.focus=inFocus[s.objective]
  else if(key==='center'){s.micro=true;centerSlide(s);s.focus=inFocus[s.objective]}
  else if(key==='pore'){s.open=!s.open;s.micro=true}
  else if(key==='nextObj')s.objective=(s.objective+1)%3
  else if(/^obj[012]$/.test(key))s.objective=Number(key[3])
  else if(key==='west'||key==='east')s.wind=key==='west'?1:-1
  else if(key==='weather'){s.weather=!s.weather;s.allowMotion=true}
  else if(key==='contour')s.contour=!s.contour
  else if(key==='seeds')s.many=!s.many
  else if(key==='polar')s.crossed=!s.crossed
  else if(key==='run'){
   if(!s.rate){s.rate=36;find('[data-track=rate]').value=s.rate}
   s.auto=!s.auto
   if(!s.auto)s.omega=0
  }
  else if(key==='load')s.loaded=!s.loaded
  else if(key==='field')s.showField=!s.showField
  sync(true);s.dirty=true;wake()
 }
 function input(el){
  const key=el.dataset.track,value=+el.value
  if(key==='dial'){s.scanning=false;opticalStep(s,value)}
  if(key==='cool'){s.cool=value/100;s.growth=0}
  if(key==='focus')s.focus=value
  if(key==='moisture')s.moisture=value
  if(key==='probe')s.probeX=(value/50-1)*.871
  if(key==='rate'){s.rate=value;s.auto=!!value;if(!value)s.omega=0}
  sync(true);s.dirty=true;wake()
 }
 function down(hit,x,y,stamp){
  if(!hit)return
  if(hit.key==='spinStage'){
   hit.start=hit.angleAt(x,y);hit.angle=s.polarAngle
   s.grabbing=true
   return
  }
  if(hit.key==='fine'){s.grabbing=true;hit.base=y;hit.focus=s.focus;return}
  if(hit.key==='crank'){
   // Freeze while grasping, then toggle the state from before the press.
   hit.wasRunning=s.auto
   s.grabbing=true;s.auto=false;s.grabAngle=Math.atan2(y-hit.y,x-hit.x)
   hit.last=stamp;s.omega=0;sync(true);wake()
  }
 }
 function move(hit,x,y,stamp){
  if(!hit||!s.grabbing)return false
  if(hit.key==='spinStage'){
   dragStage(s,hit.start,hit.angleAt(x,y),hit.angle)
   sync(true);wake();return true
  }
  if(hit.key==='fine'){
   s.focus=clamp(Math.round(hit.focus+(hit.base-y)*.413),0,100)
   sync(true);wake();return true
  }
  if(hit.key==='crank'){
   if(Math.hypot(y-hit.y,x-hit.x)<7)return true
   crankStep(s,Math.atan2(y-hit.y,x-hit.x),(stamp-hit.last)/1000)
   hit.last=stamp;sync(true);wake();return true
  }
  return false
 }
 function up(hit,tap){
  s.grabbing=false
  if(tap&&hit?.key==='spinStage'){
   if(Number.isFinite(hit.start)){s.scanning=false;opticalStep(s,hit.angle+15)}
   else s.reticle=!s.reticle
   sync(true);wake();return
  }
  if(tap&&hit?.select){hit.select();sync(true);wake()}
  else if(tap&&hit?.key){
   if(hit.key==='crank')s.auto=hit.wasRunning
   act(hit.key==='crank'?'run':hit.key)
  }
  else{sync(true);wake()}
 }
 sync(true)
 return {act,input,sync,down,move,up}
}

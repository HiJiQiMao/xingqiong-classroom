import {cycle,sampleWave,waveControl} from './swell.js'

const button=(key,text)=>`<button type="button" data-wave="${key}">${text}</button>`
const slider=(key,name,min,max)=>`<label class="co-hoist"><span>${name}<output data-wave-text="${key}"></output></span>
 <input data-swell="${key}" aria-label="${name}" type="range" min="${min}" max="${max}" step="1"></label>`
const reading=(key,title,unit)=>`<div><span>${title}</span><b data-wave-text="${key}"></b><small>${unit}</small></div>`
export function waveMarkup(){
 return `<div class="co-number"><span>XQ–07　/　海上测量</span><button type="button" data-coast="vessel" aria-label="返回科考船">×</button></div>
  <h2>波峰与波谷</h2>
  <div class="co-telemetry">${reading('height','水面位移','m')}${reading('span','波高','m')}${reading('time','周期内时刻','s')}</div>
  <div class="co-oscilloscope">
   <canvas width="656" height="142" aria-hidden="true"></canvas>
   <input aria-label="拖动波形选择周期内时刻" data-swell="phase" type="range" min="0" max="400" step="1">
   <span>0 s</span><span>拖动看一个周期</span><span data-wave-text="end"></span>
  </div>
  <div class="co-switches">${button('run','播放')}${button('crest','波峰')}${button('trough','波谷')}</div>
  ${slider('amplitude','振幅',0,55)}
  ${slider('period','周期',26,56)}
  <div class="co-switches">${button('step','前进 ⅛ 周期')}${button('ruler','隐藏水尺')}</div>
  <div class="co-rule" data-wave-text="rule"></div>
  <div class="co-next">${button('reset','重置实验')}<button type="button" data-coast="vessel">返回科考船</button></div>`
}
function trace(ctx,s){
 const x=t=>14+628*t,y=t=>71-110*s.amplitude*Math.sin(t*cycle)
 ctx.clearRect(0,0,656,142)
 ctx.beginPath()
 ctx.strokeStyle='#c8dce8';ctx.lineWidth=1.5
 for(let j=0;j<=8;j++){ctx.moveTo(x(j/8),4);ctx.lineTo(x(j/8),138)}
 for(const h of [16,126]){ctx.moveTo(14,h);ctx.lineTo(642,h)}
 ctx.stroke()
 ctx.beginPath();ctx.strokeStyle='#93aebb';ctx.lineWidth=2;ctx.moveTo(14,71);ctx.lineTo(642,71);ctx.stroke()
 const path=new Path2D()
 for(let i=0;i<=160;i++)path.lineTo(x(i/160),y(i/160))
 ctx.strokeStyle='#80b5c1';ctx.lineWidth=4;ctx.lineJoin='round';ctx.stroke(path)
 const px=x(s.phase),py=y(s.phase)
 ctx.save()
 ctx.beginPath();ctx.rect(0,0,px,142);ctx.clip()
 ctx.strokeStyle='#006b87';ctx.lineWidth=5;ctx.stroke(path)
 path.lineTo(642,71);path.lineTo(14,71);path.closePath()
 ctx.fillStyle='#2bb8bf27';ctx.fill(path)
 ctx.restore()
 ctx.strokeStyle='#ca6c30';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,142);ctx.stroke()
 ctx.beginPath();ctx.arc(px,py,8.2,0,cycle);ctx.fillStyle='#cf631d';ctx.fill()
 ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke()
}
export function wavePanel(panel,s){
 const text=Object.fromEntries([...panel.querySelectorAll('[data-wave-text]')].map(n=>[n.dataset.waveText,n]))
 const keys=Object.fromEntries([...panel.querySelectorAll('[data-wave]')].map(n=>[n.dataset.wave,n]))
 const tracks=Object.fromEntries([...panel.querySelectorAll('[data-swell]')].map(n=>[n.dataset.swell,n]))
 const ctx=panel.querySelector('canvas').getContext('2d')
 const print=(node,v)=>{if(node.textContent!==v)node.textContent=v}
 const set=(node,v)=>{if(+node.value!==v)node.value=v}
 function refresh(){
  const {height,span}=sampleWave(s)
  const signed=v=>Math.abs(v)<.005?'0.00':(v>0?'+':'')+v.toFixed(2)
  print(text.height,signed(height));print(text.span,span.toFixed(2));print(text.time,(s.phase*s.period).toFixed(2))
  print(text.end,s.period.toFixed(1)+' s');print(text.amplitude,s.amplitude.toFixed(2)+' m');print(text.period,s.period.toFixed(1)+' s')
  print(text.rule,!s.amplitude?'振幅为零，水面保持在平均位置。试着增大振幅。':'规则波模拟。峰谷的高度差是振幅的两倍。只改周期，波高会变吗？')
  print(keys.run,s.running?'暂停':'播放')
  print(keys.ruler,s.scale?'隐藏水尺':'显示水尺')
  set(tracks.phase,Math.round(s.phase*400));set(tracks.amplitude,Math.round(s.amplitude*100));set(tracks.period,Math.round(s.period*10))
  if(!s.running)tracks.phase.setAttribute('aria-valuetext',(s.phase*s.period).toFixed(2)+' 秒，位移 '+signed(height)+' 米')
  else if(tracks.phase.hasAttribute('aria-valuetext'))tracks.phase.removeAttribute('aria-valuetext')
  trace(ctx,s)
 }
 let stamp=-1
 refresh()
 return {
  act(key,value){waveControl(s,key,key==='phase'?value/400:value);refresh()},
  update(){
   const p=Math.round(s.phase*400)
   if(stamp!==p){stamp=p;refresh()}
  }
 }
}

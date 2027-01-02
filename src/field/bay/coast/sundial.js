import {dates,sunlight,labelLat,dayText,faceStation} from './solar.js'
import {shadowAt,shadowLength,clockText,recordShadow,toggleSweep,changeHour,continueDay,plateWindow} from './gnomon.js'
import {clamp} from './plan.js'

export function sundialPanel(dial=false){
 return `<div class="co-number"><span>${dial?'测影台':'地球仪'}　/　日照模拟</span><button type="button" class="co-back" data-coast="solar" aria-label="收起日照演示">×</button></div>
 <h2>${dial?'立竿测影':'昼夜与季节'}</h2>
 <p>${dial?'拖动太阳或影尖，看看一天中什么时候影子最短。':'轻点地球定观测点，拖动球面换角度。金色纬线在向阳面的比例决定昼长。'}</p>
 <div class="co-sol-nav" role="group" aria-label="日照实验">
  <button type="button" data-sol="globe" aria-pressed="${!dial}">地球日照</button>
  <button type="button" data-sol="bench" aria-pressed="${dial}">立竿测影</button>
 </div>
 <div class="co-dates" role="group" aria-label="北半球节气">${dates.map((d,i)=>'<button type="button" data-season="'+i+'">'+d.name+'</button>').join('')}</div>
 <label class="co-hoist"><span>观测纬度 <output data-solar-lat></output></span><input type="range" aria-label="观测纬度" data-latitude min="-89" max="89" step="1"></label>
 ${dial?` <label class="co-hoist"><span>太阳时 <output data-solar-hour></output></span><input type="range" aria-label="当地真太阳时" data-solar-minute min="0" max="1440" step="1"></label>
 <div class="co-sol-meter co-gnomon-meter">
  <div><span>太阳高度 <b data-solar-height></b></span><span>竖杆影长 <b data-solar-length></b></span></div>
  <div class="co-shadow-note"><span data-solar-direction></span><label class="co-rod"><span>杆高 <output data-solar-rod></output></span><input data-gnomon type="range" min="10" max="20" step="1" value="20" aria-label="测影杆高度，厘米"></label></div>
 </div>
 <div class="co-switches co-gnomon-actions"><button type="button" data-sol="sweep"></button><button type="button" data-sol="mark"></button><button type="button" data-sol="overhead"></button></div>
 <div class="co-timekeys"><button type="button" data-sol="early" aria-label="上午 9 时">9 时</button><button type="button" data-sol="mid">正午</button><button type="button" data-sol="late" aria-label="下午 3 时">15 时</button><button type="button" data-sol="trail">影尖轨迹</button></div>
 <div class="co-saved-shadow" data-solar-kept hidden></div>
 <div class="co-sol-remark" data-solar-tip></div>
 <small>按当地真太阳时演示。绿点标出盘面内 9 时、正午和 15 时的影尖位置。</small>
`:` <div class="co-sol-meter">
  <div><span>白昼 <b data-solar-day></b></span><span>黑夜 <b data-solar-night></b></span></div>
  <div class="co-daybar" aria-hidden="true"><i></i></div>
  <div><span data-solar-declination></span><strong data-solar-noon></strong></div>
 </div>
 <div class="co-switches"><button type="button" data-sol="reverse"></button><button type="button" data-sol="grid"></button></div>
 <div class="co-site-observe">
  <button type="button" data-sol="pin" aria-pressed="false">定位观测点</button>
  <span data-solar-position>轻点地球选点</span>
 </div>
 <label class="co-hoist co-local-clock" hidden><span>太阳时 <output data-solar-local></output></span><input type="range" min="0" max="1440" step="1" data-local-clock aria-label="观测点当地真太阳时"></label>
 <div class="co-sol-remark" role="status"></div>
 <small>按太阳中心过地平线计算，忽略折射和地形。</small>
 <div class="co-next"><button type="button" data-coast="solar">回到大厅</button><button type="button" data-point="earth">地球科学中心 ↗</button></div>`}`
}
export function refreshSun(panel,s){
 const q=key=>panel.querySelector(key)
 const {day,night,noon,polar}=sunlight(s.lat,s.season)
 for(const el of panel.querySelectorAll('[data-season]'))el.setAttribute('aria-pressed',String(+el.dataset.season===s.season))
 const lat=q('[data-latitude]')
 lat.value=s.lat;lat.setAttribute('aria-valuetext',labelLat(s.lat))
 q('[data-solar-lat]').textContent=labelLat(s.lat)
 if(s.dial?.active)return showShadow(panel,s)
 q('[data-solar-day]').textContent=dayText(day)
 q('[data-solar-night]').textContent=dayText(night)
 q('[data-solar-declination]').textContent='直射'+dates[s.season].sun
 q('[data-solar-noon]').textContent='正午太阳高度 '+noon.toFixed(1)+'°'
 q('.co-daybar i').style.width=(day*100/24).toFixed(4)+'%'
 const grid=q('[data-sol=grid]')
 grid.setAttribute('aria-pressed',String(s.grid));grid.textContent=s.grid?'隐藏辅助线':'显示辅助线'
 q('[data-sol=reverse]').textContent='看'+labelLat(s.lat?-s.lat:40)
 const extra=Math.abs(day-12)
 const tip=polar?polar+(day===24?'，太阳全天不落。':'，太阳全天不升。'):
  !s.lat?'赤道上，各节气昼夜近似等长。':
  !s.season?'春分、秋分，两半球昼夜等长。':
  '换个半球，白昼将'+(day>12?'缩短':'延长')+(extra*2).toFixed(1)+' 小时。'
 const pinned=Number.isFinite(s.meridian)
 const button=q('[data-sol=pin]')
 button.textContent=pinned?'取消定位':'定位观测点'
 button.setAttribute('aria-pressed',String(pinned))
 q('.co-local-clock').hidden=!pinned
 if(pinned){
  const hour=clockText(s.dial.minute),range=q('[data-local-clock]')
  const r=shadowAt(s.lat,s.season,s.dial.minute,s.dial.height)
  range.value=Math.round(s.dial.minute);range.setAttribute('aria-valuetext',hour)
  q('[data-solar-local]').textContent=hour
  q('[data-solar-position]').textContent='太阳高度 '+(Math.abs(r.altitude)<.05?'0.0':r.altitude.toFixed(1))+'°'
  const rod=Math.round(s.dial.height*100)
  q('.co-sol-remark').textContent=(polar?polar+' · ':'')+(r.lit?rod+' 厘米竖杆，影长 '+shadowLength(r)+'。':'此时没有直射阳光。')
 }else{
  q('[data-solar-position]').textContent='轻点地球选点'
  q('.co-sol-remark').textContent=tip
 }
}
export function setLatitude(s,lat){
 if(!Number.isFinite(lat))return
 s.lat=clamp(Math.round(lat),-89,89)
}
export function adjustSun(s,{season,sol}){
 if(season!=null&&dates[+season]){
  s.season=+season
  if(s.dial)s.dial.playing=false
 }
 else if(sol==='sweep')toggleSweep(s)
 else if(sol==='mark')recordShadow(s)
 else if(sol==='trail')s.dial.trail=!s.dial.trail
 else if(sol==='overhead')s.dial.overhead=!s.dial.overhead
 else if(sol==='early'||sol==='mid'||sol==='late')changeHour(s,{early:540,mid:720,late:900}[sol])
 else if(sol==='pin'){
  if(Number.isFinite(s.meridian))s.meridian=null
  else faceStation(s)
 }
 else if(sol==='grid')s.grid=!s.grid
 else if(sol==='reverse')s.lat=s.lat?-s.lat:40
}


export function showShadow(panel,s){
 const d=s.dial
 if(!d.active||!s.open)return
 const r=shadowAt(s.lat,s.season,d.minute,d.height),p=d.pin
 const q=sel=>panel.querySelector(sel)
 const label=(key,value)=>{
  const el=q('[data-solar-'+key+']')
  if(el.textContent!==value)el.textContent=value
 }
 const time=clockText(d.minute)
 const range=q('[data-solar-minute]')
 range.value=Math.round(d.minute)
 range.setAttribute('aria-valuetext',time)
 label('hour',time)
 const rod=q('[data-gnomon]'),cm=Math.round(d.height*100)
 if(+rod.value!==cm)rod.value=cm
 label('rod',cm+' cm')
 if(rod.getAttribute('aria-valuetext')!==cm+' 厘米')rod.setAttribute('aria-valuetext',cm+' 厘米')
 label('height',(Math.abs(r.altitude)<.05?'0.0':r.altitude.toFixed(1))+'°')
 label('length',shadowLength(r))
 label('direction',!r.lit?'无直射阳光':r.overhead?'太阳直射杆顶':'影子朝'+r.direction)
 const night=sunlight(s.lat,s.season).polar==='极夜'
 const inRange=!!plateWindow(s)
 const tip=night?'极夜时，全天无直射阳光。换个节气再观察。':
  !r.lit?'太阳在地平线上或以下。移到白天再测。':
  r.overhead?'太阳在头顶，竖杆影长为零。':
  !inRange?'全天的影尖都超出盘面。换一个纬度或节气，再比较正午的影长。':
  r.beyond?'影尖超出盘面。影长等于杆高除以太阳高度角的正切。':
  d.trail?'拖绿线上的影尖调时间。留影后改变杆高，比较影长。':
  '影子与太阳的方位相反。太阳越高，影子越短。'
 label('tip',tip)
 const saved=q('[data-solar-kept]')
 saved.hidden=!p
 if(p){
  const fixed=p.lat===r.lat&&p.season===r.season&&p.minute===r.minute
  const scale=fixed&&p.height!==r.height&&!p.overhead
  const prior=Math.round(p.height*100)
  label('kept',scale?
   '杆高 '+prior+' → '+cm+' 厘米，影长 '+shadowLength(p)+' → '+shadowLength(r)+'。杆高和影长按同一比例变化。':
   '留影　'+labelLat(p.lat)+' · '+dates[p.season].name+' '+clockText(p.minute)+'　杆高 '+prior+' cm · '+shadowLength(p)+(p.direction?' 向'+p.direction:'')+(p.beyond?'（盘外）':''))
 }
 const toggle=(id,text,pressed,disabled=false)=>{
  const el=q('[data-sol='+id+']')
  if(el.textContent!==text)el.textContent=text
  el.disabled=disabled
  el.setAttribute('aria-pressed',String(pressed))
 }
 toggle('sweep',d.playing?'暂停演示':continueDay(s)?'从此播放':'演示一天',d.playing,night)
 toggle('trail','影尖轨迹',inRange&&d.trail,!inRange)
 toggle('mark',p?'清除留影':'留影对比',!!p,!p&&!r.lit)
 toggle('overhead',d.overhead?'斜看仪器':'俯视读数',d.overhead)
}

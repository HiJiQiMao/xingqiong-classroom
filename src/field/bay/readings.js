import {engineState} from '../../library/rigs/laws.js'
import {tideState} from '../../library/rigs/astronomy.js'
import {bearing} from '../../library/rigs/harbour.js'
import {fmt} from '../../library/rigs/kit.js'
import {sites,refracted} from './course.js'

export const guidance=[
 '拖动画面环顾四周，滚轮或双指推近。从站点目录选择实验。',
 '排水体积不变。向舱内加水，重力增加，浮力保持 1 000 kN。',
 '把探头向下送，观察指针和刻度。水深每增加 10 cm，水压增加 1 kPa。',
 '外液较浓时，水净流出，原生质层收缩。切到细胞内部，观察细胞壁。',
 '降低热饱和溶液的温度。先出现晶核，再长成晶簇。进度条表示过程。',
 '平移喷嘴和整条水柱。顶点高 4 个单位，两个落点相距 4 个单位。',
 '以两座灯塔前的浮标为端点。船在同一条弧上移动，观测夹角保持不变。',
 '朔、望时潮差较大。并排水柱表示同一地点的高潮位和低潮位。',
 '从空气斜射入水，光线向法线偏折。切到光路，沿虚线比较上下两个角。',
 '滴水失去部分二氧化碳，碳酸钙逐渐沉积。上方形成石钟乳，下方形成石笋。',
 '从山脚出发，每升高 100 米，气温约下降 0.6 ℃。读数采用简化模型。',
 '松开瓶盖，瓶内二氧化碳分压降低，溶解的气体逐渐逸出。气泡数量为示意。',
 '曲轴转两圈完成一个循环。观察进气门与排气门的开合，找出燃气推动活塞下行的冲程。',
 '金色标记代表水的去向。跟随水从海面进入大气，再经过山地、河流回到海洋。',
 '同温同压下比较收集的气体体积。分子视图只表示原子守恒，省略了实际反应步骤。'
]
export const interaction=['','切到压载舱，上下拖动调整水位','上下拖动探头改变水深','左右拖动样品调整外液','向下拖动结晶杯，逐步降温','左右拖动喷嘴，平移整条水柱','拖动航道上的船，观察视角','围绕地球拖动月球，观察潮差','左右拖动画面中央，改变入射角','向下拖动洞中央，看两端相接','向上拖动缆车，沿山路测温','向上拖动瓶身，观察开盖过程','左右拖动机体，慢看四个冲程','左右拖动，追踪水从海面到山间的路径','向下拖动量气管，比较两边的液面']
export function mainReading(i,frame){
 const {t,phase,state:s}=frame
 switch(i){
  case 1:return [s.net===0?'悬浮':s.net>0?'上浮':'下沉',fmt(s.mass)+' t  ·  '+(s.net?('合力向'+(s.net>0?'上 ':'下 ')+Math.abs(s.net)+' kN'):'合力为零'),phase>0?'已释放 '+phase.toFixed(2)+' s':'从静止释放']
  case 2:return [fmt(10*t,1)+' kPa','水深 '+Math.round(100*t)+' cm','只计水压']
  case 3:return [s.d===0?'动态平衡':s.d>0?'水净流出':'水净流入',s.u>.35?'原生质层与细胞壁分离':s.d?'观察中央液泡':'水仍在双向运动','显微示意']
  case 4:return [s.caption,'硝酸钾溶液','相对进程']
  case 5:return ['h = '+fmt(s.h,1),'落点 '+fmt(s.left,1)+' 和 '+fmt(s.right,1),'跨度 4']
  case 6:return [s.sight===null?'角无定义':s.sight+'°',s.sight===null?'船位与浮标重合':'所对弧 '+s.intercept+'°  ÷  2',s.sight===null?'视线缺失':s.sight===60?'船在长弧':'船在短弧']
  case 7:return [fmt(s.relative*100,1)+'%',s.name+' · 相对潮差',s.spring?'潮差较大':'潮差较小']
  case 8:return [fmt(s.refracted,1)+'°','折射角 · 入射 '+Math.round(s.incident)+'°',t?'向法线偏折':'方向不变']
  case 9:return [t===1?'相接成柱':t?'两端生长':'滴水沉积',t===1?'石钟乳与石笋相接':'石钟乳向下 · 石笋向上','过程示意']
  case 10:return [fmt(s.temperature,1)+' ℃',s.belt+' · '+s.metres+' m','估算气温']
  case 12:return [s.name+'冲程',t===1?'排气结束 · 曲轴已转两圈':['进气门打开 · 混合气进入','两气门关闭 · 混合气被压缩','高温燃气膨胀 · 推动活塞','排气门打开 · 废气排出'][s.stage],s.sub===0||s.sub===1?'换向点':s.down?'活塞下行':'活塞上行']
  case 13:return [s.headline,['海水蒸发进入大气','风把水汽带向陆地','水滴或冰晶落向山地','径流从高处汇入河道','河流把水送回海洋'][s.i],'第 '+(s.i+1)+' / 5 段']
  case 14:return [t?'2 ∶ 1':'未集气','氢气 '+fmt(s.hydrogen,1)+' 格　氧气 '+fmt(s.oxygen,2)+' 格',t?'氢气 ∶ 氧气':'观察两管']
  case 11:return [s.headline,t<.04?'二氧化碳溶在汽水中':'二氧化碳从液体中逸出','过程示意']
 }
}
export function graph(i,frame,art){
 const {t,phase,state:s}=frame
 switch(i){
  case 1:{
   const trial=art.trial(31,t)
   return {name:'竖直位移 · m',value:fmt(s.dy,3)+' m',range:[-1,1.32],cursor:phase,
    fn:x=>trial.at(x).dy,ticks:['0 s','0.5','1 s']}
  }
  case 2:return {name:'水压 · kPa',value:'p = ρgh',range:[0,10],cursor:t,fn:x=>10*x,ticks:['0 m','0.5','1 m']}
  case 3:return {name:'水的净流向',value:'示意',range:[0,1],cursor:t,breaks:[0,.48,.52,1],ticks:['净流入','平衡','净流出'],qualitative:true}
  case 4:return {name:'结晶进程',value:'阶段示意',range:[0,1],cursor:t,breaks:[0,.018,.32,1],ticks:['饱和','晶核','长大'],qualitative:true}
  case 5:return {name:'喷泉轨迹',value:'y = 4 − (x − h)²',range:[0,4],cursor:(s.h+5)/10,fn:x=>4-(10*x-5-s.h)**2,ticks:['−5','0','5']}
  case 6:return {name:'视角 · °',value:'船位 '+s.deg+'°',range:[0,140],cursor:t,fn:x=>bearing(x).sight,ticks:['0°','180°','360°'],step:true}
  case 7:return {name:'相对潮差',value:'教学模型',range:[0,1],cursor:t,fn:x=>tideState(x).relative,ticks:['朔','望','朔']}
  case 8:return {name:'折射角 · °',value:'水的折射率 1.33',range:[0,50],cursor:t,fn:x=>refracted(x*75),ticks:['0°','37.5°','75°']}
  case 9:return {name:'碳酸钙沉积',value:'阶段示意',range:[0,1],cursor:t,breaks:[0,.01,1,1],ticks:['滴水','生长','相接'],qualitative:true}
  case 10:return {name:'气温 · ℃',value:'每千米降 6 ℃',range:[-6,24],cursor:t,fn:x=>24-30*x,ticks:['0 m','2500','5000']}
  case 12:return {name:'活塞相对高度',value:'两转一循环',range:[0,100],cursor:t,fn:x=>{const v=engineState(x);return 50*(1+(v.piston-v.axis-v.length)/v.r)},ticks:['0°','360°','720°']}
  case 13:return {name:'海陆间水循环',value:'过程示意',range:[0,1],cursor:t,breaks:[0,.2,.4,.6,.8,1],ticks:['蒸发','输送','降水','汇流','入海'],qualitative:true}
  case 14:return {name:'气体体积 · 格',value:'蓝 氢气　橙 氧气',range:[0,6],cursor:t,fn:x=>6*x,other:x=>3*x,ticks:['0','半程','完成']}
  case 11:return {name:'瓶内压强变化',value:'阶段示意',range:[0,1],cursor:t,breaks:[0,.04,.84,1],ticks:['密封','降压','敞开'],qualitative:true}
 }
}
export function renderGraph(canvas,spec){
 const {range:[low,high],cursor,fn,ticks,qualitative}=spec
 const g=canvas.getContext('2d'),w=canvas.width/2,h=canvas.height/2
 const lx=qualitative?5:42,r=w-8,base=h-26,top=11
 const at=x=>lx+x*(r-lx),level=y=>base-(base-top)*(y-low)/(high-low)
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h)
 g.font='500 12px "Segoe UI","Microsoft YaHei",sans-serif'
 g.textBaseline='middle';g.lineWidth=1
 if(qualitative){
  const current=spec.breaks.slice(1,-1).filter(b=>cursor>b||cursor===b&&b!==.52).length
  g.textAlign='center'
  for(let j=0;j<ticks.length;j++){
   const x=w*(j+.5)/ticks.length,y=h*.57
   if(j<ticks.length-1){g.fillStyle='#d1e3e8';g.fillRect(x,y-1,w/ticks.length,3)}
   g.fillStyle=j===current?'#07757a':'#dfebee'
   g.beginPath();g.arc(x,y,12,0,Math.PI*2);g.fill()
   g.fillStyle=j===current?'white':'#647989';g.fillText(''+(j+1),x,y)
   g.fillStyle=j===current?'#016965':'#526578';g.fillText(ticks[j],x,h-10)
  }
  g.fillStyle='#d4e4ea';g.fillRect(5,12,w-11,5);g.fillStyle='#097980';g.fillRect(5,12,cursor*(w-11),5)
  g.fillStyle='#fda329';g.beginPath();g.arc(5+cursor*(w-11),14.5,5,0,Math.PI*2);g.fill()
  return
 }
 for(let j=0;j<3;j++){
  const n=j===1&&low<0?0:low+(high-low)*j/2,y=level(n)
  g.strokeStyle=j===1&&low<0?'#9bb0c4':'#cfdee8'
  g.beginPath();g.moveTo(lx,y);g.lineTo(r,y);g.stroke()
  if(!qualitative){g.textAlign='right';g.fillStyle='#3e5c74';g.fillText(fmt(n,2),lx-7,y)}
  g.textAlign=['left','center','right'][j];g.fillStyle='#506981';g.fillText(ticks[j],at(j/2),h-9)
 }
 const gradient=g.createLinearGradient(0,top,0,base)
 gradient.addColorStop(0,'#0da9aa43');gradient.addColorStop(1,'#129ac202')
 const steps=spec.step?360:140
 function plot(fill){
  let start=false,lastY=0
  g.beginPath()
  for(let j=0;j<=steps;j++){
   const x=j/steps,v=fn(x)
   if(v==null||v<low||v>high){
    if(start&&fill){g.lineTo(at((j-1)/steps),base);g.closePath()}
    start=false;continue
   }
   if(!start){
    g.moveTo(at(x),fill?base:level(v));start=true
   }
   if(spec.step&&j&&lastY&&lastY!==v)g.moveTo(at(x),level(v))
   g.lineTo(at(x),level(v));lastY=v
  }
  if(fill){if(start)g.lineTo(r,base);g.fillStyle=gradient;g.fill()}
  else{g.lineWidth=2.55;g.strokeStyle='#007473';g.lineJoin='round';g.stroke()}
 }
 if(!spec.step)plot(true)
 plot(false)
 if(spec.other){
  g.strokeStyle='#da7413';g.lineWidth=2.5;g.beginPath()
  for(let i=0;i<=steps;i++)g.lineTo(at(i/steps),level(spec.other(i/steps)))
  g.stroke();g.beginPath();g.arc(at(cursor),level(spec.other(cursor)),4.5,0,Math.PI*2)
  g.fillStyle='#da7413';g.fill()
 }
 const v=fn(cursor),x=at(cursor)
 g.beginPath();g.moveTo(x,top-2);g.lineTo(x,base+2)
 g.strokeStyle='#dd8b32';g.lineWidth=1.45;g.setLineDash([4,3]);g.stroke();g.setLineDash([])
 if(v!=null){g.beginPath();g.arc(x,level(v),5.3,0,2*Math.PI);g.fillStyle='#ff9d25';g.fill();g.lineWidth=2;g.strokeStyle='white';g.stroke()}
}
export function controlValue(i,t){
 const {min=0,max}=sites[i]
 return Number((min+t*(max-min)).toFixed(2))
}

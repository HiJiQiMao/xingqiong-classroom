import {altitude} from '../library/rigs/geography.js'
import {tideState} from '../library/rigs/astronomy.js'
import {eyePaths} from '../library/rigs/vision.js'
import {jetState} from '../library/rigs/parabola.js'
import {bearing} from '../library/rigs/harbour.js'
import {reactionAt} from '../library/rigs/solutions.js'
import {fmt} from '../library/rigs/kit.js'

export const bound=(x,low=0,high=1)=>Math.max(low,Math.min(high,x))
export const mix=(a,b,t)=>a+(b-a)*t
export const fract=x=>x-Math.floor(x)
export const rand=i=>fract(Math.sin(i*12.9898+47.98)*43758.5453)
export const stages=['蒸发','水汽输送','降水','陆面汇流','入海']
const events=['海水进入大气','水汽从海洋移向陆地','云中水降落到山地','沿河谷向低处汇集','径流回到海洋']
// Every pair is given in the original photograph's relative coordinates.
// The time column is the classroom's teaching parameter, never clock time.
// Sample the same smooth curve for the drawn track, the moving marker and hit tests.
// Keep the source timestamps, including all boundaries between teaching steps.
function trace(anchors){
 const dense=[]
 for(let i=0;i<anchors.length-1;i++){
  const a=anchors[Math.max(0,i-1)],b=anchors[i],c=anchors[i+1],d=anchors[Math.min(i+2,anchors.length-1)]
  for(let j=0;j<10;j++){
   const u=j/10,f=k=>b[k]+(c[k]-b[k])*u*u*(3-2*u)
     +.45*u*(1-u)*((c[k]-a[k])*(1-u)-(d[k]-b[k])*u)
   dense.push([mix(b[0],c[0],u),f(1),f(2)])
  }
 }
 dense.push(anchors.at(-1))
 return dense
}
export const waterTrail=trace([
 [0,.137,.79],[.05,.127,.60],[.1,.131,.42],[.15,.162,.272],[.2,.221,.179],
 [.24,.322,.139],[.3,.466,.148],[.36,.625,.194],[.4,.735,.232],
 [.45,.744,.304],[.5,.753,.386],[.55,.767,.426],[.6,.774,.46],
 [.62,.816,.478],[.64,.779,.493],[.656,.733,.505],[.684,.799,.548],
 [.7,.785,.56],[.731,.693,.581],[.764,.66,.619],[.8,.552,.649],
 [.837,.491,.665],[.868,.457,.705],[.906,.372,.728],[.937,.283,.711],[1,.173,.755]])
export const ascent=trace([
 [0,.136,.847],[.08,.236,.784],[.2,.364,.715],[.31,.53,.658],[.4,.617,.568],
 [.46,.557,.544],[.52,.653,.506],[.59,.73,.47],[.67,.654,.398],[.73,.61,.321],
 [.8,.678,.239],[.89,.659,.168],[1,.708,.066]])
export function along(path,t){
 const i=path.findIndex(v=>v[0]>=t)
 if(i<=0)return (i<0?path.at(-1):path[0]).slice(1)
 const [a,x,y]=path[i-1],[b,u,v]=path[i],s=(t-a)/(b-a)
 return [mix(x,u,s),mix(y,v,s)]
}
export function nearest(path,x,y,ratio=16/9){
 let value=0,dist=Infinity
 for(let i=1;i<path.length;i++){
  const [a,x0,y0]=path[i-1],[b,x1,y1]=path[i]
  const dx=(x1-x0)*ratio,dy=y1-y0,u=(x-x0)*ratio,v=y-y0
  const s=bound((dx*u+dy*v)/(dx*dx+dy*dy)),d=(u-dx*s)**2+(v-dy*s)**2
  if(d<dist){dist=d;value=mix(a,b,s)}
 }
 return value
}
export function fieldState(id,t,phase,art){
 t=bound(t)
 const pct=Math.round(t*100)+'%'
 switch(id){
  case 'geo-25':{
   const i=Math.min(4,Math.floor(5*t))
   return {i,at:along(waterTrail,t),headline:stages[i],reading:stages[i]+' · '+events[i]}
  }
  case 'geo-22':{
   const s=altitude(t)
   return {...s,at:along(ascent,t),headline:s.metres+' m',reading:s.belt+' · 气温估值 '+s.temperature.toFixed(1).replace('-','−')+' ℃'}
  }
  case 'geo-26':{
   const s=tideState(t),delta=.195*s.relative
   return {...s,high:.525-delta,low:.525+delta,headline:s.name,reading:s.name+' · 相对潮差'+(s.spring?'较大':'较小')+' · 约为最大值的 '+fmt(s.relative*100,1)+'%'}
  }
  case 'geoPlus-6':{
   const roof=.153,floor=.927,high=roof+.61*t*(floor-roof),low=floor-.39*t*(floor-roof)
   return {roof,floor,high,low,headline:'沉积 '+pct,reading:'沉积进程 '+pct+' · '+(t>=1?'相接成石柱':t===0?'尚未沉积':'洞顶向下，洞底向上')}
  }
  case 'bio-0':{
   const u=bound((t-.5)*2),d=Math.abs(t-.5)<=.02?0:t>.5?1:-1
   return {u,d,headline:d>0?'水净流出':d<0?'水净流入':'动态平衡',reading:!d?'水分进出接近平衡 · 仍有双向运动':d>0?'水净流出 · '+(u>.35?'原生质层与细胞壁分离':'液泡开始缩小'):'水净流入 · 细胞壁限制过度膨胀'}
  }
  case 'physics-15':{
   const s=eyePaths(t),error=bound((s.retina-s.focus)/(s.retina-eyePaths(0).focus)),headline=t===0?'未矫正':t>=1?'恰好矫正':'矫正 '+pct
   return {...s,error,headline,reading:headline+' · '+(t>=1?'焦点落在视网膜上':'焦点在视网膜前')}
  }
  case 'physics-31':{
   const s=art.trial(31,t).at(phase)
   return {...s,fraction:t,headline:(s.net===0?'悬浮':(phase>0?'':'将')+(s.net>0?'上浮':'下沉'))+'  ·  '+fmt(s.mass)+' t'}
  }
  case 'physics-27':return {pressure:10*t,headline:fmt(10*t,1)+' kPa',reading:'水深 '+fmt(t)+' m · 水产生的压强 '+fmt(10*t)+' kPa'}
  case 'chem-31':{
   const s=reactionAt(31,t)
   return {...s,headline:s.caption}
  }
  case 'chem-8':return {headline:t<.04?'密封':t>.83?'低分压':'分压下降',reading:(t<.04?'二氧化碳溶在水中':'气泡从液体中逸出')+' · 释放压力 '+pct}
  case 'math-6':{
   const b=bearing(t),{sight,intercept}=b
   return {...b,headline:sight===null?'角无定义':'视角 '+sight+'°',reading:sight===null?'船与灯塔标记重合 · 一条视线长度为零，角无定义':'船在'+(intercept===120?'长':'短')+'弧 · 视角 '+intercept+'° ÷ 2 = '+sight+'°'}
  }
  case 'math-7':{
   const s=jetState(t)
   return {...s,headline:'h = '+fmt(s.h,1),reading:`顶点 (${fmt(s.h,1)}, 4) · 落点 ${fmt(s.left,1)} 和 ${fmt(s.right,1)} · 跨度 4`}
  }
  default:throw Error('未注册的实景课程')
 }
}
export function sceneBox(w,h,scale=1,x=.5,y=.5,aspect=1672/941){
 // Fit a large, consistent area even for tall, split or ultrawide classroom stages.
 const width=Math.max(w,h*aspect)*scale,height=width/aspect
 const offset=(size,span,c)=>span<=size?(size-span)/2:bound(size/2-span*c,size-span,0)
 const left=offset(w,width,x),top=offset(h,height,y)
 return {left,top,width,height,xy:(u,v)=>[left+width*u,top+height*v],uv:(a,b)=>[(a-left)/width,(b-top)/height]}
}
export function bearingAt(x,y,cx,cy){return fract(Math.atan2(cy-y,x-cx)/(Math.PI*2))}
export function hitOnCircle(a,b,cx,cy,r){return Math.hypot(a-cx,b-cy)<=r*1.32}

// Keep the observation distinct from the causal prompt. These work as a
// reading guide when controls can sit outside the photographic viewport.
export const questions={
 'geo-25':'水从海上出发，经过哪些过程才回到海里？',
 'geoPlus-6':'同一滴水，为什么能让两端同时生长？',
 'geo-22':'沿山坡上升 1 000 米，气温怎样变化？',
 'geo-26':'一个月里，哪两个月相附近的潮差更大？',
 'physics-15':'调到什么程度，远处钟面的指针最清晰？',
 'bio-0':'细胞失水时，哪一层的轮廓几乎不变？',
 'physics-31':'完全浸没时，要装多少吨压载水才能悬浮？',
 'physics-27':'水深增加一倍，水产生的压强如何变化？',
 'chem-8':'瓶盖松开后，溶液里发生了什么变化？',
 'chem-31':'从溶液到晶簇，先看到了什么？',
 'math-6':'船从长弧开到短弧，两盏灯之间的视角有何变化？',
 'math-7':'向右平移喷泉，落点的间距会改变吗？'
}
export function focusText(s){
 const {state:v,id,t,mode}=s
 switch(id){
 case 'geo-25':return ['海水在海面蒸发，进入大气。','风把水汽从海洋上空带向陆地。','水汽凝结成云滴，云滴长大后降落。','一条条溪流沿着山谷汇入河道。','河流把水送回海洋，开始下一段循环。'][v.i]
 case 'geo-22':return v.belt+' · '+v.temperature.toFixed(1).replace('-','−')+' ℃，这里用每百米下降 0.6 ℃ 的简化模型。'
 case 'geo-26':return '相对潮差约为最大值的 '+fmt(v.relative*100,1)+'%。图中标记同一处的高低水痕。'
 case 'geoPlus-6':return t===1?'两端相接形成石柱。':t===0?'洞顶滴水处和洞底落点是观察的起点。':'洞顶形成石钟乳，洞底形成石笋。进度表示沉积程度。'
 case 'physics-15':return t===1?'焦点恰好落在视网膜上，远景变清晰。':'焦点还在视网膜前。调节凹透镜，观察钟楼。'
 case 'bio-0':return !v.d?'水分仍在双向运动，进出接近平衡。':v.d<0?'细胞吸水，细胞壁限制过度膨胀。':v.u>.35?'原生质层收缩，外液进入与细胞壁之间的空隙。':'水分净流出，液泡开始缩小。'
 case 'physics-31':return '压载水 '+fmt(v.mass-80)+' t。'+(v.net?'合力向'+(v.net>0?'上':'下')+' '+fmt(Math.abs(v.net))+' kN，播放观察位移。':'浮力等于重力，释放后仍然静止。')
 case 'physics-27':return '水面下 '+fmt(t)+' m。读数只计水产生的压强。'
 case 'chem-8':return t<.04?'瓶内分压较高，二氧化碳溶在液体里。':'压强降低，二氧化碳逸出。气泡疏密仅作示意。'
 case 'chem-31':return mode?'微距图展示晶体的形态。返回结晶模拟可调节生长进程。':'降温进度 '+Math.round(t*100)+'%。进度表示变化的过程，不代表实际温度。'
 case 'math-6':return v.sight===null?'一条视线长度为零，此时不能测角。':'船位 '+v.deg+'°，所对弧 '+v.intercept+'°。在俯视图中测量圆周角。'
 case 'math-7':return '顶点高度 4，落点是 '+fmt(v.left,1)+' 和 '+fmt(v.right,1)+'，跨度始终为 4。'
 }
}

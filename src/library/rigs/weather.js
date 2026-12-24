// The knobs move fixed idealized conditions. Air arrows read in the ground
// frame, independent of the view angle. Colours denote warmer and cooler air.
import {T,C,PI,sin,cos,abs,max,clamp,put,linePoints} from './kit.js'
import {rough,terrain,vegetation,randomSource,lerp,coastline,smooth} from './atlas.js'
import {celestial} from './astronomy.js'
import {dragPath} from './path-drag.js'

export function slopeWind(t){
 const q=1-2*t
 return {speed:abs(q)<=.015?0:abs(q),sign:abs(q)<=.015?0:Math.sign(q),night:t>.5}
}
// A repeated path on each slope with a moving head and particles. The head is
// always tangent to the curve, including when it reverses at the evening lull.
export function streamline(l,points,colour,radius=.023,count=6){
 const trail=l.group()
 const spline=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const at=q=>spline.getPointAt(clamp(q))
 l.mesh(new T.TubeGeometry(spline,64,radius,8,false),l.light(colour,.71),[0,0,0],trail)
 const head=l.arrow([0,0,0],[0,0,1],radius*1.53,l.light(colour),trail)
 const spots=Array.from({length:count},()=>l.ball([0,0,0],radius*1.85,l.light(0xf1feff),trail,11))
 return (time,speed,offset=0)=>{
  trail.visible=abs(speed)>.001
  if(!trail.visible)return
  const a=speed>0?1:-1,u=a>0?.743:.257
  head.between(at(u-a*.081),at(u+a*.099))
  for(let j=0;j<spots.length;j++){
   const q=(offset+j/count+.264*time*abs(speed))%1,v=speed>0?q:1-q
   const dot=spots[j];put(dot,at(v));dot.visible=abs(v-u)>.112
  }
 }
}
export function valleyWind(l){
 const rho=(x,z)=>abs(x-.101*cos(z*1.28)),creek=-1.366
 const height=(x,z)=>creek-.127+max(0,rho(x,z)-.364)*.751+clamp(rho(x,z)-.48)*(.259*rough(.86*x,z)+.057*cos(x*4-z*3)+.32*cos(z*1.51+.9))
 const tint=(x,z,y,c)=>c.setHex(y>1.53?0xb6bfc4:y>1.25?0x7c8b8d:rho(x,z)<.86?0xc1b38d:y>0?0x70a348:0x9ad35c)
 const top=terrain(l,height,tint,{base:-2.132,width:8,depth:4.22,n:154,m:87})
 coastline(l,creek,-.64,.66,height,4.22)
 const rng=randomSource(731),sites=[]
 for(let j=0;j<576;j++){
  const x=7.93*(rng()-.5),z=4.07*(rng()-.5),h=height(x,z)
  if(rho(x,z)<.881||h>1.29||rough(x*1.5,z)<-.28)continue
  sites.push([x,h-.045,z,.178+.409*rng(),h>-.19||rng()>.667])
 }
 vegetation(l,sites)
 const lightSet=new Map()
 l.root.traverse(o=>{if(o.isMesh&&o.material?.isMeshStandardMaterial)lightSet.set(o.material,o.material.color.clone())})
 const sprites=[]
 for(const dir of [-1,1]){
  const points=[[.56,-.87],[1.081,-.519],[1.602,-.13],[2.22,.351],[2.87,.914],[3.31,1.335],[3.625,1.978]].map(([x,y])=>[dir*x,y,1.54])
  const arrow=[streamline(l,points,0xf77021,.041,7),streamline(l,points,0x28b6ff,.041,7)]
  const msg=l.callout([dir*2.118,.55,1.355],'',C.yellow,l.root,[dir*.816,.861])
  sprites.push({arrow,msg})
 }
 const bright=l.group(),dim=l.group(),sun=celestial(l,bright,.39),moon=celestial(l,dim,.36,true)
 const header=l.callout([0,0,0],'',C.blue,l.root,[.91,.601]);l.callout([.1,-1.349,1.21],'谷底',C.sky,l.root,[-.51,-.55],'detail')
 const fading=new T.Color(0x305698),white=new T.Color(0xffffff),tone=new T.Color()
 const solar=t=>[-1.627+3.254*t,1.761-1.024*sin(PI*t)**2,-.174]
 const ring=l.line(81,C.steel,l.root,true,.56);linePoints(ring,solar)
 for(const body of [sun,moon])dragPath(l,body,'沿虚线移动日月，切换昼夜',solar)
 l.handle(top,(_,t)=>t<.5?1:0,'点山坡切换白天和夜晚')
 let last=-1
 return {size:[10.36,6.977],pose:[.224,.319,1],center:[0,.03,0],update(t,time=0){
  const {speed,sign,night}=slopeWind(t),current=night?dim:bright
  if(last!==t){
   last=t;dim.visible=night;bright.visible=!night
   put(current,solar(t));put(header.anchor,solar(t))
   header.text=sign===0?'温差很小':night?'夜间 · 山风':'白天 · 谷风'
   header.color=night?C.blue:C.gold
   tone.copy(white).lerp(fading,.956*smooth(.344,.882,t))
   for(const [m,base]of lightSet)m.color.copy(base).multiply(tone)
  }
  for(const {arrow,msg}of sprites){
   msg.visible=!!sign;msg.text=night?'沿坡下沉':'沿坡上升';msg.color=night?C.blue:C.gold
   arrow[0](time,sign>0?speed:0);arrow[1](time,sign<0?-speed:0)
  }
  return !sign?'昼夜交替 · 温差小，坡风减弱':night?'夜间 · 山风 · 近坡空气沿坡下沉':'白天 · 谷风 · 近坡空气沿坡上升'
 }}
}

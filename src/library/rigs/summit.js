import {T,C,TAU,put,clamp} from './kit.js'
import {terrain,vegetation,randomSource,rough,smooth,lerp} from './atlas.js'
import {altitude} from './geography.js'
import {dragPath} from './path-drag.js'
const {abs,sin,max,hypot}=Math
const base=-1.56,rise=4.04
const zig=t=>1.34-1.73*t+.34*sin(t*TAU*3.22)*sin(Math.PI*t)**.85
const path=(t,offset=.056)=>[-3.63+4.49*t,base+rise*t+offset,zig(t)]
export function summit(l){
 function elevation(x,z){
  const t=clamp((x+3.63)/4.49),q=abs(z-zig(t)),r=rough(x,z)
  const v=1-hypot((x-.86)/4.23,(z+.39)/2.79)
  const west=1-hypot((x+1.44)/2.33,(z+1.27)/2.24)
  const east=1-hypot((x-2.41)/2.39,(z+.51)/2.53)
  const ridge=max(.018,v,.632*west,.782*east)
  const raw=clamp(ridge+(.045+ridge*.19)*r,.002,.98)
  const bank=1-smooth(.045,.71,q),blend=bank*(1-smooth(.86,1.38,x))
  return base+rise*lerp(raw,t,blend)
 }
 const shades=[0x33764f,0x55823e,0x99ac52,0x998c74,0x636470,0xc2d4e4,0xf0f8fd].map(c=>new T.Color(c))
 const ground=terrain(l,elevation,(x,z,y,col)=>{
  const r=rough(3*x,3*z),h=(y-base)/rise+.039*r
  col.copy(shades[0]).lerp(shades[1],smooth(.12,.23,h)).lerp(shades[2],smooth(.377,.44,h)).lerp(shades[3],smooth(.54,.632,h))
  return col.lerp(shades[4],smooth(.59,.723,h)).lerp(shades[5],smooth(.755,.811,h)).lerp(shades[6],smooth(.79,.831,h))
 },{n:210,m:119,depth:4.52,base:-2.19})
 const rand=randomSource(2327),forest=[]
 for(let k=0;k<1200;k++){
  const x=rand()*7.83-3.91,z=rand()*4.35-2.17,y=elevation(x,z),h=(y-base)/rise,t=clamp((x+3.63)/4.49)
  if(h>=.4||x<.9&&abs(z-zig(t))<.21||rand()<.21)continue
  forest.push([x,y-.043,z,(.13+.235*rand())*(1-.46*smooth(.3,.4,h)),h>=.2])
 }
 vegetation(l,forest)
 // Trace the contour directly on the same triangles the student sees.
 const geom=ground.geometry,pts=geom.attributes.position,idx=geom.index.array
 function contour(level){
  const lines=[]
  function cross(a,b){
   const ya=pts.getY(a),yb=pts.getY(b)
   if((ya<level)===(yb<level))return
   const u=(level-ya)/(yb-ya)
   lines.push(lerp(pts.getX(a),pts.getX(b),u),level+.022,lerp(pts.getZ(a),pts.getZ(b),u))
  }
  for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2];cross(a,b);cross(b,c);cross(c,a)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lines,3))
  l.root.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0xfaffeb,toneMapped:false})))
 }
 contour(base+rise*.4)
 const trail=Array.from({length:141},(_,j)=>path(j/140))
 l.tube(trail,.044,l.mat(0x7e562d,.061,.78))
 l.tube(trail.map(([x,y,z])=>[x,y+.031,z]),.025,l.light(0xffcc66))
 for(let j=0;j<6;j++){
  const t=j/5,p=path(t,.127),m=l.ball(p,.069,l.enamel(0xfff9ed))
  l.handle(m,t,`前往 ${j*1000} m`)
 }
 l.handle(ground,hit=>clamp((hit.point.y-base)/rise),'点选地形，查同一海拔')
 const pin=l.group(),peg=l.ball([0,0,0],.283,l.light(C.gold,0),pin,20)
 l.cylinder([0,-.32,0],[0,0,0],.027,l.brushed(),pin)
 l.ball([0,0,0],.136,l.enamel(0xff950e),pin,48);l.ball([0,0,0],.19,l.light(0xff9900,.24),pin)
 const at=t=>path(t,.367)
 dragPath(l,peg,'沿山路拖动观测点',at)
 const name=l.callout([0,0,0],'',C.yellow,pin,[-1.04,.68])
 l.callout(path(.4,.095),'林线约 2 000 m',C.green,undefined,[.82,-.94],'detail')
 l.callout(path(.955,.05),'冰雪带',C.blue,undefined,[1.12,.038],'detail')
 return {size:[9.58,6.79],center:[0,.06,0],pose:[.172,.382,1],update(t){
  const {metres,temperature,belt}=altitude(t)
  put(pin,at(t));name.text=`${metres} m · ${belt}`;name.offset=[t<.33?.11:-1.18,t>.79?.31:.9]
  return `${belt} · 气温估值 ${temperature.toFixed(1).replace('-','−')} ℃`
 }}
}

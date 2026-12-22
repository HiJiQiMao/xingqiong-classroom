import { T,C,clamp,put,TAU } from './kit.js'
import { dragPath } from './path-drag.js'
import {surface} from './landscape.js'
import { rough,smooth,lerp,randomSource,terrain,cloud,droplets,coastline,vegetation } from './atlas.js'
const names=['蒸发','水汽输送','降水','陆面汇流','入海']
const {sin,cos,abs,exp,min}=Math
export function cycle(l){
 const sea=-.97,shore=-1.24,source=2.64,coastZ=x=>.54+.25*cos(x*2.9)+.15*cos(x*3.3+.3)
 const riverY=x=>sea+.019+1.342*clamp((x-shore)/(source-shore))**1.34
 const riverWidth=x=>.048+.092*clamp((source-x)/(source-shore))+.14*exp(-(((x-shore)/.344)**2))
 function elevation(x,z){
   const u=clamp((x-shore)/3.98),r=rough(x*1.45,z*1.74),start=shore+.285*sin(z*3)+.191*r
   const peaks=1.729*exp(-(((x-2.54)/1.31)**2+((z+.84)/.875)**2))+.39*exp(-(((x-3.76)/.849)**2+((z-1.28)/.707)**2))
   const height=sea+.074+u*1.27+peaks*(.93+r*.47)+r*(.17+.29*u)-.22*smooth(.43,1.61,z)-.718*smooth(.2,-.91,x-start)
   const distance=abs(z-coastZ(x)),w=riverWidth(x)
   const weight=smooth(shore-.31,shore,x)*(1-smooth(source,source+.37,x))
   const carved=lerp(riverY(x)-.038,Math.max(riverY(x)+.046,height),smooth(w*.81,w+.084,distance))
   return lerp(height,carved,weight*(1-smooth(w+.081,w+.32,distance)))
 }
 const white=new T.Color(0xeaf7fd),dark=new T.Color(0x727782),grass=new T.Color(0x578545)
 terrain(l,elevation,(x,z,y,col)=>{
  const r=rough(x*4,z*4)
  col.setHex(y<sea-.09?0x3c8597:0xe6ca82).lerp(grass,smooth(sea+.02,sea+.16,y))
  col.lerp(dark,smooth(.21,.88,y+.28*r)).lerp(white,smooth(.88,1.28,y+.348*r));return col
 })
 const rand=randomSource(),forest=[]
 for(let i=0;i<480;i++){
  const x=-1.12+rand()*5.02,z=rand()*3.89-1.95,y=elevation(x,z)
  if(y<sea+.15||y>.57||abs(z-coastZ(x))<riverWidth(x)+.19||rand()>.73)continue
  forest.push([x,y-.033,z,.084+rand()*.246,y>-.18||rand()>.58])
 }
 vegetation(l,forest)
 const water=coastline(l,sea,-4,-.76,elevation)
 const river=surface(l,130,6,l.mat(0x048ad7,.173,.217,{side:T.DoubleSide}))
 river.set((u,v)=>{const x=lerp(shore-.18,source,u);return[x,riverY(x)+.007,coastZ(x)+(v*2-1)*riverWidth(x)]})
 const spray=cloud(l,2.57,2.19,-.051,1.033),steam=cloud(l,-2.706,1.909,-.21,.697)
 const rain=droplets(l,58,(j,v)=>{const x=2.58+.677*cos(j*13.4)*sin(j*.897),z=.334+.33*sin(j*7.61);return [x,lerp(1.993,elevation(x,z)+.11,v),z,.091]})
 const startX=-2.866,endZ=coastZ(source),trail=[
  u=>[startX+.128*sin(TAU*u),lerp(sea+.093,1.835,u),.38],
  u=>[lerp(startX,source,u),1.835+.397*sin(Math.PI*u)+.23*u,lerp(.38,endZ,u)],
  u=>[source,lerp(2.065,riverY(source)+.11,u),endZ],
  u=>{const x=lerp(source,shore,u);return[x,riverY(x)+.11,coastZ(x)]},
  u=>[lerp(shore,startX,u),lerp(riverY(shore)+.11,sea+.093,u),lerp(coastZ(shore),.38,u)]
 ]
 const blue=l.light(0x1474d0),gold=l.light(0xf18b08),arrows=[]
 const paths=trail.map((fn,i)=>{
  const pts=Array.from({length:52},(_,j)=>fn(j/51))
  const pipe=l.tube(pts,.018,blue)
  const arrow=l.cone(fn(.513),fn(.57),.078,blue);arrows.push(arrow)
  l.handle(pipe,(i+.53)/5,'选取水循环环节')
  return pipe
 })
 l.handle(water,.06,'观察蒸发');l.handle(spray,.49,'观察降水');l.handle(steam,.23,'跟踪水汽');l.handle(river.mesh,.713,'观察汇流')
 const drop=l.group();l.ball([0,0,0],.139,l.enamel(0xf69504),drop,48)
 const pickup=l.ball([0,0,0],.255,l.light(C.gold,0),drop,16)
 l.ball([0,0,0],.199,l.light(0xffae26,.24),drop,32)
 const tag=l.callout([0,0,0],'',C.yellow,drop,[.76,.58])
 l.callout([-2.41,sea,1.51],'海洋',C.blue,undefined,[-.31,-.56])
 l.callout([2.12,riverY(2.12),coastZ(2.12)],'山地河流',C.green,undefined,[1.15,-.67],'detail')
 dragPath(l,pickup,'沿路径拖动金色水滴',v=>{
  const index=min(4,Math.floor(5*v))
  return trail[index](v*5-index)
 })
 return {size:[9.46,6.84],pose:[-.217,.519,1],center:[0,-.139,0],update(t,phase){
  const i=min(4,Math.floor(t*5)),p=trail[i](5*t-i)
  put(drop,p);rain(phase+t*2.8)
  tag.text=names[i];tag.offset=[p[0]>2?.83:-.72,p[1]>1.76?.48:.67]
  paths.forEach((pipe,j)=>{pipe.material=arrows[j].material=i===j?gold:blue})
  return names[i]+' · '+['海水进入大气','水汽从海洋移向陆地','云中水降落到山地','沿河谷向低处汇集','径流回到海洋'][i]
 }}
}

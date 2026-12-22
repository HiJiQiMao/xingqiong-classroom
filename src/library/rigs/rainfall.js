import {T,C,put,clamp} from './kit.js'
import {terrain,vegetation,randomSource,rough,lerp,cloud,droplets} from './atlas.js'
import {surface} from './landscape.js'
import {rainBudget} from './geography.js'
import {dragPath} from './path-drag.js'
const {sin,cos,min,max}=Math
// In one lesson the slope is planted, in the other it is paved. Rainfall is
// identical at every setting. Only the urban example has a quantitative budget.
export function rainfall(l,course){
 const city=course.group==='geoPlus',front=1.78,base=-2.03,lakeY=-1.13
 const first=-3.94,end=2.58,range=end-first,rand=randomSource(2974)
 const y=x=>city?-.179-.086*x:.846-.252*(x+4)
 function level(x,z){
  if(x>end)return max(lakeY-.48,y(end)-(x-end)*2.47)+.051*rough(x*2,z)
  return y(x)+(city?0:.052*rough(x*2.3,z*2.1))
 }
 const top=terrain(l,level,(x,z,h,c)=>{
  if(x>end)return c.setHex(0xb3a275)
  return c.setHex(city?0x78b24a:0xc1854d).multiplyScalar(1+.21*rough(x*4,z*4))
 },{width:8,depth:2*front,base,n:154,m:72})
 // Reflecting catch basin on the right. Visible walls stop at the soil surface.
 const water=l.mat(0x087fb3,.15,.242,{transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:false})
 const basin=surface(l,34,54,water)
 basin.set((u,v)=>{const x=lerp(end,4,u),z=lerp(-front,front,v);return [x,lakeY+.015*sin(18*x+21*z)+.012*sin(x*11-z*33),z]})
 for(const sign of [-1,1])surface(l,34,1,water).set((u,v)=>{const x=lerp(end,4,u),z=sign*front;return [x,lerp(min(lakeY,level(x,z)),lakeY,v),z+sign*.003]})
 surface(l,54,1,water).set((u,v)=>[4.003,lerp(level(4,lerp(-front,front,u)),lakeY,v),lerp(-front,front,u)])
 const tones=Array.from({length:top.geometry.attributes.position.count},()=>.334+.35*rand())
 const stations=Array.from({length:190},()=>{
  const x=lerp(first+.04,end-.048,rand()),z=lerp(-1.59,1.46,rand())
  return [x,level(x,z)-.042,z,.165+.33*rand(),rand()<.51]
 }).sort((a,b)=>city?b[0]-a[0]:a[0]-b[0])
 const plant=vegetation(l,stations)
 // A tiled surface grows from the upper edge rather than stretching the paving pattern.
 const strips=[]
 if(city){
  const colors=[0x818a9a,0x99a4ae,0xa6b4be,0x8a96a5].map(c=>l.mat(c,.11,.59))
  for(let i=0;i<16;i++){
   const x=lerp(first,end,i/16),band=l.group([x,y(x)+.048,0])
   band.rotation.z=-Math.atan(.086)
   for(let j=0;j<8;j++)l.box([range/32,0,(j-3.5)*.44],[range/16-.007,.084,.428],colors[Math.floor(rand()*colors.length)],band,.012)
   strips.push(band)
  }
 }
 const grip=l.group();l.cylinder([0,0,-1.78],[0,0,1.78],.044,l.enamel(C.gold),grip)
 for(const z of [-1.78,1.78]){
  l.cylinder([0,0,z],[0,.22,z],.048,l.brushed(),grip)
  l.ball([0,.223,z],.111,l.enamel(C.gold),grip)
 }
 const touch=l.cylinder([0,.086,-1.89],[0,.086,1.89],.196,l.light(C.gold,0),grip)
 const at=t=>{const x=lerp(first,end,t);return [x,y(x)+.13,0]}
 dragPath(l,touch,city?'拖动金色边界铺设地砖':'拖动金色边界种植树木',at)
 l.handle(top,hit=>clamp((hit.point.x-first)/range),'指定分界位置')
 const cover=l.callout([0,.219,1.78],'',C.yellow,grip,[-.08,-.68])
 const cloudLine=city?1.551:1.995
 for(let j=0;j<4;j++)cloud(l,-3.154+1.668*j,cloudLine+.097*sin(j*4),-.3+.116*sin(j),.995+.15*cos(j*7))
 const shower=droplets(l,194,(i,t)=>{
  const x=first+.236+((i*3.839)%6.111),z=.75*sin(i*4.9)-.128
  return [x,lerp(cloudLine-.117,y(x)+.197,t),z,.109]
 })
 const stream=l.keep(new T.InstancedMesh(new T.SphereGeometry(1,10,6),l.light(0x0a7cdc,.86),151)),tmp=new T.Object3D()
 stream.frustumCulled=false;l.root.add(stream)
 const sand=l.keep(new T.InstancedMesh(new T.IcosahedronGeometry(1,0),l.light(0x652a0f),86))
 sand.frustumCulled=false;l.root.add(sand)
 const zone=l.callout([3.455,lakeY,.41],city?'排水沟':'汇水区',C.blue,undefined,[-.06,.91])
 const soak=city?l.callout([.41,-1.225,front+.032],'',C.blue,undefined,[.63,-.67]):null
 const arrows=[]
 if(city)for(let i=0;i<5;i++){
  const x=-3.385+i*1.34
  const arrow=l.arrow([x,0,front],[x,-1,front],.034,l.light(0x49c8ff))
  arrows.push({x,arrow})
 }
 const cascade=l.mat(0x0784c7,.12,.206,{transparent:true,opacity:.749,depthWrite:false,side:T.DoubleSide}),spills=[]
 for(let j=0;j<7;j++){
  const spill=surface(l,26,3,cascade),z=(j-3)*.48
  spill.set((u,v)=>[end+.095+.498*u,lerp(y(end)+.066,lakeY-.013,u*u),z+.248*(v-.5)+.014*sin(u*18+j)])
  spills.push(spill.mesh)
 }
 let last=-1
 return {size:[9.82,6.61],pose:[.294,.413,1],center:[0,.037,0],clock:true,update(t,phase){
  const {flow,soak:infiltration}=rainBudget(t),share=city?flow/100:1-.67*t
  if(t!==last){
   last=t;const p=at(t);put(grip,p)
   if(city){
    strips.forEach((band,j)=>{const f=clamp(16*t-j);band.visible=f>0;band.scale.x=f||1})
    arrows.forEach(({x,arrow})=>{const a=y(x)-.093;arrow.between([x,a,front+.064],[x,a-.131-1.23*infiltration/80,front+.064])})
    zone.text=`径流 ${flow} 份`;soak.text=`下渗 ${infiltration} 份`
   }
   plant(stations.filter(([x])=>city?x>p[0]:x<=p[0]).length/stations.length)
   cover.text=(city?'铺装 ':'植被 ')+Math.round(t*100)+'%'
   if(!city){
    const colors=top.geometry.attributes.color,shade=new T.Color(),grass=new T.Color(0x639741),ground=new T.Color(0xc58b54),positions=top.geometry.attributes.position
    for(let i=0;i<positions.count;i++){
     const x=positions.getX(i);if(x>end)continue
     shade.copy(x<p[0]?grass:ground).multiplyScalar(tones[i]);shade.toArray(colors.array,3*i)
    }
    colors.needsUpdate=true
   }
   stream.count=Math.round(144*share);sand.count=city?0:Math.round(80*(1-t)+3)
   spills.forEach((m,j)=>{m.visible=[0,4,2,6,1,5,3].indexOf(j)<Math.max(1,Math.round(share*7))})
  }
  shower(phase)
  for(const obj of [stream,sand]){
   const sediment=obj===sand
   for(let i=0;i<obj.count;i++){
    const u=(i*.56137+.13*sin(i*47.3)+1+phase*(.126+share*.158))%1,x=lerp(-3.77,3.31,u),z=1.49*sin(i*7.42+.18*cos(u*11))
    const drop=clamp((x-end-.092)/.498),h=x<=end?level(x,z)+(city&&x<first+range*t?.102:.014):lerp(y(end)+.041,lakeY,drop*drop)
    tmp.position.set(x,h+.047,z);tmp.rotation.set(0,i*4.16*Number(sediment),sediment?i:-Math.atan(x>end?drop*2:city?.086:.252));tmp.scale.set(sediment?.049:.089,sediment?.039:.021,sediment?.044:.021);tmp.updateMatrix();obj.setMatrixAt(i,tmp.matrix)
   }
   obj.instanceMatrix.needsUpdate=true
  }
  return city?`径流 ${flow} 份 · 下渗 ${infiltration} 份`:`植被覆盖 ${Math.round(t*100)}% · ${t<.34?'卷走的土粒较多':t<.67?'土粒随水移动':'卷走的土粒较少'}`
 }}
}

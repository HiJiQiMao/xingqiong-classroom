// A translational family of jets. Keep the ruler in the x-y plane of the
// centreline. The z offsets of the droplets give a sense of depth only.
import {T,C,PI,TAU,cos,sin,clamp,fmt,collection} from './kit.js'
import {randomSource,vegetation} from './atlas.js'

const unit=.842,y0=-1.318
export function jetState(t){
 const h=Math.round(60*clamp(t))/10-3
 return {h,left:h-2,right:h+2,top:4,at(u){const v=4*u-2;return [v+h,4-v*v]}}
}
const at=(u,z=0)=>{const x=4*u-2;return [x*unit,(4-x*x)*unit,z]}
function garden(l){
 const {box,mat,brushed,light,group,glass}=l,base=group([0,y0,0])
 const stone=mat(0xf0f4f8,.093,.53),iron=brushed(0x4a6a86),trim=brushed(0xd4a867),slate=mat(0x13354d,.29,.371)
 box([0,-.371,0],[9.56,.459,2.73],slate,base,.089)
 box([0,-.46,0],[9.581,.074,2.751],trim,base,.033)
 box([0,-.163,0],[9.49,.299,2.69],stone,base,.068)
 box([0,-.11,0],[9.16,.207,2.318],mat(0x0889b5,.29,.34,{envMapIntensity:.64}),base,.06)
 box([0,-.01,0],[9.071,.045,2.284],glass(0x1284b9,.23),base,.021)
 const tiles=collection(l,l.geo('jet:cube',()=>new T.BoxGeometry()),stone,112,base)
 const tick=collection(l,l.geo('jet:marks',()=>new T.BoxGeometry()),light(0x174a7b),84,base)
 for(const s of [-1,1]){
  box([0,.006,s*1.216],[9.352,.059,.022],trim,base)
  for(let j=-11;j<=11;j++)tiles.add([j*.405,-.009,s*1.292],[.393,.075,.144],j%2?0xf8fcff:0xe3ebf4)
  box([4.66*s,.011,0],[.201,.09,2.588],stone,base,.019)
  box([s*4.541,.019,0],[.021,.045,2.395],trim,base)
  for(let i=0;i<6;i++){
   const x=s*(2.86+i*.31),h=1.269+i*.156
   tiles.add([x,h/2,-1.28],[.035,h,.052],0x63839e)
   tiles.add([x,h,-1.08],[.173,.054,.62],0xeef7fb)
   tiles.add([x,h-.055,-1.08],[.029,.036,.578],0xd6984a)
  }
 }
 tiles.flush()
 const rand=randomSource(49718),sites=[]
 for(const s of [-1,1])for(let j=0;j<13;j++)sites.push([s*(2.8+rand()*1.61),.054,-1.002+rand()*.16,.25+rand()*.94,false])
 vegetation(l,sites,base)
 const marks=[-5,-4,-3,-2,-1,0,1,2,3,4,5]
 for(const u of marks){
  tick.add([unit*u,.041,1.232],[.025,.014,.239])
  const name=l.label([unit*u,-.326,1.385],fmt(u),.415,.235,base,'#eff9ff')
  name.rotation.x=-.085
  if(u===5)continue
  for(let n=1;n<5;n++)tick.add([unit*(u+n/5),.042,1.251],[.01,.012,.12])
 }
 tick.flush()
 const ref=l.line(Array.from({length:97},(_,j)=>at(j/96,-.014)),0x3d6288,base,true,.73)
 for(let j=1;j<5;j++)l.line([[-5*unit,j*unit,-.138],[5*unit,j*unit,-.138]],0x557b9e,base,true,.245)
 const ruler=group([0,0,-.117],base)
 box([0,1.695,0],[.036,3.43,.036],iron,ruler)
 for(let j=0;j<=16;j++){
  box([-.056,j*unit*.25,0],[j%4?.057:.147,.014,.016],iron,ruler)
  if(j%4===0&&j)l.label([-.24,j*unit,.013],String(j/4),.21,.241,ruler,'#184568')
 }
 l.disk([0,-.62,0],[6.51,2.49],.83,base)
 return ref
}
export function parabola(l){
 const {group,mat,light,cylinder,hoop,marker,callout,brushed}=l,ghost=garden(l),rig=group([0,y0,0])
 const rand=randomSource(517),gold=brushed(0xc99759),chrome=brushed(0xafcee6),edge=mat(0x0d549b,.108,.25)
 const plume=l.tube(Array.from({length:96},(_,j)=>at(j/95)),.052,l.mat(0x0087ee,.13,.16,{emissive:0x0062ac,emissiveIntensity:.68}),rig,true)
 const mist=l.tube(Array.from({length:82},(_,j)=>at(j/81)),.108,l.glass(0x0089e1,.27),rig,true)
 for(let j=0;j<7;j++){
  const angle=TAU*j/7
  const curve=Array.from({length:91},(_,k)=>{
   const u=k/90,[x,y]=at(u),r=.071+.01*Math.sin(32*u+j)
   return [x+cos(angle)*r,y+sin(angle)*r*.87,sin(angle)*r]
  })
  l.tube(curve,.0125,light(j%2?0xbafdff:0xf1feff,.75),rig)
 }
 const inlet=-2*unit,outlet=2*unit
 const nozzle=group([inlet,0,0],rig)
 cylinder([0,.008,0],[0,.084,0],.258,edge,nozzle)
 cylinder([0,.086,0],[0,.138,0],.176,chrome,nozzle)
 cylinder([0,.06,0],[.065,.254,0],.126,gold,nozzle)
 cylinder([.065,.254,0],[.071,.29,0],.139,chrome,nozzle)
 cylinder([.072,.294,0],[.079,.318,0],.101,light(0x1ca3fa),nozzle)
 const rings=Array.from({length:4},(_,j)=>hoop([outlet,.031,0],1,.025,light(0xe3fbff,.82),rig,'y'))
 const particles=collection(l,l.geo('jet:sphere',()=>new T.SphereGeometry(1,8,6)),light(C.white,.83),217,rig)
 const droplets=Array.from({length:205},(_,j)=>[rand(),rand()*.5+.5,TAU*rand(),rand()*.024+.007,j%2===0])
 const summit=marker([0,4*unit,0],.118,C.yellow,rig),slot=group([0,.066,.852],rig)
 cylinder([inlet,0,0],[outlet,0,0],.023,light(0xf4edaa),slot)
 for(const x of [inlet,outlet]){
  l.line([[x,0,.023],[x,0,-.852]],0xffffff,slot,true)
  marker([x,0,0],.073,C.white,slot)
 }
 const apex=callout([0,4*unit,0],'',C.yellow,rig,[.35,.66])
 const left=callout([inlet,.034,.848],'',C.mint,rig,[-.54,-1.08]),right=callout([outlet,.034,.848],'',C.mint,rig,[.54,-1.08])
 callout([0,.059,.87],'跨度 4',C.sky,rig,[0,.58],'detail')
 const pull=({x},t)=>t+x/(unit*6)
 for(const o of [mist,plume,summit,nozzle,slot])l.drag(o,'左右拖动水柱或喷口',pull)
 l.handle(summit,.5,'回到原点上方')
 return {pose:[.121,.201,1],size:[10.64,6.133],center:[0,.09,0],update(t,phase=0){
  const {h,left:x,right:y}=jetState(t)
  rig.position.x=h*unit;apex.text=`顶点 (${fmt(h,1)}, 4)`;left.text=`x = ${fmt(x,1)}`;right.text=`x = ${fmt(y,1)}`;ghost.visible=h!==0
  for(const [j,ring]of rings.entries()){
   const v=(j/4+.088+phase*.67)%1
   ring.scale.setScalar(.14+.659*v);ring.position.y=.032+.008*sin(v*TAU)
  }
  particles.clear()
  for(const [start,speed,a,r,spray] of droplets){
   const u=(start+phase*speed*(spray?1.46:.67))%1
   if(spray){
    const rad=(.16+.59*u)*speed
    particles.add([outlet+rad*cos(a),.01+u*(1-u)*speed*1.63,rad*sin(a)],[r,1.42*r,r])
   }else{
    const [xx,yy]=at(u),offset=(.183-.09*speed)*sin(PI*u)
    particles.add([xx+cos(a)*offset,yy+sin(a)*offset,offset*cos(a*2)],[r,r*1.59,r])
   }
  }
  particles.flush()
  return `顶点 (${fmt(h,1)}, 4) · 落点 ${fmt(x,1)} 和 ${fmt(y,1)} · 跨度 4`
 }}
}

import {T,C,TAU,clamp,cos,sin,sqrt,put} from './kit.js'
import {beaker,fill,matt,seed,frac,color,slide,vertical,ensemble,bulbGlass} from './labware.js'

export const metals={zinc:0x8494a6,copper:0xcc581f,iron:0x778591,carbon:0x273343}
const wiring=[0x135eda,0xcf2a32]
function table(l,w=7.49){
 const center=l.group([0,-1.881,0]);l.box([0,-.106,0],[w,.207,3.4],l.mat(0xf4f7fa,.13,.384),center,.096)
 l.box([0,-.211,0],[w-.05,.113,3.38],l.brushed(0xacc5d2),center,.054);l.disk([0,-.317,0],[w*.68,2.89],.87,center)
 return center
}
function post(l,x,w,hue){
 const plate=l.box([x,.206,0],[w,3.143,.184],l.mat(hue,.68,.236),l.root,.043)
 const cap=l.group([x,1.824,0]);l.box([0,0,0],[w+.042,.184,.219],l.mat(0x253747,.23,.38),cap,.034)
 l.cylinder([0,.033,0],[0,.251,0],.105,l.brushed(0xc3d8ed),cap,24)
 l.cylinder([0,.181,0],[0,.284,0],.133,l.enamel(x<0?wiring[0]:wiring[1]),cap,28)
 return plate
}
function conductor(l,{x=2.16,y=2.395,showCell=false}={}){
 const cable=l.group(),source=l.group([0,y,0]),metal=l.brushed(0xb3cfda)
 const pathFor=s=>[[s*x,2.059,0],[s*(x-.036),2.262,0],[s*(x-.171),y-.018,0],[s*(x-.54),y,0],[s*.784,y,0]]
 for(const sign of [-1,1]){
  const color=(sign<0)!==showCell?0x125fce:0xd1363e
  l.tube(pathFor(sign),.055,l.enamel(color),cable,true)
  l.cylinder([sign*.726,0,0],[sign*.892,0,0],.104,metal,source)
 }
 if(showCell){
  l.box([0,0,0],[1.482,.642,.533],l.mat(0x1c3247,.27,.337),source,.116)
  l.label([-.416,0,.279],'＋',.261,.261,source,'#ffffff');l.label([.416,0,.279],'−',.261,.261,source,'#ffffff')
  l.cylinder([0,.002,.246],[0,.002,.281],.052,l.light(0x20ecc7),source)
  l.callout([0,.291,0],'直流电源',C.steel,source,[1.581,.426],'detail')
  return {cable}
 }
 l.box([0,0,0],[1.584,.481,.39],l.mat(0xe0ebf4,.16,.326),source,.084)
 l.cylinder([-.782,0,.201],[.782,0,.201],.05,l.enamel(0x475975),source,24)
 const alt=[[-x,2.068,0],[-x+.08,y-.07,0],[-x+.331,y,.013],[-.75,y,.213],[0,y,.215],[.75,y,.213],[x-.331,y,.013],[x-.08,y-.07,0],[x,2.068,0]]
 const path=new T.CatmullRomCurve3(alt.map(p=>new T.Vector3(...p)))
 const e=l.marker([-x,2.1,0],.147,C.sky)
 const tag=l.callout([0,0,0],'电子 e⁻',C.blue,e,[-1.08,.55])
 slide(l,e,'沿外电路拖动蓝点',x*2);slide(l,cable,'沿导线追踪电子',x*2)
 return {cable,update(t,valid){e.visible=valid;tag.visible=valid;put(e,path.getPointAt(t))}}
}

function bridge(l,manual){
 const group=l.group(),half=1.368,h=1.436,end=-.282
 const arc=[[-half,end,0],[-half,1.039,0],[-half+.029,1.237,0],[-half+.173,1.404,0],[-half+.414,h,0],[0,h,0],[half-.414,h,0],[half-.173,1.404,0],[half-.029,1.237,0],[half,1.039,0],[half,end,0]]
 const glass=l.tube(arc,.132,l.glass(0x86dad4,.473),group,true),gel=l.tube(arc,.087,l.mat(0x2bb5a6,.15,.25),group,true)
 for(const s of [-1,1]){
  l.cylinder([s*half,end-.02,0],[s*half,end+.102,0],.121,l.mat(0xc2ece2,.16,.52),group)
  l.arrow([s*.147,h-.254,0],[s*.83,h-.254,0],.033,l.enamel(s===-1?0x248b68:0x8d589b),group)
 }
 const caption=l.callout([0,h,0],'盐桥',C.mint,group,[.82,-1.19])
 if(manual){
  l.handle(group,(_,t)=>t<.5?1:0,'点盐桥切换通断')
  vertical(l,glass,-1.02,'向下拖动盐桥接通')
 }
 return on=>{
  group.position.y=on?0:.986
  if(!on){group.position.z=1.025;group.rotation.x=-.226}else{group.position.z=0;group.rotation.x=0}
  caption.text=on?(manual?'盐桥接通':'盐桥 · 离子迁移'):'盐桥断开'
  for(const o of group.children)if(o.isGroup&&o!==caption.anchor)o.visible=on
 }
}

export function galvanic(l,{index:i}){
 table(l)
 const controlled=i===91,quantitative=i===66,Y=-1.869,r=1.249
 const cells=[-1,1].map((s,j)=>{
  const x=1.878*s,electrodeX=s*2.283,cup=beaker(l,[x,Y,0],r,2.724),water=fill(l,cup,j?0x0067e3:0x82cde6,j?.681:.251,.757)
  const pole=post(l,electrodeX,.654,j?metals.copper:metals.zinc)
  const cloud=ensemble(l,28,new T.SphereGeometry(.066,14,11),l.mat(j?0x0654c7:0x45736f,.11,.267),cup.g)
  const tag=l.callout([electrodeX,1.247,0],j?'Cu 正极':'Zn 负极',j?C.gold:C.blue,l.root,[1.207*s,.531])
  const medium=l.callout([s*2.1,-.748,.97],j?'Cu²⁺':'Zn²⁺',j?C.sky:C.mint,l.root,[s*1.37,-.462])
  if(!controlled)l.handle(pole,j,'转到'+(j?'铜极':'锌极')+'观察')
  return (t,p,on)=>{
   const progress=on?quantitative?t:.296:0
   const amount=Math.round(j?27-17*progress:9+17*progress)
   for(let k=0;k<amount;k++){
    const R=(r-.18)*sqrt(seed(k,1)),a=TAU*seed(k,13)+.21*sin(p*1.1+k)
    cloud.place(k,R*cos(a),.288+seed(k,4)*1.578+.046*cos(p+k),R*sin(a),1)
   }
   cloud.done(amount)
   if(j)water.tint(color(0x006dde,0x5eb9ef,progress),.633-.25*progress)
   if(quantitative){pole.scale.z=1+(j?.68:-.48)*t;medium.text=j?'铜析出 · 增重':'锌溶解 · 减重'}
   else if(controlled)medium.text=on?(j?'Cu²⁺ 减少':'Zn²⁺ 增多'):(j?'Cu²⁺':'Zn²⁺')
   else medium.text=j?'还原 · 得电子':'氧化 · 失电子'
  }
 })
 const connection=bridge(l,controlled),wire=conductor(l,{x:2.283})
 const deposit=quantitative?ensemble(l,125,new T.DodecahedronGeometry(.048),l.mat(0xcc651e,.66,.28)):null
 if(deposit)for(let j=0;j<125;j++)deposit.place(j,2.283+.51*(seed(j)-.5),-1.283+1.42*seed(j,12),.139,.97,1.18,.88,seed(j,1),seed(j,55),seed(j,7))
 return {pose:[.245,.326,1],size:[9.52,6.67],center:[0,.14,0],update(t,p){
  const on=!controlled||t>=.5
  wire.update(controlled?frac(.62+p*.264):t,on);connection(on);cells.forEach(fn=>fn(t,p,on));if(deposit)deposit.done(t*125)
  if(controlled)return on?'盐桥接通 · 电子经外电路从锌极移向铜极':'盐桥断开 · 不能持续供电'
  if(t<.18)return '锌负极 · 失去电子，锌进入溶液'
  if(t>.82)return '铜正极 · 铜离子得到电子，铜析出'
  return quantitative?'锌片减轻，铜片增重 · 电子从锌极到铜极':`外电路位置 ${Math.round(100*t)}% · 电子由负极移向正极`
 }}
}

export function electrolysis(l){
 table(l,6.72)
 const g=l.group([0,-1.866,0]),clear=l.glass(0x98c5de,.177)
 const cell=l.box([0,1.411,0],[5.514,2.82,2.277],clear,g,.091);cell.renderOrder=4
 const brine=l.box([0,1.051,0],[5.371,2.046,2.199],l.glass(0x118cc7,.38),g,.042);brine.renderOrder=2
 for(const y of [2.812,.053]){
  l.line([[-2.715,y,-1.096],[2.715,y,-1.096],[2.715,y,1.096],[-2.715,y,1.096],[-2.715,y,-1.096]],0x5794b5,g,false,.63)
 }
 conductor(l,{x:1.871,showCell:true})
 const terminals=[-1,1].map((s,j)=>{
  const x=s*1.871,pole=post(l,x,.717,metals.carbon)
  l.handle(pole,j,'选择'+(j?'阴极':'阳极'))
  const caption=l.callout([x,1.39,0],j?'− 阴极':'＋ 阳极',j?C.blue:C.coral,l.root,[s*1.42,.534])
  const selected=l.callout([x,-.819,.151],j?'Cu²⁺ 得电子':'Cl⁻ 失电子',j?C.blue:C.coral,l.root,[s*1.38,-.621])
  const path=l.arrow([s*.42,-.26,.26],[s*1.39,-.26,.26],.038,l.enamel(j?C.sky:C.green))
  const ions=ensemble(l,21,new T.SphereGeometry(.089,14,11),l.mat(j?C.blue:0x58ac29,.26,.23))
  return (t,p)=>{
   const active=Number(t>=.5)===j
   selected.visible=active;path.visible=active
   for(let k=0;k<21;k++){
    const u=frac(seed(k,13)+.217*p)
    ions.place(k,s*(.144+1.369*u),-1.66+1.535*seed(k,5),1.8*(seed(k,81)-.5),active?1:.71)
   }
   ions.done()
  }
 })
 const metal=ensemble(l,212,new T.DodecahedronGeometry(.055),l.mat(0xcf6326,.52,.243))
 for(let j=0;j<212;j++)metal.place(j,1.871+.671*(seed(j,2)-.5),-1.324+1.438*seed(j,8),j%3?.122:-.122,1.1,1,.781,seed(j,66),seed(j,59),seed(j,38));metal.done()
 const gas=ensemble(l,46,new T.SphereGeometry(1,17,13),l.glass(0xc6e575,.76))
 slide(l,cell,'左右拖动切换观察电极',3.644)
 return {pose:[-.28,.249,1],size:[8.72,6.411],center:[0,.23,0],update(t,p){
  terminals.forEach(fn=>fn(t,p))
  for(let j=0;j<46;j++){
   const q=frac(seed(j,33)+p*.36);gas.place(j,-1.897+.846*(seed(j,87)-.5),-1.387+1.516*q,.135+.236*seed(j),.047+.043*q)
  }
  gas.done();return t<.5?'阳极氧化 · 氯离子失电子':'阴极还原 · 铜离子得电子形成铜'
 }}
}

// A cutaway through one water droplet on a plate. Oxygen reaches the rim more
// readily than the centre, while electrons stay in the metal below the electrolyte.
export function corrosion(l){
 const plate=l.group([0,-1.13,0])
 l.box([0,-.461,0],[7.61,.932,4.326],l.brushed(0x8da0ad),plate,.073)
 l.disk([0,-.98,0],[5.12,3.51],.74,plate)
 const drop=l.group([0,-1.123,0]),radius=3.27
 const profile=Array.from({length:51},(_,k)=>[radius*cos(Math.PI*k/100),2.649*sin(Math.PI*k/100)])
 const film=bulbGlass(l,drop,profile)
 const skin=l.mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),80),l.glass(0x399ae0,.267),[0,0,0],drop)
 skin.renderOrder=2
 const oxygen=ensemble(l,34,new T.SphereGeometry(1,21,14),l.mat(0xe63a32,.19,.298),drop)
 const oxide=ensemble(l,148,new T.IcosahedronGeometry(1,1),l.mat(0x994921,.25,.56),drop)
 for(let j=0;j<148;j++){
  const a=TAU*seed(j,92),R=1.11+.73*seed(j,2),v=.047+.123*seed(j,3);oxide.place(j,R*cos(a),.056,R*sin(a),1.17*v,v*.72,v,2*a,a,a)
 }
 oxide.done()
 const ion=ensemble(l,47,new T.SphereGeometry(.091,18,12),l.mat(0xffffff,.16,.34),drop)
 for(let j=0;j<47;j++)ion.set(j,j%3?0x0688d5:0x1c9469)
 const path=l.arrow([-.034,-.422,2.205],[3.079,-.422,2.205],.044,l.enamel(C.deep),plate)
 const track=l.marker([0,-.422,2.22],.139,C.sky,plate)
 l.callout([-.031,.292,.23],'缺氧区 · 铁溶解',0x33895c,drop,[-1.48,1.27]);l.callout([2.213,.499,.528],'富氧区 · 氧得电子',C.blue,drop,[1.445,.913]);l.callout([-1.462,.063,1.02],'锈蚀产物',C.gold,drop,[-1.453,-.46],'detail')
 l.callout([0,0,0],'电子沿铁移动',C.blue,track,[.747,-.687]);slide(l,track,'沿铁表面向右拖动电子',3.02);slide(l,plate,'沿铁表面拖动电子',3.02)
 l.handle(film,(_,t)=>t<.5?1:0,'切换到另一反应区域')
 return {pose:[-.313,.312,1],center:[0,-.29,.03],size:[9.88,6.544],update(t,p){
  for(let j=0;j<17;j++){
   const a=TAU*seed(j,11)+p*.039,R=2.42+.77*seed(j,74),x=R*cos(a),z=R*sin(a),y=2.686*sqrt(1-(R/radius)**2)+.43+.096*sin(j+p)
   for(let k=0;k<2;k++)oxygen.place(j*2+k,x+.121*(k-.5),y+.05*k,z,.095)
  }
  oxygen.done()
  for(let j=0;j<47;j++){
   const a=TAU*seed(j,38)+p*.041,R=j%3?2.012+.701*seed(j):.74*sqrt(seed(j));ion.place(j,R*cos(a),.22+.975*seed(j,48)+.065*cos(p+j),R*sin(a),1)
  }
  ion.done();track.position.x=3.044*t
  return t<.23?'缺氧区 · 铁失电子形成亚铁离子':t>.77?'富氧区 · 氧气得到电子，形成氢氧根':`电子沿铁移动 · 路径位置 ${Math.round(100*t)}%`
 }}
}

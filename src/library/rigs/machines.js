import {T,C,PI,TAU,put,span,fmt,cos,sin,abs,min,max,clamp} from './kit.js'
import {winding,copper} from './fields.js'
import {dial} from './instruments.js'
import {fluxState} from './laws.js'

// The field is along x. At zero angle the coil lies in the yz plane, with normal along x.
export function rotatingCoil(l,{index}){
 const motor=index===63,{brushed,cylinder,box,hoop,group,enamel,light,arrow,callout}=l
 const support=brushed(C.steel),shaft=brushed(),wire=l.mat(copper,.58,.22),body=group([-.74,0,0]),rotor=group([0,0,0],body),arms=[]
 l.platform(-1.83,8.42,4.47)
 cylinder([0,0,-1.65],[0,0,2.21],.094,shaft,rotor,48)
 cylinder([0,0,-1.64],[0,0,-1.27],.239,support,body,48)
 box([0,-.94,-1.49],[.34,1.78,.25],support,body,.045)
 for(const s of [-1,1]){
  box([s*2.22,-.6,0],[.56,2.44,1.87],support,body,.083)
  box([s*1.94,0,0],[.74,2.27,2.17],enamel(s<0?0xdb4043:0x2366cf),body,.089)
  l.label([s*1.94,0,1.09],s<0?'N':'S',.43,.51,body)
  for(const y of [-.71,0,.71])arrow([-1.51,y,s*.69],[1.49,y,s*.69],.014,light(C.sky,.39),body)
  cylinder([0,s*1.12,-1.04],[0,s*1.12,1.04],.085,wire,rotor)
  cylinder([0,s*1.12,1.04],[0,s*.16,1.04],.079,wire,rotor)
  cylinder([0,s*.16,1.04],[0,s*.16,motor?1.63:s>0?1.46:1.94],.049,wire,rotor)
  const current=arrow([0,0,0],[0,0,1],.034,light(C.yellow),rotor),force=arrow([0,0,0],[0,1,0],.035,light(C.mint),body)
  arms.push({s,current,force})
  if(motor){
   const piece=l.mesh(new T.CylinderGeometry(.32,.32,.43,52,1,true,.065,PI-.13),l.mat(s>0?copper:C.gold,.62,.25,{side:T.DoubleSide}),[0,0,1.66],rotor);piece.rotation.set(PI/2,0,s>0?0:PI)
   for(const z of [1.45,1.87]){const end=hoop([0,0,z],.306,.024,wire,rotor,'z',PI-.13);end.rotation.z=(s>0?0:PI)+.065}
  }else cylinder([0,0,s>0?1.35:1.83],[0,0,s>0?1.57:2.05],.287,wire,rotor,60)
  const z=motor?1.66:s>0?1.46:1.94
  cylinder([s*1.84,-1.83,z],[s*1.84,-1.677,z],.128,brushed(C.dark),body)
  cylinder([s*1.84,-1.677,z],[s*1.84,-1.63,z],.088,brushed(C.gold),body)
  box([s*.529,0,z],[.42,.235,motor?.27:.16],brushed(C.deep),body,.029);box([s*.727,0,z],[.067,.27,motor?.32:.22],shaft,body,.016)
  l.tube([[s*.727,-.06,z],[s*.789,-.62,z],[s*.84,-1.5,z],[s*.953,-1.73,z],[s*1.84,-1.77,z]],.038,enamel(s<0?C.coral:C.blue),body)
 }
 cylinder([0,-1.12,-1.04],[0,1.12,-1.04],.08,wire,rotor)
 cylinder([0,0,1.37],[0,0,2.07],.171,brushed(C.dark),rotor)
 const ref=arrow([0,0,0],[1,0,0],.027,light(C.mint),rotor);ref.visible=!motor
 callout([0,0,1.89],motor?'两片换向器':'两个滑环',C.yellow,body,[.88,-.96]);callout([-1.55,.72,-.69],'磁场 B',C.sky,body,[-.81,.79],'detail')
 const currentTag=callout([0,1.12,.02],'',C.yellow,rotor,[-.9,.82]),forceTag=callout([0,0,0],'',C.mint,body,[.82,.63],'detail')
 const meter=dial(l,[2.93,.05,-.08],.976,motor?'I / I₀':'V',motor?-1:-10,motor?1:10,4);cylinder([2.93,-1.82,-.28],[2.93,.09,-.28],.12,shaft);cylinder([2.93,-1.82,-.28],[2.93,-1.63,-.28],.58,support)
 const meterTag=callout([2.93,.85,-.23],'',C.pearl,undefined,[.12,.77]);l.handle(rotor,(_,t)=>((Math.floor(t*4+.001)+1)%5)/4,'转过四分之一圈')
 return {size:[9.76,5.95],pose:[.305,.393,1],center:[0,-.11,.04],update(t){const {angle,voltage,flux}=fluxState(t),a=TAU*t,passing=abs(sin(a))<1e-6,sign=t<.5||t===1?1:-1;rotor.rotation.z=a
  meter.set(motor?sign:voltage);meterTag.text=motor?`线圈电流 · ${sign>0?'正向':'反向'}`:`E = ${fmt(voltage)} V`;currentTag.text=motor?'线圈电流 I':'转动线圈'
  for(const {s,current,force} of arms){const dir=-sign*s;current.between([0,s*1.228,-.61*dir],[0,s*1.228,.61*dir]);current.visible=motor
   const x=-1.12*s*sin(a),y=1.12*s*cos(a),pt=[x,y+.778*dir,0];force.between([x,y,0],pt);force.visible=motor
   if(s===1){put(forceTag.anchor,motor?pt:[cos(a),sin(a),0]);forceTag.text=motor?'安培力 F':'线圈法线'}
  }
  return motor?`${fmt(angle,1)}° · ${passing?'平衡位置 · 瞬时力矩为零':`电流${sign>0?'为正':'反向'} · 转矩方向不变`}`:`${fmt(angle,1)}° · 相对磁通量 ${fmt(flux)} · 感应电动势 ${fmt(voltage)} V`
 }}
}

export function slidingRod(l){
 const {box,cylinder,arrow,callout,brushed,light,group}=l,rail=brushed(),bar=group(),field=group()
 l.platform(-1.14,8.75,4.64)
 for(let j=-2;j<=3;j++)for(const z of [-1,0,1])arrow([j,-.91,z],[j,1.08,z],.02,light(C.sky,.48),field)
 for(const s of [-1,1]){
  cylinder([-2.38,-.04,s*1.26],[3.66,-.04,s*1.26],.083,rail)
  for(const x of [-2.28,3.56]){cylinder([x,-1.13,s*1.26],[x,-.11,s*1.26],.096,brushed(C.steel));cylinder([x,-1.14,s*1.26],[x,-1.02,s*1.26],.203,rail)}
  l.tube([[-2.38,-.04,s*1.26],[-2.91,-.04,s*1.26],[-3.19,.047,s*1.1],[-3.23,-.24,.47*s],[-3.29,-.36,-.12]],.045,l.enamel(s>0?C.coral:C.blue))
  cylinder([0,.124,s*1.26],[0,.124,s*1.45],.127,brushed(C.gold),bar)
 }
 cylinder([0,.124,-1.48],[0,.124,1.48],.098,brushed(copper),bar)
 const v=arrow([0,.124,0],[1,.124,0],.04,light(C.yellow),bar),I=arrow([0,.27,-.74],[0,.27,.74],.03,light(C.mint),bar),meter=dial(l,[-3.16,.46,0],.9,'V',-2,2,4)
 box([-3.16,-.62,-.14],[.28,1.04,.23],brushed(),undefined,.04)
 const speed=callout([0,.58,.13],'',C.yellow,bar,[.64,.66]),dir=callout([0,.22,1.22],'',C.mint,bar,[.78,-.29]),read=callout([-3.15,1.06,0],'',C.pearl,undefined,[-.17,.69]);callout([2,1.01,-1],'B = 1 T',C.sky,undefined,[.54,.43],'detail')
 return {size:[9.85,6.18],pose:[.245,.469,1],center:[0,.085,0],clock:true,update(t,p){const speedX=4*t-2,sign=Math.sign(speedX);meter.set(speedX)
  bar.position.x=.65+(p?((2.52+p*speedX)%5.04+5.04)%5.04-2.52:0)
  v.between([0,.52,0],[speedX*.62,.52,0]);I.between([0,.26,-.88*sign],[0,.26,.88*sign]);speed.text=`v = ${fmt(speedX)} m/s`;dir.text=sign?`电流向${sign>0?'前':'后'}`:'无感应电流';read.text=`E = ${fmt(speedX)} V`
  return `L = 1 m · v = ${fmt(speedX)} m/s · E = ${fmt(speedX)} V · ${sign?'棒在切割磁感线':'导体棒静止'}`
 }}
}

export function transformer(l,{index}){
 const ratio=index===96,{cylinder,brushed,group,box,callout,arrow,light}=l,frame=group([-.89,.03,0]),steel=brushed(C.steel),leads=[]
 l.platform(-1.98,8.54,3.42)
 for(const s of [-1,1]){
  const y=s*1.688;box([0,y,0],[4.123,.412,.94],steel,frame,.059)
  for(let k=0;k<7;k++)box([0,y,-.38+k*.126],[4.126,.416,.011],brushed(C.chrome),frame)
  cylinder([s*1.44,-1.58,0],[s*1.44,1.58,0],.421,steel,frame,42)
  for(const h of [-1.383,1.383])cylinder([s*1.44,h-.078,0],[s*1.44,h+.078,0],.744,brushed(C.deep),frame,64)
  cylinder([s*1.73,y,.451],[s*1.73,y,.493],.124,brushed(),frame,6)
  for(const side of [-1,1]){const z=.7*side
   const lead=l.enamel(s<0?copper:C.blue),joint=[s*1.51,.85*side,.932]
   l.tube([joint,[s*1.65,.85*side,1.09],[s*2.38,.85*side,1.09]],.045,lead,frame)
   const strand=cylinder([0,0,0],joint,.048,lead,frame),elbow=cylinder([0,0,0],joint,.048,lead,frame)
   leads.push({s,side,strand,elbow,joint})
  }
 }
 const left=group([-1.44,0,0],frame),right=group([1.44,0,0],frame);left.rotation.z=right.rotation.z=PI/2
 winding(l,left,-1.144,1.144,.592,10,.096)
 const loops=Array.from({length:20},(_,j)=>winding(l,right,0,.121,.595,1,.058,0x2588cf))
 const tagL=callout([-1.44,.826,.4],ratio?'原线圈 · 100 匝':'原线圈',C.yellow,frame,[-.46,1.14]),tagR=callout([1.44,.826,.4],'',C.sky,frame,[.46,1.14])
 const meter=dial(l,[2.94,.112,0],.968,ratio?'V ~':'相对值',ratio?0:-1,ratio?24:1,4);cylinder([2.94,-1.94,-.25],[2.94,0,-.25],.13,brushed());cylinder([2.94,-1.94,-.25],[2.94,-1.79,-.25],.58,steel)
 const mag=callout([2.94,.96,0],'',C.mint,undefined,[.14,.66]),lead=callout([-2.31,-.85,1.1],'',C.yellow,frame,[-.32,-.55]);const arrows=[]
 for(const s of [-1,1])arrows.push({s,a:arrow([0,0,0],[1,0,0],.036,light(C.mint),frame)})
 return {size:[9.56,5.76],pose:[.232,.183,1],clock:ratio,update(t,p){const n=ratio?Math.round(50+150*t):100,val=ratio?.12*n:1-2*t,dir=ratio?cos(3*p):2*t-1
  meter.set(val);tagR.text=ratio?`副线圈 · ${n} 匝`:'副线圈';mag.text=ratio?`输出 ${fmt(val)} V`:`相对值 ${fmt(val)}`;lead.text=ratio?'输入 12 V ~':`变化率 ${fmt(-val)}`
  const count=n/10;loops.forEach((obj,j)=>{obj.visible=j<count;obj.position.x=.121*(j-count/2);obj.scale.x=max(.001,min(1,count-j))})
  for(const {s,side,strand,elbow,joint} of leads){const y=side*(s<0?1.144:count*.121/2),start=[s*1.44-(s<0?.592:.595),y,0],bend=[s*1.44-.59,y,.862];span(strand,start,bend,.048);span(elbow,bend,joint,.048)}
  for(const {s,a} of arrows)a.between([-.81*s*dir,1.688*s,.525],[.81*s*dir,1.688*s,.525])
  return ratio?`匝数比 100 ∶ ${n} · 输出 ${fmt(val)} V · ${n<100?'降压':n>100?'升压':'等压'}`:`原电流变化率 ${fmt(-val)} · 副线圈相对电动势 ${fmt(val)}`
 }}
}

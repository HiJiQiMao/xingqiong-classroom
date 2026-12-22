import {T,C,PI,put,fmt,sin,cos,collection,linePoints} from './kit.js'

// A lateral attraction deflects the path towards the poles. Neither distances
// nor traversal times in this demonstrator are an empirical magnetic law.
export function magneticTrack(l){
 const {brushed,enamel,light,group,box,cylinder,callout,line,ball,arrow}=l
 const steel=brushed(C.steel),silver=brushed()
 l.platform(-.786,8.951,5.048)
 const grid=collection(l,new T.BoxGeometry(),l.mat(0xffffff,.33,.47),45)
 box([0,-.707,0],[8.511,.134,4.352],l.mat(0xe4edf6,.15,.56),undefined,.068)
 for(let n=0;n<29;n++)grid.add([(n-14)*.288,-.63,0],[.012,.012,4.065],0xc9d9e6)
 for(let n=0;n<15;n++)grid.add([0,-.63,(n-7)*.288],[8.111,.012,.012],0xc9d9e6)
 grid.flush()
 const magnet=group([0,.064,-1.289])
 for(const side of [-1,1]){
  const x=side*.651,col=side<0?C.red:C.blue
  box([x,.041,0],[.425,.921,.548],enamel(col),magnet,.048)
  box([x,-.484,0],[.456,.186,.587],silver,magnet,.028)
  l.label([x,.043,.278],side<0?'N':'S',.283,.41,magnet)
 }
 l.hoop([0,.501,0],.651,.228,steel,magnet,'z',PI)
 const rails=group([0,-.565,-1.289]);for(const s of [-1,1])box([0,0,s*.461],[3.219,.096,.118],silver,rails,.029)
 const arrowHead=arrow([0,0,0],[1,0,0],.039,light(0x109c91))
 line([[-3.841,-.607,1.313],[3.817,-.607,1.313]],0x657d8f,undefined,true,.971)
 const track=line(121,C.blue,undefined,true,.744),traced=line(128,0x1573cd),beads=Array.from({length:13},()=>ball([0,0,0],.037,light(0x107acb),undefined,16))
 const launch=group([-3.879,-.38,1.313]);box([0,0,0],[.48,.459,.951],enamel(0x235886),launch,.064)
 cylinder([-.076,0,0],[.289,0,0],.23,silver,launch,48)
 ball([.28,0,0],[.022,.191,.191],l.mat(C.deep),launch)
 const pellet=ball([-3.2,-.387,1.313],.251,brushed(0xbdcbdd),undefined,64),dark=l.disk([0,-.616,0],[.493,.438],.97)
 const tag=callout([0,1.048,0],'',C.coral,magnet,[.61,.592])
 const position=callout([0,0,0],'铁球',C.sky,undefined,[-.39,-.883]);callout([3.422,-.576,1.313],'原方向',C.pearl,undefined,[.161,-.546])
 l.drag(magnet,'向前拖近磁铁',(d,t)=>t+d.z/1.05,[0,1,0]);l.handle(magnet,(_,t)=>t?0:1,'移开或靠近')
 l.drag(pellet,'向后移动铁球改变偏转',(d,t)=>t-d.z/1.912,[0,1,0])
 const shadow=l.disk([0,-.619,0],[1.314,.649],.671)
 let last=null
 return {size:[10.141,6.644],pose:[.209,.749,1],clock:true,update(t,p){
  const run=l.art.trial(19,t),s=run.at(p),point=f=>[-3.263+6.786*f,-.598,1.313-run.shift(f)*2.378]
  if(t!==last){
   last=t;magnet.position.z=-2.409+1.031*t;shadow.position.z=magnet.position.z;shadow.visible=t>0;magnet.position.y=.074+(1-t)*.793
   tag.text=t?`吸引强度 ${fmt(100*t,0)}%`:'移开磁铁';linePoints(track,point);beads.forEach((m,j)=>put(m,point(j/12)))
  }
  linePoints(traced,q=>point(q*s.f));const [x,_,z]=point(s.f)
  pellet.position.set(x,-.379,z);dark.position.set(x,-.611,z);put(position.anchor,[x,-.384,z])
  const ang=Math.atan2(-s.tangent*2.378,6.786)
  arrowHead.between([x,-.084,z],[x+.681*cos(ang),-.084,z+.681*sin(ang)])
  return s.reading
 }}
}

// The sawn edges are real openings. Adjacent fingers share a bridge only
// above the poles. The comparison plate always remains intact.
export function magneticBrake(l){
 const {group,brushed,box,callout,cylinder,enamel}=l
 const silver=brushed(),steel=brushed(0x3c566b),gold=brushed(C.gold),copper=l.mat(0xd87932,.7,.265)
 const dark=enamel(C.deep),devices=[]
 for(const x of [-2.325,2.325]){
  const ref=x<0,base=group([x,0,0]),axle=group([0,2.169,0],base)
  l.platform(-2.03,4.614,2.801,base)
  cylinder([0,-1.976,-.987],[0,2.202,-.987],.094,silver,base);cylinder([0,-1.99,-.987],[0,-1.721,-.987],.284,steel,base)
  box([0,2.175,-.91],[.401,.344,.491],dark,base,.084)
  cylinder([0,0,-1.075],[0,0,.304],.087,gold,axle);cylinder([0,0,.152],[0,0,.274],.181,steel,axle,48)
  cylinder([0,0,.261],[0,0,.332],.094,gold,axle)
  const pendulum=group([0,0,0],axle),width=1.606
  box([0,-1.106,0],[.126,2.263,.131],steel,pendulum,.022)
  const plate=group([0,-2.113,0],pendulum);box([0,-.129,0],[width,.276,.09],copper,plate,.017)
  cylinder([0,-.124,-.094],[0,-.124,.076],.101,gold,plate)
  for(const s of [-1,1])cylinder([s*.553,-.123,-.062],[s*.553,-.123,.061],.037,silver,plate,18)
  const fingers=Array.from({length:ref?1:7},()=>box([0,-.864,0],[1,1.221,.091],copper,plate))
  // Pole faces leave an open air gap for the pendulum and a clear upper edge.
  box([0,-1.834,0],[.969,.372,1.522],steel,base,.066)
  for(const sign of [-1,1]){
   const front=sign===1,z=sign*.589
   box([0,-1.288,z],[.97,.951,.489],enamel(front?C.blue:C.red),base,.056)
   box([0,-1.237,z-sign*.279],[1.002,.851,.106],silver,base,.033)
   box([0,-1.68,z],[1.071,.149,.531],steel,base,.03)
   l.label([0,-1.267,sign*.843],front?'S':'N',.467,.585,base)
  }
  const trail=l.line(81,ref?0x0f78cb:0xc57217,axle,true,.446)
  linePoints(trail,z=>[3.094*sin((2*z-1)*26*PI/180),-3.094*cos((2*z-1)*26*PI/180),.058])
  const title=callout([0,-.069,.097],ref?'完整板':'',ref?C.sky:C.yellow,plate,[ref?-.835:.741,.912])
  if(!ref){
   l.drag(plate,'向右拖动铜板增加开槽',(d,t,_,__,m)=>t+d.dot(m.right)/2.478,'screen')
   l.handle(plate,(_,t)=>t===1?0:t+1/6,'增加一条狭缝')
  }else l.handle(plate,0,'恢复完整金属板')
  devices.push({ref,pendulum,fingers,width,title,count:-1})
 }
 return {size:[10.475,6.143],pose:[.184,.179,1],clock:true,update(t,p){
  const s=l.art.trial(107,t).at(p)
  for(const a of devices){
   const n=a.ref?0:s.cuts
   if(n!==a.count){
    a.count=n;const w=(a.width-.061*n)/(n+1)
    for(const [j,m]of a.fingers.entries()){m.visible=j<=n;m.scale.x=w;m.position.x=(j-n*.5)*(w+.061)}
    a.title.text=a.ref?'完整板':n?`${n} 条狭缝`:'对照板 · 无缝'
   }
   a.pendulum.rotation.z=a.ref?s.solid:s.angle
  }
  return s.reading
 }}
}

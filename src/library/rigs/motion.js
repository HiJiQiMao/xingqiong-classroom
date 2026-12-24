import {T,PI,TAU,C,D,fmt,span,put,point,vec,sin,cos,sqrt,abs,max,min,clamp,hypot,collection,linePoints} from './kit.js'
// A railcar is assembled once. The tires rotate about their axles, loads rise
// with mass, and the air-track gliders meet exactly at their bumper faces.
export function carriage(l,{index:i}){
 const {box,group,cylinder,brushed,light,callout,arrow,disk,enamel,mat,marker,drag}=l
 const dual=i===73,impact=i===86,force=i===72||i===103,spanM=({2:2,22:16,33:5,73:5,72:3,103:3,86:7})[i]
 const scale=7/spanM,X=s=>-3.5+scale*s,zA=dual?-.84:0,apron=dual?4.56:3.06
 const silver=brushed(0xc3ceda),steel=brushed(0x405166),rubber=mat(0x111e32,.13,.57),gold=brushed(0xe9a239),strip=light(0xcbe3ef)
 l.platform(-1.11,9.57,apron)
 const ticks=collection(l,new T.BoxGeometry(),mat(0xFFFFFF,.21,.32),92)
 for(const z of dual?[zA,-zA]:[0]){
  box([0,-.992,z],[8.98,.184,1.25],steel,undefined,.049)
  if(impact){
   box([0,-.858,z],[8.96,.203,.991],silver,undefined,.055)
   for(let j=0;j<=46;j++)ticks.add([-.186*(j-23),-.752,z],[.028,.01,.14],C.dark)
  }else for(const sign of [-1,1]){
   box([0,-.856,z+sign*.417],[8.88,.211,.19],silver,undefined,.046)
   box([0,-.84,z+sign*.417+sign*.102],[8.8,.026,.012],strip)
  }
  for(const s of [-1,1]){
   const x=s*4.436
   box([x,-.76,z],[.186,.61,1.238],enamel(C.deep),undefined,.072)
   box([x-s*.093,-.597,z],[.06,.198,.762],rubber,undefined,.029)
   cylinder([x,-.467,z],[x,-.406,z],.115,gold,undefined,32)
  }
 }
 const front=apron*.5-.28,divisions=spanM===16?8:spanM===3?6:spanM===2?4:spanM
 box([0,-1.055,front],[8.53,.08,.412],enamel(0xf7fafc),undefined,.033)
 for(let j=0;j<=divisions*5;j++){
  const x=-3.5+7*j/(divisions*5),major=j%5===0
  ticks.add([x,-1.006,front-.058],[major?.026:.016,.012,major?.23:.103],major?C.deep:C.steel)
  if(major){const t=l.label([x,-.994,front+.107],fmt(spanM*j/(5*divisions)),.39,.167,undefined,'#152b47');t.rotation.x=-PI/2}
 }
 ticks.flush()
 function vehicle(z,orange){
  const root=group([-3.5,0,z]),tint=orange?0xf47216:0x1179e6,col=orange?C.yellow:C.sky,w=impact?1.2:1.61
  const wheels=[]
  box([0,-.47,0],[w-.19,.215,.91],steel,root,.058)
  box([0,-.32,0],[w-.08,.273,1],enamel(tint),root,.073)
  box([0,-.179,0],[w-.225,.032,.813],silver,root,.016)
  for(const sign of [-1,1]){
   box([sign*(w/2-.032),-.376,0],[.064,.2,.76],rubber,root,.025)
   box([0,-.31,sign*.499],[w-.51,.033,.012],silver,root)
   for(const dir of [-1,1])cylinder([dir*(w*.5-.158),-.31,sign*.493],[dir*(w*.5-.158),-.31,sign*.513],.039,silver,root,16)
  }
  if(impact){
   box([0,-.653,0],[w-.18,.156,.82],silver,root,.051)
   box([0,-.738,0],[w-.23,.015,.76],light(0x18e2e7,.8),root)
  }else for(const sx of [-1,1]){
   const dx=sx*.461
   cylinder([dx,-.557,-.48],[dx,-.557,.48],.064,steel,root)
   for(const q of [-1,1]){
    const wheel=group([dx,-.557,q*.417],root)
    cylinder([0,0,-.079],[0,0,.079],.193,rubber,wheel,48)
    cylinder([0,0,q*.071],[0,0,q*.092],.15,silver,wheel,48)
    cylinder([0,0,q*.09],[0,0,q*.095],.12,steel,wheel,40)
    cylinder([0,0,q*.095],[0,0,q*.11],.046,silver,wheel,28)
    for(let j=0;j<3;j++)box([0,0,q*.099],[.02,.24,.01],silver,wheel).rotation.z=j*PI/3
    wheels.push(wheel)
   }
  }
  const weights=[]
  if(impact||force||i===33){
   const n=impact?(orange?2:1):i===103||i===33?2:4
   for(let j=0;j<n;j++){
    const g=group([0,-.158+.148*j,0],root)
    cylinder([0,0,0],[0,.137,0],.345,gold,g,64);cylinder([0,.024,0],[0,.051,0],.351,brushed(0x9f5917),g,64)
    cylinder([0,.133,0],[0,.14,0],.308,brushed(0xf7c874),g,64);weights.push(g)
   }
  }else{
   for(const x of [-.381,.381])box([x,-.118,0],[.385,.09,.66],mat(0xe5eff6,.45,.24),root,.036)
   box([0,-.05,0],[.161,.291,.21],enamel(C.deep),root,.018);cylinder([0,.083,0],[0,.122,0],.061,gold,root)
   marker([0,.127,0],.043,col,root)
  }
  disk([0,-1.092,0],[1.23,.953],.95,root)
  const tag=callout([0,0,0],'',col,root,[orange?.853:-.623,dual&&orange?-1.116:1.21])
  const vector=arrow([0,0,0],[1,0,0],.037,light(force?C.coral:C.mint),root)
  return {root,tag,vector,move(s,speed,text,mass){
   const x=X(s);root.position.x=x
   for(const wheel of wheels)wheel.rotation.z=-(x+3.5)/.193
   if(i===72)for(const [j,g]of weights.entries()){g.visible=mass>j;g.scale.y=clamp(mass-j,.0001,1)}
   const start=.25+(force?.147*mass:i===33?.25:0),len=speed*(force?.141:impact?.205:i===2?.84:.308)
   vector.between([-.06,start,0],[len-.06,start,0]);tag.text=text
  }}
 }
 const A=vehicle(zA,false),B=impact||dual?vehicle(-zA,true):null
 const trail=(z,col)=>box([0,-.882,z],[1,.022,.085],light(col))
 const measured=[trail(zA,C.sky),dual?trail(-zA,C.yellow):null]
 const pointAt=(n,s)=>{const a=measured[n],dx=scale*s;a.visible=dx>.001;a.position.x=-3.5+dx/2;a.scale.x=Math.max(.001,dx)}
 const gates=[]
 if(i===2||i===22||i===33)for(const x of [-3.5,3.5]){
  const unit=group([x,-1.1,-.857]);box([0,.07,0],[.42,.14,.467],steel,unit,.05)
  cylinder([0,.112,0],[0,1.68,0],.073,silver,unit);box([0,1.529,.127],[.247,.349,.344],enamel(C.deep),unit,.044)
  gates.push(marker([0,1.535,.3],.066,C.mint,unit));callout([0,1.69,0],(x<0?'0':spanM)+' m',C.sky,unit,[x<0?-.37:.38,.61])
 }
 const tune=({x,y},t)=>i===72?t+y/1.25:t+x/(i===2||i===22?-3.8:3.8)
 const grip=dual?B:A,how=({2:'向右拖车缩短用时',22:'向左拖车增大减速度',33:'向右拖车加速',73:'向右拖乙车增大加速度',72:'上拉砝码增加质量',103:'拖动红箭头改变合力',86:'向右拖甲车增大初速'})[i]
 drag(grip.root,how,tune);if(i===2)l.handle(A.root,(_,t)=>t>.49?0:1,'切换用时')
 if(impact){measured[0].visible=false;callout([.06,-.731,0],'碰撞位置',C.mint,undefined,[.14,-1.056])}
 return {size:[10.7,dual?6.28:5.32],pose:[.202,dual?.62:.348,1],center:[0,-.31,0],clock:true,update(t,p){
  const u=l.art.trial(i,t).at(p)
  if(impact){
   A.move(u.x,u.hit?0:u.v,`甲 1 kg · ${fmt(u.v,3)} m/s`);B.move(u.y,u.w,`乙 2 kg · ${fmt(u.w,3)} m/s`)
  }else{
   pointAt(0,u.x)
   if(dual){A.move(u.x,u.v,`甲 ${fmt(u.x)} m`);B.move(u.y,u.w,`乙 ${fmt(u.y)} m`);pointAt(1,u.y)}
   else if(force)A.move(u.x,u.F,`${fmt(u.m)} kg · ${fmt(u.x)} m`,u.m)
   else{A.move(u.x,u.v,u.stopped?'已停止':`${fmt(u.x)} m · ${fmt(u.v)} m/s`);gates[0].visible=p>0;gates[1].visible=u.x>=spanM-1e-6}
  }
  return u.reading
 }}
}
export function horizontalThrow(l,{index:i}){
 const together=i===74||i===87,range=i===87,variable=i===105,scale=range?5.51:variable?.476:.665,origin=range?-2.755:variable?-1.194:-3.33,base=variable||range?-2.361:-1.98
 const {group,brushed,cylinder,line,callout,marker,box,ball,light,disk,arrow}=l
 l.platform(base,variable?6.54:9.06,3.64)
 const steel=brushed(0x3c526c),silver=brushed(0xb9c9d9),gold=brushed(C.gold),navy=l.enamel(C.deep)
 const count=range?10:variable?7:10,unit=range?.1:1
 const ticks=collection(l,new T.BoxGeometry(),l.mat(0xffffff,.21,.42),130)
 box([origin+count*unit*scale*.5,base+.041,1.133],[count*unit*scale+.437,.05,.541],l.enamel(C.pearl),undefined,.025)
 for(let j=0;j<=count*5;j++){
  const x=origin+j*unit*scale/5,major=j%5===0
  ticks.add([x,base+.075,1.025],[major?.025:.01,.01,major?.215:.101],major?C.deep:0x7288a1)
  if(major){const r=l.label([x,base+.082,1.271],fmt(j*unit/5),.324,.225,undefined,'#1a3143');r.rotation.x=-PI/2}
 }
 const depth=together?.96:.63
 const stand=group([origin-.581,base,-depth]);box([0,.122,0],[.94,.209,.777],navy,stand,.059)
 cylinder([0,.174,0],[0,variable?4.86:range?4.99:3.951,0],.096,silver,stand)
 for(const u of [.318,.411])cylinder([0,u,0],[0,u+.045,0],.218,gold,stand)
 const hMax=variable?9:range?.8:5,n=variable?9:range?8:5
 for(let j=0;j<=n*5;j++)ticks.add([origin-.665,base+.184+hMax*scale*j/(n*5),.141-depth],[j%5?.079:.21,.018,.02],j%5?0x456789:C.deep)
 ticks.flush()
 const platform=group([origin,1.26,0]);box([-.624,-.134,0],[.82,.172,1.33],steel,platform,.045)
 for(const s of [-1,1])box([-.59,-.032,s*.5],[.82,.05,.113],silver,platform,.015)
 box([-.58,0,-depth],[.488,.446,.482],l.enamel(C.blue),platform,.058)
 cylinder([-.58,0,-depth+.22],[-.58,0,-depth+.371],.207,gold,platform,34)
 for(const s of together?[-.389,.389]:[.389]){
  cylinder([-1.023,0,s],[-.207,0,s],.154,silver,platform,48)
  for(const x of [-.884,-.426,-.295])cylinder([x,0,s],[x+.051,0,s],.174,steel,platform,52)
  cylinder([-.217,0,s],[-.183,0,s],.132,navy,platform)
 }
 const launch=callout([-.58,.101,-depth],'',C.pearl,platform,[-.56,.592]),initial=arrow([0,0,0],[1,0,0],.032,light(C.mint),platform)
 const paths=[]
 for(let j=0;j<(together?2:1);j++){
  const col=j?C.yellow:C.sky,z=j?-.389:.389
  const body=group([origin,1,z]);ball([0,0,0],.179,l.enamel(j?0xf18817:0x006ce3),body,52)
  l.hoop([0,0,0],.177,.008,silver,body,'y')
  const trail=line(81,col,undefined,true,.67),trace=line(81,col,undefined,false,1),dots=Array.from({length:6},()=>ball([0,0,0],.052,light(col))),shadow=disk([0,base+.021,z],[.325,.282],.88)
  const tag=callout([0,0,0],'',col,undefined,[j?-.91:.86,j?-.62:.56])
  const hole=l.hoop([0,base+.02,z],.244,.021,light(col),undefined,'y')
  const flag=box([0,base+.081,1.13],[.047,.02,.438],light(col))
  paths.push({body,z,trail,trace,dots,tag,shadow,hole,flag})
 }
 const guide=range?line(81,0x7288a1,undefined,true,.73):null
 if(range)callout([origin+scale,base+.09,-.818],'无碰撞 1 m',C.pearl,undefined,[.69,.71])
 const ruler=line(2,0x109d91,undefined,true)
 const speedArrow=arrow([0,0,0],[1,0,0],.023,light(C.yellow))
 const adjust=variable?({y},t)=>t+y/(8*scale):range?({x},t)=>t+x/(scale*.5):({x},t)=>t+x/(8*.244)
 const how=variable?'上下移动发射台':range?'左右拖蓝球落点':'拖动初速箭头'
 l.drag(variable?platform:range?paths[0].hole:initial,how,adjust)
 l.drag(paths[0].body,how,adjust);if(range)l.drag(paths[0].flag,how,adjust)
 let lastT=null
 return {pose:[.187,.212,1],size:[variable?8.19:10.511,variable||range?6.718:6.065],clock:true,update(t,p){
  const u=l.art.trial(i,t).at(p),{v,h,f}=u,start=base+.188+h*scale
  platform.position.y=start;launch.text=`高度 ${fmt(h)} m`
  const tracked=[]
  initial.between([0,.285,.389],[v*(range?.594:.244),.285,.389]);initial.visible=!range
  if(guide&&t!==lastT)linePoints(guide,z=>[origin+scale*z,start-scale*h*z*z,-.818])
  for(let j=0;j<paths.length;j++){
   const {body,z,trail,trace,dots,tag,shadow,hole,flag}=paths[j],distance=j?u.other:u.range
   const point=k=>[origin+scale*distance*k,start-scale*h*k*k,z]
   if(lastT!==t){
    linePoints(trail,point);dots.forEach((o,n)=>put(o,point(n/5)));hole.position.x=flag.position.x=origin+scale*distance
   }
   linePoints(trace,k=>point(k*f));trace.visible=f>0
   const pos=point(f);put(body,pos);tracked.push(pos);shadow.position.x=pos[0];put(tag.anchor,pos)
   tag.text=range?`${j?'乙':'甲'} · ${fmt(distance)} m`:j?'竖直释放':i===75?`水平 ${fmt(u.x)} m`:`平抛 ${fmt(v)} m/s`
  }
  if(together)linePoints(ruler,z=>[tracked[1][0]+(tracked[0][0]-tracked[1][0])*z,tracked[0][1],-.389+.778*z]);else ruler.visible=false
  speedArrow.between(tracked[0],[tracked[0][0],Math.max(base+.1,tracked[0][1]-.087*u.vy),.389]);speedArrow.visible=!range&&f>.06&&f<.951
  lastT=t;return u.reading
 }}
}
// Equal-time strobe photography and the energy balance share a calibrated
// vertical fall. The ruler measures distance below the release plane.
export function drop(l,{index:i}){
 const energy=i===77,{group,box,brushed,cylinder,ball,callout,line,disk,light,label}=l
 const x=energy?-1.43:-.38,top=1.989,bottom=-1.925,floor=-2.184,height=energy?10:20
 const steel=brushed(0x3a4a65),silver=brushed(0xcad5e3),gold=brushed(0xf4ad42),blue=l.enamel(0x0065ce)
 l.platform(floor,energy?6.72:5.54,2.62)
 const rig=group([x,0,0])
 for(const x of [-.742,.742]){
  cylinder([x,floor,-.58],[x,top+.214,-.58],.068,silver,rig)
  for(const y of [floor,top+.129])cylinder([x,y,-.58],[x,y+.16,-.58],.132,steel,rig)
 }
 box([0,top+.29,-.311],[1.862,.176,1.02],steel,rig,.057)
 cylinder([0,top+.224,0],[0,top+.474,0],.315,blue,rig,56);cylinder([0,top+.21,0],[0,top+.26,0],.264,gold,rig,56)
 for(const sx of [-.742,.742]){cylinder([sx,top+.39,-.581],[sx,top+.463,-.581],.073,gold,rig)}
 const slider=group([0,top,0],rig)
 ball([0,0,0],.215,gold,slider,64);l.hoop([0,0,0],.212,.005,steel,slider,'y')
 const ruler=group([-.879,top,.097],rig);box([0,-2,0],[.488,4.213,.086],l.enamel(0xe5edf4),ruler,.042)
 const scale=collection(l,new T.BoxGeometry(),l.mat(0xffffff,.23,.41),101,ruler)
 for(let j=0;j<=100;j++){
  const y=(bottom-top)*j/100,big=j%10===0,medium=j%5===0
  scale.add([big?.126:medium?.158:.193,y,.053],[big?.199:medium?.136:.067,big?.017:.011,.014],big?C.deep:C.steel)
  if(big)label([-.088,y,.063],`${j*height/100}`,.228,.224,ruler,'#102541')
 }
 scale.flush();label([-.081,.229,.057],'m',.23,.19,ruler,'#235994')
 const tag=callout([0,0,0],'',C.yellow,slider,[.85,.146]);line([[0,top,0],[0,bottom,0]],0x71899b,rig,true,.68)
 l.arrow([-.231,0,.069],[-.623,0,.069],.024,light(C.coral),slider)
 const clip=box([0,0,0],[1.403,.034,.801],light(C.sky,.16),rig)
 disk([0,floor+.024,0],[.56,.56],.86,rig)
 cylinder([0,floor,0],[0,bottom-.217,0],.448,steel,rig,64);l.hoop([0,bottom-.214,0],.396,.019,gold,rig,'y')
 const marks=[]
 if(!energy){
  for(let j=0;j<=10;j++){
   const y=top+(bottom-top)*(j/10)**2,g=group([.482,y,.048],rig)
   ball([0,0,0],.04,light(C.sky),g,16)
   if(j%5===0)label([.634,0,.044],(j/5)+' s',.411,.239,g,'#234d75')
   marks.push(g)
  }
 }
 const columns=[];if(energy)for(let j=0;j<2;j++){
  const x0=.805+j*1.209,root=group([x0,floor,0]),color=j?C.blue:C.yellow
  cylinder([0,.01,0],[0,.15,0],.415,steel,root,48)
  const value=cylinder([0,.166,0],[0,3.626,0],.294,l.enamel(color),root,48)
  cylinder([0,.15,0],[0,3.659,0],.34,l.glass(C.pearl,.092),root,48,true)
  for(let k=0;k<=10;k++)l.hoop([0,.166+k*.346,0],.345,k%5?.009:.026,k%5?silver:steel,root,'y')
  label([0,-.029,.512],j?'势能':'动能',.75,.317,root,'#fcfcff','#12283f')
  columns.push({value,root,tag:callout([0,3.652,0],'',j?C.sky:C.yellow,root,[j?.37:-.311,.606])})
 }
 const pull=({y},t)=>energy?t+y/(bottom-top):sqrt(clamp(t*t+y/(bottom-top)))
 l.drag(slider,'上下移动金属球',pull);l.drag(ruler,'沿刻度拖动',pull)
 if(energy)for(const [j,col]of columns.entries())l.drag(col.root,'移动能量柱',({y},t)=>t+(j?-1:1)*y/3.46)
 return {size:[energy?7.821:6.595,6.365],pose:[.215,.135,1],update(t){
  const dist=energy?t:t*t,y=top+dist*(bottom-top);slider.position.y=clip.position.y=y;tag.text=`下落 ${fmt(dist*height)} m`
  marks.forEach((m,z)=>{m.visible=z<=10*t+1e-7})
  columns.forEach(({value,tag},j)=>{const f=j?1-t:t;span(value,[0,.166,0],[0,.166+3.46*f,0],.294);tag.text=`${j?'势能':'动能'} ${fmt(100*f,1)} J`})
  return energy?`动能 ${fmt(100*t,1)} J · 势能 ${fmt(100*(1-t),1)} J · 总能量 100 J`:`时间 ${fmt(t*2)} s · 下落 ${fmt(dist*20)} m · 速度 ${fmt(t*20)} m/s`
 }}
}
function turntable(l){
 const {cylinder,hoop,brushed,light,box,enamel}=l
 const base=brushed(0x36475f),silver=brushed(0xcbdaec),gold=brushed(C.gold)
 cylinder([0,-.942,0],[0,-.571,0],2.601,base,undefined,128)
 cylinder([0,-.655,0],[0,-.427,0],2.678,silver,undefined,144)
 cylinder([0,-.478,0],[0,-.367,0],2.602,enamel(0x0b2948),undefined,144)
 for(const k of [-.815,-.743,-.54])hoop([0,k,0],k<-.7?2.605:2.676,.016,k<-.7?base:light(0xe6f5fe),undefined,'y')
 for(let j=1;j<=5;j++)hoop([0,-.363,0],j*.485,.0075,light(0x8baecd,.53),undefined,'y')
 const ticks=collection(l,new T.BoxGeometry(),l.mat(0xffffff,.2,.39),120)
 for(let j=0;j<120;j++){
  const u=j*TAU/120,k=j%10===0?0:j%5===0?1:2
  ticks.add([2.502*cos(u),-.355,2.502*sin(u)],[k===2?.092:k===1?.143:.19,.012,k===2?.015:.029],k===0?C.yellow:C.chrome,[0,-u,0])
 }
 ticks.flush();cylinder([0,-.352,0],[0,-.252,0],.265,silver);cylinder([0,-.28,0],[0,.231,0],.131,gold)
 cylinder([0,.192,0],[0,.254,0],.116,silver);box([0,.26,0],[.147,.009,.027],base)
 for(const x of [-1.55,1.55])for(const z of [-1.55,1.55])cylinder([x,-1.083,z],[x,-.871,z],.238,base)
 l.disk([0,-1.095,0],[3.88,3.88],.66)
}
function magneticPair(l){
 const {brushed,hoop,cylinder,light,arrow,callout,box,enamel}=l
 const steel=brushed(0x40516b),silver=brushed(),copper=brushed(0xe17c3c),teal=enamel(0x107483),navy=enamel(C.deep)
 l.platform(-1.971,7.142,3.05)
 const guide=l.group(),field=collection(l,new T.CylinderGeometry(1,1,1,12),light(0x1676bb,.285),25,guide)
 const heads=collection(l,new T.ConeGeometry(1,1,18),light(0x1676bb,.585),25,guide)
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
  if(Math.hypot(x,z)>2.3)continue
  field.add([x,.007,z],[.015,1.978,.015]);heads.add([x,1.017,z],[.061,.191,.061])
 }
 field.flush();heads.flush()
 const coils=l.group()
 for(const s of [-1,1]){
  const y=s*1.386
  for(let k=0;k<6;k++)hoop([0,y+(k-2.5)*.046,0],2.79,.026,copper,coils,'y')
  for(const sign of [-1,1])hoop([0,y+sign*.165,0],2.791,.051,navy,coils,'y')
  for(const a of [0,PI,PI/2,-PI/2])box([2.793*cos(a),y,2.793*sin(a)],[.207,.488,.267],teal,coils,.033).rotation.y=-a
  const x=s*2.919
  cylinder([x,-1.906,0],[x,1.661,0],.074,silver);cylinder([x,-1.966,0],[x,-1.584,0],.172,steel)
  cylinder([x,1.62,0],[x,1.716,0],.107,brushed(C.gold))
 }
 const dial=l.group([2.59,-1.598,1.07]);cylinder([0,0,-.268],[0,0,.116],.301,steel,dial,52)
 cylinder([0,0,.079],[0,0,.199],.285,enamel(C.blue),dial,52)
 box([0,.177,.201],[.047,.162,.022],light(0xffffff),dial)
 const meter=callout([2.59,-1.598,1.27],'',C.sky,undefined,[.54,-.439])
 arrow([0,-1.119,0],[0,1.17,0],.024,light(0x186ea8));callout([0,1.17,0],'磁场 B',C.sky,undefined,[-.2,.69])
 l.drag(dial,'向右拖旋钮增加磁场',({x},t)=>t+x/2.8)
 l.handle(coils,(_,t)=>t>.99?0:Math.round(t*3+1)/3,'点线圈增大磁场')
 return t=>{dial.rotation.z=(.5-t)*4.31;meter.text=`${fmt(1+3*t)} mT`}
}
export function rotation(l,{index:i}){
 const electron=i===91,two=i===106,{cylinder,light,marker,callout,ball,brushed,arrow,hoop,box}=l
 const electromagnet=electron?magneticPair(l):null
 if(!electron)turntable(l)
 const body=electron?marker([0,0,0],.084,C.mint):ball([0,0,0],.188,l.enamel(0x1175f7),undefined,48)
 const orbit=hoop([0,0,0],1,.012,light(electron?0x05978b:0x39beff),undefined,'y')
 const arm=electron?null:cylinder([0,0,0],[1,0,0],.027,brushed()),F=arrow([0,0,0],[1,0,0],.031,light(0xff831a)),speed=arrow([0,0,0],[1,0,0],.028,light(0x08ad98))
 const acc=callout([0,0,0],'指向圆心',C.yellow,undefined,[-.75,.68]),tag=callout([0,0,0],'',C.mint,undefined,[.682,.48])
 const trail=electron?Array.from({length:11},(_,j)=>ball([0,0,0],.075*(1-j/12),light(0x08b99a,.784-j*.062),undefined,20)):null
 let reference
 if(two){
  const second=ball([0,0,0],.158,l.enamel(0xeba13d),undefined,42),bar=cylinder([0,0,0],[1,0,0],.023,brushed()),force=arrow([0,0,0],[1,0,0],.026,light(0xff831a)),tangent=arrow([0,0,0],[1,0,0],.022,light(0x08ad98))
  const label=callout([0,0,0],'参照 0.5 m · 2 N',C.yellow,undefined,[-.59,-.66])
  hoop([0,0,0],.97,.012,light(C.yellow,.54),undefined,'y')
  l.drag(body,'沿半径拖动蓝球',({x,z},t,pos,start)=>t+(hypot(pos.x,pos.z)-hypot(start.x,start.z))/1.94,[0,1,0])
  l.handle(second,.25,'调整到同样半径')
  reference=(x,z)=>{const a=[-.97*x,0,-.97*z];put(second,a);put(label.anchor,a);span(bar,[0,.024,0],a,.023);force.between(a,[-.47*x,0,-.47*z]);tangent.between(a,[a[0]-.535*z,0,a[2]+.535*x])}
 }else if(electron){
  l.drag(body,'沿半径拖动电子束',(_,t,pos,start)=>{const r=2.34/(1+3*t)+hypot(pos.x,pos.z)-hypot(start.x,start.z);return (2.34/max(.1,r)-1)/3},[0,1,0])
 }else{
  const speedUp=(d,t,_pos,_start,memo)=>t+d.dot(memo.up)/1.586
  l.drag(body,'上拉小球加快转速',speedUp,'screen');l.drag(speed,'上拉箭头加速',speedUp,'screen')
 }
 return {size:electron?[9.33,7.21]:[8.377,6.016],pose:electron?[.29,.387,1]:[.286,.813,1],clock:true,update(t,p){
  const B=1+3*t,u=electron?null:l.art.trial(i,t).at(p),r=electron?2.34/B:u.r*1.94,theta=electron?-.842+B*p:u.theta
  const x=cos(theta),z=-sin(theta),position=[r*x,0,r*z]
  const length=electron?.137*B:u.force*(two?.25:.104),size=electron?.851:u.speed*(two?.535:.386)
  put(body,position);orbit.scale.setScalar(r);if(arm)span(arm,[0,0,0],position,.027)
  const end=[position[0]-length*x,0,position[2]-length*z],tangent=[position[0]+size*z,0,position[2]-size*x]
  F.between(position,end);speed.between(position,tangent);put(acc.anchor,end);put(tag.anchor,tangent)
  if(electron){
   electromagnet(t);trail.forEach((dot,j)=>{const a=theta-(.182+j*.102)/r;put(dot,[r*cos(a),0,-r*sin(a)])})
   tag.text='速度 v';acc.text='洛伦兹力'
   return `慢放 · B = ${fmt(B)} mT · 轨道半径为初始的 ${fmt(1/B,3)} 倍`
  }
  reference?.(x,z);tag.text=`v = ${fmt(u.speed)} m/s`;acc.text=`${two?'蓝球':'向心力'} ${fmt(u.force)} N`;return u.reading
 }}
}

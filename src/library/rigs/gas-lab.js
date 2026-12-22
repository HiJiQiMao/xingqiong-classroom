import {T,C,TAU,clamp,fmt,cos,sin,sqrt,put} from './kit.js'
import {beaker,fill,matt,spun,seed,frac,borosilicate,vertical,ticks,ensemble,bulbGlass,bubbles} from './labware.js'

// Ten out of the initial fifty pairs are oxygen. Each removed pair raises the
// water to the same mark in the two diagram views and the observation ledger.
export function airBalance(t){
 const count=Math.round(10*t)
 return {count,remaining:10-count,fraction:count*.02,below:20-count*2}
}
export function bell(l,{index}){
 const composition=index===0
 l.disk([0,-2.235,0],[3.8,3.8],.72)
 const tray=beaker(l,[0,-2.224,0],2.66,.613,{scale:false,lip:false})
 fill(l,tray,0x3297bf,.35,.663)
 const g=l.group([0,-2.01,0]),r=1.548,top=3.86,initial=.224
 const skin=bulbGlass(l,g,[[r+.057,0],[r,.081],[r,top-.41],[r-.017,top-.292],[r-.094,top-.182],[r-.194,top-.119],[r-.476,top-.049],[1.02,top-.039],[.5,top],[.0001,top]])
 const liquid=fill(l,{g,r:r-.021,b:.025,h:top},0x2d9dd5,.53,.11)
 l.hoop([0,.023,0],r+.03,.034,l.glass(0x3687a9,.56),g,'y')
 l.cylinder([0,top-.01,0],[0,top+.23,0],.303,l.brushed(0x9ebfd2),g,48);l.cylinder([0,top+.215,0],[0,top+.323,0],.36,l.enamel(0x15567c),g,48)
 const band=l.hoop([0,initial+.72,0],r+.013,.014,l.enamel(0xe69732),g,'y')
 const limitNote=l.callout([-r,initial+.72,.26],'理想液面 · 约 1/5',C.yellow,g,[-1.49,.51])
 const reading=l.callout([r,0,.27],'',C.sky,g,[1.46,-.22]);const handle=l.marker([0,initial,r],.086,C.blue,g)
 const points=Array.from({length:50},(_,j)=>{
  const angle=2.39996323*j,rad=1.303*sqrt(frac(.4237*j+.34))
  return [rad*cos(angle),.13+.75*frac(.7163*j+.59),rad*sin(angle),TAU*seed(j,29)]
 })
 const pairs=ensemble(l,100,new T.SphereGeometry(1,17,12),l.mat(0xffffff,.23,.25),g)
 for(let j=0;j<100;j++)pairs.set(j,j%10<2?0x0276fa:0x798ca1)
 if(composition){
  l.callout([0,2.91,1.26],'蓝色为氧气',C.blue,g,[1.67,.95])
 }else{
  const scale=l.group([1.72,initial,.53],g)
  l.box([0,1.81,0],[.144,3.72,.069],l.brushed(0x8fa5b3),scale,.031)
  for(let j=0;j<=25;j++){
   l.box([-.046,j*.144,.049],[j%5?.087:.196,.012,.012],l.light(0x192e40),scale)
   if(j%5===0)l.label([.238,.144*j,0],String(5-j/5),.2,.197,scale,'#173555')
  }
  l.callout([1.72,3.91,.5],'原体积 5 等份',C.steel,g,[.93,.54])
 }
 vertical(l,handle,.72,'拖动蓝点改变耗氧量');vertical(l,skin,2.74,'上下拖动钟罩调节进程')
 l.handle(band,1,'查看完全耗氧的理想液面')
 return {pose:[-.31,.23,1],size:[7.35,5.78],update(t,p){
  const {remaining,fraction,below}=airBalance(t),surface=initial+3.6*fraction
  liquid.level((surface-.025)/(top-.025));put(handle,[0,surface,r]);reading.anchor.position.y=surface
  reading.text=composition?`氧气还剩 ${remaining} 份`:`测得 ${Math.round(fraction*100)}%`
  for(let j=0;j<50;j++){
   const [x,y,z,a]=points[j],show=j%5!==0||j/5<remaining
   for(let s=0;s<2;s++){
    const offset=(2*s-1)*.068,phi=a+.26*p
    pairs.place(j*2+s,x+offset*cos(phi)+.059*sin(j+1.9*p),surface+(top-surface)*y+offset*sin(phi)+.03*cos(2*j+1.7*p),z+offset*.5,show&&composition?.094:0)
   }
  }
  pairs.done(composition?100:0);limitNote.visible=true
  return composition?`耗氧 ${100-10*remaining}% · 液体补入 ${20-below}%`:`耗氧 ${100-10*remaining}% · 测得 ${20-below}% · 低估 ${below} 个百分点`
 }}
}

export function tubeMeasures(t){return [6*t,3*t]}
export function separation(l){
 supply(l)
 const tray=beaker(l,[0,-2.18,0],2.7,.67,{lip:false,scale:false})
 fill(l,tray,0x419dcb,.41,.81)
 const tubes=[-1,1].map((sign,j)=>{
  const x=1.21*sign,root=l.group([x,-2.018,0]),r=.61,top=4.169,delta=j?1.45:2.9
  const profile=[[r+.058,.08],[r,.14],[r,3.907],[r-.031,3.95],[.0001,3.95]]
  const skin=bulbGlass(l,root,profile),g={g:root,r:r-.014,h:top+.123,b:.124}
  const water=fill(l,g,0x3daddf,.46),cloud=bubbles(l,g,j?15:29)
  l.hoop([0,.1,0],r+.02,.028,l.glass(0x477a99,.64),root,'y')
  // Seal at the zero mark. The rounded cap is solid, with no uncounted gas pocket.
  l.cylinder([0,3.89,0],[0,3.999,0],r-.017,l.mat(0xe4eff5,.21,.27),root,52)
  l.hoop([0,3.957,0],r,.023,l.brushed(0xadbfc9),root,'y')
  ticks(l,root,r+.004,.99,2.9/30,30,.36,.55)
  for(let k=0;k<=6;k++)l.label([.119,3.89-2.9*k/6,r+.002],String(k),.135,.14,root,'#1a486a')
  l.cylinder([0,.014,0],[0,.787,0],.064,l.brushed(0x354050),root,26)
  l.cylinder([0,0,0],[0,.236,0],.227,l.mat(sign<0?C.blue:C.coral,.35,.34),root,32)
  l.tube([[0,.068,0],[.62*sign,.03,-.37],[.76*sign,.094,-1.14],[.72*sign,.382,-1.434],[.706*sign,.729,-1.58],[.73*sign,.78,-1.84]],.042,l.enamel(sign<0?C.blue:C.red),root)
  const dot=l.marker([0,3.91,.61],.076,j?C.coral:C.blue,root)
  const label=l.callout([sign*.59,3.4,0],'',j?C.coral:C.blue,root,[sign*1.35,.53])
  l.callout([0,.45,.1],j?'正极':'负极',j?C.coral:C.blue,root,[sign*1.62,.27],'detail')
  vertical(l,skin,-delta,'向下拖动量管液面');vertical(l,dot,-delta,'沿刻度调节')
  return (t,p,v)=>{
   const h=water.level((3.89-delta*t-g.b)/(g.h-g.b));cloud(t<.999&&t>.001?.88:0,h,p+2.31*t)
   dot.position.y=h;label.anchor.position.y=3.89-.53*delta*t;label.text=(j?'O₂  ':'H₂  ')+fmt(v)+' 格'
  }
 })
 return {pose:[.165,.172,1],size:[7.31,5.71],update(t,p){
  const v=tubeMeasures(t);tubes.forEach((fn,j)=>fn(t,p,v[j]));return `氢气 ${fmt(v[0])} 格 · 氧气 ${fmt(v[1])} 格${t>.001?' · 体积比 2 ∶ 1':''}`
 }}
}
// Two alternating blue/orange cones and an emissive core show the taper of each
// candle. The visible top of the gas layer is a teaching overlay, not a coloured gas.
export function flameState(t){return 401-298*t>289?[true,true]:401-298*t>170?[false,true]:[false,false]}
export function candles(l){
 const {group,mat,hoop,cylinder,callout,light}=l
 const floor=-1.88,h=3.93,r=2.55
 const cell=beaker(l,[0,floor,0],r,h,{scale:false,lip:false})
 const {g}=cell
 const gas=fill(l,cell,0x3db6ea,.084),Y=cell.b
 const line=hoop([0,0,0],r+.016,.021,l.enamel(0x39a1c9),g,'y')
 const pointer=l.marker([.057,0,r+.027],.089,C.sky,g)
 const status=callout([r,0,0],'富含 CO₂ 的气层',C.sky,g,[.79,.4])
 const lights=[-1,1].map((s,j)=>{
  const base=Y+.024+(112+119*j)/298*3.69-1.289,x=s*1.105,z=-s*.27,u=group([x,base,z],g)
  if(j){cylinder([0,-1.48,0],[0,-.02,0],.683,l.glass(0x7cabc7,.36),u,68);cylinder([0,-.074,0],[0,0,0],.72,l.brushed(),u,56);hoop([0,-1.461,0],.67,.026,l.brushed(),u,'y')}
  cylinder([0,0,0],[0,.119,0],.57,l.brushed(0x526a7b),u,56)
  const wax=mat(0xf5dfaf,.058,.36),v=spun(l,u,[[0,.116],[.452,.116],[.466,.144],[.466,1.165],[.453,1.192],[.392,1.202],[.223,1.15],[.074,1.127],[0,1.13]],wax)
  for(let n=0;n<6;n++){
   const a=TAU*seed(n,4),height=.055+.253*seed(n)
   l.ball([.448*cos(a),1.181-.76*height,.448*sin(a)],[.042,height,.048],wax,u,18)
  }
  cylinder([0,1.106,0],[.039,1.307,0],.025,mat(0x291a17,.08,.78),u)
  const blaze=group([0,1.289,0],u)
  const aura=spun(l,blaze,[[0,0],[.091,.035],[.151,.164],[.147,.294],[.11,.416],[.053,.583],[0,.744]],light(0xff6115,.64),[0,0,0],32);aura.renderOrder=3
  spun(l,blaze,[[0,0],[.074,.039],[.103,.125],[.081,.284],[.008,.497]],light(0xffcb4c),[0,0,0],29)
  l.ball([0,.136,.067],[.066,.126,.062],light(0xffffba),blaze,16)
  const lamp=new T.PointLight(0xff891c,.76,1.4,2);lamp.position.y=.29;blaze.add(lamp)
  const note=callout([0,1.34,0],'',C.gold,u,[s*1.69,.62])
  l.handle(v,j?.87:.52,'让气层盖过这一烛芯')
  return (lit,t,p)=>{blaze.visible=lit;blaze.rotation.z=.084*sin(p*8+j*1.43+t*5);blaze.scale.y=.97+.046*cos(5*p+j*3);note.text=(j?'高处':'低处')+(lit?'燃烧':'熄灭');note.color=lit?C.gold:C.steel}
 })
 vertical(l,pointer,3.69,'向上拖动蓝点升高气层');vertical(l,cell.skin,3.69,'上下拖动气层')
 return {pose:[-.245,.205,1],center:[0,.17,0],size:[7.94,5.84],update(t,p){
  const states=flameState(t),y=gas.level(((.024+t*3.69))/(h-Y));line.position.y=y;pointer.position.y=y;status.anchor.position.y=y
  gas.liquid.visible=t>.013;lights.forEach((fn,j)=>fn(states[j],t,p))
  return states[0]?'两处仍有火焰':states[1]?'低处先熄灭':'高处也熄灭'
 }}
}

export function soda(l){
 const g=l.group([0,-2.32,0])
 matt(l,[0,-2.334,0],1.38)
 const shell=bulbGlass(l,g,[[.001,.045],[.77,.045],[.94,.13],[1.018,.312],[1.02,2.914],[.969,3.178],[.856,3.37],[.62,3.562],[.371,3.779],[.343,4.25],[.411,4.272],[.411,4.33],[.344,4.33]])
 for(let j=0;j<4;j++)l.hoop([0,3.958+j*.089,0],.346,.032,l.glass(0x276689,.55),g,'y')
 for(const y of [.316,.433,2.732,2.833])l.hoop([0,y,0],1.013,.021,l.glass(0x749ba9,.59),g,'y')
 const cap=l.group([0,4.097,0],g);l.cylinder([0,.018,0],[0,.41,0],.443,l.enamel(0x0969cd),cap,44)
 l.hoop([0,.077,0],.438,.014,l.brushed(0xe0eeff),cap,'y')
 const rim=ensemble(l,48,new T.CylinderGeometry(.009,.009,.239,7),l.mat(0x1566ac,.19,.47),cap)
 for(let j=0;j<48;j++)rim.place(j,.446*sin(j*TAU/48),.239,.446*cos(j*TAU/48),1);rim.done()
 const vessel={g,r:.979,h:3.05,b:.139},liquid=fill(l,vessel,0x169bdc,.236,.913),cloud=bubbles(l,vessel,127)
 const scale=l.callout([0,.27,.2],'高分压',C.sky,cap,[1.68,.28])
 const gas=l.callout([-.52,1.17,.68],'',C.blue,g,[-1.66,.36]);l.label([0,1.37,1.03],'CO₂',1.28,.518,g,'#154576')
 vertical(l,cap,1.08,'向上拖动瓶盖，降低分压');l.handle(cap,(_,t)=>t>.55?0:1,'切换瓶盖开合');l.handle(shell,(_,t)=>t>.55?0:1,'切换压强状态')
 return {pose:[-.219,.178,1],center:[0,.252,0],size:[6.41,6.36],update(t,p){
  cap.rotation.y=t*TAU*1.51;cap.rotation.z=-t*.253;cap.position.y=4.097+t*.889;cap.position.x=.439*t*t
  scale.text=t<.18?'高分压':t>.83?'低分压':'分压下降';gas.text=t<.04?'二氧化碳溶在水中':'气泡从液体中逸出'
  cloud(t,2.75,p+t*2.19);return `${gas.text} · 释放压力 ${Math.round(t*100)}%`
 }}
}
// The remote supply sits outside the bath. Cables emerge over the rear lip and
// run to the left and right sockets instead of ending in the liquid.
function supply(l){
 const g=l.group([0,-1.655,-3.173]),navy=l.mat(0x203c56,.45,.26)
 l.box([0,0,0],[2.25,1.12,.91],l.mat(0xe1e7ea,.17,.38),g,.129)
 l.box([0,.045,.441],[2.118,.83,.119],navy,g,.078)
 l.disk([0,-.603,0],[1.82,1.14],.77,g)
 l.label([0,.091,.506],'直流电源',.86,.229,g,'#e9ffff')
 for(const side of [-1,1]){
  const hue=side===1?C.red:C.blue,x=.797*side
  l.cylinder([x,.027,.496],[x,.027,.672],.126,l.enamel(hue),g,32)
  l.label([x,.264,.512],side<0?'−':'+',.156,.154,g,'#ffffff')
  l.tube([[x,.028,.676],[x,.26,.901],[1.16*side,.57,1.03],[1.61*side,.577,1.21],[1.941*side,.418,1.33]],.043,l.enamel(hue),g)
 }
}

export function fountain(l,{index:i}){
 const pink=i===88,at=[0,-2.555,0],support=l.group(at)
 matt(l,at,2.038)
 const basin=beaker(l,at,1.67,1.085,{lip:false,scale:false}),dish=fill(l,basin,0x44a5d5,.34,.766)
 const stand=l.brushed(0x96afbe),blue=l.enamel(0x146da9)
 l.cylinder([1.58,.02,-.935],[1.58,4.062,-.935],.063,stand,support)
 l.cylinder([1.58,.015,-.935],[1.58,.486,-.935],.142,blue,support)
 l.box([1.58,1.471,-.935],[.285,.235,.311],blue,support,.054)
 l.cylinder([1.58,1.474,-.935],[0,1.474,-.238],.048,stand,support)
 l.hoop([0,1.474,0],.309,.058,stand,support,'y')
 const r=1.61,h=3.389,ball=l.group([0,h,0],support)
 const profile=[[.288,-2.095],[.251,-2.064],[.247,-1.62]]
 for(let j=0;j<=60;j++){
  const a=.166+(Math.PI-.166)*j/60
  profile.push([Math.max(.0001,r*sin(a)),-r*cos(a)])
 }
 const skin=bulbGlass(l,ball,profile);l.hoop([0,-2.061,0],.288,.024,l.glass(0x5c7b98,.6),ball,'y')
 const stopper=l.cylinder([0,1.264,0],[0,1.708,0],.221,l.mat(0x40536b,.37,.35),support,52)
 const tube=l.cylinder([0,.125,0],[0,3.013,0],.102,borosilicate(l,.37),support,38,true)
 const stream=l.cylinder([0,0,0],[0,1,0],.074,l.glass(0x148cda,.92),support,32);stream.renderOrder=3
 const upper=l.group([0,3.033,0],support);l.cylinder([0,-.108,0],[0,.013,0],.116,stand,upper,28)
 const jet=l.cylinder([0,0,0],[0,1,0],.044,l.glass(pink?0xf11471:0x007fd4,.9),upper,20)
 const drops=ensemble(l,128,new T.SphereGeometry(1,16,11),l.mat(pink?0xe93280:0x14aff9,.08,.14),upper)
 const gas=ensemble(l,54,new T.SphereGeometry(.043,14,11),l.mat(0x12a686,.09,.26),ball)
 const pigment=l.glass(pink?0xf01774:0x009ae1,.68).clone(),pool=spun(l,ball,Array.from({length:25},(_,j)=>[Math.max(.0001,j/24),j*j/576]),pigment)
 const mirror=l.cylinder([0,0,0],[0,.022,0],1,l.glass(pink?0xf758a0:0x18b8e9,.76),ball,76)
 const tag=l.callout([-.963,.55,.7],'',C.blue,ball,[-1.54,.42])
 const arrow=l.callout([.15,1.056,.24],'',C.steel,support,[2.12,.22])
 const film=l.callout([.92,-.59,.36],'',pink?C.violet:C.sky,ball,[1.61,.32])
 vertical(l,skin,3.14,'向上拖动球泡，观察喷泉')
 vertical(l,tube,2.84,'沿导管上移水柱');l.handle(stopper,(_,t)=>t>.93?0:1,'切换初始与喷泉状态')
 return {pose:[-.36,.2,1],size:[7.18,6.21],center:[0,-.068,0],update(t,p){
  const start=pink?.19:.71,u=clamp((t-start)/(1-start)),pressure=clamp(t/start),H=2.95*pressure
  stream.scale.y=Math.max(.014,H);stream.position.y=.11+H/2
  const height=Math.min(1.512,.16+u*1.94);upper.visible=t>start;jet.scale.y=height*.781;jet.position.y=height*.39
  const level=.64*u,radius=Math.sqrt(Math.max(.0001,level*(2*r-level)))
  pool.visible=mirror.visible=u>.009;pool.position.y=-r+.04;pool.scale.set(radius*.92,Math.max(.005,level),radius*.92)
  mirror.position.y=-r+.031+level;mirror.scale.x=mirror.scale.z=radius*.92
  dish.level(.766-.376*u)
  const n=Math.round(54*(1-t))
  for(let j=0;j<n;j++){
   const a=TAU*seed(j,2)+p*.092,v=seed(j,6)*2-1,d=1.38*Math.cbrt(seed(j,5))
   gas.place(j,d*Math.sqrt(1-v*v)*cos(a),d*v,d*Math.sqrt(1-v*v)*sin(a),1)
  }
  gas.done(n)
  for(let j=0;j<128;j++){
   const a=TAU*seed(j,6),q=frac(seed(j,72)+p*.64+u*2.04),s=.02+.019*seed(j,4),R=q*(.47+.43*seed(j,51))
   const y=height*(3.615*q*(1-q))-.899*q*q
   drops.place(j,R*cos(a),y,R*sin(a),s,1.33*s,s)
  }
  drops.done(Math.round(128*Math.min(1,u*4)))
  tag.text=pink?'氨气逐渐溶解':'容器内气压降低';arrow.text=pink?'酚酞溶液':'大气压推动液体'
  film.text=pink?'溶液显粉红色':'液体进入球泡';film.visible=u>.04
  return pink?`溶解进度 ${Math.round(t*100)}% · ${u>.04?'酚酞呈粉红色':'酚酞溶液无色'}`:`溶解程度 ${Math.round(t*100)}% · ${t===0?'压强接近相等':'外部气压较大'}`
 }}
}

export function filtration(l){
 const stand=l.brushed(0x94adbc),teal=l.enamel(0x116795),root=l.group([0,-2.352,0])
 l.disk([0,-.16,0],[3.64,2.93],.8,root)
 l.box([0,-.069,0],[4.901,.158,2.89],l.mat(0xdce4ea,.18,.39),root,.072)
 l.cylinder([-1.76,.014,-.557],[-1.76,4.508,-.557],.069,stand,root)
 l.cylinder([-1.76,0,-.557],[-1.76,.31,-.557],.22,teal,root,36)
 l.box([-1.76,3.068,-.557],[.3,.293,.276],teal,root,.46e-1)
 l.cylinder([-1.763,3.068,-.557],[-.361,3.068,-.321],.076,stand,root)
 l.hoop([.395,3.068,0],.781,.041,stand,root,'y')
 const cup=beaker(l,[.395,-2.324,0],.991,1.657)
 const solution=fill(l,cup,0x8bc8ec,.27)
 const funnel=l.group([.395,0,0],root)
 const skin=bulbGlass(l,funnel,[[.068,1.47],[.088,2.21],[.137,2.361],[1.446,3.904],[1.466,3.941],[1.462,3.957]])
 l.hoop([0,3.953,0],1.459,.024,l.glass(0x468aab,.53),funnel,'y')
 const paper=spun(l,funnel,[[.02,2.42],[1.256,3.842],[1.249,3.853],[.011,2.436]],l.mat(0xf2e2bf,.08,.61,{side:T.DoubleSide}))
 const filterCone=spun(l,funnel,[[.008,0],[.875,1],[.002,1]],l.glass(0x76b5da,.41));filterCone.position.y=2.464
 const sand=ensemble(l,162,new T.DodecahedronGeometry(1),l.mat(0xc5873d,.19,.63),funnel)
 const salt=ensemble(l,52,new T.SphereGeometry(1,14,10),l.mat(0xffffff,.25,.27),funnel)
 const drops=ensemble(l,5,new T.SphereGeometry(1,16,12),l.glass(0x24a6ce,.77),funnel)
 for(let j=0;j<52;j++)salt.set(j,j%2?0x0b70c4:0x26956a)
 const residue=l.callout([.26,3.4,.26],'不溶物',C.gold,funnel,[1.89,.52])
 l.callout([-.967,3.597,0],'滤纸',C.steel,funnel,[-1.31,.71]);l.callout([.702,.71,.6],'滤液',C.blue,funnel,[1.49,.396])
 vertical(l,skin,-2.14,'向下拖动漏斗观察过滤');l.handle(paper,(_,t)=>t<.51?1:0,'对照过滤前后')
 return {pose:[-.44,.477,1],size:[7.54,6.12],center:[0,-.332,0],update(t,p){
  const y=solution.level(.04+.71*t),R=1.244*Math.cbrt(1-t)
  filterCone.scale.set(R,R,R);filterCone.visible=t<.998
  for(let j=0;j<162;j++){
   const a=seed(j,3)*TAU,u=seed(j,8),z=seed(j,9),v=2.514+(.51+.67*(1-t))*(.18+.82*u),rho=(v-2.495)*.788*z
   sand.place(j,cos(a)*rho,v,sin(a)*rho,.05,.048+.021*seed(j,4),.056,seed(j)*4,seed(j,41)*5,a)
  }
  sand.done()
  for(let j=0;j<52;j++){
   const a=TAU*seed(j,1),u=seed(j,2),rho=seed(j,4),filtered=j<Math.floor(52*t)
   const radius=filtered?.79*rho:.771*rho*R*u,Y=filtered?.123+u*(y-.09):2.49+R*u
   salt.place(j,cos(a)*radius,Y,sin(a)*radius,.037)
  }
  salt.done()
  for(let j=0;j<5;j++){const q=frac(.71*p+t*3.18+j/5);drops.place(j,0,1.441-q*(1.407-y),0,.039,.069,.039)}
  drops.done(t>.002&&t<.998?5:0);residue.text=t<.32?'混合物':'不溶物留在滤纸上'
  return `分离进度 ${Math.round(t*100)}% · ${t<.02?'不溶物与离子混合':'不溶物被截留，溶解的离子可以通过'}`
 }}
}

import {T,C,TAU,PI,clamp,fmt,cos,sin,collection,platePaint} from './kit.js'
import {beaker,fill,bulbGlass,bubbles,slide,vertical,seed,frac} from './labware.js'
import {dial} from './instruments.js'
import {equalHeat,heatState} from './laws.js'

// A reflective ceramic hot plate. The dial and the collar are actual pickable parts.
function heater(l,x,y,r,hue){
 const g=l.group([x,y,0]),navy=l.mat(0x123259,.31,.24),pearl=l.enamel(0xe8f1f5),alloy=l.brushed(0xc0c9cf)
 const w=r*2+.64,d=2*r+.32
 l.box([0,-.37,0],[w,.48,d],pearl,g,.121)
 l.box([0,-.563,0],[w+.007,.103,d+.01],navy,g,.05)
 l.box([0,-.358,d/2],[w*.88,.282,.046],navy,g,.021)
 for(const s of [-1,1])for(const j of [-1,1])l.cylinder([s*(r+.02),-.701,j*(r-.12)],[s*(r+.02),-.599,j*(r-.12)],.108,navy,g)
 l.disk([0,-.704,0],[w*.84,d*.89],.79,g)
 l.cylinder([0,-.14,0],[0,-.053,0],r+.109,alloy,g,72)
 l.cylinder([0,-.054,0],[0,0,0],r+.077,l.mat(0x34475a,.28,.41),g,72)
 l.hoop([0,-.036,0],r+.087,.018,l.light(0xff7951),g,'y')
 const knob=l.group([w*.274,-.358,d/2+.028],g)
 l.cylinder([0,0,0],[0,0,.134],.144,alloy,knob,48);l.cylinder([0,0,.133],[0,0,.157],.119,l.enamel(hue),knob,48)
 l.box([0,.072,.164],[.022,.08,.011],l.light(C.white),knob,.005)
 for(let j=0;j<4;j++)l.box([-w*.359+.068*j,-.356,d/2+.025],[.042,.114,.009],l.light(j===0?C.mint:hue),g)
 const status=l.group([-.069,-.36,d/2+.034],g)
 const bars=collection(l,new T.BoxGeometry(),l.light(0xffffff),12,status)
 for(let j=0;j<12;j++)bars.add([-.289+j*.052,0,0],[.035,.11,.02],j<7?0x51ccff:0xff9251)
 bars.flush()
 return {g,knob,set(t){knob.rotation.z=2.12-4.24*t;bars.object.count=Math.round(t*12)}}
}

// Sealed probe with a graduated white enamel scale. Mercury-free red column.
function probe(l,pos,h,lo,hi,major,width=.42){
 const g=l.group(pos),H=h*.8,base=h*.13,wall=l.enamel(0xefefed)
 l.box([0,base+H/2,-.041],[width,H+.19,.096],wall,g,.045)
 const w=width*.94,bg=l.keep(platePaint((a,W,V)=>{
  a.fillStyle='#f7fbfc';a.fillRect(0,0,W,V);a.fillStyle='#173457';a.textBaseline='middle';a.textAlign='left';a.font=`bold ${W*.205}px Arial`
  const n=(hi-lo)/major*5
  for(let j=0;j<=n;j++){
   const y=V*(1-(.095+j*H/n)/(H+.19)),big=j%5===0
   a.fillRect(.37*W,y-W*.01,W*(big?.202:.103),W*(big?.026:.015))
   if(big)a.fillText(String(lo+major*j/5).replace('-','−'),.61*W,y,W*.377)
  }
 },204,Math.round((H+.19)/w*204)))
 l.mesh(new T.PlaneGeometry(w,H+.19),new T.MeshBasicMaterial({map:bg,toneMapped:false}),[0,base+H/2,.012],g)
 const x=-width*.237,bore=width*.077
 l.cylinder([x,0,.056],[x,h-.049,.056],width*.136,l.glass(0xe0f4ff,.34),g)
 const fluid=l.enamel(0xd7283e),tip=l.ball([x,.025,.056],bore*2.46,fluid,g)
 l.ball([x,.02,.056],bore*2.95,l.glass(0x97e5ff,.26),g)
 const column=l.cylinder([x,.02,.056],[x,1,.056],bore,fluid,g),pointer=l.group([x,0,.056],g)
 l.ball([0,0,0],bore*1.08,fluid,pointer)
 l.hoop([0,0,0],bore*1.9,.012,l.light(0xffffff,.83),pointer,'y')
 l.cylinder([x,h-.108,.056],[x,h+.034,.056],width*.153,l.enamel(0x0b77b4),g)
 return {g,tip,pointer,set(v){const H1=base+H*clamp((v-lo)/(hi-lo));column.scale.y=H1-.02;column.position.y=(H1+.02)/2;pointer.position.y=H1}}
}
function stand(l,x,base,r,probeX,h){
 const z=-r-.12,steel=l.brushed(),blue=l.enamel(0x0d527d),cx=x+probeX
 l.cylinder([x,base-.31,z],[x,base+h+.31,z],.052,steel)
 l.cylinder([x,base-.36,z],[x,base+.11,z],.117,blue)
 l.cylinder([x,base+h-.09,z],[x,base+h+.1,z],.121,blue)
 l.cylinder([x,base+h,z],[cx,base+h,-.072],.044,steel)
 l.box([cx,base+h,-.075],[.51,.124,.14],blue,l.root,.03)
 for(const s of [-1,1])l.box([cx+s*.22,base+h,.025],[.065,.122,.144],blue,l.root,.021)
}
// The logger displays a preview in grey. Only the completed part glows cyan.
function logger(l,x,index){
 const g=l.group([x,-.28,-.14]),stone=l.mat(0x193250,.34,.24),silk=l.enamel(0xdce9f1)
 const ice=index===6,lo=ice?-10:20,hi=ice?10:100
 const w=3.34,h=2.31,W=3.02,H=1.93,dx=2.36,dy=1.28,X=t=>-.98+dx*t,Y=t=>-.648+dy*(heatState(index,t).temperature-lo)/(hi-lo)
 l.box([0,-1.981,.07],[2.8,.224,1.58],stone,g,.105);l.disk([0,-2.099,.09],[2.17,1.38],.79,g)
 l.box([0,-1.286,-.143],[.553,1.38,.31],l.brushed(),g,.069)
 l.box([0,0,-.228],[w,h,.457],silk,g,.128);l.box([0,0,0],[w-.148,h-.154,.134],stone,g,.066)
 const map=l.keep(platePaint((a,width,height)=>{
  a.fillStyle='#0b203a';a.fillRect(0,0,width,height);a.translate(width/2,height/2);a.scale(width/W,height/H)
  a.lineWidth=.005;a.font='500 0.14px Arial';a.textAlign='right';a.textBaseline='middle'
  for(let j=0;j<=4;j++){
   const y=.648-dy*j/4
   a.strokeStyle='#3d5269';a.beginPath();a.moveTo(X(0),y);a.lineTo(X(1),y);a.stroke()
   a.beginPath();a.moveTo(X(j/4),.648);a.lineTo(X(j/4),-.632);a.stroke()
   a.fillStyle='#dae9fa';a.fillText(String(lo+(hi-lo)*j/4).replace('-','−'),X(0)-.094,y)
  }
  a.fillStyle='#97cef3';a.fillText('℃',-.958,-.809);a.fillText('0',-.923,.818);a.fillText('100%',1.409,.818)
 },1024,656))
 const face=l.mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map,toneMapped:false}),[0,0,.073],g)
 const xs=ice?[0,.25,.75,1]:[0,8/11,1]
 const segments=xs.slice(1).map((q,j)=>{
  const start=xs[j],a=[X(start),Y(start),.09]
  l.cylinder(a,[X(q),Y(q),.09],.013,l.light(0x819da8),g,8)
  return [start,q,l.cylinder(a,[X(q),Y(q),.109],.023,l.light(0x37d7e5),g,10)]
 })
 const dot=l.marker([0,0,.15],.055,C.gold,g),bar=l.cylinder([0,-.648,.124],[0,.632,.124],.009,l.light(0xf5bf57,.69),g)
 l.drag(face,'沿记录仪的曲线改变加热进度',(d,t)=>t+d.x/dx)
 l.handle(face,hit=>clamp((g.worldToLocal(hit.point.clone()).x-X(0))/dx),'选取加热进度')
 l.tube([[-1.58,-.679,-.29],[-1.91,-1.54,-.644],[-2.25,-1.875,-.736],[-2.735,-1.788,-.779]],.035,stone,g)
 return {dot,set(t){
  for(const [a,b,m]of segments){m.visible=t>a;m.scale.y=Math.hypot(X(b)-X(a),Y(b)-Y(a))*clamp((t-a)/(b-a));m.position.set((X(a)+X(Math.min(t,b)))/2,(Y(a)+Y(Math.min(t,b)))/2,.112)}
  dot.position.set(X(t),Y(t),.155);bar.position.x=X(t)
 }}
}
function iceChunks(l,v){
 const pieces=[],mat=l.glass(0xa4e1fc,.76).clone();mat.metalness=.18;mat.roughness=.154
 for(let j=0;j<18;j++){
  const a=j*TAU/6+.31*(j>=6)+.2*(j>=12),chunk=l.group([.66*cos(a),0,.66*sin(a)],v.g)
  const body=l.box([0,0,0],[.566,.524,.568],mat,chunk,.053);body.renderOrder=4
  chunk.rotation.set(.142*seed(j),a-.52,.13*seed(j,3))
  for(let k=0;k<3;k++)l.ball([.31*(seed(j,k)-.5),.316*(seed(j,2*k)-.5),.214],k===0?.042:.021,l.light(0xffffff,.73),chunk,12).renderOrder=5
  pieces.push(chunk)
 }
 return (liquid,y)=>{
  const size=Math.cbrt(1-liquid)
  pieces.forEach((chunk,j)=>{
   const row=Math.floor(j/6),floating=y+(.311-.55*(3-row))*size
   chunk.position.y=Math.max(v.b+(.33+row*.564)*size,floating)
   chunk.visible=liquid<1;chunk.scale.setScalar(size)
  })
 }
}
// A thin mist of condensed droplets above the rim. The vapour itself is invisible.
function vapour(l,v){
 const map=l.keep(platePaint((a,w,h)=>{
  const f=a.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  f.addColorStop(0,'#7698b6b3');f.addColorStop(.52,'#bad6ef84');f.addColorStop(1,'#d1e4f700')
  a.fillStyle=f;a.fillRect(0,0,w,h)
 },96,96))
 const clouds=Array.from({length:7},(_,j)=>{
  const mist=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
  v.g.add(mist);mist.renderOrder=9
  return [mist,seed(j,79),seed(j,3)]
 })
 return (active,y,p)=>{
  clouds.forEach(([mist,r,k],j)=>{
   mist.visible=active
   if(!active)return
   const u=frac(k+p*(.418+.192*r)),q=.388+r*.419+u*.34
   mist.material.opacity=sin(PI*u)*.482
   mist.position.set((r-.5)*1.376+.19*cos(j+u*6.48),Math.max(y,v.h-.124)+1.369*u,.09*sin(j))
   mist.scale.set(q*.81,q*1.92,1)
  })
 }
}
export function heating(l,{index}){
 const ice=index===6,x=-1.786,base=-1.67,r=1.147
 const plate=heater(l,x,base,r,C.blue),cup=beaker(l,[x,base,0],r,2.68,{shadow:false}),water=fill(l,cup,0x409fda,.426)
 const chips=ice&&iceChunks(l,cup),gas=!ice&&bubbles(l,cup,99),steam=!ice&&vapour(l,cup)
 const sensor=probe(l,[x+.133,base+.368,0],3.865,ice?-10:0,ice?10:100,ice?5:20)
 stand(l,x,base,r,.133,3.57)
 const screen=logger(l,1.735,index)
 const thermometer=l.callout([0,0,.115],'',C.coral,sensor.pointer,[-1.88,.463])
 const phase=l.callout([-.872,1.041,.563],'',C.sky,cup.g,[-1.184,-.56])
 slide(l,cup.skin,'左右拖动杯身改变加热进度',2.33);slide(l,plate.knob,'左右拖动旋钮改变加热进度',2.33)
 l.handle(plate.knob,ice?.25:8/11,ice?'到达熔点':'到达沸点')
 return {size:[8.65,5.71],pose:[.183,.202,1],update(t,p){
  const state=heatState(index,t),{liquid,temperature,boiling}=state
  const y=water.level(ice?.63*liquid:.679-.045*clamp((t-8/11)*11/3))
  if(ice)chips(liquid,y)
  else{gas(boiling?.54+.46*clamp((t-8/11)*11/3):.068*clamp(3*t-1),y,p);steam(boiling,y,p)}
  thermometer.text=fmt(temperature,1)+' ℃';phase.text=state.phase
  sensor.set(temperature);plate.set(t);screen.set(t)
  return `${thermometer.text} · ${state.phase} · 101.3 kPa`
 }}
}
export function twoLiquids(l){
 const set=[-1,1].map((s,j)=>{
  const x=s*1.857,base=-1.679,r=1.248,hue=j?0xeb982a:0x167fc1
  const pad=heater(l,x,base,r,hue),cup=beaker(l,[x,base,0],r,2.722,{shadow:false})
  fill(l,cup,j?0xf6b523:0x43baff,j?.66:.39,j?.731:.658)
  const gauge=probe(l,[x-.026,base+.492,0],3.71,0,40,10,.513);stand(l,x,base,r,-.026,3.544)
  const entry=l.callout([0,0,.095],'',hue,gauge.pointer,[s*1.645,.512])
  l.callout([s*.86,.92,.94],j?'油 · 1 kg':'水 · 1 kg',hue,cup.g,[s*1.105,-.434],'detail')
  slide(l,pad.knob,'左右拖动旋钮，改变两杯共同吸收的热量',2.724)
  vertical(l,cup.skin,j?2.97:1.485,'上下拖动杯身比较温升');l.handle(pad.knob,.5,'各吸收 42 kJ')
  return (temperature,t)=>{pad.set(t);gauge.set(temperature);entry.text=(j?'油升温 ':'水升温 ')+fmt(temperature,1)+' ℃'}
 })
 return {size:[8.558,5.96],pose:[.222,.242,1],update(t){
  const {energy,water,oil}=equalHeat(t)
  set[0](water,t);set[1](oil,t)
  return `各吸热 ${fmt(energy,1)} kJ · 水升温 ${fmt(water,1)} ℃ · 油升温 ${fmt(oil,1)} ℃`
 }}
}

// The hood and vacuum line enclose the entire open beaker. The gauge measures
// absolute pressure in the hood. A thermostat replaces heat lost by evaporation.
export function decompression(l){
 const x=-1.18,base=-1.776,r=1.11,shellR=1.683
 const g=l.group([x,base,0]),dark=l.enamel(0x15385d),steel=l.brushed(0xc0ced9),metal=l.brushed(0xe2a058)
 l.cylinder([0,-.434,0],[0,-.128,0],shellR+.237,dark,g,88)
 l.cylinder([0,-.124,0],[0,-.052,0],shellR+.19,steel,g,88)
 l.cylinder([0,-.052,0],[0,0,0],shellR+.104,l.mat(0x253442,.16,.66),g,88)
 l.hoop([0,-.237,0],shellR+.241,.021,l.light(0x4586cf),g,'y');l.disk([0,-.451,0],[3.25,3],.85,g)
 l.cylinder([0,.001,0],[0,.127,0],r+.164,l.enamel(0xc1d2d8),g,72);l.hoop([0,.102,0],r+.161,.023,l.light(C.coral),g,'y')
 const shell=bulbGlass(l,g,[[shellR+.084,0],[shellR+.084,.118],[shellR,.155],[shellR,2.76],[1.665,2.95],[1.604,3.129],[1.498,3.287],[1.342,3.45],[1.134,3.582],[.853,3.681],[.447,3.748],[.191,3.753],[.189,3.935]])
 l.hoop([0,.086,0],shellR+.053,.058,l.glass(0x4596b3,.53),g,'y')
 l.cylinder([0,3.774,0],[0,3.971,0],.265,metal,g,8)
 l.tube([[0,3.94,0],[0,4.107,0],[.208,4.21,0],[2.881,4.21,0],[3.404,4.129,0],[3.546,3.732,0],[3.546,2.411,0]],.087,dark,g,true)
 for(const [y,w] of [[1.38,.132],[2.51,.144],[3.19,.136],[3.42,.103]])l.cylinder([3.546,y,0],[3.546,y+.165,0],w,metal,g,8)
 const right=3.546+x,control=dial(l,[right,.582,.247],1.093,'kPa',60,100,4)
 l.cylinder([3.546,.432,0],[3.546,1.615,0],.187,steel,g)
 l.cylinder([3.546,-.286,0],[3.546,.524,0],.621,dark,g,64)
 l.cylinder([3.546,-.445,0],[3.546,-.295,0],.752,steel,g,64);l.disk([3.546,-.447,0],[1.38,1.38],.73,g)
 for(let j=0;j<6;j++)l.hoop([3.546,-.22+.085*j,0],.62,.026,steel,g,'y')
 const wheel=l.group([3.546,.798,.19],g)
 l.cylinder([0,0,-.127],[0,0,.332],.164,metal,wheel,16);l.hoop([0,0,.356],.373,.059,l.enamel(0xe55239),wheel)
 for(let j=0;j<3;j++)l.cylinder([0,0,.332],[.365*cos(2*j*PI/3),.365*sin(2*j*PI/3),.356],.045,metal,wheel)
 const cup=beaker(l,[x,base+.127,0],r,2.385,{shadow:false}),water=fill(l,cup,0x229dce,.462),cloud=bubbles(l,cup,113)
 l.callout([-.81,1.455,.6],'90 ℃ 恒温',C.coral,cup.g,[-1.572,.978])
 const state=l.callout([.14,1.012,.981],'',C.sky,cup.g,[-1.524,-.44])
 const value=l.callout([.832,.406,0],'',C.blue,control.body,[1.179,.739])
 slide(l,wheel,'向右转动红色阀门降低气压',2.5);slide(l,control.body,'向右拖动表盘降低气压',2.5)
 slide(l,shell,'向右拖动玻璃罩降低气压',3.4);l.handle(wheel,.75,'让气压恰好降到 70 kPa')
 return {size:[8.92,6.319],pose:[.258,.165,1],update(t,p){
  const {pressure,phase,boiling}=heatState(0,t)
  control.set(pressure);wheel.rotation.z=PI*(.75-2*t);state.text=phase;value.text=fmt(pressure,1)+' kPa'
  const height=water.level(.66);cloud(boiling?.533+.467*clamp((t-.75)*4):0,height,p)
  return `${value.text} · 90 ℃ · ${phase}`
 }}
}

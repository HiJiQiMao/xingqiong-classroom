import {T,PI,TAU,C,clamp,fmt,cos,sin,platePaint} from './kit.js'
import {chargingState} from './laws.js'

// The plate spacing and charge symbols are magnified. Values come from the lumped RC model.
export function charging(l){
 const {mat,light,brushed,enamel,mesh,group,box,ball,cylinder:rod,hoop,tube,callout,drag,handle,label}=l
 const steel=brushed(0xcaD9e9),casework=mat(0xc4d1e4,.64,.269),pearl=mat(0xf2f6ff,.225,.36),graphite=mat(0x152339,.4,.38),coal=mat(0x09101a,.04,.429),blue=enamel(0x0759df),red=enamel(0xd62629),brass=mat(0xe8aa4b,.89,.225),copper=mat(0xd77339,.87,.231)
 const deck=group([0,-1.739,0]);l.platform(-1.739,9.541,4.485)
 box([0,.029,0],[9.2,.043,4.072],mat(0xe5edf8,.192,.31),deck,.021)
 function feet(x,z,w,d,parent=deck){
  l.disk([x,.051,z],[w*.792,d*.882],.917,parent)
  for(const j of [-1,1])for(const k of [-1,1])box([x+j*(w*.5-.286),.147,z+k*(d*.5-.218)],[.411,.177,.282],graphite,parent,.044)
 }
 function pole(p,m,u,vertical=false){const base=group(p,u);if(vertical)base.rotation.x=-PI/2
  for(const [z,H,r,M]of [[0,.05,.147,steel],[.05,.127,.134,m],[.176,.068,.14,m],[.242,.037,.085,brass],[.27,.096,.058,m]])rod([0,0,z],[0,0,z+H],r,M,base,42)
  return [u.position.x+p[0],u.position.y+p[1]+(vertical?.349:0),u.position.z+p[2]+(vertical?0:.349)]
 }
 const x=-2.318,z=-.657
 feet(x,z,4.097,1.956)
 const scope=group([x,.214,z],deck)
 box([0,1.465,0],[4.275,2.925,2.036],casework,scope,.17)
 box([0,1.462,.954],[4.227,2.852,.273],pearl,scope,.138)
 for(const s of [-1,1]){
  for(let j=0;j<13;j++)box([s*2.135,1.671,.62-.113*j],[.017,.901,.048],graphite,scope,.008)
  for(const a of [-1,1]){rod([1.933*s,1.474+a*1.217,1.082],[1.933*s,1.474+a*1.217,1.099],.056,steel,scope);rod([1.933*s,1.474+a*1.217,1.098],[1.933*s,1.474+a*1.217,1.103],.032,graphite,scope,6)}
 }
 box([-.019,1.765,1.106],[3.729,1.936,.136],graphite,scope,.077)
 const display=platePaint(()=>{},1248,628),screen=mesh(new T.PlaneGeometry(3.591,1.774),new T.MeshBasicMaterial({map:display,toneMapped:false}),[-.019,1.759,1.18],scope)
 const pos=pole([1.544,.443,1.081],red,scope),neg=pole([.984,.443,1.081],coal,scope)
 label([1.795,.469,1.108],'+',.151,.226,scope,'#cc1621');label([.743,.469,1.108],'−',.151,.226,scope,'#172951')
 label([-.317,.442,1.104],'6 V',.64,.256,scope,'#15385e')
 const knob=group([-1.433,.423,1.092],scope)
 rod([0,0,0],[0,0,.168],.273,coal,knob,64);rod([0,0,.168],[0,0,.213],.251,steel,knob,56);rod([0,0,.213],[0,0,.231],.21,blue,knob,56)
 for(let j=0;j<28;j++){const a=TAU*j/28;rod([.269*sin(a),.269*cos(a),.034],[.269*sin(a),.269*cos(a),.153],.014,graphite,knob,8)}
 box([0,.114,.232],[.032,.117,.009],light(C.white),knob)
 const clear=box([-.853,.442,1.14],[.328,.256,.124],graphite,scope,.041);box([-.853,.443,1.207],[.137,.132,.012],light(0x71cdff),scope,.004)
 handle(clear,0,'重新观察开关闭合的瞬间');handle(knob,(_,v)=>v>=.999?0:Math.floor(v*5+1.001)/5,'每次前进一秒')
 drag(screen,'横向拖动示波屏，查看充电过程',({x},v)=>v+x/3.06)
 drag(knob,'上下拖动蓝色旋钮改变时间',({y},v)=>v+y/1.56)
 handle(screen,hit=>{const x=hit.uv.x*1248;return clamp((x-119)/1050)},'在图线上选取时间')
 // Cache the graticule and both analytic traces. Only the cursor and readouts change per frame.
 const bitmap=document.createElement('canvas');bitmap.width=1248;bitmap.height=628
 const g=bitmap.getContext('2d'),X=u=>119+1050*u,Y=v=>509-v*55.66
 const voltage='#65e5ff',current='#ffb652'
 g.fillStyle='#0b1a30';g.fillRect(0,0,1248,628);g.lineCap='round';g.lineJoin='round';g.textBaseline='middle'
 for(let k=0;k<=30;k++){
  const y=Y(k/5);g.fillStyle=k%5?'#182e48':'#314660';g.fillRect(X(0),y,1050,k%5?1:2)
  if(!(k%10)){g.fillStyle='#bbd3ea';g.font='510 42px Menlo,monospace';g.textAlign='right';g.fillText(k/5,87,y)}
 }
 for(let k=0;k<=25;k++){
  const x=X(k/25);g.fillStyle=k%5?'#182e48':'#314660';g.fillRect(x,Y(6),k%5?1:2,335)
  if(!(k%5)){g.fillStyle='#bbd3ea';g.font='540 43px Menlo,monospace';g.textAlign='center';g.fillText(k===25?'5 s':k/5,x,562)}
 }
 for(const [color,channel]of [[voltage,'u'],[current,'i']]){
  g.beginPath();for(let j=0;j<=240;j++){const v=j/240;g.lineTo(X(v),Y(chargingState(v)[channel]))}g.lineWidth=9;g.strokeStyle=color;g.stroke()
 }
 const ctx=display.image.getContext('2d');let last
 function plot(t,s){if(last===t)return;last=t;ctx.drawImage(bitmap,0,0);ctx.textBaseline='middle'
  for(const [color,value,x,symbol]of [[voltage,s.u,59,'V'],[current,s.i,617,'mA']]){
   ctx.fillStyle=color;ctx.font='600 106px Menlo,monospace';ctx.fillText(value.toFixed(2),x,88);ctx.font='540 72px Menlo,monospace';ctx.fillText(symbol,x+295,99)
   ctx.beginPath();ctx.arc(X(t),Y(value),17,0,TAU);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=5;ctx.stroke()
  }
  ctx.fillStyle='#ebf3ffbe';ctx.fillRect(X(t)-1.85,Y(6)-9,3.7,358);display.needsUpdate=true
 }
 // Plate carrier and ceramic insulators. The magnified plate model is not drawn to scale.
 const base=group([2.251,0,-.239],deck)
 feet(2.251,-.239,4.11,3.237)
 box([0,.264,0],[4.234,.204,3.268],graphite,base,.094);box([0,.402,0],[4.208,.157,3.236],pearl,base,.074)
 const plates=[],arrows=[],terminals=[]
 for(const sign of [-1,1]){
  const x=sign*1.538,shade=sign<0?red:blue
  box([x,.597,0],[.602,.222,1.017],casework,base,.068)
  for(const m of [-1,1]){rod([x,.703,m*.37],[x,.72,m*.37],.066,steel,base);rod([x,.72,m*.37],[x,.723,m*.37],.032,coal,base,6)}
  for(const [y,h,r,m]of [[.706,.101,.241,steel],[.797,.978,.167,pearl],[1.676,.17,.186,brass],[1.741,.488,.147,steel]])rod([x,y,0],[x,y+h,0],r,m,base,42)
  for(let j=0;j<5;j++)hoop([x,.879+.17*j,0],.183,.048,pearl,base,'y')
  rod([x,2.049,0],[x,2.235,0],.209,shade,base)
  const module=group([0,2.205,0],base),p=.855*sign
  rod([sign*1.733,0,0],[p,0,0],.166,brass,module,48)
  rod([sign*1.803,0,0],[sign*1.714,0,0],.253,steel,module,48)
  rod([p,0,0],[p+.164*sign,0,0],.333,brass,module,44)
  rod([p-.047,0,0],[p+.047,0,0],1.328,mat(0xd5e0ec,.758,.279),module,114)
  hoop([p,0,0],1.32,.057,steel,module,'x');hoop([p-sign*.045,0,0],1.263,.028,shade,module,'x')
  hoop([p+sign*.048,0,0],1.181,.011,brass,module,'x')
  // A single paired row avoids perspective overlap. Symbols describe charge, not individual carriers.
  const surface=group([p-sign*.299,0,0],module),marks=[]
  const ink=platePaint((ctx,w,h)=>{
   ctx.fillStyle=sign<0?'#e5491d':'#1265d7';ctx.beginPath();ctx.arc(w/2,h/2,60,0,TAU);ctx.fill()
   ctx.lineCap='round';ctx.strokeStyle='white';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(32,64);ctx.lineTo(96,64)
   if(sign<0){ctx.moveTo(64,32);ctx.lineTo(64,96)}ctx.stroke()
  },128,128)
  const stamp=new T.SpriteMaterial({map:ink,depthWrite:false,toneMapped:false})
  for(const j of [0,-1,1,-2,2,-3,3]){
   const icon=new T.Sprite(stamp);surface.add(icon);icon.position.set(0,j*.325,.8-.019*j*j);icon.scale.setScalar(.224);marks.push(icon)
  }
  const pin=pole([sign*1.674,.481,1.147],sign<0?red:coal,base,true);terminals.push(pin)
  tube([[sign*1.661,2.211,0],[sign*1.848,2.09,.325],[sign*1.847,1.4,.669],[sign*1.674,.601,1.145]],.039,sign<0?red:coal,base)
  plates.push(marks)
 }
 const posTab=callout([-.869,3.01,.973],'正极板',C.coral,base,[-.757,.691]),negTab=callout([.877,2.976,.928],'负极板',C.sky,base,[.917,.635])
 const fieldInk=light(0x006df7,.99)
 for(const y of [-.66,0,.66])arrows.push(l.arrow([-.405,2.205+y,.724],[.405,2.205+y,.724],.021,fieldInk,base))
 const resistor=group([-.63,.701,1.467],deck)
 for(const s of [-1,1]){
  const x=s*.849;rod([s*.549,0,0],[x,0,0],.038,steel,resistor);rod([x,-.552,0],[x,.058,0],.081,brass,resistor);rod([x,-.641,0],[x,-.423,0],.159,graphite,resistor)
  rod([s*.413,0,0],[s*.585,0,0],.226,mat(0xe8cb97,.217,.373),resistor,42)
 }
 rod([-.534,0,0],[.534,0,0],.192,mat(0xe7c997,.168,.341),resistor,56)
 for(const [j,hue]of [0x793413,0x16171a,0xd72a2d,0xd2a329].entries()){
  const x=[-.34,-.176,-.011,.257][j];rod([x,0,0],[x+.076,0,0],.195,mat(hue,.37,.331),resistor,56)
 }
 callout([-.31,.129,.126],'1 kΩ',C.gold,resistor,[.604,-.968]);callout([-.671,2.764,1.085],'电压与电流',C.sky,scope,[-.695,.935],'detail')
 const routes=[
  [pos,[-.881,.636,1.11],[-1.113,.431,1.252],[-1.463,.501,1.361],[-1.479,.701,1.467]],
  [[.219,.701,1.467],[.271,.91,1.592],[.487,.927,1.474],[.57,.922,1.273],terminals[0]],
  [terminals[1],[3.86,1.004,1.307],[3.11,.569,1.767],[1.414,.257,1.896],[-.238,.206,1.955],[-1.466,.257,1.853],[-1.79,.267,1.237],[-1.524,.527,.951],neg]
 ]
 routes.forEach((path,i)=>tube(path,.048,i===2?coal:red,deck,true))
 const fieldLabel=callout([0,2.09,.489],'',C.blue,base,[.123,-1.649],'detail')
 return {size:[10.871,5.927],center:[0,.031,0],pose:[.232,.291,1],detail:[-2.336,.234,3.96,1.987],update(t,phase,show){
  const s=chargingState(t),ratio=s.fraction
  plot(t,s);knob.rotation.z=2.367-4.734*t
  for(const side of plates)side.forEach((m,k)=>{m.visible=show&&ratio>0&&k<1+2*Math.round(ratio*3)})
  fieldInk.opacity=.21+.79*ratio;for(const a of arrows)a.visible=show&&ratio>.002
  posTab.text=t?'正极板':'接电源正极';negTab.text=t?'负极板':'接电源负极'
  fieldLabel.text=t?`储能 ${fmt(1000*s.energy,2)} mJ`:'初始未带电'
  return `${fmt(s.seconds,2)} s · 电压 ${s.u.toFixed(2)} V · 电流 ${s.i.toFixed(2)} mA`
 }}
}

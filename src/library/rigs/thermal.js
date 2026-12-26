import {T,C,PI,TAU,cos,sin,sqrt,fmt,min,max,clamp,point,put,span} from './kit.js'
import {engineState,gasState,reflect} from './laws.js'
import {dial,particles} from './instruments.js'

export function gases(l){
 const {platform,box,brushed,cylinder,callout,glass,light}=l
 platform(-1.69,8.36,3.3)
 const chamber=box([0,-.05,0],[7.48,3.08,2.45],glass(C.sky,.09))
 l.drag(chamber,'左右拖动观察混合进程',(d,t)=>t+d.x/6.2,'screen')
 const grip=l.marker([-3.1,-1.61,1.32],.088,C.gold)
 l.drag(grip,'拖动底部光点观察两侧的粒子数量',(d,t)=>t+d.x/6.2)
 for(const a of [-1,1])for(const b of [-1,1]){
  const x=a*3.76,z=b*1.24;cylinder([x,-1.7,z],[x,1.56,z],.056,brushed())
  cylinder([x,1.48,z],[x,1.61,z],.105,brushed(C.gold))
  box([0,a*1.56-.05,z],[7.57,.106,.11],brushed(),undefined,.022)
  box([x,b*1.56-.05,0],[.12,.11,2.48],brushed(),undefined,.022)
 }
 for(const z of [-1.25,1.25])l.line([[0,1.5,z],[0,-1.61,z]],C.pearl,undefined,true,.65)
 const tags=[],clouds=[particles(l,80,.087,C.blue),particles(l,80,.087,C.gold)]
 for(const s of [-1,1]){tags.push(callout([s*1.92,1.5,1.2],'',s<0?C.sky:C.yellow,undefined,[s*.22,.58]));box([s*1.86,-1.61,1.259],[3.68,.04,.08],light(s<0?C.sky:C.yellow))}
 return {size:[9.3,5.9],pose:[.28,.25,1],update(t,p){grip.position.x=6.2*t-3.1;let count=0
  for(let j=0;j<80;j++){
   const u=(j*.618034+.117)%1,h=(j*.27639+.17)%1,z=(j*.38128+.31)%1
   const tx=reflect((.02+.47*u)+t*(2*((j*.754877666+.172)%1)-1)+.01*sin(p+j))
   const x=(2*tx-1)*3.61;if(x>0)count++
   for(let k=0;k<2;k++)clouds[k].move(j,k?-x:x,2.8*(reflect(h+t*(1.2+.027*j)+k*.37+.021*sin(p*1.61+j))-.5)-.05,2.15*(reflect(z+t*(1.9-.031*j)+k*.21+.03*cos(p+j))-.5))
  }
  clouds.forEach(x=>x.done());tags[0].text=`左侧 · 蓝 ${80-count} 颗`;tags[1].text=`右侧 · 蓝 ${count} 颗`
  return `蓝色粒子在右侧的比例 ${fmt(count*1.25,1)}% · ${t<.02?'刚撤去隔板':t<.61?'两种粒子相互扩散':'局部数量仍有起伏'}`
 }}
}
export function gasCylinder(l,{index}){
 const iso=index===99,{box,brushed,cylinder,callout,hoop,group,light,glass}=l,x=-1.19,base=-1.81,R=1.305,H=3.38
 l.platform(-2.05,6.42,3.33)
 const stand=group([x,0,0]),piston=group([0,1,0],stand)
 cylinder([0,base,0],[0,1.93,0],R,glass(C.sky,.143),stand,80,true)
 for(const y of [base,1.88]){cylinder([0,y-.085,0],[0,y+.08,0],R+.084,brushed(),stand,80,y>0);hoop([0,y,0],R+.08,.027,brushed(C.gold),stand,'y')}
 cylinder([0,-2.048,0],[0,base-.07,0],R,brushed(C.steel),stand,80)
 for(const side of [-1,1]){const x0=side*(R+.08);cylinder([x0,base,0],[x0,1.94,0],.036,brushed(),stand);for(let j=0;j<=25;j++){const y=base+H*j/25;box([x0-side*.075,y,.052],[j%5?.10:.21,.014,.012],light(j%5?C.chrome:C.pearl),stand)}}
 cylinder([0,0,0],[0,.214,0],R-.025,brushed(),piston,72)
 for(const y of [.043,.155])hoop([0,y,0],R-.02,.025,brushed(C.dark),piston,'y')
 cylinder([0,.212,0],[0,.83,0],.153,brushed(),piston);cylinder([0,.83,0],[0,.96,0],.6,l.enamel(C.blue),piston,56)
 for(let j=0;j<28;j++){
  const a=TAU*j/28,r=.584,knob=box([r*sin(a),.895,r*cos(a)],[.023,.088,.044],brushed(0x155ab0),piston,.006);knob.rotation.y=a
 }
 cylinder([0,.955,0],[0,.987,0],.22,brushed(),piston,48)
 for(const y of [.39,.45,.51])hoop([0,y,0],.151,.014,brushed(C.steel),piston,'y')
 l.drag(piston,iso?'上下拖动活塞改变体积':'向下压蓝色活塞',({y},t)=>t+y/(H*(iso?.8:-155/297)))
 l.handle(piston,(_,t)=>t<.5?1:0,'切换容积')
 const cloud=particles(l,85,.063,0xffffff,stand),cold=new T.Color(C.sky),hot=new T.Color(C.coral)
 const meter=dial(l,[1.91,.32,0],1.018,iso?'kPa':'K',iso?0:300,iso?200:420,4)
 cylinder([1.91,-2.05,-.28],[1.91,.4,-.28],.12,brushed(),undefined,20);cylinder([1.91,-2.05,-.28],[1.91,-1.84,-.28],.52,brushed(C.steel))
 l.tube([[x+R,-1.53,0],[.57,-1.53,0],[.75,-1.1,0],[1.37,-.48,0]],.065,brushed(C.gold))
 const m=callout([1.91,.95,0],'',iso?C.sky:C.yellow,undefined,[.47,.84]),s=callout([-.84,.16,.91],'',C.pearl,piston,[-.5,.52])
 callout([1.91,-1.54,-.26],iso?'恒温 · 300 K':'隔热气缸',C.mint,undefined,[.53,.48],'detail')
 return {size:[7.95,6.17],pose:[.19,.137,1],clock:true,update(t,p){const {volume,kelvin,pressure,fraction}=gasState(t,iso),h=fraction*H,speed=sqrt(kelvin/300)
  piston.position.y=base+h;meter.set(iso?pressure:kelvin);s.text=`V = ${fmt(volume)} L`;m.text=iso?`p = ${fmt(pressure,1)} kPa`:`T ≈ ${fmt(kelvin,1)} K`
  cloud.item.material.color.copy(cold).lerp(hot,clamp((kelvin-300)/98))
  for(let j=0;j<85;j++){const a=j*2.39996+p*speed*(j%2?1:-1)*(.68+(j%19)*.09),r=1.16*sqrt(reflect(j*.89723+p*.78*speed)),y=reflect(j*.21283+p*speed*(1+j%4*.21)/h)
   cloud.move(j,r*cos(a),base+.15+(h-.24)*y,r*sin(a))}
  cloud.done();return iso?`V = ${fmt(volume)} L · p = ${fmt(pressure,1)} kPa · pV = 200 kPa·L`:`体积为初态的 ${fmt(fraction*100,1)}% · 温度约 ${fmt(kelvin,1)} K · 理想绝热模型`
 }}
}
export function engine(l){
 const {group,box,brushed,cylinder,hoop,callout,light,glass,arrow}=l,R=1.153,head=1.97,axis=-1.66,chrome=brushed(),gold=brushed(C.gold),iron=brushed(C.steel)
 l.platform(-2.61,5.66,2.9)
 const fly=group([0,axis,-.54]),pin=group(),piston=group(),link=cylinder([0,0,0],[1,0,0],.109,chrome),crank=cylinder([0,axis,0],[.5,axis,0],.154,iron)
 for(const s of [-1,1]){
  const x=s*1.16;box([x,-1.39,-.39],[.18,2.44,.28],iron,undefined,.055)
  cylinder([x,-2.6,-.4],[x,-2.41,-.4],.27,chrome);cylinder([x,-.36,0],[x,head,0],.046,chrome)
  for(const y of [-.385,1.909]){
   cylinder([x,y-.012,-.45],[x,y-.012,.06],.091,chrome);cylinder([x,y-.09,0],[x,y+.09,0],.089,gold,undefined,6)
   cylinder([x,y-.13,-.405],[x,y+.066,-.405],.132,iron,undefined,8)
  }
  for(const h of [-2.35,-.66])cylinder([x,h-.04,-.39],[x,h+.04,-.39],.148,chrome,undefined,40)
  for(const k of [-1,1])cylinder([x+.164*k,-2.61,-.39],[x+.164*k,-2.38,-.39],.051,iron,undefined,6)
  cylinder([x,-2.42,-.39],[s*.21,axis,-.94],.072,iron)
  cylinder([x,-.67,-.39],[s*.21,axis,-.94],.072,iron)
 }
 cylinder([0,axis,-1.08],[0,axis,.34],.163,chrome)
 cylinder([0,axis,-1.09],[0,axis,-.76],.343,iron)
 cylinder([0,axis,.24],[0,axis,.33],.18,chrome)
 cylinder([0,axis,.33],[0,axis,.36],.087,iron,undefined,6)
 for(let i=0;i<72;i++){
  const a=i*TAU/72,r=.852,m=box([r*sin(a),r*cos(a),0],[.044,.05,.185],chrome,fly,.009);m.rotation.z=-a
 }
 for(const z of [-.098,.098])hoop([0,0,z],.787,.034,iron,fly)
 for(const y of [-.32,1.92]){
  cylinder([0,y-.037,0],[0,y+.037,0],R+.044,chrome,undefined,80,true)
  hoop([0,y+.042,0],R+.032,.014,iron,undefined,'y')
 }
 for(let i=0;i<12;i++){
  const a=i*TAU/12,x=1.045*cos(a),z=1.045*sin(a)
  cylinder([x,head+.122,z],[x,head+.18,z],.068,chrome,undefined,6)
  cylinder([x,head+.174,z],[x,head+.185,z],.032,iron,undefined,6)
 }
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(1.86+j*.115);cylinder([x,head+.28,-.34],[x+.051*s,head+.28,-.34],.202,chrome,undefined,32,true)
  }
 }
 for(let i=0;i<17;i++){
  const a=-1.08,r=R+.004,u=i%4===0?.129:.067,y=.10+i*1.34/16
  cylinder([r*sin(a),y,r*cos(a)],[r*sin(a+u),y,r*cos(a+u)],.008,light(0x537394))
 }
 cylinder([0,head+.13,0],[0,head+.216,0],.163,chrome,undefined,6)
 cylinder([0,head+.37,0],[0,head+.44,0],.055,gold)
 cylinder([0,head+.43,0],[0,head+.48,0],.067,iron)
 for(const z of [-.52,.22])hoop([0,axis,z],.185,.058,gold)
 hoop([0,0,0],.812,.107,chrome,fly);hoop([0,0,.05],.75,.035,gold,fly)
 for(let j=0;j<6;j++){const a=j*TAU/6;cylinder([0,0,0],[.786*cos(a),.786*sin(a),0],.058,iron,fly)}
 cylinder([0,0,-.28],[0,0,.27],.144,gold,pin);cylinder([0,0,.26],[0,0,.309],.088,chrome,pin,6)
 cylinder([0,-.17,0],[0,.25,0],R-.043,chrome,piston,80)
 for(const y of [-.115,.094,.171])hoop([0,y,0],R-.04,.024,iron,piston,'y')
 cylinder([0,0,-.2],[0,0,1.129],.116,gold,piston);cylinder([0,0,1.11],[0,0,1.141],.06,iron,piston,6)
 l.shell(piston,.19)
 l.shell(cylinder([0,-.34,0],[0,head,0],R,glass(C.sky,.11),undefined,88,true))
 for(const y of [-.32,head])hoop([0,y,0],R,.053,iron,undefined,'y')
 cylinder([0,head,0],[0,head+.13,0],R+.06,iron,undefined,82)
 const valves=[],stateLabels=[],pipes=[]
 for(const s of [-1,1]){const x=.674*s,valve=group([x,head,0]),col=s<0?C.sky:C.coral
  cylinder([0,-.034,0],[0,.684,0],.06,chrome,valve);cylinder([0,-.056,0],[0,.012,0],.29,chrome,valve,44);cylinder([0,.647,0],[0,.714,0],.153,iron,valve)
  const coil=l.tube(Array.from({length:111},(_,j)=>[.135*cos(j*.35),j*.49/110,.135*sin(j*.35)]),.021,gold);coil.position.set(x,head+.15,0)
  valves.push({valve,coil});stateLabels.push(callout([0,.55,0],'',col,valve,[s*1.38,.33]))
  const pts=[[x,head+.085,0],[x,head+.22,-.21],[x+.39*s,head+.28,-.34],[s*1.74,head+.28,-.34],[s*2.16,head+.28,-.34]]
  l.tube(pts,.189,glass(col,.32),undefined,true);hoop(pts[4],.197,.038,chrome,undefined,'x');pipes.push(arrow([x-1,0,0],[x+1,0,0],.04,light(col)))
  l.handle(valve,s<0?.125:.875,'查看气门开启状态')
 }
 cylinder([0,head-.145,0],[0,head+.38,0],.089,l.enamel(C.pearl));for(let j=0;j<5;j++)hoop([0,head+.105+j*.05,0],.099,.022,chrome,undefined,'y')
 const spark=l.marker([0,head-.19,0],.112,C.yellow),gas=cylinder([0,0,0],[0,1,0],1,glass(C.pearl,.25),undefined,80),tints=[C.sky,C.violet,C.coral,C.chrome],name=callout([1,1.42,0],'',C.pearl,undefined,[1.57,.19]),move=arrow([1.5,0,0],[1.5,1,0],.039,light(C.yellow))
 const posTag=callout([.45,0,.86],'',C.yellow,piston,[1.8,-.55]),bearing=callout([0,0,.2],'曲柄销',C.sky,pin,[-1.85,-.32],'detail')
 callout([-.93,.11,0],'活塞环',C.chrome,piston,[-1.31,.16],'detail')
 const twist=(_,t,pos,start,memo)=>{
  const polar=p=>Math.atan2(p.x,p.y-axis),a=polar(pos),b=memo.prev??polar(start)
  if(Math.hypot(pos.x,pos.y-axis)<.08)return
  memo.prev=a;memo.sum=(memo.sum||0)+Math.atan2(Math.sin(a-b),Math.cos(a-b));return t+memo.sum/(2*TAU)
 }
 for(const object of [pin,fly,crank])l.drag(object,'沿圆周拖动曲柄销',twist)
 l.drag(piston,'上下拖动活塞',({y},t)=>{const state=engineState(t),r=state.r,h=state.piston+y-axis,rod=state.length
  const height=clamp(h,rod-r,rod+r),theta=Math.acos(clamp((height*height+r*r-rod*rod)/(2*height*r),-1,1))
  return (state.stage*PI+(state.down?theta:PI-theta))/(2*TAU)
 })
 l.handle(fly,(_,t)=>(Math.floor(t*4+1)%4+.5)/4,'下一冲程')
 return {size:[7.49,6.94],pose:[.31,.172,1],center:[0,-.045,0],update(t){const {angle,stage,sub,x,pin:y,piston:v,name:title,liftIn,liftOut,down}=engineState(t)
  fly.rotation.z=-angle;put(pin,[x,y,0]);piston.position.y=v;span(link,[0,v,0],[x,y,0],.111);span(crank,[0,axis,-.21],[x,y,-.21],.156)
  span(gas,[0,v+.251,0],[0,head,0],R-.07);gas.material.color.setHex(tints[stage]);gas.material.opacity=stage===2?.65-.44*sub:.24
  spark.visible=t>=.492&&t<.54;name.text=spark.visible?'火花塞点火':title+'冲程';name.color=tints[stage]
  valves.forEach(({valve,coil},j)=>{const lift=j?liftOut:liftIn;valve.position.y=head-.274*lift;coil.scale.y=1-.56*lift;stateLabels[j].text=(j?'排气门':'进气门')+(lift>.001?'开':'关');valve.children[1].material=lift>.001?l.enamel(C.green):chrome
   const from=j?1.15:-2.36;pipes[j].between([from,head+.28,-.34],[from+1.17,head+.28,-.34]);pipes[j].visible=lift>.05})
  const sign=down?-1:1;move.between([1.51,v-sign*.26,0],[1.51,v+sign*.49,0]);move.visible=sub>.001&&sub<.999
  const state=move.visible?down?'活塞下行':'活塞上行':v>.5?'上止点':'下止点';posTag.text=state
  return `${fmt(t*720,1)}° · 第 ${stage+1} 冲程 · ${title} · ${state}`
 }}
}

import {scaleReading} from './scales.js'
import {T,PI,TAU,C,fmt,span,put,point,sin,cos,sqrt,abs,max,clamp,collection,linePoints,platePaint} from './kit.js'
import {dial} from './instruments.js'
import {beech} from './forces.js'

// Cylindrical stems displace the same volume per mm, but constant density
// differences correspond to different distances. Integrate the bulb profile
// as stacked frusta so each printed mark coincides with the waterline.
export const floatProfile=[[0,0],[.215,.064],[.333,.178],[.365,.32],[.365,.634],[.341,.782],[.247,.958],[.235,1.05]]
const neck=.235,neckArea=PI*neck**2,shoulder=1.05
const bulbVolume=floatProfile.slice(1).reduce((v,[r,h],j)=>{
 const [a,y]=floatProfile[j];return v+PI*(r*r+a*a+r*a)*(h-y)/3
},0)
const wetPerML=(bulbVolume+neckArea*.096)/(200/3)
export const wetDepth=density=>shoulder+((80000/density)*wetPerML-bulbVolume)/neckArea

function ripples(l,w,d,y,parent){
 // A still light pattern on the tank floor. One map and one plane, no
 // environment grab, refraction pass or background rendering loop.
 const map=l.keep(platePaint((ctx,W,H)=>{
  const pixels=ctx.createImageData(W,H),c=pixels.data
  for(let i=0;i<H;i++)for(let j=0;j<W;j++){
   const x=33*j/W,z=14*i/H,u=x+.71*sin(1.339*z+.586*x),v=z+.67*cos(1.06*x+.91*z)
   const a=sin(u)+sin(1.6*v+.311*u)+sin(v-u),b=sin(1.41*u+3.01)+cos(v+1.12)-sin(u+.861*v)
   const f=1/(1+19*a*a)+.72/(1+23*b*b),k=(i*W+j)*4
   c[k]=75+53*f;c[k+1]=166+36*f;c[k+2]=219+18*f;c[k+3]=122+41*f
  }
  ctx.putImageData(pixels,0,0)
 },512,213))
 const floor=l.mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}),[0,y,0],parent)
 floor.rotation.x=-PI/2;floor.renderOrder=-2
}
function tank(l,y=.38,mid=0,w=6.26,d=2.64,top=1.613){
 const {box,line,cylinder,brushed,glass,group}=l,bottom=-1.971,frame=group([mid,0,0]),silver=brushed(),dark=brushed(C.deep),stamp=l.enamel(0x174f8b)
 l.platform(bottom-.074,w+.736,d+.682,frame)
 const fluid=l.mat(0x249bd8,.03,.317,{transparent:true,opacity:.203,depthWrite:false,side:T.FrontSide})
 const fill=box([0,(y+bottom)/2,0],[w-.043,y-bottom,d-.046],fluid,frame)
 fill.renderOrder=1
 const skin=box([0,y,0],[w-.026,.008,d-.023],glass(0x8adaff,.274),frame)
 const wall=glass(0x4ba9d9,.076)
 for(const s of [-1,1]){
  for(const z of [-d/2,d/2]){
   const x=s*w/2
   cylinder([x,bottom,z],[x,top,z],.022,silver,frame,16)
   box([x,bottom+.093,z],[.161,.226,.159],stamp,frame,.033)
   box([x,top-.031,z],[.116,.092,.116],dark,frame,.024)
  }
  box([s*w/2,(bottom+top)/2,0],[.021,top-bottom,d],wall,frame)
  box([0,(bottom+top)/2,s*d/2],[w,top-bottom,.024],wall,frame)
  for(const h of [bottom,top]){
   box([0,h,d*s/2],[w,.043,.034],silver,frame)
   box([s*w/2,h,0],[.033,.044,d],silver,frame)
  }
 }
 const X=w/2,Z=d/2
 line([[-X,y,Z],[X,y,Z],[X,y,-Z],[-X,y,-Z],[-X,y,Z]],0x037eb7,frame,false,.877)
 ripples(l,w-.026,d-.038,bottom+.017,frame)
 return {frame,fluid,skin,bottom,y,w,d}
}
function densityRail(l,x,y,z,w){
 const g=l.group([x,y,z]),blue=l.enamel(0x1561a2),dark=l.brushed(C.steel)
 l.box([0,0,0],[w+.577,.44,.158],dark,g,.061)
 l.box([0,0,.083],[w+.489,.352,.042],blue,g,.021)
 l.box([0,-.034,.109],[w+.068,.063,.016],l.light(0x20334e),g,.02)
 const ticks=collection(l,new T.BoxGeometry(),l.light(0xcceaff),41,g)
 for(let j=0;j<=40;j++)ticks.add([w*(j/40-.5),.094,.119],[j%5?.011:.019,j%5?.055:.108,.012])
 ticks.flush()
 const handle=l.group([0,-.033,.169],g)
 l.cylinder([0,0,-.056],[0,0,.057],.148,l.brushed(C.gold),handle,48)
 l.cylinder([0,0,.051],[0,0,.081],.091,l.light(0xff9917),handle,44)
 const value=pos=>clamp((pos.x-x)/w+.5)
 l.drag(g,'沿前方刻度改变液体密度',(_,t,p)=>value(p));l.handle(g,hit=>value(hit.point),'选择密度')
 return t=>handle.position.x=w*(t-.5)
}
export function pressureDepth(l){
 const {group,cylinder,brushed,light,marker,box,label,callout,line,handle}=l
 const {y}=tank(l,.52,-.097,6.46,2.503,1.173),x=-.77,steel=brushed(),blue=l.enamel(0x015197)
 const probe=group([x,y,0])
 cylinder([0,0,-.271],[0,0,.163],.31,steel,probe,56);cylinder([0,0,.126],[0,0,.183],.264,blue,probe,56)
 l.hoop([0,0,.18],.236,.017,light(C.mint),probe);marker([0,0,.203],.069,C.mint,probe)
 for(let j=0;j<6;j++){const a=TAU*j/6,u=.18*cos(a),v=.18*sin(a);cylinder([u,v,.168],[u,v,.201],.017,steel,probe,10)}
 const hose=line(61,0x11395d),gauge=dial(l,[1.51,1.084,.069],.991,'kPa',0,10,5,undefined,C.mint)
 cylinder([1.51,-1.915,-.34],[1.51,1.136,-.34],.094,steel);cylinder([1.51,-1.994,-.34],[1.51,-1.761,-.34],.379,blue)
 const ruler=group([-2.226,y,.777]);box([0,-1.046,0],[.768,2.48,.073],l.mat(0xf1f8ff,.09,.31),ruler,.033)
 const ticks=collection(l,new T.BoxGeometry(),light(0x153859),51,ruler)
 for(let j=0;j<=50;j++){
  ticks.add([j%10?.277:.226,-.042*j,.052],[j%10?.143:.246,j%5?.009:.017,.009])
  if(j%10===0)label([-.141,-.042*j,.056],String(j/50),.343,.182,ruler,'#0e3a5d')
 }
 ticks.flush();label([0,.29,.047],'m',.268,.228,ruler,'#0c3651')
 const tag=callout([0,0,.15],'',C.mint,probe,[.606,-.465]),meter=callout([2.222,1.392,.149],'',C.yellow,undefined,[.739,.523]),h=line(2,0xd47807,undefined,true)
 callout([-2.775,y,-.5],'自由液面',C.sky,undefined,[.27,.855])
 l.drag(probe,'上下拖动测压探头',({y},t)=>t-y/2.1);handle(probe,(_,t)=>t>.5?.1:.9,'升降探头')
 l.drag(ruler,'沿标尺阅读水深',(_,t,p)=>(y-p.y)/2.1);handle(ruler,hit=>clamp((y-hit.point.y)/2.1),'选择水深')
 return {size:[8.71,5.85],pose:[.21,.19,1],update(t){
  const z=y-2.1*t;probe.position.y=z;linePoints(h,u=>[-1.873+.855*u,z,.811-.68*u]);gauge.set(10*t)
  tag.text=`深度 ${fmt(t)} m`;meter.text=`${fmt(10*t)} kPa`
  linePoints(hose,u=>[x+(1.51-x)*u,z+(1.084-z)*u+1.014*sin(PI*u),-.147-.08*u]);return `水深 ${fmt(t)} m · 水产生的压强 ${fmt(10*t)} kPa`
 }}
}

export function buoyancy(l,{index:i}){
 const {box,group,arrow,callout,brushed,light,cylinder,hoop,handle}=l,compare=i===30,x=compare?-1.426:0
 const {y}=tank(l,.295,x,compare?3.213:5.675,2.481,1.026)
 const block=group([x,0,0]),w=1.26,steel=brushed(),gold=brushed(C.gold),navy=l.enamel(0x0e5483)
 const cube=box([0,0,0],[w,w,w],compare?brushed(0xc88e5e):beech(l),block,.023)
 for(let j=1;j<=9;j++){
  const Y=w*(j/10-.5)
  box([0,Y,w/2+.004],[1.106,.011,.006],light(0x453827),block)
  box([0,Y+.012,w/2+.004],[1.106,.006,.006],light(0xe8eff4),block)
 }
 const tag=callout([-.494,.02,.629],'',C.yellow,block,[-.884,.329]),force=arrow([0,0,0],[0,1,0],.042,light(0x009672),block),label=callout([0,0,0],'',C.mint,block,[.523,.486])
 const support=group([x,0,0])
 cylinder([0,-1.976,-.861],[0,2.14,-.861],.074,steel,support)
 cylinder([0,-1.97,-.861],[0,-1.787,-.861],.223,navy,support)
 box([0,2.122,-.404],[.294,.211,1.173],navy,support,.063)
 const holder=cylinder([0,0,0],[0,1,0],.031,steel,support)
 cylinder([0,.61,0],[0,.791,0],.091,gold,block);cylinder([0,.628,0],[0,.69,0],.211,steel,block)
 let weight,gravity,slide
 if(compare){
  // Volume in the separate collection vessel is identical to that of the cube.
  const X=1.805,r=.766,z=-1.603,height=w**3/(PI*r*r),c=group([X,z,0])
  l.platform(-2.038,2.735,2.865,group([X,0,0]))
  cylinder([0,-.423,0],[0,-.157,0],1.068,navy,c,80);cylinder([0,-.164,0],[0,0,0],1.012,steel,c,80)
  cylinder([0,0,0],[0,1.811,0],r+.046,l.glass(C.sky,.103),c,80,true)
  for(const a of [0,1.811])hoop([0,a,0],r+.045,.029,steel,c,'y')
  cylinder([0,0,0],[0,height,0],r,l.glass(0x139dd7,.488),c,96);hoop([0,height,0],r,.021,light(0x1a77b8),c,'y')
  for(let j=1;j<=15;j++)box([.341,j*height/10,.762],[j%5?.133:.211,.012,.009],light(0x123658),c)
  l.label([-.35,height,.797],'1 L',.351,.223,c,'#132f56')
  weight=arrow([0,0,0],[0,-1,0],.042,light(0xc76808),c);gravity=callout([0,0,.89],'',C.yellow,c,[.815,-.33]);callout([0,1.73,0],'排出的液体',C.sky,c,[.308,.79])
  slide=densityRail(l,x,-1.625,1.326,2.176)
  handle(cube,(_,t)=>t===1?0:t<.5?.5:1,'换一种液体')
 }else{
  l.drag(block,'拖动木块改变浸入比例',({y},t)=>t-y/w)
  handle(cube,(_,t)=>t>.5?0:1,'完全浸入或移出')
  const ruler=group([-1.765,y,.581]);box([0,-.659,0],[.432,1.982,.046],l.enamel(0xf0f4f7),ruler,.021)
  for(let j=0;j<=10;j++)box([.09,-j*w/10,.029],[j%5?.116:.216,.014,.012],light(C.deep),ruler)
  l.label([-.063,.157,.039],'0',.163,.178,ruler,'#142647');l.label([0,-1.473,.039],'1 L',.318,.167,ruler,'#142647')
  handle(ruler,h=>clamp((y-h.point.y)/w),'选择排水量');l.drag(ruler,'沿标尺选择排水体积',(_,t,p)=>(y-p.y)/w)
 }
 return {size:[8.761,6.065],pose:[.253,.221,1],update(t){
  const rho=800+400*t,F=compare?rho/100:10*t,scale=F*.119
  block.position.y=compare?-.603:y+w*(.5-t);const start=compare?0:w*(t-1)/2
  span(holder,[0,2.091,0],[0,block.position.y+.712,0],.039)
  force.between([0,start,.701],[0,start+scale,.701]);put(label.anchor,[0,start+scale,.701])
  label.text=`浮力 ${fmt(F)} N`;tag.text=compare?'排液 1 L':`浸入 ${fmt(t*100,1)}%`
  if(compare){
   const height=1.261;weight.between([0,height,.89],[0,height-scale,.89]);put(gravity.anchor,[0,height-scale,.89]);gravity.text=`重力 ${fmt(F)} N`;slide(t)
  }
  return compare?`密度 ${fmt(rho,0)} kg/m³ · 浮力和排液重力均为 ${fmt(F)} N`:`排开 ${fmt(t)} L 水 · 浮力 ${fmt(F)} N`
 }}
}

export function submarine(l){
 tank(l,1.034,0,6.678,2.615,1.365)
 const {group,cylinder,ball,brushed,box,callout,arrow,handle,light,hoop,enamel}=l
 const silver=brushed(),navy=enamel(0x132f50),ochre=enamel(0xf4921d),gold=brushed(C.gold),steel=brushed(C.steel)
 const boat=group([-.142,-.56,0]),hull=ball([0,0,0],[2.113,.683,.682],ochre,boat,84)
 for(const x of [-1.518,-1.423,1.247,1.337])hoop([x,0,0],.683*sqrt(1-(x/2.113)**2),.031,navy,boat,'x')
 box([-.15,.632,0],[.68,.445,.43],navy,boat,.081)
 box([-.156,.893,0],[.72,.087,.471],steel,boat,.04)
 cylinder([-.128,.905,0],[-.128,1.139,0],.053,silver,boat);cylinder([-.128,1.135,0],[.127,1.135,0],.055,silver,boat)
 cylinder([.053,1.135,0],[.176,1.135,0],.073,navy,boat)
 for(const s of [-1,1]){
  box([-1.779,.315*s,0],[.351,.695,.062],navy,boat,.029).rotation.z=.205*s
  box([-1.751,0,.497*s],[.479,.074,.768],navy,boat,.031)
  for(let j=0;j<5;j++){
   const x=(j-2)*.475,z=s*.682*sqrt(1-(x/2.113)**2-(.119/.683)**2),port=group([x,.119,z],boat)
   port.rotation.y=(s<0?PI:0)+Math.atan(x*.682**2/(z*2.113**2));port.rotation.x=-.185*s
   cylinder([0,0,-.016],[0,0,.048],.157,navy,port,36);hoop([0,0,.054],.123,.021,silver,port)
   ball([0,0,.048],[.116,.116,.039],l.mat(0x076076,.45,.143),port,28)
   ball([-.023,.039,.086],[.05,.018,.006],light(0x87edff),port,12)
  }
 }
 cylinder([-2.409,0,0],[-1.939,0,0],.108,steel,boat)
 for(let n=0;n<4;n++){
  const g=group([-2.317,0,0],boat);g.rotation.x=TAU*n/4
  const leaf=ball([0,.24,0],[.059,.23,.119],gold,g,20);leaf.rotation.y=.84
 }
 const deck=group([0,-.246,.647],boat)
 box([0,0,0],[2.031,.331,.114],navy,deck,.046)
 box([0,0,.061],[1.794,.209,.043],l.mat(0xe2edf4),deck,.019)
 const ballast=box([0,0,.096],[1,.196,.036],light(0x088edc),deck)
 for(let j=-3;j<=3;j++)box([j*.22,-.086,.132],[.016,j%2?.042:.096,.007],light(C.deep),deck)
 const thumb=group([0,0,.138],deck);box([0,0,0],[.063,.337,.062],silver,thumb,.024)
 const force=arrow([0,0,0],[0,1,0],.039,light(0x028068),boat),sign=callout([0,0,0],'',C.mint,boat,[.514,.315])
 const load=callout([0,0,.05],'',C.yellow,thumb,[-.694,-.662])
 callout([-.311,.446,0],'排水质量 100 t',C.sky,boat,[-1.258,.67])
 // The two internal tanks are a volume indicator, not a second buoyancy model.
 l.shell(hull,.105);l.shell(deck,.075)
 const inside=group([0,0,0],boat),water=[]
 for(const side of [-1,1]){
  const part=group([side*.731,-.06,0],inside)
  box([0,0,0],[1.28,.71,.674],l.glass(0x87d4f9,.16),part,.116)
  for(const end of [-1,1])box([end*.612,0,0],[.041,.69,.664],silver,part,.014)
  for(const z of [-.32,.32])for(const y of [-.321,.321])cylinder([-.61,y,z],[.61,y,z],.023,silver,part)
  const wet=box([0,0,0],[1.156,.614,.59],l.mat(0x0186de,.14,.13,{opacity:.87,transparent:true}),part,.054)
  water.push(wet)
  for(let j=0;j<5;j++)box([-.42,-.287+j*.144,.345],[j%2?.126:.24,.015,.01],light(C.pearl),part)
 }
 const thrust=arrow([0,0,0],[0,1,0],.046,light(0x008765),boat)
 const weight=arrow([0,0,0],[0,-1,0],.046,light(0xe36518),boat)
 const up=callout([-1.64,1.18,.72],'浮力 1000 kN',C.mint,boat,[-.5,.35]),down=callout([1.5,-1,.72],'',C.yellow,boat,[.52,-.39])
 const tag=callout([-.4,.12,.326],'压载舱 · 示意',C.sky,boat,[.09,1.1])
 l.drag(deck,'拖动压载舱的银色滑块',(_,t,pos)=>(pos.x+.142+.891)/1.782)
 l.drag(hull,'向右拖动艇身增加压载水',(d,t,_,__,memo)=>t+d.dot(memo.right)/2.496,'screen')
 handle(deck,()=>.5,'调到悬浮');handle(hull,(_,t)=>t<.5?.5:t<1?1:0,'比较浮沉状态')
 return {size:[8.917,5.872],pose:[-.277,.129,1],clock:true,update(t,time){
  const s=l.art.trial(31,t).at(time),k=s.net/200
  boat.position.y=-.56+.284*s.dy;ballast.visible=t>0;ballast.scale.x=1.782*t;ballast.position.x=-.891+.891*t;thumb.position.x=-.891+1.782*t
  force.between([2.278,0,0],[2.278,1.183*k,0]);put(sign.anchor,[2.278,1.183*k,0])
  inside.visible=up.visible=down.visible=tag.visible=!!l.cutaway
  for(const part of water){part.visible=t>.001;part.scale.y=Math.max(.001,t);part.position.y=.307*(t-1)}
  const length=.00118*s.mass*10
  thrust.between([-1.64,0,.72],[-1.64,1.18,.72]);weight.between([1.5,0,.72],[1.5,-length,.72])
  thrust.visible=weight.visible=!!l.cutaway;down.text=`重力 ${fmt(s.mass*10)} kN`;down.anchor.position.y=-length
  load.visible=!l.cutaway;sign.visible=!l.cutaway;tag.text=`压载舱 ${fmt(s.mass-80)} t · 示意`
  sign.text=s.state;load.text=`压载水 ${fmt(s.mass-80)} t`;return s.reading
 }}
}

export function hydrometer(l){
 const {group,cylinder,ball,box,glass,light,brushed,callout,line}=l
 const {y}=tank(l,.492,0,5.28,2.475,1.663),stem=group(),top=wetDepth(800)+.211
 const profile=[...floatProfile,[neck,top],[0,top]].map(p=>new T.Vector2(...p))
 l.mesh(new T.LatheGeometry(profile,72),glass(0x48c8eb,.323),[0,0,0],stem)
 ball([0,.279,0],[.277,.223,.278],brushed(C.steel),stem,48)
 cylinder([0,.517,0],[0,.559,0],.324,brushed(C.gold),stem,64)
 cylinder([0,.927,0],[0,top-.061,0],.204,l.mat(0xf8faf6,.07,.379),stem,56)
 l.hoop([0,top,0],neck,.021,brushed(),stem,'y')
 for(let j=0;j<=20;j++){
  const rho=800+j*20,Y=wetDepth(rho),large=j%5===0
  box([.136,Y,.181],[large?.141:.073,large?.013:.008,.011],light(C.deep),stem)
  if(large)l.label([-.057,Y,.218],String(rho),.242,.106,stem,'#182e48')
 }
 const tag=callout([0,.31,0],'',C.yellow,stem,[-1.197,-.486]),density=callout([0,y,.281],'',C.sky,undefined,[1.187,.502])
 line([[-.936,y,.254],[.889,y,.254]],0xee8115,undefined,true)
 const slide=densityRail(l,0,-1.642,1.327,3.44)
 l.drag(stem,'上下移动密度计，反求液体密度',({y},t)=>(80000/clamp(80000/(800+400*t)-y*neckArea/wetPerML,200/3,100)-800)/400)
 l.handle(stem,(_,t)=>t<.5?.5:t===.5?1:0,'切换样液')
 return {size:[7.891,5.982],pose:[-.147,.136,1],update(t){
  const rho=800+400*t,v=80000/rho;stem.position.y=y-wetDepth(rho);slide(t)
  tag.text=`排液 ${fmt(v)} cm³`;density.text=`${fmt(rho,0)} kg/m³`
  return `密度 ${fmt(rho,0)} kg/m³ · 排液 ${fmt(v)} cm³ · 浮力 0.8 N`
 }}
}

// Scale a deterministic irregular solid to an actual displaced volume. Each
// vertex with the same coordinates gets the same offset, so the hull is closed.
export function displacementStone(radius,step){
 const geo=new T.IcosahedronGeometry(1,3),attr=geo.attributes.position
 let widest=0,lowest=Infinity,volume=0
 for(let j=0;j<attr.count;j++){
  const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j),u=1+.047*sin(x*5-y*6)*cos(6*z+2*y)+.024*cos(11*y+4*z)+.029*sin(5*z)
  const X=u*(x+.077*y),Z=u*(z-.06*x),Y=Math.sign(y)*Math.abs(y)**.52*(.59+.41*u)
  attr.setXYZ(j,X,Y,Z);widest=Math.max(widest,Math.hypot(X,Z));lowest=Math.min(lowest,Y)
 }
 const a=point(),b=point(),c=point()
 for(let j=0;j<attr.count;j+=3){a.fromBufferAttribute(attr,j);b.fromBufferAttribute(attr,j+1);c.fromBufferAttribute(attr,j+2);volume+=a.dot(b.cross(c))/6}
 const r=.943*radius/widest,h=35*PI*radius*radius*step/(Math.abs(volume)*r*r)
 geo.translate(0,-lowest,0);geo.scale(r,h,r);geo.computeVertexNormals();geo.computeBoundingBox()
 return geo
}
export function measureRock(l){
 const {cylinder,hoop,brushed,light,glass,box,callout,mesh,label}=l
 const x=0,y=-1.939,R=.915,radius=R-.04,scale=.0477
 cylinder([x,y-.31,0],[x,y-.146,0],1.38,brushed(C.steel),undefined,8);l.disk([x,y-.313,0],[2.051,1.88],.64)
 cylinder([x,y-.169,0],[x,y-.09,0],1.26,l.enamel(0x0d4da5),undefined,8)
 cylinder([x,y-.116,0],[x,y,0],R,glass(0xcdecff,.32),undefined,80)
 cylinder([x,y-.11,0],[x,y+4.174,0],R,glass(C.sky,.108),undefined,96,true)
 for(const h of [0,4.174])hoop([x,y+h,0],R,.031,brushed(0x95c9fc),undefined,'y')
 const water=cylinder([x,y,0],[x,y+2,0],radius,glass(0x2997e2,.342),undefined,96),lip=hoop([x,0,0],radius-.011,.018,light(0x1876c9),undefined,'y')
 const marks=collection(l,new T.BoxGeometry(),light(0x193f5d),81),X=x+.38
 for(let j=0;j<=80;j++){
  const Y=y+j*scale,W=j%10===0?.239:j%5===0?.163:.091
  marks.add([X-W*.5,Y,.867],[W,j%5?.009:.018,.013]);if(j%10===0)label([x+.553,Y,.853],String(j),.248,.203,undefined,'#153451')
 }
 marks.flush();label([x+.428,y+4.033,.857],'mL',.376,.197,undefined,'#163c63')
 const stone=displacementStone(radius,scale),norm=stone.attributes.normal,colors=new Float32Array(norm.count*3)
 for(let j=0;j<norm.count;j+=3){
  const z=.78+.29*sin(j*.287)+.14*cos(j*7.14),tone=new T.Color(j%53===0?0xb4b4ae:j%31===0?0x46546a:0x70665e).multiplyScalar(z)
  for(let k=0;k<3;k++)tone.toArray(colors,(j+k)*3)
 }
 stone.setAttribute('color',new T.BufferAttribute(colors,3))
 const obj=mesh(stone,l.mat(0xffffff,.036,.93,{vertexColors:true,flatShading:true}),[x,y,0])
 const mark=callout([x,0,0],'',C.sky,undefined,[1.342,.596]),ref=callout([x-.651,y+scale*40,.79],'原水面 40 mL',C.pearl,undefined,[-.744,-.186])
 const base=l.line([[x-1.182,y+scale*40,.944],[x+.18,y+scale*40,.944]],0x095785,undefined,true)
 const line=l.line([[x-.861,0,.944],[X,0,.944]],0x0076ce)
 const dot=l.marker([x-.689,0,.944],.059,C.yellow)
 for(const m of [lip,water,obj,dot])l.drag(m,'上下拖动液面，反求石块体积',({y},t)=>t+y/(30*scale))
 l.handle(obj,(_,t)=>t>=1?0:t+1/3,'换一块石头')
 return {pose:[.156,.168,1],size:[6.394,5.687],detail:[0,.084,3.116,4.889],update(t,p,show){
  const {value:v,total,caption}=scaleReading(18,t),h=y+total*scale
  obj.scale.setScalar(Math.cbrt(v/35));span(water,[x,y,0],[x,h,0],radius);lip.position.y=h
  line.position.y=dot.position.y=h;dot.visible=base.visible=line.visible=ref.visible=show
  put(mark.anchor,[x+.353,h,.836]);mark.text=`${total} mL`;return caption
 }}
}

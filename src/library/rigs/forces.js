import {T,C,TAU,PI,fmt,sin,cos,abs,max,clamp,span,put,platePaint,collection,linePoints} from './kit.js'
import {dial} from './instruments.js'

// Grain is applied in object space, so it stays on the block as it slides.
export function beech(l){
 const map=l.keep(platePaint((ctx,w,h)=>{
  let seed=41
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  ctx.fillStyle='#cd8e56';ctx.fillRect(0,0,w,h)
  for(let j=0;j<1210;j++){
   const y=h*rand(),left=(rand()-.7)*w
   ctx.beginPath();ctx.strokeStyle=rand()<.5?'#77351d':'#ffdc96';ctx.lineWidth=.3+2*rand();ctx.globalAlpha=.04+.29*rand()
   for(let n=0;n<50;n++){const x=left+w*n/33,k=y+3*sin(x/41+y/84)+6*sin(x/187-y*.034);if(n===0)ctx.moveTo(x,k);else ctx.lineTo(x,k+rand()*.92)}
   ctx.stroke()
  }
  ctx.globalAlpha=1
 },768,352))
 return new T.MeshStandardMaterial({map,metalness:.017,roughness:.52})
}
function hook(l,g,p,r,plane='z'){
 const frame=l.group(p,g)
 if(plane==='x')frame.rotation.y=PI/2
 const shape=l.hoop([0,0,0],r,.034,l.brushed(0xc9d2d7),frame,'z',PI*1.61);shape.rotation.z=-.82
 return frame
}
export function frictionBlock(l,{index:i}){
 const threshold=i===70,{box,group,disk,cylinder,brushed,light,arrow,callout}=l,steel=brushed(C.steel),silver=brushed(),gold=brushed(C.gold)
 l.platform(-1.348,9.401,3.726)
 box([0,-1.142,0],[8.982,.364,2.491],l.mat(0xb2bec9,.33,.517),undefined,.072)
 box([0,-.948,0],[8.913,.061,2.416],l.mat(0x8a9ba8,.14,.78),undefined,.024)
 for(const side of [-1,1])box([0,-1.116,1.249*side],[8.529,.042,.019],silver)
 const marks=collection(l,new T.BoxGeometry(),l.mat(0xffffff,.15,.41),96)
 for(let j=0;j<84;j++)marks.add([-.099*(j-41.5),-.911,.98],[.018,.01,j%5?.117:.225],j%5?0xc0d1d7:C.deep)
 marks.flush()
 const cart=group([-1.71,-.91,0]),block=box([0,.451,0],[1.874,.897,1.51],beech(l),cart,.057)
 box([0,.037,0],[1.85,.07,1.52],l.mat(0x856048,.21,.724),cart,.025)
 for(const x of [-.71,.71])cylinder([x,.683,.744],[x,.683,.771],.052,silver,cart,18)
 cylinder([.917,.35,0],[1.086,.35,0],.061,gold,cart)
 const hookLoop=l.hoop([1.18,.35,0],.139,.031,gold,cart)
 const load=group([0,.902,0],cart)
 for(const [k,a,b,r]of [[gold,0,.52,.48],[silver,.515,.623,.204],[gold,.619,.727,.258],[silver,.035,.06,.486],[silver,.442,.467,.486]])cylinder([0,a,0],[0,b,0],r,k,load,64)
 disk([0,.007,0],[1.59,1.23],.97,cart)
 const traction=arrow([0,0,0],[1,0,0],.048,light(C.sky),cart),resist=arrow([0,0,0],[-1,0,0],.048,light(C.coral),cart)
 const cord=cylinder([0,0,0],[1,0,0],.026,brushed(0xc39451),cart)
 const speed=arrow([0,0,0],[1,0,0],.034,light(0x049884),cart)
 const gauge=group([-3.571,-.111,-1.267])
 cylinder([0,-1.187,0],[0,.948,0],.081,silver,gauge);cylinder([0,-1.187,0],[0,-.824,0],.17,steel,gauge)
 const reading=dial(l,[0,1.094,.137],.763,'N',0,10,5,gauge,C.yellow)
 const loadLabel=callout([0,1.18,0],'',C.yellow,cart,[-.462,.971])
 const left=callout([0,0,0],'',C.coral,cart,[-.294,-.809]),right=callout([0,0,0],'',C.sky,cart,[.499,.594])
 callout([0,1.774,.161],'摩擦力示数',C.sky,gauge,[.278,.503])
 const grip=threshold?(d,t,_,__,memo)=>t+d.dot(memo.right)/2.95:(d,t,_,__,memo)=>t-d.dot(memo.up)/1.53
 l.drag(cart,threshold?'向右拉木块增大拉力':'向下压载荷增大支持力',grip,'screen')
 l.handle(block,(_,t)=>threshold?t<.6?.6:t===.6?.61:.5:t>.95?0:Math.min(1,t+.25),threshold?'切到临界状态':'增加载荷')
 if(threshold)l.handle(hookLoop,.61,'刚开始滑动')
 return {size:[10.716,6.181],pose:[.234,.277,1],center:[0,.011,0],clock:true,update(t,p){
  const s=l.art.trial(i,t).at(p),x=-1.57+s.x*(threshold?1.906:1.38)
  cart.position.x=x;load.scale.y=threshold?1:.29+.94*t
  loadLabel.text=threshold?s.state:`支持力 ${fmt(s.N)} N`
  loadLabel.anchor.position.y=.902+load.scale.y*.71
  const tip=1.271+.18*s.pull,tail=-.152-.18*s.friction
  span(cord,[1.278,.35,0],[s.pull?tip:1.278,.35,0],.021)
  traction.between([1.271,.35,0],[s.pull?tip:1.271,.35,0]);resist.between([-.152,.064,.782],[tail,.064,.782])
  put(left.anchor,[tail,.064,.782]);put(right.anchor,[tip,.35,0]);left.text=`摩擦力 ${fmt(s.friction)} N`;right.text=`拉力 ${fmt(s.pull)} N`
  speed.between([.64,1.301,0],[.64+.485*s.v,1.301,0]);reading.set(s.friction)
  return s.reading
 }}
}

// Equal downward load. A telescoping shoe changes the contact patch. Its
// footprint determines the pressure, while the foam deformation is qualitative.
export function foam(l){
 const {box,group,cylinder,brushed,enamel,light,arrow,callout}=l
 const silver=brushed(),steel=brushed(C.steel),gold=brushed(C.gold)
 l.platform(-1.827,8.321,3.783)
 const geometry=new T.BoxGeometry(7.344,1.21,2.867,118,5,24),a=geometry.attributes.position,base=a.array.slice()
 l.mesh(geometry,l.mat(0xf3b755,.016,.79),[0,-1.191,0])
 const cells=collection(l,new T.SphereGeometry(1,8,6),l.mat(0xad6521,.043,.87),684)
 const dimples=Array.from({length:684},(_,k)=>[-3.623+7.246*((k*.4427967)%1),.031+.934*((k*.6101197)%1),.007+.018*((k*.327491)%1)])
 const press=group(),shoe=box([0,.105,0],[1,.211,2.039],enamel(0x1d6097),press)
 const rim=box([0,.031,0],[1,.063,2.047],silver,press)
 const head=group([0,.203,0],press)
 for(const [m,low,high,r]of [[steel,.015,.139,.483],[silver,.14,.276,.233],[gold,.274,1.209,.615],[silver,.324,.364,.62],[silver,1.099,1.144,.62],[steel,1.2,1.362,.206],[gold,1.361,1.472,.393]])cylinder([0,low,0],[0,high,0],r,m,head,56)
 arrow([0,2.751,0],[0,1.704,0],.051,light(C.coral),press)
 const edge=group([0,0,0],press)
 for(const s of [-1,1]){box([s*.089,.209,0],[.317,.372,2.19],enamel(0x146edb),s>0?edge:press,.059).name='rim-'+s}
 const left=press.getObjectByName('rim--1')
 for(const z of [-1,1])cylinder([0,.21,1.061*z],[0,.21,1.191*z],.081,gold,edge)
 const point=callout([0,.22,.9],'',C.sky,edge,[.553,.719]),contact=callout([0,-.091,1.333],'',C.yellow,press,[-.614,-.831])
 callout([0,2.526,0],'20 N',C.coral,press,[.794,.129])
 const slide=(d,t,_,__,memo)=>t+d.dot(memo.right)/2.41
 l.drag(edge,'横向拖动蓝色挡块改变受力面积',slide,'screen');l.drag(shoe,'向右拉宽压板',slide,'screen');l.drag(left,'向左拉宽压板',(d,t,_,__,memo)=>t-d.dot(memo.right)/2.41,'screen')
 l.handle(head,(_,t)=>t<.375?.75:0,'比较四倍面积')
 let prev=-1
 return {size:[9.527,6.554],pose:[.318,.282,1],center:[0,-.051,0],update(t){
  const s=l.art.forceBench(26,t)
  if(t===prev)return s.reading
  prev=t
  const depth=.858*s.depth,top=-.586-depth
  // Area is varied by a single dimension at fixed shoe depth.
  const w=.053*s.area,shoulder=w*.5
  shoe.scale.x=rim.scale.x=w;edge.position.x=shoulder-.19;left.position.x=-shoulder+.082;press.position.y=top
  point.text=fmt(s.area)+' cm²';contact.text=fmt(s.pressure,3)+' kPa'
  function compression(x,q){const d=max(0,abs(x)-shoulder);return depth*Math.exp(-6*d*d)*q**1.19}
  for(let j=0;j<base.length;j+=3){const q=(base[j+1]+.605)/1.21;a.array[j+1]=base[j+1]-compression(base[j],clamp(q))}
  a.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere()
  cells.clear()
  for(const [x,q,r] of dimples)cells.add([x,-1.796+q*1.21-compression(x,q),1.432],[r,r*(1-.53*depth),r*.27])
  cells.flush();return s.reading
 }}
}

// Two independent force meters are pulled outwards. Their reading windows
// translate apart by the spring extension; the inner hooks stay interlocked.
export function dynamometers(l){
 const {group,box,cylinder,enamel,brushed,light,label,arrow,callout,disk}=l
 const silver=brushed(),steel=brushed(C.steel),gold=brushed(C.gold),paper=enamel(0xf7f6ef)
 const units=[]
 for(const side of [-1,1]){
  const left=side<0,col=left?C.blue:0xe58023,paint=enamel(col),unit=group(),body=group([0,0,0],unit)
  const a=left?-.067:.067
  const link=hook(l,l.root,[a,.02,left?.08:.015],.199,left?'z':'x')
  link.rotation.z=left?.364:-.279
  cylinder([a,.207,left?.08:.015],[side*.389,.002,0],.036,silver)
  cylinder([side*.365,0,0],[side*2.54,0,0],.061,steel)
  box([0,0,0],[2.542,1.116,.579],paint,body,.155)
  box([0,.026,.282],[2.315,.902,.043],silver,body,.052)
  box([0,.062,.306],[2.173,.642,.015],paper,body,.021)
  box([0,-.19,.339],[1.989,.085,.033],steel,body,.017)
  for(const s of [-1,1])for(const y of [-.388,.437])cylinder([s*1.032,y,.287],[s*1.032,y,.343],.039,gold,body,18)
  for(let j=0;j<=40;j++){
   const x=side*(.936-j*.0468),k=j%5===0
   box([x,k?.019:-.025,.336],[k?.019:.011,k?.199:.112,.019],light(0x314868),body)
   if(!(j%10))label([x,.227,.336],String(j/5),.161,.218,body,'#163652')
  }
  label([0,-.389,.335],'N',.277,.166,body,'#203650')
  const hand=group([0,0,.361],unit)
  l.cone([0,-.191,0],[0,.112,0],.066,light(C.red),hand);box([0,-.18,-.045],[.036,.028,.162],silver,hand)
  cylinder([side*1.189,0,0],[side*1.433,0,0],.094,silver,body)
  l.hoop([side*1.626,0,0],.19,.048,steel,body);l.hoop([side*1.626,0,0],.195,.027,gold,body)
  const spring=group([side*.382,0,0]);spring.rotation.y=left?PI:0
  l.tube(Array.from({length:239},(_,j)=>[j/238,.108*cos(j/238*TAU*13),.108*sin(j/238*TAU*13)]),.019,brushed(0xb18a56),spring,true)
  const pointer=arrow([0,0,0],[1,0,0],.035,light(left?C.sky:C.yellow)),tag=callout([0,.368,.212],'',left?C.sky:C.yellow,unit,[side*.246,.727])
  disk([0,-1.116,.02],[1.859,.92],.46,unit)
  l.drag(body,'向外拖动测力计',(d,t)=>t+side*d.x/1.872);l.handle(body,(_,t)=>t>=.99?0:t+.25,'增加 2 N')
  const action=callout([side*.098,-.872,.18],left?'乙拉甲':'甲拉乙',left?C.sky:C.yellow,undefined,[side*1.471,-.543])
  units.push({side,unit,hand,spring,pointer,tag,action})
 }
 return {size:[11.883,5.476],pose:[.152,.16,1],clock:false,update(t){
  const s=l.art.forceBench(66,t)
  for(const {side,unit,hand,spring,pointer,tag,action} of units){
   action.visible=t>0
   unit.position.x=side*(1.783+1.872*t);hand.position.x=side*(.936-1.872*t);spring.scale.x=.177+1.872*t
   pointer.between([side*(.093+1.536*t),-.872,.18],[side*.093,-.872,.18]);tag.text=`${side<0?'甲':'乙'}表 ${fmt(s.pull)} N`
  }
  return s.reading
 }}
}

// The two equal vectors share a pivot. Their tips drive the other two sides
// of the parallelogram, with the net force represented by its diagonal.
export function resultant(l){
 const {group,box,cylinder,enamel,brushed,light,callout,arrow,line,hoop}=l
 const root=group([-1.735,0,0]),silver=brushed(),steel=brushed(C.steel),gold=brushed(C.gold),r=2.317
 l.platform(-.726,8.54,5.897)
 box([0,-.592,0],[8.135,.247,5.677],l.mat(0x1a3556,.25,.42),undefined,.081)
 const grid=collection(l,new T.BoxGeometry(),light(0x5e7695,.6),50)
 for(let j=0;j<33;j++)grid.add([(j-16)*.247,-.46,0],[.006,.007,5.399])
 for(let j=0;j<16;j++)grid.add([0,-.461,(j-7.5)*.35],[7.951,.007,.006])
 grid.flush();cylinder([0,-.453,0],[0,.056,0],.188,gold,root);hoop([0,.057,0],.126,.026,steel,root,'y')
 const ticks=collection(l,new T.BoxGeometry(),light(0xc1d8f1),37,root)
 for(let j=0;j<=36;j++){
  const a=PI*(j/36-.5)
  ticks.add([r*cos(a),-.421,r*sin(a)],[j%3?.069:.194,.017,j%3?.019:.031],j%3?C.chrome:C.yellow,[0,-a,0])
 }
 ticks.flush();const guide=line(108,0xddf7ff,root,false,.6)
 linePoints(guide,x=>[r*cos(PI*(x-.5)),-.42,r*sin(PI*(x-.5))])
 const arms=[]
 for(const side of [-1,1]){
  const col=side===1?0x1289ec:0x009b80,tint=side===1?C.sky:C.mint,bar=group([0,0,0],root)
  const tip=group([r,-.26,0],bar)
  cylinder([0,-.183,0],[0,.341,0],.149,silver,tip,48);cylinder([0,.214,0],[0,.401,0],.178,enamel(col),tip,48)
  cylinder([0,.409,0],[0,.432,0],.077,gold,tip,32)
  for(const sign of [-1,1])hoop([0,.31+sign*.055,0],.176,.009,steel,tip,'y')
  cylinder([0,-.241,0],[r,-.241,0],.029,gold,bar)
  const vector=arrow([0,0,0],[r,0,0],.042,light(tint),bar),copy=line(2,tint,root,true,.966)
  const tag=callout([0,.403,0],'5 N',tint,tip,[side*.738,.535*side])
  l.drag(tip,'沿刻度转动手柄',(_,t,p)=>2*clamp(Math.atan2(side*p.z,p.x+1.735)/PI,0,.5),[0,1,0])
  l.handle(tip,(_,t)=>t===2/3?.5:2/3,'夹角调到 120°')
  arms.push({side,bar,tag,copy,vector,tip})
 }
 const net=arrow([0,.228,0],[1,.228,0],.06,light(0xff951c),root),target=callout([0,.24,0],'合力',C.yellow,root,[.789,.465])
 const arc=line(73,C.yellow,root,false,.983)
 return {size:[9.645,7.061],pose:[.163,1.087,1],center:[0,-.277,0],update(t){
  const u=l.art.forceBench(71,t),x=r*cos(u.half),z=r*sin(u.half)
  for(const {side,bar,tag,copy,tip}of arms){
   tip.visible=side>0||z>.19;tag.visible=tip.visible;
   bar.rotation.y=-u.half*side;copy.visible=t>0&&t<1;bar.visible=t>0||side>0
   tag.text=z<=.19?'两股各 5 N':'5 N';linePoints(copy,f=>[x*(1+f),.046,side*z*(1-f)])
  }
  net.between([0,.228,0],[2*x,.228,0]);put(target.anchor,[2*x,.228,0]);target.text=`合力 ${fmt(u.net,3)} N`
  arc.visible=t>0;linePoints(arc,f=>[.651*cos((2*f-1)*u.half),.022,.651*sin((2*f-1)*u.half)])
  return u.reading
 }}
}

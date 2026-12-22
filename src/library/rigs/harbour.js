// The entire construction is in the horizontal plane. Camera perspective must
// never be used to measure the angle. The optional top view is orthographic.
import {T,C,PI,TAU,D,cos,sin,min,clamp,put,span,linePoints,collection} from './kit.js'
import {randomSource} from './atlas.js'
import {dragPath} from './path-drag.js'
const radius=2.7
const polar=(deg,r=radius,h=.064)=>[r*cos(deg*D),h,-r*sin(deg*D)]
const A=polar(30),B=polar(150)
export function bearing(t){
 const deg=Math.round(360*clamp(t)),spot=polar(deg),at=deg===30||deg===150,short=deg>30&&deg<150
 const intercept=at?null:short?240:120,sight=intercept===null?null:intercept/2
 return {spot,deg,sight,intercept,arc:at?null:short?[150,390]:[30,150]}
}

function beacon(l,angle){
 const {group,cylinder,mat,enamel,light,hoop,brushed,box}=l
 const [x,,z]=polar(angle),pier=group([x,0,z]),tower=group([0,0,0],pier)
 // Offset the physical beacon towards the outside of the chart. The luminous
 // foot on the water, not the lamp high above it, is the geometric endpoint.
 const [u,,v]=polar(angle,.48);tower.position.set(u,0,v)
 const red=enamel(0xed3217),stone=mat(0xeaf2ee,.12,.37),navy=mat(0x163047,.44,.28),glow=light(0xffbb35)
 const ring=(r,y,h,m)=>cylinder([0,y,0],[0,y+h,0],r,m,tower,36)
 ring(.344,-.042,.121,navy);ring(.335,.079,.032,stone);ring(.259,.112,.142,0xbfa580)
 const plank=box([u*.42,.034,v*.42],[.11,.047,.427],mat(0x9c5d38,.08,.56),pier,.013)
 plank.rotation.y=angle*D-PI/2
 for(let i=0;i<5;i++){
  const b=.238+i*.177,rr=.208-i*.019
  l.mesh(new T.CylinderGeometry(rr-.019,rr,.18,32),i%2?red:stone,[0,b+.09,0],tower)
 }
 for(let i=0;i<9;i++){
  const theta=TAU*i/9,x=.191*cos(theta),z=.191*sin(theta)
  cylinder([x,1.148,z],[x,1.26,z],.009,navy,tower,9)
 }
 for(const h of [1.208,1.257])hoop([0,h,0],.19,.008,navy,tower,'y')
 ring(.214,1.113,.04,navy);ring(.142,1.154,.034,red);ring(.113,1.189,.156,glow);ring(.149,1.343,.036,navy)
 l.cone([0,1.366,0],[0,1.527,0],.165,red,tower);ring(.009,1.49,.163,brushed(0x634332))
 for(const y of [.53,.873])box([0,y,y>.62?.147:.174],[.069,.1,.031],navy,tower,.013)
 box([0,.342,.211],[.092,.177,.023],navy,tower,.011)
 const lamp=l.ball([0,1.26,0],.198,light(C.yellow,.134),tower)
 const pin=l.marker([0,.078,0],.095,C.gold,pier)
 l.handle(pier,angle/360,'航行到灯塔标记处')
 return {pier,lamp,pin}
}
function launch(l){
 const {group,mat,enamel,box,cylinder,brushed,hoop}=l,g=group(),hull=group([0,0,0],g)
 const blue=enamel(0x0c4cab),white=mat(0xfff9f6,.19,.28),coral=enamel(0xfe4315),blueglass=mat(0x063749,.39,.25)
 l.ball([0,.024,0],[.407,.121,.163],blue,hull)
 l.ball([.016,.105,0],[.388,.056,.162],white,hull);l.ball([.006,.146,0],[.294,.023,.115],0xb67846,hull)
 box([-.015,.214,0],[.287,.145,.202],white,hull,.029)
 box([-.01,.294,0],[.247,.074,.185],blueglass,hull,.019)
 box([-.026,.347,0],[.283,.026,.221],white,hull,.012)
 cylinder([-.066,.36,0],[-.066,.573,0],.011,brushed(),hull,10)
 box([-.143,.533,0],[.156,.067,.014],coral,hull,.005)
 for(const side of [-1,1]){
  hoop([-.201,.136,.138*side],.05,.017,coral,hull)
  box([-.03,.287,.095*side],[.012,.073,.008],white,hull)
  l.line([[-.29,.044,.11*side],[-.48,.022,.19*side],[-.73,.017,.224*side]],C.white,hull,false,.72)
 }
 const pin=l.marker([0,.082,0],.101,C.yellow,g)
 return {g,hull,pin}
}
function sea(l){
 const {cylinder,brushed,mat,light,hoop}=l
 const layer=(r,y,d,m)=>cylinder([0,y-d,0],[0,y,0],r,m,undefined,150)
 layer(3.88,-.273,.19,brushed(0x526778));layer(3.898,-.254,.035,brushed(0xe3b366))
 layer(3.856,-.043,.224,mat(0x114a70,.21,.32));layer(3.834,-.003,.064,mat(0x168fa9,.23,.36))
 const image=l.art?.['math-lagoon']
 if(image){
  const map=l.keep(new T.Texture(image));map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
  const disk=l.mesh(l.geo('lagoon',()=>new T.CircleGeometry(3.828,144)),new T.MeshBasicMaterial({map,color:0x8cbfda,toneMapped:false}),[0,0,0]);disk.rotation.x=-PI/2
 }
 hoop([0,-.029,0],3.862,.033,brushed(0xbeddef),undefined,'y')
 l.disk([0,-.482,0],[5.38,5.21],.91)
 const rim=light(0xf9fcff,.83)
 for(const R of [2.7,3.675])hoop([0,.023,0],R,.013,rim,undefined,'y')
 const ticks=collection(l,l.geo('marks',()=>new T.BoxGeometry()),rim,72)
 for(let j=0;j<72;j++)ticks.add(polar(j*5,3.56,.019),[j%6?.012:.026,.014,j%6?.064:.152],null,[0,(j*5-90)*D,0])
 ticks.flush()
 const rand=randomSource(56432),spots=collection(l,l.geo('ripples',()=>new T.SphereGeometry(1,8,5)),light(0xcefeff,.46),164)
 for(let j=0;j<164;j++)spots.add(polar(rand()*360,Math.sqrt(rand())*3.59,.012),[rand()*.108+.038,.004,.006+rand()*.012])
 spots.flush()
 const sites=collection(l,l.geo('reefs',()=>new T.DodecahedronGeometry(1,0)),mat(C.white,.01,.78),110)
 for(const head of [30,150]){
  for(let j=0;j<55;j++){
   const a=head+(rand()-.5)*10,h=rand()*.135,b=.032+rand()*.069
   sites.add(polar(a,3.06+rand()*.477,h*.19),[b,h,b*1.22],[0x75604d,0xab8763,0xead5b4,0xb59a87,0xc4bfaa][j%5],[rand(),rand(),0])
  }
 }
 sites.flush()
}
function slice(l,color){
 const g=new T.BufferGeometry(),N=84,points=new T.BufferAttribute(new Float32Array((N+2)*3),3)
 const tri=[];for(let i=0;i<N;i++)tri.push(0,i+1,i+2)
 g.setAttribute('position',points);g.setIndex(tri)
 const item=l.mesh(g,l.light(color,.39)),edge=l.line(N+1,color)
 return {show(on){item.visible=edge.visible=on},set(pos,a,u,r){
  put(item,pos);put(edge,pos)
  const at=v=>polar((a+v*u)/D,r,0)
  for(let j=0;j<=N;j++)points.setXYZ(j+1,...at(j/N))
  points.needsUpdate=true;g.computeBoundingSphere();linePoints(edge,at)
 }}
}
export function harbour(l){
 const {cylinder,light,callout,marker,group}=l
 sea(l);const left=beacon(l,150),right=beacon(l,30),boat=launch(l)
 const focus=group(),water=[0,.064,0],sky=light(0x0c51d3),gold=light(0xffb318)
 for(const pt of [A,B]){
  cylinder(water,pt,.012,sky,focus);l.hoop(pt,.132,.015,light(0xfff0af),undefined,'y')
 }
 marker(water,.055,0xfaffff,focus)
 const legs=[A,B].map(p=>cylinder(water,p,.026,gold))
 const opposite=l.hoop([0,.047,0],radius,.047,sky,focus,'y',TAU/3),major=l.hoop([0,.047,0],radius,.047,sky,focus,'y',TAU*2/3)
 // TorusGeometry starts on +X. Rotating into XZ makes positive angles point along -Z.
 opposite.rotation.set(-PI/2,0,30*D);major.rotation.set(-PI/2,0,150*D)
 const centreAngle=slice(l,0x1462ef),shipAngle=slice(l,0xffad0d)
 const label=callout(water,'',C.yellow,undefined,[0,-.85]),arc=callout(water,'',C.sky,undefined,[-.45,.82])
 callout(B,'左塔 150°',C.sky,undefined,[-.8,1.8],'detail');callout(A,'右塔 30°',C.sky,undefined,[.83,1.8],'detail')
 dragPath(l,boat.g,'沿圆周拖动小船',v=>polar(v*360))
 // The circular lane can also be tapped, which keeps both exact tower positions accessible.
 const lane=l.mesh(new T.RingGeometry(radius-.245,radius+.245,112),light(C.sky,0),[0,.074,0]);lane.rotation.x=-PI/2
 const position=({x,z})=>((Math.atan2(-z,x)+TAU)%TAU)/TAU
 l.handle(lane,({point})=>position(point),'将船移到这里');l.drag(lane,'沿圆周拖动',(_,t,pos)=>position(pos),[0,1,0])
 const turn=(p,q)=>Math.atan2(p[2]-q[2],q[0]-p[0])
 return {pose:[.043,.948,1],size:[8.59,7.37],center:[0,.18,0],update(t,phase=0){
  const {spot,deg,sight,intercept,arc:ends}=bearing(t)
  const near=Math.min(Math.abs(deg-30),Math.abs(deg-150),Math.abs(deg-390))
  const valid=sight!==null
  put(boat.g,spot);boat.g.rotation.y=(deg+90)*D;boat.hull.position.y=Math.sin(phase*2.4)*.012
  boat.hull.visible=near>=10;boat.pin.visible=near<10
  for(const [j,tower] of [left,right].entries()){
   const occupied=deg===(j?30:150);tower.pin.visible=!occupied;tower.lamp.scale.setScalar(occupied?.32:.193)
   span(legs[j],spot,j?A:B,.025)
  }
  focus.visible=arc.visible=valid;shipAngle.show(valid);centreAngle.show(valid)
  put(label.anchor,[spot[0],.25,spot[2]]);label.offset=[spot[0]*.19,spot[2]<0?.92:-.94]
  if(!valid){label.text='视角无定义';return '船与灯塔标记重合 · 一条视线长度为零，角无定义'}
  const small=intercept===120
  opposite.visible=small;major.visible=!small
  const a=turn(spot,A),b=turn(spot,B),v=Math.atan2(sin(b-a),cos(b-a))
  shipAngle.set(spot,a,v,min(.627,radius*1.35*sin(near*D/2)))
  centreAngle.set(water,ends[0]*D,intercept*D,.617)
  label.text=`视角 ${sight}°`;arc.text=`所对${small?'短':'长'}弧 ${intercept}°`;put(arc.anchor,polar(small?90:270));arc.offset=[0,small?.6:-.55]
  return `船在${small?'长':'短'}弧 · 视角 ${intercept}° ÷ 2 = ${sight}°`
 }}
}

import * as T from 'three'
import {part,V,white,ice,ink,blue,marine,black,orange,steel,cyan,red,yellow,brass,pebble,pi,tau,cos,sin,surface,mount,up} from './kit.js'
import {rand,bound} from '../state.js'
import {meter} from './machine.js'
const R=11.7
const mark=(a,h=.21,r=R)=>[cos(a)*r,h,-sin(a)*r]
function lighthouse(g,b,side){
 const {post,ring,tube,box,print,ball}=b
 const trim=side?red:blue
 const heading=(side?30:150)*pi/180
 const tower=part(g,...mark(heading,0,R+2.81))
 // Keep the lighthouse foundations outside the sailing line. The two small
 // illuminated floats on the circle are the actual reference points.
 const buoy=part(g,...mark(heading,0))
 post(buoy,0,0,.02,.33,.255,trim,'satin',24,.68)
 post(buoy,0,0,.33,.515,.091,white,'light',12)
 ring(buoy,[0,.21,0],.339,.033,white,null,'light',30)
 post(tower,0,0,-.412,.563,1.184,0x657a7b,'dull',28,.881)
 post(tower,0,0,.442,.72,1.045,0xd7cfb7,'dull',36)
 post(tower,0,0,.721,.891,.812,marine,'satin',36)
 for(let i=0;i<5;i++){
  const radius=.662-.047*i,base=.891+i*.622
  post(tower,0,0,base,base+.622,radius,i%2?trim:white,'satin',40,1-.047/radius)
  ring(tower,[0,base+.619,0],radius-.047,.022,steel)
  if(i%2===0){
   const a=pi*.81*i
   tube(tower,[(radius-.10)*cos(a),base+.26,(radius-.10)*sin(a)],[radius*cos(a),base+.26,radius*sin(a)],.124,ink,'satin',18)
  }
 }
 box(tower,[0,1.258,.637],[.349,.726,.08],ink)
 print(tower,[0,2.411,.552],.382,.384,side?'A':'B',side?'#cf402c':'#0246b3')
 post(tower,0,0,3.95,4.131,.68,marine,'satin',28)
 post(tower,0,0,4.127,4.562,.346,0xffec94,'light',32)
 for(let j=0;j<12;j++){
  const x=cos(j*pi/6),z=sin(j*pi/6)
  post(tower,.619*x,.619*z,4.1,4.419,.018,ink)
  if(j%2===0)post(tower,.373*x,.373*z,4.09,4.612,.023,black)
 }
 ring(tower,[0,4.407,0],.62,.025,ink)
 post(tower,0,0,4.532,4.895,.538,trim,'satin',28,.252)
 post(tower,0,0,4.899,5.219,.048,steel)
 ball(tower,[0,5.224,0],.075,yellow)
 const beacon=part(tower,0,4.304,0)
 const light=mount(beacon,new T.ConeGeometry(.66,3.131,20,1,true),
 new T.MeshBasicMaterial({color:0xfff7c0,transparent:true,opacity:.054,depthWrite:false,blending:T.AdditiveBlending}),0,0,1.97,false)
 light.rotation.x=-pi/2
 const rock=new T.DodecahedronGeometry(1)
 for(let j=0;j<24;j++){
  const w=.167+rand(j+29)*.282
  b.piece(tower,rock,mark(j*tau/24,.124,1.171+rand(j)*.29),[w,w*.88,w*.821],
   j%3?0x39445a:0x7e829c,[j,3*j,j*12.6],'dull')
 }
 return t=>beacon.rotation.y=1.58*t+(side?0:pi)
}
function cutter(g,b){
 const {post,tube,softbox,ring,box,ball,print}=b
 const ship=part(g)
 const hull=(y,d,h,scale,c)=>{
  const section=new T.Shape()
  section.moveTo(-.535,-1.301);section.lineTo(.535,-1.301)
  section.lineTo(.578,.326);section.quadraticCurveTo(.53,1.087,0,1.627)
  section.quadraticCurveTo(-.477,1.175,-.578,.328);section.closePath()
  const body=mount(ship,new T.ExtrudeGeometry(section,{depth:h,bevelSegments:2,bevelThickness:.031,bevelSize:.03,curveSegments:12}),b.paint(c,.15,.315),0,y,d)
  body.rotation.x=-pi/2;body.scale.set(scale,scale,1)
 }
 hull(-.31,0,.48,.93,marine)
 hull(.101,0,.232,1,white)
 hull(.339,0,.062,1.037,orange)
 hull(.414,0,.052,1.024,white)
 softbox(ship,[0,.718,.119],[.951,.512,1.15],white)
 softbox(ship,[0,1.039,.148],[.917,.423,1.096],0x103249)
 softbox(ship,[0,1.287,.118],[1.065,.093,1.279],orange)
 for(const s of [-1,1]){
  for(const z of [-.37,.053,.68])box(ship,[s*.459,1.043,z],[.045,.429,.058],white)
  for(const z of [-.91,-.46,.15,.791,1.168])post(ship,s*.534,z,.467,.689,.012,ink)
  tube(ship,[s*.534,.68,1.17],[s*.534,.68,-.91],.018,steel)
  tube(ship,[s*.534,.68,-.91],[0,.688,-1.532],.018,steel)
  ball(ship,[s*.421,1.358,-.353],.052,s===1?0x51ff99:red,null,'light')
 }
 post(ship,0,.122,1.343,1.889,.024,steel)
 box(ship,[0,1.844,.122],[.462,.053,.097],white)
 ring(ship,[0,.761,.729],.172,.041,red,[0,0,0],'satin',24)
 for(let j=0;j<3;j++)box(ship,[(j-1)*.217,.991,.703],[.014,.396,.03],white)
 return ship
}
function stroke(parent,color,rad){
 const line=mount(parent,new T.CylinderGeometry(rad,rad,1,8),new T.MeshBasicMaterial({color,toneMapped:false}),0,0,0,false)
 return (from,to)=>{
  const a=V(...from),b=V(...to)
  line.position.copy(a).lerp(b,.5);line.scale.y=a.distanceTo(b)
  line.quaternion.setFromUnitVectors(up,a.sub(b).normalize())
 }
}
export function harbour(scene,b){
 const g=part(scene,0,0,27)
 const towers=[lighthouse(g,b,0),lighthouse(g,b,1)],boat=cutter(g,b)
 const chart=part(g)
 const {ring,ball,post}=b
 ring(chart,[0,.168,0],R,.028,0xc6eaff,null,'light',168)
 for(let i=0;i<72;i++){
  const a=i*tau/72
  b.tube(chart,mark(a,.17,R+.082),mark(a,.171,R+(i%6?.231:.493)),.023,white,'light',6)
  if(i%6===0&&i!==6&&i!==30)ball(chart,mark(a,.18),.109,yellow,null,'light')
 }
 const lanes=part(chart),linkA=stroke(lanes,0xddfff9,.053),linkB=stroke(lanes,0x79ffe2,.053)
 // Circular sector over the water, computed from the horizontal bearings.
 const geometry=new T.BufferGeometry(),pos=new Float32Array(51*3)
 geometry.setAttribute('position',new T.BufferAttribute(pos,3))
 const cells=[]
 for(let i=1;i<=49;i++)cells.push(0,i,i+1)
 geometry.setIndex(cells)
 const wedge=mount(lanes,geometry,new T.MeshBasicMaterial({color:0xffc347,opacity:.65,transparent:true,side:T.DoubleSide,depthWrite:false}),0,0,0,false)
 wedge.frustumCulled=false
 const vertices=[mark(pi/6,.42),mark(5*pi/6,.42)]
 const wake=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xe3fffd,transparent:true,opacity:.7,depthWrite:false}),96)
 boat.add(wake);wake.frustumCulled=false;const object=new T.Object3D()
 let last=-99,prior=null,wash=0,direction=1,heading=0
 return {root:g,step({state,mode,angle},time,selected,dt,instant){
  const {sight}=state,deg=angle??state.deg,a=deg*pi/180
  const shift=prior===null?0:(deg-prior+540)%360-180
  if(Math.abs(shift)>.002)direction=shift<0?1:-1
  const target=direction>0?pi:0
  heading=instant||prior===null?target:heading+(target-heading)*(1-Math.exp(-dt*8))
  wash=instant?0:Math.max(wash-dt*.83,Math.min(1,Math.abs(shift)/Math.max(.02,dt*35)))
  prior=deg
  towers.forEach(f=>f(time))
  chart.visible=selected&&mode!==2
  const here=mark(a,.424)
  lanes.visible=sight!==null
  boat.position.set(here[0],.067+.044*sin(time*2.3),here[2])
  boat.rotation.set(.022*cos(time*1.51),a+heading,.039*sin(time*2.1),'YXZ')
  if(last!==deg&&sight!==null){
   linkA(here,vertices[0]);linkB(here,vertices[1])
   const angles=vertices.map(([x,,z])=>Math.atan2(z-here[2],x-here[0]))
   const [alpha,end]=angles
   let delta=end-alpha
   if(delta>pi)delta-=tau;if(delta<-pi)delta+=tau
   const r=Math.min(3.91,...vertices.map(([x,,z])=>Math.hypot(x-here[0],z-here[2])*.72))
   pos.set(here)
   for(let i=0;i<50;i++){
    const angle=alpha+delta*i/49
    pos.set([here[0]+r*cos(angle),.37,here[2]+r*sin(angle)],3+i*3)
   }
   geometry.attributes.position.needsUpdate=true;last=deg
  }
  wake.visible=selected&&wash>.01
  wake.material.opacity=.75*wash
  if(!wake.visible)return
  for(let i=0;i<96;i++){
   const v=(time*.42+rand(i))%1
   const size=(.013+.058*(1-v))*Math.sqrt(wash)
   object.position.set((i%2?1:-1)*(.18+.76*v+(rand(i+82)-.5)*.343),.063,.89+v*2.209)
   object.scale.set(size,.019,size*2.83);object.updateMatrix()
   wake.setMatrixAt(i,object.matrix)
  }
  wake.instanceMatrix.needsUpdate=true
 }}
}

// Orbital model and a separate tide gauge. The Sun is fixed on the left.
// Heights compare two extrema, not an instantaneous NOAA-style tide prediction.
export function tides(scene,b,images={}){
 const {box,softbox,tube,post,ball,ring,print,shade}=b
 const g=part(scene,-20.7,0,0)
 shade(g,[0,1.008,.08],12.47,6.64)
 const table=part(g,-1.631,0,0)
 post(table,0,0,1,1.29,3.26,marine,'metal',64)
 post(table,0,0,1.28,1.48,3.208,white,'satin',64)
 post(table,0,0,1.48,1.602,3.024,ink,'metal',64)
 for(let j=0;j<5;j++)ring(table,[0,1.604,0],.84+.458*j,.026,0x35ccff,null,'light',84)
 for(let j=0;j<72;j++){
  const a=j*tau/72,r=j%6?2.873:2.742
  tube(table,mark(a,1.613,r),mark(a,1.613,3.009),.019,ice,'satin',6)
 }
 post(table,0,0,1.62,2.97,.236,steel)
 post(table,0,0,1.651,2.44,.288,blue)
 const globe=(name,r,color,x,y,z,emissive=false)=>{
  const map=images[name]?new T.Texture(images[name]):null
  if(map){map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true}
  const sphere=new T.SphereGeometry(r,56,36)
  const mat=emissive?new T.MeshBasicMaterial({color:map?0xffdf97:color,map,toneMapped:false}):b.paint(map?white:color,.018,.77,{map})
  if(map&&name==='planet'){
   mat.emissiveMap=map;mat.emissive.setHex(0x6988ad)
  }
  const o=mount(table,sphere,mat,x,y,z)
  if(name==='planet')o.rotation.z=23.44*pi/180
  return o
 }
 const planet=globe('planet',.957,0x086bba,0,3.34,0),moon=globe('satellite',.36,0xc4ced1,-2.17,3.34,0)
 let clouds
 if(images.clouds){
  const tex=new T.Texture(images.clouds);tex.needsUpdate=true
  const sky=new T.MeshBasicMaterial({color:0xe9f6ff,alphaMap:tex,opacity:.64,transparent:true,depthWrite:false})
  clouds=mount(planet,new T.SphereGeometry(.969,52,32),sky,0,0,0,false)
 }
 const sunlight=globe('sun',.758,0xffc53e,-3.964,3.34,0,true)
 for(let j=0;j<4;j++)ring(table,[-3.964,3.34,0],.8+j*.084,.012,0xffbe55,[pi*.13,j*.802,0],'light')
 ring(table,[0,3.34,0],2.013,.024,0x8af4ff,null,'light',86)
 const beam=stroke(table,0xffb524,.037)
 post(table,-3.964,0,1.32,3.34,.108,steel)
 tube(table,[-2.28,1.36,0],[-3.964,1.36,0],.166,brass)
 const plate=part(g,2.509,0,0)
 softbox(plate,[0,1.451,0],[4.665,.89,3.43],blue)
 softbox(plate,[0,1.882,0],[4.871,.164,3.636],steel)
 softbox(plate,[0,3.586,-.564],[4.47,3.456,.294],marine)
 for(const x of [-2.2,2.2]){
  post(plate,x,-.573,1.92,5.827,.111,steel)
  post(plate,x,-.573,5.67,5.943,.118,orange)
 }
 print(plate,[0,5.009,-.382],3.823,.484,'07  /  相 对 潮 差')
 for(let j=0;j<=20;j++){
  const y=2.217+.121*j
  box(plate,[0,y,-.31],[j%5?.228:.449,.024,.031],white)
 }
 const levels=[-1,1].map((s,i)=>{
  const x=1.108*s
  post(plate,x,0,2.021,4.833,.659,0x7ebce6,'glass',48)
  for(const y of [2.044,4.793])ring(plate,[x,y,0],.627,.052,steel)
  print(plate,[x,2.144,.713],1.054,.36,i?'低潮':'高潮')
  const level=part(plate,x,2.183,0)
  post(level,0,0,0,1,.581,i?0x0b6fbc:0x00c6bb,'satin',42)
  post(level,0,0,.978,1,.61,i?0xffb33a:0xd0faff,'light',42)
  return level
 })
 const display=meter(b,plate,[0,1.506,1.719],1.622,.654,'RANGE   /   %')
 return {root:g,step({state},time){
  levels[0].scale.y=1.202+1.164*state.relative
  levels[1].scale.y=1.202-1.164*state.relative
  const theta=state.a
  moon.position.set(-2.013*cos(theta),3.34,2.013*sin(theta))
  planet.rotation.y=time*.131-2.94;moon.rotation.y=theta;sunlight.rotation.y=time*.115
  if(clouds)clouds.rotation.y=time*.015
  beam([0,3.34,0],moon.position.toArray())
  display((state.relative*100).toFixed(1)+' %')
 }}
}

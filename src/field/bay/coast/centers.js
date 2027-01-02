import * as T from 'three'
import {pi,tau,cos,sin,part,mount} from '../kit.js'
import {windowMaterial} from './fjord.js'
import {workcell} from './engine-room.js'
import {frontage,facadeDetails,serviceRoof} from './fabric.js'
import {centers,sightLine,ease} from './plan.js'
const white=0xebe8dc,wall=0xd2d6d6,edge=0xaebac1,trim=0x344a56,coal=0x172c38,shadow=0x29363d
function walkway(group,b,c,glass,lit,pane){
 const [cx,cy,cz]=c.at
 const distance=Math.hypot(cx,cz),a=Math.atan2(cx,cz)
 const start=9.93,end=distance-(c.id==='sky'?4.02:c.id==='ocean'?4.6:3.48)
 const g=part(group,sin(a)*start,cy>5?7.19:3.54,cos(a)*start)
 g.rotation.y=a
 const delta=cy-g.position.y
 const length=Math.hypot(end-start,delta),h=2.58
 g.rotation.x=-Math.atan2(delta,end-start)
 const z=length/2
 for(const y of [-.14,h+.14])b.box(g,[0,y,z],[3.26,.31,length],wall)
 b.box(g,[0,h+.299,z],[3.074,.033,length],trim)
 b.box(g,[0,h-.06,z],[.1,.041,length],white,null,lit)
 const n=Math.ceil(length/1.34)
 for(const k of [-1,1]){
  b.piece(g,pane,[1.51*k,h/2,z],[length,h,1],0xffffff,[0,k*pi/2,0],glass)
  for(let i=0;i<=n;i++){
   b.box(g,[k*1.523,h*.5,i*length/n],[.092,h,.081],trim,null,'metal')
   if(i%5===2&&i<n-1){
    const p=new T.Vector3(k*1.24,-.1,i*length/n)
    g.localToWorld(p)
    b.post(group,p.x,p.z,-.73,p.y,.166,edge,'satin',9)
   }
  }
  for(const y of [.17,h-.21])b.box(g,[k*1.55,y,z],[.082,.074,length],edge)
  b.box(g,[k*1.427,.88,z],[.072,.083,length],trim)
 }
}
function terrace(g,b,w,l,lit){
 b.box(g,[0,-.34,0],[w+.33,.508,l+.31],wall)
 b.box(g,[0,-.659,0],[w+.12,.17,l+.16],trim)
 b.box(g,[0,-.052,0],[w+.42,.086,l+.37],edge)
 for(const k of [-1,1])for(const j of [-1,1]){
  b.post(g,k*(w/2-.717),j*(l/2-.646),-8.84,-.64,.253,edge,'satin',11)
  b.post(g,k*(w/2-.717),j*(l/2-.646),-1.18,-.56,.346,trim,'satin',11)
 }
 b.box(g,[0,3.518,0],[w+.447,.547,l+.42],white)
 b.box(g,[0,3.26,0],[w+.506,.081,l+.534],trim)
 b.box(g,[0,3.818,0],[w-.04,.078,l-.11],0x7f898b)
 for(const k of [-1,1]){
  b.box(g,[0,3.947,k*l*.5],[w,.358,.117],edge)
  b.box(g,[k*w*.5,3.947,0],[.117,.358,l],edge)
  b.box(g,[0,3.194,k*(l*.5+.04)],[w,.035,.117],0xfff7c8,null,lit)
 }
}
function exchange(g,b,w,l){
 const y=4.31,z=-l*.18
 for(const k of [-1,1]){
  const x=k*.82
  b.box(g,[x,y,z],[1.44,.95,1.341],wall)
  b.box(g,[x,y+.48,z],[1.41,.079,1.31],edge)
  b.box(g,[x,y,z+.69],[1.16,.641,.052],shadow)
  for(let i=-2;i<3;i++)b.box(g,[x,y+i*.117,z+.725],[1.18,.038,.074],edge)
  b.post(g,x,z,y+.49,y+.522,.509,shadow,'dull',24)
  for(let j=0;j<6;j++)b.box(g,[x,y+.53,z],[.86,.02,.026],edge,[0,j*pi/6,0])
 }
 b.box(g,[-w*.32,4.232,z],[w*.284,.58,.66],edge)
 b.post(g,-w*.35,z,3.88,5.27,.14,wall,'metal',8)
 b.post(g,-w*.35,z,5.21,5.342,.22,edge,'metal',8)
}
function solar(g,b,w,l){
 const deck=part(g,0,4.042,l*.293)
 deck.rotation.x=.24
 for(let k=-2;k<=2;k++){
  b.box(deck,[k*1.51,0,0],[1.46,.114,1.504],0x203c57,null,'metal')
  for(let i=-2;i<=2;i++)b.box(deck,[k*1.51+i*.33,.058,0],[.012,.012,1.471],edge)
  b.box(deck,[k*1.51,.059,0],[1.45,.013,.019],edge)
 }
}
function labShell(g,b,c,facade,pane,lit,n,rotors,glass,images,env){
 const [w,l]=c.size
 terrace(g,b,w,l,lit)
 for(let i=0;i<4;i++){
  const a=i*pi/2,size=i%2?l:w,r=(i%2?w:l)/2
  const face=part(g,r*sin(a),0,r*cos(a));face.rotation.y=a
  // A linear RGB tag identifies the appropriate pair of room plates. All
  // glazing still batches into one instanced surface across the island.
  const plate={power:0xff0000,earth:0xffff00,life:0x0000ff,chem:0x00ffff}[c.id]
  const active=i===0&&(c.id==='power'||c.id==='chem')
  if(active){
   const move=workcell(face,b,c,lit,images,env)
   rotors.push((t,scope,w)=>move(w))
  }
  b.piece(face,pane,[0,1.59,0],[size,3.24,1],active?0x00ff00:frontage(c,i)||i===2?plate:0x000000,null,active?glass:facade)
  const cols=Math.ceil(size/1.543)
  const frame=active?(c.id==='power'?[-5.2,-3.254,3.254,5.2]:[-5.2,-3.29,3.29,5.2]):Array.from({length:cols+1},(_,j)=>(j/cols-.5)*size)
  for(const x of frame)b.box(face,[x,1.59,.038],[Math.abs(x)===size*.5?.145:.071,3.3,.102],trim,null,'metal')
  for(const y of [.39,2.761])b.box(face,[0,y,.058],[size,.061,.084],trim)
  const front=frontage(c,i)
  const spin=facadeDetails(g,b,c,face,size,lit,front,i)
  if(spin)rotors.push(spin)
  if(front){
   b.box(face,[-size*.46,1.57,.127],[.407,3.21,.16],white)
   b.box(face,[-size*.46,2.21,.221],[.229,.897,.032],c.accent,null,'light')
   b.print(face,[0,3.52,.239],4.95,.43,'0'+(n+1)+'   /   '+c.en,'#152e3d')
  }
 }
 if(c.id!=='earth')exchange(g,b,w,l)
 if(c.id==='power'||c.id==='chem')solar(g,b,w,l)
 serviceRoof(g,b,c,lit)
}
function antenna(g,b){
 b.post(g,0,0,3.879,4.21,1.481,trim,'satin',28)
 b.post(g,0,0,4.21,5.22,.675,white,'satin',24,.67)
 for(const k of [-1,1])b.box(g,[k*.924,5.717,0],[.195,1.307,.51],edge,[0,0,.46*k])
 const pivot=part(g,0,6.1,0);pivot.userData.moving=true
 const dish=part(pivot);dish.rotation.z=.818;dish.rotation.x=.396
 const curve=Array.from({length:13},(_,i)=>new T.Vector2(i*.201,.00458*i*i))
 mount(dish,new T.LatheGeometry(curve,56),b.paint(white,.417,.347,{side:T.DoubleSide}))
 b.ring(dish,[0,.658,0],2.413,.03,edge)
 for(let i=0;i<16;i++){
  const x=sin(tau*i/16),z=cos(tau*i/16)
  b.tube(dish,[0,-.174,0],[2.413*x,.659,2.413*z],.028,edge,'metal',6)
  if(i%4===0)b.tube(dish,[2*x,.48,2*z],[0,2.04,0],.029,trim,'metal',6)
 }
 b.post(dish,0,0,1.87,2.24,.17,white)
 b.post(dish,0,0,-.58,.06,.599,trim)
 return t=>{pivot.rotation.y=.514+.47*sin(.18*t)}
}
function observatory(g,b,lit,instrument){
 // Anchored drum, slotted heat shielding and a service gallery at the rear.
 b.post(g,0,0,-6.82,-.2,4.682,0x415460,'dull',52)
 for(const y of [-5.19,-3.49,-1.61,-.49])b.ring(g,[0,y,0],4.693,.083,edge)
 for(let j=0;j<22;j++){
  const a=pi*(.44+j*.0522)
  b.box(g,[4.684*sin(a),-3.181,4.684*cos(a)],[.14,6.28,.118],edge,[0,a,0],'metal')
  b.box(g,[4.562*sin(a),1.508,4.562*cos(a)],[.648,.982,.098],0x213d56,[0,a,0],'metal')
  b.box(g,[4.674*sin(a),.87,4.674*cos(a)],[.638,.063,.051],0xffda89,[0,a,0],lit)
 }
 b.post(g,0,0,-.346,-.174,4.964,trim,'metal',56)
 b.ring(g,[0,-.14,0],4.903,.047,0xf8b740)
 b.post(g,0,0,-.24,3.79,4.539,wall,'satin',56)
 b.post(g,0,0,2.51,3.31,4.581,0x294960,'metal',56)
 for(let i=0;i<38;i++){
  const a=i*tau/38
  b.box(g,[4.622*sin(a),2.91,4.622*cos(a)],[.058,.814,.115],edge,[0,a,0])
 }
 for(const y of [.09,2.47,3.39,3.88])b.ring(g,[0,y,0],4.67,.079,white)
 b.post(g,0,0,3.71,3.957,4.789,trim,'metal',52)
 b.ring(g,[0,3.95,0],4.723,.027,0xfffbeb,null,lit)
 g.add(instrument)
 instrument.position.set(0,4.073,0)
 const mount=instrument.getObjectByName('AzimuthRing')
 const barrel=instrument.getObjectByName('OpticalTube')
 const support=instrument.getObjectByName('RoofShutter')
 b.print(g,[0,1.59,4.581],3.37,.491,'04   /   OBSERVATORY','#183347')
 // The pointing overlay is a three-dimensional construction in the same
 // local coordinate system as the optical axis. A reference ray is level.
 const guides=part(instrument,0,1.039,0)
 guides.userData.moving=true
 const guide=new T.MeshBasicMaterial({color:0xffbf42,toneMapped:false})
 const axis=part(guides);axis.userData.moving=true
 b.tube(axis,[0,0,4.73],[0,0,7.61],.033,0xffffff,guide,7)
 b.ball(axis,[0,0,7.59],.086,0xffffff,null,guide)
 const horizon=new T.LineDashedMaterial({color:0xdbf6ff,dashSize:.21,gapSize:.135})
 const ref=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,4.11),new T.Vector3(0,0,7.81)]),horizon)
 ref.computeLineDistances();guides.add(ref)
 const pts=Array.from({length:61},(_,i)=>new T.Vector3(0,6.23*sin(i*pi/180),6.23*cos(i*pi/180)))
 const arc=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xffde8a}))
 guides.add(arc)
 for(let i=0;i<=60;i+=10){
  const y=sin(i*pi/180),z=cos(i*pi/180)
  b.tube(guides,[0,y*6.11,z*6.11],[0,y*6.36,z*6.36],.018,0xffffff,guide,6)
 }
 return (t,scope)=>{
  const {pitch,yaw}=sightLine(scope.altitude,scope.azimuth)
  // Park and retract before the leading edge comes forward. The curved
  // shutter always clears the end of the tube, also on an interrupted move.
  const parked=ease(scope.cover/.38),roof=ease((scope.cover-.38)/.62)
  mount.rotation.y=yaw;barrel.rotation.x=-pitch*(1-parked)-.173*parked
  barrel.scale.z=1-.383*parked
  support.rotation.x=-1.588*(1-roof)
  guides.visible=scope.active&&scope.guide&&scope.cover===0
  if(guides.visible){
   guides.rotation.y=yaw;axis.rotation.x=-pitch
   arc.geometry.setDrawRange(0,Math.round(scope.altitude)+1)
  }
 }
}
function boathouse(g,b,lit,dock){
 g.add(dock)
 const [w,l]=centers[1].size
 b.box(g,[0,-.336,0],[w+.62,.647,l+1.22],edge)
 b.box(g,[0,2.51,-l/2],[w,5.02,.28],trim)
 for(let i=-3;i<=3;i++){
  b.box(g,[i*1.322,2.591,-l/2-.169],[1.242,4.481,.103],i%2===0?0x486074:0x43596a)
  b.box(g,[i*1.322,3.577,-l/2-.263],[1.132,1.375,.077],0x0e2d44,null,'metal')
  b.box(g,[i*1.322,2.682,-l/2-.242],[1.12,.062,.097],0xffe5ca,null,lit)
  b.box(g,[i*1.322,1.635,-l/2-.266],[1.13,.683,.063],0x1b3441)
  for(let h=0;h<5;h++)b.box(g,[i*1.322,1.39+.105*h,-l/2-.312],[1.168,.041,.067],edge)
 }
 b.print(g,[0,4.748,-l/2-.273],4.964,.405,'02   /   MARINE SCIENCE','#163349','#fbfaf5',[0,pi,0])
 for(const k of [-1,1]){
  b.box(g,[k*(w/2-.61),2.52,0],[1.22,5.03,l],wall)
  b.box(g,[k*(w/2-.61),2.52,l/2],[.98,4.86,.127],edge)
  b.box(g,[k*(w/2-.61),2.52,l/2+.1],[.58,4.328,.086],trim)
  for(let i=0;i<7;i++)b.box(g,[k*w/2,2.53,-l*.395+i*l*.13],[.19,5.06,.107],trim)
  for(let i=0;i<5;i++)b.box(g,[k*2.6,4.92,-3.28+i*1.44],[1.83,.098,.157],white,null,lit)
  for(const z of [-3.11,2.531])b.post(g,k*3.8,z,-3,-.56,.329,trim)
 }
 b.box(g,[0,5.16,0],[w+.36,.517,l+.46],white)
 b.print(g,[0,5.12,l/2+.262],4.38,.412,'02   /   MARINE SCIENCE','#163349')
 b.box(g,[0,4.69,3.93],[w-2.38,.381,.24],0xe69e23)
 b.box(g,[0,4.796,4.12],[w-2.25,.063,.216],white,null,lit)
 for(const k of [-1,1]){
  b.box(g,[k*4.17,3.698,l/2+.153],[.358,1.05,.13],0xe99e36)
  for(let j=0;j<4;j++)b.box(g,[k*4.174,3.38+j*.237,l/2+.23],[.352,.087,.029],0x1e3044,[0,0,.41])
  for(let j=0;j<9;j++)b.box(g,[k*4.17,.548+.202*j,l/2+.19],[.272,.066,.149],trim)
 }
}
export function campus(scene,b,env,lit,optics,dock,images){
 const exterior=part(scene),facade=windowMaterial(env),glass=windowMaterial(env,true)
 const pane=new T.PlaneGeometry(1,1)
 const rotors=[]
 for(const [i,c]of centers.entries()){
  const g=part(exterior,...c.at)
  g.rotation.y=c.angle
  if(c.id==='sky')rotors.push(observatory(g,b,lit,optics))
  else if(c.id==='ocean')boathouse(g,b,lit,dock)
  else{
   labShell(g,b,c,facade,pane,lit,i,rotors,glass,images,env)
   if(c.id==='earth')rotors.push(antenna(g,b))
  }
  walkway(exterior,b,c,glass,lit,pane)
 }
 return {exterior,move(t,scope,watch){for(const rotate of rotors)rotate(t,scope,watch)}}
}

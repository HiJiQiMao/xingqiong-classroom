// A teaching cutaway of a single cylinder, four-stroke spark ignition engine.
// Use the lesson's slider–crank solution for every moving part and hit target.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {engineState} from '../../library/rigs/laws.js'
import {part,V,pi,tau,cos,sin} from './kit.js'

const lift=3.1,axis=-1.66,top=1.92,stroke=.67
const sat=x=>Math.max(0,Math.min(1,x))
const smooth=x=>sat(x)**2*(3-2*sat(x))
export function enginePin(t){
 const {x,pin}=engineState(t)
 return [x,pin+lift,.44]
}
export function enginePose({mode}){
 if(mode===1)return {eye:[.37,5.64,5.99],focus:[0,4.935,0],fov:35.1}
 if(mode===2)return {eye:[-1.38,2.74,7.34],focus:[0,2.18,.15],fov:35.9}
 if(mode===3)return {eye:[6.65,6.68,15.15],focus:[0,3.69,0],fov:33.9}
 return {eye:[3.64,4.49,14.52],focus:[0,3.13,0],fov:32.8}
}

// Pack all rigid components on the same carrier into a single indexed mesh.
// Surface finish is specified per vertex. Only the two finish parameters
// occupy the UV slot, so every bolt, washer and bearing uses the same shader.
const polished=[0xd2e1ed,.94,.18],satin=[0xa8b8c7,.85,.31],brushed=[0x8698a8,.89,.35]
const black=[0x1d2731,.67,.42],iron=[0x44525f,.81,.34],cast=[0x4b5c6e,.72,.48]
const brass=[0xefaf5e,.91,.23],bronze=[0xab5b2e,.81,.32],copper=[0xd88455,.86,.29]
const cut=[0xe34324,.5,.34],intake=[0x0e849c,.57,.27],ink=[0x080e13,.28,.65],ceramic=[0xf3f6f8,.08,.24]
const front=[pi/2,0,0],side=[0,0,-pi/2]
function workshop(){
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1})
 material.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 finish;varying vec3 mill;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\nfinish=uv;mill=position;')
  s.fragmentShader='varying vec2 finish;varying vec3 mill;\n'+s.fragmentShader
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=finish.x;')
   .replace('#include <roughnessmap_fragment>',`
    vec3 p=fract(mill*vec3(14.41,273.17,13.1)); p+=dot(p,p.zxy+31.3);
    float grain=fract((p.x+p.y)*p.z)-.5;
    float a=fwidth(mill.y)*244.;
    float lines=sin(mill.y*470.)*.016/(1.+a*a);
    float roughnessFactor=clamp(finish.y+grain*finish.y*.083+lines,.11,.75);
    diffuseColor.rgb*=1.+(grain*.075+lines)*finish.y;
   `)
 }
 const groups=new Map(),fine=[],obj=new T.Object3D(),cache=new Map()
 const shape=(name,make)=>{if(!cache.has(name))cache.set(name,make());return cache.get(name)}
 function add(g,geometry,m,p,r,s,extra=false){
  if(!groups.has(g))groups.set(g,[[],[]])
  obj.position.set(...p);obj.scale.set(...(s||[1,1,1]))
  if(r?.isQuaternion)obj.quaternion.copy(r);else obj.rotation.set(...(r||[0,0,0]))
  obj.updateMatrix()
  groups.get(g)[+extra].push([geometry,m,obj.matrix.clone()])
 }
 function pack(){
  const c=new T.Color(),norm=new T.Matrix3(),v=V()
  for(const [parent,parts] of groups)parts.forEach((chunk,index)=>{
   if(!chunk.length)return
   let n=0,k=0
   for(const [g] of chunk){n+=g.attributes.position.count;k+=g.index?.count??g.attributes.position.count}
   const p=new Float32Array(3*n),a=new Float32Array(3*n),color=new Float32Array(3*n),finish=new Float32Array(2*n)
   const idx=n>65535?new Uint32Array(k):new Uint16Array(k)
   let offset=0,j=0
   for(const [g,m,mat] of chunk){
    norm.getNormalMatrix(mat);c.setHex(m[0])
    const {position,normal}=g.attributes
    for(let i=0;i<position.count;i++){
     const at=offset+i
     v.fromBufferAttribute(position,i).applyMatrix4(mat).toArray(p,at*3)
     v.fromBufferAttribute(normal,i).applyNormalMatrix(norm).toArray(a,at*3)
     c.toArray(color,at*3);finish[2*at]=m[1];finish[2*at+1]=m[2]
    }
    if(g.index)for(const i of g.index.array)idx[j++]=offset+i
    else for(let i=0;i<position.count;i++)idx[j++]=offset+i
    offset+=position.count
   }
   const geometry=new T.BufferGeometry()
   for(const [name,data,width] of [['position',p,3],['normal',a,3],['color',color,3],['uv',finish,2]])geometry.setAttribute(name,new T.BufferAttribute(data,width))
   geometry.setIndex(new T.BufferAttribute(idx,1));geometry.computeBoundingSphere()
   const mesh=new T.Mesh(geometry,material);parent.add(mesh)
   if(index)fine.push(mesh)
  })
  groups.clear();cache.clear()
  return enabled=>{for(const mesh of fine)mesh.visible=enabled}
 }
 const box=(g,m,x,y,z,w,h,d,r,soft=false,extra=false)=>add(g,soft?shape('round',()=>new RoundedBoxGeometry(1,1,1,1,.09)):shape('box',()=>new T.BoxGeometry()),m,[x,y,z],r,[w,h,d],extra)
 function cylinder(g,m,x,y,z,r,h,rot,n=40,taper=1,extra=false){
  add(g,shape('c'+n+'-'+taper,()=>new T.CylinderGeometry(taper,1,1,n)),m,[x,y,z],rot,[r,h,r],extra)
 }
 function ring(g,m,x,y,z,r,d,rot=front,extra=false,n=48){
  const size=+(d/r).toFixed(4)
  add(g,shape('r'+size+'-'+n,()=>new T.TorusGeometry(1,size,7,n)),m,[x,y,z],rot,[r,r,r],extra)
 }
 function lathe(g,m,profile,x=0,y=0,z=0,rot=null,n=80,start=0,sweep=tau){
  const geometry=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n,start,sweep)
  add(g,geometry,m,[x,y,z],rot)
 }
 function tube(g,m,points,r,n=36,sides=12,extra=false){
  add(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,sides,false),m,[0,0,0],null,null,extra)
 }
 function plate(g,m,coords,z,d,b=.02,holes=[]){
  const section=new T.Shape(coords.map(([x,y])=>new T.Vector2(x,y)))
  for(const [x,y,r] of holes){const path=new T.Path();path.absarc(x,y,r,0,tau,false);section.holes.push(path)}
  const geometry=new T.ExtrudeGeometry(section,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:20})
  add(g,geometry,m,[0,0,z])
 }
 function bolt(g,x,y,z,r=.09,finish=satin){
  cylinder(g,iron,x,y,z,r*1.15,.019,front,20)
  cylinder(g,finish,x,y,z+r*.31,r,r*.57,front,6)
  cylinder(g,black,x,y,z+r*.603,r*.53,.004,front,6)
  cylinder(g,ink,x,y,z+r*.633,r*.41,.004,front,6,1,true)
 }
 return {pack,box,cylinder,ring,lathe,tube,plate,bolt}
}

export function engine(scene){
 const work=workshop(),body=part(scene,0,lift),casework=part(body),barrel=part(body),head=part(body),plug=part(head)
 const piston=part(body),rod=part(body),turn=part(body,0,axis),wheel=part(turn),nose=part(turn)
 const vents=[-1,1].map(s=>({s,port:part(head),valve:part(head,.47*s,top),spring:part(head,.47*s,2.56),cam:part(head,.47*s,3.118)}))
 const backdrop=studio(scene)
 housing(work,body,casework,barrel)
 const syncBelt=timing(work,body,turn,vents)
 drivetrain(work,piston,rod,turn,wheel,nose)
 valveTrain(work,head,plug,vents)
 const finish=work.pack(),animate=charge(body,head,vents)
 let spread=0,quality=-1
 return {step(frame,time,dt,instant,camera,level=2){
  const t=frame.t,s=engineState(t)
  const target=frame.mode===3?sat(frame.spread??1):0
  spread=instant?target:spread+(target-spread)*(1-Math.exp(-dt*13.3))
  if(Math.abs(spread-target)<.0001)spread=target
  if(quality!==level){finish(level!==0);quality=level}
  casework.position.set(2.65*spread,0,.09*spread)
  barrel.position.set(-2.64*spread,-.07*spread,0)
  head.position.y=1.015*spread;plug.position.y=.39*spread
  piston.position.y=s.piston
  turn.rotation.z=-s.angle
  wheel.position.z=-1.28*spread;nose.position.z=1.02*spread
  rod.position.set(s.x,s.pin,0)
  rod.rotation.z=Math.asin(s.x/s.length)
  for(const a of vents){
   const open=a.s<0?s.liftIn:s.liftOut
   a.valve.position.y=top-.213*open;a.spring.scale.y=1-.498*open
   a.cam.rotation.z=-s.angle/2+(a.s<0?pi*1.25:pi*2.75)
   a.port.position.x=a.s*.77*spread
  }
  syncBelt(spread)
  animate(s,t,time,level,spread)
  backdrop(spread)
 }}
}


function housing(w,body,casework,barrel){
 const {box,cylinder,plate,ring,bolt,lathe}=w
 const base=part(body,0,-lift)
 box(base,black,0,.077,0,4.25,.154,2.53,null,true)
 box(base,brushed,0,.153,0,4.14,.081,2.41,null,true)
 box(base,iron,0,.196,0,4.01,.034,2.27,null,true)
 for(const k of [-1,1]){
  for(const s of [-1,1]){
   cylinder(base,ink,k*1.39,.251,s*.51,.18,.108)
   cylinder(base,brushed,k*1.39,.318,s*.51,.157,.05)
   cylinder(base,satin,k*1.39,.422,s*.51,.109,.119,null,6)
   cylinder(base,black,k*1.39,.48,s*.51,.059,.006,null,6)
   cylinder(base,black,k*1.849,.214,s*.945,.072,.02,null,24)
   cylinder(base,polished,k*1.849,.223,s*.945,.042,.025,null,6)
  }
  const points=[[.477,-.09],[1.318,-.09],[1.321,-.324],[1.197,-.446],[1.195,-.98],[1.374,-1.17],[1.374,-2.052],[1.183,-2.309],[1.318,-2.61],[1.615,-2.62],[1.615,-2.744],[.82,-2.744],[.68,-2.572]]
  for(let j=0;j<=46;j++){
   const a=-.96+j*2.02/46
   points.push([cos(a)*1.027,axis+sin(a)*1.027])
  }
  const side=points.map(([x,y])=>[x*k,y])
  plate(casework,cast,side,-.316,.735,.027)
  plate(casework,brushed,side,.423,.031,.009)
  box(casework,iron,k*1.298,-2.695,.016,.62,.127,1.318,null,true)
  box(casework,iron,1.178*k,-.695,.457,.064,.79,.042,null,true)
  for(let j=0;j<6;j++)box(casework,black,1.239*k,-1.307-j*.106,.46,.174,.055,.023,null,true,true)
  for(const [x,y] of [[1.16,-.246],[.617,-.244],[1.191,-1.135],[1.205,-2.093],[.994,-2.438]])bolt(casework,x*k,y,.458,.078)
  for(let i=0;i<4;i++){
   const x=(.656+i*.114)*k
   box(casework,iron,x,-.407,.468,.038,.503,.044,[0,0,-.147*k],true)
  }
  box(casework,iron,k*.729,-2.767,.02,.663,.104,1.107,null,true)
 }
 box(casework,cast,0,-2.738,.06,1.742,.2,1.069,null,true)
 box(casework,iron,0,-2.722,.601,1.058,.109,.032,null,true)
 box(casework,iron,0,-1.403,-.963,2.308,2.524,.174,null,true)
 cylinder(casework,black,0,axis,-.896,1.061,.09,front,80)
 cylinder(casework,brushed,0,axis,-1.073,.821,.093,front,60)
 cylinder(casework,iron,0,axis,-1.138,.761,.11,front,60)
 ring(casework,satin,0,axis,-1.202,.518,.024,[0,0,0])
 for(let i=0;i<12;i++){
  const a=tau*i/12
  cylinder(casework,brushed,.665*sin(a),axis+.665*cos(a),-1.218,.067,.06,front,6)
  cylinder(casework,black,.665*sin(a),axis+.665*cos(a),-1.251,.037,.013,front,6)
 }
 for(const s of [-1,1]){
  box(casework,cast,s*1.092,-1.101,-.659,.167,1.893,.704,null,true)
  for(let j=0;j<5;j++)box(casework,brushed,s*1.159,-.396-j*.141,-.669,.078,.057,.591,null,true)
  box(casework,iron,s*.62,-.326,-.685,1.074,.418,.56,null,true)
 }
 ring(casework,brushed,0,axis,-.853,1.024,.048,[0,0,0])
 // The front sector is physically removed from the barrel. A continuous
 // dark bore and bright machined lands remain visible when orbiting.
 const arc=1.305
 function shell(m,r,R,y,Y){
  lathe(barrel,m,[[r,y],[R-.009,y],[R,y+.01],[R,Y-.01],[R-.009,Y],[r,Y],[r,y]],0,0,0,null,54,arc,tau-2*arc)
  for(const s of [-1,1]){
   const mid=(R+r)/2
   box(barrel,m,s*sin(arc)*mid,(y+Y)/2,cos(arc)*mid,R-r,Y-y,.012,[0,s*(arc-pi/2),0])
  }
 }
 shell(iron,.915,1.045,-.077,top)
 shell(satin,.919,1.247,-.092,.03)
 shell(brushed,.918,1.229,1.804,top-.016)
 shell(cut,.918,1.225,top-.015,top)
 for(let i=0;i<13;i++)shell(i===0||i===12?brushed:cast,1.043,1.227-(i%3)*.018,.084+i*.133,.135+i*.133)
 for(const k of [-1,1]){
  const ang=k*arc
  box(barrel,cut,sin(ang)*.975,.93,cos(ang)*.975+.014,.068,1.813,.014,[0,k*(arc-pi/2),0])
  cylinder(barrel,polished,k*1.13,.95,.358,.04,2.063,null,20)
  for(const y of [-.024,1.854]){
   cylinder(barrel,iron,k*1.13,y,.358,.099,.123,null,24)
   cylinder(barrel,brass,k*1.13,y+.069,.358,.088,.096,null,6)
   cylinder(barrel,brushed,k*1.13,y+.123,.358,.04,.031,null,16)
  }
 }
}

function drivetrain(w,piston,rod,turn,wheel,nose){
 const {cylinder,ring,box,plate,bolt,lathe}=w
 // Hollow piston skirt, turned crown and distinct compression / oil rings.
 lathe(piston,brushed,[[.764,-.43],[.864,-.43],[.883,-.411],[.888,.112],[.88,.116],[.88,.321],[.9,.322],[.9,.373],[.884,.39],[.731,.39],[.706,.369],[.12,.369],[0,.369],[0,.278],[.748,.278],[.764,.264],[.764,-.43]],0,0,0,null,90)
 for(const y of [.129,.211,.291]){
  cylinder(piston,black,0,y,0,.899,.051,null,82)
  cylinder(piston,y===.129?bronze:polished,0,y,0,.902,.018,null,82)
  ring(piston,polished,0,y-.014,0,.901,.003,front,true,84)
 }
 for(let i=0;i<36;i++){
  const a=tau*i/36
  cylinder(piston,black,.887*sin(a),.062,.887*cos(a),.015,.014,[pi/2,a,0,'YXZ'],8,1,true)
 }
 cylinder(piston,polished,0,0,0,.166,1.806,front,48)
 for(const k of [-1,1]){
  cylinder(piston,iron,0,0,k*.903,.138,.019,front)
  cylinder(piston,ink,0,0,k*.916,.102,.011,front)
  ring(piston,brass,0,0,k*.925,.127,.011,[0,0,0])
  ring(piston,satin,0,0,k*.915,.16,.007,[0,0,0])
 }
 const H=engineState(0).length
 const profile=[[.228,.056],[.227,.199],[.135,.352],[.112,H-.371],[.155,H-.165],[.142,H+.037]]
 plate(rod,satin,[...profile,...profile.slice().reverse().map(([x,y])=>[-x,y])],-.103,.206,.017)
 const rib=[[.119,.291],[.082,.364],[.056,H-.445],[.087,H-.246],[-.087,H-.246],[-.056,H-.445],[-.082,.364],[-.119,.291]]
 for(const s of [-1,1]){
  plate(rod,iron,rib,.117*s-.005,.01,.009)
  plate(rod,cast,rib.map(([x,y])=>[x*.71,y]),.131*s-.002,.004,.004)
  box(rod,brushed,.235*s,.041,0,.104,.146,.218,null,true)
  cylinder(rod,iron,.243*s,.046,0,.039,.327,null,12)
  cylinder(rod,brass,.243*s,.184,0,.066,.052,null,6)
  cylinder(rod,brushed,.243*s,-.11,0,.065,.062,null,6)
 }
 for(const [y,r] of [[0,.273],[H,.19]]){
  cylinder(rod,brushed,0,y,0,r,.292,front,56)
  ring(rod,polished,0,y,.143,r-.018,.017,[0,0,0])
  cylinder(rod,brass,0,y,0,r*.78,.306,front,48)
 }
 // Crankshaft, webs and counterweights. The open front lets the small end
 // and the crankpin remain visible at top and bottom dead centre.
 const counter=[[.134,.813],[.201,.702],[.171,.302],[.281,-.036],[.574,-.231],[.651,-.47]]
 for(let i=0;i<=24;i++){
  const a=.744+1.654*i/24
  counter.push([.811*cos(a),-.811*sin(a)])
 }
 counter.push(...counter.slice(0,6).reverse().map(([x,y])=>[-x,y]))
 for(const k of [-1,1]){
  const z=.264*k
  plate(turn,iron,counter,z-.081,.162,.027,[[-.388,-.411,.076],[.388,-.411,.076]])
  for(const s of [-1,1])bolt(turn,.343*s,-.596,.375*k,.058,brushed)
 }
 cylinder(turn,polished,0,stroke,0,.144,.836,front,52)
 cylinder(turn,copper,0,stroke,.401,.168,.039,front)
 cylinder(turn,iron,0,stroke,.431,.139,.021,front)
 bolt(turn,0,stroke,.444,.103)
 cylinder(turn,satin,0,0,-.546,.169,.393,front)
 cylinder(turn,satin,0,0,.47,.174,.217,front)
 cylinder(nose,brushed,0,0,.554,.305,.243,front,64)
 ring(nose,polished,0,0,.661,.29,.019,[0,0,0])
 cylinder(nose,bronze,0,0,.678,.246,.062,front)
 cylinder(nose,iron,0,0,.738,.176,.096,front,6)
 cylinder(nose,satin,0,0,.793,.108,.025,front,32)
 cylinder(nose,black,0,0,.807,.071,.012,front,6)
 lathe(wheel,satin,[[.751,-.103],[.912,-.103],[.935,-.086],[.935,.082],[.918,.105],[.751,.105],[.751,-.103]],0,0,-.574,front,90)
 ring(wheel,brass,0,0,-.466,.861,.012,[0,0,0])
 ring(wheel,black,0,0,-.462,.781,.022,[0,0,0])
 cylinder(wheel,brushed,0,0,-.574,.29,.264,front)
 for(let j=0;j<84;j++){
  const a=tau*j/84
  box(wheel,brushed,.948*sin(a),.948*cos(a),-.574,.041,.054,.17,[0,0,-a])
  if(!(j%7)){
   box(wheel,cast,.505*sin(a),.505*cos(a),-.574,.138,.531,.112,[0,0,-a],true)
   cylinder(wheel,black,.816*sin(a),.816*cos(a),-.466,.021,.009,front,12)
  }
 }
}


function valveTrain(w,head,plug,vents){
 const {box,plate,bolt,cylinder,ring,tube,lathe}=w
 // The head is cut along the valve centres, showing both seats and ducts.
 box(head,cast,0,2.256,-.713,2.51,.658,.783,null,true)
 box(head,iron,0,2.562,-.558,2.68,.086,.967,null,true)
 box(head,cast,0,2.152,-.045,.388,.441,.303,null,true)
 for(const a of vents){
  const {s,port,valve,spring,cam}=a,col=s<0?intake:cut
  const x=.47*s
  const shape=[[.729,top+.011],[1.251,top+.011],[1.251,2.102],[.863,2.103],[.754,2.054]]
  plate(head,brushed,shape.map(([u,y])=>[s*u,y]),-.372,.539,.012)
  box(head,brushed,s*.941,2.563,.012,.662,.109,.286,null,true)
  box(head,col,s*.994,2.097,.178,.516,.026,.018)
  box(head,col,s*.991,2.508,.156,.566,.021,.02)
  bolt(head,.951*s,1.998,.173,.062)
  bolt(head,1.132*s,1.998,.173,.062)
  box(head,iron,x,2.546,-.037,.268,.133,.346,null,true)
  cylinder(head,brass,x,2.528,0,.089,.313,null,32)
  cylinder(head,iron,x,2.66,0,.15,.074)
  ring(head,polished,x,2.681,0,.147,.018)
  lathe(valve,polished,[[0,-.041],[.217,-.041],[.238,-.021],[.238,.006],[.219,.017],[.135,.031],[.093,.05],[.07,.081],[.052,.126],[.048,.19],[.048,1.023],[0,1.023]],0,0,0,null,48)
  cylinder(valve,black,0,-.038,0,.187,.014)
  ring(valve,bronze,0,-.043,0,.178,.009)
  cylinder(valve,iron,0,1.021,0,.198,.069)
  cylinder(valve,satin,0,1.054,0,.205,.024)
  // Spring bottom stays seated. The retainer moves with the valve stem.
  const helix=Array.from({length:127},(_,j)=>{
   const t=j/126,r=.142,phi=t*tau*6.75
   return [r*cos(phi),.386*t,r*sin(phi)]
  })
  tube(spring,brass,helix,.022,132,8)
  // Visible camshaft and front bearing caps.
  cylinder(head,iron,x,3.118,-.622,.094,1.458,front,36)
  box(head,iron,x,2.919,-.573,.321,.69,.296,null,true)
  cylinder(head,brushed,x,3.118,-.56,.194,.343,front,42)
  const lobe=[]
  for(let i=0;i<64;i++){
   const q=i*tau/64,r=.137+.213*Math.max(0,cos(q))**6
   lobe.push([r*sin(q),r*cos(q)])
  }
  plate(cam,brushed,lobe,-.096,.192,.009)
  cylinder(cam,black,0,0,.115,.103,.022,front)
  bolt(cam,0,0,.126,.072,polished)
  box(cam,brass,0,.232,.111,.039,.113,.009,null,true)
  // Branch pipes, swaged stainless collars and intake bell / exhaust header.
  const path=[[1.275,2.31,0],[1.612,2.31,0],[1.897,2.289,-.028],[2.13,s>0?2.131:2.326,-.165],[2.229,s>0?1.892:2.339,-.447],[2.26,s>0?1.348:2.34,-.846]].map(([u,y,z])=>[s*u,y,z])
  tube(port,s<0?intake:copper,path,.202,49,32)
  for(const [j,y] of [[1.311,.28],[1.404,.229],[1.484,.227],[1.581,.222],[1.794,.207]]){
   cylinder(port,j===1.404?col:j===1.581?black:satin,s*j,2.31,0,y,j===1.301?.126:.063,side,48)
  }
  cylinder(port,iron,s*1.241,2.31,0,.225,.036,side)
  cylinder(port,ink,s*1.215,2.31,0,.177,.032,side)
  ring(port,brushed,s*1.196,2.31,0,.19,.013,[0,pi/2,0])
  box(head,black,x+.42*s,2.304,-.268,.731,.441,.149,null,true)
  box(head,iron,x+.092*s,2.186,-.26,.456,.534,.137,null,true)
  ring(head,bronze,x,1.932,-.004,.23,.016,front)
  for(const k of [-1,1]){
   box(port,brushed,s*1.303,2.31+k*.26,0,.105,.145,.175,null,true)
   cylinder(port,iron,s*1.365,2.31+k*.287,0,.065,.076,side,6)
  }
  if(s<0){
   cylinder(port,black,-2.26,2.34,-.92,.308,.473,front,48)
   for(let j=0;j<12;j++)ring(port,brushed,-2.26,2.34,-.715-.038*j,.302,.012,[0,0,0],true,32)
   for(const z of [-.7,-1.137])cylinder(port,iron,-2.26,2.34,z,.343,.063,front,40)
  }else{
   cylinder(port,iron,2.26,1.16,-.882,.256,.535,[.221,0,0],42)
   for(let i=0;i<6;i++)cylinder(port,i%2?bronze:brushed,2.26,.943+.078*i,-.932+.017*i,.263,.029,[.221,0,0],40)
  }
 }
 cylinder(plug,bronze,0,2.185,0,.132,.551,null,32)
 for(let j=0;j<13;j++)ring(plug,satin,0,1.945+j*.037,0,.133,.009,front,false,25)
 cylinder(plug,brass,0,2.501,0,.207,.148,null,6)
 cylinder(plug,satin,0,2.581,0,.157,.052)
 cylinder(plug,ceramic,0,2.833,0,.106,.495)
 for(let j=0;j<6;j++)ring(plug,ceramic,0,2.69+j*.052,0,.107,.02,front,false,32)
 cylinder(plug,iron,0,3.086,0,.105,.11)
 cylinder(plug,brass,0,3.148,0,.073,.092)
 cylinder(plug,ceramic,0,1.877,0,.075,.104)
 cylinder(plug,iron,0,1.814,0,.028,.057)
 tube(plug,satin,[[.114,1.929,0],[.115,1.821,0],[.096,1.757,0],[.001,1.75,0]],.018,15,8)
}


function charge(body,head,vents){
 const u={clock:{value:0},floorY:{value:0},burn:{value:.5},stage:{value:0},detail:{value:2},fade:{value:1}}
 // Short, bounded ray marches through the *actual* bore. The envelope follows
 // the piston and front of the flame. Colours illustrate the cycle, not a
 // numerical combustion or temperature model.
 const material=new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`
   varying vec3 point;
   uniform float floorY;
   void main(){
    point=position;
    point.y=mix(floorY,1.919,position.y+.5);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
   }`,
  fragmentShader:`
   varying vec3 point;
   uniform float clock,floorY,burn,stage,detail,fade;
   float hash(vec3 p){
    p=fract(p*vec3(.113,.121,.097));p+=dot(p,p.yzx+24.34);
    return fract((p.x+p.y)*p.z);
   }
   float noise(vec3 p){
    vec3 i=floor(p),w=fract(p);
    w=w*w*(3.-2.*w);
    vec2 d=vec2(0.,1.);
    return mix(mix(mix(hash(i),hash(i+d.yxx),w.x),mix(hash(i+d.xyx),hash(i+d.yyx),w.x),w.y),
               mix(mix(hash(i+d.xxy),hash(i+d.yxy),w.x),mix(hash(i+d.xyy),hash(i+1.),w.x),w.y),w.z);
   }
   void main(){
    vec3 dir=normalize(point+vec3(0.,3.1,0.)-cameraPosition);
    float a=max(.0001,dot(dir.xz,dir.xz)),b=dot(point.xz,dir.xz);
    float c=dot(point.xz,point.xz)-.8172;
    float end=(-b+sqrt(max(0.,b*b-a*c)))/a;
    if(abs(dir.y)>.0001)end=min(end,((dir.y>0.?1.919:floorY)-point.y)/dir.y);
    if(end<.0001)discard;
    float n=detail<.5?5.:detail<1.5?9.:13.;
    float ds=end/n,offset=hash(vec3(floor(gl_FragCoord.xy),.51));
    vec3 light=vec3(0.);
    float fog=0.;
    for(int j=0;j<13;j++){
     if(float(j)>=n)break;
     vec3 p=point+dir*(float(j)+offset)*ds;
     vec3 swirl=p*3.2;
     swirl.x+=.32*sin(swirl.y*2.1+clock*1.32)+clock*.39;
     swirl.y-=clock*(stage==2.?.95:.52);
     float m=noise(swirl);
     if(detail>.5)m=.67*m+.33*noise(swirl*2.87+m);
     if(detail>1.5)m=.84*m+.16*noise(swirl*6.67+clock*.52);
     float side=length(p.xz);
     float edge=smoothstep(.695,.911,side);
     float dist=length((p-vec3(0.,1.782,0.))*vec3(1.,.82,1.));
     float hot=(burn-.489)*11.8;
     float front=hot-dist+(m-.53)*1.1;
     float flame=smoothstep(-.117,.174,front)*smoothstep(.497,.518,burn)*(1.-smoothstep(.592,.755,burn));
     float concentration=.037+.359*smoothstep(.24,.51,burn)*(1.-smoothstep(.532,.77,burn));
     vec3 gas=mix(vec3(.026,.47,1.09),vec3(.101,.873,1.57),m);
     if(stage==3.)gas=vec3(.735,.493,.298);
     float density=concentration+.091+1.064*pow(m,4.)+edge*.048;
     vec3 fire=mix(vec3(.779,.014,.001),vec3(3.644,.533,.003),smoothstep(.391,.73,m));
     fire+=vec3(4.,2.216,.101)*smoothstep(.681,.9,m);
     fire+=vec3(3.1,.539,.057)*exp(-dist*dist*4.49);
     fire+=vec3(.44,.138,.014)*exp(-82.*front*front);
     fire*=1.-edge*.55;
     density+=flame*(.449+1.43*m);
     vec3 color=mix(gas,fire,flame);
     float zap=smoothstep(.487,.494,burn)*(1.-smoothstep(.504,.514,burn));
     color+=vec3(2.,14.,41.)*zap*exp(-dist*dist*49.);
     float absorb=1.-exp(-density*ds);
     light+=(1.-fog)*absorb*color;
     fog+=(1.-fog)*absorb;
    }
    gl_FragColor=vec4(light/max(.0001,fog),fog*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const chamber=new T.Mesh(new T.CylinderGeometry(.904,.904,1,64),material)
 chamber.frustumCulled=false;chamber.renderOrder=2;body.add(chamber)
 const flash=new T.PointLight(0xff6c15,1,3.02,1.53)
 flash.position.set(0,1.689,.275);body.add(flash)
 const spark=new T.Mesh(new T.IcosahedronGeometry(.063,2),new T.MeshBasicMaterial({color:0xfff9cc,toneMapped:false}))
 spark.position.set(0,1.769,.001);head.add(spark)
 const particles=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshBasicMaterial({toneMapped:false}),72)
 particles.frustumCulled=false;particles.renderOrder=1;body.add(particles)
 const dummy=new T.Object3D(),tint=new T.Color()
 for(const a of vents){
  const s=a.s,points=[[1.343,2.312,0],[.945,2.308,0],[.718,2.239,.005],[.613,2.091,.027],[.592,1.922,.056],[.551,1.843,.222],[.421,1.693,.437],[.163,1.451,.632]]
  a.track=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(s*x,y,z)))
 }
 const d=V(),v=V(),forward=V(0,0,1)
 return (s,t,time,level,spread)=>{
  u.clock.value=time+t*1.6;u.burn.value=t;u.stage.value=s.stage;u.detail.value=level
  u.floorY.value=s.piston+.391;u.fade.value=1-smooth(spread*2)
  chamber.visible=u.fade.value>.002
  const firing=smooth((t-.488)/.03)*(1-smooth((t-.61)/.14))*u.fade.value
  const ignition=smooth((t-.489)/.006)*(1-smooth((t-.506)/.016))*u.fade.value
  flash.color.setHex(ignition>.33?0x77ccff:0xff6113)
  flash.intensity=ignition*.49+firing*(1.84+.32*sin(time*26))
  spark.visible=ignition>.002;spark.scale.setScalar(ignition*(1+.27*sin(49*time)))
  const open=s.liftIn+s.liftOut
  particles.visible=open>.04&&spread<.19
  if(!particles.visible)return
  const flow=s.stage===0?0:1,track=vents[flow].track,count=24+24*level
  particles.count=count
  for(let i=0;i<count;i++){
   const phase=(time*.62+i*.61803399+t*6)%1,q=flow?1-phase:phase
   track.getPointAt(q,v);track.getTangentAt(q,d)
   const r=.084*(.43+.57*Math.abs(sin(i*1.139)))
   v.z+=r*cos(i*7.81);v.x+=r*d.y*sin(i*2.19);v.y-=r*d.x*sin(i*2.19)
   const scale=.0059*(.45+sin(i*7.71)**2)*smooth(open*3)*smooth((v.y-s.piston-.416)*8)*smooth(phase*9)*smooth((1-phase)*7)
   dummy.position.copy(v);dummy.quaternion.setFromUnitVectors(forward,d)
   dummy.scale.set(scale,scale,scale*5.46);dummy.updateMatrix()
   particles.setMatrixAt(i,dummy.matrix)
   particles.setColorAt(i,tint.setHex(flow?i%4?0xff7825:0xffc95d:i%4?0x1eccff:0x8af8ff))
  }
  particles.instanceMatrix.needsUpdate=true;particles.instanceColor.needsUpdate=true
 }
}

function studio(scene){
 scene.environmentIntensity=.977;scene.environmentRotation.y=-.685
 const lamp=(tone,intensity,x,y,z)=>{
  const light=new T.DirectionalLight(tone,intensity);light.position.set(x,y,z);scene.add(light)
 }
 lamp(0xffefdc,2.359,-3,6,5)
 lamp(0x99cfff,3.201,4,2,-5)
 lamp(0xc3eaff,.677,5,1,4)
 scene.add(new T.HemisphereLight(0xeef8ff,0x8092b2,.72))
 // Seamless studio cyclorama, with separate contact shadows for the floating
 // housing and cooling jacket as they are pulled away in the exploded view.
 const spread={value:0}
 const background=new T.Mesh(new T.SphereGeometry(182,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{spread},
  vertexShader:`
   varying vec3 world;
   void main(){
    world=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 world;
   uniform float spread;
   void main(){
    vec3 dir=normalize(world-cameraPosition);
    vec3 color=mix(vec3(.117,.196,.304),vec3(.75,.842,.949),1.-smoothstep(-.137,.254,dir.y));
    float soft=exp(-3.*dot(dir+vec3(.47,-.141,.75),dir+vec3(.47,-.141,.75)));
    color+=vec3(.207,.194,.171)*soft;
    if(dir.y<-.0001){
     vec2 floorP=cameraPosition.xz-dir.xz*(cameraPosition.y/dir.y);
     float d=length(floorP);
     float s=dot(floorP*vec2(.342,.641),floorP*vec2(.342,.641));
     float shadow=exp(-s*.454)*.246+exp(-s*1.751)*.345;
     vec2 rect=max(abs(floorP)-vec2(2.009,1.182),0.);
     shadow+=exp(-length(rect)*6.)*.296;
     shadow+=spread*.234*exp(-length(floorP-vec2(spread*2.65,0.)));
     shadow+=spread*.173*exp(-length(floorP+vec2(spread*2.65,0.))*.806);
     vec3 ground=mix(vec3(.204,.293,.397),vec3(.735,.848,.981),smoothstep(.15,14.,d));
     ground*=1.-shadow;
     color=mix(ground,color,smoothstep(22.,72.,d));
    }
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 background.renderOrder=-3;scene.add(background)
 return value=>{spread.value=value}
}


function timing(w,body,turn,vents){
 const {box,tube,ring,cylinder}=w,frame=part(body),gears=[]
 const drive=part(turn),z=-1.439
 for(const [owner,r,n] of [[drive,.186,16],...vents.map(a=>[a.cam,.372,32])]){
  const center=part(owner,0,0,z)
  gears.push(center)
  cylinder(center,brushed,0,0,.368,.089,.809,front,24)
  cylinder(center,cast,0,0,0,r*.967,.097,front,n*2)
  ring(center,satin,0,0,-.049,r*.913,.016,[0,0,0])
  cylinder(center,iron,0,0,-.061,r*.801,.032,front,n*2)
  cylinder(center,brass,0,0,-.09,r*.446,.056,front,n)
  cylinder(center,brushed,0,0,-.131,r*.318,.061,front,6)
  cylinder(center,black,0,0,-.161,r*.136,.009,front,6)
  for(let j=0;j<n;j++){
   const a=j*tau/n,x=sin(a),y=cos(a)
   box(center,j===0?brass:satin,x*r,y*r,0,.035,.047,.119,[0,0,-a])
   if(n>16&&j%4===0)box(center,brushed,x*r*.589,y*r*.589,-.088,.085,r*.41,.04,[0,0,-a],true)
  }
 }
 const belt=[]
 for(let j=0;j<=27;j++){
  const a=pi*.458+pi*1.084*j/27
  belt.push([.222*sin(a),axis+.222*cos(a),z])
 }
 for(let i=-1;i<=1;i+=2){
  for(let j=0;j<=20;j++){
   const a=pi*(i<0?-.458:0)+pi*.458*j/20
   belt.push([i*.47+.407*sin(a),3.118+.407*cos(a),z])
  }
 }
 belt.push(belt[0])
 for(let j=1;j<belt.length;j++){
  const [x1,y1]=belt[j-1],[x2,y2]=belt[j],h=Math.hypot(x2-x1,y2-y1)
  const a=Math.atan2(x1-x2,y2-y1)
  box(frame,black,(x1+x2)/2,(y1+y2)/2,z,.04,h+.003,.154,[0,0,a])
 }
 for(const x of [-1,1]){
  tube(frame,brushed,[[.51*x,-.154,-1],[.815*x,.184,-1.251],[1.09*x,1.742,-1.018],[.846*x,2.175,-1]],.047,20,10)
 }
 return value=>{
  frame.visible=value<.01
  // Complete rear stacks travel away from the crank and cylinder head.
  for(let i=0;i<gears.length;i++)gears[i].position.z=z-(i?1.034:1.91)*value
 }
}

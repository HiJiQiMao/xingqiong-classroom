import {T,C,PI,sin,cos,abs,min,clamp,linePoints,put} from './kit.js'
import {surface} from './landscape.js'
import {rough,terrain,vegetation,randomSource,lerp,cloud,droplets} from './atlas.js'
import {dragPath} from './path-drag.js'
import {shoreLevel,meanderState} from './geography.js'

// Top-down heights use centimetres in the coastal section. The vertical axis is
// exaggerated relative to the footprint, with a common datum at every landmark.
const height=cm=>(cm-160)*.0137
export function groundLine(x){
 if(x< -3.2)return 28+8*(x+4)
 if(x< -1.4)return lerp(34.4,110,(x+3.2)/1.8)
 if(x<-.42)return 110
 if(x<.47)return lerp(110,170,(x+.42)/.89)
 if(x<1.79)return 170
 if(x<2.78)return lerp(170,246,(x-1.79)/.99)
 return 246
}
export function shoreX(level){
 if(level<110)return lerp(-3.2,-1.4,(level-34.4)/75.6)
 if(level<170)return lerp(-.42,.47,(level-110)/60)
 return lerp(1.79,2.78,(level-170)/76)
}
function cottage(l,at,scale=1,angle=0){
 const home=l.group(at),stucco=l.mat(0xfff1d4,.04,.65),tile=l.mat(0xbf481d,.04,.43),trim=l.mat(0xf1f7fe,.29,.36)
 home.scale.setScalar(scale);home.rotation.y=angle
 l.box([0,.243,0],[.615,.489,.533],stucco,home,.012)
 const attic=l.cylinder([0,.468,-.266],[0,.468,.266],.329,stucco,home,3);attic.scale.x=.354;attic.scale.z=.204
 for(const side of [-1,1]){
  const eave=l.box([side*.182,.55,0],[.433,.052,.686],tile,home,.008);eave.rotation.z=-side*.538
  const x=side*.183
  l.box([x,.276,.267],[.129,.182,.019],trim,home)
  l.box([x,.276,.281],[.104,.153,.018],l.enamel(0x26637b),home)
  l.box([x,.276,.293],[.014,.15,.012],trim,home)
 }
 l.box([0,.148,.273],[.121,.29,.03],l.mat(0x685442,.081,.65),home)
 l.box([.2,.643,-.135],[.069,.25,.073],tile,home)
 return home
}
function glints(l,group,n,seed=7773){
 const rand=randomSource(seed),shine=l.keep(new T.InstancedMesh(new T.PlaneGeometry(),l.light(0xc5fdff,.63),n))
 group.add(shine);shine.frustumCulled=false
 const obj=new T.Object3D(),sites=Array.from({length:n},()=>[rand(),rand(),.058+.23*rand(),.005+.014*rand(),rand()])
 return (fn,time=0)=>{
  for(let j=0;j<n;j++){
   const [u,v,w,h,q]=sites[j],pt=fn(u,v,q)
   obj.position.set(pt[0],pt[1],pt[2]);obj.rotation.set(-PI*.5,0,pt[3]||0)
   obj.scale.set(w*(.71+.29*cos(time*1.62+q*210)),h,1);obj.updateMatrix();shine.setMatrixAt(j,obj.matrix)
  }
  shine.instanceMatrix.needsUpdate=true
 }
}
export function coastalRisk(l){
 const depth=4.23,front=depth/2,rng=randomSource(331),sea=l.group(),hw=height(110),homeY=height(170),deck=height(280)
 const land=(x,z)=>height(groundLine(x))+.135*rough(x,z)*clamp((-z-.46)/1.2)*clamp((x-1.8)*1.7)+.058*rough(x,z)*clamp(-x-1.4)
 const tint=(x,z,y,c)=>c.setHex(x<-1.22?0xf2d99d:x<-.4?0xadb771:x<.47?0x969673:x<1.79?0x8bc657:x<2.78?0x777c70:y>1.24?0x638454:0x97bb61)
 terrain(l,land,tint,{width:8,depth,n:167,m:58,base:-2.15})
 const sites=[]
 for(let i=0;i<225;i++){
  const x=-.21+4.11*rng(),z=(rng()-.5)*4.16
  if(x<1.84&&z>-.45||x>2.55&&z>-.37||x<.63&&z>-.2)continue
  sites.push([x,land(x,z)-.044,z,.26+rng()*.55,x>2])
 }
 vegetation(l,sites)
 const road=l.group([-.919,hw,0]);l.box([0,-.023,0],[.854,.069,depth+.032],l.mat(0x424f62,.119,.601),road)
 for(let j=0;j<14;j++)l.box([0,.014,-1.97+j*.301],[.027,.009,.129],C.pearl,road)
 for(const sign of [-1,1])l.box([.352*sign,.009,0],[.021,.009,depth],C.pearl,road)
 const houses=l.group();for(let j=0;j<3;j++)houses.add(cottage(l,[.99+(j%2)*.242,homeY,.094+.775*j],.913,-.09-.21*j))
 const lookout=l.group([3.31,deck,.782]),wood=l.mat(0x8c5229,.07,.51)
 for(const x of [-.49,.49])for(const z of [-.43,.43])l.cylinder([x,-.56,z],[x,.327,z],.034,wood,lookout,10)
 for(let j=0;j<8;j++)l.box([0,-.032,-.501+.143*j],[1.196,.068,.134],wood,lookout,.003)
 for(const z of [-.43,.43])l.cylinder([-.51,.286,z],[.51,.286,z],.021,wood,lookout,9)
 for(const x of [-.49,.49])l.cylinder([x,.286,-.46],[x,.286,.46],.021,wood,lookout,9)
 l.handle(road,.3,'水面刚到达道路');l.handle(houses,.9,'水面刚到达住宅地基');l.handle(lookout,1,'查看最高水位下的观景台')
 const water=l.mat(0x048fc1,.14,.173,{transparent:true,opacity:.71,depthWrite:false,side:T.DoubleSide})
 const sheet=surface(l,81,49,water,sea),side=l.mat(0x077ebc,.11,.24,{transparent:true,opacity:.69,depthWrite:false,side:T.DoubleSide})
 const faces=[-1,1].map(sign=>({sign,wall:surface(l,109,1,side,sea)})),cap=surface(l,44,1,side,sea)
 let last=-1
 sheet.set((u,v)=>[u,.0028*sin(28*u+v*14)+.00176*sin(73*u-v*29.4)+.0031*cos(u*117+v*79),depth*(v-.5)])
 const glint=glints(l,l.root,123),dial=l.group([-3.42,0,1.82]),tip=l.group([0,0,0],dial)
 l.cylinder([0,-1.78,0],[0,.581,0],.043,l.brushed(),dial)
 for(let j=0;j<=10;j++)l.cylinder([0,height(80+j*10),0],[j%5?.091:.177,height(80+j*10),0],.012,l.enamel(0x145497),dial,8)
 l.cylinder([0,-.077,0],[0,.077,0],.138,l.enamel(C.yellow),tip);l.hoop([0,.014,0],.144,.019,l.light(0xffffff),tip,'y')
 const sensor=l.callout([.03,.018,0],'',C.blue,tip,[-.09,.714])
 const route=v=>[-3.42,height(80+v*100),1.82]
 dragPath(l,tip,'上下拖动橙色水位标',route);dragPath(l,sea,'上提或下压海面，改变背景海平面',route)
 const beacons=[[-.92,110,1.76,'道路'],[.652,170,1.85,'住宅'],[3.21,280,1.11,'观景台']].map(([x,alt,z,label],j)=>{
  const low=l.marker([x,height(alt)+.043,z],.062,0x00aa72),high=l.marker([x,height(alt)+.043,z],.069,0xf14e19)
  const note=l.callout([x,height(alt)+.043,z],label,0x10885a,l.root,[[.11,-.65],[.48,-.716],[.66,.534]][j]);return {alt,low,high,note,label}
 })
 const storm=cloud(l,-2.34,1.17,-.845,1.11),rain=droplets(l,97,(j,v)=>[-3.31+1.93*(j*.618%1),lerp(.94,tip.position.y+.07,v),-1.13+.735*(j*.362%1),.076])
 l.handle(storm,0,'回到初始背景海平面')
 return {pose:[-.326,.311,1],size:[10.11,6.535],center:[0,-.18,0],update(t,time=0){
  const state=shoreLevel(t),y=height(state.level),edge=shoreX(state.level)
  sea.position.set(-4,y+.021,0);sea.scale.set(4+edge,2.14+y,1)
  if(state.level!==last){
   last=state.level
   const bed=(x,z,v)=>v?0:Math.min(0,(land(x,z)-y-.022)/(2.14+y))
   for(const {sign,wall}of faces)wall.set((u,v)=>[u,bed(-4+u*(4+edge),sign*front,v),sign*(front+.005)])
   cap.set((u,v)=>[0,bed(-4,depth*(u-.5),v),depth*(u-.5)])
  }
  glint((u,v)=>[-3.89+(3.73+edge)*u,y+.047,3.98*(v-.5),.09],time)
  tip.position.y=y;rain(time);sensor.text='水位 '+(state.level/100).toFixed(2)+' m'
  for(const {alt,note,high,low,label}of beacons){
   const hit=state.level>=alt
   high.visible=hit;low.visible=!hit;note.color=hit?0xca3706:0x08745d;note.text=`${label} ${(alt/100).toFixed(2)} m${hit?' · 已达':''}`
  }
  return `背景上升 ${(state.rise/100).toFixed(2)} m · ${sensor.text} · ${state.warning}`
 }}
}

// One cross-section per x coordinate. The outer bank cuts down sharply and
// the inner bank develops a gently sloping point bar below the moving channel.
export function meander(l){
 const W=8.06,D=5.28,x0=W*.5,base=-1.202,rng=randomSource(203),bedColor=new T.Color(),streamColor=new T.Color()
 const nx=144,nz=90,cells=(nx+1)*(nz+1),raster=new Float32Array(cells),texture=new Float32Array(cells)
 const pigment=new T.BufferAttribute(new Float32Array(3*cells),3)
 const soil=surface(l,nx,nz,l.mat(0xffffff,.015,.777,{side:T.DoubleSide,vertexColors:true,envMapIntensity:.45}))
 soil.mesh.geometry.setAttribute('color',pigment)
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const p=j*(nx+1)+i;raster[p]=rough((i/nx-.5)*W,(j/nz-.5)*D);texture[p]=.62+.23*rng()
 }
 const trails=Array.from({length:3},(_,j)=>l.line(133,j===1?0xffffff:0xc7fff7,undefined,j!==1,.79))
 const sides=[]
 for(let k=0;k<4;k++)for(let j=0;j<3;j++){
  const col=[0xbd965a,0x986340,0x695042][j]
  sides.push({k,j,shape:surface(l,k%2?nz:nx,1,col)})
 }
 l.box([0,base-.012,0],[W+.024,.121,D+.024],l.brushed(0x47586f),l.root,.036);l.disk([0,base-.075,0],[5.5,4.7],.74)
 const water=l.mat(0x0a91ba,.08,.195,{side:T.DoubleSide,transparent:true,opacity:.83,depthWrite:false})
 const sheet=surface(l,121,24,water),ends=[-1,1].map(sign=>({sign,mesh:surface(l,56,1,water)}))
 const gleam=glints(l,l.root,161,188)
 const sites=[]
 for(let j=0;j<190;j++){
  const x=(rng()-.5)*(W-.17),z=(rng()>.5?1:-1)*(2.194+rng()*.38)
  if(abs(x)>.6&&abs(z)<2.42&&rng()>.82||abs(x)<.58&&z>0)continue
  sites.push([x,.382+.088*rough(x,z),z,.265+.39*rng(),j%4===0])
 }
 vegetation(l,sites)
 const grip=l.marker([0,0,0],.094,C.yellow),fast=l.callout([0,0,0],'主流线',C.blue,undefined,[1.02,.89]),
  erosion=l.callout([0,0,0],'凹岸 · 侵蚀',C.coral,undefined,[-1.62,.58]),sand=l.callout([0,0,0],'凸岸 · 堆积',C.gold,undefined,[.64,.63])
 const marks=[l.marker([0,0,0],.067,C.coral),l.marker([0,0,0],.067,C.gold)]
 const main=Array.from({length:6},()=>l.arrow([0,0,0],[1,0,0],.027,l.light(0xf3ffff)))
 const ping=l.group([0,0,0]);l.cylinder([0,-.081,0],[0,.139,0],.098,l.enamel(0xff600c),ping,17)
 l.hoop([0,.087,0],.098,.022,l.enamel(0xfffcf6),ping,'y');l.cylinder([0,.127,0],[0,.373,0],.016,l.brushed(),ping,10)
 const at=t=>[0,.182,-1.19*t]
 dragPath(l,ping,'从上方拖动中央浮标',at);dragPath(l,grip,'沿河弯拖动橙色定位点',at)
 dragPath(l,sheet.mesh,'前后拖动水面，改变河流弯曲程度',at)
 l.handle(marks[0],1,'比较强弯曲时的凹岸');l.handle(marks[1],1,'比较强弯曲时的边滩')
 let old=-1,state
 return {pose:[-.22,.76,1],size:[10,7.15],center:[0,.031,0],update(t,time=0){
  if(t!==old){
   state=meanderState(t);const {mid,bar,fast:flow}=state
   const elevation=(x,z,grain)=>{
    const dz=z-mid(x),d=abs(dz),bank=dz>0?1:-1,curve=t*bank*cos(x*.84),beach=clamp(curve)
    const crest=.46+.084*grain,shoal=beach*clamp(1.4-d)
    const face=clamp((d-.548+.427*shoal)/(.271+.363*beach))
    return lerp(-.318+.079*grain,crest,face)+.224*shoal*(1-face)
   }
   soil.set((u,v,i,j)=>{
    const p=j*(nx+1)+i,x=(u-.5)*W,z=(v-.5)*D,y=elevation(x,z,raster[p])
    bedColor.setHex(0x917450)
    if(y<.085)bedColor.lerp(streamColor.setHex(0xffde93),clamp((y+.28)*3.5))
    else bedColor.setHex(0xf3d091).lerp(streamColor.setHex(0x88b353),clamp((y-.212)*4.7))
    bedColor.multiplyScalar(texture[p]);pigment.setXYZ(p,bedColor.r,bedColor.g,bedColor.b)
    return [x,y,z]
   })
   pigment.needsUpdate=true
   for(const {j,k,shape}of sides)shape.set((u,v,i)=>{
    const horizontal=k%2===0,a=horizontal?i:k===1?nx:0,b=horizontal?k===0?0:nz:i
    const x=(a/nx-.5)*W,z=(b/nz-.5)*D,top=elevation(x,z,raster[b*(nx+1)+a])
    return [x,lerp(top,base,(j+v)/3)+.038*sin(PI*(j+v)/3)*cos(2*x+3*z),z]
   })
   sheet.set((u,v)=>{const x=(u-.5)*W,z=mid(x)+1.788*(v-.5);return [x,.009*cos(u*93-v*34)*sin(v*19.5+u*59),z]})
   for(const {sign,mesh} of ends)mesh.set((u,v)=>{
    const x=sign*x0,z=mid(x)+(u-.5)*1.732
    return [x+sign*.009,lerp(min(0,elevation(x,z,rough(x,z))),0,v),z]
   })
   for(let j=0;j<3;j++)linePoints(trails[j],q=>{const x=(q-.5)*7.99;return [x,.031,flow(x)+(j-1)*.181]})
   put(ping,[0,.016,mid(0)]);put(grip,[0,.393,mid(0)])
   put(fast.anchor,[1.24,.079,flow(1.24)])
   put(erosion.anchor,[0,.342,mid(0)-.773]);put(sand.anchor,[.016,.191,bar(0)+.103])
   erosion.visible=sand.visible=t>.044
   for(const [j,m]of marks.entries()){put(m,(j?sand:erosion).anchor.position);m.visible=sand.visible}
   old=t
  }
  const {mid,fast:flow}=state
  // The fastest filaments follow the concave bank. The parameter is held still
  // during observation, allowing a before/after comparison at a fixed bend.
  gleam((u,v)=>{const x=W*((u+.107*time*(1.27-1.05*abs(v-.5)))%1-.5),z=.58*flow(x)+.42*mid(x)+.88*(v-.5);return [x,.021,z,-Math.atan(.85*t*sin(.84*x))]},time)
  for(const [j,arrow]of main.entries()){
   const x=-3.87+7.34*((j/6+time*.127)%1)
   arrow.between([x,.069,flow(x)],[x+.416,.069,flow(x+.416)])
  }
  return t<.015?'河道近直 · 主流由左向右':`弯曲程度 ${Math.round(t*100)}% · 凹岸侵蚀，凸岸堆积`
 },clock:true}
}

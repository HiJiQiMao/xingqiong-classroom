// A limestone section. Dissolution enlarges an initially narrow joint. In the
// second lesson the cavity stays put; precipitated calcite grows into the gap.
import {T,PI,TAU,C,sin,cos,abs,min,max,clamp,put} from './kit.js'
import {rough,randomSource,lerp,vegetation,cloud,droplets} from './atlas.js'
import {surface} from './landscape.js'
import {dragPath} from './path-drag.js'
const top=1.47,bottom=-2.114,front=1.632,back=-1.614,half=3.863,middle=-.395
function ground(x,z){return top+.082*cos(1.47*x+z)+.091*rough(.92*x,z)}
function outline(a,z,t){
 const x=cos(a),y=sin(a),k=(front-z)/(front-back),p=1-.099*k
 const roughness=.948+.044*sin(9*a+.73*z)+.031*sin(17*a-z*1.37)+.021*cos(34*a+z*1.9)
 return [p*roughness*Math.sign(x)*abs(x)**.678*(.145+3.066*t),
  middle+.145*k+p*roughness*Math.sign(y)*abs(y)**.712*(.107+1.144*t)+.026*cos(6*a+3*z),z]
}
// Intersect the same polygon used by the mesh so the two growing tips meet
// exactly even at the uneven edges of the ceiling/floor and after rotating.
const pieces=144
function rim(x,z,above){
 let outer=above?bottom:top
 for(let j=0;j<pieces;j++){
  const p=outline(TAU*j/pieces,z,1),q=outline(TAU*(j+1)/pieces,z,1)
  if((p[0]-x)*(q[0]-x)>0||abs(p[0]-q[0])<1e-8)continue
  const y=lerp(p[1],q[1],(x-p[0])/(q[0]-p[0]))
  outer=above?max(outer,y):min(outer,y)
 }
 return outer
}
export function calcite(t,x=0,z=1.106,ratio=1){
 const roof=rim(x,z,true),floor=rim(x,z,false),h=(roof-floor)*clamp(t)*ratio
 return {roof,floor,stalactite:roof-h*.61,stalagmite:floor+h*.39,gap:max(0,roof-floor-h)}
}
function limestone(l){
 const size=384,rand=randomSource(502),pixels=new Uint8Array(size*size*4)
 for(let i=0;i<size;i++)for(let j=0;j<size;j++){
  const x=j/size*TAU,y=i/size*TAU,k=(i*size+j)*4
  const joint=sin(3*y+sin(x)*.7+.174*sin(6*x)+.089*cos(3*y+x*4)),vein=cos(5*x+sin(y*4)*.8+.49*cos(x*3-y*2)+.34*joint)
  const n=172+26*sin(y*7+2*x)*cos(y*3+x*11)+18*cos(x*19-y*9)*sin(y*13-x*24)+58*rand()-37*(abs(joint)<.063)-35*(abs(vein)<.029)+22*(joint<-.871)
  pixels[k]=min(255,n+8);pixels[k+1]=n;pixels[k+2]=n-4;pixels[k+3]=255
 }
 const tex=l.keep(new T.DataTexture(pixels,size,size,T.RGBAFormat));tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
 return (col,grain=1)=>{
  const m=l.mat(col,.04,.768,{side:T.DoubleSide,envMapIntensity:.546});m.map=tex;m.bumpMap=tex;m.bumpScale=.036*grain
  return m
 }
}
function chamber(l,grow){
 const rock=limestone(l),stone=rock(0xb6a493),dim=rock(0x554433),soil=rock(0x926447),moss=l.mat(0x6f9a47,.011,.66,{side:T.DoubleSide})
 const wall=surface(l,pieces,24,dim),face=surface(l,pieces,7,stone)
 const stoneEdge=(x,z)=>ground(x,z)-.172
 surface(l,121,39,moss).set((u,v)=>{const x=lerp(-half,half,u),z=lerp(back,front,v);return [x,ground(x,z),z]})
 surface(l,2,2,stone).set((u,v)=>[lerp(-half,half,u),bottom,lerp(back,front,v)])
 surface(l,133,11,stone).set((u,v)=>{const x=lerp(-half,half,u);return [x,lerp(bottom,ground(x,back),v),back]})
 for(const x of [-half,half]){
  surface(l,72,4,stone).set((u,v)=>{const z=lerp(back,front,u);return [x,lerp(bottom,stoneEdge(x,z),v),z]})
  surface(l,72,1,soil).set((u,v)=>{const z=lerp(back,front,u);return [x,stoneEdge(x,z)+.172*v,z]})
 }
 surface(l,127,1,soil).set((u,v)=>{const x=lerp(-half,half,u);return [x,stoneEdge(x,front)+.172*v,front]})
 // Match the opening to the cut face with rays meeting the top and side edges
 // at the four corners. Sampling the perimeter separately avoids corner holes.
 const rimOuter=u=>{
  const a=TAU*u,dx=cos(a),dy=sin(a),d=min(half/max(1e-8,abs(dx)),(dy>0?top-.172-middle:middle-bottom)/max(1e-8,abs(dy)))
  const x=clamp(d*dx,-half,half),fraction=clamp((middle+d*dy-bottom)/(top-.172-bottom))
  return [x,lerp(bottom,stoneEdge(x,front),fraction)]
 }
 const background=surface(l,pieces,1,l.mat(0x1c2931,.013,.97,{side:T.DoubleSide,envMapIntensity:.12}))
 const shade=new T.BufferAttribute(new Float32Array((pieces+1)*25*3),3);wall.mesh.geometry.setAttribute('color',shade);dim.vertexColors=true
 for(let j=0;j<=pieces;j++)for(let n=0;n<=24;n++){
  const q=(1-.87*n/24)*(.744+.26*cos(j*.29+n*.32))
  shade.setXYZ((pieces+1)*n+j,q,q*.989,q*1.064)
 }
 const update=t=>{
  wall.set((u,v)=>outline(TAU*u,lerp(front,back+.024,v),t))
  const uv=face.mesh.geometry.attributes.uv
  face.set((u,v,j,k)=>{
   const [x,y]=outline(TAU*u,front,t),[X,Y]=rimOuter(u),a=lerp(x,X,v),b=lerp(y,Y,v)
   uv.setXY(k*(pieces+1)+j,(a+half)/(2*half),(b-bottom)/(top-bottom))
   return [a,b,front]
  })
  uv.needsUpdate=true
  background.set((u,v)=>{const [x,y]=outline(TAU*u,back+.024,t);return [v*x,lerp(middle,y,v),back+.024]})
 }
 l.box([0,bottom-.04,0],[half*2+.012,.083,front-back+.01],l.brushed(0x574639),l.root,.017);l.disk([0,bottom-.084,0],[half*1.31,front*1.71],.82)
 const sites=[],rng=randomSource(1944)
 for(let j=0;j<119;j++){
  const x=lerp(-half+.08,half-.1,rng()),z=lerp(back+.1,front-.15,rng());if(abs(x)<1.67&&!grow||z>.347&&rng()>.33)continue
  sites.push([x,ground(x,z)-.063,z,.245+rng()*.523,abs(x)>2.15||rng()>.68])
 }
 vegetation(l,sites)
 return update
}
function spindle(l,x,y,z,dir,r,seed){
 const stone=l.mat(dir>0?0xe7b57e:0xf3d29b,.117,.412,{side:T.DoubleSide,flatShading:true,envMapIntensity:.96})
 const profile=surface(l,24,12,stone),mesh=profile.mesh;mesh.position.set(x,y,z)
 profile.set((u,v)=>{
  const a=TAU*u,base=dir>0?.81:1,rad=r*(.047+base*(1-v)**(dir>0?.67:1.38))*(1+.084*cos(7*a+seed+.8*v)+.111*cos(11*a+2*v))
  return [cos(a)*rad,dir*v,sin(a)*rad]
 })
 mesh.frustumCulled=false;return mesh
}
export function formation(l){
 chamber(l,true)(1)
 const rng=randomSource(145),pairs=[]
 for(let j=0;j<31;j++){
  const x=j===0?0:lerp(-2.452,2.452,rng()),z=!j?1.106:lerp(-1.27,1.031,rng())
  if(j&&abs(x)<.451)continue
  const ratio=!j?1:.178+.511*rng(),r=!j?.369:.071+rng()*.168
  const {roof,floor}=calcite(1,x,z,ratio)
  const top=spindle(l,x,roof+.07,z,-1,r,j),base=spindle(l,x,floor-.101,z,1,r*1.17,j)
  const bead=l.ball([x,0,z],[.021,.042,.021],l.light(0x89dffe),undefined,10)
  pairs.push({x,z,ratio,top,base,bead,roof,floor})
 }
 const upper=l.callout([0,0,0],'石钟乳',C.gold,l.root,[-1.027,.412]),lower=l.callout([0,0,0],'石笋',C.yellow,l.root,[1.094,-.374])
 const tip=l.marker([0,0,0],.06,0x62e3ff),base=l.marker([0,0,0],.06,0xeca440)
 const focus=new T.PointLight(0xffc780,7.39,6);focus.position.set(-.23,-.111,2.402);l.root.add(focus)
 const inner=new T.PointLight(0x5ebdea,3.681,5.27);inner.position.set(1.354,-.315,.025);l.root.add(inner)
 const primary=pairs[0],r=primary.roof-primary.floor,high=t=>[0,primary.roof-.61*t*r,1.106],low=t=>[0,primary.floor+.39*t*r,1.106]
 for(const m of [tip,primary.top])dragPath(l,m,'向下拉石钟乳，观察洞底变化',high)
 for(const m of [base,primary.base])dragPath(l,m,'向上拉石笋，观察洞顶变化',low)
 return {size:[9.474,6.785],center:[0,.035,0],pose:[-.25,.19,1],update(t,s=0){
  for(const [j,{ratio,top,base,bead,roof,floor}]of pairs.entries()){
   const h=ratio*t*(roof-floor),w=Math.sqrt(t),a=roof-.61*h,b=floor+.39*h
   top.scale.set(w,.07+h*.61,w);base.scale.set(w,.101+h*.39,w)
   top.visible=base.visible=t>0;bead.visible=b+.084<a
   bead.position.y=lerp(a-.03,b+.03,((j*.618034+s*.908)%1)**2)
  }
  put(tip,high(t));put(base,low(t));put(upper.anchor,high(t));put(lower.anchor,low(t))
  upper.text=t===1?'相接成石柱':'石钟乳 · 向下';lower.text='石笋 · 向上';lower.visible=base.visible=t<1
  return `沉积进程 ${Math.round(100*t)}% · ${t>=1?'相接成石柱':t===0?'尚未沉积':'洞顶向下，洞底向上'}`
 }}
}
export function dissolution(l){
 const rebuild=chamber(l,false),storm=cloud(l,-.86,2.444,-.314,.954)
 const shower=droplets(l,56,(j,u)=>[-1.631+1.54*(j*.618%1),lerp(2.432,1.468,u),-.335+.65*cos(j*2.26),.061])
 const crack=[[-.921,ground(-.921,.195)+.041,.195],[-.791,1.576,.905],[-.843,ground(-.843,front)+.027,front+.031],[-.732,1.156,front+.036],[-.306,.827,front+.036],[-.386,.391,front+.036],[.01,middle+.016,front+.036]]
 l.tube(crack,.037,l.light(0x036492))
 const run=new T.CatmullRomCurve3(crack.map(p=>new T.Vector3(...p)))
 const drops=Array.from({length:9},()=>l.ball([0,0,0],.029,l.light(0xb0f3ff),undefined,11))
 const channel=surface(l,89,22,l.mat(0x0099c2,.164,.19,{side:T.DoubleSide,transparent:true,opacity:.76,depthWrite:false}))
 const bar=l.marker([0,0,0],.091,C.gold),waterTag=l.callout([-.695,1.114,front+.036],'含 CO₂ 的水',C.blue,undefined,[-1.719,.64])
 const note=l.callout([0,0,0],'',C.sky,bar,[1.289,.403]);l.callout([-3.421,-.928,front],'石灰岩',C.steel,undefined,[-.279,-.994],'detail')
 const route=t=>outline(0,front+.093,t)
 dragPath(l,bar,'向右拉开裂隙，观察地下水道',route);l.handle(storm,.115,'查看渗入阶段')
 const fill=new T.PointLight(0x38bbef,3.54,6.57);fill.position.set(.624,-.24,1.89);l.root.add(fill)
 let last=-1
 return {size:[9.753,6.854],pose:[.281,.172,1],center:[0,.322,0],update(t,s=0){
  if(t!==last){
   last=t;rebuild(t);put(bar,route(t))
   channel.set((u,v)=>{
    const [x,,z]=outline(PI*(1.07+u*.86),lerp(front+.008,back+.05,v),t)
    return [x,middle+.145*v-.041-.46*t+.021*sin(x*13-z*17),z]
   })
   note.text=t<.24?'初始裂隙':t<.79?'溶蚀扩大':'地下水道'
   waterTag.visible=t<.94;channel.mesh.visible=t>.09
  }
  for(const [j,drop]of drops.entries())put(drop,run.getPointAt((j/9+s*.462)%1))
  shower(s)
  return `溶蚀进程 ${Math.round(t*100)}% · ${note.text}`
 }}
}

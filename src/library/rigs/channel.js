import {T,C,put,span} from './kit.js'
import {vegetation,randomSource,lerp,smooth} from './atlas.js'
import {surface} from './landscape.js'
import {throat,loadBalance} from './geography.js'
import {dragPath} from './path-drag.js'
const {sin,cos,abs,min,exp}=Math
const widthAt=(x,t)=>1.59*(1-.75*t*exp(-((x/1.56)**4)))
// At a fixed depth, volume between successive floating markers stays constant.
// Integrate channel area along the reach, then invert by binary search.
export function stream(t){
 const map=[0],count=256,step=8/count
 for(let i=0;i<count;i++)map.push(map[i]+step*widthAt(-4+(i+.5)*step,t)/1.59)
 return {length:map[count],x(distance){
  const u=distance%map[count];let a=0,b=count
  while(b-a>1){const m=(a+b)>>1;if(map[m]<u)a=m;else b=m}
  return -4+step*(a+(u-map[a])/(map[b]-map[a]))
 }}
}
function flow(l,count){
 const rain=l.keep(new T.InstancedMesh(new T.SphereGeometry(1,10,6),l.light(0xcffbff,.89),count)),tmp=new T.Object3D()
 rain.frustumCulled=false;l.root.add(rain)
 return fn=>{
  for(let i=0;i<count;i++){
   const [x,y,z,length,angle]=fn(i)
   tmp.position.set(x,y,z);tmp.rotation.y=-angle;tmp.scale.set(length,.012,.014);tmp.updateMatrix();rain.setMatrixAt(i,tmp.matrix)
  }
  rain.instanceMatrix.needsUpdate=true
 }
}
const aqua=l=>l.mat(0x0086c1,.13,.228,{side:T.DoubleSide,transparent:true,opacity:.76,depthWrite:false,envMapIntensity:.47})
const meadow=l=>l.mat(0x669849,.022,.85,{side:T.DoubleSide,envMapIntensity:.26})
function slab(l,y,z){
 l.box([0,y-.047,0],[8.035,.101,z],l.brushed(0x52657a),undefined,.045)
 l.disk([0,y-.132,0],[5.67,z*.73],.79)
}
export function channel(l){
 const edge=2.41,bed=-.83,base=-1.45,level=.045
 slab(l,base,edge*2+.016)
 l.box([0,(base+bed)/2,0],[8,bed-base,edge*2],l.mat(0xad8355,.036,.86))
 const banks=[],rand=randomSource(751),forest=[]
 const grass=meadow(l),wet=aqua(l),stretch=surface(l,94,31,wet)
 for(const sign of [-1,1]){
  const upper=surface(l,96,12,grass),layers=[0xd8be84,0xb78257,0x865739].map(col=>surface(l,96,1,col))
  const elevation=(x,u)=>.109+.157*smooth(0,.34,u)+u*(.081+.063*sin(x*4.6+sign)+.059*sin(x*7.21+u*6)+.054*sin(x*19-u*2))
  const outside=surface(l,96,1,0x78563e)
  outside.set((u,v)=>[8*u-4,lerp(bed,elevation(8*u-4,1),v),sign*edge])
  for(const x of [-4,4]){
   const end=surface(l,12,1,0x98714b)
   end.set((u,v)=>[x,lerp(bed,elevation(x,u),v),sign*lerp(1.59,edge,u)])
  }
  for(let j=0;j<74;j++){
   const x=rand()*7.75-3.865,z=edge-.115-.48*rand()
   forest.push([x,elevation(x,(z-1.59)/(edge-1.59))-.078,sign*z,.144+.32*rand(),rand()<.65])
  }
  const band=l.line(97,0x9cfaff,undefined,false,.78)
  banks.push(t=>{
   upper.set((u,v)=>{const x=8*u-4;return [x,elevation(x,v),sign*lerp(widthAt(x,t),edge,v)]})
   layers.forEach((s,i)=>s.set((u,v)=>{const x=8*u-4;return [x,[.11,-.092,-.354,bed][i+v],sign*widthAt(x,t)]}))
   const attr=band.geometry.attributes.position
   for(let j=0;j<=96;j++){const x=8*j/96-4;attr.setXYZ(j,x,.078,sign*(widthAt(x,t)-.018))}
   attr.needsUpdate=true;band.geometry.computeBoundingSphere()
  })
 }
 vegetation(l,forest)
 for(const x of [-4,4])surface(l,1,1,wet).set((u,v)=>[x,lerp(bed,level,u),lerp(-1.59,1.59,v)])
 const posts=[],bar=l.cylinder([0,0,0],[0,0,1],.02,l.light(0xffa724)),glints=flow(l,146)
 for(const sign of [-1,1]){
  const pin=l.group();posts.push({pin,sign})
  l.cylinder([0,.13,0],[0,.575,0],.032,l.brushed(),pin)
  l.cylinder([0,.096,0],[0,.16,0],.099,l.brushed(0x4c6073),pin)
  l.ball([0,.6,0],.121,l.enamel(C.gold),pin)
  const pickup=l.ball([0,.6,0],.268,l.light(0xff8800,0),pin,16)
  dragPath(l,pickup,'拖动金色测杆调节河宽',t=>[0,.6,sign*widthAt(0,t)])
 }
 const val=l.callout([0,.606,0],'',C.yellow,undefined,[.59,.91])
 l.callout([-2.85,level,.16],'流入',C.blue,undefined,[-.35,.78],'detail')
 l.callout([2.85,level,.16],'流出',C.green,undefined,[.35,.78],'detail')
 const floats=Array.from({length:9},()=>{
  const bead=l.group();l.ball([0,0,0],[.073,.055,.073],l.enamel(C.gold),bead,18);l.hoop([0,-.014,0],.082,.014,l.light(0xfbffff),bead,'y');return bead
 })
 const arrow=l.arrow([0,0,0],[1,0,0],.045,l.light(0xe3fcff))
 let last=-1,travel
 return {size:[9.83,6.48],pose:[.218,.867,1],center:[0,-.31,0],clock:true,update(t,phase){
  const {width,area,speed}=throat(t)
  if(t!==last){
   last=t;travel=stream(t);banks.forEach(make=>make(t))
   stretch.set((u,v)=>{const x=8*u-4,z=(v*2-1)*widthAt(x,t);return [x,level+.012*sin(x*14+z*16)+.013*sin(x*8.7-z*21),z]})
   for(const {pin,sign} of posts)pin.position.z=sign*widthAt(0,t)
   span(bar,[0,.6,-widthAt(0,t)],[0,.6,widthAt(0,t)],.017)
   arrow.between([.45,.12,-.04],[.89+.176*speed,.12,-.04]);val.text=`${+width.toFixed(1)} m`
  }
  const time=phase*.782
  glints(i=>{
   const x=travel.x(i*.537+time),q=.9*sin(i*78.23),w=widthAt(x,t)
   return [x,.084,w*q,min(.138,min(4-abs(x),.049*1.59/w)),Math.atan(q*(widthAt(x+.01,t)-widthAt(x-.01,t))/.02)]
  })
  floats.forEach((m,i)=>{const x=travel.x(time+i*travel.length/floats.length+.05);put(m,[x,.11,widthAt(x,t)*.45])})
  return `断面 ${+area.toFixed(1)} m² · 流速 ${speed.toFixed(2)} m/s`
 }}
}
// Cross-section of a gated channel. The dotted reference shows the original bed.
export function sluice(l){
 const z0=-.97,z1=1.71,water=.114,base=-1.94,axis=-2.86
 const back=meadow(l),pool=aqua(l),cut=l.mat(0x126aa5,.025,.41,{side:T.DoubleSide,transparent:true,opacity:.45,depthWrite:false,envMapIntensity:.28})
 const concrete=l.mat(0xa1acb8,.26,.64),strut=l.brushed(0x667996),pale=l.brushed(0xced9e1),gold=l.enamel(C.gold)
 slab(l,base,z1*2+.017)
 l.box([0,-.746,-1.34],[8,2.39,.74],concrete)
 l.box([0,.467,-1.34],[8,.082,.74],back)
 const rand=randomSource(771),trees=[]
 for(let i=0;i<72;i++){
  const x=rand()*7.74-3.87
  if(abs(x-axis)>.51)trees.push([x,.479,-1.214-rand()*.38,.198+.366*rand(),rand()<.74])
 }
 vegetation(l,trees)
 const top=surface(l,108,32,pool)
 top.set((u,v)=>{const x=u*8-4,z=lerp(z0,z1,v);return [x,water+.012*cos(x*14+z*11+sin(x*2+z*5))+.009*sin(x*15-z*13)+.004*sin(x*41+z*28),z]})
 const side=surface(l,96,1,cut),bed=surface(l,96,11,l.mat(0xcda267,.012,.71,{side:T.DoubleSide})),faces=[0xc48e47,0xa37653,0x946249,0x796562].map(col=>surface(l,96,1,col))
 for(const x of [-4,4]){
  surface(l,1,1,cut).set((u,v)=>[x,lerp(-.94,water,v),lerp(z0,z1,u)])
  surface(l,1,1,0x957658).set((u,v)=>[x,lerp(base,-.94,v),lerp(z0,z1,u)])
 }
 const walkway=l.group([axis,0,0]),gate=l.group([0,0,0],walkway)
 for(const z of [z0+.032,z1-.028]){
  l.box([0,.17,z],[.632,2.645,.224],concrete,walkway,.05)
  l.box([0,1.535,z],[.767,.132,.361],pale,walkway,.03)
  for(const s of [-1,1])l.box([s*.149,.26,z+(z>0?-.126:.126)],[.064,2.4,.07],strut,walkway,.017)
 }
 l.box([0,1.55,.37],[.448,.123,2.9],pale,walkway,.023)
 for(const z of [-.36,1.1]){
  l.cylinder([0,1.59,z],[0,1.782,z],.158,strut,walkway)
  l.cylinder([0,.89,z],[0,2.701,z],.044,pale,gate)
 }
 l.box([0,.769,.37],[.15,1.53,2.525],l.enamel(0x19619c),gate,.036)
 for(let i=0;i<6;i++)l.box([.093,.076+i*.27,.37],[.059,.082,2.531],strut,gate,.021)
 for(const z of [-.73,.37,1.466])l.box([.118,.769,z],[.065,1.52,.086],pale,gate,.022)
 l.cylinder([0,2.68,-.49],[0,2.68,1.235],.096,gold,gate)
 for(const z of [-.52,1.26])l.ball([0,2.68,z],.113,gold,gate)
 const peg=l.cylinder([0,2.68,-.54],[0,2.68,1.29],.226,l.light(C.gold,0),gate)
 const offset=t=>-.785+.879*t
 for(const node of [peg,gate])dragPath(l,node,'上下拖动闸门调水',t=>[axis,offset(t),0])
 const grain=l.keep(new T.InstancedMesh(new T.IcosahedronGeometry(1,0),l.light(0xbb5c13),220)),tmp=new T.Object3D()
 grain.frustumCulled=false;l.root.add(grain)
 const pigment=new T.Color()
 for(let i=0;i<220;i++)grain.setColorAt(i,pigment.setHex([0xffffe6,0xb89b70,0xffdeb5,0x93584c][i%4]))
 l.line([[-2.44,-.94,z1+.013],[3.89,-.94,z1+.013]],0xfff9eb,undefined,true)
 const balance=l.callout([.55,-.93,z1+.02],'',C.yellow,undefined,[.19,-.82])
 l.callout([-2.24,.19,.14],'来沙 50',C.green,undefined,[.57,1.07])
 const label=l.callout([3.26,.22,.21],'',C.blue,undefined,[-.26,1.08])
 const film=flow(l,122),down=l.arrow([0,0,0],[1,0,0],.046,l.light(0xefffff))
 const shape=x=>smooth(-2.34,-.76,x)*(1-smooth(2.47,4,x))
 let last=-1
 return {size:[9.73,6.9],pose:[.392,.397,1],center:[0,.145,0],clock:true,update(t,phase){
  const {input,output,change,state}=loadBalance(t)
  const floor=x=>-.94+shape(x)*(change*.012+.038*sin(x*4)+.017*cos(17*x))
  if(last!==t){
   last=t;gate.position.y=offset(t)
   bed.set((u,v)=>{const x=u*8-4;return [x,floor(x)+.049*shape(x)*sin(17*v)*sin(Math.PI*v),lerp(z0,z1,v)]})
   side.set((u,v)=>[8*u-4,lerp(floor(8*u-4),water,v),z1])
   faces.forEach((f,j)=>f.set((u,v)=>{const x=8*u-4;return [x,lerp(floor(x),base,[0,.177,.421,.65,1][j+v]),z1]}))
   label.text=`出沙 ${output}`;balance.text=`${state} · ${change>0?'+':''}${change}`;balance.anchor.position.y=floor(.55)
   down.between([-1.67,.167,.52],[-.47+2.25*t,.167,.52])
  }
  const time=phase*(.536+t*1.62)
  film(i=>{const x=(i*1.177+time)%8-4;return [x,water+.038,.37+1.192*sin(i*4.34),min(.044+.107*t,4-abs(x)),0]})
  grain.count=2*output+input
  for(let j=0;j<grain.count;j++){
   const x=j<input?-3.96+(j*.561+time)%1.043:-2.704+(j*.9513+time)%6.683,z=1.621-.245*(1+sin(j*8.46)),y=floor(x)+(.097+.716*(.5+.5*sin(j*13.31+time*1.81)))*(water-floor(x))
   tmp.position.set(x,y,z);tmp.rotation.set(0,j,j+time);tmp.scale.setScalar(.024+.013*(1+sin(j*42.71)));tmp.updateMatrix();grain.setMatrixAt(j,tmp.matrix)
  }
  grain.instanceMatrix.needsUpdate=true
  return `来沙 ${input} · 出沙 ${output} · 河床${state}`
 }}
}

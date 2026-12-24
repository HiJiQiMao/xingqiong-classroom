// Metric glassware shared by the chemistry benches. Y points up. A vessel group is
// placed at the outside of the base, so every graduation moves with the instrument.
import {T,C,clamp,TAU,sin,cos,sqrt,point} from './kit.js'
export const frac=v=>v-Math.floor(v)
export const seed=(j,s=0)=>frac(sin(17.139*j+s*41.181+74.6)*17764.213)
export const color=(from,to,t)=>new T.Color(from).lerp(new T.Color(to),t)
export function spun(l,parent,profile,material,position=[0,0,0],sides=88){
 const geometry=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),sides)
 return l.mesh(geometry,material,position,parent)
}
export function borosilicate(l,opacity=.14){
 const skin=l.glass(0xaeddf5,opacity).clone()
 skin.roughness=.082;skin.metalness=.18;skin.clearcoat=1;skin.envMapIntensity=1.78;skin.specularIntensity=1.65
 return skin
}
export function matt(l,position,radius,shade=0xe5edf3){
 const group=l.group(position),rim=l.brushed(0x93acbe)
 l.cylinder([0,-.11,0],[0,-.032,0],radius,rim,group,88)
 l.cylinder([0,-.032,0],[0,0,0],radius-.01,l.mat(shade,.15,.36),group,88)
 l.hoop([0,-.015,0],radius-.008,.014,l.brushed(0xd0dbe3),group,'y')
 l.disk([0,-.123,0],[radius*1.47,radius*1.46],.92,group)
 return group
}
export function ticks(l,parent,r,y,step,n,side=.44,wide=.24){
 const pts=[]
 for(let j=0;j<=n;j++){
  const a=side,b=side+(j%5===0?wide:wide*.55),Y=y+j*step
  for(let m=0;m<4;m++)for(const t of [m/4,(m+1)/4])pts.push([sin(a+(b-a)*t)*r,Y,cos(a+(b-a)*t)*r])
 }
 const geometry=new T.BufferGeometry().setFromPoints(pts.map(p=>point(...p)))
 const rulings=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x24465c,transparent:true,opacity:.91,depthWrite:false}))
 rulings.renderOrder=8;parent.add(rulings);return rulings
}
// A thin-walled vessel is an optical boundary. Four overlapping diffuse glass faces
// washed out pale solutions. Draw one reflection pass and a separate coloured volume.
function opticalShell(kind,hue,opacity){
 const vertexShader=`
 varying vec3 nView;
 varying vec2 panel;
 void main(){nView=normalize(normalMatrix*normal);panel=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`
 const fragmentShader=`
 varying vec3 nView;
 varying vec2 panel;
 uniform vec3 dye;
 uniform float strength;
 float strip(float x,float center,float width){float q=(x-center)/width;return exp(-q*q);}
 void main(){
  vec3 n=normalize(nView);
  float x=n.x, v=abs(n.z);
  float fresnel=pow(1.0-v,2.4);
  float bright=strip(x,-.766,.054)*.64+strip(x,-.684,.017)*.36+strip(x,.809,.056)*.48+strip(x,.975,.014)*.49;
  float edge=strip(x,-.904,.06)*.68+strip(x,.942,.043)*.7+strip(x,.59,.19)*.17;
  #ifdef VESSEL
   vec3 base=mix(vec3(.57,.84,.96),vec3(.036,.085,.135),min(1.,edge+fresnel+.13));
   float alpha=.027+.42*edge+fresnel*.6;
   float light=bright*(.6+.4*strip(panel.y,.44,.204));
   gl_FragColor=vec4(mix(base,vec3(.99,1.,1.),min(1.,light*1.68)),min(.863,alpha+light));
  #else
   float h=clamp(panel.y,0.,1.);
   float dark=.26+.56*pow(1.-h,1.6)+.19*(1.-v);
   float foot=strip(h,.022,.018);
   float caustic=strip(h,.076,.082)*strip(x,.13,.72);
   vec3 tint=dye*(1.03-.65*dark)+vec3(.03,.067,.095)*caustic;
   float reflection=.42*bright+.33*foot+.38*strip(h,.986,.009);
   tint=mix(tint,vec3(.90,.97,1.),reflection);
   tint*=1.-.67*edge;
   gl_FragColor=vec4(tint,min(.936,strength+.13*dark+.2*fresnel+.19*edge));
  #endif
  #include <colorspace_fragment>
 }`
 const shader=new T.ShaderMaterial({uniforms:{dye:{value:new T.Color(hue)},strength:{value:opacity}},defines:kind==='vessel'?{VESSEL:1}:{},vertexShader,fragmentShader,transparent:true,depthWrite:false,toneMapped:false,side:T.FrontSide})
 return shader
}

export function beaker(l,at,r=1.28,h=3.13,{scale=true,base=true,lip=true,shadow=true}={}){
 const g=l.group(at),skin=opticalShell('vessel',0x67a6c9,.1),b=.087
 if(shadow){l.disk([0,-.008,0],[r*1.25,r*1.31],.74,g);l.disk([0,-.005,0],[r*1.64,r*1.67],.27,g)}
 const section=[[r-.12,0],[r-.052,.012],[r-.012,.054],[r,.113],[r,h-.08],[r+.012,h-.036],[r+.044,h-.015],[r+.041,h+.009],[r+.021,h+.021],[r-.005,h+.001],[r-.026,h-.048],[r-.032,.149],[r-.057,b+.027],[r-.114,b]]
 if(base){section.push([.0001,b],[.0001,0],[r-.12,0])}
 const vessel=spun(l,g,section,skin)
 if(lip){
  const attr=vessel.geometry.attributes.position
  for(let j=0;j<attr.count;j++){
   const a=attr.getX(j),Y=attr.getY(j),z=attr.getZ(j)
   if(a>r*.83&&Y>h-.11){const k=Math.exp(-10*z*z/(r*r))*clamp((Y-h+.089)*16);attr.setX(j,a+.15*k);attr.setY(j,Y-.045*k)}
  }
  vessel.geometry.computeVertexNormals()
 }
 vessel.renderOrder=6
 const rim=l.hoop([0,.054,0],r-.043,.036,l.glass(0x598aa6,.38),g,'y');rim.renderOrder=7
 const rimPoints=[]
 for(let j=0;j<=108;j++){
  const a=TAU*j/108,x=(r+.023)*cos(a),z=(r+.023)*sin(a),k=x>.83*r&&lip?Math.exp(-10*z*z/(r*r)):0
  rimPoints.push([x+.153*k,h+.007-.045*k,z])
 }
 const ring=l.tube(rimPoints,.014,l.glass(0x396483,.66),g,true);ring.renderOrder=7
 if(scale)ticks(l,g,r+.006,b+h*.12,h*.036,20)
 for(const [a,w,offset]of [[-.83,.015,.19],[-.88,.039,.25],[1.25,.022,.44]]){
  const x=(r+.012)*sin(a),z=(r+.012)*cos(a)
  const highlight=l.cylinder([x,h*offset,z],[x,h*.93,z],w,l.light(0xffffff,.44),g,10);highlight.renderOrder=8
 }
 return {g,r:r-.042,b,h,skin:vessel}
}
export function fill(l,v,hue=0x36aaf5,alpha=.36,height=.69){
 const {g,r,b,h}=v,liquid=l.group([0,b,0],g)
 const body=opticalShell('liquid',hue,alpha),surface=l.glass(hue,Math.min(.88,alpha+.13)).clone()
 surface.roughness=.11;surface.side=T.DoubleSide;surface.metalness=.08
 const column=l.cylinder([0,0,0],[0,1,0],r,body,liquid,88,true);column.renderOrder=2
 const meniscus=l.group([0,1,0],liquid)
 const top=spun(l,meniscus,[[.0001,0],[r-.09,0],[r-.044,.004],[r-.018,.018],[r,.043]],surface);top.renderOrder=3
 const meniscusLine=l.hoop([0,.034,0],r-.007,.011,l.glass(0xd6faff,.64),meniscus,'y');meniscusLine.renderOrder=4
 const tint=(tone,opacity=alpha)=>{body.uniforms.dye.value.set(tone);surface.color.copy(body.uniforms.dye.value);body.uniforms.strength.value=opacity;surface.opacity=clamp(opacity+.15)}
 const level=q=>{
  const y=(h-b)*clamp(q,0,.98);liquid.visible=y>.001;meniscus.position.y=y;column.position.y=y/2;column.scale.y=y
  return b+y
 }
 level(height);return {column,meniscus,liquid,body,surface,level,tint}
}
// A single draw call for each population. Each element keeps its position and
// orientation while the teacher scrubs backward, including in a frozen comparison.
export function ensemble(l,n,geometry,material,parent=l.root){
 const item=new T.InstancedMesh(geometry,material,n);item.instanceMatrix.setUsage(T.DynamicDrawUsage)
 item.frustumCulled=false;parent.add(item);l.keep(item)
 const dummy=new T.Object3D(),tone=new T.Color()
 function place(j,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();item.setMatrixAt(j,dummy.matrix)
 }
 function set(j,value){item.setColorAt(j,tone.set(value))}
 function done(count=n){item.count=Math.floor(clamp(count,0,n));item.instanceMatrix.needsUpdate=true;if(item.instanceColor)item.instanceColor.needsUpdate=true}
 return {item,place,set,done}
}
export function bubbles(l,v,n=68){
 const {g,r,b}=v,cloud=ensemble(l,n,new T.SphereGeometry(1,20,13),l.glass(0xf4ffff,.69),g)
 cloud.item.renderOrder=1
 const seeds=Array.from({length:n},(_,j)=>[sqrt(seed(j,11))*(r-.15),TAU*seed(j,21),seed(j,93),seed(j,94)])
 return (amount,y,time)=>{
  const count=Math.round(n*clamp(amount))
  for(let j=0;j<count;j++){
   const [R,a,drift,offset]=seeds[j],progress=frac(time*(.27+.19*drift)+offset),size=(.022+.047*drift)*(.7+progress*.62)
   cloud.place(j,R*cos(a)+.036*cos(8*progress+a),b+.06+Math.max(.02,y-b-.095)*progress,R*sin(a),size,size*.89,size)
  }
  cloud.done(count)
 }
}
export function vertical(l,object,span,name){l.drag(object,name,(delta,initial)=>initial+delta.y/span,'screen')}
export function slide(l,object,name,span=3){l.drag(object,name,(delta,initial)=>initial+delta.x/span,'screen')}
export function testTube(l,at,r=.54,h=3.83){
 const g=l.group(at),skin=opticalShell('vessel',0x91b5df,.15),b=r*.82
 const section=[]
 for(let j=0;j<=15;j++){
  const a=Math.PI/2*j/15
  section.push([Math.max(.0001,r*sin(a)),r-r*cos(a)])
 }
 section.push([r,h-.084],[r+.022,h-.043],[r+.045,h-.025],[r+.049,h-.008],[r+.036,h+.011],[r+.012,h+.015],[r-.008,h])
 const outer=spun(l,g,section,skin);outer.renderOrder=6
 const rim=l.hoop([0,h-.012,0],r+.022,.021,l.glass(0x2a6389,.64),g,'y');rim.renderOrder=7
 for(const a of [-.75,1.27]){
  const x=(r+.012)*sin(a),z=(r+.012)*cos(a),bar=l.cylinder([x,.59,z],[x,h*.965,z],a<0?.018:.011,l.light(0xffffff,.55),g,12);bar.renderOrder=8
 }
 return {g,b,r:r-.029,h,skin:outer}
}
export function rack(l,coordinates,y=-1.89,r=.59){
 const half=Math.max(...coordinates.map(Math.abs))+.97,w=2*half,d=2.01
 const enamel=l.mat(0xeaf0f5,.22,.34),dark=l.mat(0x17304c,.22,.36),steel=l.brushed(0xabc1cc)
 const unit=l.group([0,y,0])
 l.box([0,-.12,0],[w,.25,d],enamel,unit,.104);l.box([0,-.212,0],[w-.064,.088,d-.044],steel,unit,.044)
 l.disk([0,-.352,0],[half*1.58,d*1.27],.82,unit)
 // Side brackets and a slotted removable upper plate.
 for(const side of [-1,1]){
  const x=side*(half-.173)
  for(const z of [-.66,.66]){
   l.cylinder([x,0,z],[x,2.29,z],.063,steel,unit,24)
   l.cylinder([x,2.25,z],[x,2.36,z],.11,dark,unit,28)
   l.cylinder([x,-.33,z],[x,-.225,z],.134,dark,unit,28)
  }
  l.box([x,1.17,0],[.098,2.14,1.17],l.enamel(0x15648c),unit,.035)
 }
 const shape=new T.Shape()
 shape.moveTo(-half,-.81);shape.lineTo(half,-.81);shape.lineTo(half,.81);shape.lineTo(-half,.81);shape.closePath()
 for(const x of coordinates){
  const cut=new T.Path();cut.absarc(x,0,r+.033,0,TAU,true);shape.holes.push(cut)
  l.cylinder([x,.004,0],[x,.069,0],r*.82,dark,unit,44)
  l.hoop([x,2.205,0],r+.064,.027,steel,unit,'y')
 }
 const plate=l.mesh(new T.ExtrudeGeometry(shape,{depth:.097,bevelEnabled:true,bevelSize:.021,bevelThickness:.016,bevelSegments:3,curveSegments:30}),enamel,[0,2.17,0],unit)
 plate.rotation.x=-Math.PI/2
 return unit
}

// The reflective layer covers the curved inner wall, leaving the mouth and upper
// glass transparent. The highlight follows the camera as the tube is turned.
export function silverLayer(l,v){
 const material=new T.ShaderMaterial({
  vertexShader:`varying vec3 N;varying vec3 P;varying vec3 local;
  void main(){N=normalMatrix*normal;P=(modelViewMatrix*vec4(position,1.)).xyz;local=position;gl_Position=projectionMatrix*vec4(P,1.);}`,
  fragmentShader:`varying vec3 N;varying vec3 P;varying vec3 local; uniform float edge;
  void main(){
   float speck=fract(sin(dot(floor(local.xz*133.0),vec2(39.412,83.283)))*7391.783);
   if(local.y>edge+(speck-.5)*.05)discard;
   vec3 ref=reflect(vec3(0.,0.,-1.),normalize(N));
   float light=.81-.72*smoothstep(-.6,.13,ref.x)+.84*smoothstep(.24,.37,ref.x)-.63*smoothstep(.78,.94,ref.x);
   light+=.32*pow(max(0.,1.-abs(ref.x+.418)),42.);
   light*=.94+.07*sin(ref.y*7.+P.y*1.2);
   gl_FragColor=vec4(mix(vec3(.037,.055,.081),vec3(.92,.97,1.),light),1.);
   #include <colorspace_fragment>
  }`,uniforms:{edge:{value:0}},side:T.DoubleSide,toneMapped:false})
 const r=v.r-.008,section=[]
 for(let j=0;j<=20;j++)section.push([Math.max(.0001,r*sin(j*Math.PI/40)),v.r-r*cos(j*Math.PI/40)])
 section.push([r,3.34]);const mirror=spun(l,v.g,section,material)
 return t=>{mirror.visible=t>.006;material.uniforms.edge.value=3.28*t}
}
export function bulbGlass(l,g,profile){
 const item=spun(l,g,profile,opticalShell('vessel',0xabddf6,.134));item.renderOrder=6
 return item
}

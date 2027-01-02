import * as T from 'three'
import {V,mount,part,pi,tau,sin,cos,up} from './kit.js'
import {clownfish} from './fish.js'
import {waterLighting} from '../ocean/light.js'
import {windField} from './sea.js'
import {rand} from '../state.js'

export function reefPose({mode}){
 if(mode===1)return {eye:[0,5.73,15.81],focus:[0,5.62,0],fov:41}
 if(mode===2)return {eye:[-.06,2.67,5.35],focus:[-1.27,2.56,1.1],fov:38}
 return {eye:[-1.68,2.14,8.67],focus:[.1,3.48,.36],fov:49}
}
// Colour extinction in water and two moving layers of sunlight caustics.
const vertex=`
 varying vec3 pos, n, tone;
 void main(){
  vec3 p=position; n=normal;
  #ifdef USE_INSTANCING
   p=(instanceMatrix*vec4(p,1.)).xyz;
   n=normalize(mat3(instanceMatrix)*normal);
   tone=instanceColor;
  #else
   tone=color;
  #endif
  pos=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`
function calcite(uniforms){
 return new T.ShaderMaterial({uniforms,vertexColors:true,vertexShader:vertex,fragmentShader:`
 varying vec3 pos, n, tone;
 uniform float t,quality;uniform sampler2D noise;
 void main(){
  vec2 p=pos.xz+pos.y*vec2(.31,-.63);
  vec2 grainUV=pos.xz+pos.y*vec2(.013,.95);
  vec3 crust=texture2D(noise,grainUV*vec2(.713,.906)).xyz;
  vec3 grit=quality<.5?vec3(.50,.50,.38):texture2D(noise,grainUV*2.85).xyz;
  float band=quality<.5?0.:sin((crust.z+.156*grit.z)*46.);
  float hue=max(tone.r,max(tone.g,tone.b));
  vec3 a=texture2D(noise,p*.107+t*vec2(.004,.009)).rgb;
  float f=texture2D(noise,p.yx*.195+vec2(-t*.01,0.)+a.xy*.012).z;
  float lacuna=.85*pow(clamp(1.-abs(f-.484)*6.3,0.,1.),4.);
  float granule=grit.x;
  vec3 N=normalize(n+(crust.yxz-.48)*1.15+(grit.xyz-.49)*.93);
  float facing=max(0.,dot(N,normalize(cameraPosition-pos)));
  float edge=pow(1.-facing,3.);
  float pores=smoothstep(.44,.58,grit.z)*smoothstep(.31,.36,crust.z);
  float sunny=max(0.,dot(N,normalize(vec3(-.38,.91,.22))));
  float caustic=1./(1.+860.*pow(abs(.41*a.z+.59*f-.456),2.));
  float fill=.31+.24*max(0.,N.y);
  vec3 rgb=tone*(vec3(.45,.96,1.02)*fill+vec3(1.,1.28,1.1)*sunny*(.62+1.09*caustic+lacuna));
  rgb*=.56+.69*granule+.98*(crust.z-.335)+.13*band-.4*pores;
  rgb+=vec3(.29,.75,.74)*edge*(.034+.09*hue+.07*sunny);
  rgb*=.65+.5*smoothstep(.03,1.1,pos.y)+.45*smoothstep(.42,.67,hue);
  float d=max(length(cameraPosition-pos)-2.3,0.);
  rgb=mix(vec3(.001,.083,.174),rgb,exp(-vec3(.127,.084,.064)*d));
  rgb+=vec3(.0,.057,.074)*smoothstep(4.,14.,d);
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
}
// A branching coral colony is an instanced skeleton. Each branch grows from
// the preceding tip. Reefs, polyps and fans occupy different depths.
function shoal(scene,uniforms){
 const material=calcite(uniforms),ground=new T.PlaneGeometry(60,60,94,94)
 ground.rotateX(-pi/2)
 const p=ground.attributes.position,tones=[]
 const elevation=(x,z)=>.103*sin(1.51*x+z*.32)+.077*cos(z*2+.32*x)+.064*cos(x*2.5+z*.7)
 const tint=new T.Color()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  p.setY(i,elevation(x,z)-.165)
  const a=.74+.26*rand(i+905)
  tones.push(.84*a,.675*a,.468*a)
 }
 ground.computeVertexNormals()
 ground.setAttribute('color',new T.Float32BufferAttribute(tones,3));mount(scene,ground,material,0,0,0,false)
 const matrix=new T.Object3D(),levels=[]
 function add(geom,limit,low,mid=geom){
  const obj=new T.InstancedMesh(geom,material,limit);scene.add(obj);obj.count=0
  if(low)levels.push({obj,shapes:[low,mid,geom]})
  return (point,scale,color,q,amplitude=1)=>{
   if(obj.count>=limit)return
   matrix.position.copy(point);matrix.scale.fromArray(scale)
   if(q)matrix.quaternion.copy(q);else matrix.rotation.set(0,0,0)
   matrix.updateMatrix();obj.setMatrixAt(obj.count,matrix.matrix)
   obj.setColorAt(obj.count++,tint.set(color).multiplyScalar(amplitude))
  }
 }
 function rock(detail){
 const stone=new T.IcosahedronGeometry(1,detail)
 for(let i=0;i<stone.attributes.position.count;i++){
  const attr=stone.attributes.position,a=V().fromBufferAttribute(attr,i)
  a.multiplyScalar(.91+.091*sin(a.x*6+a.y*3-a.z*4)+.058*cos(a.z*16))
  attr.setXYZ(i,a.x,a.y,a.z)
 }
 stone.computeVertexNormals()
 return stone
 }
 const pebble=add(rock(2),449,rock(0),rock(1))
 const stalk=add(new T.CylinderGeometry(.655,1,1,5,1,true),4560,new T.CylinderGeometry(.655,1,1,3,1,true),new T.CylinderGeometry(.655,1,1,4,1,true))
 const bud=add(new T.IcosahedronGeometry(1,0),3200,new T.OctahedronGeometry(1))
 const sponge=add(new T.LatheGeometry([[.53,-.5],[.92,-.36],[1,.18],[.84,.45],[.75,.5],[.59,.475],[.52,.381]].map(a=>new T.Vector2(...a)),9),150)
 const hole=add(new T.CircleGeometry(.565,10),150)
 const fan=add(new T.SphereGeometry(1,13,6),340,new T.SphereGeometry(1,6,4),new T.SphereGeometry(1,9,5))
 const flick=(a,b,c)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c))
 let seq=370
 const rnd=()=>rand(seq++)
 function bifurcate(base,end,r,color,depth){
  const a=end.clone().sub(base),len=a.length()
  stalk(base.clone().lerp(end,.5),[r,len*1.12,r],color,new T.Quaternion().setFromUnitVectors(up,a.normalize()),.69+depth*-.09)
  if(!depth){
   bud(end,[r*.84,r*1.12,r*.87],color,null,1.67)
   return
  }
  for(let i=0;i<2;i++){
   const branch=V((i?1:-1)*(.46+.54*rnd()),.71+.43*rnd(),rnd()-.5).addScaledVector(a,.66)
   bifurcate(end,end.clone().addScaledVector(branch.normalize(),len*(.56+.29*rnd())),r*.744,color,depth-1)
  }
 }
 const reefColors=[0xd45239,0xf88d48,0xf695aa,0xc061ac,0xfd5c53,0xfda538,0x75b299,0xbe5645]
 for(let i=0;i<38;i++){
  const side=i%2?1:-1,z=3.52-rnd()*14
  const x=side*(z>-.9?3.33+rnd()*4:1.98+rnd()*9)
  const h=.45+rnd()**2*1.94+(z<-3?1.25:0)
  const color=reefColors[i%8]
  for(let k=0;k<6;k++){
   const r=.48+.74*rnd()
   pebble(V(x+1.66*(rnd()-.5),h*.24-.34,z+1.78*(rnd()-.5)),[r,.42*h+.356,r*.821],[0x806953,0x456557,0x598570,0x47474c,0x936840][k%5],flick(.28*rnd(),rnd(),rnd()*.35))
  }
  const grow=.52+rnd()*.84
  if(i%3!==2)for(let j=0;j<5;j++){
   const base=V(x+.87*(rnd()-.5),.51*h,z+.78*(rnd()-.5))
   const len=grow*(.19+rnd()*.22)
   bifurcate(base,base.clone().add(V((rnd()-.5)*.423,len,(rnd()-.5)*.29)),.032+.035*rnd(),color,4)
  }
  // The horizontal colonies form nested overhangs with light-catching tips.
  if(i%3)for(let j=0;j<12;j++){
   const a=j*2.39,r=.21+rnd()*.45,offset=(j/12)**.51
   const center=V(x+.86*cos(a)*offset,h*(.78-.34*offset)+grow*(.74-.59*offset),z+.72*sin(a)*offset)
   const q=flick((rnd()-.53)*.61,0,cos(a)*.29)
   fan(center,[r,.093*r+.018,r*.68],i%4===2?0xc58643:color,q,.52+.55*rnd())
  }
  const shade=i%3?0xbc608e:0xef8c32
  if(i%2===0)for(let j=0;j<6;j++){
   const h0=.29+.53*rnd(),r=.044+rnd()*.082
   const center=V(x+side*(rnd()-.5)-.62*side,h*.476+h0/2,z+.69*rnd())
   const q=flick(.32*rnd(),0,.63*(rnd()-.5)),top=center.clone().add(V(0,.39*h0,0).applyQuaternion(q))
   const edge=q.clone().multiply(flick(-pi/2,0,0))
   sponge(center,[r,h0,r],shade,q,.8)
   hole(top,[r,r,r],0x3a1428,edge)
  }
 }
 for(let i=0;i<190;i++){
  const x=18*(rnd()-.5),z=-10+15*rnd(),r=.026+rnd()**3*.23
  pebble(V(x,elevation(x,z)-.152,z),[r,r*.442,.72*r],i%2?0x827161:0xc4ac8e,flick(.1,rnd()*3,0))
 }
 // Delicate sea anemone underneath the specimen.
 for(let j=0;j<285;j++){
  const a=j*2.394,r=Math.sqrt(rnd())*1.07
  const origin=V(-1.59+r*cos(a),.12,1.08+.72*r*sin(a))
  const dir=V(.52*r*cos(a)+.24*rnd(),.71+.62*rnd()-.42*r,.49*r*sin(a)),w=.019+.022*rnd()
  stalk(origin.clone().addScaledVector(dir,.5),[w,dir.length(),w],j%3?0x93626b:0xb65443,new T.Quaternion().setFromUnitVectors(up,dir.clone().normalize()))
  bud(origin.add(dir),[w,w*1.72,w],j%4?0xf5c094:0xb4db9b)
 }
 // All corals keep their complete branching structure at every level.
 // Changing the base geometry preserves both instance buffers and colours.
 let detail=2
 return {
  set(level){
   if(level===detail)return
   detail=level
   for(const {obj,shapes} of levels)obj.geometry=shapes[level]
  },
  dispose(){
   for(const {obj,shapes} of levels)
    for(const g of new Set(shapes))if(g!==obj.geometry)g.dispose()
  }
 }
}

function lagoon(scene,uniforms){
 const sea=mount(scene,new T.PlaneGeometry(80,80,130,112),new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
  vertexShader:`uniform float t;varying vec3 world;
   void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    world.y+=.028*sin(world.x*2.18+world.z+t*1.1)+.041*cos(world.z*2.84+world.x*.37+t*.84);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`uniform sampler2D noise;uniform float t,quality;varying vec3 world;
   void main(){
    vec3 v=normalize(world-cameraPosition);
    vec2 p=world.xz;
    vec3 n=texture2D(noise,p*vec2(.162,.281)+vec2(.03,-.016)*t).xyz;
    vec3 m=quality<.5?vec3(.5):texture2D(noise,p.yx*vec2(.541,.39)-t*.017).xyz;
    vec3 d=normalize(v+vec3(.327*(n.x-.5)+.097*(m.y-.5),0.,.346*(m.x-.5)+.64*(n.y-.5)));
    float h=abs(d.y);
    float nearWater=1.-smoothstep(3.9,5.59,cameraPosition.y);
    float glint=texture2D(noise,p*.096+n.yx*.072+m.xy*.024+vec2(.01*t,.018*t)).z;
    float sun=pow(max(.0,dot(d,normalize(vec3(-.36,.66,-.71)))),21.);
    float lace=pow(clamp(n.x*.846+m.y*.495,.0,1.),6.);
    vec3 c=mix(vec3(.001,.102,.195),vec3(.116,.619,.796),smoothstep(.24,.83,h));
    c*=.24+1.08*glint+2.1*(n.y-.33)+.67*(m.x-.5);
    c+=vec3(.73,.96,.99)*(sun*1.85+lace*.64+smoothstep(.618,.78,n.x+glint*.24)*.57);
    float fade=smoothstep(.032,.39,abs(v.y));
    float clear=mix(1.-smoothstep(-.43,1.92,world.z),1.,nearWater);
    gl_FragColor=vec4(c,clear*mix(.95,.966*fade,nearWater));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }),0,5.65,0,false)
 sea.rotation.x=-pi/2
 const wall=mount(scene,new T.SphereGeometry(56,50,32),new T.ShaderMaterial({
  uniforms,depthWrite:false,side:T.BackSide,
  vertexShader:`varying vec3 p;
  void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D noise;uniform float t;varying vec3 p;
   void main(){
    vec3 d=normalize(p-cameraPosition);
    float u=smoothstep(-.41,.88,d.y);
    vec3 c=mix(vec3(.001,.028,.084),vec3(.02,.56,.65),u);
    float zen=pow(max(0.,dot(d,normalize(vec3(-.36,.66,-.71)))),12.);
    vec2 q=d.xz/max(.17,d.y+.64);
    float shafts=texture2D(noise,q*.95+vec2(.027*t,0.)).x;
    c+=vec3(.34,.78,1.)*(zen+u*shafts*.18);
    c*=.62+1.51*(shafts-.36);
    vec3 sky=mix(vec3(.53,.907,1.),vec3(.072,.41,.72),smoothstep(0.,.41,d.y));
    float cloud=smoothstep(.46,.71,texture2D(noise,d.xz*.054/max(.016,d.y)+t*.001).z);
    sky+=cloud*.61;
    float air=smoothstep(5.62,5.68,cameraPosition.y+13.*d.y)*smoothstep(4.5,5.62,cameraPosition.y);
    gl_FragColor=vec4(mix(c,sky,air),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}),0,0,0,false)
 wall.renderOrder=100
 // Suspended plankton, each point remains in world space during camera motion.
 const cloud=new T.BufferGeometry()
 const xyz=Float32Array.from({length:1860},(_,j)=>rand(j+87)*(j%3===1?5.54:16)-(j%3===1?0:8))
 cloud.setAttribute('position',new T.BufferAttribute(xyz,3))
 const stars=new T.Points(cloud,new T.ShaderMaterial({
  uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`uniform float t;varying float strength;
   void main(){
    vec3 p=position;
    p.x+=.19*sin(p.z+t*.43);p.z+=.141*sin(p.y+t*.65);p.y=mod(p.y+t*.067,5.56);
    vec4 view=modelViewMatrix*vec4(p,1.);
    strength=.32*smoothstep(-15.,-2.1,view.z)*smoothstep(.0,.63,p.y);
    gl_PointSize=min(8.,13./max(.01,-view.z));gl_Position=projectionMatrix*view;}
  `,fragmentShader:`varying float strength;void main(){
   float d=length(gl_PointCoord-.5);
   gl_FragColor=vec4(.59,.91,1.,strength*(1.-smoothstep(.03,.49,d)));}`
 }))
 scene.add(stars)
 // Volumetric-looking shafts, taper and opacity depend on distance below the surface.
 const beams=new T.Group();scene.add(beams)
 for(let i=0;i<13;i++){
  const r=.16+.33*rand(i)
  const beam=mount(beams,new T.CylinderGeometry(r*.25,r,7.3,7,1,true),
   new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float t;void main(){
     gl_FragColor=vec4(.24,.915,1.,.063*st.y*st.y*(.74+.26*sin(.84*t+st.x*6.28)));}`}),
   -5.31+rand(i*28)*7.23,2.56,-1.28-4.7*rand(i*13),false)
  beam.rotation.z=.374+.117*rand(i+371)
 }
 return (mode,level)=>{
  beams.visible=mode!==1
  const count=level===0?4:level===1?8:13
  for(let j=0;j<13;j++)beams.children[j].visible=j<count
  cloud.setDrawRange(0,level===0?178:level===1?397:620)
 }
}
function opticalRay(scene){
 const world=part(scene),origin=V(0,5.65,0)
 const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,fog:false,toneMapped:false,transparent:opacity<1,opacity,depthWrite:opacity===1})
 const cyan=0x86fff2,gold=0xffce51
 function beam(color){
  const axis=part(world)
  for(const [r,a] of [[.026,1],[.077,.124],[.164,.041]]){
   const tube=mount(axis,new T.CylinderGeometry(r,r,1,12),basic(color,a),0,.5,0,false)
   if(a<1)tube.material.blending=T.AdditiveBlending
  }
  const v=V()
  return (from,to)=>{
   axis.position.copy(from);v.subVectors(to,from)
   axis.scale.y=v.length();axis.quaternion.setFromUnitVectors(up,v.normalize())
  }
 }
 const air=beam(gold),water=beam(cyan)
 const emitter=part(world)
 const chrome=new T.MeshStandardMaterial({fog:false,color:0x30566d,metalness:.81,roughness:.25})
 for(const [r,y,h,mat] of [[.233,.27,.57,chrome],[.246,.13,.055,basic(gold)],[.21,-.012,.053,basic(0xfffcdb)],[.219,.58,.097,chrome]]){
  mount(emitter,new T.CylinderGeometry(r,r,h,32),mat,0,y,0,false)
 }
 const normal=part(world)
 const marks=new T.InstancedMesh(new T.CylinderGeometry(.014,.014,.147,6),basic(0xf8ffff,.8),27)
 const translation=new T.Matrix4()
 for(let i=-13;i<=13;i++)marks.setMatrixAt(i+13,translation.makeTranslation(0,origin.y+i*.275,0))
 normal.add(marks)
 mount(world,new T.SphereGeometry(.097,18,12),basic(0xfff5c3),0,origin.y,0,false)
 function arc(sign,hex){
  const o=part(normal,0,5.65,.004)
  const ring=mount(o,new T.RingGeometry(.93,.982,78,1,0,pi*.5),basic(hex),0,0,0,false)
  ring.rotation.z=sign===1?pi*.5:-pi*.5
  return r=>ring.geometry.setDrawRange(0,6*Math.round(r/(pi*.5)*78))
 }
 const airArc=arc(1,gold),waterArc=arc(-1,cyan)
 const point=V(),end=V()
 const spot=mount(world,new T.RingGeometry(.19,.222,36),basic(cyan),0,0,0,false)
 spot.rotation.x=-pi/2
 return ({state,mode})=>{
  const I=state.incident*pi/180,R=state.refracted*pi/180
  const x=5.59*Math.tan(R)
  point.set(-sin(I)*3.89,5.65+cos(I)*3.89,0)
  end.set(x,.06,0)
  air(point,origin);water(origin,end)
  emitter.position.copy(point);emitter.rotation.z=I
  spot.position.copy(end)
  normal.visible=mode===1;airArc(I);waterArc(R)
 }
}
// Streamlined damselfish, modelled from cross sections. Keep all 42 bodies,
// reflective scales, eyes and dorsal fins in the same instanced draw.
function damselfish(){
 const p=[],colors=[],indices=[]
 const add=(x,y,z,c)=>{p.push(x,y,z);colors.push(c.r,c.g,c.b)}
 const sections=[[-1,.03,.2,.09],[-.78,.07,.41,.34],[-.42,.05,.91,.75],[-.1,0,1,1],[.33,.01,.85,.89],[.74,.03,.62,.65],[.94,-.06,.25,.3],[1,-.13,.035,.09]]
 const c=new T.Color(),steps=14
 for(const [i,[x,y,h,r]] of sections.entries())for(let j=0;j<steps;j++){
  const a=tau*j/steps,b=cos(a)
  c.set(b>.5?0x1c5362:b<-.33?0xd9e8ca:0x8cc4b4)
  if(b>.39&&x<.1&&i%2===1)c.multiplyScalar(.37)
  if(x<-.7)c.set(0xd09c49)
  add(x,y+b*h,r*sin(a),c)
  if(i){
   const q=i*steps+j,v=i*steps+(j+1)%steps
   indices.push(q-steps,v-steps,q,q,v-steps,v)
  }
 }
 function fin(a,b,d,shade){
  const q=p.length/3;c.set(shade);for(const v of [a,b,d])add(...v,c)
  indices.push(q,q+1,q+2,q,q+2,q+1)
 }
 fin([-.7,.31,0],[-.69,1.25,0],[.32,.79,0],0x74a9ab)
 fin([-.68,-.3,0],[-.69,-.91,0],[0,-.61,0],0x89b8ac)
 for(const s of [-1,1]){
  const k=p.length/3
  c.set(0x101625)
  for(let i=0;i<8;i++){
   const a=tau*i/8
   add(.678+.072*cos(a),.186+.16*sin(a),s*(.717-.075*cos(a)-.034*sin(a)),c)
   if(i>=2)indices.push(k,k+i-1,k+i,k,k+i,k+i-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function reef(scene,assets){
 const t={value:0},map=windField(),uniforms={noise:{value:map},t,quality:{value:2}}
 scene.fog=new T.FogExp2(0x0d879b,.079);scene.environmentIntensity=.44
 const key=new T.DirectionalLight(0xfff5d8,3.49)
 key.position.set(-4,9,4)
 scene.add(key,new T.HemisphereLight(0xb3faff,0x376673,1.46))
 const rays=lagoon(scene,uniforms)
 const coral=shoal(scene,uniforms)
 const update=opticalRay(scene)
 let fish
 if(assets.fish){
  const tex=new T.Texture(assets.fish);tex.needsUpdate=true;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  fish=clownfish(tex,waterLighting(t));scene.add(fish.root)
  fish.root.scale.setScalar(.473)
 }
 const school=part(scene)
 const body=damselfish(),hull=new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.46})
 const fins=new T.BufferGeometry(),tip=new T.MeshStandardMaterial({color:0xfac660,side:T.DoubleSide,roughness:.51})
 fins.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.18,.18,0,-.10,0,0,-.18,-.18,0],3))
 fins.setIndex([0,1,2,0,2,3]);fins.computeVertexNormals()
 const group=new T.InstancedMesh(body,hull,42),tails=new T.InstancedMesh(fins,tip,42)
 school.add(group,tails);group.frustumCulled=tails.frustumCulled=false
 const xform=new T.Object3D()
 return {step(frame,time,dt,instant,camera,level=2){
  t.value=time;update(frame);rays(frame.mode,level)
  const p=camera?.position
  const near=p?(p.x+1.315)**2+(p.y-2.52)**2+(p.z-1.132)**2<31:frame.mode===2
  uniforms.quality.value=level
  coral.set(near&&level===0?1:level)
  if(fish){
   fish.update(time,near?2:level)
   fish.root.position.set(-1.315+.26*sin(time*.66),2.52+.136*sin(time*.82),1.132+.124*cos(time*.84))
   fish.root.rotation.y=-.13+.141*sin(time*.52)
  }
  const count=level===0?16:level===1?30:42
  group.count=tails.count=count
  for(let slot=0;slot<count;slot++){
   const i=slot%2?21+(slot>>1):slot>>1
   const a=time*.121+rand(i+411)*1.598+(i>21?pi:0),r=5.2+2.03*rand(i*71)
   const k=.61+.76*rand(i+892)
   xform.position.set(sin(a)*r,2.39+rand(i*11)*1.96+.21*sin(i+time),cos(a)*r-4.66)
   xform.rotation.set(0,a,.047*cos(2*time+i),'YXZ')
   xform.scale.set(.247*k,.092*k,.044*k);xform.updateMatrix();group.setMatrixAt(slot,xform.matrix)
   xform.translateX(-.224*k);xform.rotation.y+=.57*sin(time*7+i)
   xform.scale.set(.671*k,.649*k,.17*k);xform.updateMatrix();tails.setMatrixAt(slot,xform.matrix)
  }
  group.instanceMatrix.needsUpdate=tails.instanceMatrix.needsUpdate=true
 },dispose(){coral.dispose();map.dispose()}}
}

import {T,C,PI,TAU,cos,sin,fmt,clamp,collection} from './kit.js'
import {frac,slide,seed,bulbGlass} from './labware.js'
import {dial} from './instruments.js'

// Preview the relative hues of visible wavelengths. This is deliberately a
// display palette, not a spectrophotometric simulation of perceived intensity.
const hues=[0x8341ff,0x3a64ff,0x1493ff,0x00e4d3,0x40e773,0xbeef17,0xffdd30,0xff9621,0xff5426,0xff2534,0xe6162f]
export function spectrum(nm){
 const q=clamp((nm-400)/30,0,10),i=Math.min(9,Math.floor(q))
 return new T.Color(hues[i]).lerp(new T.Color(hues[i+1]),q-i)
}
export function slitPattern(t){
 const wavelength=400+300*t,spacing=.002*wavelength
 return {wavelength,spacing,light:y=>cos(PI*y/spacing)**2}
}
function carrier(l,y=-1.764){
 const g=l.group([0,y,0]),navy=l.enamel(0x173450),silver=l.brushed()
 for(const x of [-3.693,3.693]){
  l.box([x,-.198,0],[.974,.326,2.717],navy,g,.115);l.disk([x,-.4,0],[1.518,2.329],.874,g)
  for(const s of [-1,1])l.cylinder([x,-.081,1.084*s],[x,-.022,s*1.084],.089,silver,g)
 }
 for(const s of [-1,1])l.cylinder([-4.223,0,s*.561],[4.223,0,s*.561],.089,silver,g,32)
 l.box([0,-.1,0],[8.337,.197,.452],silver,g,.037)
 const ticks=collection(l,new T.BoxGeometry(),l.light(0x263f58),81,g)
 for(let j=0;j<=80;j++)ticks.add([-4+.1*j,.006,0],[.012,.012,j%5?.123:.28]);ticks.flush()
 return (x,h,r=.174)=>{
  const post=l.group([x,0,0]);l.box([0,y+.095,0],[.719,.253,1.454],navy,post,.051)
  l.cylinder([0,y+.082,.634],[0,y+.082,.882],.112,l.brushed(0xe39f4d),post)
  l.cylinder([0,y+.162,0],[0,h,0],r,silver,post,36)
  return post
 }
}
function illuminator(l,g,x,y){
 const metal=l.brushed(0xa3b8c9),navy=l.enamel(0x133c65),brass=l.brushed(0xea9639)
 const light=l.group([x,y,0],g)
 for(const [a,b,r,m]of [[-1.479,-1.334,.422,metal],[-1.357,-.417,.436,navy],[-.462,-.342,.447,brass],[-.343,-.083,.351,metal],[-.136,0,.317,navy]])l.cylinder([a,0,0],[b,0,0],r,m,light,56)
 for(let j=0;j<7;j++)l.hoop([-.518-.074*j,0,0],.439,.013,metal,light,'x')
 const spot=l.light(0xf6cd36).clone();l.cylinder([0,0,0],[.026,0,0],.22,spot,light,48)
 l.cylinder([-1.114,.364,0],[-1.114,.499,0],.11,brass,light)
 return {light,spot}
}
function luminousPlane(l,pos,w,h,code){
 const material=new T.ShaderMaterial({uniforms:{tint:{value:new T.Color()},pitch:{value:1},phase:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`varying vec2 v;uniform vec3 tint;uniform float pitch,phase;
  void main(){${code}
  #include <colorspace_fragment>
  }`,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false})
 const mesh=l.mesh(new T.PlaneGeometry(w,h),material,pos)
 return {mesh,update(col,p,t){material.uniforms.tint.value.copy(col);material.uniforms.pitch.value=p;material.uniforms.phase.value=t}}
}
export function doubleSlit(l){
 const mount=carrier(l,-1.86),h=.357,slits=-1.442,screen=3.296,navy=l.enamel(0x102e4b),steel=l.brushed(),distance=screen-slits
 const source=illuminator(l,mount(-3.467,-.066),.739,h)
 const door=mount(slits,-.9),wall=mount(screen,-1.178)
 for(const s of [-1,1]){
  l.box([0,h+s*.69,0],[.084,1.087,1.953],navy,door,.029)
  l.box([0,h,1.021*s],[.123,2.546,.107],steel,door,.033)
  l.box([0,h+s*1.533,0],[.131,.103,2.634],steel,wall,.026)
  l.box([0,h,s*1.257],[.109,3.116,.073],navy,wall,.024)
 }
 l.box([0,h,0],[.083,.186,1.953],navy,door,.017)
 l.box([0,h,0],[.079,3.035,2.496],l.mat(0x08111c,.019,.824),wall,.022)
 const beam=l.light(C.blue,.48).clone();l.cylinder([-2.733,h,0],[slits-.02,h,0],.188,beam,l.root,40)
 const strokes=[-1,1].map(s=>l.box([-.002,h+s*.12,0],[.088,.039,1.421],l.light(C.white),door,.014))
 const plane=luminousPlane(l,[screen-.045,h,0],2.434,2.967,`
    float y=(v.y-.5)*2.967, x=(v.x-.5)*2.434;
    float wave=cos(y*3.141592654/pitch);
    float envelope=exp(-x*x*1.16-y*y*.28);
    float intensity=wave*wave*envelope;
    gl_FragColor=vec4(tint*intensity*1.55+vec3(.007,.013,.023),1.);`)
 plane.mesh.rotation.y=-PI/2;plane.mesh.renderOrder=5
 // Correlated fringes on the receiver. In the central plane, curved stripes
 // represent portions of wavefronts emerging from the two enlarged slits.
 const waves=luminousPlane(l,[(screen+slits)/2,h,0],distance-.109,2.927,`
    vec2 p=vec2(v.x*4.738,(v.y-.5)*2.927);
    vec2 a=vec2(p.x,p.y+.12), b=vec2(p.x,p.y-.12);
    float w1=cos(6.2831853*(length(a)/(.16*pitch+.16)-phase));
    float w2=cos(6.2831853*(length(b)/(.16*pitch+.16)-phase));
    float amp=pow(.5+.25*(w1+w2),4.);
    float spread=1.-smoothstep(.06+.298*p.x,.19+.38*p.x,abs(p.y));
    gl_FragColor=vec4(tint*.829,.021*spread+.433*spread*amp);`)
 const bracket=l.group([screen-.086,h,1.287]);l.cylinder([0,0,0],[0,0,.173],.014,steel,bracket)
 const tick=l.cylinder([0,0,0],[0,0,.173],.014,steel,bracket),mark=l.cylinder([0,0,.152],[0,.2,.152],.012,l.light(C.gold),bracket)
 const tag=l.callout([0,0,0],'',C.gold,tick,[.746,.855])
 l.callout([0,h+.132,.821],'双缝 0.5 mm',C.blue,door,[.136,1.296],'detail')
 const input=l.callout([-.628,.269,.143],'',C.sky,source.light,[-.45,.786]);l.callout([screen-.056,h,0],'中央亮纹',C.mint,l.root,[1.345,-.74])
 for(const part of [plane.mesh,wall,bracket,source.light])slide(l,part,'左右拖动光源或条纹屏改变波长',2.931)
 l.handle(source.light,1/3,'换成 500 nm 光');l.handle(wall,(_,t)=>t>.499?0:1,'比较最疏与最密的条纹')
 return {pose:[-.686,.237,1],size:[9.765,6.357],clock:true,update(t,p){
  const {wavelength,spacing}=slitPattern(t),col=spectrum(wavelength),pitch=spacing*.247
  beam.color.copy(col);source.spot.color.copy(col);plane.update(col,pitch,0);waves.update(col,pitch,1.6*p)
  strokes.forEach(m=>{m.material=source.spot});tick.position.y=pitch;mark.position.y=.5*pitch;mark.scale.y=pitch
  tag.text='间距 '+fmt(spacing,3)+' mm';input.text=fmt(wavelength,0)+' nm'
  return `波长 ${input.text} · 条纹${tag.text} · 屏距 1 m`
 }}
}
// At threshold the maximum kinetic energy just reaches zero. Distinguish
// this from no emission: the left branch has no kinetic energy to plot.
export function emission(t){
 const photon=1+4*t,work=2,kinetic=photon<work?null:photon-work
 return {photon,work,kinetic,speed:Math.sqrt(kinetic??0)}
}
export function photoelectric(l){
 const y=.216,metal=l.brushed(0xc0ccda),navy=l.enamel(0x0a446b),brass=l.brushed(0xe7a151)
 const bench=l.group([0,-1.989,0])
 l.box([0,0,0],[7.772,.36,2.709],navy,bench,.144);l.box([0,.128,0],[7.779,.126,2.719],metal,bench,.071)
 l.disk([0,-.235,0],[5.63,2.429],.889,bench)
 for(const s of [-1,1])for(const z of [-1.085,1.085]){
  const x=s*3.52
  l.cylinder([x,-.223,z],[x,-.155,z],.14,navy,bench);l.cylinder([x,.177,z],[x,.204,z],.082,navy,bench,12)
 }
 const enclosure=l.group([0,y,0]);enclosure.rotation.z=-PI/2
 const profile=[]
 for(let j=0;j<=17;j++){
  const a=j*PI/34;profile.push([.218+1.051*sin(a),-1.245-.84*cos(a)])
 }
 profile.push([1.269,1.245]);for(let j=16;j>=0;j--){const a=j*PI/34;profile.push([.218+1.051*sin(a),1.245+.84*cos(a)])}
 const body=bulbGlass(l,enclosure,profile)
 for(let s of [-1,1]){
  l.cylinder([s*1.927,y,0],[s*2.191,y,0],.224,brass)
  l.cylinder([s*1.421,y,0],[s*2.408,y,0],.084,metal)
  l.cylinder([s*2.207,-1.825,0],[s*2.207,y,0],.128,navy)
  l.cylinder([s*2.207,-1.823,0],[s*2.207,-1.627,0],.357,metal)
  l.hoop([s*1.226,y,0],1.274,.032,l.glass(0x3479a5,.533),l.root,'x')
 }
 // Broad emitting surface and an open collector, allowing the beam to pass
 // from the right through the mesh without intersecting an opaque plate.
 const target=l.cylinder([-1.533,y,0],[-1.368,y,0],.941,l.brushed(0xa7b4c4),l.root,64)
 l.hoop([-1.39,y,0],.904,.043,brass,l.root,'x')
 l.hoop([1.464,y,0],.892,.054,metal,l.root,'x')
 for(let j=-4;j<=4;j++){
  const z=.169*j,H=Math.sqrt(.892**2-z*z)
  l.cylinder([1.464,y-H,z],[1.464,y+H,z],.012,metal,l.root,10)
 }
 const source=illuminator(l,l.root,2.657,1.792);source.light.rotation.z=PI+.317
 const stand=l.group([3.417,0,.006]);l.cylinder([0,-1.817,0],[0,1.718,0],.081,metal,stand);l.cylinder([0,-1.809,0],[0,-1.603,0],.277,navy,stand)
 const light=l.light(0x3973eb,.199).clone();l.cylinder([2.647,1.799,0],[-1.369,.481,0],.235,light,l.root,48)
 const packets=collection(l,new T.SphereGeometry(1,16,12),l.light(C.white),32),cloud=collection(l,new T.SphereGeometry(1,18,12),l.enamel(0x0575d6),34)
 l.callout([-1.421,.679,.735],'逸出功 2 eV',C.gold,l.root,[-1.327,.894])
 const label=l.callout([-.212,.196,0],'',C.blue,source.light,[.102,.779]),released=l.callout([0,-.117,.609],'',C.blue,l.root,[.18,-.781])
 const range=l.group([0,-1.739,1.028]);l.box([0,0,0],[4.98,.079,.371],navy,range,.034)
 for(let j=0;j<=20;j++)l.box([-2.282+j*.2282,.053,.068],[.022,.031,j%5?.079:.197],l.light(j===5?C.coral:0xe9faff),range)
 const knob=l.group([0,.14,0],range)
 l.box([0,0,0],[.347,.207,.487],l.enamel(0x086fda),knob,.05);l.box([0,.106,0],[.044,.015,.396],l.light(C.white),knob)
 for(const part of [knob,source.light,body])l.drag(part,'左右拖动蓝色滑块或灯头改变光子能量',(d,v)=>v+d.x/4.564)
 l.handle(target,.25,'恰好达到逸出功');l.handle(knob,.25,'定位到阈值 2 eV')
 return {size:[9.705,6.447],pose:[.25,.263,1],clock:true,update(t,p){
  const {photon,kinetic,speed}=emission(t),tone=spectrum(clamp(1240/photon,400,700))
  source.spot.color.copy(tone);light.color.copy(tone);knob.position.x=(t-.5)*4.564
  packets.clear();cloud.clear()
  for(let j=0;j<32;j++){
   const a=frac(1.343*p+seed(j,11)),d=TAU*seed(j,3),r=seed(j,43)
   packets.add([2.622-3.987*a,1.797-1.318*a+.211*r*cos(d),.219*r*sin(d)],[.065,.031,.031],tone,[0,0,.317])
  }
  if(speed>0)for(let j=0;j<28;j++){
   const u=frac(speed*p*.681+seed(j,0)),a=TAU*seed(j,91),r=.178+.431*seed(j,44)
   cloud.add([-1.31+2.707*u,y+.211*(1-u)+r*cos(a),r*sin(a)],[.046,.046,.046])
  }
  packets.flush();cloud.flush();label.text=`光子 ${fmt(photon,2)} eV`
  released.text=kinetic===null?'没有光电子':kinetic===0?'刚到阈值':'最大初动能 '+fmt(kinetic,2)+' eV'
  return `${label.text} · ${kinetic===0?'恰好达到阈值 · 最大初动能 0 eV':released.text}`
 }}
}

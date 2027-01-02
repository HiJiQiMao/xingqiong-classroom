import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {tubeMeasures} from '../../library/rigs/gas-lab.js'
import {kit,mount,part,surface,pi,tau,V,sin,cos} from './kit.js'
import {rand,bound,mix} from '../state.js'

// Both inverted collectors are cylinders with identical bores. The solid
// plungers stop at zero so the numbered scale measures all of the trapped gas.
const zero=5.68,division=.52,base=.684,radius=.48,offset=.94
const up=V(0,1,0),silver=0xbacbd4,carbon=0x18334a,porcelain=0xe5ebef
const blue=0x0065cf,ruby=0xd32919
const smooth=t=>{const a=bound(t);return a*a*(3-2*a)}

export function electrolysisPose({mode}){
 if(mode===1)return {eye:[0,4.1,8.17],focus:[0,4.06,0],fov:36}
 if(mode===2)return {eye:[-.62,2.36,1.927],focus:[-offset,1.874,.076],fov:31}
 if(mode===3)return {eye:[.18,3.58,8.61],focus:[0,3.1,0],fov:33}
 return {eye:[2.05,4.91,13.53],focus:[.44,3.06,0],fov:36.7}
}

const vertex=`
varying vec3 wp,N,L;
varying vec2 q;
void main(){
 vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 p=modelMatrix*p;
 wp=p.xyz;N=normalMatrix*normal;L=position;q=uv;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const shared=`
varying vec3 wp,N,L;
varying vec2 q;
uniform float sec,detail,progress;
float sat(float a){return clamp(a,0.,1.);}
float g(float x, float w){return exp(-x*x*w);}
float band(float x,float width,float blur){return 1.-smoothstep(width,width+blur,abs(x));}
float hash(vec2 v){
 vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
vec3 lab(vec3 R){
 float x=R.x-.036*R.y;
 vec3 sky=mix(vec3(.327,.573,.67),vec3(.94,.99,1.),smoothstep(-.38,.32,R.y));
 sky*=1.-.75*band(x-.54,.128,.073)-.59*band(x+.59,.043,.076);
 sky+=vec3(1.34,1.47,1.6)*band(x+.739,.048,.07);
 sky+=vec3(.95,1.17,1.36)*(band(x+.45,.031,.019)+band(x-.696,.015,.011));
 sky+=vec3(.81,1.,1.33)*band(x-.874,.053,.094);
 sky+=vec3(1.28,1.09,.96)*band(R.y+.61,.031,.016);
 return sky;
}
vec3 V(){return normalize((viewMatrix*vec4(cameraPosition-wp,0.)).xyz);}
`
function optical(uniforms,body,modifiers={},v=vertex){
 const m=new T.ShaderMaterial({vertexShader:v,fragmentShader:shared+body,uniforms,...modifiers})
 m.forceSinglePass=true
 return m
}
const clear={transparent:true,depthWrite:false}
function sheet(root,geometry,material,x,y,z,order){
 const o=mount(root,geometry,material,x,y,z,false)
 o.renderOrder=order
 return o
}
function vessel(profile,n=96){
 return new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),n)
}

// Draw a soft-focus lab behind the work surface, with diffuse glazing,
// dark mullions and a row of out-of-focus backlit sample vials.
function lighting(root,b,u,scene){
 const sky=optical(u,`
 void main(){
  vec3 ray=normalize(wp-cameraPosition);
  vec2 uv=vec2(atan(ray.x,-ray.z)*2.1,ray.y*4.);
  float a=uv.x+.045;
  float sunlight=g(a+1.,.48);
  vec3 c=mix(vec3(.45,.638,.731),vec3(.952,.982,.995),sunlight*.76+.2*smoothstep(-.4,.46,uv.y));
  float framing=band(fract(a*.92-.17)-.5,.032,.084);
  c*=1.-framing*.436;
  c+=vec3(.09,.128,.134)*band(fract(a*.92-.226)-.5,.012,.063);
  c=mix(c,vec3(.24,.378,.48),.55*band(uv.y+.34,.027,.105));
  c=mix(c,vec3(.312,.51,.63),.79*(1.-smoothstep(-.99,-.32,uv.y)));
  c+=vec3(.184,.21,.224)*band(uv.y+.51,.014,.096);
  float p=a*4.3+.06;
  float i=floor(p);
  float dx=fract(p)-.5;
  float z=hash(vec2(i,7.61));
  float off=.08+.62*hash(vec2(i,21.7));
  float vial=band(dx,.131,.27)*(smoothstep(-.51,-.28,uv.y)-smoothstep(-.4+off,-.23+off,uv.y));
  vec3 ink=mix(vec3(.062,.282,.42),vec3(1.,.718,.39),smoothstep(.665,1.,z));
  c=mix(c,ink,vial*.616*smoothstep(.33,.76,abs(a)));
  c+=.174*band(uv.y-1.04,.139,.22);
  if(detail>.5){
   vec2 uv2=uv*5.4;
   vec2 id=floor(uv2);
   float bright=hash(id);
   float d=length(fract(uv2)-.5);
   c+=vec3(.229,.284,.307)*smoothstep(.81,.974,bright)*(1.-smoothstep(.032,.319,d));
  }
  gl_FragColor=vec4(c,1.);
 }`,{side:T.BackSide,depthWrite:false})
 sheet(root,new T.SphereGeometry(110,48,24),sky,0,0,0,-4)
 const desk=optical(u,`
 void main(){
  vec3 n=normalize(cameraPosition-wp);
  vec2 p=wp.xz;
  vec3 c=mix(vec3(.574,.706,.778),vec3(.92,.95,.972),.51+.38*cos(.41*p.x+.61));
  c*=.87+.13*smoothstep(-8.,-1.,wp.z);
  c+=vec3(.69,.84,.91)*g(p.x+1.28,1.68)*(.1+.15*band(p.x+.94,.076,.096));
  c+=vec3(.139,.166,.21)*band(p.x-1.94,.037,.037);
  c+=.032*(hash(floor(wp.xz*114.))-.5);
  // A low-frequency reflection of the stand and the two collecting tubes.
  float y=max(.0,p.y-1.);
  c*=1.-.197*g(abs(p.x)-.94,4.3)*exp(-y*.544);
  c-=vec3(.061,.045,.037)*band(p.x,.294,.51)*g(y-1.26,.54);
  c*=1.-.165*exp(-dot(p,p)*.19);
  vec2 s=abs(p)-vec2(2.182,1.461),b=abs(p-vec2(3.42,-.23))-vec2(.973,.915);
  float sdf=min(length(max(s,0.)),length(max(b,0.)));
  float contact=exp(-26.*sdf)+.6*exp(-7.1*sdf)+.31*exp(-1.23*sdf);
  c*=1.-.421*contact;
  // Ground reflected colour stretches toward the viewer at grazing angles.
  vec3 incident=normalize(wp-cameraPosition);
  vec2 m0=p+incident.xz*abs(incident.y);
  float reflection=band(m0.x,2.11,.329)*smoothstep(1.35,1.73,p.y);
  c-=vec3(.243,.274,.28)*reflection*g(p.y-1.72,10.1);
  c-=vec3(.384,.325,.26)*band(m0.x-3.3,.991,.123)*smoothstep(.6,.79,p.y)*g(p.y-1.38,1.68);
  gl_FragColor=vec4(c,1.);
 }`)
 sheet(root,new T.PlaneGeometry(124,20),desk,0,0,1.2,-1).rotation.x=-pi/2
 const sun=new T.DirectionalLight(0xfff4e8,2.08)
 sun.position.set(-5,9,5)
 const edge=new T.DirectionalLight(0xb9eaff,2.81)
 edge.position.set(4,5,-7)
 scene.add(sun,edge,new T.HemisphereLight(0xf6ffff,0x7896b2,.83))
 b.shade(root,[.07,.008,.18],6,3.3)
 b.shade(root,[-.1,.006,.56],4,3.3)
}

function media(u){
 const glass=optical(u,`
 void main(){
  vec3 n=normalize(N),v=V(),r=reflect(-v,n);
  float f=pow(1.-sat(dot(v,n)),2.72);
  vec3 env=lab(r);
  float white=smoothstep(1.47,2.34,env.b);
  float dark=1.-smoothstep(.23,.46,env.g);
  vec3 tint=mix(vec3(.832,.966,1.),vec3(.032,.201,.222),smoothstep(.21,.843,f));
  vec3 c=mix(tint,env,.12+.56*white+.33*dark);
  float a=.021+.63*f+.52*white+.22*dark;
  c+=vec3(.47,.661,.771)*band(f-.932,.008,.062);
  float caustic=band(f-.378,.018,.053);
  c=mix(c,vec3(.027,.115,.168),.78*caustic);
  a+=.472*caustic+.19*g(f-.636,41.);
  c+=.043*hash(floor(q*vec2(1800.,3720.)));
  gl_FragColor=vec4(c,min(.97,a));
 }`,clear)
 const liquid=optical(u,`
 void main(){
  vec3 n=normalize(N),v=V();
  float f=pow(1.-sat(dot(n,v)),1.84);
  float glare=band(n.x+.61,.018,.13);
  vec3 c=mix(vec3(.494,.862,.968),vec3(.031,.372,.556),f+.143);
  c+=.107*glare+.054*cos(15.*n.x+1.37);
  c+=.116*band(n.x-.7,.046,.038);
  float h=.087*smoothstep(1.27,2.7,wp.y);
  gl_FragColor=vec4(c,h+.225+.414*f);
 }`,clear)
 const lens=optical(u,`
 void main(){
  float radius=length(L.xz)/.448;
  float edge=smoothstep(.71,.963,radius);
  float light=sin(9.*L.x+cos(sec*.814)*.24);
  vec3 c=mix(vec3(.525,.932,1.),vec3(.072,.407,.566),edge);
  c+=.17*light+.425*band(radius-.874,.006,.041);
  gl_FragColor=vec4(c,.49+.44*edge);
 }`,{...clear,side:T.DoubleSide})
 return {glass,liquid,lens}
}

// Graduations are concentric decals; the longest ticks at the six integer
// readings coincide with the centre of the meniscus, even in profile.
function graduations(){
 const hh=division*6+.344
 const tex=surface(768,2048,(ctx,w,h)=>{
  const step=h*division/hh
  const y=k=>(h-6*step)/2+k*step
  ctx.textBaseline='middle';ctx.textAlign='left'
  ctx.strokeStyle='#0e3653';ctx.fillStyle='#0b3555'
  for(let i=0;i<=30;i++){
   const row=y(i/5)
   ctx.lineWidth=i%5===0?9.6:5.08
   ctx.beginPath();ctx.moveTo(156,row);ctx.lineTo(i%5===0?371:259,row);ctx.stroke()
   if(i%5===0){
    ctx.font='650 104px Segoe UI, sans-serif'
    ctx.fillText(String(i/5),404,row+2)
   }
  }
 })
 return new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false})
}

// One instanced draw per electrode. Each bubble nucleates at a pore,
// detaches and rises to the live liquid level, with smaller satellite bubbles.
function plume(root,u,k,x){
 const ceil={value:zero}
 const vert=`
 varying vec3 wp,N,L;
 varying vec2 q;
 uniform float sec,progress,ceilY;
 attribute vec4 seed;
 void main(){
  float a=seed.x*6.2831853;
  float age=fract(seed.z+sec*(.271+.384*seed.w)+progress*2.74);
  float source=1.161+seed.y*.802;
  float h=max(0.,ceilY-source);
  float y=source+h*pow(age,1.382);
  float r=.088+.193*age*seed.w+.007*cos(seed.x*124.+sec*3.);
  float s=(.006+.037*seed.w*seed.w*seed.w)*smoothstep(0.,.096,age)*(1.-smoothstep(.961,1.,age));
  vec3 drift=vec3(cos(a)*r+.023*age*sin(sec*2.13+a*5.),y,sin(a)*r+.022*age*cos(sec*1.91+a*2.));
  vec3 p=drift+position*s*vec3(1.,1.17-.294*age,1.);
  wp=(modelMatrix*vec4(p,1.)).xyz;
  N=normalMatrix*normal;L=position;q=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`
 const m=optical({...u,ceilY:ceil},`
 void main(){
  vec3 n=normalize(N),v=V();
  float c=sat(dot(n,v));
  float edge=pow(1.-c,1.44);
  vec3 r=reflect(-v,n);
  float light=dot(n,normalize(vec3(-.34,.63,.67)));
  vec3 col=mix(vec3(.172,.62,.768),vec3(.854,.956,.987),.46+.47*n.y);
  col=mix(col,vec3(.019,.143,.217),edge);
  col+=vec3(.892,.969,1.)*(smoothstep(.89,.976,light)+.74*g(n.y+.61,94.));
  col+=.122*lab(r);
  gl_FragColor=vec4(col,.45+.41*edge+.35*smoothstep(.79,.99,light));
 }`,clear,vert)
 const geo=new T.SphereGeometry(1,10,8),count=k?107:214
 const attributes=new Float32Array(count*4)
 for(let i=0;i<attributes.length;i++)attributes[i]=rand(491+i*7+5*k)
 geo.setAttribute('seed',new T.InstancedBufferAttribute(attributes,4))
 const bubbles=new T.InstancedMesh(geo,m,count)
 bubbles.position.x=x;bubbles.frustumCulled=false;bubbles.renderOrder=3;root.add(bubbles)
 return (y,t,level)=>{
  ceil.value=y
  bubbles.visible=t>.0001&&t<.9999
  bubbles.count=Math.round(count*[.38,.67,1][level])
 }
}

function collectors(root,b,u,layer){
 const {post,ring}=b
 const marks=graduations()
 const wall=vessel([[radius+.054,base],[radius+.053,base+.039],[radius,base+.103],[radius,zero+.098],[radius-.018,zero+.111]])
 const inside=new T.CylinderGeometry(.444,.444,1,80,1,true)
 const surfaceMesh=vessel([[.002,0],[.283,0],[.379,.002],[.424,.013],[.449,.047]])
 const updates=[]
 const electrode=b.paint(0xffffff,.447,.53)
 // Sintered dark rods with a fine pitted finish visible under magnification.
 const grit=surface(256,256,(ctx,w,h)=>{
  const pixels=ctx.createImageData(w,h)
  for(let i=0;i<pixels.data.length;i+=4){
   const n=22+228*rand(i)
   pixels.data.set([n,n,n,255],i)
  }
  ctx.putImageData(pixels,0,0)
 })
 grit.colorSpace=T.NoColorSpace;grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.repeat.set(.66,1.3)
 electrode.map=grit;electrode.bumpMap=grit;electrode.bumpScale=.086
 for(const k of [0,1]){
  const side=k?1:-1,x=side*offset,tint=k?ruby:blue
  const collar=part(root,x,zero,0)
  post(collar,0,0,0,.16,.45,0xc9d5dc,'satin',64)
  post(collar,0,0,.066,.194,.513,carbon,'satin',64)
  post(collar,0,0,.174,.503,.515,tint,'satin',64)
  post(collar,0,0,.493,.549,.503,silver,'metal',64)
  post(collar,0,0,.546,.574,.458,carbon,'satin',64)
  ring(collar,[0,.556,0],.42,.014,silver)
  for(let j=0;j<3;j++)ring(collar,[0,.075+.04*j,0],.506,.009,0x6d8295)
  const id=surface(450,168,(c,w,h)=>{
   c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
   c.font='700 115px Segoe UI, sans-serif'
   c.fillText(k?'O₂   +':'H₂   −',w/2,h*.491)
  })
  const cap=new T.CylinderGeometry(.519,.519,.32,48,1,true,-.93,1.86)
  const label=new T.MeshBasicMaterial({map:id,toneMapped:false,transparent:true,depthWrite:false})
  sheet(root,wall,layer.glass,x,0,0,6)
  const water=sheet(root,inside,layer.liquid,x,0,0,4)
  const meniscus=sheet(root,surfaceMesh,layer.lens,x,zero,0,5)
  const pip=part(root,x,zero,0)
  ring(pip,[0,.013,0],.433,.012,0x129cc2,null,'satin',64)
  ring(pip,[0,.042,0],.442,.006,0x8ae9ff,null,'light',64)
  // A short cursor on the outside of the gauge removes parallax between
  // the meniscus and its graduations when reading the glass from above.
  const marker=new T.MeshBasicMaterial({color:tint,toneMapped:false})
  const strip=new T.CylinderGeometry(radius+.011,radius+.011,.021,16,1,true,-1.09,.382)
  for(const a of [0,pi]){
   sheet(root,cap,label,x,zero+.339,0,10).rotation.y=a
   sheet(pip,strip,marker,0,0,0,13).rotation.y=a
   const scale=sheet(root,new T.CylinderGeometry(radius+.005,radius+.005,division*6+.344,56,1,true,-1.34,2.68),marks,x,zero-division*3,0,12)
   scale.rotation.y=a
  }
  // Inside the vessel. Keep the tops of the rods below the lowest visible level.
  post(root,x,0,.45,.769,.225,carbon,'satin',40)
  post(root,x,0,.744,.91,.19,tint,'satin',40)
  post(root,x,0,.904,.977,.142,silver,'metal',40)
  post(root,x,0,.956,1.977,.087,0x404c55,electrode,48)
  ring(root,[x,.98,0],.094,.008,0xbdc9ce)
  ring(root,[x,.705,0],.519,.019,0x74aebf)
  const run=plume(root,u,k,x)
  updates.push((n,t,level)=>{
   const y=zero-division*n
   water.position.y=(base+y)*.5
   water.scale.y=y-base
   meniscus.position.y=y;pip.position.y=y
   meniscus.visible=pip.visible=n>.008
   run(y,t,level)
  })
 }
 return (t,level)=>{
  const measures=tubeMeasures(t)
  updates[0](measures[0],t,level);updates[1](measures[1],t,level)
 }
}

// Acrylic water bath, insulating plinth, machined fittings and wire harness.
function bench(root,b,layer){
 const {post,box,softbox,tube,ring,shade}=b
 const bevel=(p,s,c,r=.061,m=.28)=>mount(root,new RoundedBoxGeometry(...s,3,r),b.paint(c,m,.276),...p,false)
 const foot=(x,z)=>{
  post(root,x,z,.014,.137,.162,0x152130,'dull',28)
  ring(root,[x,.106,z],.152,.014,silver)
  shade(root,[x,.012,z],.77,.68)
 }
 for(const s of [-1,1])for(const z of [-.88,.88])foot(1.647*s,z)
 bevel([0,.2,0],[4.51,.211,3.058],carbon,.073)
 bevel([0,.355,0],[4.496,.221,3.05],porcelain,.081)
 bevel([0,.465,0],[4.266,.028,2.816],0x7a94a7,.012,.76)
 const shell=vessel([[.001,.466],[1.677,.466],[1.723,.5],[1.749,.586],[1.749,1.51],[1.78,1.52],[1.78,1.548],[1.757,1.574],[1.708,1.558],[1.683,1.527]])
 sheet(root,shell,layer.glass,0,0,0,7).scale.z=.67
 const liquid=sheet(root,new T.CylinderGeometry(1.683,1.683,.69,80,1,true),layer.liquid,0,.867,0,5)
 liquid.scale.z=.67
 const waterline=layer.liquid.clone()
 waterline.side=T.DoubleSide
 const top=sheet(root,new T.CircleGeometry(1.683,80),waterline,0,1.212,0,5)
 top.rotation.x=-pi/2;top.scale.y=.67
 for(const [y,r,d,c] of [[1.533,1.748,.021,0x8ab5be],[1.212,1.684,.007,0x72d5ea],[.53,1.711,.037,0x3f6579]]){
  const line=mount(root,new T.TorusGeometry(r,d,7,88),b.paint(c,.52,.24),0,y,0,false)
  line.rotation.x=pi/2;line.scale.y=.67
 }
 for(const side of [-1,1]){
  const n=side*1.555
  tube(root,[n,.47,-1.194],[n,.81,-1.194],.124,carbon,'satin',24)
  post(root,n,-1.194,.793,.921,.085,side<0?blue:ruby,'satin',24)
  ring(root,[n,.78,-1.194],.124,.008,silver)
  // Back braces lie outside the numbered tubes when viewed head-on.
  const x=side*.184
  post(root,x,-1.19,.515,6.06,.048,silver,'metal',28)
  post(root,x,-1.19,.474,.711,.091,carbon,'metal',24)
  post(root,x,-1.19,5.709,6.18,.103,silver,'metal',24)
  tube(root,[x,5.81,-1.19],[x,5.81,-1.39],.062,carbon,'metal',16)
  tube(root,[side*.94,5.81,-.413],[side*.94,5.81,-1.19],.065,silver,'metal',28)
  for(const y of [.69,5.74,6.073])ring(root,[x,y,-1.19],.098,.013,0x455762)
  for(const z of [-1.26,1.26]){
   const u=side*1.92
   post(root,u,z,.474,.497,.064,0xbbc5ce,'metal',24)
   box(root,[u,.497,z],[.078,.006,.011],carbon)
   box(root,[u,.497,z],[.011,.006,.078],carbon)
  }
 }
 softbox(root,[0,5.811,-1.19],[2.13,.131,.163],silver,null,'metal')
 const nameplate=surface(984,82,(g,w,h)=>{
  g.fillStyle='#0b324e';g.fillRect(0,0,w,h)
  g.fillStyle='#e6eff8';g.font='700 49px Segoe UI, sans-serif';g.textAlign='center';g.textBaseline='middle'
  g.fillText('H₂     −                H₂O                +     O₂',w/2,h*.45)
 })
 b.plate(root,[0,.245,1.536],[2.763,.208],nameplate,null,true)
}

function power(root,b){
 const {post,tube,box,ring,shade,softbox}=b
 const rack=part(root,3.42,0,-.23)
 shade(root,[3.28,.008,.04],4.4,3.39)
 for(const s of [-1,1])for(const z of [-.744,.74]){
  post(rack,s*.696,z,.009,.138,.125,carbon,'dull')
  shade(rack,[s*.696,.01,z],.599,.54)
 }
 mount(rack,new RoundedBoxGeometry(1.954,1.765,1.909,3,.129),b.paint(porcelain,.29,.41),0,.973,0)
 softbox(rack,[0,.975,.932],[1.832,1.641,.117],carbon)
 softbox(rack,[0,1.374,1.001],[1.588,.592,.054],0x112534)
 const lamps=surface(640,238,(g,w,h)=>{
  g.fillStyle='#092130';g.fillRect(0,0,w,h)
  g.fillStyle='#9adcea';g.font='600 41px Segoe UI';g.fillText('DC    ⎓',34,67)
  g.fillStyle='#63e2e5'
  for(let j=0;j<12;j++)g.fillRect(36+j*48,130,32,53)
  g.fillStyle='#27e89b';g.beginPath();g.arc(578,51,12,0,tau);g.fill()
 })
 const meter=b.plate(rack,[0,1.373,1.037],[1.54,.555],lamps,null,true)
 for(const side of [-1,1]){
  const x=.54*side,c=side<0?0x122332:ruby
  tube(rack,[x,.726,.96],[x,.726,1.166],.136,c,'satin',32)
  ring(rack,[x,.726,1.09],.135,.01,silver,[0,0,0])
  tube(rack,[x,.726,1.142],[x,.726,1.392],.086,c,'satin',28)
  for(let i=0;i<5;i++)ring(rack,[x,.726,1.213+.037*i],.089,.005,c,[0,0,0],'dull')
  b.print(rack,[x,.417,1.003],.224,.193,side>0?'+':'−','#132f46')
  const route=[[3.42+x,.726,1.16],[3.413+x,.665,1.45],[3.31+x,.207,1.79],[3.23+x,.061,2.02+side*.136],[2.92+x*.46,.047,2.084+side*.136],[2.44+x*.13,.05,1.718+side*.117],[2.37+x*.077,.143,.832+side*.115],[2.357,.785,-.524],[2.133,1.236,-1.612],[(1.59*side+2.133)*.5,1.423,-1.871],[1.59*side,1.263,-1.424],[1.555*side,.923,-1.194]]
  const cable=new T.CatmullRomCurve3(route.map(p=>V(...p)))
  mount(root,new T.TubeGeometry(cable,140,.044,10),b.paint(c,.084,.367))
 }
 tube(rack,[0,.62,1.028],[0,.62,1.133],.215,silver,'metal',48)
 tube(rack,[0,.62,1.129],[0,.62,1.183],.179,carbon,'satin',48)
 box(rack,[0,.731,1.19],[.022,.108,.008],porcelain)
 for(let i=0;i<17;i++){
  const a=.2*pi+i*.099*pi
  box(rack,[.26*sin(a),.62-.26*cos(a),1.002],[.01,.04,.009],silver,[0,0,a])
 }
 for(const s of [-1,1])for(let i=0;i<13;i++)box(rack,[s*.98,.881,-.75+.103*i],[.009,.82,.038],carbon)
 return t=>{meter.material.color.setScalar(t===0?.38:1)}
}

// Inventory view: the same six atoms form two water molecules, then two
// hydrogen molecules and one oxygen molecule. It is not a kinetics model.
function molecular(root,u){
 const env=optical(u,`
 void main(){
  vec3 dir=normalize(wp-cameraPosition);
  vec2 p=vec2(atan(dir.x,-dir.z),dir.y);
  float v=.54+.43*sin(p.x*4.-.4);
  vec3 c=mix(vec3(.016,.076,.19),vec3(.054,.455,.624),smoothstep(-.54,.36,p.y));
  c+=vec3(.11,.34,.373)*g(p.x+.417,10.)*smoothstep(-.11,.38,p.y);
  for(int i=0;i<3;i++){
   vec2 s=p*(4.+float(i)*9.)+sec*.066*vec2(.05,-1.);
   vec2 id=floor(s);
   float z=hash(id*.928+float(i));
   float d=length(fract(s)-.5);
   c+=vec3(.114,.26,.326)*smoothstep(.53,1.,z)*(1.-smoothstep(.03,.26,d));
   c+=vec3(.162,.412,.518)*g(d-.176,1920.)*smoothstep(.86,1.,z);
  }
  gl_FragColor=vec4(c,1.);
 }`,{side:T.BackSide,depthWrite:false})
 sheet(root,new T.SphereGeometry(63,32,16),env,0,0,0,-3)
 const center=part(root,0,3.1,0)
 const geometry=new T.SphereGeometry(1,48,36)
 const oxygen=new T.MeshPhysicalMaterial({color:0xeb1514,roughness:.224,metalness:.135,clearcoat:.746})
 const hydrogen=new T.MeshPhysicalMaterial({color:0xf6fcff,roughness:.157,metalness:.23,clearcoat:.78})
 const bonds=new T.MeshStandardMaterial({color:0xb8cedb,roughness:.196,metalness:.64})
 const cyl=new T.CylinderGeometry(1,1,1,28)
 const atom=(m,r)=>{const a=mount(center,geometry,m);a.scale.setScalar(r);return a}
 const o=[atom(oxygen,.475),atom(oxygen,.475)]
 const h=Array.from({length:4},()=>atom(hydrogen,.303))
 const links=Array.from({length:8},()=>mount(center,cyl,bonds))
 const diff=V()
 const connect=(i,a,b,r,offset=0)=>{
  const line=links[i]
  line.visible=r>.0001
  if(!line.visible)return
  diff.subVectors(b.position,a.position)
  line.position.copy(a.position).lerp(b.position,.5)
  line.position.y+=offset
  line.scale.set(r,diff.length(),r)
  line.quaternion.setFromUnitVectors(up,diff.normalize())
 }
 return (t,time)=>{
  const a=smooth((t-.178)/.625),bend=sin(a*pi)
  const old=1-smooth((t-.195)/.186),fresh=smooth((t-.602)/.15)
  center.rotation.y=.154*sin(time*.564);center.rotation.x=.081*cos(time*.784)
  for(const i of [0,1]){
   const s=i*2-1
   const x=s*mix(1.205,.583,a)
   o[i].position.set(x,s*.133*(1-a)+.284*bend,.083*s*(1-a))
   for(const j of [0,1]){
    const q=j*2-1,n=i*2+j
    // The two O–H directions initially enclose 104.5 degrees.
    const horizontal=.958*cos(52.25*pi/180),vertical=.958*sin(52.25*pi/180)
    h[n].position.set(s*mix(1.205+horizontal,2.19+.134*q,a)+s*.263*bend,
       mix(s*.133+q*vertical,.498*s+q*.402,a)+q*.494*bend,.083*s*(1-a)+.273*q*bend)
    connect(n,o[i],h[n],.109*old)
   }
   connect(4+i,h[i*2],h[i*2+1],.088*fresh)
  }
  connect(6,o[0],o[1],.077*fresh,-.121)
  connect(7,o[0],o[1],.077*fresh,.121)
 }
}

export function electrolysis(scene,images){
 const u={sec:{value:0},progress:{value:0},detail:{value:2}}
 const lab=part(scene),molecule=part(scene),b=kit(),materials=media(u)
 scene.environmentIntensity=1.013
 scene.environmentRotation.y=-.34
 lighting(lab,b,u,scene)
 bench(lab,b,materials)
 const supply=power(lab,b)
 const update=collectors(lab,b,u,materials),rearrange=molecular(molecule,u)
 b.seal()
 return {step({t,mode},time,dt,instant,camera,level=2){
  u.sec.value=time;u.progress.value=t;u.detail.value=level
  molecule.visible=mode===3;lab.visible=!molecule.visible
  if(molecule.visible)rearrange(t,time)
  else{
   supply(t)
   update(t,mode===2?Math.min(2,level+1):level)
  }
 }}
}

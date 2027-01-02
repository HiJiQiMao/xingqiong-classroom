import * as T from 'three'

// One coordinate system for the rain, the river, the camera and the
// draggable tracer. The five equal time slots match geo-25's original rig.
const {sin,cos,pow,max,min,abs,sqrt,exp,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const sat=a=>max(0,min(1,a))
const ease=a=>a*a*(3-2*a)
const smooth=(a,b,x)=>ease(sat((x-a)/(b-a)))
const mouth=-3.54,source=9.45,sea=-10.36
const reach=x=>sat((x-mouth)/(source-mouth))
const bend=u=>.58+3.61*cos(u*PI)+1.18*sin(4.55*PI*u)*sin(PI*u)**.62
const surface=u=>.018+2.15*u**1.46+.118*smooth(.67,.721,u)+.095*smooth(.3,.36,u)
const width=u=>.184+.32*(1-u)+.1*sin(u*PI*9)**2+.49*(1-smooth(.01,.125,u))
const endZ=bend(1),startZ=bend(0)
export function cyclePoint(t){
 const i=min(4,Math.floor(sat(t)*5)),q=sat(t)*5-i
 switch(i){
  case 0:return [sea+q*.63+.41*sin(2*PI*q),.145+9.33*q,3.26-.95*q]
  case 1:return [mix(sea+.63,source,q),9.475+2.06*sin(q*PI)+.575*q,mix(2.31,endZ,q)]
  case 2:return [source+.26*sin(q*PI),mix(10.05,surface(1)+.145,q),endZ+.28*sin(q*PI)]
  case 3:return [mix(source,mouth,q),surface(1-q)+.145,bend(1-q)]
  default:return [mix(mouth,sea,q),.145+.018*(1-q),mix(startZ,3.26,q)+.54*sin(q*PI)]
 }
}
export function watercyclePose({t,mode}){
 if(mode===1){
  const [x,y,z]=cyclePoint(t),upland=smooth(.42,.62,t)*(1-smooth(.72,.88,t))
  const broad=smooth(.06,.23,t)*(1-smooth(.34,.47,t))
  const dx=-4.13+5.72*smooth(.31,.67,t)+.47*sin(2*PI*t)
  return {focus:[x,y-.28-.92*broad,z],eye:[x+dx,y+2.24+3.57*upland+1.26*broad,z+6.8+1.77*broad],fov:45}
 }
 if(mode===2)return {eye:[-1.8,33.82,13.35],focus:[-.8,1.37,-.18],fov:33.8}
 return {eye:[.47,12.65,31.3],focus:[-.4,5.96,.14],fov:32.6}
}

const atmos=`
 uniform sampler2D grain;
 uniform float tick;
 uniform float quality;
 uniform float progress;
 const vec3 sun=vec3(-.347,.255,-.902);
 float noise(vec2 v){return texture2D(grain,(v+.5)/256.).r;}
 float cloud(vec2 v){
  mat2 rot=mat2(1.66,1.13,-1.13,1.66);
  return .54*noise(v)+.27*noise(v*rot)+.13*noise(v*rot*rot)+.06*noise(v*rot*rot*rot);
 }
 vec3 haze(vec3 c,vec3 p){
  vec3 eye=p-cameraPosition;
  float d=length(eye),mist=pow(max(0.,dot(eye/d,sun)),5.);
  float h=1.-exp(-max(0.,d-13.)*.018*exp(-p.y*.036));
  return mix(c,mix(vec3(.70,.821,.91),vec3(1.,.94,.81),mist),h*h*.63+h*.37);
 }
`
const vertex=`
 varying vec3 pos,nor;
 varying vec2 vi;
 void main(){
  pos=position;
  vi=uv;
  nor=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }
`
function shader(u,fragment,extras={}){
 return new T.ShaderMaterial({
  uniforms:u,vertexShader:vertex,fragmentShader:atmos+'varying vec3 pos,nor; varying vec2 vi;\n'+fragment,
  toneMapped:false,...extras
 })
}
function add(scene,geometry,material){
 const mesh=new T.Mesh(geometry,material)
 scene.add(mesh);return mesh
}
function sky(scene,u){
 const sky=add(scene,new T.SphereGeometry(255,40,27),shader(u,`
  void main(){
   vec3 dir=normalize(pos-cameraPosition);
   float h=max(dir.y,0.),sunDot=max(dot(dir,sun),0.);
   vec3 c=mix(vec3(.8,.892,.95),vec3(.112,.387,.718),1.-exp(-6.86*h));
   vec2 p=dir.xz/max(.017,h+.037);
   float n=cloud(p*vec2(1.11,2.52)+vec2(12.-tick*.008,3.));
   c=mix(c,vec3(.975,.978,.989),smoothstep(.486,.767,n)*smoothstep(.01,.16,h)*.75);
   c+=vec3(.245,.125,.015)*pow(sunDot,11.)+vec3(1.,.815,.6)*pow(sunDot,110.)*.4;
   gl_FragColor=vec4(c,1.);
  }
 `,{depthWrite:false,side:T.BackSide}))
 sky.renderOrder=4
}

// The grid gets denser towards the river. Both banks keep their exact
// cross-section as the rest of the landscape changes detail level.
function grid(nx,nz,position){
 const g=new T.PlaneGeometry(1,1,nx,nz),a=g.attributes.position
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)a.setXYZ(i+(nx+1)*j,...position(i/nx,j/nz))
 g.computeVertexNormals()
 const high=g.index.count,low=[]
 for(let j=0;j<nz;j+=2)for(let i=0;i<nx;i+=2){
  const a=i+j*(nx+1),b=a+2*(nx+1)
  low.push(a,b,a+2,b,b+2,a+2)
 }
 const index=new Uint16Array(high+low.length)
 index.set(g.index.array);index.set(low,high)
 g.setIndex(new T.BufferAttribute(index,1));g.setDrawRange(0,high)
 g.userData.coarse=on=>g.setDrawRange(on?high:0,on?low.length:high)
 return g
}
function mountains(scene,u,rng){
 const table=u.grain.value.image.data
 function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),r=i&255,s=(i+1)&255,b=(j&255)<<8,d=((j+1)&255)<<8
  const k=ease(x-i)
  return mix(mix(table[r+b],table[s+b],k),mix(table[r+d],table[s+d],k),ease(z-j))/255
 }
 const ridge=(x,z)=>1-abs(noise(x,z)*2-1)
 const head=(x,z)=>-3.37+1.364*sin(z*.479+.372)+.485*sin(z*.869)+.81*(noise(x*.67,z*.82)-.5)
 function height(x,z){
  const q=reach(x),w=width(q),d=abs(z-bend(q))
  const behind=smooth(0,1,-z*.108)
  const coast=x-head(x,z)+behind*11+smooth(10,24,z)*6.2
  const crest=max(10.13-.96*Math.hypot(x-13.35,z+9.26),7.32-.81*Math.hypot(x-5.4,z+12.7),
   5.83-.65*Math.hypot(x+2.87,z+14.21),8.03-.39*Math.hypot(x+13.52,z+26.77),
   8.93-.56*Math.hypot(x-26.58,z+8),3.8-.58*Math.hypot(x-15.3,z-4),
   5.4-.42*Math.hypot(x-21,z-17),4.22-.59*Math.hypot(x+13,z-22))
  const h=max(.03,crest,(.874*smooth(-3,12,x)+.361*behind)*(1-.54*smooth(1.6,5.,z)))
  const a=x*.194+.63*noise(x*.3,z*.22),b=z*.16+.69*noise(z*.4,x*.244)
  const r=ridge(a,b)+.51*ridge(a*2,b*2)+.22*ridge(a*4.11,b*4.11)+.11*ridge(a*8.2,b*8.2)+.047*ridge(a*18,b*18)
  let top=h+(.385+.396*h)*(r-.87)+.175*(noise(x*4,z*4)-.5)
  top=mix(-.64,.098+.096*noise(x*2,z*2),smooth(-.82,.26,coast))+max(0,top)*smooth(.09,3.7,coast)
  const y=surface(q),bank=y+max(.072,.15+.099*sin(x*3)+.17*noise(x*3,z*3))
  const incised=mix(y-.099,max(bank,min(top,bank+(d-w)*.429)),smooth(w*.77,w+.381,d))
  const land=mix(incised,max(bank,top),smooth(w+.17,w+2.97,d))
  return mix(top,land,smooth(mouth-.66,mouth+.06,x)*(1-smooth(source+.13,source+1.25,x)))
 }
 const terrain=grid(284,224,(a,b)=>{
  const i=a*2-1,j=b*2-1
  const x=4+i*(11.61+28.89*i**4),z=bend(reach(x))+j*(7.25+42*j**4)
  return [x,height(x,z),z]
 })
 add(scene,terrain,shader(u,`
  uniform sampler2D canopy;
  void main(){
   vec2 p=pos.xz+pos.y*vec2(.59,.872);
   float detail=cloud(p*14.3),cliff=cloud(p*vec2(2.18,6.63));
   float striae=cloud((pos.xz*vec2(7.42,-3.98)+vec2(.58,23.2)*pos.y)+2.45*cliff);
   float rocks=smoothstep(.25,.72,striae+cliff*.44-.17);
   float grassblade=noise(p*112.);
   vec3 n=normalize(nor);
   float rock=smoothstep(.385,.858,(1.-n.y)+.164*cliff+.18*detail+max(0.,pos.y-2.81)*.195+.124*rocks);
   float glade=cloud(p*.462+vec2(.81,3.));
   vec3 grass=mix(vec3(.12,.26,.158),vec3(.657,.68,.347),smoothstep(.216,.82,glade));
   vec3 earth=mix(grass,vec3(.193,.18,.162)+cliff*.24+rocks*.34,rock);
   earth=mix(vec3(.875,.769,.568),earth,smoothstep(.13,.349,pos.y+.147*(detail-.5)));
   float snow=smoothstep(6.86,7.73,pos.y+n.y*1.375-(cliff-.47)*2.02-(striae-.55)*1.91);
   vec3 base=mix(earth,vec3(.912,.932,.97),snow);
   vec3 n2=normalize(n+vec3(.143*(detail-.5),0.,.139*(cliff-.5)));
   float light=max(0.,dot(n2,vec3(-.727,.597,-.343)));
   float wet=1.-.22*exp(-.062*dot(pos.xz-vec2(9.,-3.),pos.xz-vec2(9.,-3.)));
   vec3 color=base*mix(vec3(.55,.626,.764),vec3(1.25,1.15,.998),sqrt(light))*wet;
   color*=.669+.391*detail+.167*cliff+.112*grassblade+.084*rocks;
   color+=vec3(.036,.074,.115)*(1.-light);
   vec3 ao=texture2D(canopy,(pos.xz+vec2(8.,16.))/29.).rgb;
   color*=1.-.68*ao.r;
   color=mix(color,color*vec3(.8,.814,.898),.57*max(0.,(pos.x-2.)*.106));
   gl_FragColor=vec4(haze(color,pos),1.);
  }
 `,{side:T.DoubleSide}))
 return {height,terrain}
}

// The tree silhouettes are cut from camera-facing foliage cards. A single
// draw shares the same wind, light and elevation field as the terrain.
function forest(scene,u,rng,height){
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 const trees=[]
 const res=512,ink=new Uint8Array(res*res)
 for(let i=0;i<39800;i++){
  const x=rng()*29-8,z=rng()*29-16,q=reach(x)
  if(x>mouth-.51&&x<source+.33&&abs(z-bend(q))<width(q)+.34)continue
  const h=height(x,z)
  if(h<.236||h>4.83||abs(height(x+.096,z)-h)>.086||abs(height(x,z+.096)-h)>.075)continue
  const grove=.485+.34*sin(x*.923+z*1.298)+.237*sin(x*2.16-z*1.23)+.098*sin(x*3.62+z*.411)
  if(rng()>grove*smooth(5.55,3.7,h)*smooth(.149,.487,h))continue
  const size=(.141+.217*rng()**1.35)*(.72+grove*.717)
  trees.push(x,h-.043,z,size)
  const row=Math.floor((z+16+size*.155)/29*res)
  const col=Math.floor((x+8+size*.23)/29*res)
  const radius=size*9
  for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
   const j=(row+a)*res+col+b
   ink[j]=max(ink[j],220*sat(1-(a*a*.97+b*b*.63)/(radius*radius)))
  }
 }
 const shadow=new T.DataTexture(ink,res,res,T.RedFormat)
 shadow.magFilter=T.LinearFilter;shadow.minFilter=T.LinearMipmapLinearFilter;shadow.generateMipmaps=true;shadow.needsUpdate=true
 u.canopy={value:shadow}
 geo.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(trees),4))
 const count=trees.length/4
 const mat=shader(u,`
 void main(){
  float y=vi.y,x=abs(vi.x-.5);
  float noiseLeaf=noise(vec2(vi.x*18.+pos.x*30.,vi.y*33.+pos.z*40.));
  float fringe=fract(y*5.5+pos.x+noiseLeaf*.39-x*.64);
  float broad=step(.46,sin(pos.z*9.6+pos.x*9.2))*(1.-step(2.36,pos.y));
  float taper=mix((1.-y)*(.442+.115*sin(pos.z*33.))+.016,.52*sqrt(max(0.,1.-pow(abs((y-.573)/.435),2.))),broad);
  if(x>taper*(.578+.33*fringe+.43*noiseLeaf)||y<.145-.34*x)discard;
  vec3 color=mix(vec3(.029,.102,.093),mix(vec3(.239,.364,.143),vec3(.56,.597,.187),broad),vi.y*.66+noiseLeaf*.273+.214*sin(pos.z*36.));
  color*=.725+.438*fringe+.482*(.54-vi.x);
  gl_FragColor=vec4(haze(color,pos),1.);
 }`,{vertexShader:`
  attribute vec4 cell;
  varying vec3 pos,nor;
  varying vec2 vi;
  uniform float tick;
  void main(){
   vi=uv;pos=cell.xyz;nor=vec3(0.,1.,0.);
   vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
   vec3 p=pos+right*(position.x*.849+.034*uv.y*sin(tick*.98+cell.x*2.+cell.z))*cell.w;
   p.y+=uv.y*cell.w;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`})
 const treesMesh=add(scene,geo,mat);treesMesh.frustumCulled=false
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.86}),590)
 const rock=new T.Object3D(),color=new T.Color()
 for(let i=0;i<590;i++){
  const q=rng(),x=mix(mouth,source,q),z=bend(q)+(rng()>.5?1:-1)*(width(q)*(.822+rng()*.51))
  const s=.019+.116*rng()**3,h=height(x,z)
  rock.position.set(x,h-.016,z)
  rock.scale.set(s,s*(.48+rng()*.44),s*(.72+rng()*.406))
  rock.rotation.set(rng(),rng()*6.28,rng());rock.updateMatrix()
  stones.setMatrixAt(i,rock.matrix)
  stones.setColorAt(i,color.setRGB(.558,.519,.434).multiplyScalar(.19+.44*rng()))
 }
 scene.add(stones)
 return level=>{geo.instanceCount=Math.round(count*[.44,.77,1][level]);stones.count=[220,403,590][level]}
}

function water(scene,u,height){
 // Bathymetry is generated once in world space. It keeps foam sitting
 // on the shoreline while the eye moves inland.
 const depthData=new Uint8Array(256*256)
 for(let z=0;z<256;z++)for(let x=0;x<256;x++){
  const y=height((x+.5)*.15625-20,(z+.5)*.15625-20)
  depthData[x+z*256]=255*sat((-y+.171)*1.19)
 }
 const depth=new T.DataTexture(depthData,256,256,T.RedFormat)
 depth.magFilter=depth.minFilter=T.LinearFilter;depth.needsUpdate=true
 u.depth={value:depth}
 const mesh=add(scene,new T.PlaneGeometry(350,350).rotateX(-PI/2),shader(u,`
 uniform sampler2D depth;
 void main(){
  vec2 p=pos.xz;
  vec3 v=normalize(cameraPosition-pos);
  float shelf=texture2D(depth,p*.025+.5).r;
  float time=tick*.4,dd=distance(pos,cameraPosition);
  vec2 ripples=(p+vec2(0.,time*.21))*vec2(4.,31.);
  vec3 a=texture2D(grain,(ripples+time)/256.).rgb;
  float b=noise(vec2(p.x*1.41-time,p.y*8.6+time*.59)+a.r*.71);
  float wave=a.r*.33+b*.43+noise(ripples*vec2(2.19,1.62)-time)*.24;
  float shade=cloud(p*.36);
  vec3 n=normalize(vec3((a.r-.5)*.163,1.,(wave-.5)*.456));
  float f=pow(1.-max(0.,dot(n,v)),3.);
  vec3 view=reflect(-v,n);
  float s=pow(max(0.,dot(view,sun)),137.);
  vec3 sea=mix(vec3(.136,.769,.716),vec3(.026,.313,.478),smoothstep(.44,1.21,shelf+.131*shade));
  sea=mix(sea,vec3(.048,.201,.356),(1.-smoothstep(-18.,-2.,p.x))*.73);
  sea*=.68+shade*.4+wave*.38;
  sea=mix(sea,vec3(.807,.881,.956),f*.65);
  sea+=pow(max(0.,wave),8.)*vec3(.98,1.,1.)+vec3(1.,.814,.476)*s*(.173+.637*pow(a.r,3.));
  float band=abs(fract(shelf*2.75+sin(.55*tick)*.132+wave*.27)-.48);
  float shore=(1.-smoothstep(.32,.82,shelf))*(.48*step(.3,band)+.69*smoothstep(.28,.77,wave));
  gl_FragColor=vec4(haze(mix(sea,vec3(.841,.986,1.),shore),pos),1.);
 }`,{side:T.DoubleSide}))
 mesh.renderOrder=1
 const bed=grid(228,6,(a,b)=>{
  const q=sat(a*1.055-.025),w=width(q)
  return [mix(mouth,source,a*1.055-.025),surface(q)-.021*(1-smooth(0,.021,a)),bend(q)+(b*2-1)*(w+.261)]
 })
 const river=add(scene,bed,shader(u,`
 void main(){
  vec2 p=pos.xz;
  float t=tick*.54,bank=abs(vi.y-.5)*2.;
  vec2 s=vec2(vi.x*84.+t,vi.y*11.65);
  float a=cloud(s+noise(p*7.)*.23),b=noise(s*vec2(2.2,4.1)+t*.87+sin(s.yy)*1.15);
  float foam=smoothstep(.623,.823,.54*b+.46*a+bank*.132);
  vec3 v=normalize(cameraPosition-pos);
  float h=pow(1.-abs(v.y),2.);
  vec3 water=mix(vec3(.029,.301,.396),vec3(.529,.93,.837),.327*a+.234*b+.135*bank);
  water=mix(water,vec3(.61,.841,.996),.73*h);
  vec3 c=mix(water,vec3(.93,.99,1.),foam*.7);
  gl_FragColor=vec4(haze(c,pos),1.);
 }`,{side:T.DoubleSide}))
 river.renderOrder=2
 return depth
}

function weather(scene,u,rng,height){
 // Billows have world-space centres. Wind perturbs their edges without
 // displacing the mountain rain curtain or the path of the tracer.
 const cards=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1)),values=[]
 for(let i=0;i<69;i++){
  const main=i%4===0||i%4===2
  let x=(main?9.54:-9.5)+(rng()-.5)*(main?8.2:4.95),y=(main?9.48:8.97)+rng()*(main?1.96:1.69)
  let z=(main?endZ-.57:.45)-rng()*(main?2.3:2.)
  let size=(main?3.3:2.64)+rng()*2.33
  if(i%4===3){
   x=(rng()-.5)*64;y=9.7+rng()*4.81;z=-26-rng()*12;size=4.91+rng()*5.68
  }
  values.push(x,y,z,size)
 }
 cards.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(values),4))
 const clouds=add(scene,cards,shader(u,`
 void main(){
  vec2 q=vi*2.-1.;
  vec2 p=q*2.991+pos.xz*.87-vec2(tick*.047,0.);
  float tex=cloud(p);
  float a=(1.-smoothstep(.325,.858,dot(q,q)+1.33*(.535-tex)))*.629;
  float rain=smoothstep(1.,8.,pos.x)*smoothstep(-15.,-4.,pos.z);
  float lit=clamp(.52+.66*q.y-.31*q.x+1.1*(tex-.5)-.23*rain,0.,1.);
  vec3 c=mix(vec3(.531,.644,.756)-.127*rain,vec3(1.02,1.,.935),lit);
  c+=.14*smoothstep(.21,.65,dot(q,q));
  gl_FragColor=vec4(haze(c,pos),a*(1.-smoothstep(.58,.99,dot(q,q))));
 }`,{vertexShader:`
  uniform float tick;
  attribute vec4 cell;
  varying vec3 pos,nor;
  varying vec2 vi;
  void main(){
   pos=cell.xyz;vi=uv;nor=vec3(0.);
   vec4 eye=viewMatrix*vec4(pos+vec3(.19*sin(tick*.13+pos.z),0.,0.),1.);
   eye.xy+=position.xy*cell.w*vec2(1.38,.743);
   gl_Position=projectionMatrix*eye;
  }`,transparent:true,depthWrite:false}))
 clouds.renderOrder=8;clouds.frustumCulled=false

 const streaks=new T.BufferGeometry(),data=[],n=1220
 for(let j=0;j<n;j++){
  const theta=rng()*6.28,r=sqrt(rng()),x=source+3.66*r*cos(theta),z=endZ+2.41*r*sin(theta)
  const base=max(surface(reach(x)),height(x,z))+.037
  const seed=rng()
  data.push(x,base,z,seed,0,x,base,z,seed,1)
 }
 const attr=new T.InterleavedBuffer(new Float32Array(data),5)
 streaks.setAttribute('position',new T.InterleavedBufferAttribute(attr,3,0))
 streaks.setAttribute('uv',new T.InterleavedBufferAttribute(attr,2,3))
 const rain=new T.LineSegments(streaks,shader(u,`
  void main(){
   float a=1.-smoothstep(.08,.28,abs(progress-.5));
   gl_FragColor=vec4(.823,.941,1.,(.084+.28*a)*(.451+.46*vi.x));
  }`,{vertexShader:`
  uniform float tick,progress;
  varying vec3 pos,nor;
  varying vec2 vi;
  void main(){
   float f=fract(uv.x*31.1+tick*(.53+.19*uv.x)+progress*12.);
   float y=mix(9.96,position.y,f);
   pos=vec3(position.x+(f-.5)*.44-.014*uv.y,y+.187*uv.y,position.z);
   vi=uv;nor=vec3(0.);
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`,transparent:true,depthWrite:false}))
 rain.frustumCulled=false;rain.renderOrder=9;scene.add(rain)
 const veil=grid(16,2,(x,y)=>[source-3.92+x*7.83,mix(10.43,1.3,y),endZ-1.3+cos(x*3.6)])
 const curtain=add(scene,veil,shader(u,`
  void main(){
   float n=noise(vec2(pos.x*11.,pos.y*.1+tick*.38));
   float a=smoothstep(.01,.29,vi.x)*(1.-smoothstep(.71,1.,vi.x))*smoothstep(.02,.34,vi.y)*(1.-smoothstep(.76,1.,vi.y));
   gl_FragColor=vec4(.644,.773,.883,(.21+n*.17)*a);
  }`,{side:T.DoubleSide,transparent:true,depthWrite:false}))
 curtain.renderOrder=7
 return level=>{cards.instanceCount=[37,51,69][level];streaks.setDrawRange(0,[876,1540,n*2][level])}
}

// Deliberately abstract track. The locator marks one place in the lesson,
// not a liquid drop moving through the atmosphere in the vapour phase.
function tracer(scene,u,rng){
 const trail=new T.BufferGeometry(),coords=[],params=[]
 for(let i=0;i<520;i++){
  const t=(i+.5)/520
  coords.push(...cyclePoint(t));params.push(t,rng())
 }
 trail.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 trail.setAttribute('uv',new T.Float32BufferAttribute(params,2))
 const dots=new T.Points(trail,shader(u,`
  void main(){
   float r=length(gl_PointCoord-.5);
   float k=1.-smoothstep(.26,.48,r);
   float moving=smoothstep(.24,.96,fract(vi.x*22.-tick*.57));
   float dist=fract(progress-vi.x+1.);
   float lead=1.-smoothstep(.0,.089,dist);
   float on=1.-step(.1,abs(floor(vi.x*5.)-min(4.,floor(progress*5.))));
   vec3 c=mix(vec3(.765,1.,1.),vec3(1.,.735,.157),max(lead,on));
   gl_FragColor=vec4(c,k*(.19+.634*moving+.34*lead+.23*on));
  }`,{vertexShader:`
  varying vec3 pos,nor;
  varying vec2 vi;
  uniform float progress,tick;
  void main(){
   pos=position;nor=vec3(0.);vi=uv;
   vec4 view=viewMatrix*vec4(pos,1.);
   gl_PointSize=clamp((118.+66.*(1.-smoothstep(.0,.063,fract(progress-vi.x+1.))))/max(1.,-view.z),3.6,8.);
   gl_Position=projectionMatrix*view;
  }`,transparent:true,depthWrite:false}))
 dots.renderOrder=11;scene.add(dots)
 const vapour=new T.BufferGeometry(),mist=[],seed=[]
 for(let i=0;i<435;i++){
  mist.push((rng()-.5)*3.24,rng(),(rng()-.5)*2.76)
  seed.push(rng(),rng())
 }
 vapour.setAttribute('position',new T.Float32BufferAttribute(mist,3))
 vapour.setAttribute('uv',new T.Float32BufferAttribute(seed,2))
 const drift=new T.Points(vapour,shader(u,`
  void main(){
   float r=length(gl_PointCoord-.5);
   float alpha=.12+.36*(1.-smoothstep(.1,.33,abs(progress-.17)));
   gl_FragColor=vec4(.844,.971,1.,(1.-smoothstep(.07,.48,r))*alpha*sin(3.14159*vi.x));
  }`,{vertexShader:`
  varying vec3 pos,nor;
  varying vec2 vi;
  uniform float tick,progress;
  void main(){
   float f=fract(position.y+tick*(.082+uv.x*.037)+progress*1.9);
   pos=f<.5 ? vec3(-10.36+1.26*f+.59*sin(f*12.566+uv.x),.145+18.66*f,3.26-f*1.9)
        :vec3(mix(-9.73,9.45,f*2.-1.),9.475+2.06*sin((f*2.-1.)*3.14159)+.575*(f*2.-1.),mix(2.31,-3.03,f*2.-1.));
   pos+=vec3(position.x,.42*uv.y,position.z);
   nor=vec3(0.);vi=vec2(f,uv.y);
   vec4 p=viewMatrix*vec4(pos,1.);
   gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(124./max(1.,-p.z),2.1,9.);
  }`,transparent:true,depthWrite:false}))
 drift.renderOrder=10;scene.add(drift)
 const pin=add(scene,new T.PlaneGeometry(1,1),shader(u,`
  void main(){
   float r=length(vi-.5);
   float ring=1.-smoothstep(.003,.02,abs(r-.258-.024*sin(3.*tick)));
   float c=1.-smoothstep(.113,.141,r);
   float glow=1.-smoothstep(.158,.444,r);
   vec3 gold=mix(vec3(1.,.569,.038),vec3(1.,.932,.532),1.-smoothstep(.03,.112,r));
   gl_FragColor=vec4(mix(mix(vec3(.831,.472,.061),vec3(1.,1.,.996),ring),gold,c),max(c,max(.96*ring,glow*.49)));
  }`,{vertexShader:`
  varying vec3 pos,nor;
  varying vec2 vi;
  void main(){
   pos=position;vi=uv;nor=vec3(0.);
   vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
   p.xy+=position.xy*max(.365,-p.z*.044);
   gl_Position=projectionMatrix*p;
  }`,transparent:true,depthTest:false,depthWrite:false}))
 pin.renderOrder=14
 return t=>pin.position.set(...cyclePoint(t))
}
export function watercycle(scene){
 let seed=37161
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
 const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>rng()*256),256,256,T.RedFormat)
 noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;noise.generateMipmaps=true
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true
 const u={grain:{value:noise},tick:{value:0},quality:{value:2},progress:{value:0}}
 const sunlight=new T.DirectionalLight(0xfff4d2,2.12)
 sunlight.position.set(-13,13,-8)
 scene.add(sunlight,new T.HemisphereLight(0xe1f2ff,0x507488,.982))
 sky(scene,u)
 const {height,terrain}=mountains(scene,u,rng)
 const cover=forest(scene,u,rng,height)
 const depth=water(scene,u,height)
 const clouds=weather(scene,u,rng,height),locate=tracer(scene,u,rng)
 let old=-1
 return {
  step({t},time,dt,instant,camera,level=2){
   u.tick.value=time;u.progress.value=t
   if(old!==level){
    old=level;u.quality.value=level
    terrain.userData.coarse(level===0);cover(level);clouds(level)
   }
   locate(t)
  },
  dispose(){noise.dispose();depth.dispose();u.canopy.value.dispose()}
 }
}

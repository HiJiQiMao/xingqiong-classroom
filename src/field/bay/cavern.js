import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

const {sin,cos,PI,pow,max,min,tanh}=Math
const TAU=2*PI, floor=.58, roof=6.58
const upper=t=>roof-3.66*t,lower=t=>floor+2.34*t
const clamp=t=>min(1,max(0,t))
const smooth=t=>t*t*(3-2*t)
const mix=(a,b,t)=>a+(b-a)*t

// The calcite specimens grow from their point of attachment. At 100% the
// two tips meet exactly at 39% of the original height of the gap.
export function cavernPose({mode,t}){
 if(mode===1){
  const y=upper(t)
  return {eye:[.39,min(4.69,y-.68),3.17],focus:[0,y-.34,0],fov:34}
 }
 if(mode===2)return {eye:[4.56,.38,4.79],focus:[0,2.98,0],fov:61}
 return {eye:[1.48,2.68,10.04],focus:[0,3.05,0],fov:48}
}

// A tileable mineral height field and tangent gradients share one sampler.
function mineralMap(rand){
 const n=256,mask=n-1,noise=new Float32Array(n*n),pixels=new Uint8ClampedArray(n*n*4)
 for(let j=0;j<6;j++){
  const m=8<<j,k=m-1,seed=Float32Array.from({length:m*m},rand)
  const amp=.44*pow(.69,j)
  for(let y=0;y<n;y++){
   const v=y*m/n,q=v|0,Y=smooth(v-q),a=m*q,b=m*((q+1)&k)
   for(let x=0;x<n;x++){
    const u=x*m/n,z=u|0,X=smooth(u-z),f=(z+1)&k
    noise[y*n+x]+=amp*(mix(mix(seed[a+z],seed[a+f],X),mix(seed[b+z],seed[b+f],X),Y)-.5)
   }
  }
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const p=n*y+x
  pixels[p*4]=127+noise[p]*338
  pixels[p*4+1]=128+556*(noise[n*y+(x-1&mask)]-noise[n*y+(x+1&mask)])
  pixels[p*4+2]=128+556*(noise[n*(y-1&mask)+x]-noise[n*(y+1&mask)+x])
  pixels[p*4+3]=255*rand()
 }
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 return map
}

const rockVertex=`
 attribute vec3 mineral;
 varying vec3 p,N,vein;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  p=w.xyz;
  N=normalize(vec3(vec4(normalMatrix*normal,0.)*viewMatrix));
  vein=mineral;
  gl_Position=projectionMatrix*viewMatrix*w;
 }`
const rockFragment=`
 varying vec3 p,N,vein;
 uniform sampler2D pattern;
 uniform float clock,detailLevel;
 vec3 n,v;
 float spec;
 float wet;
 vec3 lamp(vec3 at,vec3 tint,float range){
  vec3 dir=at-p;
  float r2=dot(dir,dir);
  dir=normalize(dir);
  float cosL=dot(n,dir);
  float diffuse=.16+.84*clamp(cosL+.12,0.,1.);
  float glint=pow(max(dot(n,normalize(dir+v)),0.),62.);
  spec+=glint*max(cosL,0.)*range/(range+r2);
  return tint*diffuse*range/(range+r2);
 }
 void main(){
  vec2 uv=vec2(p.x+.62*p.z,p.y+.23*p.z);
  if(detailLevel>.5)uv+=.133*texture2D(pattern,uv*.08).gb;
  else uv+=vec2(.0665);
  vec4 wide=texture2D(pattern,uv*vec2(.141,.100));
  vec4 fine=texture2D(pattern,uv*vec2(1.41,1.36));
  vec4 fissure=texture2D(pattern,vec2(p.x-p.z*.63+.162*wide.r,p.y*.105+.193*wide.r+.013*fine.r)*1.54);
  float crack=abs(.65*fissure.r+.35*wide.r-.403);
  float vertical=1.-smoothstep(.003,.092,crack);
  float layer=sin(p.y*26.+wide.r*17.+p.z*1.7+fine.r*2.18);
  vec3 base=normalize(N);
  v=normalize(cameraPosition-p);
  if(dot(v,base)<0.)base=-base;
  vec2 slope=(.85*wide.gb+.59*fine.gb+.56*fissure.gb-1.);
  n=normalize(base+vec3(slope.x,slope.y,slope.x*.52+slope.y*.31)*mix(.63,.36,vein.y));
  float k=clamp(wide.r*.69+fine.r*.41-.23*vertical+.15*vein.z,.0,1.);
  vec3 chalk=mix(vec3(.101,.056,.024),vec3(.762,.646,.52),k);
  vec3 calcite=mix(vec3(.284,.132,.042),vec3(1.,.94,.792),clamp(k+.133,0.,1.));
  vec3 alb=mix(chalk,calcite,vein.y);
  alb*=vein.x*(.9+.081*layer+.186*(fine.a-.5))*(1.-.273*vertical);
  spec=0.;
  vec3 L=vec3(.028,.036,.044);
  L+=lamp(vec3(-2.87,3.8,2.53),vec3(2.79,1.366,.41),7.1);
  L+=lamp(vec3(1.44,4.56,-1.82),vec3(.29,1.53,2.85),6.);
  if(detailLevel>.5){
   L+=lamp(vec3(7.27,2.4,-8.58),vec3(3.18,1.101,.236),5.);
   L+=lamp(vec3(-9.,3.66,-7.94),vec3(.102,1.161,1.412),7.);
   L+=lamp(vec3(-7.61,1.19,7.31),vec3(.961,.411,.145),12.);
   L+=lamp(vec3(-3.66,6.25,-4.36),vec3(.245,.94,1.61),3.54);
  }else{
   // Low-frequency wall bounce replaces the four secondary point lights.
   L+=vec3(.087,.081,.096);
  }
  float rad=length(p.xz);
  L*=mix(.18,1.,smoothstep(0.,1.84,p.y));
  vec3 poolLight=vec3(.028,.491,.618)*(1.-smoothstep(-.25,2.84,p.y));
  float caustic=.5+.5*sin(15.*p.y+wide.r*12.+p.x*4.+.71*clock+cos(p.z*5.-clock));
  L+=poolLight*(.48+1.0*pow(caustic,6.))*(.58-.42*n.y);
  float focus=1.-smoothstep(1.2,4.7,rad);
  float edgeLight=pow(clamp(1.-abs(dot(v,n)),0.,1.),2.)*.72;
  L+=focus*(.098+.72*edgeLight)*vec3(.547,.48,.241);
  vec3 col=alb*L*(.57+.76*focus);
  float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
  wet=clamp(.91-.9*fine.r+.14*vein.y,0.,1.);
  col+=wet*(2.12*spec+edge*.24)*vec3(.848,.972,1.)*min(1.,.18+L.r+L.b);
  col+=vec3(.007,.181,.245)*max(0.,1.-abs(p.y)*13.);
  vec3 haze=mix(vec3(.004,.008,.021),vec3(.004,.043,.066),1.-smoothstep(1.,8.,p.x));
  float d=length(cameraPosition-p);
  col=mix(col,haze,1.-exp(-.00142*d*d));
  col*=mix(.38,1.12,clamp(wide.r+fine.r*.5,0.,1.));
  col*=1.-.31*smoothstep(4.,8.,rad);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

// Build all fixed formations in a single indexed mesh. The extra vertex
// attribute describes local occlusion, mineral composition and strata.
function quarry(parent,material){
 const pts=[],facets=[],values=[],coarse=[]
 function patch(n,m,sample){
  const base=pts.length/3
  for(let y=0;y<=m;y++)for(let x=0;x<n;x++){
   const [X,Y,Z,a,b,c]=sample(TAU*x/n,y/m)
   pts.push(X,Y,Z);values.push(a,b,c)
   if(y){
    const i=base+y*n+x,j=base+y*n+(x+1)%n
    facets.push(i-n,i,j,j,j-n,i-n)
   }
  }
  // Subsample entire rings, preserving the centre, seam and final cap.
  // Leave both coincident rings of the primary calcite tips in the mesh.
  for(let y=0;y<m;){
   const next=n===112&&y<m-1?min(m-1,y+2):min(m,y+2)
   for(let x=0;x<n;x+=2){
    const end=x+2>=n?0:x+2
    const a=base+y*n,b=base+next*n
    coarse.push(a+x,b+x,b+end,b+end,a+end,a+x)
   }
   y=next
  }
 }
 function seal(){
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  mesh.setAttribute('mineral',new T.Float32BufferAttribute(values,3))
  mesh.setIndex(facets);mesh.computeVertexNormals()
  const indices=new mesh.index.array.constructor(facets.length+coarse.length)
  indices.set(mesh.index.array);indices.set(coarse,facets.length)
  mesh.setIndex(new T.BufferAttribute(indices,1))
  mesh.setDrawRange(0,facets.length)
  const body=new T.Mesh(mesh,material)
  body.userData.fullCount=facets.length
  parent.add(body)
  return body
 }
 return {patch,seal}
}

// Concentric laminae, vertical channels and runnels carved into the surface.
function flowStone(batch,x,y,z,length,width,seed,kind,high=false){
 const direction=kind?-1:1
 const ribs=high?19:5
 batch.patch(high?112:11,high?69:8,(angle,strip)=>{
  // Close each primary tip with a finite face so that the two deposits
  // join across a neck, not just at one mathematically coincident point.
  const t=high?min(1,strip*69/68):strip
  const a=angle+seed*.397+.147*sin(t*3.08+seed)
  const flutes=.086*sin(5*a+seed)+.147*sin(3*a)+.061*sin(11*a)
  const ridges=pow(.5+.5*cos(ribs*a+sin(9*a)*.942+2.66*t),3.)
  const bias=.312*sin(4*a+seed)+.209*sin(9*a+2.*seed)
  const tier=.5+.5*tanh(1.5*sin((t+bias*.121)*28.+seed))
  const skirt=kind?.041*(1-t):.102*(1-t)
  const rr=kind?.041+.894*pow(1-t,2.54)+.167*pow(1-t,.53):.716*pow(1-t*t,.50)+.264*pow(1-t,5.)+.047
  const lip=high?(kind?.052:.103)*pow(t,6):0
  const radius=(strip===1?0:width)*(rr+lip)*(1.+flutes*.79+.147*ridges+skirt*tier+.134*tanh(sin(11*t+.117*seed+.488*cos(5*a))))
  const yy=y+direction*length*(t+.102*bias*sin(PI*t))
  const twist=high?0:.087*length*t
  return [x+radius*cos(angle)+twist*sin(seed),yy,z+radius*sin(angle)+twist*cos(seed),
   .86+.20*ridges+.11*flutes-.085*tier,high?1:.53,.4*tier]
 })
}

function grotto(batch,rand){
 // A hollow vaulted chamber. A near shelf obscures parts of the back wall,
 // revealing shafts of blue light through the intervening gaps.
 batch.patch(186,49,(a,t)=>{
  const ripple=.64*sin(a*24.+t*5.)+.34*sin(a*37.-t*12)+.35*sin(a*62.+t*3.81)
  const ridges=pow((.5+.5*sin(11*a+1.24*t+sin(5*a))),2.)
  const lip=sin(30*t+sin(8*a)+.46*sin(17*a))*.38
  const r=16.7+2.3*ridges+1.48*sin(a*5.)+ripple+lip+rand()*.19
  const h=t*14.6-1.2
  return [r*cos(a),h,r*sin(a),.35+.41*ridges,.16,-lip]
 })
 batch.patch(173,45,(a,t)=>{
  const radius=21*t
  const c=clamp(radius/3.)
  const stir=.86*sin(7*a+3*t)+.31*sin(19*a+12*t)+.44*sin(54*a-9*t)+.33*sin(26*t+a*5)
  const h=roof+.472+.166*radius*radius/(1+.286*radius)+stir*c+.16*rand()*c
  return [radius*cos(a),h,radius*sin(a),.51-.27*c+.10*stir,.31,.13*stir]
 })
 // Low terraces surround the underground lake.
 for(let i=0;i<23;i++){
  const a=TAU*i/23,r=11.55+rand()*3.7,X=r*cos(a),Z=r*sin(a)
  const height=rand()*2.3+.79,extent=2.18+2.4*rand()
  batch.patch(31,9,(angle,t)=>{
   const op=.103*sin(4*angle+2*t)+.088*sin(9*angle+3*t)+.06*sin(t*21.+angle*4)
   const k=extent*pow(1-t,.427)*(1.+op)
   const y=mix(-.69,height,t)+.039*rand()
   return [X+k*cos(angle),y,Z+k*sin(angle),.68+op,.16,.12]
  })
  for(let j=0;j<7;j++){
   const shift=rand()*.51-.25,d=12.+3.*rand(),x=d*cos(a+shift),z=d*sin(a+shift)
   flowStone(batch,x,12.7,z,2.3+pow(rand(),1.77)*10.55,.24+rand()*1.779,i*6+j,true)
   if(j%2)flowStone(batch,x,-.23,z,.88+rand()*4.7,.32+rand()*.87,i*8+j,false)
  }
 }
 // Feature clusters of drapery. Side arches frame the central demonstration.
 for(const [x,z,height,r] of [[-6.86,-3.15,10.75,1.62],[5.91,-5.3,10.61,1.41],[-4.58,-7.54,8.42,.814],[12.4,1.09,10.46,1.48],[-12.56,4.18,10.85,.89],[3.26,-10.51,10.55,.42]]){
  for(let j=0;j<18;j++){
   const a=rand()*TAU,K=rand()*1.591
   const X=x+sin(a)*K,Z=z+cos(a)*K
   const h=j?mix(height*.24,height*.94,pow(rand(),1.6)):height
   flowStone(batch,X,9.7,Z,h,j?.16+r*rand()*.5:r,a,true)
   if(j<6)flowStone(batch,X,-.23,Z,.76+height*(.12+rand()*.22),.48+rand()*.796,a+2,false)
  }
 }
 // The active floor and ceiling remain in place while the deposits grow.
 for(const up of [false,true]){
  const w=up?2.55:2.22
  batch.patch(103,30,(a,t)=>{
   const v=t*w,stir=.4*sin(a*6)+.38*sin(4*a)+.15*sin(a*13)
   const r=v*(1.+stir*.25)
   const terrace=tanh(3.*sin(20*t+.68*stir))
   const depth=up?1.97*pow(t,2.5):1.27*t*t*t
   const offset=(.117*stir+.057*terrace+.033*sin(42*a))*smooth(t)
   const y=up?roof+depth+offset:floor-depth+offset
   return [cos(a)*r,y,sin(a)*r,.64+.18*stir+.113*terrace,.33,.15*stir]
  })
 }
 for(let j=0;j<62;j++){
  const a=TAU*rand(),r=rand()*4.+1.59
  flowStone(batch,r*cos(a),8.38,r*sin(a),.89+pow(rand(),1.51)*1.44,.14+rand()*.407,j*.87,true)
 }
}

// The secondary camera renders a smaller, linearly encoded view. Its target
// and projection are kept together when the ripples reuse the last reflection.
function lake(scene,map,clock){
 const pool=new Reflector(new T.PlaneGeometry(60,60),{
  textureWidth:480,textureHeight:270,multisample:0,clipBias:.002,
  shader:{
   uniforms:{tDiffuse:{value:null},color:{value:null},textureMatrix:{value:null}},
   vertexShader:`varying vec3 p;varying vec4 mirror;
    uniform mat4 textureMatrix;
    void main(){p=(modelMatrix*vec4(position,1.)).xyz;mirror=textureMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec3 p;varying vec4 mirror;uniform sampler2D tDiffuse,pattern;uniform float clock;
    void main(){
     vec2 q=p.xz;
     vec4 a=texture2D(pattern,q*vec2(.061,.118)+clock*vec2(.009,.008));
     vec4 b=texture2D(pattern,q.yx*vec2(.075,.193)+clock*vec2(-.009,.005));
     vec2 d=.53*(a.gb-.50)+.47*(b.bg-.50);
     vec3 n=normalize(vec3(d.x*.074,1.,d.y*.178));
     vec3 eye=normalize(cameraPosition-p);
     float F=pow(1.-clamp(dot(n,eye),0.,1.),4.);
     vec2 uv=mirror.xy/max(mirror.w,.0001);
     vec3 ref=texture2D(tDiffuse,clamp(uv+d*vec2(.047,.121),.001,.999)).rgb;
     float wave=sin(12.*length(p.xz)+a.r*2.+b.r-clock*2.);
     float shallows=smoothstep(0.,1.2,length(p.xz)-1.38);
     float caustics=exp(-44.*pow(abs(a.r+b.r-.982),2.));
     float glint=pow(max(dot(reflect(-eye,n),normalize(vec3(-.22, .34,-1.))),0.),240.);
     vec2 spot=p.xz-vec2(-1.26,-4.6);
     vec3 shaft=vec3(.018,.41,.47)*exp(-.11*dot(spot,spot))*(.55+caustics);
     float depth=1.-smoothstep(2.,16.,length(q));
     vec3 diffuse=shaft+vec3(.003,.021,.041)+vec3(.002,.161,.151)*depth*(.42+.48*shallows+.34*caustics+.059*wave);
     vec3 water=mix(diffuse,ref,.536+.426*F)+.63*glint*vec3(.17,.77,1.);
     gl_FragColor=vec4(water,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  }
 })
 // Avoid requiring the floating-point color buffer extension on older panels.
 pool.getRenderTarget().texture.type=T.UnsignedByteType
 pool.material.uniforms.clock=clock;pool.material.uniforms.pattern={value:map}
 pool.rotation.x=-PI/2;pool.renderOrder=2;scene.add(pool)
 const reflect=pool.onBeforeRender
 let at=-100,previous=null
 pool.userData.interval=.079
 pool.onBeforeRender=function(renderer,world,cam){
  if(clock.value-at<pool.userData.interval&&clock.value!==at&&clock.value>=at&&previous===cam)return
  at=clock.value;previous=cam
  reflect.call(pool,renderer,world,cam)
 }
 return pool
}

function trickle(scene){
 const bead=new T.Mesh(new T.SphereGeometry(1,18,14),new T.ShaderMaterial({
  vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;
   void main(){vec3 a=normalize(n);float edge=pow(clamp(1.-a.z,0.,1.),1.6);
    float shine=pow(max(0.,dot(a,normalize(vec3(-.38,.45,.57)))),27.);
    float sheen=pow(max(0.,dot(a,normalize(vec3(.11,-.51,.57)))),7.);
    gl_FragColor=vec4(vec3(.045,.17,.2)+edge*vec3(.91,.97,1.)+shine*2.8+sheen*vec3(.36,.75,.88),1.);
   }`
 }))
 scene.add(bead)
 const dot=new T.Object3D()
 const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xaffbff}),17)
 drops.frustumCulled=false;scene.add(drops)
 const rim=new T.Mesh(new T.TorusGeometry(1,.029,6,50),new T.MeshBasicMaterial({color:0x94fbff,transparent:true,depthWrite:false}))
 rim.rotation.x=-PI/2;scene.add(rim)
 return (t,seconds)=>{
  const top=upper(t),bottom=lower(t),gap=top-bottom,p=(seconds*.61+.03)%1
  const rise=smooth(clamp(p/.443)),fall=clamp((p-.45)/.36)
  const extent=min(.072,gap*.137),radius=(.29+rise*.71)*extent
  const yScale=radius*(1.038+.389*rise+.54*pow(sin(PI*fall),2))
  bead.visible=gap>.03&&p<.81
  bead.position.set(0,mix(top-yScale*.84,bottom+yScale,fall*fall),0)
  bead.scale.set(radius,yScale,radius)
  const q=clamp((p-.81)/.19)
  drops.visible=rim.visible=q>0&&gap>.07
  if(!drops.visible)return
  rim.position.set(0,bottom+.012,0);rim.scale.setScalar(.024+q*.19)
  rim.material.opacity=.73*(1-q)
  for(let j=0;j<17;j++){
   const a=j*2.417,r=q*(.148+.31*(.5+.5*sin(j*1.456)))
   dot.position.set(r*cos(a),bottom+min(.52,gap*.7)*q*(1.-q)*(.54+.44*cos(j*133)),r*sin(a))
   dot.scale.setScalar((1.-q)*.014);dot.updateMatrix();drops.setMatrixAt(j,dot.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
}

// Light from a high fissure catches suspended mist above the rear pool.
// Cylindrical light volumes fade at grazing angles, rather than turning
// into screen-aligned cards when the teacher rotates the camera.
function skylight(scene,rand,clock){
 const shafts=new T.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 n,p;varying vec2 coord;
   void main(){n=normalMatrix*normal;coord=uv;
    p=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 n,p;varying vec2 coord;
   uniform float clock;
   void main(){
    float glow=clamp(dot(normalize(-p),normalize(n)),0.,1.);
    float tint=.818+.076*sin(coord.x*110.+.725*sin(clock*.61+coord.y));
    float h=smoothstep(.0,.58,coord.y)*smoothstep(.0,.07,1.-coord.y);
    float energy=(.083+.267*h)*pow(glow,3.)*tint*smoothstep(.58,3.,length(p));
    gl_FragColor=vec4(.404,.829,1.,energy);
   }`
 })
 for(const [x,z,width] of [[-3.09,-4.62,.87],[-4.29,-4.9,.22],[-2.79,-3.85,.143]]){
  const lamp=new T.Mesh(new T.CylinderGeometry(width*.22,width*1.76,8.11,18,1,true),shafts)
  lamp.position.set(x,3.86,z);lamp.rotation.z=.314
  scene.add(lamp)
 }
 const points=new T.BufferGeometry()
 const coords=[]
 for(let i=0;i<398;i++)coords.push(rand()*13-7.4,rand()*7.51,rand()*9-6.8)
 points.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const dust=new T.Points(points,new T.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float clock; varying float hot;
   void main(){
    vec3 p=position;
    p.x+=sin(.24*clock+position.z)*.29;
    p.y+=cos(.57*clock+position.y+position.x)*.15;
    vec4 v=modelViewMatrix*vec4(p,1.);
    float dx=p.x+1.871+p.y*.31;
    float dz=p.z+4.6;
    hot=(.17+.76*exp(-.37*(dx*dx+dz*dz)))*smoothstep(.74,2.,-v.z);
    gl_PointSize=clamp(21./max(.3,-v.z),1.,4.7);
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`varying float hot;void main(){
   vec2 q=gl_PointCoord-.5;
   gl_FragColor=vec4(.684,.894,1.,hot*(1.-smoothstep(0.,.25,dot(q,q))));
  }`
 }))
 scene.add(dust)
 return points
}

export function cavern(scene){
 let seed=27491
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 scene.background=new T.Color(0x031821)
 const clock={value:0},map=mineralMap(random)
 const material=new T.ShaderMaterial({
  uniforms:{clock,pattern:{value:map},detailLevel:{value:2}},vertexShader:rockVertex,fragmentShader:rockFragment,side:T.DoubleSide
 })
 const batch=quarry(scene,material)
 grotto(batch,random)
 const chamber=batch.seal()
 const spires=[true,false].map(up=>{
  const local=quarry(scene,material)
  const length=up?3.66:2.34
  flowStone(local,0,0,0,length,up?.894:.643,up?.375:2.53,up,true)
  for(let j=0;j<27;j++){
   const a=TAU*random(),r=.398+.52*random(),l=length*(.081+.397*random())
   flowStone(local,r*cos(a),up?.177:-.134,r*sin(a),l,.044+.176*random(),j*.881,up)
  }
  const o=local.seal()
  o.position.y=up?roof:floor
  return o
 })
 const mist=skylight(scene,random,clock)
 const drip=trickle(scene),water=lake(scene,map,clock)
 const focus=new T.Vector3()
 function resolution(item,full){
  const n=item.userData.fullCount,g=item.geometry
  g.setDrawRange(full?0:n,full?n:g.index.count-n)
 }
 let near=false
 return {
  step({t,mode},time,dt,instant,camera,level=2){
   clock.value=time
   const d=camera?.position?.distanceTo(focus.set(0,upper(t),0))??(mode===1?3:10)
   near=d<(near?6:5)
   resolution(chamber,level===2)
   for(const m of spires)resolution(m,level!==0||near)
   material.uniforms.detailLevel.value=level
   water.userData.interval=level===2?.079:level===1?.13:.22
   mist.setDrawRange(0,level===2?398:level===1?245:98)
   for(const m of spires){
    m.visible=t>.0001
    const width=.17+.83*Math.sqrt(t)
    m.scale.set(width,max(.0001,t),width)
   }
   drip(t,time)
  },
  dispose(){map.dispose();water.getRenderTarget().dispose()}
 }
}

import * as T from 'three'
import {V,mount,freeWorld} from '../kit.js'
import {clamp} from './plan.js'
import {samplingWindow,sectionGLSL} from './water-column.js'
import {rand} from '../../state.js'
import {causticMap,horizonVolume,veilLight as waterLight} from './light-net.js'

// Camera-relative water volume, in metres. The origin is directly under the
// stern sheave at its resting heading. There is only one sampler transform.
const originX=37.28-11.617*Math.sin(.097),originZ=-.24-11.617*Math.cos(.097)
const filmEnd=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const wetVertex=`
 uniform float t,kind;
 varying vec3 n,v,pigment;
 void main(){
  vec3 at=position;
  vec3 norm=normal;
  if(kind==2.){
   float tip=smoothstep(-4.75,-3.63,at.y);
   at.x+=tip*(.171*sin(at.z*1.76+at.y+t*1.31)+.12*sin(at.x*.93+t*.93));
   at.z+=tip*.094*cos(t*1.069+at.y*1.66+at.x*.84);
  }
  #ifdef USE_INSTANCING
   float phase=instanceMatrix[3].y*8.93;
   at.z+=(1.-smoothstep(-.302,.13,at.x))*.048*sin(t*6.4+at.x*11.+phase);
   at=(instanceMatrix*vec4(at,1.)).xyz;
   norm=mat3(instanceMatrix)*norm;
  #endif
  pigment=color.rgb;
  n=normalize(mat3(modelMatrix)*norm);
  v=(modelMatrix*vec4(at,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`
const wetFragment=waterLight+sectionGLSL+`
 uniform sampler2D rock;
 uniform vec3 albedo;
 uniform float kind,metal;
 varying vec3 n,v,pigment;
 void main(){
  float crossSection=0.;
  if(kind==4.&&tube.w>.5)crossSection=sliceEdge(v);
  vec3 normal=normalize(n)*(gl_FrontFacing?1.:-1.);
  vec3 sun=normalize(vec3(-.53,1.,-.59));
  vec3 view=normalize(cameraPosition-v);
  float d=length(cameraPosition-v);
  float diffuse=max(.0,dot(sun,normal));
  float spec=pow(max(.0,dot(normal,normalize(sun+view))),mix(12.,56.,metal));
  // Approximate the penumbra of the moored hull on the floor.
  vec2 sunward=v.xz+vec2(.686,.46)*v.y;
  float cabin=smoothstep(.047,2.42,sunward.y)*(1.-smoothstep(2.1,4.68,abs(sunward.x-.61)));
  float caustic=focusLight(v)*(1.-.79*cabin);
  vec3 paint=pigment*albedo;
  if(kind<1.5){
   vec2 u=v.xz+v.y*vec2(.527,.217);
   vec3 gravel=texture2D(rock,u*(kind<.5?.438:.262)).rgb;
   float silty=texture2D(sea,u*.353).z;
   if(kind<.5){
    paint*=.55+gravel*.76+.78*silty;
    float trail=texture2D(sea,u*.029).z;
    float ripple=sin(24.*u.y+1.72*sin(2.26*u.x+2.27*u.y)+silty*2.43+18.*trail);
    float silt=mix(.51,1.21,smoothstep(.217,.664,trail));
    paint*=silt*(.902+.132*ripple)*(1.-.19*smoothstep(.28,.76,silty));
   }else paint*=.49+1.57*gravel;
  }
  if(kind==2.)paint*=.43+.86*smoothstep(-4.82,-3.59,v.y);
  if(kind==3.){
   float side=pow(1.-abs(normal.y),3.);
   paint*=mix(vec3(1.5,1.67,1.42),vec3(.071,.187,.291),smoothstep(-.176,.841,normal.y));
   paint+=vec3(.44,.537,.614)*side*(.5+.5*sin(4.1*v.x+v.z+2.2*t))*step(.07,albedo.g);
  }
  float lightDensity=.61+.39*clamp(1.+v.y*.146,0.,1.);
  vec3 sky=mix(vec3(.74,1.086,1.068),vec3(.092,.209,.324),night);
  vec3 color=paint*sky*lightDensity*(.213+1.03*diffuse+caustic*2.94*(.233+diffuse)*(1.-.837*night));
  color*=1.-.453*cabin;
  color+=sky*(.016+.643*metal)*spec;
  vec3 beam=normalize(cameraPosition-target);
  float alignment=dot(view,beam);
  float cone=smoothstep(.842,.992,alignment);
  float beamFalloff=min(1.554,21./max(1.,d*d));
  float power=mix(.154,.837+night*.398,torch)*cone*beamFalloff;
  color+=paint*vec3(1.,.96,.829)*power*(.189+.811*max(0.,dot(normal,view)));
  color+=vec3(.715,.889,1.)*pow(max(.0,dot(view,normal)),38.)*power*(.029+.439*metal);
  if(kind<2.5){
   float gap=length(v.xz-target.xz);
   color*=1.-.57*(1.-smoothstep(.25,1.41,gap))*smoothstep(.0,1.5,target.y-v.y);
  }
  if(kind>3.5){
   float specular=pow(max(.0,dot(normal,normalize(view+vec3(.39,.62,-.71)))),28.);
   color+=paint*sky*(kind>4.5?.083:.226);
   color+=vec3(.49,.77,.88)*specular*(.112+metal)*(.87-night*.613);
   if(kind>5.5){
    vec2 hull=vec2(v.x+.29*v.z,v.y+.25*v.z);
    float scuff=texture2D(rock,hull*vec2(.416,.21)).r;
    color*=mix(.261,.63,scuff);
   }
   color+=vec3(.225,.343,.325)*pow(1.-clamp(dot(normal,view),.0,1.),3.)*(.12+metal);
  }
  color+=crossSection*vec3(.65,.72,.462);
  vec3 tr=exp(-vec3(.291,.151,.111)*max(0.,d-1.316));
  vec3 volume=scattering(-view)+1.24*shafts(v*.47+cameraPosition*.53,-view)+.453*shafts(v*.81+cameraPosition*.19,-view);
  volume=mix(volume,distant(-view),smoothstep(8.,15.,d));
  tr*=1.-smoothstep(8.,15.,d);
  volume+=vec3(.027,.058,.066)*torch*cone*beamFalloff;
  gl_FragColor=vec4(color*tr+volume*(1.-tr),1.);
 `+filmEnd
const surfaceVertex=`
 uniform float t;
 uniform vec2 station;
 varying vec3 v;
 void main(){
  v=(modelMatrix*vec4(position,1.)).xyz;
  vec2 p=v.xz+station;
  v.y=.056*sin(p.x*.49+p.y*.77+t*1.12)+.034*sin(p.y*1.81-p.x*.342+t*1.3)+.024*cos(p.x*1.87-p.y*.4-t*.88);
  gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`
const surfaceFragment=waterLight+`
 uniform sampler2D panorama;
 varying vec3 v;
 void main(){
  vec3 dir=normalize(v-cameraPosition);
  vec3 a=texture2D(sea,v.xz*vec2(.122,.195)+vec2(-.011,.013)*t).rgb;
  vec3 b=texture2D(sea,v.xz*vec2(.248,.36)+vec2(-.013,-.023)*t+a.yx*.034).rgb;
  vec2 slope=(a.xy-.5)*vec2(.52,.87)+(b.xy-.5)*.27;
  vec3 normal=normalize(vec3(slope.x,1.,slope.y));
  float upward=dot(dir,normal);
  // Transmission through a water-air interface narrows the sky to a
  // moving cone. Rays outside that cone see the darker underwater field.
  float gate=smoothstep(.655,.681,upward);
  float glint=pow(max(0.,dot(dir,normalize(vec3(-.46,1.,-.61)+vec3(slope.x,0.,slope.y)))),31.);
  vec3 light=mix(vec3(.003,.083,.128),vec3(.51,1.04,1.19),gate*(.21+.66*upward));
  if(gate>.0){
   vec3 sky=refract(dir,-normal,1.333);
   if(sky.y>.0){
    vec2 uv=vec2(.586+atan(sky.x,-sky.z)*.636619772,clamp(.375+asin(clamp(sky.y,.0,1.))*1.57,.38,.997));
    vec3 col=texture2D(panorama,uv,.77).rgb;
    light=mix(light,vec3(.063,.183,.246)+col*vec3(.626,1.149,1.317),.73*gate);
   }
  }
  light+=vec3(1.32,1.35,1.16)*glint;
  light*=.33+1.26*b.z;
  float amount=exp(-.113*length(v-cameraPosition));
  light+=vec3(.031,.217,.226)*smoothstep(.42,.661,b.z*.63+a.z*.37);
  vec3 rgb=mix(scattering(dir),light*(1.-.726*night),amount)+shafts(v,dir);
  rgb=mix(rgb,distant(dir),smoothstep(9.,20.,length(v-cameraPosition)));
  gl_FragColor=vec4(rgb,1.);
 `+filmEnd

// One vertex pass for suspended sediment. The denser cone rising beside the
// sample bottles only appears while water is being displaced.
function motes(scene,shared){
 const geo=new T.BufferGeometry(),data=new Float32Array(3*814)
 for(let i=0;i<data.length;i++)data[i]=rand(i*7.86+.347)
 geo.setAttribute('position',new T.BufferAttribute(data,3))
 const points=new T.Points(geo,new T.ShaderMaterial({
  depthWrite:false,transparent:true,uniforms:shared,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float t,velocity,night,torch;
   uniform vec3 target;
   varying float alpha,bubble;
   void main(){
    vec3 p=position;
    bubble=step(.84,position.z);
    if(bubble>.5){
     float age=fract(t*.46+p.y);
     float angle=p.x*63.+age*.707;
     p=target+vec3((.534+age*.176)*sin(angle),age*2.27-.44,(.541+.163*age)*cos(angle));
     alpha=.549*(1.-age)*velocity;
    }else{
     p=vec3((p.x-.5)*13.,-4.75+fract(p.y+t*.026)*4.69,(p.z-.42)*13.);
     p.x+=.277*sin(.39*t+position.z*39.);p.z+=.217*cos(.415*t+position.x*54.);
     alpha=.162+.197*position.x;
    }
    if(p.y>0.)alpha=0.;
    vec4 eye=modelViewMatrix*vec4(p,1.);
    float lit=smoothstep(.863,.994,-normalize(eye.xyz).z);
    alpha*=smoothstep(.12,.92,-eye.z)*(1.-night*.646+lit*torch*.572);
    gl_PointSize=clamp((5.3+position.y*4.+bubble*17.)/max(.02,-eye.z),1.16,10.);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying float alpha,bubble;
   void main(){
    float d=length(gl_PointCoord-.5);
    float mainGlow=1.-smoothstep(.028,.48,d);
    float rim=1.-smoothstep(.018,.12,abs(.319-d));
    gl_FragColor=vec4(.56,.915,1.,alpha*mix(mainGlow,rim,bubble));
   }`
 }))
 points.frustumCulled=false;scene.add(points)
 return geo
}

export function submergedView(renderer,{ship,reef,stone,wind,fjord}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.046,70)
 const target=V(),aim=V(),caustics=causticMap()
 const shared={t:{value:0},night:{value:0},target:{value:target},sea:{value:wind},rock:{value:stone},
  torch:{value:0},panorama:{value:fjord},caustics:{value:caustics},
  velocity:{value:0},station:{value:new T.Vector2(originX,originZ)}}
 horizonVolume(scene,shared,filmEnd)
 const school=[],sharedParts=[]
 const chamber=samplingWindow(scene,shared,ship.getObjectByName('WaterSampler'),originX,originZ)
 let lastHeight=null
 function shaded(src,kind){
  return new T.ShaderMaterial({
   vertexColors:true,side:T.DoubleSide,uniforms:{...shared,kind:{value:kind},albedo:{value:src.color},metal:{value:src.metalness}},
   vertexShader:wetVertex,fragmentShader:wetFragment
  })
 }
 // Reuse the geometry from the Blender ship. Synchronise its *world*
 // matrix after heave and roll, including the cable's current Y scale.
 const wetRefs=[]
 ship.traverse(m=>{
  if(!m.isMesh)return
  if(!['WaterSampler','SampleLine','Keelwork','BottleValves'].includes(m.parent?.name)&&!['WaterSampler','SampleLine','BottleValves'].includes(m.name)&&m.material.name!=='Anti-fouling')return
  const apparatus=m.parent?.name==='Keelwork'?5:m.material.name==='Anti-fouling'?6:4
  const proxy=new T.Mesh(m.geometry,shaded(m.material,apparatus))
  proxy.matrixAutoUpdate=false;scene.add(proxy)
  wetRefs.push([m,proxy]);sharedParts.push(proxy)
 })
 const schools=18
 const shoal=reef.getObjectByName('Herring')
 shoal.removeFromParent()
 shoal.traverse(o=>{
  if(!o.isMesh)return
  const fish=new T.InstancedMesh(o.geometry,shaded(o.material,3),schools)
  fish.frustumCulled=false;fish.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.material.dispose();scene.add(fish);school.push(fish)
 })
 reef.traverse(m=>{
  if(!m.isMesh)return
  const name=m.material.name
  const kind=name==='Tidal silt'?0:/granite|Siltstone|crust/.test(name)?1:/kelp|wrack|lettuce/.test(name)?2:2.5
  const orig=m.material
  m.material=shaded(orig,kind);orig.dispose()
  m.castShadow=m.receiveShadow=false
 })
 scene.add(reef)
 const veil=mount(scene,new T.PlaneGeometry(58,58,94,94),new T.ShaderMaterial({uniforms:shared,
  vertexShader:surfaceVertex,fragmentShader:surfaceFragment,side:T.DoubleSide}),0,0,0,false)
 veil.rotation.x=-Math.PI/2
 const plankton=motes(scene,shared)
 const dummy=new T.Object3D()
 const shoals=Array.from({length:schools},(_,j)=>({
  drift:rand(j+442.13)*4.12-1.4,depth:-1.18-rand(j+.053)*1.71,shift:rand(j+549.2)*2.24,
  scale:.63+rand(j+89.44)*.46,speed:.084+rand(j+.321)*.035
 }))
 function draw({time:t,dt,level,bias,vertical,dusk,w,h,gear}){
  shared.t.value=t;shared.night.value=dusk
  shared.torch.value=gear.lamp?1:0
  const agitated=lastHeight===null?0:Math.abs(gear.height-lastHeight)
  shared.velocity.value=clamp(Math.max(agitated*.49/Math.max(dt,.012),shared.velocity.value*Math.exp(-dt*3.2)))
  lastHeight=gear.height
  for(const [src,m] of wetRefs){
   src.updateWorldMatrix(true,false)
   m.matrix.copy(src.matrixWorld)
   m.matrix.elements[12]-=originX;m.matrix.elements[14]-=originZ
   m.matrixWorldNeedsUpdate=true
  }
  // Anchor the focus to the actual sampler, allowing a little lead for
  // its cable. Do not take the wet camera above the displaced surface.
  target.set(gear.x-originX,gear.elevation+.856,gear.z-originZ)
  aim.copy(target)
  const visibleFloor=Math.min(-.018,gear.elevation)
  // Follow the centre of the visible portion during the surface crossing.
  aim.y=clamp(Math.min(target.y,visibleFloor*.516),-3.38,-.428)
  const {zoom,yaw,pitch}=gear.lens,r=4.62/zoom
  const elevation=clamp(aim.y+Math.sin(pitch)*r,-3.69,-.584)
  const span=r*Math.cos(pitch)
  camera.position.set(aim.x+Math.sin(yaw)*span,elevation,aim.z-Math.cos(yaw)*span)
  const portrait=vertical>0
  const rise=vertical
  const available=Math.max(110,h-2*rise-(portrait?119:0))
  const framing=portrait?clamp(.824*h/available,1.1,4.27):1
  const aspect=(w-bias*2)/available
  camera.fov=clamp(2*Math.atan(.448*clamp(1.12/aspect,1,2)*framing)*180/Math.PI,38,118)
  camera.setViewOffset(w,h,bias,rise,w,h)
  camera.lookAt(aim);camera.updateMatrixWorld()
  chamber.update(camera,aim,gear.rack,t,w,h,bias,rise)
  const count=[7,13,schools][level]
  for(let j=0;j<count;j++){
   const {drift,depth,shift,scale,speed}=shoals[j]
   const a=t*speed+drift*.443+.731
   dummy.position.set(5.45*Math.sin(a),depth+.148*Math.sin(1.46*t+j),
    1.706+shift+1.59*Math.cos(a))
   dummy.rotation.set(0,Math.atan2(1.81*Math.sin(a),5.45*Math.cos(a)),.057*Math.sin(1.31*t+j))
   dummy.scale.setScalar(scale);dummy.updateMatrix()
   for(const group of school)group.setMatrixAt(j,dummy.matrix)
  }
  for(const group of school){group.count=count;group.instanceMatrix.needsUpdate=true}
  plankton.setDrawRange(0,[436,676,814][level])
  renderer.shadowMap.enabled=false
  renderer.render(scene,camera)
 }
 return {draw,pick:chamber.pick,warm(){renderer.compile(scene,camera)},reset(){lastHeight=null;shared.velocity.value=0},dispose(){
  // Shared hull buffers and rock texture stay owned by the main scene.
  for(const m of sharedParts){m.removeFromParent();m.material.dispose()}
  caustics.dispose();freeWorld(scene)
 }}
}

import * as T from 'three'
import {V,part,mount,freeWorld} from '../kit.js'
import {decodeModel} from './submersible.js'
import {desks,simulate} from './instruments.js'
import {clamp} from './plan.js'
import {observationCell} from './crystal-cell.js'
import {alternator} from './alternator.js'

import {orography} from './orography.js'
import {microscopy} from './microscopy.js'

const builders={power:alternator,chem:observationCell,earth:orography,life:microscopy}
const glassNames=/Vacuum envelope|Borosilicate|Crystal window|Dewar sleeve|Observation lens|Specimen slide/
const movement=/Sugar kelp|Water jacket/
const machining=/titanium|tubing|Zinc|bearing|Brushed|aluminium|Aluminium|Anodised|Tinned strip|bronze/
const lamps=/Opaline|Beacon|display|Cold light/
function coat(group,sky,dusk){
 const glow=new Map()
 group.traverse(o=>{
  if(!o.isMesh)return
  const mat=o.material
  if(glassNames.test(mat.name)){
   mat.transparent=true;mat.depthWrite=false;mat.side=T.FrontSide;mat.opacity=.23
   mat.roughness=.091;mat.metalness=.34;mat.envMapIntensity=1.276
   o.renderOrder=4
  }
  if(lamps.test(mat.name))glow.set(mat,mat.emissiveIntensity)
  o.castShadow=!mat.transparent&&!movement.test(mat.name)
  o.receiveShadow=!mat.transparent
  mat.customProgramCacheKey=()=> 'studio-v2'
  mat.onBeforeCompile=shader=>{
   const {uniforms:u}=shader
   u.micro={value:new T.Vector3(machining.test(mat.name)?1:0,mat.transparent?1:0,mat.name.includes('Worktop')?1:0)}
   u.roomSky={value:sky}
   u.twilight=dusk
   shader.vertexShader='varying vec3 point3D; varying vec3 localPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    point3D=(modelMatrix*vec4(position,1.)).xyz;
    localPos=position;
   `)
   shader.fragmentShader=`
    uniform vec3 micro;
    uniform sampler2D roomSky;
    uniform float twilight;
    varying vec3 point3D;
    varying vec3 localPos;
    float grit(vec2 uv){
     vec3 p=fract(vec3(uv.xyx)*.1031);
     p+=dot(p,p.yzx+33.33);
     return fract((p.x+p.y)*p.z);
    }
   `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    vec2 uv1=(localPos.xz+localPos.y*vec2(.362,.784))*vec2(411.,612.);
    float brushed=grit(floor(uv1*vec2(.092,1.)));
    float tooth=grit(floor(uv1*vec2(1.5,.87)));
    float finish=1.-smoothstep(.42,1.57,max(length(dFdx(uv1)),length(dFdy(uv1))));
    float noise=(tooth-.5)*.106+(brushed-.5)*micro.x*.238;
    roughnessFactor=clamp(roughnessFactor+noise*finish*(1.-micro.y),.054,.97);
    diffuseColor.rgb*=1.+(tooth-.5)*.053*finish+.24*noise*finish*micro.x;
    if(micro.z>.5){
     vec2 grid=abs(fract(point3D.xz*10.+.5)-.5);
     float line=1.-smoothstep(.0,.008+fwidth(grid.x),min(grid.x,grid.y));
     diffuseColor.rgb*=1.+line*.139;
    }
   `).replace('#include <opaque_fragment>',`
    vec3 v=normalize(cameraPosition-point3D);
    vec3 n=normalize(normal*mat3(viewMatrix));
    float slope=pow(1.-clamp(dot(v,n),.0,1.),3.);
    vec3 ray=reflect(-v,n);
    float longitude=.51+atan(ray.x,-ray.z)*.314;
    vec2 panel=vec2(longitude,clamp(.38+ray.y*1.76,.006,.994));
    vec3 fjord=texture2D(roomSky,panel,roughnessFactor*4.).rgb;
    fjord*=mix(vec3(.821,.953,1.11),vec3(.103,.227,.39),twilight);
    float lamp=(1.-smoothstep(.0,.013,abs(ray.z-.34)))*.45;
    vec3 sheen=vec3(.92,.98,1.)*lamp;
    outgoingLight+=fjord*(.008+.114*micro.x+.076*slope+.043*micro.z)+sheen*micro.x;
    if(micro.y>.5){
     outgoingLight=.29*outgoingLight+fjord*(.346+.81*slope)+sheen;
     diffuseColor.a=mix(diffuseColor.a,.91,smoothstep(.0,.89,slope));
    }
    #include <opaque_fragment>
   `)
  }
 })
 return amount=>{for(const [m,v]of glow)m.emissiveIntensity=v*(1.+.69*amount)}
}

function daylight(scene,front=true){
 const sun=new T.DirectionalLight(0xffe8d0,2.61)
 const sky=new T.HemisphereLight(0xd5e9fc,0xa99c87,.812)
 const edge=new T.DirectionalLight(0xe1f6ff,1.12)
 sun.position.set(-1.93,3.23,-1.47)
 edge.position.set(1.65,1.54,1.998)
 sun.castShadow=front
 if(front){
  Object.assign(sun.shadow.camera,{left:-1.363,right:1.363,top:1.26,bottom:-1.26,near:1.05,far:7.16})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.00186;sun.shadow.bias=-.00012
 }
 scene.add(sun,sky,edge)
 return (dusk,level)=>{
  sun.intensity=2.908-2.29*dusk;edge.intensity=1.21-.376*dusk
  sky.intensity=.664-.207*dusk
  scene.environmentIntensity=.821-.326*dusk
  if(front){
   const px=[768,1024,1536][level]
   if(sun.shadow.mapSize.x!==px){
    sun.shadow.mapSize.setScalar(px)
    sun.shadow.map?.setSize(px,px)
   }
  }
 }
}
function viewOutside(room,panorama,dusk){
 const backdrop=mount(room,new T.SphereGeometry(50,36,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{sky:{value:panorama},dusk},
  vertexShader:`
   varying vec3 v;
   void main(){
    v=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
   }`,
  fragmentShader:`
   varying vec3 v;
   uniform sampler2D sky;
   uniform float dusk;
   void main(){
    vec3 d=normalize(v);
    vec2 uv=vec2(.486+atan(d.x,-d.z)*.389,clamp(.397+2.179*d.y,.013,.98));
    vec3 col=texture2D(sky,uv).rgb;
    gl_FragColor=vec4(col*mix(vec3(1.14,1.17,1.2),vec3(.16,.22,.437),dusk),1.);
   }`
 }),0,0,0,false)
 backdrop.frustumCulled=false;backdrop.renderOrder=100
}
function defocus(scene,target){
 const size=new T.Vector2()
 const mat=new T.ShaderMaterial({
  uniforms:{room:{value:target.texture},texel:{value:size}},
  depthTest:false,depthWrite:false,
  vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}
  `,
  fragmentShader:`
   uniform sampler2D room;
   uniform vec2 texel;
   varying vec2 coord;
   void main(){
    vec2 d=texel*1.271;
    vec3 color=texture2D(room,coord).rgb*.2;
    color+=texture2D(room,coord+d*vec2(.0,1.036)).rgb*.1;
    color+=texture2D(room,coord+d*vec2(.0,-1.036)).rgb*.1;
    color+=texture2D(room,coord+d*vec2(1.,.0)).rgb*.1;
    color+=texture2D(room,coord+d*vec2(-1.,.0)).rgb*.1;
    color+=texture2D(room,coord+d*vec2(-.745,.745)).rgb*.1;
    color+=texture2D(room,coord+d*vec2(-.745,-.745)).rgb*.1;
    color+=texture2D(room,coord+d*vec2(.745,-.745)).rgb*.1;
    color+=texture2D(room,coord+d*vec2(.745,.745)).rgb*.1;
    gl_FragColor=vec4(color*.836+vec3(.017,.024,.03),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const plane=mount(scene,new T.PlaneGeometry(2,2),mat,0,0,0,false)
 plane.renderOrder=-101;plane.frustumCulled=false
 return size
}

export function laboratory(renderer,environment,panorama,stone){
 const scene=new T.Scene(),room=new T.Scene(),dusk={value:0}
 const camera=new T.PerspectiveCamera(38,1,.015,110),target=V(),pivot=V(),lens=new T.Vector2()
 const casting=new T.Raycaster()
 const rect=new T.WebGLRenderTarget(512,288)
 scene.environment=room.environment=environment
 const sun=daylight(scene),interior=daylight(room,false)
 viewOutside(room,panorama,dusk)
 const texel=defocus(scene,rect)
 const devices=new Map()
 let current,worktop,studio,roomLight,focusLight,closed=false,updateShade=0
 const shapes=new Map()
 async function acquire(name){
  if(!shapes.has(name)){
   const promise=decodeModel(name).then(model=>{
    if(closed){freeWorld(model);return null}
    return model
   }).catch(err=>{shapes.delete(name);throw err})
   shapes.set(name,promise)
  }
  return shapes.get(name)
 }
 async function prepare(id){
  if(devices.has(id))return
  const [lab,model]=await Promise.all([acquire('studio'),acquire(desks[id].model)])
  if(closed||devices.has(id))return
  if(!studio){
   studio=lab;worktop=studio.getObjectByName('Benchtop')
   room.add(studio);scene.add(worktop)
   roomLight=coat(studio,panorama,dusk);focusLight=coat(worktop,panorama,dusk)
  }
  const frame=part(scene)
  frame.visible=false
  const glow=coat(model,panorama,dusk)
  frame.add(model)
  const instrument=builders[id](frame,model,stone,panorama)
  const geo=new T.PlaneGeometry(desks[id].size*1.241,desks[id].size*.72)
  const shadow=new T.ShaderMaterial({
   depthWrite:false,transparent:true,uniforms:{extent:{value:new T.Vector2(...(desks[id].base||[.68,.55]))}},
   vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 coord;uniform vec2 extent;
    void main(){
     vec2 pad=max(abs(coord*2.-1.)-extent,vec2(.0));
     float shade=1.-smoothstep(.0,.202,length(pad));
     gl_FragColor=vec4(.015,.031,.042,.71*shade);
    }`
  })
  const imprint=mount(frame,geo,shadow,0,.0014,0,false)
  imprint.rotation.x=-Math.PI/2
  imprint.renderOrder=-4
  devices.set(id,{frame,model,glow,imprint,...instrument})
 }
 let stamp='',shadowMode=-1,stampShadow=false
 function draw({desk:s,dt,w,h,bias,vertical,level,dusk:light}){
  const device=devices.get(s.id)
  if(!device||s.pending)return false
  if(current!==device){
   if(current)current.frame.visible=false
   current=device;device.frame.visible=true;stamp='';shadowMode=-1
  }
  const busy=simulate(s,dt)
  if(device.special?.(s,{w,h,bias,vertical,level,renderer,light}))return busy
  const {opts}=s
  target.set(0,opts.y,0)
  if(s.close&&device.focus)target.copy(device.focus)
  device.aim?.(s,target)
  const az=s.yaw,t=s.pitch,dist=opts.size*1.078/Math.min(s.zoom,1.4)
  camera.position.set(target.x+dist*Math.sin(az)*Math.cos(t),target.y+dist*Math.sin(t),target.z+dist*Math.cos(az)*Math.cos(t))
  const viewW=Math.max(119,w-bias*2),viewH=Math.max(148,h-vertical*2)
  const ideal=Math.max(opts.size*.575*h/viewW,(opts.height||opts.size*.379)*h/viewH)
  const field=(s.close?(opts.macro||.62):1)*ideal/Math.max(1,s.zoom/1.4)
  camera.fov=clamp(2*Math.atan(field/(opts.size*1.078))*180/Math.PI,12,92)
  camera.setViewOffset(w,h,bias,vertical,w,h)
  camera.lookAt(target);camera.updateMatrixWorld()
  if(s.polarStage)device.polar.pose(s,camera,target,w,h,bias,vertical)
  const key=[s.id,s.close,s.polarStage,s.polarTop,s.polarZoom,s.zoom,t,az,target.x,target.y,target.z,w,h,bias,vertical,level,light].join('/')
  dusk.value=light
  if(stamp!==key){
   const old=renderer.getRenderTarget()
   try{
    roomLight(light);interior(light,level)
    const px=level===0?420:level===1?592:754
    rect.setSize(px,Math.max(64,Math.round(px*h/w)))
    texel.set(1/rect.width,1/rect.height)
    renderer.shadowMap.enabled=false
    renderer.setRenderTarget(rect)
    renderer.render(room,camera)
    stamp=key
   }finally{renderer.setRenderTarget(old)}
  }
  sun(light,level);device.glow(light);focusLight(light)
  device.imprint.visible=!s.polarStage
  device.update(s,dt,level,light)
  renderer.shadowMap.enabled=true
  const elapsed=performance.now()
  // Only the engraved graduations turn. Their relief is too shallow to
  // warrant a new directional shadow on each rotation of the optical stage.
  if(shadowMode!==level||stampShadow!==s.polarStage||
     !s.polarStage&&(s.dirty||!busy||elapsed>updateShade)){
   renderer.shadowMap.needsUpdate=true
   shadowMode=level;stampShadow=s.polarStage
   updateShade=elapsed+(level===0?162:level===1?105:65)
  }
  s.dirty=false
  renderer.render(scene,camera)
  return busy
 }
 function hit(s,x,y,width,height){
  if(s.pending||!current||current!==devices.get(s.id))return
  if(s.micro)return
  if(s.polarStage)return current.polar.pick()
  casting.setFromCamera(lens.set(x/width*2-1,1-y/height*2),camera)
  if(current.intersect)return current.intersect(s,casting)
  const first=casting.intersectObject(current.frame,true).find(i=>i.object.isMesh)
  let key
  for(let o=first?.object;o&&!key;o=o.parent)key=current.pick?.(o,s)
  if(s.id==='power'&&current.wheel){
   current.wheel.getWorldPosition(pivot).project(camera)
   const cx=(pivot.x+1)*width/2,cy=(1-pivot.y)*height/2
   const dx=cx-x,dy=cy-y
   const r=Math.hypot(dx,dy)
   const distance=camera.position.distanceTo(current.wheel.getWorldPosition(pivot))
   const radius=.192*height/(2*Math.tan(camera.fov*Math.PI/360)*distance)
   if(key==='crank'||r<=radius&&r>6){
    return {key:'crank',x:cx,y:cy}
   }
  }
  return key?{key}:undefined
 }
 return {prepare,draw,hit,clear(){stamp='';shadowMode=-1},dispose(){
  closed=true
  for(const d of devices.values())d.dispose?.()
  freeWorld(room);freeWorld(scene);rect.dispose();devices.clear();shapes.clear()
 }}
}

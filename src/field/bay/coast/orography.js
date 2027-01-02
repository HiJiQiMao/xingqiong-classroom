import * as T from 'three'
import {part,mount,V,up} from '../kit.js'
import {survey,west,north,waterline,rainProfile} from './relief-grid.js'
import {clamp} from './plan.js'

// All three layers use the same triangulation: the snowline, impacts and
// height pin have to agree even on steep faces and at the edges of the tray.
function mountains(mesh,grid,rock){
 const mat=mesh.material=mesh.material.clone()
 const geom=mesh.geometry,p=geom.attributes.position
 const ridge=new Float32Array(p.count)
 for(let i=0;i<p.count;i++)ridge[i]=grid.crest(p.getZ(i))
 geom.setAttribute('ridgeline',new T.BufferAttribute(ridge,1))
 const wind={value:1},supply={value:0},contour={value:0}
 mat.customProgramCacheKey=()=> 'relief-v1'
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{wind,supply,contour,rock:{value:rock},datum:{value:waterline},peak:{value:grid.peak}})
  shader.vertexShader=`
   varying vec3 xyz;
   varying vec3 slope;
   varying float ridge;
   attribute float ridgeline;
  `+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   xyz=position;
   slope=normal;
   ridge=ridgeline;
  `)
  shader.fragmentShader=`
   varying vec3 xyz;
   varying vec3 slope;
   varying float ridge;
   uniform sampler2D rock;
   uniform float wind,supply,contour,datum,peak;
  `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec3 g=normalize(slope),a=abs(g);
   vec3 w=pow(a,vec3(3.));
   w/=w.x+w.y+w.z;
   vec3 granite=texture2D(rock,xyz.yz*4.01).rgb*w.x+texture2D(rock,xyz.xz*3.37).rgb*w.y+texture2D(rock,xyz.xy*4.16).rgb*w.z;
   float grain=dot(granite,vec3(.26,.54,.2));
   float seams=texture2D(rock,xyz.xz*11.1+xyz.y*4.72).r;
   float elev=(xyz.y-datum)/(peak-datum);
   float faces=smoothstep(.38,.93,a.y);
   float exposure=wind*(xyz.x-ridge);
   float damp=supply*exp(-pow(abs(exposure+.197)*4.98,2.));
   vec3 turf=mix(vec3(.044,.129,.043),vec3(.264,.33,.088),smoothstep(.045,.43,grain));
   turf=mix(turf,vec3(.376,.24,.096),smoothstep(.13,.66,elev+.38*grain)*.847);
   vec3 stone=vec3(.133,.115,.092)+granite*vec3(.58,.57,.625);
   vec3 color=mix(stone,turf,faces*(1.-smoothstep(.21,.61,elev)));
   float snow=smoothstep(.55,.715,elev+faces*.176+grain*.18-seams*.246);
   color=mix(color,vec3(.848,.905,.974)*(.69+.827*grain),snow);
   color*=1.-.36*damp;
   color*=.84+.72*seams;
   // Original model carries contact occlusion in its vertex colors.
   diffuseColor.rgb=color*clamp(diffuseColor.r*2.18,.312,1.1);
   roughnessFactor=mix(.87,.42,damp);
   float steps=elev*6.;
   float edge=abs(fract(steps+.5)-.5);
   float isoline=(1.-smoothstep(.0,.016+fwidth(steps),edge))*contour;
   float shown=1.-smoothstep(.14,.45,fwidth(steps));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009,.284,.412),isoline*shown);
   totalEmissiveRadiance+=vec3(.107,.73,.856)*isoline*.49*shown;
  `)
 }
 return (s,rain)=>{
  wind.value=s.wind;supply.value=rain;contour.value=Number(s.contour)
 }
}

function rainBank(frame,grid){
 // Instanced transparent sprites with an analytic volume falloff and a
 // textured density field. One draw call for the entire bank.
 const count=39
 let seed=9574
 const random=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 const flow={value:0},wind={value:1},density={value:1},dusk={value:0}
 const vapour=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{flow,wind,density,dusk},
  vertexShader:`
   attribute vec3 drift;
   varying vec2 coord;
   varying vec3 variation;
   uniform float flow,wind;
   void main(){
    coord=uv*2.-1.;
    variation=drift;
    vec3 p=instanceMatrix[3].xyz;
    p.x=p.x*wind+wind*sin(flow*.49+drift.x*35.)*.037;
    p.y+=cos(flow*.62+drift.z*7.)*.009;
    vec4 eye=modelViewMatrix*vec4(p,1.);
    eye.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying vec2 coord;
   varying vec3 variation;
   uniform float flow,density,wind,dusk;
   float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float mist(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
   }
   void main(){
    float r=dot(coord,coord);
    if(r>1.)discard;
    vec2 cell=coord+variation.xy*21.;
    cell.x-=flow*.12*wind;
    float n=.54*mist(cell*2.6)+.277*mist(cell*6.2)+.125*mist(cell*14.6)+.058*mist(cell*28.1);
    float d=1.-smoothstep(.23,.96,r+(.5-n)*.69);
    float opacity=(.257+.351*n)*d*density;
    float sun=smoothstep(-.85,.897,coord.y-.33*coord.x+.86*(n-.35));
    vec3 color=mix(vec3(.23,.328,.413),vec3(1.19,1.19,1.143),sun);
    gl_FragColor=vec4(color*mix(1.,.52,dusk),opacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const geo=new T.PlaneGeometry(1,1)
 const drifts=new Float32Array(count*3)
 const cloud=new T.InstancedMesh(geo,vapour,count),dummy=new T.Object3D()
 const centre=grid.crest(0)
 for(let k=0;k<count;k++){
  const z=random()*.762-.381
  dummy.scale.set(.207+random()*.251,.103+random()*.116,1)
  dummy.position.set(-.451+random()*.317,.818+random()*.094-.089*Math.abs(z)+.022*Math.sin(11*z),z)
  dummy.updateMatrix();cloud.setMatrixAt(k,dummy.matrix)
  drifts.set([random(),random(),random()],k*3)
 }
 cloud.position.x=centre;cloud.renderOrder=8;cloud.frustumCulled=false
 cloud.raycast=()=>{}
 geo.setAttribute('drift',new T.InstancedBufferAttribute(drifts,3))
 frame.add(cloud)
 const cap=490,coords=new Float32Array(cap*6),data=[]
 const bank=new T.BufferGeometry()
 const drops=new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage)
 bank.setAttribute('position',drops)
 const mat=new T.LineBasicMaterial({transparent:true,opacity:.877,depthWrite:false,color:0xd9f3ff})
 const rain=new T.LineSegments(bank,mat)
 rain.frustumCulled=false;rain.renderOrder=6;rain.raycast=()=>{}
 frame.add(rain)
 for(let j=0;j<cap;j++){
  const z=random()*.804-.402,d=.032+(random()+random())*.197,origin=grid.crest(z)
  const x1=origin-d,x2=origin+d
  const ground=x=>Math.max(waterline+.005,grid.height(x,z)+.005)
  data.push({z,x1,x2,y1:ground(x1),y2:ground(x2),phase:random(),speed:.813+.57*random(),size:.024+.024*random()})
 }
 return (s,profile,quality,light)=>{
  const t=s.breeze
  flow.value=t;wind.value=s.wind;density.value=profile.cloud;dusk.value=light
  cloud.visible=profile.cloud>.001
  cloud.count=[22,31,count][quality]
  const n=Math.round([232,370,cap][quality]*profile.strength)
  rain.visible=n>0
  if(!n)return
  const positive=s.wind===1
  for(let j=0;j<n;j++){
   const {z,x1,x2,y1,y2,phase,speed,size}=data[j]
   const ground=positive?y1:y2,x=positive?x1:x2
   const f=(t*speed+phase)%1
   const y=ground+Math.max(0,.803-ground)*(1-f)
   const x0=x-s.wind*(y-ground)*.093
   const i=j*6
   coords[i]=x0;coords[i+1]=y;coords[i+2]=z
   coords[i+3]=x0-s.wind*size*.093;coords[i+4]=y+size;coords[i+5]=z
  }
  drops.needsUpdate=true;bank.setDrawRange(0,n*2)
 }
}

function streamlines(group,grid){
 const matrix=new T.Object3D(),at=V(),tangent=V()
 const curveMat=new T.MeshBasicMaterial({color:0xd4f5fd,transparent:true,opacity:.49,depthWrite:false})
 const metal=new T.MeshBasicMaterial({color:0xffedb1})
 const arrows=new T.InstancedMesh(new T.ConeGeometry(.019,.049,9),metal,9)
 arrows.frustumCulled=false;arrows.raycast=()=>{}
 group.add(arrows)
 const tracks=[.365,.238,-.315].map((z,j)=>{
  const points=[]
  for(let k=0;k<=28;k++){
   const x=(k/14-1)*.889
   // Smooth the envelope so the path clears local pinnacles.
   let surface=.218
   for(let i=-11;i<=11;i++)surface=Math.max(surface,grid.height(x+i*.031,z)-.36*Math.abs(i*.031))
   points.push(V(x,surface+.114+.037*j,z))
  }
  const curve=new T.CatmullRomCurve3(points)
  const tube=mount(group,new T.TubeGeometry(curve,85,.0021,5,false),curveMat,0,0,0,false)
  tube.raycast=()=>{}
  return curve
 })
 return s=>{
  for(let i=0;i<9;i++){
   const curve=tracks[i%3],f=(s.breeze*.193+(i%3)*.129+Math.floor(i/3)/3+.013)%1
   const along=s.wind===1?f:1-f
   curve.getPointAt(along,at);curve.getTangentAt(along,tangent)
   matrix.position.copy(at)
   matrix.quaternion.setFromUnitVectors(up,tangent.multiplyScalar(s.wind))
   matrix.updateMatrix();arrows.setMatrixAt(i,matrix.matrix)
  }
  arrows.instanceMatrix.needsUpdate=true
 }
}
export function orography(frame,model,rock){
 const mesh=model.getObjectByName('Relief'),spindle=model.getObjectByName('Rotor'),fin=model.getObjectByName('Vane')
 const grid=survey(mesh.geometry.attributes.position,mesh.geometry.index)
 const detail=mountains(mesh,grid,rock),rain=rainBank(frame,grid)
 const wind=streamlines(frame,grid)
 const water=mount(frame,new T.BoxGeometry(west*2-.002,.049,north*2-.002),new T.MeshStandardMaterial({
  color:0x087694,metalness:.28,roughness:.196,envMapIntensity:1.25,
 }),0,waterline-.0245,0,false)
 // Physical air-water boundary. Shallow water catches the strip lights.
 const waves={value:0}
 water.material.customProgramCacheKey=()=> 'orographic-inlet-1'
 water.material.onBeforeCompile=shader=>{
  shader.uniforms.current=waves
  shader.vertexShader='varying vec3 localBay;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalBay=position;')
  shader.fragmentShader='varying vec3 localBay; uniform float current;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   float ripple=sin(localBay.x*93.+localBay.z*44.+current*1.64)+.51*sin(localBay.z*152.-current*.92+localBay.x*52.);
   float grain=sin(311.*localBay.x-207.*localBay.z+ripple*3.83);
   normal=normalize(normal+vec3(.042*ripple,.061*grain,.097*ripple));
   diffuseColor.rgb*=1.+ripple*.114+grain*.049;
  `)
 }
 const needle=part(frame)
 const gilded=new T.MeshStandardMaterial({color:0xffae36,roughness:.218,metalness:.48,emissive:0x6c2b00})
 const white=new T.MeshBasicMaterial({color:0xfff7dc})
 mount(needle,new T.CylinderGeometry(.005,.002,.139,9),white,0,.069,0,false)
 mount(needle,new T.SphereGeometry(.027,20,12),gilded,0,.142,0,false)
 mount(needle,new T.TorusGeometry(.0277,.0037,6,23),white,0,.142,0,false).rotation.x=Math.PI/2
 const footprint=mount(needle,new T.TorusGeometry(.032,.0031,6,24),gilded,0,.009,0,false)
 footprint.rotation.x=Math.PI/2
 const marker=mount(needle,new T.SphereGeometry(.011,12,8),white,0,.002,0,false)
 const probe=(s,x,z)=>{
  x=clamp(x,-west,west);z=clamp(z,-north,north)
  const y=grid.height(x,z)
  const profile=rainProfile(s.wind,s.moisture,x,grid.crest(z))
  s.probeX=x;s.probeZ=z
  s.reading={...profile,height:grid.altitude(y),overWater:y<=waterline}
  return Math.max(y,waterline)
 }
 return {
  intersect(s,ray){
   // The air, glass and trees are deliberately not hit targets.
   // At a grazing angle the same ray hits both the dry relief below
   // the inlet and the water. Place the probe on the visible surface.
   const item=ray.intersectObjects([mesh,water],false)[0]
   if(!item)return
   return {key:'site',x:item.point.x,z:item.point.z,select:()=>probe(s,item.point.x,item.point.z)}
  },
  update(s,dt,level,light){
   const h=probe(s,s.probeX,s.probeZ)
   needle.position.set(s.probeX,h,s.probeZ)
   marker.scale.setScalar(s.reading.overWater?.72:1)
   waves.value=s.breeze
   fin.rotation.y=s.vane
   spindle.rotation.y=-s.breeze*3.72
   detail(s,s.reading.strength)
   wind(s);rain(s,s.reading,level,light)
  }
 }
}

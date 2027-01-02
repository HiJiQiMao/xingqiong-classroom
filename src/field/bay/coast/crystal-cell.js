import * as T from 'three'
import {V,mount,part,surface} from '../kit.js'
import {rand} from '../../state.js'
import {crystalBalance} from './instruments.js'
import {clamp} from './plan.js'
import {polarScope} from './polar-scope.js'

// Flat planes and sloped growth tips produce real facet boundaries. Angle
// dependent bands are an illustration of contrast under crossed polarizers.
function prism(){
 const vertices=[],rings=[[0,.59],[.061,.982],[.754,1],[.931,.591],[1,.032]]
 const push=(x,y)=>{
  const [t,r]=rings[y],a=x*Math.PI/3
  vertices.push(r*Math.cos(a)+.117*t,t,r*Math.sin(a)*.748)
 }
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){
  push(i,j);push(i,j+1);push(i+1,j)
  push(i+1,j);push(i,j+1);push(i+1,j+1)
 }
 for(let j=1;j<5;j++){push(0,0);push(j,0);push(j+1,0);push(0,4);push(j+1,4);push(j,4)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.computeVertexNormals()
 return g
}
function crystallites(parent,coast){
 const optical={value:0},twilight={value:0}
 const mat=new T.ShaderMaterial({
  uniforms:{optical,twilight,coast:{value:coast}},side:T.DoubleSide,
  vertexShader:`
   varying vec3 n,world,objectPoint;
   varying float phase,h;
   void main(){
    mat4 obj=modelMatrix*instanceMatrix;
    vec4 p=obj*vec4(position,1.);
    mat3 r=mat3(obj);
    n=normalize(r*(normal/vec3(dot(r[0],r[0]),dot(r[1],r[1]),dot(r[2],r[2]))));
    phase=instanceColor.r;
    h=position.y;objectPoint=position;
    world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform float optical,twilight;
   uniform sampler2D coast;
   varying vec3 n,world,objectPoint;
   varying float phase,h;
   float grain(vec2 p){
    vec3 u=fract(p.xyx*vec3(.1031,.103,.0973));
    u+=dot(u,u.yzx+33.33);
    return fract((u.x+u.y)*u.z);
   }
   float streaks(vec2 x){
    vec2 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(grain(p),grain(p+vec2(1.,0.)),f.x),
     mix(grain(p+vec2(0.,1.)),grain(p+1.),f.x),f.y);
   }
   void main(){
    vec3 eye=normalize(cameraPosition-world);
    vec3 normal=normalize(n)*(gl_FrontFacing?1.:-1.);
    vec3 r=reflect(-eye,normal);
    vec3 transmit=refract(-eye,normal,.893);
    float nv=clamp(abs(dot(eye,normal)),0.,1.);
    float rim=.029+.94*pow(1.-nv,4.8);
    float key=max(.0,dot(normal,normalize(vec3(-.63,.692,.37))));
    float side=max(.0,dot(normal,normalize(vec3(.717,.517,-.52))));
    float back=clamp(.58+.22*transmit.x+.28*transmit.y-.39*transmit.z,.0,1.);
    float box=exp(-abs(r.x+.492*r.y-.37)*22.)*.8+exp(-abs(r.z+.193*r.x+.247)*47.)*.47;
    float tube=pow(max(0.,dot(r,normalize(vec3(-.684,.52,.469)))),37.);
    vec2 xy=objectPoint.xz;
    float width=length(fwidth(objectPoint));
    float facet=atan(normal.x,normal.z);
    vec2 wall=vec2(dot(xy,vec2(.752,.73)),h);
    float flow=.62*streaks(wall*vec2(11.,4.1)+phase*47.)+.38*streaks(wall*vec2(53.,8.5)+phase*172.);
    float trace=wall.x*52.+phase*66.+h*6.+flow*3.;
    float striation=sin(trace)+.47*cos(4.72*trace);
    float vein=abs(sin(h*39.+wall.x*1.52+flow*3.+phase*314.));
    float crack=(1.-smoothstep(.0,.12,vein))*smoothstep(.44,.72,flow);
    float dust=step(.963,grain(floor(wall*vec2(58.,182.)+phase*99.)))*smoothstep(.4,.6,flow);
    float details=1.-smoothstep(.049,.24,width);
    float band=1.+details*(.032*striation+.182*crack+.37*dust);
    float dip=.5+.5*cos(facet*3.+.71*transmit.y+.32*transmit.x);
    vec2 coord=vec2(.47+.43*transmit.x+.06*normal.z,.298+.23*transmit.y+.092*h);
    vec3 background=texture2D(coast,coord,1.6).rgb;
    vec3 sky=texture2D(coast,vec2(.52+.41*r.x,.418+.37*r.y),1.7).rgb;
    vec3 internal=mix(vec3(.025,.093,.139),vec3(.494,.819,.92),back*(.41+.6*key));
    internal+=.22*background+.29*vec3(.39,.784,.939)*dip+.13*vec3(1.,.87,.68)*side;
    float pass=clamp(.21+key*.232+flow*.27+.429*pow(max(.0,h),2.)-.137*nv,.065,1.13);
    internal*=pass;
    internal+=vec3(.691,.847,.984)*pow(max(0.,dot(eye,normalize(vec3(.32,.76,.12)+normal))),4.)*.13;
    vec3 reflected=sky*1.2+vec3(.42,.617,.795)*(.217+box+.46*tube);
    float crease=abs(cos(3.*atan(xy.x,xy.y/.748)));
    float bevel=1.-smoothstep(.0,.048+min(.145,fwidth(crease)),crease);
    float flash=pow(max(.0,.5+.5*sin(facet*2.+4.08*eye.x+3.*phase)),5.);
    vec3 bright=mix(internal,reflected,rim)+vec3(.683,.876,.932)*(.71*box+2.37*tube+.112*key);
    bright+=vec3(.717,.841,.941)*bevel*(.11+.971*flash)*details*clamp(h*8.,.0,1.);
    bright*=vec3(1.,.957,.934)*(.219+.79*smoothstep(-.06,.73,h));
    bright*=mix(vec3(1.),vec3(.42,.638,.876),twilight);
    float thick=(.34+.73*phase)*(.57+.763*h)*(.874+dip*.22+.061*flow);
    vec3 path=3.14159*thick/vec3(.637,.532,.463);
    vec3 color=sin(path);
    float mag=sin(2.*(phase*6.283185+facet+.6*eye.x));
    vec3 polarized=vec3(.003,.008,.012)+(.047+1.17*mag*mag)*(color*color)*(.44+.49*h);
    polarized+=.117*bright+.06*rim;
    vec3 light=mix(bright,polarized,optical);
    gl_FragColor=vec4(light*band,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const group=part(parent,-.173,.259,-.012)
 const particles=new T.InstancedMesh(prism(),mat,501)
 // Soft contact caustics at each nucleation site. These stay in the sample
 // plane and follow the precipitated mass, including complete redissolution.
 const contact=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 plane;
  void main(){plane=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 plane;
  void main(){
    float r=dot(plane,plane);
    float falloff=exp(-r*19.)*(1.-smoothstep(.105,.24,r));
    gl_FragColor=vec4(.037,.091,.121,.688*falloff);
  }`
 }),47)
 contact.renderOrder=1;contact.frustumCulled=false
 contact.instanceMatrix.setUsage(T.DynamicDrawUsage)
 group.add(contact)
 particles.frustumCulled=false
 particles.instanceMatrix.setUsage(T.DynamicDrawUsage)
 group.add(particles)
 const dummy=new T.Object3D(),up=V(0,1,0),tone=new T.Color()
 for(let i=0;i<501;i++)particles.setColorAt(i,tone.setRGB(rand(i+.17),1,1))
 const collections=new Map()
 for(const many of [false,true]){
  const cells=[]
  for(let i=0;i<(many?47:13);i++){
   const t=2.4*i
   const r=.121*Math.sqrt(i/(many?46:12))
   const x=Math.sin(t)*r,z=Math.cos(t)*r
   for(let j=0;j<(many?10:14);j++){
    const f=(.171+i*17+j)*1.417
    const angle=2.4*j+rand(f)*.43
    const spread=j===0?.02:rand(f+9.43)*.441+.16
    const distance=i===0&&!many&&j<5?.037:.047+rand(f+.39)*.181
    const length=(i===0&&!many&&j===0?.231:distance)*(.881+.149*rand(f+.332))
    const width=.011+rand(f+7.43)*.0147
    const outward=(Math.sin(angle)*x+Math.cos(angle)*z)
    const direction=V(Math.sin(angle)*spread,1,Math.cos(angle)*spread)
    if(outward>-.018&&r>.055){
     direction.x-=x*3.89;direction.z-=z*3.89
    }
    direction.normalize()
    const q=new T.Quaternion().setFromUnitVectors(up,direction)
    cells.push({x,z,seed:j===0,length,width,q,pitch:rand(f+39.332)*6.28,delay:Math.min(.423,(j+i)*.0107*rand(f+14.25))})
   }
  }
  collections.set(many,cells)
 }
 let before=-1,lastMany
 return (s,light)=>{
  optical.value=Number(s.crossed);twilight.value=light
  if(s.settled===before&&s.many===lastMany)return
  before=s.settled;lastMany=s.many
  const cells=collections.get(s.many)
  let count=0,shadows=0
  // Partition the deposited mass between seeds. The volume sum remains
  // proportional to the precipitation even as later nuclei become visible.
  let sum=0
  for(const cell of cells){
   cell.weight=clamp((s.settled-cell.delay)*14)
   sum+=cell.length*cell.width*cell.width*cell.weight
  }
  const total=.00421*s.settled
  for(const c of cells){
   if(!c.weight)continue
   const scale=Math.cbrt(total*c.weight/sum)
   if(c.seed){
    dummy.position.set(c.x,.0005,c.z)
    dummy.rotation.set(-Math.PI/2,0,.138)
    const span=(s.many?.092:.127)*Math.cbrt(s.settled)
    dummy.scale.set(span,span*.93,1)
    dummy.updateMatrix();contact.setMatrixAt(shadows++,dummy.matrix)
   }
   dummy.position.set(c.x,.0001,c.z)
   dummy.quaternion.copy(c.q);dummy.rotateY(c.pitch)
   const h=Math.min(.257,c.length*scale)
   dummy.scale.set(c.width*scale,h,c.width*scale)
   dummy.updateMatrix();particles.setMatrixAt(count++,dummy.matrix)
  }
  particles.count=count
  contact.count=shadows
  contact.instanceMatrix.needsUpdate=true
  particles.instanceMatrix.needsUpdate=true
 }
}
function statusScreen(parent){
 const map=surface(640,192,()=>{})
 const ctx=map.image.getContext('2d')
 const face=mount(parent,new T.PlaneGeometry(.313,.093),new T.MeshBasicMaterial({map,toneMapped:false}),.353,.425,.26,false)
 let prior=''
 return data=>{
  const stamp=Math.round(data.solid*10)
  if(prior===stamp)return
  prior=stamp
  ctx.fillStyle='#061825';ctx.fillRect(0,0,640,192)
  ctx.font='600 31px "Segoe UI",sans-serif'
  ctx.fillStyle='#83b8c4';ctx.fillText('SOLUTION',29,49);ctx.fillText('CRYSTAL',349,49)
  ctx.font='600 82px Consolas, monospace'
  ctx.fillStyle='#9ce3ff';ctx.fillText(data.dissolved.toFixed(1),24,135)
  ctx.fillStyle='#f4be65';ctx.fillText(data.solid.toFixed(1),344,135)
  ctx.fillStyle='#6be5fa';ctx.fillRect(24,156,592*data.dissolved/100,13)
  ctx.fillStyle='#f4ba5d';ctx.fillRect(24+592*data.dissolved/100,156,592*data.solid/100,13)
  face.material.map.needsUpdate=true
 }
}
export function observationCell(parent,model,stone,coast){
 const stage=model.getObjectByName('OpticalStage')
 const polar=polarScope(parent,stage)
 // The benchtop is stationary. Only the active instrument is lit and picked.
 const vesselFrame=part(parent)
 vesselFrame.add(model)
 const rotor=model.getObjectByName('Impeller'),vessel=model.getObjectByName('BathCover')
 const grow=crystallites(vesselFrame,coast),display=statusScreen(vesselFrame)
 const liquid=new T.MeshPhongMaterial({color:0x46bceb,transparent:true,opacity:.091,shininess:116,depthWrite:false})
 const sample=mount(vesselFrame,new T.CylinderGeometry(.182,.182,.359,64,1,true),liquid,-.173,.438,-.012,false)
 sample.renderOrder=2
 const film=mount(vesselFrame,new T.CircleGeometry(.182,64),new T.MeshPhongMaterial({color:0xb3faff,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false,shininess:177}),-.173,.617,-.012,false)
 film.rotation.x=-Math.PI/2
 const edge=mount(vesselFrame,new T.TorusGeometry(.18,.0022,6,61),new T.MeshBasicMaterial({color:0x8bd9eb,transparent:true,opacity:.664}),-.173,.618,-.012,false)
 edge.rotation.x=Math.PI/2
 // Fine bubbles and inclusions are fixed in the jacket, clear of the sample.
 const inner=new T.InstancedMesh(new T.SphereGeometry(.001,6,4),new T.MeshPhongMaterial({color:0xacdce8,transparent:true,opacity:.461}),175)
 const m=new T.Object3D()
 for(let k=0;k<175;k++){
  const a=rand(k+.711)*6.283
  m.position.set(-.173+Math.cos(a)*.219,.29+rand(k+.671)*.28,-.012+.219*Math.sin(a))
  m.scale.setScalar(.36+rand(k+.633)*1.85)
  m.updateMatrix();inner.setMatrixAt(k,m.matrix)
 }
 inner.renderOrder=3;vesselFrame.add(inner)
 const lamps=[],walls=[]
 model.traverse(o=>{
  if(o.material?.name==='Cold light')lamps.push(o.material)
  if(/Borosilicate|Dewar sleeve/.test(o.material?.name||''))walls.push(o)
 })
 return {polar,focus:V(-.173,.357,-.012),update(s,dt,level,light){
  polar.paint(s);vesselFrame.visible=!s.polarStage
  if(s.polarStage)return
  grow(s,light)
  for(const m of lamps)m.emissiveIntensity=s.crossed?.156:.65+s.settled*.83
  for(const pane of walls)pane.material.opacity=s.close?.061:s.crossed?.11:.155
  rotor.rotation.y=s.impeller
  display(crystalBalance(s.settled))
  liquid.opacity=s.close?.023:s.crossed?.042:.09
 },pick(o){if(o===vessel||o===rotor)return 'grow'}}
}

import * as T from 'three'
import {surface,mount,part,pi} from '../kit.js'
import {site,shadowAt,gnomonHeight,sunPoint,timeWindow,scaleRadius,sunReach} from './gnomon.js'
import {dates} from './solar.js'

const face=1.082
function enamel(){
 const tex=surface(1024,1024,(ctx,w,h)=>{
  const r=w/2
  ctx.translate(r,r)
  const field=ctx.createRadialGradient(-160,-186,29,0,0,r)
  field.addColorStop(0,'#fffcf1');field.addColorStop(.83,'#ebdfc5');field.addColorStop(1,'#c0a16e')
  ctx.fillStyle=field;ctx.fillRect(-r,-r,w,h)
  ctx.strokeStyle='#95825f';ctx.lineWidth=2
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(let index=1;index<=10;index++){
   const ring=index*r*.05/scaleRadius
   ctx.lineWidth=index%2?1:1.6
   ctx.beginPath();ctx.arc(0,0,ring,0,pi*2);ctx.stroke()
  }
  for(let i=0;i<120;i++){
   ctx.beginPath()
   ctx.moveTo(0,i%15===0?20:i%5===0?353:464)
   ctx.lineTo(0,i%15===0?427:488)
   ctx.strokeStyle=i%15?'#9a845b':'#5f6d6e'
   ctx.lineWidth=i%5===0?2.4:1.6;ctx.stroke();ctx.rotate(pi/60)
  }
  ctx.font='bold 30px "Segoe UI"'
  for(let i=1;i<=4;i++){
   const x=i*r*.1/scaleRadius
   ctx.fillStyle='#eee4cf';ctx.fillRect(x-21,-18,42,36)
   ctx.fillStyle='#233c50';ctx.fillText(String(10*i),x,0)
  }
  for(const [letter,x,y]of [['北',0,-445],['南',0,449],['东',451,0],['西',-457,0]]){
   const north=letter==='北'
   ctx.fillStyle='#efe4cd';ctx.beginPath();ctx.arc(x,y,31,0,2*pi);ctx.fill()
   ctx.fillStyle=north?'#ae4522':'#19374a';ctx.font='700 45px "Microsoft YaHei"';ctx.fillText(letter,x,y)
  }
  ctx.fillStyle='#ebdfc9';ctx.fillRect(-148,272,296,50)
  ctx.font='600 30px "Segoe UI", "Microsoft YaHei"';ctx.fillStyle='#765738';ctx.fillText('环距   /   5 cm',0,295)
 })
 const uniforms={rod:{value:gnomonHeight},plate:{value:tex},end:{value:new T.Vector2()},pin:{value:new T.Vector2()},lit:{value:0},kept:{value:0},day:{value:1},path:{value:new T.Vector4()},hours:{value:[new T.Vector2(),new T.Vector2(),new T.Vector2()]}}
 const material=new T.ShaderMaterial({
  uniforms,vertexShader:`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 coord;
   uniform sampler2D plate;
   uniform vec2 end,pin;
   uniform float lit,kept,day,rod;
   uniform vec4 path;
   uniform vec2 hours[3];
   float imprint(vec2 s,vec2 tip,float width){
     float t=clamp(dot(s,tip)/max(dot(tip,tip),.000001),0.,1.);
     float d=length(s-tip*t);
     return 1.-smoothstep(width-.0025,width+.0025+.002*t,d);
   }
   void main(){
    vec2 p=vec2(coord.x-.5,.5-coord.y)*1.148;
    float radius=length(p);
    if(radius>.574)discard;
    vec3 base=texture2D(plate,coord).rgb*mix(vec3(.46,.56,.73),vec3(1.),day);
    base*=1.-.38*exp(-radius*39.);
    base*=1.-.27*smoothstep(.547,.574,radius);
    // For a shadow at (x,z) the vector back to the sun is (-x,h,-z).
    // Its projection on local celestial north is sin(declination). Evaluating
    // this signed equation avoids a second, spurious branch at winter solstice.
    float aa=max(.0007,fwidth(radius)*.51);
    if(path.w>.5){
     float hyp=length(vec3(p,rod));
     float residual=path.x*p.y+rod*path.y-path.z*hyp;
     vec2 slope=vec2(0.,path.x)-path.z*p/hyp;
     float dist=abs(residual)/max(.0001,length(slope));
     float track=1.-smoothstep(.0026-aa,.0026+aa,dist);
     float dotD=min(distance(p,hours[0]),min(distance(p,hours[1]),distance(p,hours[2])));
     float dots=1.-smoothstep(.009-aa,.009+aa,dotD);
     base=mix(base,vec3(.006,.197,.135),max(.67*track,.96*dots));
    }
    float dash=step(.27,fract(radius*27.));
    float tag=1.-smoothstep(.003,.005,abs(length(p-pin)-.012));
    base=mix(base,vec3(.014,.365,.51),kept*max(tag,dash*imprint(p,pin,.005)));
    // Two sleeves move at different rates. Match their silhouette to the
    // current extension instead of stretching a shadow of fixed width.
    float rise=rod*clamp(dot(p,end)/max(dot(end,end),.000001),0.,1.);
    float width=mix(.011,.0083,smoothstep(.078,.081,rise));
    width=mix(width,.0059,smoothstep(.032,.035,rise-.5*rod));
    width*=1.-.92*smoothstep(rod-.012,rod,rise);
    base=mix(base,vec3(.016,.028,.043),lit*.91*imprint(p,end,width));
    float toEnd=length(p-end);
    float inside=lit*step(length(end),.574);
    float cap=1.-smoothstep(.014-aa,.014+aa,toEnd);
    base=mix(base,vec3(.99,.94,.77),inside*(1.-smoothstep(.018-aa,.018+aa,toEnd)));
    base=mix(base,vec3(.93,.126,.012),inside*cap);
    gl_FragColor=vec4(base,1.);
    #include <colorspace_fragment>
   }`
 })
 return {material,tex,uniforms}
}

function line(group,color,dash=false){
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(2*3),3))
 const opt={color,transparent:true,opacity:.94,depthWrite:false,toneMapped:false}
 const mesh=new T.Line(geometry,dash?new T.LineDashedMaterial({...opt,dashSize:.023,gapSize:.011}):new T.LineBasicMaterial(opt))
 mesh.frustumCulled=false
 group.add(mesh)
 return (start,end)=>{
  const attr=geometry.attributes.position
  attr.setXYZ(0,start.x,start.y,start.z);attr.setXYZ(1,end.x,end.y,end.z);attr.needsUpdate=true
  if(dash){
   const dist=geometry.attributes.lineDistance
   if(dist){dist.setX(1,start.distanceTo(end));dist.needsUpdate=true}
   else mesh.computeLineDistances()
  }
 }
}
function guides(stand){
 const group=part(stand,0,face,0)
 const {material,uniforms:u,tex}=enamel()
 const disc=mount(group,new T.PlaneGeometry(1.148,1.148),material,0,.0002,0,false)
 disc.rotation.x=-pi/2
 const rays=part(group)
 const sun=mount(rays,new T.SphereGeometry(.027,26,20),new T.ShaderMaterial({
  vertexShader:`varying float edge;void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   edge=max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying float edge;void main(){
   gl_FragColor=vec4(mix(vec3(1.,.15,.012),vec3(1.,.86,.26),pow(edge,1.5)),1.);
   #include <colorspace_fragment>
  }`
 }),0,0,0,false)
 const glow=surface(128,128,(c,w)=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#fff6bd');grad.addColorStop(.265,'#ffd661f5');grad.addColorStop(.5,'#ffb7206c')
  grad.addColorStop(1,'#f4961500');c.fillStyle=grad;c.fillRect(0,0,w,w)
 })
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}))
 halo.scale.setScalar(.194);sun.add(halo)
 const incident=line(rays,0xe28618),project=line(rays,0xe39f3b,true)
 const tip=new T.Vector3(0,gnomonHeight,0),foot=new T.Vector3()
 const dots=new T.InstancedMesh(new T.SphereGeometry(.0049,7,5),new T.MeshBasicMaterial({color:0xf7b556,toneMapped:false}),81)
 dots.frustumCulled=false
 group.add(dots)
 const local=new T.Matrix4()
 let stamp=''
 function update(s){
  const d=s.dial
  const r=shadowAt(s.lat,s.season,d.minute,d.height)
  const p=d.pin
  const id=s.lat+'/'+s.season+'/'+d.height
  if(stamp!==id){
   stamp=id
   tip.y=d.height;u.rod.value=d.height
   const phi=s.lat*pi/180
   u.path.value.set(Math.cos(phi),Math.sin(phi),Math.sin(dates[s.season].tilt*pi/180),0)
   for(let i=0;i<3;i++){
    const at=shadowAt(s.lat,s.season,540+180*i,d.height)
    if(at.lit&&!at.beyond)u.hours.value[i].set(at.x,at.z)
    else u.hours.value[i].set(2,2)
   }
   const [a,b]=timeWindow(s)
   dots.count=0
   if(b>a)for(let j=0;j<=80;j++){
    const q=sunPoint(s.lat,s.season,a+(b-a)*j/80)
    const scale=j%10===0?1.6:1
    local.makeScale(scale,scale,scale).setPosition(q.east*sunReach,d.height+q.up*sunReach,-q.north*sunReach)
    dots.setMatrixAt(dots.count++,local)
   }
   dots.instanceMatrix.needsUpdate=true
  }
  u.path.value.w=d.trail?1:0
  u.lit.value=+r.lit
  u.day.value=r.lit?.74+.26*Math.sqrt(r.up):0
  u.end.value.set(r.x,r.z).clampLength(0,1)
  u.kept.value=p?1:0
  if(p)u.pin.value.set(p.x,p.z).clampLength(0,1)
  rays.visible=r.lit
  if(r.lit){
   sun.position.set(r.east*sunReach,d.height+r.up*sunReach,-r.north*sunReach)
   incident(sun.position,tip)
   // Stop the ray at the edge of the apparatus for very low elevations.
   project(tip,foot.set(-r.east,-r.up,r.north).multiplyScalar(Math.min(d.height/r.up,.624)).add(tip))
  }
 }
 return {group,update,dispose(){tex.dispose()}}
}

export function installGnomon(g,model){
 const stand=model.getObjectByName('SolarBench')
 g.add(stand);stand.position.fromArray(site)
 const parts=[]
 stand.traverse(p=>{if(p.isMesh)parts.push(p)})
 // The hall's architectural shadows stay separate from this light model.
 const shaft=stand.getObjectByName('Gnomon200'),sleeve=stand.getObjectByName('GnomonSleeve')
 for(const section of [shaft,sleeve,stand.getObjectByName('GnomonSocket')]){
  section.traverse(p=>{if(p.isMesh)p.castShadow=false})
 }
 const origin=shaft.position.y,middle=sleeve.position.y
 let guides3d
 return {
  parts,move(study){
   const on=study?.open&&study.dial.active
   if(!on&&!guides3d)return
   guides3d??=guides(stand)
   guides3d.group.visible=!!on
   if(on){
    const offset=study.dial.height-gnomonHeight
    shaft.position.y=origin+offset;sleeve.position.y=middle+offset*.5
    guides3d.update(study)
   }
  },
  dispose(){guides3d?.dispose()}
 }
}

import * as T from 'three'
import {pi,part,mount,surface} from '../kit.js'
import {coastalTexture} from './fjord.js'
import {installGnomon} from './gnomon-view.js'
import {gallerySigns} from './wayfinding.js'
import {monitorAt} from './stroll.js'
import {obliquity,toSun,observerNormal,withClock} from './solar.js'

export const cabinets=[
 ['earth','地球科学','地形与降雨','geo-22','#a9edc8'],
 ['life','生命科学','细胞与水分','bio-0','#bfe690'],
 ['power','动力工程','发动机剖面','physics-42','#ffcf76'],
 ['chem','化学研究','溶液与晶体','chem-31','#a5dcff']
]
function dashboard(title,subtitle,art,tint,near,id){
 // Match the backing panel's physical aspect. The smaller wings have their
 // own crop, so Chinese em squares and specimen photographs stay undistorted.
 const width=near?532:640
 return surface(width*1.5,480,c=>{
  const w=width,h=320
  c.scale(1.5,1.5)
  c.fillStyle='#092638';c.fillRect(0,0,w,h)
  if(art){
   const factor=Math.max(w/art.naturalWidth,h/art.naturalHeight)
   const x=art.naturalWidth*factor,y=art.naturalHeight*factor
   const focal=id==='power'?.753:id==='chem'?.689:.5
   c.drawImage(art,w*focal-x*.5,(h-y)*.5,x,y)
  }
  const grad=c.createLinearGradient(0,0,w,0)
  grad.addColorStop(0,'#081e30');grad.addColorStop(.28,'#082436')
  grad.addColorStop(near?.49:.41,'#092737eb')
  grad.addColorStop(near?.722:.8,'#09273924');grad.addColorStop(1,'#0a263001')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.fillStyle=tint;c.fillRect(36,43,61,8)
  c.font='600 25px Segoe UI';c.fillText('ORBIT     /     FIELD LAB',36,93)
  c.fillStyle='#fff';c.font='700 63px "Microsoft YaHei",sans-serif'
  c.fillText(title,32,178)
  c.fillStyle=tint;c.font='500 35px "Microsoft YaHei",sans-serif'
  c.fillText(subtitle+'   ↗',36,268)
 })
}
function consoles(g,model,plates,targets,blockers){
 const shared=model.getObjectByName('AtlasConsole')
 const plane=new T.PlaneGeometry(2.517,1.258)
 const frames=[]
 shared.removeFromParent();shared.position.set(0,0,0);shared.rotation.set(0,0,0);shared.updateMatrixWorld(true)
 for(const [j,[id,title,subtitle,,tint]]of cabinets.entries()){
  const {x,z,yaw,near}=monitorAt(id)
  const desk=part(g,x,3.49,z)
  if(near)desk.scale.x=.831
  desk.rotation.y=yaw
  desk.updateMatrix();frames.push(desk.matrix.clone())
  const panel=mount(desk,plane,new T.MeshBasicMaterial({map:dashboard(title,subtitle,plates[j],tint,near,id),toneMapped:false}),0,2.029,.001,false)
  panel.userData.destination=id
  targets.push(panel)
 }
 // Keep screen ray targets separate, and submit the four identical chassis
 // together. The mesh finish shader reads the instance transform as well.
 const transform=new T.Matrix4()
 shared.traverse(mesh=>{
  if(!mesh.isMesh)return
  const copies=new T.InstancedMesh(mesh.geometry,mesh.material,frames.length)
  for(const [i,frame] of frames.entries())copies.setMatrixAt(i,transform.multiplyMatrices(frame,mesh.matrixWorld))
  copies.castShadow=mesh.castShadow;copies.receiveShadow=mesh.receiveShadow
  copies.name='Gallery console / '+mesh.name
  copies.computeBoundingSphere();copies.matrixAutoUpdate=false;g.add(copies)
  blockers.push(copies)
 })
}

// A measured location is a point on the sphere, even when the bronze
// spindle is in front of it. Project that point with the real view offset,
// keeping the sight readable at the poles and hiding it on the far side.
function surveySight(globe){
 const screen=new T.Vector2(1/1280,1/720),target=new T.Vector3()
 const mark=mount(globe,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:false,toneMapped:false,
  uniforms:{observer:{value:target},stepNdc:{value:screen}},
  vertexShader:`
   varying vec2 disc;
   varying float visibleSide;
   uniform vec2 stepNdc;
   uniform vec3 observer;
   void main(){
    vec4 centre=modelViewMatrix*vec4(0.,0.,0.,1.);
    vec4 here=modelViewMatrix*vec4(observer*2.34,1.);
    visibleSide=smoothstep(.0,.045,dot(normalize(here.xyz-centre.xyz),normalize(-here.xyz)));
    disc=position.xy;
    vec4 clip=projectionMatrix*here;
    clip.xy+=disc*stepNdc*clip.w;
    gl_Position=clip;
   }`,
  fragmentShader:`
   varying vec2 disc;
   varying float visibleSide;
   void main(){
    float d=length(disc);
    float aa=max(.005,fwidth(d)*.68);
    vec3 navy=vec3(.005,.023,.050),gold=vec3(1.,.483,.032);
    vec3 ink=mix(gold,navy,smoothstep(.31-aa,.31+aa,d));
    ink=mix(ink,vec3(1.,.937,.713),smoothstep(.52-aa,.52+aa,d));
    ink=mix(ink,navy,smoothstep(.655-aa,.655+aa,d));
    float alpha=1.-smoothstep(.77-aa,.77+aa,d);
    gl_FragColor=vec4(ink,visibleSide*alpha);
    #include <colorspace_fragment>
   }`
 }),0,0,0,false)
 mark.name='Solar observation sight'
 mark.frustumCulled=mark.receiveShadow=mark.visible=false
 mark.renderOrder=80
 mark.onBeforeRender=(_render,_scene,camera)=>{
  const view=camera.view
  if(!view?.enabled)return
  const w=view.fullWidth,h=view.fullHeight
  const size=Math.min(40,Math.max(22,Math.min(w,h)*.036))
  screen.set(size/w,size/h)
 }
 let lastLat,lastMeridian
 return study=>{
  mark.visible=!!study?.open&&!study.dial.active&&Number.isFinite(study.meridian)
  if(!mark.visible||(lastLat===study.lat&&lastMeridian===study.meridian))return
  lastLat=study.lat;lastMeridian=study.meridian
  target.fromArray(observerNormal(lastLat,lastMeridian))
 }
}

function earthSurface(images){
 const day=images.planet?coastalTexture(images.planet):null
 const night=images.night?coastalTexture(images.night):null
 const clouds=images.clouds?coastalTexture(images.clouds):null
 const sun=new T.Vector3()
 const params={
  daylight:{value:day},afterdark:{value:night??day},weather:{value:clouds??day},sun:{value:sun},
  blowing:{value:0},study:{value:0},parallel:{value:0},grid:{value:0},blueHour:{value:0}
 }
 const material=new T.ShaderMaterial({
  defines:{WITH_LAND:day?1:0,WITH_NIGHT:night?1:0,WITH_CLOUDS:clouds?1:0},
  uniforms:params,
  vertexShader:`
   varying vec3 unit,eye,face;
   varying vec2 sampleAt;
   void main(){
    unit=normal; sampleAt=uv;
    vec4 p=modelViewMatrix*vec4(position,1.);
    eye=-p.xyz; face=normalMatrix*normal;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 unit,eye,face;
   varying vec2 sampleAt;
   uniform float blowing,study,parallel,grid,blueHour;
   uniform sampler2D daylight,afterdark,weather;
   uniform vec3 sun;
   void main(){
    vec3 n=normalize(unit);
    float mu=dot(n,sun);
    float limb=clamp(1.-dot(normalize(face),normalize(eye)),0.,1.);
    vec3 base=vec3(.017,.174,.402);
    #if WITH_LAND
     base=texture2D(daylight,sampleAt).rgb;
    #endif
    vec3 cities=vec3(.0);
    #if WITH_NIGHT
     cities=texture2D(afterdark,sampleAt).rgb;
    #endif
    float cloud=.0;
    #if WITH_CLOUDS
     cloud=texture2D(weather,vec2(fract(sampleAt.x-blowing),sampleAt.y)).r;
    #endif
    vec3 vapour=vec3(.97,.968,1.)*cloud;
    vec3 album=(base*.91+.062*vec3(.12,.5,1.)+.68*vapour)*(.55+.58*max(dot(normalize(face),normalize(vec3(-.61,.49,.78))),0.));
    album*=1.-.276*blueHour;
    album+=blueHour*cities*.443;
    vec3 day=(base*1.19+vapour*.81+vec3(.01,.023,.033))*(.41+.83*sqrt(max(0.,mu)));
    vec3 night=vec3(.005,.018,.045)+base*.107+vapour*.035+1.38*cities;
    float lit=smoothstep(-.044,.043,mu);
    vec3 sky=mix(night,day,lit);
    // Cyan coastal haze and a warm penumbra follow the terminator on the
    // sphere. No extra transparent disc, light or post-processing pass.
    float sea=smoothstep(.012,.087,base.b-max(base.g,base.r));
    float glow=exp(-abs(mu)*16.);
    sky+=vec3(.13,.055,.012)*glow*(.67+.33*limb);
    sky+=vec3(.026,.107,.24)*lit*sea*pow(1.-clamp(mu,0.,1.),1.35);
    album+=vec3(.012,.054,.119)*sea*(.3+.7*limb);
    vec3 pigment=mix(album,sky,study);
    pigment+=vec3(.058,.234,.408)*pow(limb,2.87);
    if(study>.5){
     float line=max(fwidth(n.y),.00064);
     float px=max(fwidth(mu),.001);
     float lat=abs(n.y-parallel);
     float equator=1.-smoothstep(line*.44,line*1.51,abs(n.y));
     float edge=1.-smoothstep(.311*px,px*1.49,abs(mu));
     float tropic=1.-smoothstep(.35*line,line*1.29,abs(abs(n.y)-.3977885));
     float circle=1.-smoothstep(.31*line,line*1.19,abs(abs(n.y)-.9174771));
     float strokes=step(.33,fract(sampleAt.x*69.));
     pigment=mix(pigment,vec3(.46,.83,.97),grid*min(1.,equator*.71+max(tropic,circle)*strokes*.7));
     pigment=mix(pigment,vec3(.90,.95,1.),edge*.62*grid);
     float band=1.-smoothstep(line*1.29,line*2.34,lat);
     pigment=mix(pigment,vec3(1.,.562,.098),band);
    }
    gl_FragColor=vec4(pigment,1.);
    #include <colorspace_fragment>
   }`
 })
 return {material,set(t,angle,study,dusk){
  params.blowing.value=(t*.00173)%1
  params.study.value=study?.open?1:0
  params.blueHour.value=dusk
  if(study?.open){
   const fixed=Number.isFinite(study.meridian)
   sun.fromArray(toSun(fixed?withClock(study.meridian,study.dial.minute):angle,study.season))
   params.parallel.value=Math.sin(study.lat*pi/180)
   params.grid.value=study.grid?1:0
  }
 },dispose(){day?.dispose();night?.dispose();clouds?.dispose()}}
}
export function meridianGallery(g,b,images){
 const directions=gallerySigns(g,b)
 const targets=[directions.panel]
 const model=images.atlas
 const dial=installGnomon(g,model)
 targets.push(...dial.parts)
 g.add(model);model.position.set(0,3.49,-.91)
 const blockers=[]
 consoles(g,model,images.plates,targets,blockers)
 // Only check the opaque metalwork on a potential navigation tap. Rotating
 // the globe or simply drawing a frame never walks this list.
 model.traverse(o=>{if(o.isMesh)blockers.push(o)})
 const label=surface(768,112,(c,w,h)=>{
  c.fillStyle='#102a3b';c.fillRect(0,0,w,h)
  c.fillStyle='#f9ddaa';c.font='600 58px "Segoe UI","Microsoft YaHei"';c.textAlign='center'
  c.fillText('地球仪   /   EARTH    23.44°',w/2,77,w-50)
 })
 b.plate(g,[0,4.082,1.278],[1.802,.253],label,null,true)
 const axis=part(g,0,7.095,-.91)
 axis.rotation.z=-obliquity*pi/180
 const finish=earthSurface(images)
 const globe=mount(axis,new T.SphereGeometry(2.34,96,64),finish.material,0,0,0,false)
 globe.receiveShadow=false;targets.push(globe)
 const locate=surveySight(globe)
 const rim=mount(axis,new T.SphereGeometry(2.387,74,44),new T.ShaderMaterial({
  side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying float edge;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    edge=clamp(-dot(normalize(normalMatrix*normal),normalize(-v.xyz)),0.,1.);
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`varying float edge;void main(){
   gl_FragColor=vec4(vec3(.047,.295,.622),smoothstep(.01,.206,edge)*.574);
   #include <colorspace_fragment>
  }`
 }),0,0,0,false)
 let before=0,angle=-1.36
 rim.renderOrder=5
 return {dispose(){finish.dispose();dial.dispose()},
  pick(ray){
   const h=ray.intersectObjects(targets,false)[0]
   if(h&&dial.parts.includes(h.object))return {bench:true}
   if(h?.object===globe){
    // The axial tilt is in the parent. Undo the full world transform.
    const n=globe.worldToLocal(h.point).normalize()
    return {latitude:Math.round(Math.asin(n.y)*180/pi),meridian:Math.atan2(n.z,n.x),angle:globe.rotation.y}
   }
   const target=h?{id:h.object===directions.panel?directions.center(h.faceIndex):h.object.userData.destination,distance:h.distance}:directions.frame(ray)
   if(!target)return null
   if(ray.intersectObjects(blockers,false)[0]?.distance<target.distance-.002)return null
   return {center:target.id}
  },
  move(t,spin,study,dusk){
   dial.move(study)
   if(!study?.open||!Number.isFinite(study.meridian))angle+=(t-before)*.083
   before=t
   globe.rotation.y=spin+angle
   if(study)study.spinAngle=globe.rotation.y
   locate(study)
   finish.set(t,globe.rotation.y,study,dusk)
  }}
}

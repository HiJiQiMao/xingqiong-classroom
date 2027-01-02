import * as T from 'three'
import {bottleAxes,midY} from './bottles.js'
import {clamp} from './plan.js'

// Local coordinate frame of one selected cylinder in the wet camera. A
// narrow inspection window only cuts the side facing the camera. Projected
// positions are also used for tap-to-select on the actual moving rosette.
export const sectionGLSL=`
 uniform vec4 tube;
 uniform vec3 pole,side;
 float sliceEdge(vec3 p){
  vec3 offset=p-tube.xyz;
  float y=abs(dot(offset,pole));
  vec3 radial=offset-dot(offset,pole)*pole;
  float radius=length(radial);
  float front=dot(radial,side);
  float cut=front-.039;
  if(y<.5&&radius<.15&&cut>0.)discard;
  // Cut a short arc of the safety hoops in section mode only. This keeps
  // the moving valve faces visible at both ends even at a grazing angle.
  if(y>.394&&y<.762&&front>.118&&length(radial-side*front)<.166)discard;
  return (1.-smoothstep(.0003,.004,abs(cut)))*step(y,.498)*step(radius,.15);
 }`
export function samplingWindow(scene,shared,sensor,x0,z0){
 const center=new T.Vector3(),pole=new T.Vector3(),side=new T.Vector3()
 const probe=new T.Vector4(),ring=new T.Vector3(),matrix=new T.Matrix4()
 const previous=new T.Vector3(),point=new T.Vector3(),ray=new T.Raycaster(),cursor=new T.Vector2(),arm=new T.Line3()
 const hit=new T.Vector3(),nearest=new T.Vector3(),unit=new T.Vector3(0,1,0)
 let camera
 shared.tube={value:probe};shared.pole={value:pole};shared.side={value:side}
 const flow={value:0},amount={value:0},sealed={value:0}
 // A schematic trace of exchange, with a frozen water column after closure.
 // It stays inside the true bore. The stripe is not a calibrated flow meter.
 const liquid=new T.Mesh(new T.CylinderGeometry(.082,.082,1,32,1,false),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{flow,amount,sealed},
  vertexShader:`
    varying vec3 local,normalW,world;
    void main(){
      local=position;
      normalW=mat3(modelMatrix)*normal;
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
  fragmentShader:`
    uniform float flow,amount,sealed;
    varying vec3 local,normalW,world;
    void main(){
      vec3 view=normalize(cameraPosition-world);
      vec3 normal=normalize(normalW);
      float rim=1.-max(0.,dot(normal,view));
      float v=local.y+.5;
      if(v>amount)discard;
      float top=1.-smoothstep(.0,.012,abs(v-amount));
      float a=atan(local.z,local.x);
      vec2 cell=vec2((a+3.14159265)*2.546479,16.*v);
      float lane=fract(sin(floor(cell.x)*311.24)*621.92);
      cell.y+=lane*4.+(flow*(.6+lane*.4));
      vec2 g=fract(cell)-.5;
      float sparkle=(1.-smoothstep(.035,.17,length(g*vec2(1.,1.6))))*smoothstep(.18,.96,lane);
      vec3 bounce=reflect(-view,normal);
      vec3 ray=refract(-view,normal,.75);
      float ripples=.5+.5*sin(a*8.2+v*23.+.45*sin(67.*v+.41*flow)+.24*flow);
      float edge=pow(1.-abs(ray.y),3.);
      float lid=smoothstep(.0,.082,min(v,1.-v));
      float highlight=exp(-abs(bounce.x+.58+.02*ripples)*17.)*.43+
                     exp(-abs(bounce.x-.74)*48.)*.23;
      vec3 water=mix(vec3(.006,.112,.218),vec3(.006,.221,.22),sealed);
      water*=.63+.26*ripples+.19*edge;
      water+=vec3(.019,.091,.12)*(.7+sin(a*6.+.8*ray.y)*.59);
      water*=.43+.57*lid;
      water+=vec3(.63,.86,.92)*(highlight+.66*rim*rim+sparkle*.74+.37*top);
      gl_FragColor=vec4(water,min(.98,.85+.17*rim+sparkle*.36));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 }))
 liquid.renderOrder=3
 liquid.visible=false;scene.add(liquid)
 function fromAxis(out,axis,y){
  out.set(axis.x,y,axis.z).applyMatrix4(matrix)
  return out
 }
 function update(cam,aim,rack,clock,w,h,bias,rise){
  camera=cam
  matrix.copy(sensor.matrixWorld)
  matrix.elements[12]-=x0;matrix.elements[14]-=z0
  const axis=bottleAxes[rack.index]
  fromAxis(center,axis,midY)
  probe.set(center.x,center.y,center.z,0)
  liquid.visible=false
  if(rack.dolly===0||rack.center<.14)return false
  previous.copy(cam.position)
  const travel=rack.dolly*T.MathUtils.smoothstep(rack.center,.14,.64)
  pole.set(0,1,0).transformDirection(matrix)
  side.set(axis.x,0,axis.z).transformDirection(matrix)
  const fixed=Math.abs(rack.focus-rack.turn)<.025
  const yaw=rack.lens.yaw
  // Aim along the fixed working side of the instrument while it indexes.
  const face=rack.focus*Math.PI/4
  ring.set(Math.sin(face),0,-Math.cos(face)).transformDirection(matrix)
  point.set(.371*Math.sin(face),midY,-.371*Math.cos(face)).applyMatrix4(matrix)
  if(fixed)point.copy(center)
  point.y=Math.min(point.y,-.36)
  const dist=1.76/rack.lens.zoom,pitch=rack.lens.pitch
  ring.applyAxisAngle(pole,yaw)
  cam.position.copy(point).addScaledVector(ring,Math.cos(pitch)*dist).addScaledVector(pole,Math.sin(pitch)*dist)
  cam.position.y=clamp(cam.position.y,-3.65,-.249)
  cam.position.lerp(previous,1-travel)
  point.lerp(aim,1-travel)
  const available=Math.max(120,h-2*rise-(rise?119:h<510?106:30))
  const shape=Math.max(1,.84*available/Math.max(175,w-2*bias))
  const macroFov=clamp(2*Math.atan(.498*shape*h/available)*180/Math.PI,39,128)
  cam.fov+=(macroFov-cam.fov)*travel
  cam.setViewOffset(w,h,bias,rise,w,h)
  cam.lookAt(point);cam.updateMatrixWorld()
  if(fixed&&rack.open&&rack.cut&&travel>.84){
   probe.w=1
   liquid.visible=true
   liquid.position.copy(center)
   liquid.quaternion.setFromUnitVectors(unit,pole)
   sealed.value=rack.closing[rack.index]
   amount.value=rack.stored[rack.index]?1:clamp(rack.center+.5)
   if(sealed.value<1)flow.value=(clock*1.84)%1024
  }
  return true
 }
 function pick(x,y){
  if(!camera)return -1
  ray.setFromCamera(cursor.set(x*2-1,1-y*2),camera)
  let best=Infinity,id=-1
  for(let i=0;i<8;i++){
   fromAxis(arm.start,bottleAxes[i],midY-.524)
   fromAxis(arm.end,bottleAxes[i],midY+.524)
   const d=ray.ray.distanceSqToSegment(arm.start,arm.end,hit,nearest)
   const length=ray.ray.origin.distanceToSquared(hit)
   if(d<.135**2&&length<best){best=length;id=i}
  }
  return id
 }
 return {update,pick}
}

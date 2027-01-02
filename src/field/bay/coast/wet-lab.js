import * as T from 'three'
import {mount,part,pi} from '../kit.js'

// A free surface and a wall share a radius and edge height; a revolved
// parabolic profile depresses the centre without changing liquid volume.
// This is a visible mixing comparison, not a quantitative CFD solver.
const end=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const liquid=`
 uniform vec3 tint;
 uniform float spin,drive,dusk;
 varying vec3 wp,nl,local;
 void main(){
  vec3 eye=normalize(cameraPosition-wp);
  vec3 nn=normalize(nl);
  float rim=pow(1.-abs(dot(eye,nn)),2.1);
  float phi=atan(local.z,local.x);
  float sweep=sin(13.*phi+9.*local.y-2.93*spin)+.51*sin(23.*phi+16.*local.y-3.1*spin);
  float stream=.5+.5*sin(2.7*sweep+17.*local.y+4.*phi-2.6*spin);
  float sheen=pow(max(0.,dot(reflect(-eye,nn),normalize(vec3(.69,.31,.65)))),64.);
  float edge=1.-smoothstep(.0,.059,abs(local.y-1.876-drive*.173));
  vec3 rgb=tint*(.86+.26*stream+.63*rim+.07*sweep);
  rgb+=vec3(.66,.879,1.)*(.25*rim+.72*edge+1.3*sheen);
  gl_FragColor=vec4(rgb*(1.-.36*dusk),.39+.268*rim+.18*edge);
`+end
const surface=`
 uniform float spin,drive;
 varying vec3 wp,nl,local;
 void main(){
  vec3 p=position;
  float k=length(p.xz)/.664;
  float d=(k*k-.5)*drive*.346;
  float a=atan(p.z,p.x+.00001);
  float ripple=drive*k*.029*sin(3.*a+spin*2.16+.64*sin(spin+k*4.));
  vec3 n=normal;
  #ifndef VESSEL_SHELL
  if(p.y>1.76){
   p.y+=d+ripple;
   if(n.y>.1)n=normalize(vec3(-p.x*1.57*drive,1.,-p.z*1.57*drive));
  }
  #endif
  vec4 world=modelMatrix*vec4(p,1.);
  local=p;nl=mat3(modelMatrix)*n;
  wp=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
function tank(parent,u){
 const body=new T.CylinderGeometry(.664,.664,1.238,52,1,true)
 body.translate(0,1.257,0)
 const liquidMat=new T.ShaderMaterial({uniforms:u,vertexShader:surface,fragmentShader:liquid,
  transparent:true,depthWrite:false,side:T.DoubleSide})
 liquidMat.forceSinglePass=true
 const water=mount(parent,body,liquidMat,0,0,0,false)
 water.renderOrder=3
 const lid=new T.RingGeometry(.001,.664,56,12)
 lid.rotateX(-pi/2);lid.translate(0,1.876,0)
 mount(parent,lid,liquidMat,0,0,0,false).renderOrder=3
 const optics=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:u,
  vertexShader:surface,
  fragmentShader:`
   uniform float dusk;
   varying vec3 wp,nl,local;
   void main(){
    vec3 d=normalize(cameraPosition-wp);
    vec3 n=normalize(nl);
    vec3 b=reflect(-d,n);
    float glancing=pow(1.-abs(dot(d,n)),2.12);
    float lamps=pow(abs(b.x*.944+b.z*.33),57.)+.67*pow(abs(b.z*.73-b.x*.682),193.);
    float hood=max(0.,n.y);
    float h=.8+sin(local.y*6.)*.093;
    gl_FragColor=vec4(vec3(.79,.951,1.)*(.64+h*lamps+.3*glancing),.052+.32*lamps+.43*glancing+.036*hood);
   `+end
 })
 const window=new T.CylinderGeometry(.702,.702,1.697,48,1,true)
 window.translate(0,1.468,0)
 // Unlike the liquid surface the glass has a fixed height.
 optics.defines={VESSEL_SHELL:1}
 mount(parent,window,optics,0,0,0,false).renderOrder=4
 const bubbles=new T.BufferGeometry(),samples=[]
 for(let i=0;i<248;i++)samples.push((i*.79132)%1,(i*.16991)%1,(i*.38457)%1)
 bubbles.setAttribute('position',new T.Float32BufferAttribute(samples,3))
 bubbles.boundingSphere=new T.Sphere(new T.Vector3(0,1.47,0),1.72)
 const points=new T.Points(bubbles,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float spin,drive;
   varying float alpha;
   void main(){
    float y=fract(position.y+abs(spin)*(.043+.072*position.z));
    float a=position.x*6.283-spin*(.4+.27*position.x)-y*4.1;
    float r=.128+(.382+.129*sin(y*4.+position.y))*position.z;
    vec3 p=vec3(cos(a)*r,.693+y*(1.14+drive*(r*r-.22)*.71),sin(a)*r);
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_PointSize=clamp((12.+16.*position.x)/max(1.,-eye.z),1.,8.);
    gl_Position=projectionMatrix*eye;
    alpha=(.46+.48*drive)*smoothstep(0.,.083,y)*(1.-smoothstep(.89,1.,y));
   }`,
  fragmentShader:`
   varying float alpha;
   void main(){
    vec2 center=gl_PointCoord-.5;
    float r=length(center);
    float glint=1.-smoothstep(.017,.211,length(center+vec2(.12,.15)));
    gl_FragColor=vec4(vec3(.752,.984,1.)+.7*glint,alpha*(1.-smoothstep(.37,.5,r))*(.3+.68*smoothstep(.11,.33,r)+glint));
   `+end
 }))
 points.renderOrder=2
 parent.add(points)
}

export function wetLab(g,model,env){
 const tanks=[]
 for(const i of [0,1]){
  const uniforms={tint:{value:new T.Color(i?0xffad4b:0x04d7e9)},dusk:env.dusk,drive:{value:0},spin:{value:0}}
  const holder=part(g,i?1.638:-1.638)
  tank(holder,uniforms)
  tanks.push({uniforms,rotor:model.getObjectByName(i?'MixerB':'MixerA')})
 }
 return watch=>{
  for(let i=0;i<2;i++){
   const {uniforms:u,rotor}=tanks[i]
   rotor.rotation.y=u.spin.value=i?watch.stirAngle:-watch.t*1.25
   u.drive.value=i?watch.mix:.083
  }
 }
}

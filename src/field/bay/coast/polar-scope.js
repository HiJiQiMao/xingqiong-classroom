import * as T from 'three'
import {mount} from '../kit.js'
import {clamp} from './plan.js'

// The reference grain is centred on the spindle. Fine grain boundaries,
// inclusions, twin lamellae and extinction follow the rotating section.
// Filter axes and reticle are fixed in laboratory space.
const optics=`
uniform float rotation,analyzer,reticle;
varying vec2 position2;
vec2 rand2(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.xx+p3.yz)*p3.zy);
}
float soft(vec2 p){
 vec2 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(rand2(cell).x,rand2(cell+vec2(1.,0.)).x,f.x),
   mix(rand2(cell+vec2(0.,1.)).x,rand2(cell+1.).x,f.x),f.y);
}
void main(){
 vec2 st=position2;
 float r=length(st);
 float cs=cos(rotation),sn=sin(rotation);
 vec2 p=mat2(cs,sn,-sn,cs)*st;
 vec2 q=p*vec2(3.84,4.58);
 float grainScale=max(length(dFdx(q)),length(dFdy(q)));
 float zoomed=1.-smoothstep(.016,.063,grainScale);
 float wood=soft(q*4.7+2.);
 float fuzz=soft(q*16.79+51.2);
 float fleck=mix(.5,soft(q*37.4+2.),.28+.72*zoomed);
 float m=soft(q*1.73+.47);
 q+=vec2(.21*(m-.5)+.047*(fuzz-.5),.23*(wood-.5)+.025*(fleck-.5));
 q.x+=.127*sin(q.y*3.3+2.6*m)-.117;
 q.y+=.134*sin(q.x*2.3+1.56*wood)-.101;
 vec2 base=floor(q+.5),best=vec2(0.),offset=vec2(0.);
 float a=8.,b=8.;
 for(int y=-1;y<=1;y++){
  for(int x=-1;x<=1;x++){
   vec2 slot=base+vec2(float(x),float(y));
   vec2 jitter=rand2(slot+31.137)-.5;
   vec2 diff=q-slot-jitter*.714*step(.5,dot(slot,slot));
   float d=dot(diff,diff);
   if(d<a){b=a;a=d;best=slot;offset=diff;}
   else if(d<b)b=d;
  }
 }
 float mainGrain=1.-step(.5,dot(best,best));
 vec2 gr=rand2(best+3.941);
 float edge=max(.0,sqrt(b)-sqrt(a));
 float grain=gr.x*3.14159265*(1.-mainGrain);
 vec2 axis=vec2(cos(grain),sin(grain));
 float along=dot(offset,axis)+.019*(wood-.5)+.009*(fuzz-.5);
 float component=along*6.14+sin(along*12.)*.066;
 float stripes=.5+.5*sin(6.2831853*component);
 float fade=1.-smoothstep(.23,.54,6.14*grainScale);
 float lamella=step(.58,gr.y)*(1.-mainGrain)*mix(.43,smoothstep(.32,.72,stripes),fade);
 float streak=zoomed*max(0.,1.-abs(fract(37.*along+.15*fuzz)-.5)*4.);
 float direction=grain+.35*lamella;
 float strength=sin(2.*(rotation+direction));
 float contrast=strength*strength;
 float path=mix(215.+999.*gr.y,381.,mainGrain);
 float shift=(fuzz-.5)*17.+(m-.5)*124.+(wood-.5)*41.+(fleck-.5)*7.;
 path+=mix(shift+39.*lamella-13.*streak,shift*.27,mainGrain);
 vec3 spectral=sin(3.14159265*path/vec3(639.,530.,458.));
 vec3 tint=vec3(.061)+spectral*spectral*1.08;
 tint=mix(tint,tint*vec3(.732,1.06,1.11),.56);
 vec3 plain=mix(vec3(.55,.62,.65),vec3(1.,.881,.756),gr.x);
 plain*=.52+.23*gr.y+.12*fuzz+.084*wood-.041*streak+.031*lamella;
 vec3 rgb=mix(plain,tint*contrast+vec3(.0008,.0015,.0027),analyzer);
 float width=max(.009,min(.033,fwidth(edge)*.76));
 float seam=smoothstep(.001,width+.004,edge);
 float chip=smoothstep(.842,.995,fleck)*smoothstep(.48,.77,wood);
 float crack=1.-smoothstep(.0,.008,abs(sin(7.46*along-2.8*offset.y+.19*wood+.11*fuzz)));
 rgb*=.924+.092*fleck-.31*chip-.36*crack;
 rgb*=.154+.846*seam;
 rgb*=1.-.59*smoothstep(.798,1.,r);
 rgb+=vec3(.019,.022,.03)*(1.-seam)*(.69+.4*fuzz);
 float pen=clamp(fwidth(st.x)*.69,.0022,.009);
 vec2 crosshair=abs(st);
 float s=1.-smoothstep(.0009,pen+.0015,min(crosshair.x,crosshair.y));
 float bull=1.-smoothstep(.0005,pen+.0012,abs(r-.085));
 float mark=max(s*smoothstep(.052,.062,r),bull);
 float glow=1.-smoothstep(.003,.003+2.14*pen,min(crosshair.x,crosshair.y));
 rgb*=1.-.461*glow*reticle*smoothstep(.054,.063,r);
 rgb=mix(rgb,vec3(.97,.976,.779),.814*reticle*mark);
 gl_FragColor=vec4(rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function polarScope(parent,stage){
 stage.removeFromParent()
 parent.add(stage)
 stage.position.set(0,0,0)
 stage.visible=false
 const spindle=stage.getObjectByName('SpecimenDrum')
 const uniforms={rotation:{value:0},analyzer:{value:1},reticle:{value:1}}
 const field=mount(stage,new T.CircleGeometry(.237,128),new T.ShaderMaterial({
  uniforms,
  vertexShader:`varying vec2 position2;
  void main(){
   position2=vec2(position.x,-position.y)/.237;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:optics
 }),0,.219,0,false)
 field.rotation.x=-Math.PI/2
 const plane=new T.Plane(new T.Vector3(0,1,0),-.233)
 const hit=new T.Vector3(),mp=new T.Vector2(),caster=new T.Raycaster()
 let activeView
 function pose(s,camera,point,w,h,bias,rise){
  const portrait=rise>0
  const availW=Math.max(150,w-bias*2-(portrait?15:89))
  const availH=Math.max(108,h-rise*2-(portrait?118:h<526?112:151))
  const d=1.88/s.polarZoom
  const elevation=s.polarTop?1.569:1.105
  point.set(0,.2,0)
  camera.position.set(0,.2+d*Math.sin(elevation),d*Math.cos(elevation))
  const field=.527*Math.max(h/availH,h/availW*1.135)
  camera.fov=clamp(2*Math.atan(field/1.88)*180/Math.PI,14,118)
  camera.setViewOffset(w,h,bias,rise,w,h)
  camera.lookAt(point);camera.updateMatrixWorld()
  activeView={camera,w,h}
 }
 function where(x,y){
  if(!activeView)return
  const {camera,w,h}=activeView
  caster.setFromCamera(mp.set(x/w*2-1,1-2*y/h),camera)
  if(!caster.ray.intersectPlane(plane,hit)||Math.hypot(hit.x,hit.z)<.025)return
  return Math.atan2(hit.x,hit.z)
 }
 function pick(){
  return {key:'spinStage',angleAt:where}
 }
 function paint(s){
  stage.visible=s.polarStage
  if(!s.polarStage)return
  const theta=s.polarAngle*Math.PI/180
  spindle.rotation.y=theta
  uniforms.rotation.value=theta
  uniforms.analyzer.value=Number(s.analyzer)
  uniforms.reticle.value=Number(s.reticle)
 }
 return {pose,pick,paint}
}

import * as T from 'three'
import {V,mount,freeWorld} from '../kit.js'
import {rand} from '../../state.js'
import {sightLine,clamp,moonTarget} from './plan.js'
import {lunarView} from './lunar.js'

// A teaching sky, not an ephemeris. The sightline uses the two axes of the
// physical mount. Only the Moon's apparent size is enlarged for projection.
export function eyepiece(renderer,satellite){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(20,1,.08,220)
 const center=V(),projection=V(),light=V(),axis=V()
 const ink=new T.Color(.0011,.0027,.0071)
 scene.background=ink
 const st=sightLine(moonTarget.altitude,moonTarget.azimuth)
 const front=V(-st.x,-st.y,-st.z),right=V(0,1,0).cross(front).normalize(),up=V().crossVectors(front,right)
 center.copy(front).multiplyScalar(-100)
 const map=new T.Texture(satellite)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true
 const moon=mount(scene,new T.SphereGeometry(5,144,96),new T.ShaderMaterial({
  uniforms:{albedo:{value:map},sun:{value:light}},
  vertexShader:`
   varying vec2 coord;
   varying vec3 n,eye;
   void main(){
    coord=uv;
    n=mat3(modelMatrix)*normal;
    vec4 p=modelMatrix*vec4(position,1.);
    eye=cameraPosition-p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D albedo;
   uniform vec3 sun;
   varying vec2 coord;
   varying vec3 n,eye;
   void main(){
    vec3 normal=normalize(n);
    float mu=max(.02,dot(normal,normalize(eye)));
    float mu0=dot(normal,sun);
    float lit=clamp(mu0,.0,1.);
    float terminator=smoothstep(-.012,.011,mu0);
    // A diffuse / Lommel-Seeliger blend retains the broad maria near the limb.
    float scatter=.29*lit+1.39*lit/(lit+mu);
    vec3 soil=texture2D(albedo,coord).rgb;
    // Restrained local contrast on fine albedo features. Reduce it at
    // the edge and in the shadow so it cannot invent a luminous rim.
    vec3 low=texture2D(albedo,coord,1.25).rgb;
    soil=max(vec3(.0),soil+(soil-low)*.53*smoothstep(.09,.46,mu)*smoothstep(.015,.14,lit));
    vec3 sunlit=vec3(1.058,1.016,.944)*scatter*1.85;
    vec3 earthshine=vec3(.046,.074,.118)*(.46+.54*mu);
    vec3 radiance=pow(max(soil,vec3(.001)),vec3(1.21))*mix(earthshine,sunlit,terminator);
    gl_FragColor=vec4(radiance,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }),center.x,center.y,center.z,false)
 moon.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(front,up,right.clone().negate()))
 const points=[],brightness=[]
 // Seed an unlabelled background in a volume beyond the lunar sphere.
 for(let i=0;i<2647;i++){
  const a=sightLine(10+50*rand(i+.71),96*rand(i*1.161+.84)-48)
  points.push(162*a.x,162*a.y,162*a.z)
  brightness.push(.129+.837*Math.pow(rand(i*1.772+1.18),3))
 }
 const sky=new T.BufferGeometry()
 sky.setAttribute('position',new T.Float32BufferAttribute(points,3))
 sky.setAttribute('strength',new T.Float32BufferAttribute(brightness,1))
 const stars=new T.Points(sky,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
   attribute float strength;
   varying float weight;
   void main(){
    weight=strength;
    gl_PointSize=1.38+strength*1.91;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying float weight;
   void main(){
    float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.82,.89,1.,weight*(1.-smoothstep(.07,.493,d)));
   }`
 }))
 scene.add(stars)
 const frame=new T.Vector4(),arrow=new T.Vector2()
 const mask=mount(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{frame:{value:frame},course:{value:arrow}},
  transparent:true,depthWrite:false,depthTest:false,
  vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   uniform vec4 frame;
   uniform vec2 course;
   varying vec2 coord;
   void main(){
    vec2 p=(coord-frame.xy)*frame.zw;
    float d=length(p),aa=max(fwidth(d),.0011);
    vec3 ice=vec3(.52,.84,.97),amber=vec3(1.,.74,.31);
    float outside=smoothstep(.996,1.004,d);
    float shell=exp(-abs(d-1.019)*21.);
    vec3 col=vec3(.016,.044,.084)+vec3(.062,.098,.115)*shell;
    float opacity=max(outside,.4*smoothstep(.74,1.,d));
    float ring=1.-smoothstep(.0,.008+aa,abs(d-.995));
    col+=ice*ring*.62;opacity=max(opacity,ring*.83);
    float az=atan(p.y,p.x);
    float tick=1.-smoothstep(.003,.003+aa,abs(sin(az*36.))/36.);
    float longTick=step(.996,cos(az*12.));
    float strength=tick*smoothstep(.931-longTick*.054,.938-longTick*.054,d)*(1.-smoothstep(.965,.973,d));
    float crosshair=(1.-smoothstep(.0007,.0007+aa,min(abs(p.x),abs(p.y))))*smoothstep(.065,.076,d)*(1.-smoothstep(.19,.241,d));
    crosshair+=1.-smoothstep(.0006,.0006+aa,abs(d-.051));
    float g=max(strength*.694,crosshair*.857);
    col=mix(col,ice,step(.001,g));opacity=max(opacity,g);
    if(length(course)>.74){
     vec2 dir=normalize(course);
     float u=dot(p,dir),v=abs(dot(p,vec2(dir.y,-dir.x)));
     float mark=smoothstep(.813,.829,u)*(1.-smoothstep(.0,aa,v+.53*(u-.921)));
     col=mix(col,amber,mark);opacity=max(opacity,mark);
    }
    gl_FragColor=vec4(col,opacity);
   }`
 }),0,0,0,false)
 mask.frustumCulled=false;mask.renderOrder=100
 function draw({scope,w,h,bias,vertical}){
  const {altitude,azimuth,degrees,zoom}=scope
  const dir=sightLine(altitude,azimuth)
  cam.lookAt(axis.set(dir.x,dir.y,dir.z))
  const usable=vertical?Math.max(110,h-2*vertical-119):h
  const r=Math.max(52,Math.min((w-2*bias)*.437,usable*(vertical?.467:.388)))
  cam.fov=clamp(2*Math.atan(.164*h/(2*r*zoom))*180/Math.PI,3.9,72)
  cam.setViewOffset(w,h,bias,vertical,w,h)
  cam.updateMatrixWorld()
  projection.copy(center).project(cam)
  frame.set(.5-bias/w,.5+vertical/h,w/r,h/r)
  arrow.set((projection.x*w*.5+bias)/r,(projection.y*h*.5-vertical)/r)
  const a=lunarView(degrees).lightAngle
  light.copy(front).multiplyScalar(Math.cos(a)).addScaledVector(right,Math.sin(a)).normalize()
  renderer.shadowMap.enabled=false
  renderer.render(scene,cam)
 }
 return {draw,dispose(){map.dispose();freeWorld(scene)}}
}

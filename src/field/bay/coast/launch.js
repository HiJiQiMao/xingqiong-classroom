import * as T from 'three'
import {launchPose} from './tidewatch.js'

// A single GPU draw gives spray a ballistic arc on both sides of the bow.
// It stays local to the spray rails, separate from the world-space wake.
function spray(parent,env){
 const seeds=new Float32Array(3*324)
 for(let i=0;i<324;i++)seeds.set([(i%2?1:-1)*(.07+(i*.618034)%1),(i*.3795)%1,(i*.2179)%1],i*3)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(seeds,3))
 g.boundingSphere=new T.Sphere(new T.Vector3(0,.5,1),5)
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{t:env.t,dusk:env.dusk,sky:env.sky},
  vertexShader:`
   uniform float t;
   uniform vec4 sky;
   varying float alpha;
   void main(){
    float u=fract(position.z+t*(1.18+.84*abs(position.x)));
    float start=2.98-2.71*position.y*position.y;
    float side=sign(position.x);
    float dx=.74+.336*(3.-start)+u*(.63+1.17*abs(position.x));
    float dy=(.36+.39*sky.z)*4.*u*(1.-u)*(.14+.86*abs(position.x));
    vec3 p=vec3(side*dx,.099+dy-.19*u,start-3.7*u);
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp((128.+116.*position.y)*(1.-.47*u)/max(1.,-eye.z),1.,14.);
    alpha=(.29+.6*abs(position.x))*(1.-u*u);
   }`,
  fragmentShader:`
   uniform float dusk;
   varying float alpha;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(mix(vec3(.81,.963,1.),vec3(.128,.25,.39),dusk),alpha*(1.-smoothstep(.05,.5,r)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const fx=new T.Points(g,m)
 parent.add(fx)
 return fx
}
export function surveyLaunch(scene,boat,env){
 const radar=boat.getObjectByName('SurveyScanner')
 boat.userData.moving=true
 // The shadow map belongs to stationary architecture. Contact darkening
 // and the wake follow the hull in the sea shader, even on low tier GPUs.
 boat.traverse(o=>{if(o.isMesh)o.castShadow=false})
 const drops=spray(boat,env)
 scene.add(boat)
 return {drops,move(w,level){
  const a=launchPose(w)
  boat.position.set(a.x,a.y,a.z)
  boat.rotation.set(a.pitch,a.yaw,a.roll,'YXZ')
  radar.rotation.y=w.t*2.42
  drops.geometry.setDrawRange(0,level===0?104:level===1?198:324)
  env.vessel.value.set(a.x,a.z,w.launch.dx,w.launch.dz)
 }}
}

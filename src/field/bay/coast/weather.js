import * as T from 'three'
import {part} from '../kit.js'
import {centers} from './plan.js'

const hash=i=>((i+.381)*.6180339887498949)%1
const pixels=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`

// Recycle a volume of world-space flakes around the observer. Unlike a
// camera filter they pass behind blades, rails and the cabin. The projected
// velocity, not a fixed screen diagonal, determines their short streaks.
function flurry(parent,env){
 const g=new T.BufferGeometry()
 const flakes=12648,positions=new Float32Array(flakes*3),tags=new Float32Array(flakes*2)
 let seed=71573
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<flakes;i++){
  positions.set([random(),random(),random()],i*3)
  tags.set([i%3,random()],i*2)
 }
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 g.setAttribute('tag',new T.BufferAttribute(tags,2))
 const uniforms={t:env.t,air:env.air,sky:env.sky,dusk:env.dusk,squall:{value:0},pixel:{value:1}}
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:`
   attribute vec2 tag;
   uniform vec2 air;
   uniform vec4 sky;
   uniform float t,squall,pixel;
   varying vec2 axis;
   varying float alpha,longSide;
   void main(){
    float size=tag.x<.5?21.:(tag.x<1.5?52.:121.);
    float rate=.23+.12*tag.y;
    vec3 fall=vec3(air.x*rate,-t*(1.32+1.19*position.y),air.y*rate);
    float flutter=t*1.741+position.x*57.6+position.z*size;
    fall.x+=.25*cos(flutter);
    fall.z+=.36*sin(.74*flutter);
    vec3 local=(fract(position+(fall-cameraPosition)/size+.5)-.5)*size;
    vec3 p=cameraPosition+local;
    vec4 mv=viewMatrix*vec4(p,1.);
    float r=length(local)/size;
    float d=-mv.z;
    float visibility=smoothstep(.016,.195,r)*(1.-smoothstep(.405,.518,r));
    vec2 velocity=(viewMatrix*vec4(vec3(sky.x*3.47,-2.24,sky.y*3.47),0.)).xy;
    axis=normalize(vec2(velocity.x,-velocity.y)+vec2(.001));
    longSide=1.21+clamp(9./max(1.,d),.0,2.04);
    alpha=visibility*(.69+.4*tag.y)*squall*smoothstep(.02,.35,p.y)*smoothstep(.47,1.9,d);
    gl_PointSize=pixel*clamp(2.74+(.38+.62*tag.y)*(52.+.17*size)/max(2.,d),1.,12.1);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   uniform float dusk;
   varying vec2 axis;
   varying float alpha,longSide;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float b=length(vec2(dot(p,axis),longSide*dot(p,vec2(-axis.y,axis.x))));
    gl_FragColor=vec4(mix(vec3(1.42,1.55,1.61),vec3(.78,.975,1.36),dusk),alpha*(1.-smoothstep(.085,.523,b)));
   `+pixels
 })
 const flake=new T.Points(g,m)
 flake.frustumCulled=false;flake.renderOrder=51;parent.add(flake)
 return (w,h,level)=>{
  flake.visible=w.snow>.004
  if(!flake.visible)return
  g.setDrawRange(0,[7764,10110,flakes][level])
  uniforms.squall.value=w.snow;uniforms.pixel.value=Math.min(1.84,Math.max(.826,h/825))
 }
}

// Roof heat exchangers: a single transparent batch, with per-plume birth
// times and expanding soft edges. Cold wind bends and shears the steam.
function vapor(parent,env){
 const g=new T.InstancedBufferGeometry()
 const geometry=new T.PlaneGeometry(1,1)
 g.setIndex(geometry.index);g.setAttribute('position',geometry.attributes.position);g.setAttribute('uv',geometry.attributes.uv)
 const start=[],data=[]
 let n=0
 for(const c of centers){
  if(!['power','chem','life'].includes(c.id))continue
  const [x,y,z]=c.at,cs=Math.cos(c.angle),sn=Math.sin(c.angle),pz=-c.size[1]*.18
  for(const j of [-1,1])for(let k=0;k<14;k++){
   const px=j*.82
   start.push(x+cs*px+sn*pz,y+4.927,z-sn*px+cs*pz)
   data.push((k+hash(n*.0719))/14,hash(n*1.791),hash(n*.721),j)
   n++
  }
 }
 g.instanceCount=n
 g.setAttribute('vent',new T.InstancedBufferAttribute(new Float32Array(start),3))
 g.setAttribute('life',new T.InstancedBufferAttribute(new Float32Array(data),4))
 const u={t:env.t,cloudMap:env.cloudMap,sky:env.sky,dusk:env.dusk,speed:{value:0}}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
  vertexShader:`
   attribute vec3 vent;
   attribute vec4 life;
   uniform float t,speed;
   uniform vec4 sky;
   varying float amount;
   varying vec2 field;
   varying vec2 rad;
   void main(){
    float f=fract(life.x+t*(.261+.089*life.y));
    float turbulence=life.y*13.377+t*.73+life.w*3.;
    float spread=f*f;
    vec2 trail=sky.xy*speed*(.093*f+.577*spread);
    trail+=vec2(sin(turbulence),cos(turbulence*.771))*(.19+.746*f)*f;
    float lift=(1.88+1.216*life.z)*f+.379*sin(f*6.1)*life.y;
    vec3 p=vent+vec3(trail.x,lift,trail.y);
    vec4 eye=viewMatrix*vec4(p,1.);
    float size=.51+(2.2+2.07*life.z)*f;
    eye.xy+=position.xy*size*vec2(1.32,1.);
    field=uv*.30+life.yz*2.79+vec2(.019*t,-.052*t)+f*.09;
    rad=position.xy;
    amount=(.121+.102*sky.w)*smoothstep(0.,.186,f)*(1.-smoothstep(.22,1.,f));
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   uniform sampler2D cloudMap;
   uniform float dusk;
   varying float amount;
   varying vec2 field,rad;
   void main(){
    float n=texture2D(cloudMap,field).b*.63+texture2D(cloudMap,field*1.94).b*.37;
    float opacity=(1.-smoothstep(.072,.495,length(rad)))*smoothstep(.177,.63,n);
    gl_FragColor=vec4(mix(vec3(1.035,1.106,1.085),vec3(.301,.412,.535),dusk),opacity*amount);
   `+pixels
 })
 const bank=new T.Mesh(g,m)
 bank.frustumCulled=false;bank.renderOrder=20
 parent.add(bank)
 return w=>{u.speed.value=w.wind}
}

export function coastalWeather(scene,env){
 const layer=part(scene)
 layer.userData.moving=true
 const flakes=flurry(layer,env),steam=vapor(layer,env)
 return {layer,move(w,h,level,inside){
  layer.visible=!inside
  if(!inside){flakes(w,h,level);steam(w)}
 }}
}

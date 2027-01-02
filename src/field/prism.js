import * as T from 'three'
import {bound,rand} from './state.js'

// The flanks of each prism carry local (facet, height) coordinates. All
// prisms share a single instanced draw, including the tiny satellite clusters.
function facets(){
 const shape=new T.LatheGeometry([[0,0],[.72,.018],[1,.045],[.946,.896],[.65,.962],[0,1]].map(p=>new T.Vector2(...p)),5)
 const flat=shape.toNonIndexed();shape.dispose();flat.computeVertexNormals()
 return flat
}
function prismMaterial(){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.FrontSide,
  vertexShader:`
   varying vec3 faceNormal;
   varying vec2 local;
   varying float widthPx;
   void main(){
    vec3 dim=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    faceNormal=normalize(normalMatrix*mat3(instanceMatrix)*(normal/(dim*dim)));
    local=vec2(uv.x*5.,position.y);
    widthPx=dim.x;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 faceNormal;
   varying vec2 local;
   varying float widthPx;
   void main(){
    vec3 n=normalize(faceNormal);
    vec3 ray=reflect(vec3(0.,0.,-1.),n);
    float u=fract(local.x);
    float e=min(u,1.-u);
    float w=clamp(.84/max(1.,widthPx),.029,.16);
    float edge=1.-smoothstep(0.,w,e);
    float highlight=pow(abs(dot(ray,normalize(vec3(.5,.66,.57)))),9.);
    float second=pow(abs(dot(ray,normalize(vec3(-.5,.74,.34)))),18.);
    float caustic=.5+.5*sin((u*1.25+ray.y*.26+local.y*.18)*9.4);
    float streak=exp(-1400.*pow(abs(u-(.84-.13*local.y)),2.));
    float rim=pow(1.-abs(n.z),1.6);
    float tip=smoothstep(.89,.94,local.y);
    vec3 deep=vec3(.012,.074,.153);
    vec3 reflected=mix(deep,vec3(.53,.81,1.),.2*caustic+.64*highlight+.1*tip);
    reflected+=vec3(.98,.804,.575)*second*.74;
    reflected+=vec3(.79,.94,1.)*(1.15*edge+rim*.68+streak*.21);
    float alpha=.49+.27*rim+.29*edge+.13*streak+.13*highlight+.21*tip;
    gl_FragColor=vec4(reflected,clamp(alpha*.98,.0,1.));
    #include <colorspace_fragment>
   }`
 })
}
export function growth(scene){
 const geo=facets(),n=414,temp=new T.Object3D()
 const prisms=new T.InstancedMesh(geo,prismMaterial(),n)
 const glints=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:0xb2edff,transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending}),n)
 prisms.frustumCulled=glints.frustumCulled=false;prisms.renderOrder=2;glints.renderOrder=1
 scene.add(prisms,glints)
 const clusters=[[.475,.77,1],[.535,.755,.52],[.406,.78,.65],[.347,.771,.46],[.58,.801,.38],[.18,.737,.32],[.77,.77,.26],[.819,.795,.22],[.228,.755,.18]]
 const leader=[[-1.06,.575],[-.74,.54],[-.45,.46],[-.21,.69],[.08,.436],[.29,.522],[.62,.72],[.82,.46],[1.11,.569]]
 const crystals=Array.from({length:n},(_,j)=>{
  const k=j<144?0:1+(j%8),[x,y,r]=clusters[k]
  const main=j<leader.length
  const spin=rand(j+3)*Math.PI,scale=main?1:r
  const [tilt,length]=main?leader[j]:[(rand(j*7+1)-.5)*2.82,scale*(.037+.386*rand(j+71)**3)]
  return {x:x+(rand(j*3+3)-.5)*(main?.063:.115*scale),y:y+(rand(j*3+5)-.5)*(main?.045:.093*scale),
   tilt,spin,length,width:(main?.0058:.0017)*scale+length*.021,start:main?.005:rand(j+77)*.48+.015,z:rand(j+222)*28}
 })
 let last
 return s=>{
  const {box,t,mode,w,h}=s
  glints.visible=prisms.visible=mode===0&&t>.005
  if(!prisms.visible)return
  const stamp=[w,h,box.width,t].join('/')
  if(stamp===last)return
  last=stamp
  let count=0
  crystals.forEach(({x,y,tilt,spin,length,width,start,z},j)=>{
   if(t<=start)return
   const [a,b]=box.xy(x,y),v=bound((t-start)/(1-start)),r=Math.max(.03,box.height*width*v**.51)
   temp.position.set(a-w/2,h/2-b,z)
   temp.rotation.set(.28*Math.sin(j+7),spin,tilt,'ZXY')
   temp.scale.set(r,Math.max(.05,box.height*length*v**.73),r)
   temp.updateMatrix();prisms.setMatrixAt(count,temp.matrix)
   temp.rotation.set(.08,-spin,Math.PI-tilt,'ZXY')
   temp.position.z=-40-z
   temp.scale.y*=.26;temp.scale.x*=1.28
   temp.updateMatrix();glints.setMatrixAt(count,temp.matrix);count++
  })
  prisms.count=glints.count=count
  prisms.instanceMatrix.needsUpdate=glints.instanceMatrix.needsUpdate=true
 }
}

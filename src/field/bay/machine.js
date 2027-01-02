import * as T from 'three'
import {part,V,white,ice,ink,blue,marine,black,orange,steel,cyan,red,yellow,brass,pebble,pi,tau,cos,sin,wrap,surface,mount} from './kit.js'
import {rand} from '../state.js'
import {runway} from './station.js'

// One immutable display atlas per instrument. Changing a reading updates
// seven glyph quads, avoiding canvas-to-GPU transfers on the drag path.
export function meter(b,g,p,w,h,unit,rot){
 const {softbox,ball}=b
 const panel=part(g,...p)
 if(rot)panel.rotation.set(...rot)
 softbox(panel,[0,0,0],[w,h,.16],0x26384b)
 softbox(panel,[0,0,.072],[w*.92,h*.88,.08],black)
 const glyphs='0123456789.-% '
 const tex=surface(896,256,c=>{
  c.fillStyle='#02172a';c.fillRect(0,0,896,256)
  c.fillStyle='#52b9d1';c.fillRect(16,18,10,10)
  c.font='bold 21px "Segoe UI",sans-serif';c.fillText(unit,39,31)
  c.fillStyle='#1b928f';c.fillRect(13,131,355,4)
  c.fillStyle='#e1ffff';c.font='bold 83px Consolas, monospace'
  c.textAlign='center'
  for(let i=0;i<glyphs.length;i++)c.fillText(glyphs[i],i*64+32,232,56)
 })
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const layout=[],indices=[],uv=[]
 function quad(x,y,width,height,tx,ty){
  const start=layout.length/3
  for(const [dx,dy] of [[0,0],[1,0],[1,1],[0,1]]){
   layout.push(((x+dx*width)/384-.5)*w*.86,(.5-(y+dy*height)/148)*h*.77,0)
   uv.push((tx+dx*width)/896,1-(ty+dy*height)/256)
  }
  indices.push(start,start+2,start+1,start,start+3,start+2)
 }
 quad(0,0,384,39,0,0);quad(0,126,384,22,0,126)
 quad(0,39,12,87,0,39);quad(362,39,22,87,362,39)
 for(let j=0;j<7;j++)quad(12+50*j,39,50,87,0,155)
 const geom=new T.BufferGeometry(),coords=new T.Float32BufferAttribute(uv,2)
 geom.setAttribute('position',new T.Float32BufferAttribute(layout,3))
 geom.setAttribute('uv',coords.setUsage(T.DynamicDrawUsage));geom.setIndex(indices)
 mount(panel,geom,new T.MeshBasicMaterial({map:tex,toneMapped:false}),0,0,.116,false)
 for(const x of [-1,1])for(const y of [-1,1])ball(panel,[x*w*.472,y*h*.408,.088],.015,steel,null,'metal')
 let last
 return value=>{
  if(last===value)return
  last=value
  for(let i=0;i<7;i++){
   const code=glyphs.indexOf(value[i]||' ')
   const x=(code<0?13:code)*64+7
   for(let j=0;j<4;j++)coords.setX(16+4*i+j,(x+(j===1||j===2?50:0))/896)
  }
  coords.needsUpdate=true
 }
}
export function bench(root,b,width,name,code,height=1.88){
 const {box,softbox,tube,post,ball,shade,print}=b
 const w=width
 shade(root,[0,1.008,-.28],w*1.44,5.4)
 // Vented base, protective feet, lockable cabinets and brushed worktop.
 softbox(root,[0,(height+1)*.5,-.34],[w-.14,height-1-.16,3.18],0x234566)
 box(root,[0,1.128,-.35],[w,.14,3.32],marine)
 for(const x of [-w*.42,w*.42]){
  for(const z of [-1.58,1.06])post(root,x,z,.993,1.21,.153,steel)
 }
 const n=Math.ceil(w/1.8)
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*(w-.24)/n
  softbox(root,[x,(height+1.035)/2,1.263],[(w-.24)/n-.047,height-1-.286,.103],i===1?blue:ice)
  if(i!==1)for(let j=0;j<5;j++)box(root,[x-.14,height-.282-j*.066,1.326],[w/n*.46,.026,.02],0x34465a)
  box(root,[x+w/n*.32,height-.277,1.35],[.087,.17,.057],i===1?white:black)
 }
 box(root,[0,height-.07,-.31],[w,.14,3.42],steel,null,'metal')
 box(root,[0,height-.133,1.406],[w,.064,.041],marine)
 box(root,[0,height-.088,1.413],[w*.84,.023,.043],0x3addf7,null,'light')
 const sign=part(root,0,5.993,-1.49)
 box(sign,[0,0,0],[Math.min(4.4,w-.31),.702,.18],marine)
 print(sign,[0,.01,.1],Math.min(4.28,w-.42),.54,code+'   /   '+name)
 for(const x of [-1,1]){
  box(sign,[x*1.687,.374,-.36],[.078,.13,.88],steel)
  box(sign,[x*1.757,-.33,0],[.49,.043,.22],0x85e4fa,null,'light')
 }
 runway(root,b,w-.52,0,1.888)
 for(const s of [-1,1]){
  const x=s*(w*.5-.164)
  box(root,[x,3.515,-2.05],[.23,4.57,.28],blue)
  box(root,[x,3.564,-1.883],[.092,4.26,.069],ice)
  for(let j=0;j<14;j++)box(root,[x,1.62+j*.255,-1.842],[.078,.036,.04],black)
  tube(root,[x,4.82,-2],[x,5.52,-1.13],.063,steel)
 }
 box(root,[0,5.53,-1.412],[w,.141,1.3],white)
 box(root,[0,5.449,-.787],[w,.044,.125],blue)
 box(root,[0,5.498,-.75],[w*.89,.057,.096],0xe8ffff,null,'light')
 for(const x of [-.26,0,.26]){
  tube(root,[w*.39+x,height+.036,1.19],[w*.39+x,height+.101,1.19],.087,black)
  tube(root,[w*.39+x,height+.101,1.19],[w*.39+x,height+.146,1.19],.068,x<0?red:x===0?yellow:cyan,'satin')
 }
}
export function tank(b,root,p,w,h,d,time){
 const {box,post,shade,tube,softbox}=b
 const vessel=part(root,...p)
 // Transparent front, refractive-looking side walls, liquid meniscus and
 // animated caustics projected onto the inside, leaving the mechanism visible.
 const glass=b.paint(0x7ccefb,.16,.14,{opacity:.041,transparent:true,side:T.DoubleSide,depthWrite:false})
 glass.forceSinglePass=true
 const liquid=new T.ShaderMaterial({
  uniforms:{t:time},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`uniform float t;varying vec2 st;
   void main(){st=uv;vec3 p=position;p.z+=.014*sin(uv.y*21.+uv.x*7.+t*1.63)*cos(uv.x*16.-t*.98);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float t; varying vec2 st;
   void main(){vec2 p=st*34.;float v=sin(p.x+sin(.49*p.y+t*1.3))+cos(p.y+sin(.37*p.x+t));
   float f=1./(1.+32.*v*v);gl_FragColor=vec4(vec3(.055,.68,.94)+.68*f,.23+.35*f);
   #include <colorspace_fragment>
   }`
 })
 liquid.forceSinglePass=true
 const back=new T.ShaderMaterial({uniforms:{t:time},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float t;varying vec2 st;
  void main(){
   vec2 p=st*vec2(24.,15.)+t*.28;
   float f=cos(.9*p.x+sin(p.y*.65+t*.66))+sin(p.y+.88*sin(.63*p.x+t*.68));
   float q=.21/(1.+59.*f*f)*pow(st.y,3.);
   float shafts=sin((st.x-st.y*.11)*57.+.85*sin(t*.61+st.y*1.41))*.018;
   vec3 rgb=mix(vec3(.005,.019,.057),vec3(.018,.32,.57),pow(st.y,1.46));
   float edge=smoothstep(.0,.19,min(st.x,1.-st.x));
   float focus=pow(.5+.5*cos(p.x*2.+.183*t+st.y*1.6),6.);
   rgb=rgb*(.49+.51*edge)+.795*q+shafts*st.y+.031*vec3(.44,.92,1.)*focus*st.y;
   rgb+=vec3(.07,.165,.241)*exp(-abs(1.-st.y)*18.);
   gl_FragColor=vec4(rgb,1.);
   #include <colorspace_fragment>
  }`})
 mount(vessel,new T.PlaneGeometry(w,h),back,0,h/2,-d/2+.025,false)
 const lid=mount(vessel,new T.PlaneGeometry(w,d,32,18),liquid,0,h,0,false)
 lid.rotation.x=-pi/2
 // The front pane is one optical surface rather than two coincident faces.
 const pane=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{t:time},
  vertexShader:`varying vec2 coord; varying vec3 normalV,eyeV;
   void main(){coord=uv;vec4 p=modelViewMatrix*vec4(position,1.);normalV=normalMatrix*normal;eyeV=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 coord; varying vec3 normalV,eyeV;uniform float t;
   void main(){
    vec3 V=normalize(eyeV);
    vec2 r=coord+V.xy*.114;
    float x=r.x-r.y*.36+.07*V.x;
    float strip=1.-smoothstep(.0,.048,abs(x-.165));
    strip+=.56*(1.-smoothstep(.0,.017,abs(x-.229)))+.55*(1.-smoothstep(.0,.086,abs(x-.64)));
    float fresnel=pow(1.-clamp(dot(normalize(normalV),V),0.,1.),3.);
    float rim=exp(-83.*min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y)));
    float glint=exp(-144.*abs(.979-coord.y+.0023*sin(coord.x*38.+t*1.744)));
    gl_FragColor=vec4(mix(vec3(.058,.27,.46),vec3(.866,1.,1.),.4+strip*.47+.43*glint),
       min(.52,.022+.082*strip+.23*rim+.285*glint+.412*fresnel));
    #include <colorspace_fragment>
   }`
 })
 mount(vessel,new T.PlaneGeometry(w,h),pane,0,h*.5,d*.502,false)
 box(vessel,[0,-.045,0],[w+.094,.09,d+.084],marine)
 for(const s of [-1,1]){
  box(vessel,[s*w*.5,h*.5,0],[.026,h,d],0x70cefc,null,glass)
  for(const v of [-1,1]){
   const x=s*w*.5,z=v*d*.5
   post(vessel,x,z,-.022,h+.115,.052,steel)
   for(const y of [0,h-.12])post(vessel,x,z,y,y+.19,.089,ink)
  }
  box(vessel,[0,h+.048,s*d*.5],[w+.12,.079,.088],ice)
  box(vessel,[0,h-.009,s*d*.5],[w,.018,.102],0x70eeff,null,'light')
  box(vessel,[s*w*.5,h+.049,0],[.088,.08,d],steel)
  box(vessel,[0,.036,s*d*.5],[w,.068,.11],steel)
 }
 for(let j=0;j<8;j++)box(vessel,[(j-3.5)*w/8,.106,d*.47],[w*.075,.038,.041],0x5bebff,null,'light')
 const count=Math.ceil(w*13),bubbles=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshPhongMaterial({color:0xa2edff,transparent:true,opacity:.45,shininess:82,depthWrite:false}),count)
 const scratch=new T.Object3D();bubbles.frustumCulled=false;vessel.add(bubbles)
 return t=>{
  for(let i=0;i<count;i++){
   const y=(rand(i+1)+t*(.07+.148*rand(i+3)))%1
   const x=(rand(i+11)-.5)*w*.91
   scratch.position.set(x+sin(i+t*1.3)*.026,y*h,(rand(i+99)-.5)*d*.92)
   scratch.scale.setScalar((.008+.028*rand(i*5+4))*Math.min(1,(1-y)*15,y*15))
   scratch.updateMatrix();bubbles.setMatrixAt(i,scratch.matrix)
  }
  bubbles.instanceMatrix.needsUpdate=true
 }
}
export function handle(b,g,p,r){
 const {ring,tube,post}=b
 const dial=part(g,...p)
 ring(dial,[0,0,0],r,r*.12,red,[0,0,0],'satin',32)
 for(let j=0;j<3;j++)tube(dial,[0,0,0],[r*cos(tau*j/3),r*sin(tau*j/3),0],r*.08,red)
 tube(dial,[0,0,-.21],[0,0,.064],r*.21,steel)
 return dial
}

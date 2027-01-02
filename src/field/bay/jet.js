import * as T from 'three'
import {part,V,white,ice,ink,blue,marine,black,orange,steel,cyan,red,yellow,brass,pebble,pi,tau,cos,sin,surface,mount} from './kit.js'
import {meter,handle} from './machine.js'
import {rand} from '../state.js'
import {runway} from './station.js'

export function fountain(root,b,clock){
 const g=part(root,20.7,0,0)
 const {box,softbox,post,tube,ring,pipe,print,plate,shade}=b
 const V0=1.856,U=.941
 shade(g,[0,1.011,-.14],14.923,8.633)
 softbox(g,[0,1.291,0],[10.879,.583,4.359],marine)
 for(const s of [-1,1]){
  box(g,[0,1.597,2.08*s],[10.883,.421,.18],ice)
  box(g,[5.381*s,1.597,0],[.192,.421,4.27],ice)
  box(g,[0,1.691,2.191*s],[10.747,.061,.077],orange)
  tube(g,[-5.083,1.973,s*.72],[5.083,1.973,s*.72],.058,steel)
  for(let i=0;i<8;i++){
   const x=(i-3.5)*1.354
   box(g,[x,1.387,s*2.191],[1.251,.327,.053],steel)
   for(let j=0;j<14;j++)box(g,[x+(j-6.5)*.079,1.399,s*2.218],[.032,.245,.026],0x243d51)
  }
  const pump=part(g,s*4.489,0,-2.96)
  softbox(pump,[0,1.485,0],[1.317,.736,1.31],blue)
  post(pump,0,0,1.784,2.301,.445,steel,'metal',36)
  for(let j=0;j<6;j++)ring(pump,[0,1.878+j*.065,0],.423,.039,ink)
  post(pump,0,0,2.258,2.428,.491,orange)
  pipe(pump,[[0,2.246,0],[0,2.72,.127],[0,2.883,.73],[0,2.479,1.14],[0,1.269,1.196]],.159,steel)
  handle(b,pump,[.281,1.605,.73],.172)
 }
 runway(g,b,10.419,0,2.764)
 const ruler=surface(2048,128,(ctx,w,h)=>{
  ctx.fillStyle='#082946';ctx.fillRect(0,0,w,h);ctx.fillStyle='#edfcff'
  ctx.font='bold 65px Consolas';ctx.textAlign='center'
  for(let i=-50;i<=50;i++){
   const x=w/2+i*18.12
   ctx.fillRect(x,0,i%10?2:5,i%10?i%5?18:29:41)
   if(i%10===0)ctx.fillText(String(i/10),x,105)
  }
 })
 plate(g,[0,1.564,2.254],[10.64,.584],ruler,null,true)
 const water=mount(g,new T.PlaneGeometry(10.71,4.05,105,42),new T.ShaderMaterial({
  uniforms:{t:clock,fall:{value:0}},vertexShader:`uniform float t,fall;varying vec2 p;
  void main(){vec3 a=position;p=a.xy;float l=length(a.xy-vec2(fall,0.));
   a.z=.019*sin(l*21.-t*10.)*exp(-l*.45)+.009*cos(a.x*3.-a.y*1.61+t*1.82);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);
  }`,fragmentShader:`uniform float t,fall;varying vec2 p;
    void main(){
     float d=length(p-vec2(fall,0.));
     float x=sin(22.*d-11.*t+.13*sin(p.x*23.+t))*exp(-d*.99);
     float y=sin(p.y*15.+t*2.+sin(p.x*8.+t))+cos(p.x*13.+.8*t+sin(p.y*26.-t));
     vec3 rgb=mix(vec3(.006,.112,.20),vec3(.013,.5,.585),.72-.051*y);
     rgb+=vec3(.66,.889,1.)*(.25*pow(abs(.5*y),6.)+.76*pow(max(0.,x),3.)+(1.-smoothstep(0.,1.,d*3.))*.66);
     gl_FragColor=vec4(rgb,1.);
     #include <colorspace_fragment>
    }`
 }),0,V0,0,false)
 water.rotation.x=-pi/2
 // The entire nozzle carriage translates. The shape and 4-unit span remain fixed.
 const slide=part(g,0,V0,0),nozzle=part(slide,-2*U,0,0)
 softbox(nozzle,[0,.045,0],[.752,.222,1.768],ink)
 for(const s of [-1,1])tube(nozzle,[-.374,.117,s*.72],[.374,.117,s*.72],.131,orange)
 post(nozzle,0,0,0,.224,.305,steel,'metal',28)
 post(nozzle,0,0,.179,.322,.194,marine)
 tube(nozzle,[0,.25,0],[.128,.491,0],.144,brass)
 tube(nozzle,[.118,.472,0],[.147,.551,0],.127,steel)
 const curve=new T.Curve()
 function position(p,v){
  const x=-2+4*p
  return v.set(x*U,U*(4-x*x),0)
 }
 curve.getPoint=(s,v=V())=>position(s,v)
 const stream=mount(slide,new T.TubeGeometry(curve,100,.081,11,false),
 new T.MeshPhysicalMaterial({color:0x70dcfa,roughness:.111,metalness:.236,clearcoat:1,transparent:true,opacity:.805,emissive:0x107091}),0,0,0,false)
 const rim=mount(slide,new T.TubeGeometry(curve,85,.022,8,false),new T.MeshBasicMaterial({color:0xeaffff,transparent:true,opacity:.71}),0,.035,.052,false)
 const n=413,drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),b.paint(0xd1f9ff,.251,.187,{emissive:0x256a99}),n)
 drops.frustumCulled=false;slide.add(drops)
 const dot=new T.Object3D()
 const grid=part(g,0,V0,-.248)
 for(let j=0;j<=4;j++)for(let i=-10;i<=10;i++)box(grid,[i*.5*U,U*j,0],[.26,.019,.016],j?0x67c3df:white,null,'light')
 for(let i=-5;i<=5;i++)for(let k=1;k<=8;k++)box(grid,[i*U,(k-.5)*U*.5,0],[.014,.243,.016],i===0?white:0x96c2d5,null,'light')
 for(let i=1;i<=4;i++)print(grid,[-5.059,i*U,0],.303,.245,''+i)
 const mark=part(slide,0,0,.002)
 ring(mark,[0,4*U,0],.144,.029,0xffbc20,[0,0,0],'light')
 ring(mark,[2*U,.078,0],.376,.048,0xfeab12,null,'light')
 ring(mark,[-2*U,.078,0],.376,.048,0x6dffdb,null,'light')
 for(let s of [-1,1])post(g,3.624*s,-3.719,1,2.69,.063,steel)
 box(g,[0,2.537,-3.712],[7.665,.789,.189],marine)
 print(g,[0,2.55,-3.588],6.932,.617,'05  /  喷泉实验    y = 4 − (x − h)²')
 const display=meter(b,g,[-3.119,2.321,-1.97],1.53,.644,'RIGHT END   /   x')
 return {root:g,step({state,mode},time,selected){
  slide.position.x=state.h*U
  water.material.uniforms.fall.value=state.right*U
  grid.visible=selected&&mode===1;mark.visible=selected
  display(state.right.toFixed(1))
  const count=selected?n:103
  drops.count=count
  for(let j=0;j<count;j++){
   const f=(rand(j*3+2)+time*.814)%1,a=rand(137+j)*tau,scale=.012+.017*rand(j+217)
   if(j%4!==0){
    position(f,dot.position)
    const r=.061+rand(j)*(.023+f*f*.054)
    dot.position.x+=.036*cos(a+f);dot.position.y+=r*cos(a);dot.position.z=r*sin(a)
    dot.rotation.z=Math.atan(4-8*f)
    dot.scale.set(scale*2.141,scale,scale)
   }else{
    const q=(time*1.826+rand(j+5))%1
    const r=q*.72*(.3+rand(j+125))
    dot.position.set(2*U+cos(a)*r,.008+q*(1-q)*1.631*rand(j+51),sin(a)*r)
    dot.scale.setScalar(scale*(1-q*.48));dot.rotation.z=0
   }
   dot.updateMatrix();drops.setMatrixAt(j,dot.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }}
}

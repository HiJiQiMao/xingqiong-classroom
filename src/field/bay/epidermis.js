import * as T from 'three'
import {mount,part,pi,tau,sin,cos} from './kit.js'
import {rand,bound,mix} from '../state.js'

// Magnify a section of onion epidermis in front of the objective. Walls and
// protoplasts have independent indexed surfaces. Only the latter contract.
const across=4.18,high=1.99,segments=64
const shader={
 vertexShader:`
 attribute vec3 dry, dryNormal, region;
 uniform float loss;
 varying vec3 q,n,bio;
 void main(){
    q=mix(position,dry,loss);
    n=normalize(normalMatrix*mix(normal,dryNormal,loss));
    bio=region;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
 }`,
 fragmentShader:`
 varying vec3 q,n,bio;
 uniform float loss;
 float hash(vec2 p){
   vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
   v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);
 }
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
   vec3 N=normalize(n);
   vec2 p=q.xy+q.z*.017;
   float fog=noise(p*5.)*.37+noise(p*18.)*.4+noise(p*52.)*.18+noise(p*122.)*.05;
   float grain=noise(p*188.);
   float v=bio.x,k=bio.y;
   vec3 c;
   if(v<1.5){
     // Refractive edge of the wall and the pale external solution in the gap.
     c=mix(vec3(.86,.943,.948),vec3(.981,.859,.902),.43+fog*.43);
     c=mix(c,vec3(.423,.29,.469),.54*smoothstep(.79,.99,v));
     c+=vec3(.058,.048,.08)*smoothstep(.92,.99,v);
     c+=.124*exp(-34.*abs(v-.88));
   }else{
     float r=v-2.;
     vec3 magenta=mix(vec3(.478,.121,.42),vec3(.816,.153,.473),.11+.85*k);
     vec3 liquid=mix(magenta,vec3(.975,.67,.771),.47+fog*.44);
     c=mix(liquid,magenta,clamp(.12+loss*.283+r*r*.32+.89*(fog-.45),.05,.98));
     c+=vec3(.88,.54,.88)*(.021+.064*smoothstep(.67,.91,r))*(.56+sin(790.*r+fog*64.)*.51);
     c=mix(c,vec3(.37,.075,.32),.65*smoothstep(.84,.932,r));
     c=mix(c,vec3(1.,.772,.908),smoothstep(.936,.988,r));
     c+=.14*exp(-55.*abs(r-.857));
   }
   vec3 light=normalize(vec3(-.47,.73,.81));
   float rim=pow(1.-abs(clamp(N.z,-1.,1.)),1.65);
   float shine=pow(max(0.,dot(N,normalize(light+vec3(0,0,1)))),27.);
   c+=.175*(dot(N,light)-.548)+.178*rim+.215*shine+.126*(grain-.48)+.113*(fog-.48);
   c*=1.-.073*dot(p/vec2(2.,1.),p/vec2(2.,1.));
   gl_FragColor=vec4(c,1.);
 }`
}
const random=k=>rand(k+1177)-.5
function tissue(){
 const wet=[],dry=[],region=[],tri=[],nuclei=[],flow=[],granules=[]
 // Shared undulating row boundaries. Cell lengths and the offsets of the
 // adjacent rows vary, much like a peel viewed with transmitted light.
 const boundary=(j,x)=>{
  const edge=(j-2.5)*high/5
  return j===0||j===5?edge:edge+.041*sin(j*5+x*2.28)+.025*sin(2*j+x*4)+.037*x*sin(j*7.4)
 }
 let key=0
 for(let j=0;j<5;j++){
  const edges=[-across/2]
  const count=j%2?4:3
  for(let k=1;k<count;k++)edges.push(across*(k/count-.5)+random(77*j+k*13)*.33+.14*sin(j+3)*sin(k*2))
  edges.push(across/2)
  for(let col=0;col<count;col++){
   const left=edges[col],right=edges[col+1],cx=(left+right)*.5,rx=(right-left)/2
   const seed=++key*109,shade=rand(seed+3),sign=rand(seed+7)<.5?-1:1
   const centerY=(boundary(j,cx)+boundary(j+1,cx))*.5
   const point=(x,y,z)=>{
    const shift=.064*sin(9*left+j)*y*(1-x)*.5*(col?1:0)+.064*sin(9*right+j)*y*(1+x)*.5*(col===count-1?0:1)
    const X=cx+rx*x+shift
    return [X,mix(boundary(j,X),boundary(j+1,X),.5+.5*y),z+.018*sin(X*4+centerY*7)]
   }
   const project=(x,y,z,shrink)=>{
    if(!shrink)return point(x,y,z)
    const sx=.74-.099*y*y+.08*random(seed+2)+.024*sin(7*x+seed+2*y)
    const sy=.66-.165*x*x+.096*random(seed+5)+.099*sin(5*x+seed+2*y)+.037*sin(12*x+seed)
    return point(.06*sign+x*sx,.104*sin(x*4+seed)+y*sy,z*.717)
   }
   for(let layer=0;layer<2;layer++){
    const bands=layer?[[0,.136],[.26,.132],[.55,.122],[.74,.107],[.857,.089],[.91,.07],[.95,.049],[.977,.025],[.98,.01]]
      :[[0,.001],[.36,.003],[.79,.006],[.892,.02],[.94,.036],[.968,.046],[1,.021]]
    const start=wet.length/3
    for(let ring=0;ring<bands.length;ring++){
     const [r,z]=bands[ring]
     for(let a=0;a<segments;a++){
      const angle=a*tau/segments,X=cos(angle),Y=sin(angle)
      const power=layer?6.8:9.1
      const radial=r/Math.pow(Math.abs(X)**power+Math.abs(Y)**power,1/power)
      const x=radial*X,y=radial*Y,depth=z+(layer?.006*sin(seed+x*4+y*7)*r:0)
      wet.push(...project(x,y,depth,false))
      dry.push(...project(x,y,depth,layer))
      region.push((layer?2:0)+r,shade,0)
      if(ring){
       const v=start+ring*segments+a,w=start+ring*segments+(a+1)%segments
       tri.push(v-segments,v,w,w,w-segments,v-segments)
      }
     }
    }
   }
   const place=(x,y,z,r)=>({a:project(x,y,z,false),b:project(x,y,z,true),r})
   nuclei.push(place(sign*(.49+.18*rand(seed+72)),random(seed+88)*.71,.116,.05+.017*rand(seed+17)))
   for(let n=0;n<47;n++){
    const x=random(seed+n*3)*1.72,y=(n%2?-1:1)*(.42+.42*rand(seed+n*4))
    granules.push(place(x,y,.149-.063*Math.abs(y),.003+rand(n+seed)*.009))
   }
   for(let n=0;n<8;n++){
    const x=1.54*random(seed+n*5),side=n%2?1:-1
    flow.push({start:place(x,.41*side,.156),end:point(x,side*1.25,.122),seed:rand(seed+n*3)})
   }
  }
 }
 const geometry=new T.BufferGeometry()
 const attr=(array)=>new T.Float32BufferAttribute(array,3)
 geometry.setAttribute('position',attr(wet))
 geometry.setAttribute('dry',attr(dry));geometry.setAttribute('region',attr(region))
 geometry.setIndex(tri);geometry.computeVertexNormals()
 const other=new T.BufferGeometry().setAttribute('position',geometry.getAttribute('dry'))
 other.setIndex(geometry.index);other.computeVertexNormals()
 geometry.setAttribute('dryNormal',other.getAttribute('normal'));other.dispose()
 return {geometry,nuclei,flow,granules}
}
export function epidermis(root,b){
 const slide=part(root,0,2.828,.132),{geometry,nuclei,flow,granules}=tissue()
 const loss={value:0}
 const mat=new T.ShaderMaterial({...shader,uniforms:{loss},side:T.DoubleSide})
 mount(slide,geometry,mat,0,0,0,false)
 b.softbox(slide,[0,0,-.064],[4.349,2.136,.075],0xc1ffff,null,'glass')
 b.softbox(slide,[0,0,-.052],[4.18,1.99,.066],0xf5edf2,null,'light')
 const batch=(size,color,opacity=1,glow=0)=>{
  const ball=new T.InstancedMesh(new T.SphereGeometry(1,size<90?20:6,size<90?12:4),new T.MeshStandardMaterial({
   color,roughness:.237,metalness:.019,emissive:glow,transparent:opacity<1,opacity,depthWrite:opacity>=1
  }),size)
  ball.frustumCulled=false;slide.add(ball);return ball
 }
 const nucleiBody=batch(nuclei.length,0x72204f,.81,0x330629),dot=batch(nuclei.length,0x460438)
 const edge=batch(granules.length,0xffd4ec,.45)
 const water=batch(flow.length,0x64efff,.861,0x194c7d)
 const temp=new T.Object3D(),position=new T.Vector3()
 const point=(v,u)=>position.set(mix(v.a[0],v.b[0],u),mix(v.a[1],v.b[1],u),mix(v.a[2],v.b[2],u))
 function place(batch,i,p,x,y=x,z=x){
  temp.position.copy(p);temp.scale.set(x,y,z);temp.updateMatrix();batch.setMatrixAt(i,temp.matrix)
 }
 let last=-1
 return function update({state},time,openness){
  slide.visible=openness>.001
  if(!slide.visible)return
  const k=openness,rise=bound((k-.19)/.81)
  slide.position.set(0,2.835+.333*rise,.131+1.793*bound(k*1.72))
  slide.rotation.set(-pi/2*(1-rise),.05*sin(k*pi),.024*rise)
  slide.scale.setScalar(.116+.884*rise)
  const u=state.u
  if(last!==u){
   loss.value=last=u
   nuclei.forEach((v,i)=>{
    const p=point(v,u),r=v.r
    place(nucleiBody,i,p,1.21*r,.886*r,.55*r)
    p.x+=.014;p.z+=.47*r
    place(dot,i,p,.264*r,.28*r,.16*r)
   })
   granules.forEach((v,i)=>place(edge,i,point(v,u),v.r,v.r*.78,v.r*.51))
   for(const batch of [nucleiBody,dot,edge])batch.instanceMatrix.needsUpdate=true
  }
  // Net flow changes direction. Some molecules always go each way.
  flow.forEach(({start,end,seed},i)=>{
   const out=i%4<(2+state.d),q=(seed+time*(.37+.19*seed))%1
   const r=out?q:1-q,p=point(start,u)
   p.x=mix(p.x,end[0],r)+.012*sin(8*q+i)
   p.y=mix(p.y,end[1],r)
   p.z=mix(p.z,end[2],r)+.026*sin(pi*r)
   place(water,i,p,.0124*sin(pi*q)**.52)
  })
  water.instanceMatrix.needsUpdate=true
 }
}

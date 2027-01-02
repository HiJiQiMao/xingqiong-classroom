import * as T from 'three'
import {kit,part,mount,surface,wrap,pi,tau,sin,cos,steel,white,black,ice} from './kit.js'
import {meter} from './machine.js'

const clamp=x=>Math.max(0,Math.min(x,1))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=x=>x*x*(3-2*x)
function randomSource(){
 let n=5942082
 return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296
}
// Separate the horizontal span from the teaching altitude. The cable sags
// between trestles; both the speed and the rollers follow its actual tangent.
const cable=t=>2.1+12.3*t-.13*sin(4*pi*t)**2
export const alpineCar=t=>[-11.6+20.2*t,cable(t),2.32-2.2*t]
export function alpinePose({mode,t}){
 const [x,y,z]=alpineCar(t)
 if(mode===1)return {eye:[x+2.11,y+.898,z+4.746],focus:[x,y+.448,z],fov:37.4}
 if(mode===2)return {eye:[x-6.2,y+11.22,z+10.75],focus:[x+1.7,y-1.4,z-1.34],fov:45}
 return {eye:[-.26,9.79,35.27],focus:[-1.42,7.99,-1.85],fov:36.7}
}

// One vertex stream and one index buffer for both meshes. Switching a range
// neither recompiles the terrain material nor churns WebGL vertex arrays.
function terrainGrid(geometry,stride){
 const {widthSegments:nx,heightSegments:nz}=geometry.parameters
 const full=geometry.index.count,side=nx+1
 const reduced=[]
 for(let z=0;z<nz;z+=stride){
  const top=z*side,bottom=Math.min(nz,z+stride)*side
  for(let x=0;x<nx;x+=stride){
   const end=Math.min(nx,x+stride)
   reduced.push(top+x,bottom+x,top+end,bottom+x,bottom+end,top+end)
  }
 }
 const packed=new Uint16Array(full+reduced.length)
 packed.set(geometry.index.array);packed.set(reduced,full)
 geometry.setIndex(new T.BufferAttribute(packed,1))
 geometry.setDrawRange(0,full)
 return coarse=>geometry.setDrawRange(coarse?full:0,coarse?reduced.length:full)
}

function ranges(scene,rng){
 const grids=[],woods=[]
 const table=Float32Array.from({length:256*256},rng)
 function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),a=i&255,b=(i+1)&255,u=(j&255)<<8,v=((j+1)&255)<<8
  const X=smooth(x-i),Z=smooth(z-j)
  return mix(mix(table[u+a],table[u+b],X),mix(table[v+a],table[v+b],X),Z)
 }
 const ridge=(x,z)=>1-Math.abs(2*noise(x,z)-1)
 function height(x,z){
  const near=Math.hypot((x-9.1)*.73,z+8.4)
  const peak=Math.max(17.42-near*1.064,12.7-Math.hypot((x-18.7)*.73,z+9.78)*.827,
    9.54-Math.hypot((x+5.4)*.81,z+9)*.902,6.37-Math.hypot((x+17)*.92,z+1.85)*.869,
    5.33-Math.hypot((x-20)*.89,z-7.55)*.69,3.22-Math.hypot((x+17)*.71,z-13)*.68)
  const base=Math.max(-2.1,peak)
  const a=x*.119+.242*noise(.27*x,.28*z),b=z*.104+.292*noise(z*.22,x*.201)
  const ridgeNoise=ridge(a,b)+.58*ridge(2.34*a,2.02*b)+.28*ridge(4.69*a,4.39*b)+.137*ridge(9.11*a,8.771*b)+.074*ridge(19.13*a,16.89*b)
  let h=base+(ridgeNoise-.995)*(1.57+clamp(base/15)*2.33)
  const t=(x+11.6)/20.2,d=Math.abs(z-(2.32-2.2*t))
  // Reserve unobstructed clearance for the measurement cabin.
  const cut=cable(t)-1.208+Math.max(0,d-1.65)*.84+.248*noise(x*1.54,z*1.37)
  h=Math.min(h,cut+Math.max(0,-t-.053,t-1.063)*42.7)
  return h
 }
 const rock=wrap(surface(384,384,(ctx,w,h)=>{
  const im=ctx.createImageData(w,h)
  const hmap=new Float32Array(w*h)
  for(let j=0;j<5;j++){
   const size=12<<j,values=Float32Array.from({length:size*size},rng)
   const k=.55**j
   for(let y=0;y<h;y++){
    const v=y*size/h,t=v|0,T=smooth(v-t),a=t*size,b=(t+1)%size*size
    for(let x=0;x<w;x++){
     const u=x*size/w,s=u|0,S=smooth(u-s),q=(s+1)%size
     const m=mix(mix(values[a+s],values[a+q],S),mix(values[b+s],values[b+q],S),T)
     hmap[y*w+x]+=k*(1-Math.abs(m*2-1))
    }
   }
  }
  for(let i=0;i<w*h;i++){
   const x=i%w,y=Math.floor(i/w),v=hmap[i]
   const p=(i*4),dx=hmap[y*w+(x+1)%w]-v,dy=hmap[(y+1)%h*w+x]-v
   im.data[p]=120+dx*646;im.data[p+1]=121+dy*653;im.data[p+2]=v*124;im.data[p+3]=255
  }
  ctx.putImageData(im,0,0)
 }),1,1)
 rock.colorSpace=T.NoColorSpace;rock.anisotropy=2
 const mat=new T.ShaderMaterial({
  uniforms:{rough:{value:rock},detailLevel:{value:2}},side:T.DoubleSide,
  vertexShader:`
   varying vec3 p,n;varying float occlusion;
   attribute float exposure;
   void main(){
    p=position;n=normal;occlusion=exposure;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform sampler2D rough;
   uniform float detailLevel;
   varying vec3 p,n;varying float occlusion;
   void main(){
    vec3 base=normalize(n);
    vec2 st=vec2(p.x*.098+p.z*.041,p.z*.113-p.y*.118-p.x*.023);
    vec3 a=texture2D(rough,st).rgb;
    vec3 b=texture2D(rough,st*vec2(5.75,9.2)+vec2(.07,.04)*a.z).rgb;
    vec3 c=vec3(.5);
    if(detailLevel>0.5)c=texture2D(rough,st*24.7).rgb;
    vec3 detail=(a*.38+b*.38+c*.24)-.5;
    vec3 N=normalize(base+vec3(detail.x,detail.y*.493,detail.y)*1.38);
    float h=p.y+detail.z*2.62+(a.z-.5)*1.03;
    float slope=base.y+.11*detail.x;
    float frost=smoothstep(10.83,11.71,h+3.45*(slope-.65)-1.86*detail.x);
    float snow=mix(.014,.952,frost*smoothstep(.229,.711,slope+.038*(h-13.)+.79*detail.z));
    vec3 stone=mix(vec3(.154,.179,.204),vec3(.52,.488,.437),a.z);
    stone*=clamp(.9+1.57*detail.z,.43,1.3);
    vec3 moss=mix(vec3(.053,.18,.15),vec3(.424,.505,.227),clamp(.42+detail.z*1.44+(h-4.)*.099,.04,.98));
    float vegetation=(1.-smoothstep(6.95,8.68,h))*smoothstep(.265,.604,slope);
    vec3 color=mix(stone,moss,vegetation);
    color=mix(color,vec3(.896,.925,.944)+.243*detail.z,snow);
    N=normalize(mix(N,base,.46*snow));
    vec3 sun=normalize(vec3(-.737,.622,.255));
    float direct=max(0.,dot(N,sun))*occlusion;
    vec3 lit=color*(vec3(.392,.521,.676)*(.82+.18*base.y)+vec3(.712,.551,.356)*pow(direct,.74));
    float d=length(cameraPosition-p);
    float haze=1.-exp(-.000157*d*d);
    haze+=.319*smoothstep(43.,62.,d)*(1.-haze);
    haze+=.32*(1.-smoothstep(-1.,5.37,p.y))*(1.-haze);
    vec3 air=mix(vec3(.812,.884,.928),vec3(.52,.71,.841),smoothstep(1.,16.,p.y));
    gl_FragColor=vec4(mix(lit,air,haze),1.);
   }`
 })
 function ground(width,depth,x0,z0,nx,nz,fn){
  const geo=new T.PlaneGeometry(width,depth,nx,nz)
  geo.rotateX(-pi/2)
  const p=geo.attributes.position,shade=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)+x0,z=p.getZ(i)+z0,h=fn(x,z)
   p.setXYZ(i,x,h,z)
   shade[i]=.32+.68*clamp(.99+.46*(h-fn(x-1.7,z+.68)))
  }
  geo.setAttribute('exposure',new T.BufferAttribute(shade,1))
  geo.computeVertexNormals()
  grids.push(terrainGrid(geo,grids.length?3:2))
  mount(scene,geo,mat,0,0,0,false)
  return p
 }
 const hills=ground(66,54,0,-2.1,246,179,height)
 // Interpolate the same two triangles as the coarse surface, so reducing
 // tree density and hill tessellation leaves the roots on the slope.
 function anchor(x,z){
  const X=(x/66+.5)*246,Z=((z+2.1)/54+.5)*179
  const i=Math.floor(X/2)*2,j=Math.floor(Z/2)*2
  const a=(X-i)*.5,b=(Z-j)*.5,k=j*247+i
  return a+b<=1?hills.getY(k)*(1-a-b)+hills.getY(k+2)*a+hills.getY(k+494)*b
   :hills.getY(k+496)*(a+b-1)+hills.getY(k+2)*(1-b)+hills.getY(k+494)*(1-a)
 }
 ground(184,64,0,-51,192,72,(x,z)=>{
  const k=clamp((Math.abs(z)-20)*.086)
  const ridgeLine=18.3-1.22*Math.abs(z+37+7.15*sin(x*.21))
  return -3+k*(6+Math.max(1.2,ridgeLine+7*noise(x*.18,z*.091)-5)+4.45*ridge(x*.226,z*.196)+1.53*ridge(x*.43,z*.61))
 })
 // Wrap the walkable valley with a distant folded ridge, keeping even
 // reverse angles and overhead views free from the edge of the height field.
 const ringGeometry=new T.PlaneGeometry(1,1,199,19),pos=ringGeometry.attributes.position
 const farShade=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  const angle=tau*(pos.getX(i)+.5),s=pos.getY(i)+.5
  const r=23+s*29,x=r*cos(angle),z=r*sin(angle)
  const y=-4+(11.82+5.45*sin(angle*6+2)+4*ridge(x*.18,z*.18)+2.1*noise(x*.46,z*.51))*sin(s*pi)
  pos.setXYZ(i,x,y,z);farShade[i]=.98
 }
 ringGeometry.computeVertexNormals()
 ringGeometry.setAttribute('exposure',new T.BufferAttribute(farShade,1))
 grids.push(terrainGrid(ringGeometry,2))
 mount(scene,ringGeometry,mat,0,0,0,false)
 const evergreen=surface(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#44372c'
  ctx.fillRect(126,17,4,239)
  for(let i=0;i<800;i++){
   const k=1-i/800,dir=i%2===0?1:-1,y=11+k*206
   const spread=dir*(12+91*k)*(.36+.64*rng())*(.86+.14*sin(y*.176))
   const down=(.127+.26*rng())*Math.abs(spread)
   ctx.strokeStyle='hsl('+(130+39*rng())+',28%,'+(10+20*rng()+10*(dir<0))+'%)'
   ctx.lineWidth=2.7+2.2*k
   ctx.beginPath();ctx.moveTo(128,y)
   ctx.quadraticCurveTo(128+spread*.515,y+down,128+spread,y+down*.836);ctx.stroke()
   for(let n=0;n<6;n++){
    const f=rng()
    ctx.beginPath();ctx.moveTo(128+f*spread,y+down*f)
    ctx.lineTo(128+f*spread+dir*(3+9*rng()),y+down*f-1+9*rng());ctx.stroke()
   }
  }
 })
 const leafy=surface(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#393f22';ctx.fillRect(121,112,14,144)
  for(let i=0;i<116;i++){
   const a=i*2.399,r=Math.sqrt(rng()),x=128+r*cos(a)*88,y=116+r*sin(a)*84
   let f=(1-y/256)*.7+.28*rng()+.24*(1-x/256)
   for(let n=0;n<70;n++){
    const d=tau*rng(),v=Math.sqrt(rng())*25
    ctx.fillStyle='hsl('+(72+36*rng())+',39%,'+(7+f*24+12*rng())+'%)'
    ctx.beginPath();ctx.arc(x+cos(d)*v,y+sin(d)*v,3+rng()*5,0,tau);ctx.fill()
   }
  }
 })
 // Crossed foliage cards preserve the branch silhouettes on orbit.
 const points=[],uv=[],indices=[]
 for(let i=0;i<2;i++){
  const a=i*pi*.5,X=cos(a),Z=sin(a)
  points.push(-X,-.5,-Z,X,-.5,Z,X,.5,Z,-X,.5,-Z)
  uv.push(0,0,1,0,1,1,0,1)
  indices.push(4*i,4*i+1,4*i+2,4*i+2,4*i+3,4*i)
 }
 const geo=new T.BufferGeometry().setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const pt=new T.Object3D(),color=new T.Color()
 for(const [kind,map] of [leafy,evergreen].entries()){
  const cap=5350,trees=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.386,toneMapped:false}),cap)
  const roots=[new Float32Array(cap),new Float32Array(cap)]
  let index=0
  for(let j=0;j<cap*6&&index<cap;j++){
   const x=rng()*47-23.5,z=rng()*26-14,h=height(x,z)
   if(h<-.94||h>5.327+rng()*.71||Math.abs(2.32-2.2*((x+11.6)/20.2)-z)<.635)continue
   if((h<2.411+rng()*.561?0:1)!==kind)continue
   if(noise(x*.315,z*.35)<.24)continue
   const s=.117+rng()*.177
   pt.position.set(x,h+s*(kind?1.04:.9),z)
   roots[0][index]=pt.position.y
   roots[1][index]=pt.position.y+anchor(x,z)-h
   pt.rotation.set(.065*sin(x),tau*rng(),.072*cos(z))
   pt.scale.set(s*1.566,s*(kind?3.07+rng()*1.35:2.517+rng()*.617),s*1.566)
   pt.updateMatrix();trees.setMatrixAt(index,pt.matrix)
   color.setScalar(.62+rng()*.71)
   trees.setColorAt(index++,color)
  }
  trees.count=index;scene.add(trees)
  trees.computeBoundingSphere()
  trees.boundingSphere.radius+=2
  let coarse=false
  woods.push((simplify,density)=>{
   trees.count=Math.round(index*density)
   if(coarse===simplify)return
   coarse=simplify
   const offsets=roots[+coarse],matrices=trees.instanceMatrix
   for(let j=0;j<index;j++)matrices.array[16*j+13]=offsets[j]
   matrices.needsUpdate=true
  })
 }
 let previous=-1,near=false
 function detail(level,camera,focus){
  const distance=camera?.position?.distanceTo(focus)??36
  near=distance<(near?18:14)
  const id=2*level+Number(near)
  if(previous===id)return
  previous=id
  const coarse=level===0||(level===1&&!near)
  grids[0](coarse);grids[1](level<2);grids[2](level<2)
  for(const set of woods)set(coarse,level===2?1:level===1?.74:.41)
  mat.uniforms.detailLevel.value=level
 }
 return {height,rock,detail}
}

function atmosphere(scene,rng){
 const horizon=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 v;
   void main(){v=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;
  void main(){
   vec3 d=normalize(v);
   float p=clamp(.935-d.y*1.62,.0,1.);
   float sun=clamp(dot(d,normalize(vec3(-.713,.612,-.63))),0.,1.);
   vec3 rgb=mix(vec3(.053,.252,.481),vec3(.847,.898,.941),pow(p,1.061));
   rgb+=vec3(.927,.613,.383)*(.182*pow(sun,5.)+.319*pow(sun,34.)+pow(sun,881.));
   gl_FragColor=vec4(rgb,1.);
  }`})
 const dome=mount(scene,new T.SphereGeometry(108,24,14),horizon,0,0,0,false)
 dome.frustumCulled=false;dome.renderOrder=100
 const cloud=surface(128,128,(g,w,h)=>{
  const stream=g.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const sx=x/64-1,sy=y/64-1,k=(x+y*w)*4
   const d=clamp(1-Math.hypot(sx,sy)*1.062)
   stream.data[k]=235;stream.data[k+1]=246;stream.data[k+2]=255
   stream.data[k+3]=223*smooth(d)*(.887+.113*rng())
  }
  g.putImageData(stream,0,0)
 })
 const material=new T.SpriteMaterial({map:cloud,transparent:true,opacity:.485,depthWrite:false,fog:false,toneMapped:false})
 const vapor=part(scene)
 for(let i=0;i<91;i++){
  const puff=new T.Sprite(material)
  const x=rng()*56-28,z=i<55?-18+rng()*6:3.6+rng()*5.96
  const y=i<55?6.728+sin(x*.342)*1.6+3*rng():-1.24+rng()*1.59
  puff.position.set(x,y,z);puff.scale.set(6+rng()*10,1.306+3.59*rng(),1)
  vapor.add(puff)
 }
 const lamp=new T.DirectionalLight(0xffe4ca,3.12);lamp.position.set(-8,7,4)
 const rim=new T.DirectionalLight(0xafd9ff,.75);rim.position.set(1,5,-4)
 scene.add(lamp,rim,new T.HemisphereLight(0xd9f0ff,0x879d95,.64))
 scene.fog=new T.FogExp2(0xc3d9ea,.0152)
 scene.environmentIntensity=.66
 return vapor
}

function tramway(scene,b,height){
 const {box,post,tube,ball,softbox,print}=b
 const tram=part(scene),frame=part(tram),apron=0xe73f15,trim=0xff7228,coal=0x172136
 const span=part(scene)
 const wheelColor=0x343537,glass=b.paint(0x142c41,.52,.122,{envMapIntensity:1.625})
 const pulley=.079
 const y=1.596
 for(const s of [-1,1]){
  const pts=[]
  for(let i=0;i<=117;i++){
   const [x,c,z]=alpineCar(i/100-.075)
   pts.push(new T.Vector3(x,c+y,z+s*.233))
  }
  mount(span,new T.TubeGeometry(new T.CatmullRomCurve3(pts),124,.018,7,false),b.paint(0x364458,.33,.611))
 }
 for(let i=0;i<=4;i++){
  const [x,h,z]=alpineCar(i*.25),top=h+y-.067
  const foot=height(x,z-.948)-.52
  const mast=part(span,x,foot,z-.948),cap=top-foot
  box(mast,[0,.03,0],[.924,1.218,.851],0x7a8084)
  box(mast,[0,.642,0],[.954,.075,.892],0xa1a6ab)
  for(const d of [-1,1]){
   tube(mast,[d*.32,0,0],[d*.163,cap,0],.062,steel)
   for(let j=0;j<7;j++)tube(mast,[d*(.318-.022*j),j*cap/7,0],[-d*(.296-.022*j),(j+1)*cap/7,0],.019,0x647081)
   box(mast,[0,cap+.442,.948+d*.233],[.587,.057,.068],steel,[0,0,.551])
  }
  post(mast,0,0,cap-.407,cap+.478,.088,steel)
  box(mast,[0,cap+.486,.53],[.163,.163,1.421],apron)
  tube(mast,[0,cap-.312,0],[0,cap+.432,.82],.062,steel)
  for(const s of [-1,1])for(const side of [-1,1]){
   const cx=s*.181,cy=cap-.002+.61*cx,cz=.948+side*.233
   tube(mast,[cx,cy,cz-.074],[cx,cy,cz+.074],.083,coal)
   tube(mast,[cx,cy,cz-.089],[cx,cy,cz+.089],.047,steel)
   tube(mast,[cx,cy,cz-.104],[cx,cy,cz+.104],.022,black)
   tube(mast,[cx,cy,cz-.107],[cx,cy+.426,cz-.107],.022,steel)
  }
  post(mast,0,0,cap+.471,cap+.768,.03,black)
  ball(mast,[0,cap+.793,0],.063,0xff4a2a,null,'light')
 }
 for(const u of [-.075,1.095]){
  const [x,h,z]=alpineCar(u)
  const terminus=part(span,x,h,z)
  const s=u<0?-1:1
  const support=h-height(x,z)+3.75
  softbox(terminus,[s*.658,-.972,0],[2.397,.247,2.248],0x65778a)
  for(const side of [-1,1])for(const face of [-1,1]){
   const x=s*.704+side*.761,z=face*.856
   post(terminus,x,z,-Math.max(1.76,support),2.01,.123,steel,'satin',10)
   box(terminus,[x,-.303,z],[.345,1.112,.34],0xf0f3f2)
   box(terminus,[x,-.151,z],[.346,.089,.342],apron)
  }
  box(terminus,[s*.774,1.824,0],[2.502,.212,2.148],coal)
  softbox(terminus,[s*.774,2.018,0],[2.606,.237,2.297],apron)
  softbox(terminus,[s*.774,2.128,0],[2.671,.058,2.367],white)
  for(const side of [-1,1]){
   tube(terminus,[0,1.59,side*.239-.122],[0,1.59,side*.239+.122],.211,black)
   tube(terminus,[0,1.59,side*.239-.127],[0,1.59,side*.239+.127],.159,steel)
  }
  for(let i=0;i<5;i++)box(terminus,[s*.772+.339*(i-2),.501,-.891],[.32,1.656,.107],ice)
  box(terminus,[s*.721,.713,-.797],[1.613,.563,.09],0x263646)
  for(let i=0;i<3;i++)post(terminus,s*.675+.591*(i-1),.99,-.85,.042,.025,steel)
  tube(terminus,[s*.675-.741,.042,.99],[s*.675+.741,.042,.99],.039,apron)
  print(terminus,[s*.774,1.976,1.153],1.73,.217,s<0?'V A L L E Y   /   0 1':'S U M M I T   /   0 2','#bf2f13','#ffffff')
 }
 softbox(frame,[0,-.467,0],[1.419,.255,.985],coal)
 softbox(frame,[0,-.343,0],[1.551,.446,1.128],apron)
 softbox(frame,[0,-.194,0],[1.578,.049,1.136],0xffc129)
 softbox(frame,[0,.12,0],[1.501,.66,1.112],white,null,glass)
 const glimmer=surface(128,128,(g,w,h)=>{
  const gradient=g.createLinearGradient(5,15,109,91)
  gradient.addColorStop(0,'#668fa4cc');gradient.addColorStop(.254,'#b5e4f98c')
  gradient.addColorStop(.26,'#354e6387');gradient.addColorStop(.7,'#15405b59')
  gradient.addColorStop(.704,'#96c6ed6e');gradient.addColorStop(.823,'#355e706a')
  g.fillStyle=gradient;g.fillRect(0,0,w,h)
 })
 const sheen=new T.MeshBasicMaterial({map:glimmer,color:0xa4d2f2,transparent:true,opacity:.619,depthWrite:false})
 const pane=new T.PlaneGeometry(1.431,.485)
 for(const s of [-1,1]){
  const face=mount(frame,pane,sheen,0,.132,.561*s,false)
  face.rotation.y=s===1?0:pi
  const side=mount(frame,pane,sheen,.756*s,.132,0,false)
  side.rotation.y=s*pi*.5;side.scale.x=.719
 }
 softbox(frame,[0,.457,0],[1.581,.115,1.173],apron)
 softbox(frame,[0,.53,0],[1.458,.08,1.108],white)
 softbox(frame,[0,.596,.167],[.707,.082,.418],0x81919f)
 for(let j=0;j<7;j++)box(frame,[-.255+j*.083,.638,.167],[.029,.008,.311],black)
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   const X=s*.744,Z=k*.55
   post(frame,X,Z,-.399,.449,.051,apron)
   for(const q of [-.111,.351]){
    box(frame,[0,q,Z*1.024],[1.454,.043,.032],coal)
    box(frame,[X*1.018,q,0],[.02,.038,1.072],coal)
   }
   box(frame,[s*.337,.119,Z*1.033],[.048,.562,.043],ice)
   box(frame,[s*.384,.129,Z*1.034],[.028,.527,.041],black)
   tube(frame,[s*.501,-.466,Z*1.07],[s*.501,-.29,Z*1.07],.021,steel)
   ball(frame,[s*.645,-.376,Z*1.016],.052,0xfbe2bd,null,'light')
   post(frame,s*.736,k*.481,-.603,-.481,.06,black)
  }
  box(frame,[s*.752,.119,0],[.031,.579,.055],coal)
  tube(frame,[-.746,-.504,.608*s],[.746,-.504,.608*s],.022,steel)
  tube(frame,[-.694,-.581,.43*s],[.694,-.581,.43*s],.032,black)
 }
 print(frame,[-.001,-.35,.57],.772,.117,'X Q   /   A L P I N E','#c3331a','#fff6e9')
 const lid=part(frame,0,.609,-.283)
 for(const s of [-1,1]){
  tube(lid,[s*.391,0,.058],[s*.099,.57,.15],.063,steel)
  tube(lid,[s*.354,0,.058],[s*.097,.57,.158],.021,black)
  box(lid,[s*.357,-.014,.052],[.208,.103,.234],coal)
 }
 const rack=part(tram,0,y,0)
 for(const s of [-1,1]){
  const z=s*.233
  box(rack,[0,-.123,z],[.791,.094,.138],coal)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.192
   tube(rack,[x,-pulley,z-.086],[x,-pulley,z+.086],pulley,wheelColor)
   tube(rack,[x,-pulley,z-.091],[x,-pulley,z+.091],.046,steel)
   tube(rack,[x,-pulley,z-.109],[x,-pulley,z+.109],.019,coal)
  }
 }
 box(rack,[0,-.198,0],[.22,.128,.572],steel)
 post(tram,0,0,1.073,y-.143,.112,steel)
 tube(tram,[0,1.132,-.202],[0,1.132,.138],.135,black)
 tube(tram,[0,1.132,.12],[0,1.132,.154],.085,trim)
 const sensor=part(frame,0,.037,.599)
 // Paired readouts are rendered from the same course state as the sidebar.
 const metres=meter(b,sensor,[-.301,0,0],.584,.288,'ALTITUDE   /   m')
 const degrees=meter(b,sensor,[.301,0,0],.584,.288,'TEMP   /   °C')
 const pole=part(frame,-.594,.55,.375)
 post(pole,0,0,0,.505,.019,steel)
 for(let j=0;j<6;j++)post(pole,0,0,.129+.039*j,.153+.039*j,.092,white,'satin',14,.871)
 const wind=part(pole,0,.481,0)
 for(let i=0;i<3;i++){
  const x=.161*cos(i*tau/3),z=.161*sin(i*tau/3)
  tube(wind,[0,0,0],[x,0,z],.009,steel)
  ball(wind,[x,0,z],.049,coal)
 }
 return {tram,frame,rack,wind,metres,degrees}
}

export function alpine(scene,assets){
 const rng=randomSource(),b=kit(),{height,rock,detail}=ranges(scene,rng)
 const vapor=atmosphere(scene,rng)
 const {tram,frame:carriage,rack,wind,metres,degrees}=tramway(scene,b,height)
 b.seal()
 let lastLevel=-1
 return {step({t,state},time,dt,instant,camera,level=2){
  tram.position.fromArray(alpineCar(t))
  detail(level,camera,tram.position)
  if(level!==lastLevel){
   lastLevel=level
   for(const [i,cloud] of vapor.children.entries())cloud.visible=level===2||i%(level?2:4)===0
  }
  rack.rotation.set(0,.10849,Math.atan((12.3-1.634*sin(8*pi*t))/20.32),'YXZ')
  wind.rotation.y=time*2.31
  carriage.rotation.z=.011*sin(time*1.748)
  metres(String(state.metres))
  degrees(state.temperature.toFixed(1))
  vapor.position.x=2.81*sin(time*.069)
 },dispose(){rock.dispose()}}
}

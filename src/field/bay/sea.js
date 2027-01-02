import * as T from 'three'
import {V,part,mount,white,surface,wrap,steel,pebble,blue,orange,red,ink,pi,tau,cos,sin} from './kit.js'
import {rand} from '../state.js'

// Real-time bay. The horizon is a procedural sky dome and a succession of
// triangulated islands. An auxiliary camera reflects the pier and sky into
// the water; it shares the scene but never generates another reflection.
const noise=`
 float randomB(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float waveB(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(randomB(i),randomB(i+vec2(1.,0.)),f.x),
             mix(randomB(i+vec2(0.,1.)),randomB(i+1.),f.x),f.y);
 }
 uniform int detail;
 float clouds(vec2 p){
  float v=0.,a=.5;
  for(int i=0;i<5;i++){
   if((detail==0&&i==2)||(detail==1&&i==4))break;
   v+=a*waveB(p);p=p*2.07+vec2(5.32,2.6);a*=.49;
  }
  return v+(detail==0?.105:detail==1?.014:0.);
 }
`
function atmosphere(scene,time,detail){
 const dome=mount(scene,new T.SphereGeometry(285,48,27),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{t:time,detail},
  vertexShader:`varying vec3 wp;
   void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:noise+`
   uniform float t;varying vec3 wp;
   void main(){
    vec3 dir=normalize(wp-cameraPosition);float h=max(0.,dir.y);
    vec3 light=normalize(vec3(-.60,.41,-.58));
    float l=max(0.,dot(dir,light));
    vec3 rgb=mix(vec3(.75,1.14,1.27),vec3(.077,.36,.84),smoothstep(0.,.53,pow(h,.68)));
    rgb=mix(rgb,vec3(.028,.14,.42),smoothstep(.35,1.,h));
    rgb+=vec3(1.4,.98,.52)*(.34*pow(l,7.)+.39*pow(l,33.)+1.1*pow(l,330.)+7.*pow(l,2300.));
    vec2 p=dir.xz/(h+.085)*2.2+vec2(.006*t,0.);
    if(h>.008){
     float q=clouds(p);
     float cover=smoothstep(.48,.72,q)*smoothstep(.01,.12,h)*(1.-smoothstep(.56,.80,h));
     float shade=q;
     if(detail==2)shade=clouds(p+vec2(.12,.05));
     vec3 cloud=mix(vec3(.63,.83,1.12),vec3(2.3,2.23,2.1),smoothstep(.43,.72,shade));
     rgb=mix(rgb,cloud,cover*.92);
    }
    gl_FragColor=vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }),0,0,0,false)
 // Shade only unobstructed sky. The large transparent panes still draw last.
 dome.renderOrder=1000
}

// Periodic height + two derivatives. The moving wave trains share one
// mipmapped normal field; far glints average out instead of shimmering.
export function windField(){
 const N=256,n=N-1,field=new Float32Array(N*N),pixels=new Uint8Array(N*N*4)
 const fade=t=>t*t*(3-2*t)
 const lerp=(a,b,t)=>a+(b-a)*t
 for(let j=0;j<5;j++){
  const f=8<<j,mask=f-1,weight=.58*.535**j
  const seeds=Float32Array.from({length:f*f},(_,i)=>rand(53+i+j*913))
  for(let y=0;y<N;y++){
   const v=y*f/N,b=v|0,t=fade(v-b),a=b*f,d=((b+1)&mask)*f
   for(let x=0;x<N;x++){
    const u=x*f/N,k=u|0,s=fade(u-k),l=(k+1)&mask
    field[y*N+x]+=weight*lerp(lerp(seeds[a+k],seeds[a+l],s),lerp(seeds[d+k],seeds[d+l],s),t)
   }
  }
 }
 const pack=x=>Math.round(Math.min(255,Math.max(0,x)))
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x
  pixels[i*4]=pack(128+(field[y*N+(x-1&n)]-field[y*N+(x+1&n)])*735)
  pixels[i*4+1]=pack(128+(field[(y-1&n)*N+x]-field[(y+1&n)*N+x])*735)
  pixels[i*4+2]=pack(field[i]*218)
  pixels[i*4+3]=255
 }
 const map=new T.DataTexture(pixels,N,N)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
// Use a second index range over the same grid. All LOD changes below are
// draw ranges or uniforms; the vertex buffers and programs stay resident.
function halfGrid(cols,rows){
 const indices=[],stride=cols+1
 for(let y=0;y<rows;y+=2)for(let x=0;x<cols;x+=2){
  const a=y*stride+x,b=a+2*stride
  indices.push(a,b,a+2,b,b+2,a+2)
 }
 return indices
}
export function baySea(scene,renderer,time){
 const detail={value:2},mirrorSize={value:1}
 atmosphere(scene,time,detail)
 const reflection=new T.WebGLRenderTarget(640,360,{depthBuffer:true,stencilBuffer:false})
 const mirror=new T.PerspectiveCamera(),vp=new T.Matrix4()
 const ripples=windField()
 const uniforms={t:time,detail,mirrorSize,waves:{value:ripples},ripple:{value:reflection.texture},transform:{value:vp},mirrorStrength:{value:0}}
 const plane=new T.PlaneGeometry(410,410,100,100),seaCount=plane.index.count
 plane.setIndex([...plane.index.array,...halfGrid(100,100)])
 plane.setDrawRange(0,seaCount)
 const water=mount(scene,plane,new T.ShaderMaterial({
  uniforms,vertexShader:`
  uniform float t; uniform mat4 transform;varying vec4 coord;varying vec3 wp;
  void main(){
   wp=(modelMatrix*vec4(position,1.)).xyz;
   coord=transform*vec4(wp,1.);
   wp.y=.043*sin(.74*wp.x+wp.z*.23+t*1.05)+.036*cos(1.36*wp.z-.45*wp.x+.78*t)+.02*sin(.52*wp.z+1.2*wp.x-t);
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }`,fragmentShader:`
   uniform int detail;uniform float t,mirrorStrength,mirrorSize;uniform sampler2D ripple,waves;varying vec3 wp;varying vec4 coord;
   void main(){
    vec3 ray=cameraPosition-wp;float dist=length(ray);vec3 eye=ray/max(.001,dist);
    vec2 p=wp.xz;
    vec3 a=texture2D(waves,p*vec2(.043,.107)+t*vec2(.008,-.025)).rgb;
    vec3 b=texture2D(waves,vec2(p.x*.108+p.y*.042,p.y*.247-p.x*.052)-t*vec2(.018,-.043)).rgb;
    vec3 c=vec3(.5,.5,b.z);
    if(detail!=0)c=texture2D(waves,p.yx*vec2(.604,.279)+vec2(.024,.038)*t).rgb;
    float height=.54*a.z+.32*b.z+.14*c.z;
    vec2 slope=(a.xy-.5)*vec2(.225,.478)+(b.xy-.5)*vec2(.162,.344)+(c.yx-.5)*vec2(.128,.19);
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    vec3 incoming=reflect(-eye,n);
    float f=pow(clamp(1.-dot(eye,n),0.,1.),4.);
    vec3 sky=mix(vec3(.069,.253,.482),vec3(.68,.91,1.18),pow(clamp(1.-incoming.y,0.,1.),4.));
    vec2 uv=coord.xy/max(.001,coord.w)*.5+.5+n.xz*vec2(.061,.099);
    vec2 edge=min(uv,1.-uv);
    float weight=smoothstep(.003,.063,min(edge.x,edge.y));
    if(mirrorStrength>0.)sky=mix(sky,texture2D(ripple,clamp(uv,.003,.997)*mirrorSize).rgb,weight*mirrorStrength);
    float depth=detail==0?.4:texture2D(waves,p*.009).z;
    float shore=clamp(1.01-.021*length(p-vec2(0.,3.))+.53*(depth-.4),0.,1.);
    vec3 base=mix(vec3(.005,.067,.144),vec3(.002,.243,.239),shore);
    base*=.61+height*.64;
    float pier=max(abs(p.x)-14.7,abs(p.y+.85)-5.68);
    float sides=max(abs(abs(p.x)-20.7)-5.79,abs(p.y+.45)-4.75);
    float rock=length(vec2(abs(p.x)-12.566,p.y-19.745))-1.31;
    float nearShore=min(min(pier,sides),rock);
    base*=.27+.73*smoothstep(.0,3.6,nearShore+.36*a.z);
    float l=clamp(dot(incoming,normalize(vec3(-.67,.47,-.6))),0.,1.);
    float sun=.71*pow(l,106.)+6.8*pow(l,1780.);
    float crest=smoothstep(.56,.87,height+.21*(c.z-.5));
    float foam=(1.-smoothstep(.01,.95,nearShore-.137*sin(2.24*t+p.x*1.27)))*smoothstep(.403,.846,b.z*.42+c.z*.79);
    vec3 rgb=mix(base,sky,.109+.684*f)+.048*crest+sun*vec3(1.,.884,.719);
    if(detail==0){
     // The pier casts a soft contact tint even without a mirror pass.
     float pierShade=1.-smoothstep(0.,4.1,min(pier,sides)+.62*(a.z+b.z-.85));
     rgb*=mix(vec3(1.),vec3(.53,.76,.77),pierShade);
     foam*=.62;
    }
    rgb=mix(rgb,vec3(.747,1.12,1.2),.72*foam);
    rgb=mix(rgb,vec3(.73,.975,1.169),smoothstep(69.,175.,dist));
    gl_FragColor=vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }),0,0,0,false)
 water.renderOrder=900
 water.rotation.x=-pi/2
 const dir=V()
 const lastView=new T.Matrix4(),lastProjection=new T.Matrix4()
 let reflected=-1,lastWall=-Infinity
 function reflect(camera,skip,force=false,level=2){
  const changed=detail.value!==level
  if(changed){
   detail.value=level
   plane.setDrawRange(level?0:seaCount,level?seaCount:seaCount/4)
   // Reuse one target. Draw into a smaller rectangle for the intermediate tier.
   mirrorSize.value=level===1?.625:1
   reflection.viewport.set(0,0,640*mirrorSize.value,360*mirrorSize.value)
   reflection.scissor.copy(reflection.viewport)
   reflection.scissorTest=level===1
  }
  // The lightest tier keeps the Fresnel sky, sun glitter and foam but
  // skips the entire mirror pass including all buildings and boats.
  const forward=camera.getWorldDirection(dir)
  if(!level||camera.position.y<.2||forward.y>.24){uniforms.mirrorStrength.value=0;return}
  const elapsed=time.value-reflected,interval=level===1?.144:.08,wall=performance.now()*.001
  if(!force&&!changed&&uniforms.mirrorStrength.value&&elapsed>=0&&elapsed<interval){
   // With ambient motion paused the clock stands still even while orbiting.
   if(elapsed>0||wall-lastWall<interval||(lastView.equals(camera.matrixWorld)&&lastProjection.equals(camera.projectionMatrix)))return
  }
  lastView.copy(camera.matrixWorld);lastProjection.copy(camera.projectionMatrix)
  reflected=time.value;lastWall=wall
  mirror.position.copy(camera.position);mirror.position.y*=-1
  dir.y*=-1
  mirror.up.set(0,-1,0);mirror.lookAt(dir.add(mirror.position))
  mirror.projectionMatrix.copy(camera.projectionMatrix);mirror.updateMatrixWorld()
  vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const hide=skip.filter(o=>o.visible)
  const auto=renderer.shadowMap.autoUpdate,needs=renderer.shadowMap.needsUpdate
  const old=renderer.getRenderTarget()
  try{
   water.visible=false;hide.forEach(o=>o.visible=false)
   renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(reflection)
   renderer.render(scene,mirror)
   uniforms.mirrorStrength.value=.92
  }finally{
   renderer.setRenderTarget(old);water.visible=true;hide.forEach(o=>o.visible=true)
   renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=needs
  }
 }
 return {reflect,dispose:()=>{reflection.dispose();ripples.dispose()}}
}

// Shore, ridges and trees are built once, in matching world coordinates.
// Bake the distant diffuse lighting into the vertices and canopy texture.
// The bay's normal distance fog still responds to the moving camera.
function headlands(root){
 const lattice=Float32Array.from({length:65536},(_,i)=>rand(i+235))
 const blend=(a,b,t)=>a+(b-a)*t
 const fade=x=>x*x*(3-2*x)
 function hill(x,y){
  const a=Math.floor(x),b=Math.floor(y),u=fade(x-a),v=fade(y-b)
  const l=(b&255)<<8,m=((b+1)&255)<<8,p=a&255,q=(a+1)&255
  return blend(blend(lattice[l+p],lattice[l+q],u),blend(lattice[m+p],lattice[m+q],u),v)
 }
 const stone=wrap(surface(256,256,(g,w,h)=>{
  const o=g.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,p=i*4
   const grain=hill(x*.125,y*.125)*41+hill(x*.25,y*.25)*46+hill(x*.5,y*.5)*60+lattice[i]*76
   const c=98+grain*.94
   o.data[p]=c;o.data[p+1]=c+2;o.data[p+2]=c-1;o.data[p+3]=255
  }
  g.putImageData(o,0,0)
 }),4,4)
 const land=new T.MeshBasicMaterial({map:stone,vertexColors:true})
 // Four separate silhouettes, with shaded undergrowth and sunlit crowns.
 const atlas=surface(512,256,g=>{
  let k=23
  const random=()=>lattice[(k++&65535)]
  for(let i=0;i<4;i++){
   const c=64+i*128
   g.fillStyle='#172823';g.fillRect(c-3,71,6,183)
   for(let j=0;j<50;j++){
    const v=(49-j)/49,wide=i%2?.16+.8*v**.81:Math.sqrt(1-(v*2-1)**2)
    const x=c+(random()-.5)*73*wide,y=26+v*188
    const size=(7+random()*13)*(.55+.45*wide)
    g.fillStyle='#142e27';g.beginPath();g.moveTo(c-3,y+32);g.lineTo(x,y-5);g.lineTo(c+3,y+30);g.fill()
    for(let n=0;n<55;n++){
     const a=random()*tau,r=Math.sqrt(random())*size
     const u=r*cos(a),w=r*sin(a),lit=.78-v*.64-.29*(u+w)/size+random()*.26
     g.fillStyle=lit>.96?'#b8c666':lit>.78?'#899e4e':lit>.62?'#5c803e':lit>.42?'#395e38':lit>.24?'#224332':'#162e29'
     g.beginPath();g.arc(x+u,y+w,1+random()*4.3,0,tau);g.fill()
    }
   }
  }
 })
 const woods=new T.MeshBasicMaterial({map:atlas,alphaTest:.44,side:T.DoubleSide,vertexColors:true})
 const deep=new T.Color(0x243f45),rock=new T.Color(0xafab90),clay=new T.Color(0x807459)
 const dark=new T.Color(0x142f2c),light=new T.Color(0x78963f),beach=new T.Color(0xf4cf91)
 const mist=new T.Color(0x517390)
 const sun=V(-.88,1,.28).normalize(),n=V(),tint=new T.Color()
 const islands=[]
 function island(x,z,r,h,seed){
  const cols=54,rows=44
  const geo=new T.PlaneGeometry(2,2,cols,rows)
  geo.rotateX(-pi/2)
  const p=geo.attributes.position,paint=[],pos=V(),e=V(),f=V()
  const patch=part(root,x,0,z)
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),v=p.getZ(i),u=seed+a*2.17,w=v*1.8
   const coast=.27*(hill(u,w)-.55)+.13*(hill(u*3,w*3)-.49)+.063*(hill(u*7,w*7)-.55)
   const d=1-Math.hypot(a,v)+coast
   const ridge=1-Math.abs(2*hill(u+3,w+1)-1)
   const band=.24*(hill(u*3+9,w*3+8)-.5)+.13*(hill(u*7+53,w*7)-.5)+.053*(hill(u*13,w*13)-.5)
   const lift=d*(.35+ridge*.68)+band*Math.min(1,Math.max(0,.24+2.5*d))
   const skirt=1-Math.max(Math.abs(a),Math.abs(v))
   const y=Math.max(-.23,Math.min(-.23+skirt*15,h*lift-.44))
   p.setXYZ(i,a*r,y,v*r*.77)
  }
  geo.computeVertexNormals()
  for(let i=0;i<p.count;i++){
   pos.fromBufferAttribute(p,i)
   const {x:a,y,z:v}=pos
   n.fromBufferAttribute(geo.attributes.normal,i)
   const groveLight=hill(.29*a,.29*v),sunny=n.dot(sun)
   const cover=hill(.19*a,.22*v)+.23*hill(a,v)+.95*n.y
   const bright=.17+1.02*Math.max(0,sunny)+.17*lattice[i+seed]
   tint.copy(dark).lerp(light,.11+.66*groveLight).multiplyScalar(bright)
   if(cover<1.06||y<.44+groveLight*.75)tint.copy(rock).lerp(deep,.29+.62*lattice[i]).multiplyScalar(bright)
   if(y<.63&&n.y>.89&&groveLight>.41)tint.copy(beach).lerp(clay,.56*lattice[i+seed]).multiplyScalar(.69+.6*sunny)
   if(y<.15)tint.lerp(deep,.48)
   tint.lerp(mist,.061+.055*(1-Math.max(0,sunny)))
   paint.push(tint.r,tint.g,tint.b)
  }
  // Barycentric placement anchors roots to the actual visible triangle,
  // including sloped ridges. Crossed cards stay legible from either side.
  const indices=geo.index.array,limit=indices.length/3*8
  const grove=new Float32Array(3*limit),uv=new Float32Array(2*limit),leaves=new Uint8Array(3*limit),tri=new Uint16Array(1.5*limit)
  let l=0
  const outcrops=[],facets=[],shade=[],coords=[]
  for(let j=0;j<indices.length;j+=3){
   const i=j/3,k=i+seed*157
   let u=lattice[k],w=lattice[k+729]
   if(u+w>1){u=1-u;w=1-w}
   pos.fromBufferAttribute(p,indices[j]).multiplyScalar(1-u-w)
   pos.addScaledVector(e.fromBufferAttribute(p,indices[j+1]),u).addScaledVector(f.fromBufferAttribute(p,indices[j+2]),w)
   const {x:a,y,z:v}=pos
   if(y<.65){
    // Weathered ledges break up the waterline, clustered on exposed points.
    if(y<-.16||lattice[k+1389]>.38||hill(a*.18,v*.18)<.43)continue
    const base=p.count+outcrops.length/3,span=.11+.47*lattice[k+759]
    const rise=span*(.29+.44*lattice[k+438])
    for(let m=0;m<5;m++){
     const angle=tau*m/5+i,c=cos(angle),s=sin(angle)
     const reach=span*(.73+.53*lattice[k+199*m])
     const u=c*reach,w=s*reach*.59
     const edge=y+rise*(.14+.86*lattice[k+37*m]),cap=.28+.32*lattice[k+28*m]
     outcrops.push(a+u,y-span*.48,v+w,a+cap*u,edge,v+cap*w)
     const factor=(.36+.59*Math.max(0,-c+.28*s))*(.63+.57*lattice[k+69])
     tint.copy(deep).lerp(rock,y<.08?.28:.65).multiplyScalar(factor)
     shade.push(.019,.026,.035,tint.r,tint.g,tint.b)
     coords.push(u*.2,w*.2-.12,u*.2,w*.2)
     const l=base+2*m,q=base+2*((m+1)%5)
     facets.push(l,l+1,q,q,l+1,q+1)
     if(m>0&&m<4)facets.push(base+1,q+1,l+1)
    }
    continue
   }
   if(n.fromBufferAttribute(geo.attributes.normal,indices[j]).y<.58)continue
   const cluster=hill(.36*a,.39*v)
   if(lattice[k+3673]>.09+1.13*cluster)continue
   const kind=lattice[k+894]*4|0
   const height=(.35+.49*lattice[k+315])*(.74+.72*cluster)
   const radius=height*(kind%2?.37:.58)
   const lum=.25+.69*Math.max(0,n.dot(sun))+.36*lattice[k+295]
   for(let d=0;d<2;d++){
    const angle=i*3.4+d*pi/2,dx=radius*cos(angle),dz=radius*sin(angle),base=y-height*.14
    grove.set([a-dx,base,v-dz,a+dx,base,v+dz,a+dx,base+height,v+dz,a-dx,base+height,v-dz],3*l)
    const left=kind*.25+.005,right=left+.24
    uv.set([left,0,right,0,right,1,left,1],2*l)
    leaves.fill(Math.min(255,lum*255),3*l,3*l+12)
    tri.set([l,l+1,l+2,l,l+2,l+3],1.5*l)
    l+=4
   }
  }
  if(facets.length){
   geo.setAttribute('position',new T.Float32BufferAttribute([...p.array,...outcrops],3))
   geo.setAttribute('uv',new T.Float32BufferAttribute([...geo.attributes.uv.array,...coords],2))
  }
  const full=indices.length+facets.length,reduced=halfGrid(cols,rows)
  geo.setIndex([...indices,...facets,...reduced])
  geo.setDrawRange(0,full)
  geo.deleteAttribute('normal')
  geo.setAttribute('color',new T.Float32BufferAttribute([...paint,...shade],3))
  mount(patch,geo,land,0,0,0,false)
  const trees=new T.BufferGeometry()
  trees.setAttribute('position',new T.BufferAttribute(grove.slice(0,3*l),3))
  trees.setAttribute('color',new T.BufferAttribute(leaves.slice(0,3*l),3,true))
  trees.setAttribute('uv',new T.BufferAttribute(uv.slice(0,2*l),2))
  // Spread the first third of the cards across the whole island. Draw both
  // faces of each selected tree so side views retain the crossed silhouette.
  const count=1.5*l,ordered=new Uint16Array(count)
  let cursor=0
  for(let off=0;off<3;off++)for(let q=12*off;q<count;q+=36){
   ordered.set(tri.subarray(q,q+12),cursor);cursor+=12
  }
  trees.setIndex(new T.BufferAttribute(ordered,1))
  const canopy=mount(patch,trees,woods,0,0,0,false)
  islands.push({x,z,r,geo,canopy,full,coast:indices.length,reduced:reduced.length,count,far:false})
 }
 // A low, hazy ridge closes gaps between the islands without intersecting
 // the navigation course or projecting into the open sky.
 const rim=new T.CylinderGeometry(146,144,1,512,1,true),p=rim.attributes.position,shades=[]
 const haze=new T.Color(.73,.975,1.169),ridge=new T.Color(.37,.577,.76)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),high=p.getY(i)>0
  const y=.3+6*hill(x*.045,z*.045)+3.7*hill(z*.12,x*.12)+1.7*hill(x*.26,z*.26)+.95*lattice[i%512]
  p.setY(i,high?y:-1)
  tint.copy(ridge).lerp(haze,high?.1:1)
  shades.push(tint.r,tint.g,tint.b)
 }
 rim.setAttribute('color',new T.Float32BufferAttribute(shades,3))
 mount(root,rim,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false}),0,0,0,false)
 for(const [i,[x,z,r,h]] of [[-46,-53,29,16],[-70,-29,21,9],[0,-69,40,18],[53,-48,30,19],[68,11,21,9],[-62,0,21,8],[-58,51,28,14],[49,64,25,11],[-10,91,39,12],[-25,-93,34,30]].entries())island(x,z,r,h,63+7*i)
 return (level,camera)=>{
  for(const island of islands){
   const {x,z,r,geo,canopy,full,coast,reduced,count}=island
   const point=camera?.position
   const distance=point?Math.hypot(point.x-x,point.z-z,point.y)-r:60
   // Avoid toggling between silhouettes when the camera rests near a boundary.
   island.far=distance>(island.far?49:56)
   const coarse=level===0&&island.far
   geo.setDrawRange(coarse?full:0,coarse?reduced:level===2||level===1&&!island.far?full:coast)
   // Only the dense terrain uses planted geometry. The coarse grid carries
   // baked forest colours so no detached trunks remain over the hillside.
   canopy.visible=!coarse
   const fraction=level===2?1:level===0?1/3:island.far?.5:.78
   canopy.geometry.setDrawRange(0,12*Math.ceil(count*fraction/12))
  }
 }
}

export function horizon(scene,b){
 const root=part(scene)
 const terrain=headlands(root)
 const {post,ball,ring}=b
 const turns=[]
 for(let i=0;i<5;i++){
  const x=12+i*7.6,z=-20-i*1.8
  const wind=part(root,x,0,z)
  post(wind,0,0,-.4,.7,.87,pebble);post(wind,0,0,.64,9.4,.285,white,'satin',14,.59)
  post(wind,0,0,.7,1.13,.52,orange);ring(wind,[0,1,0],.62,.04,steel)
  softHead(wind)
  function softHead(g){b.softbox(g,[0,9.56,-.23],[.76,.68,1.57],white)}
  const rotor=part(wind,0,9.57,.61)
  ball(rotor,[0,0,0],[.31,.31,.43],white)
  const blade=new T.Shape()
  blade.moveTo(-.094,.19);blade.lineTo(-.28,1.3);blade.quadraticCurveTo(-.16,2.6,.004,4.04);blade.lineTo(.105,3.98);blade.quadraticCurveTo(.23,1.47,.116,.25)
  const geo=new T.ExtrudeGeometry(blade,{depth:.064,bevelEnabled:false,curveSegments:4})
  for(let j=0;j<3;j++)b.piece(rotor,geo,[0,0,0],[1,1,1],white,[0,0,tau*j/3])
  turns.push(rotor)
 }
 // Research vessels sail on the far side of the observation course.
 const boats=[]
 for(let i=0;i<5;i++){
  const g=part(root)
  b.softbox(g,[0,.14,0],[.95,.44,2.88],i%2?blue:ink)
  b.softbox(g,[0,.36,0],[.98,.15,2.78],white)
  post(g,0,0,.25,4.15,.027,steel)
  const shape=new T.Shape();shape.moveTo(-.08,.78);shape.lineTo(.03,4.08);shape.lineTo(1.1,.72)
  const sail=mount(g,new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:i%3?white:0xff9955,side:T.DoubleSide}))
  sail.rotation.y=.61
  g.rotation.y=-.77+i*.38;boats.push(g)
 }
 return (time,level=2,camera)=>{
  terrain(level,camera)
  turns.forEach((o,i)=>o.rotation.z=time*(.46+i*.022)+i*4.52)
  boats.forEach((o,i)=>{
   const a=time*.014+i*1.34
   o.position.set(34*cos(a),.046*sin(2.6*time+i),8+34*sin(a))
   o.rotation.z=.069*sin(1.8*time+i);o.rotation.y=-a+pi
  })
 }
}

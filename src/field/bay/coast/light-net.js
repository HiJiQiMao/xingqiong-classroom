import * as T from 'three'

// Send a square bundle of parallel rays through a tiled refracting surface.
// Store the convergences only once. At run time two differently oriented
// projections drift across the terrain and the metalwork in world space.
export function causticMap(){
 const size=256,mask=size-1
 const energy=new Float32Array(size*size),bytes=new Uint8Array(size*size)
 const n=2*size,waves=[[6,1,3.1,.46],[2,7,3.9,2.217],[-5,4,2.16,5.36],[8,-2,1.3,.114],[-11,7,.891,1.005],[6,12,1.07,1.57],[11,6,.759,4.78],[-4,-13,.627,.915],[16,-9,.413,3.014]]
 const values=waves.map(([x,y,amp,offset])=>{
  const table=new Float32Array(n)
  for(let i=0;i<n;i++)table[i]=Math.cos(Math.PI*2*i/n+offset)
  const d=amp/Math.hypot(x,y)
  return {x,y,table,a:x*d,b:y*d}
 })
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let u=x*.5,v=y*.5
  for(let i=0;i<values.length;i++){
   const w=values[i],f=w.table[(x*w.x+y*w.y)&(n-1)]
   u+=f*w.a;v+=f*w.b
  }
  const a=Math.floor(u),b=Math.floor(v),p=u-a,q=v-b
  const left=a&mask,right=(a+1)&mask,top=(b&mask)*size,low=((b+1)&mask)*size
  energy[top+left]+=(1-p)*(1-q)
  energy[top+right]+=p*(1-q)
  energy[low+left]+=(1-p)*q
  energy[low+right]+=p*q
 }
 for(let i=0;i<bytes.length;i++)bytes[i]=Math.round(Math.min(255,Math.max(0,(energy[i]-3.83)*20)))
 const map=new T.DataTexture(bytes,size,size,T.RedFormat)
 map.generateMipmaps=true;map.wrapS=map.wrapT=T.RepeatWrapping
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

export const veilLight=`
 uniform float t,night,torch;
 uniform sampler2D sea,caustics;
 uniform vec3 target;
 vec3 scattering(vec3 dir){
  float k=clamp(.49+.62*dir.y,.0,1.);
  float window=pow(max(0.,dot(dir,normalize(vec3(-.79,1.,-.57)))),4.);
  vec3 water=mix(vec3(.002,.019,.036),vec3(.012,.232,.312),k*k);
  water+=vec3(.044,.163,.155)*window;
  return water*mix(vec3(1.),vec3(.158,.209,.311),night);
 }
 // Parallel shafts sampled at two depths create parallax around the cage.
 vec3 shafts(vec3 pos,vec3 dir){
  vec2 uv=vec2(pos.x-.24*pos.z+.536*pos.y,pos.z+.43*pos.y);
  vec3 a=texture2D(sea,.099*uv+vec2(-.006,.0047)*t).rgb;
  vec3 b=texture2D(sea,.071*uv.yx+vec2(.012,.005)*t).rgb;
  float glow=smoothstep(.361,.629,a.z*.63+b.z*.37);
  float band=texture2D(sea,uv*vec2(.284,.029)+.016*b.xy-vec2(.009,.0007)*t).z;
  float rayDepth=smoothstep(-5.5,.6,pos.y);
  return vec3(.033,.119,.106)*glow*(.47+.864*band)*(.42+.44*rayDepth+.24*dir.y)*(1.-.807*night);
 }
 float focusLight(vec3 p){
  vec2 u=p.xz+vec2(.686,.46)*p.y;
  vec3 a=texture2D(sea,u*.098+t*vec2(.007,.009)).rgb;
  vec3 b=texture2D(sea,u.yx*.116+t*vec2(-.011,.008)+.036*a.xy).rgb;
  float net=texture2D(caustics,u*.188+vec2(.029,-.017)*t+.045*b.xy).r;
  float net2=texture2D(caustics,vec2(.29*u.y,-.29*u.x)+vec2(-.026,.019)*t-.036*a.xy).r;
  return (net*.89+net2*.464)*(.37+.887*smoothstep(.22,.67,a.z*.37+.63*b.z));
 }
 vec3 distant(vec3 dir){
  vec3 p=cameraPosition+dir*8.15;
  float haze=clamp(.5+.652*dir.y,0.,1.);
  return scattering(dir)+shafts(p,dir)*(.474+.571*haze);
 }
`
export function horizonVolume(scene,uniforms,filmEnd){
 const veil=new T.Mesh(new T.SphereGeometry(49,26,14),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:`
   varying vec3 dir;
   void main(){
    dir=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
   }`,
  fragmentShader:veilLight+`
   varying vec3 dir;
   void main(){
    gl_FragColor=vec4(distant(normalize(dir)),1.);
   `+filmEnd
 }))
 veil.frustumCulled=false;veil.renderOrder=991
 scene.add(veil)
}

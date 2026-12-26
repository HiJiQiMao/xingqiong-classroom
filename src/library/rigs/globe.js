import {dragPath} from './path-drag.js'
import {T,C,D,TAU,PI,fmt,sin,cos,max,abs,point,put,span,linePoints,platePaint} from './kit.js'
const maps=new Map()
export function imageMap(name,l){
 let rec=maps.get(name)
 if(!rec){
  rec={wait:new Set(),loaded:false,owners:new WeakSet(),users:0}
  const ready=()=>{rec.loaded=true;for(const cb of rec.wait)cb?.();rec.wait.clear()}
  rec.map=new T.TextureLoader().load(window.textures?.[name]||'./assets/'+name,ready,undefined,ready)
  rec.map.userData.shared=true;rec.map.anisotropy=4;maps.set(name,rec)
 }
 if(!rec.owners.has(l)){
  rec.owners.add(l);rec.users++
  const refresh=l.invalidate
  if(!rec.loaded)rec.wait.add(refresh)
  l.onRelease?.(()=>{
   rec.wait.delete(refresh);rec.users--
   if(!rec.users){rec.map.dispose();maps.delete(name)}
  })
 }
 return rec.map
}
const worldVert=`varying vec2 tex;
varying vec3 normalW;
varying vec3 normalEye;
void main(){tex=uv;normalW=normalize(mat3(modelMatrix)*normal);normalEye=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const worldFrag=`varying vec2 tex;varying vec3 normalW;varying vec3 normalEye;
uniform sampler2D dayMap;uniform sampler2D clouds;uniform sampler2D nightMap;uniform vec3 sunDir;uniform float shade;uniform float cloudAmount;
void main(){
 vec3 n=normalize(normalW);float mu=dot(n,normalize(sunDir));float edge=max(0.,1.-normalize(normalEye).z);
 vec3 albedo=texture2D(dayMap,tex).rgb;float water=smoothstep(.012,.13,albedo.b-albedo.r);
 float vapor=texture2D(clouds,tex).r;
 vec3 sea=.78*albedo*vec3(.48,.83,1.18)+vec3(.004,.081,.21);
 vec3 lit=mix(albedo*1.06,sea,water);lit=mix(lit,vec3(.92,.965,1.),smoothstep(.02,.84,vapor)*cloudAmount);
 vec3 cities=texture2D(nightMap,tex).rgb;
 vec3 night=vec3(.009,.021,.068)+lit*vec3(.054,.094,.165)+pow(cities,vec3(1.29))*vec3(2.32,1.46,.57);
 vec3 color=mix(night,lit*(.55+.61*max(mu,0.)),mix(1.,smoothstep(-.047,.05,mu),shade));
 color+=vec3(.022,.18,.44)*pow(edge,1.8)+vec3(.42,.79,1.)*pow(edge,9.)*.9;
 gl_FragColor=vec4(color,1.);
}`
export function globe(l,group,r,shade=0,cloudAmount=.34){
 const uniform={dayMap:{value:imageMap('earth.jpg',l)},nightMap:{value:imageMap('2k_earth_nightmap.jpg',l)},clouds:{value:imageMap('2k_earth_clouds.jpg',l)},sunDir:{value:point(-.4,.28,.96)},shade:{value:shade},cloudAmount:{value:cloudAmount}}
 const earth=l.mesh(new T.SphereGeometry(r,128,88),new T.ShaderMaterial({uniforms:uniform,vertexShader:worldVert,fragmentShader:worldFrag,toneMapped:false}),[0,0,0],group)
 earth.rotation.y=-PI/2
 l.mesh(new T.SphereGeometry(1.16*r,104,56),new T.ShaderMaterial({vertexShader:worldVert,fragmentShader:`varying vec3 normalEye;void main(){float h=max(0.,length(normalize(normalEye).xy)*1.16-.998);gl_FragColor=vec4(.12,.53,1.,.6*exp(-h*23.));}`,side:T.BackSide,transparent:true,depthWrite:false,toneMapped:false}),[0,0,0],group)
 return {earth,light:uniform.sunDir.value}
}
export function geoPoint(r,lat,lon){return [r*cos(lat*D)*sin(lon*D),r*sin(lat*D),r*cos(lat*D)*cos(lon*D)]}
function latitude(l,world,r,a,color,alpha=.62,width=.011){return l.hoop([0,sin(a*D)*r,0],cos(a*D)*r,width,l.light(color,alpha),world,'y')}
function longitude(l,world,r,a,color,alpha=.52,width=.011){return l.tube(Array.from({length:67},(_,k)=>geoPoint(r,k*180/66-90,a)),width,l.light(color,alpha),world)}
function stars(l){const cloud=new T.BufferGeometry(),pts=[];for(let j=1;j<570;j++){const a=j*2.39996,b=Math.acos(1-2*j/571);pts.push(11.25*sin(b)*cos(a),11.25*sin(b)*sin(a),11.25*cos(b))}
 cloud.setAttribute('position',new T.Float32BufferAttribute(pts,3));l.root.add(new T.Points(cloud,new T.PointsMaterial({size:1.2,color:0xbce0ff,transparent:true,opacity:.5,sizeAttenuation:false})))
}
export function coordinates(l,{group:g,index:i}){
 const time=g==='geoPlus'&&i===9,tropics=g==='geoPlus'&&i===2,world=l.group(),R=2.32,grid=R+.011,ref=tropics?0:time?0:30,range=time?90:60
 stars(l);const {earth,light}=globe(l,world,R,tropics||time?1:0,.37)
 for(let j=-165;j<=180;j+=15)longitude(l,world,grid,j,j?C.pearl:C.mint,j?.21:.97,j?.005:.018)
 for(let k=-75;k<=75;k+=15)latitude(l,world,grid,k,k?C.pearl:C.mint,k?.22:.97,k?.005:.016)
 const guide=l.group([0,0,0],world),track=tropics?null:longitude(l,guide,grid+.018,0,C.yellow,.95,.017)
 const pointer=l.marker([0,0,0],.075,C.yellow,world),tag=l.callout([0,0,0],'',C.yellow,world,[1.16,.71])
 if(tropics){
  for(const s of [-1,1]){latitude(l,world,grid+.015,s*23.44,C.yellow,.8,.016);latitude(l,world,grid+.015,s*66.56,C.sky,.89,.013)
   l.callout(geoPoint(grid,s*23.44,-53),s>0?'北回归线':'南回归线',C.yellow,world,[-.98,.28]);l.callout(geoPoint(grid,s*66.56,-18),s>0?'北极圈':'南极圈',C.sky,world,[-.89,s*.34],'detail')}
 }else {
  latitude(l,world,grid+.013,ref,C.yellow,.91,.017)
  l.callout(geoPoint(grid,58,0),'0° 经线',C.mint,world,[-1.08,.41]);l.callout(geoPoint(grid,ref,-61),time?'赤道 · 0°':'北纬 30°',C.pearl,world,[-.98,-.14]);if(!time)l.callout(geoPoint(grid,0,42),'赤道',C.mint,world,[.94,-.43],'detail')
 }
 l.handle(earth,hit=>{const a=world.worldToLocal(hit.point.clone()).normalize();return tropics?(Math.asin(a.y)/D+23.44)/46.88:(Math.atan2(a.x,a.z)/D+range)/(2*range)},'沿指定经纬线选点')
 dragPath(l,pointer,tropics?'在回归线间拖动直射点':'沿纬线拖动观测点',v=>geoPoint(R+.068,tropics?46.88*v-23.44:ref,tropics?0:(2*v-1)*range))
 const beam=tropics?l.arrow([0,0,0],[0,0,1],.033,l.light(C.yellow)):null
 return {size:[7.58,5.79],pose:[tropics?.61:0,tropics?.053:.176,1],update(t){const lon=tropics?0:Math.round(2*range*t)-range,lat=tropics?46.88*t-23.44:ref,pos=geoPoint(R+.068,lat,lon),name=lon===0?'0°':`${lon<0?'西经':'东经'} ${abs(lon)}°`
  put(pointer,pos);put(tag.anchor,pos);guide.rotation.y=lon*D;tag.text=name
  if(time){light.set(0,0,1);const minutes=720+4*lon,clock=[Math.floor(minutes/60),minutes%60].map(x=>String(x).padStart(2,'0')).join(':');tag.text=`${name} · ${clock}`;return `本初子午线 12:00 · 当地太阳时 ${clock} · 每度相差 4 分钟`}
  if(tropics){light.set(...pos).normalize();beam.between(geoPoint(4.08,lat,0),pos);tag.text=`直射 ${lat?lat>0?'北纬':'南纬':''} ${fmt(abs(lat))}°`;return `${tag.text} · ${abs(lat)>23.43?'位于回归线上':abs(lat)<.01?'位于赤道上':'位于热带内'}`}
  return `${name} · 北纬 30° · ${lon<0?'向东接近本初子午线':lon>0?'东经度数向东增加':'经过本初子午线'}`
 }}
}
export function seasons(l){
 const trackRadius=3.39,R=.615,axis=l.group(),earthFrame=l.group([0,0,0],axis),inclination=23.44*D
 stars(l);axis.rotation.x=inclination;const {light}=globe(l,earthFrame,R,1,.69)
 const sunMap=imageMap('2k_sun.jpg',l);sunMap.colorSpace=T.SRGBColorSpace
 l.mesh(new T.SphereGeometry(.866,68,56),new T.MeshBasicMaterial({map:sunMap,color:0xffe7bf,toneMapped:false}))
 const corona=l.keep(platePaint((g,w,h)=>{const grad=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);for(const [p,c] of [[0,'#ffffbf80'],[.38,'#ffdf6c87'],[.47,'#fe752755'],[.71,'#ff5e1216'],[1,'#e9480100']])grad.addColorStop(p,c);g.fillStyle=grad;g.fillRect(0,0,w,h)}))
 const halo=new T.Sprite(new T.SpriteMaterial({map:corona,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));halo.scale.setScalar(4.37);l.root.add(halo)
 const P=t=>[trackRadius*cos(TAU*t),0,-trackRadius*sin(TAU*t)],names=['春分','夏至','秋分','冬至']
 l.hoop([0,0,0],trackRadius,.014,l.light(C.sky,.62),undefined,'y');latitude(l,axis,R+.015,0,C.sky,.95,.012)
 l.cylinder([0,-.941,0],[0,.946,0],.014,l.light(C.mint),axis);l.marker([0,.941,0],.045,C.yellow,axis);l.callout([0,.941,0],'北极方向',C.mint,axis,[.94,.28])
 for(let j=0;j<24;j++){const pt=P(j/24),s=j%6===0;const bead=l.ball(pt,s?.095:.038,l.light(s?C.yellow:C.sky));l.handle(bead,j/24,'定位节气');if(!s)continue
  l.callout(pt,names[j/6],C.yellow,undefined,[[.7,-.62],[.08,.65],[-.7,-.65],[.39,-.65]][j/6]);const a=P(j/24+.034),b=P(j/24+.048);l.cone(a,b,.073,l.light(C.sky))}
 dragPath(l,earthFrame,'沿公转轨道拖动地球',P)
 const ray=l.arrow([1,0,0],[2,0,0],.028,l.light(C.yellow));return {size:[10.46,6.76],pose:[.39,.612,1],update(t){const a=P(t);put(axis,a);light.set(...a).negate().normalize();earthFrame.rotation.y=t*TAU*3
   ray.between(geoPoint(.98,0,t*360+90),a.map(q=>q*(1-(R+.064)/trackRadius)))
   const delta=Math.asin(sin(inclination)*sin(TAU*t))/D,position=t*4,near=Math.round(position)%4,name=abs(position-Math.round(position))<.006?names[near]:names[Math.floor(position)%4]+'至'+names[(Math.floor(position)+1)%4]
   return `${name} · 太阳直射${abs(delta)<.005?'赤道':(delta>0?'北纬 ':'南纬 ')+fmt(abs(delta))+'°'} · 地轴指向不变`
 }}
}

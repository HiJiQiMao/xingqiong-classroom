import {T,PI,TAU,platePaint,put,cos,sin,clamp} from './kit.js'
// Glass, socket, tungsten filament, contact light and halo on one shared lamp assembly.
export function miniatureLamp(l,u){
 const {mat,cylinder:rod,glass,ball,brushed,mesh,hoop,tube}=l
 const steel=brushed(0xc0ccdd),white=mat(0xf1f5fb,.19,.24),aluminum=mat(0xe0e9f8,.58,.29),brass=mat(0xe6ac42,.83,.22),copper=mat(0xbd6529,.84,.225)
 const cylinder=(x,y,z,r,h,m,parent)=>rod([x,y,z],[x,y+h,z],r,m,parent,42)
  for(const [y,r,h,m]of [[.263,.584,.077,steel],[.34,.529,.127,white],[.467,.464,.051,aluminum],[.514,.413,.198,white],[.71,.35,.065,steel],[.773,.304,.216,brass]])cylinder(0,y,0,r,h,m,u)
  for(let k=0;k<5;k++)hoop([0,.796+k*.041,0],.298,.021,copper,u,'y')
  const outline=[[.278,.961],[.285,1.095],[.348,1.202],[.55,1.412],[.65,1.567],[.692,1.756],[.67,1.96],[.565,2.13],[.438,2.258],[.261,2.347],[.101,2.389],[0,2.397]]
  const surface=new T.SplineCurve(outline.map(p=>new T.Vector2(...p))).getPoints(62)
  const jacket=new T.MeshPhysicalMaterial({color:0xaddefc,transparent:true,opacity:.27,roughness:.089,clearcoat:.98,clearcoatRoughness:.041,metalness:.06,envMapIntensity:1.68,depthWrite:false,side:T.DoubleSide})
  const shell=mesh(new T.LatheGeometry(surface,76),jacket,[0,0,0],u);hoop([0,1.004,0],.288,.019,glass(0x93cef8,.68),u,'y')
  cylinder(0,.96,0,.108,.351,glass(0xb0e5ff,.65),u);ball([0,1.27,0],[.16,.084,.159],glass(0xb4ddff,.61),u)
  for(const s of [-1,1])tube([[.053*s,.956,0],[.071*s,1.248,0],[.263*s,1.523,0],[.303*s,1.872,0]],.021,brushed(0x776150),u)
  const wire=new T.MeshStandardMaterial({color:0xaa5620,metalness:.51,roughness:.32,emissive:0xff9226})
  const winding=Array.from({length:135},(_,k)=>{const a=k/134;return [-.306+.612*a,1.872-.135*sin(PI*a)+.047*sin(a*TAU*12),.047*cos(a*TAU*12)]});tube(winding,.018,wire,u)
  const flare=platePaint((g,W,H)=>{const gr=g.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);for(const [v,c]of [[0,'#fffdecfb'],[.09,'#fff3aaa6'],[.24,'#ffbf4672'],[.56,'#ff963734'],[1,'#fc952900']])gr.addColorStop(v,c);g.fillStyle=gr;g.fillRect(0,0,W,H)},192,192)
  const halo=new T.Sprite(new T.SpriteMaterial({map:flare,transparent:true,depthWrite:false,toneMapped:false}));put(halo,[0,1.786,0]);u.add(halo);halo.renderOrder=2
  const pool=new T.PointLight(0xffb55a,1,2.91,1.6);put(pool,[0,1.76,.03]);u.add(pool)
 return {shell,shine(v){const factor=clamp(v);wire.emissiveIntensity=factor*5;pool.intensity=factor*3.66;halo.material.opacity=factor*.88;halo.scale.setScalar(1.54+factor*1.28);jacket.color.set(0x9fd4fe).lerp(new T.Color(0xffbd50),factor);jacket.emissive.set(0xffac39);jacket.emissiveIntensity=factor*.63;}}
}

import * as T from 'three'
import {part,V,white,ice,ink,blue,marine,black,orange,steel,cyan,red,yellow,brass,pebble,pi,tau,cos,sin,wrap,surface,mount} from './kit.js'
import {bench,tank,handle,meter} from './machine.js'
import {submersible} from '../ocean/sub.js'
import {waterLighting} from '../ocean/light.js'

function ballastWing(g,b,s){
 const {post,box,tube,ring,ball,pipe}=b
 const leg=part(g,s*3.63,0,0)
 post(leg,0,.11,1.83,4.26,.175,orange,'satin',24)
 post(leg,0,.11,2.69,3.35,.197,ink)
 for(const level of [2.21,2.51,3.61,3.93])ring(leg,[0,level,.11],.182,.023,steel)
 for(const z of [-.38,-.69]){
  post(leg,0,z,1.74,4.89,.066,brass)
  for(let j=0;j<7;j++)post(leg,0,z,2+j*.42,2.061+j*.42,.087,steel)
 }
 pipe(leg,[[0,4.03,.11],[0,4.47,.11],[0,4.81,-.235],[0,4.48,-.69],[0,4.02,-.69]],.067,steel)
 return handle(b,leg,[0,2.984,.428],.239)
}
export function diving(root,b,time){
 const unit=part(root,-9.6,0,-.244)
 const {post,box,tube,ring,ball,pipe}=b
 bench(unit,b,7.88,'潜航浮力舱','01',1.69)
 const fluid=tank(b,unit,[0,1.728,-.07],6.53,3.48,2.593,time)
 const taps=[-1,1].map(s=>ballastWing(unit,b,s))
 const sub=submersible(waterLighting(time),true)
 // Paired hose couplings and the bolts on each transparent service hatch
 // stay attached to the pressure vessels while the hull is disassembled.
 const detail=part(sub.root)
 for(const x of [-.724,.518])for(const s of [-1,1]){
  const z=.708*s
  const cap=x+.23
  post(detail,cap,.42*s,.605,.673,.082,steel,'metal',16)
  post(detail,cap,.42*s,.672,.7,.071,brass,'metal',16)
  for(const dx of [-.546,.546])for(const dy of [-.559,0,.559]){
   tube(detail,[x+dx,dy,z-.023*s],[x+dx,dy,z+.021*s],.028,steel,'metal',6)
   tube(detail,[x+dx,dy,z+.021*s],[x+dx,dy,z+.027*s],.013,black,'satin',6)
  }
  for(const y of [-.51,.51])box(detail,[x,y,z-.03*s],[1.026,.021,.026],0x405664)
 }
 const fraction={value:0}
 const windowMaterial=new T.ShaderMaterial({
  uniforms:{t:time,level:fraction},
  vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;uniform float t,level;
   void main(){
    float wave=(sin(7.3*st.x+2.4*t)+.47*sin(13.9*st.x-3.19*t))*.009;
    float depth=level+wave-st.y;
    if(depth<-.003)discard;
    float rim=exp(-max(0.,depth)*67.);
    float glow=.5+.5*cos(10.*st.x+.42*sin(5.*st.y+1.23*t)+2.*st.y);
    float edge=pow(abs(st.x*2.-1.),7.);
    vec3 color=mix(vec3(.004,.086,.225),vec3(.022,.63,.72),exp(-depth*1.8));
    color+=vec3(.021,.068,.105)*(glow*glow+edge);
    color+=vec3(.64,.84,.91)*rim;
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
 for(const x of [-.724,.518])mount(detail,new T.PlaneGeometry(1.022,.989),windowMaterial,x,0,.668,false)
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,7,4),b.paint(0xbdfaff,.2,.123,{transparent:true,opacity:.59,depthWrite:false}),54)
 bubbles.frustumCulled=false;detail.add(bubbles)
 const drop=new T.Object3D()
 sub.root.scale.setScalar(.899);unit.add(sub.root)
 // Sliding launch lugs withdraw as the craft is released.
 const cradle=part(unit,0,1.893,-.07)
 for(const s of [-1,1]){
  box(cradle,[0,0,s*.779],[5.317,.098,.098],pebble,null,'metal')
  for(const x of [-1.55,1.343])post(cradle,x,s*.779,-.125,.163,.042,steel)
 }
 const starboard=meter(b,unit,[2.81,1.366,1.389],1.29,.538,'BALLAST  /  t')
 const port=meter(b,unit,[-2.78,1.366,1.389],1.326,.538,'MASS   /   t')
 const arrows=part(unit)
 const lift=part(arrows,-.325,0,1.047),weight=part(arrows,.379,0,1.047)
 for(const [j,a] of [lift,weight].entries()){
  if(j)a.rotation.z=pi
  post(a,0,0,.03,.91,.04,j?0xffad21:0x66ffde,'light')
  post(a,0,0,.9,1.15,.134,j?0xffad21:0x66ffde,'light',18,.008)
 }
 let prev=-1,split=0,extension=0
 // The inspection rail presents the model in front of the test tank. A common
 // rail frame keeps the pressure vessels and the water readout in register.
 const guides=part(unit)
 for(const x of [-1.239,1.093])for(let j=0;j<6;j++){
  const y=1.007+j*.128
  post(guides,x,.307,y,y+.073,.012,cyan,'light',6)
 }
 for(const s of [-1,1])for(let j=0;j<6;j++){
  const x=s*(1.181+j*.152)
  tube(guides,[x,0,0],[x+.081*s,0,0],.014,0xbbffff,'light',6)
 }
 const toward=(start,goal,step)=>start+Math.sign(goal-start)*Math.min(Math.abs(goal-start),step)
 return {root:unit,step({t,phase,mode,state,spread=1},clock,selected,dt,instant){
  const out=selected&&(mode===3||mode===1)
  const goal=out?(mode===3?spread:1):0
  extension=instant?+out:toward(extension,+out,dt*1.49)
  split=instant?goal:toward(split,goal,dt*1.08)
  const rail=extension*extension*(3-2*extension)
  const y=3.343+.31*state.dy*(1-rail),z=-.077+3.149*rail
  sub.root.position.set(.055,y,z)
  sub.update(clock,{fraction:t,split},'outside')
  detail.visible=split>.002
  fraction.value=t;bubbles.visible=t>0
  if(detail.visible&&t){
   for(let j=0;j<54;j++){
    const y=(clock*(.183+.03*(j%7))+j*.38196)%1
    const x=(j%2?.518:-.724)+.4*sin(j*6.814)+.019*cos(3*y+clock+j)
    drop.position.set(x,-.493+t*y*.963,.681)
    drop.scale.setScalar((.006+.002*(j%5))*Math.min(1,t*15,(1-y)*13))
    drop.updateMatrix();bubbles.setMatrixAt(j,drop.matrix)
   }
   bubbles.instanceMatrix.needsUpdate=true
  }
  guides.visible=split>.866
  guides.position.set(.055,y,z)
  arrows.visible=selected&&mode===2&&extension<.12;arrows.position.y=y
  weight.scale.y=state.mass/100
  if(prev!==t){
   starboard((t*40).toFixed(1));port((80+t*40).toFixed(1));prev=t
  }
  cradle.position.y=1.866-Math.min(.15,phase*.65)
  for(const tap of taps)tap.rotation.z=t*6.6
  fluid(clock)
 }}
}
export function hydro(root,b,time){
 const unit=part(root,-2.775,0,-.3)
 const {post,box,tube,ring,ball,pipe,print,softbox}=b
 bench(unit,b,4.72,'静水测压台','02')
 const fluid=tank(b,unit,[-.346,1.933,-.216],3.137,2.57,2.394,time)
 const rulers=surface(128,1024,(g,w,h)=>{
  g.fillStyle='#0c2846';g.fillRect(0,0,w,h)
  g.font='bold 37px "Segoe UI"';g.textAlign='right';g.textBaseline='middle'
  for(let i=0;i<=50;i++){
   const y=30+i*(h-60)/50
   g.fillStyle=i%5?'#9eb9cb':'#e8f8ff'
   g.fillRect(1,y-1,i%5?18:42,i%5?2:4)
   if(i%5===0)g.fillText((i/50).toFixed(1),118,y)
  }
 })
 box(unit,[.896,3.334,1.083],[.476,2.484,.089],steel)
 b.plate(unit,[.896,3.334,1.135],[.433,2.467],rulers,null,true)
 for(const s of [-1,1]){
  const x=-.41+s*.377
  post(unit,x,-.644,4.54,5.32,.042,steel)
  tube(unit,[x,5.1,-1.896],[x,5.1,.032],.082,marine)
 }
 softbox(unit,[-.395,5.108,.045],[1.18,.494,.814],orange)
 box(unit,[-.395,5.066,.447],[.928,.279,.064],ink)
 for(let j=0;j<8;j++)box(unit,[-.719+j*.094,5.066,.488],[.034,.203,.032],pebble)
 post(unit,-.406,.107,4.74,5.04,.224,steel)
 const stem=part(unit,-.406,4.54,.107)
 post(stem,0,0,-1,0,.085,steel)
 const probe=part(unit,-.406,0,.107)
 post(probe,0,0,.057,.571,.168,ice,'metal',32)
 post(probe,0,0,.568,.79,.19,orange,'satin',32)
 post(probe,0,0,.009,.074,.144,black)
 for(const y of [.093,.179,.509,.55,.798,.879])ring(probe,[0,y,0],y<.778?.171:.101,.018,ink)
 post(probe,0,0,.77,.947,.105,steel)
 post(probe,0,0,-.02,.011,.13,cyan,'light',32)
 tube(probe,[0,.012,.135],[.015,.012,1.032],.01,0x97e6ff,'light')
 tube(probe,[.012,.012,1.032],[1.109,.012,1.032],.013,0x8ff7ff,'light')
 ball(probe,[1.091,.012,1.032],.031,0xbaf7ff,null,'light')
 const gauge=part(unit,1.731,3.32,.689)
 post(gauge,0,-.18,-1.44,1.387,.113,steel)
 softbox(gauge,[0,0,.06],[1.093,2.226,.374],marine)
 const display=meter(b,gauge,[0,.735,.309],1.068,.544,'WATER  /  kPa')
 const dial=surface(384,384,(g,v)=>{
  const enamel=g.createRadialGradient(v*.37,v*.41,10,v*.47,v*.49,v*.54)
  enamel.addColorStop(0,'#ffffff');enamel.addColorStop(.76,'#edf2f0');enamel.addColorStop(1,'#879fa9')
  g.fillStyle=enamel;g.fillRect(0,0,v,v)
  g.translate(v*.5,v*.5);g.font='bold 32px Arial';g.textAlign='center';g.textBaseline='middle'
  for(let i=0;i<=50;i++){
   const a=pi*(.77+i*.0292)
   g.fillStyle=i>39?'#cf3923':'#0c3858'
   if(i%10===0)g.fillText(i/5,123*cos(a),123*sin(a))
   g.save();g.rotate(a);g.fillRect(177,0,i%5?-15:-26,i%5?3:6);g.restore()
  }
  g.fillStyle='#0c3858';g.fillText('kPa',0,91)
 })
 const needle=part(gauge,0,-.102,.419)
 tube(gauge,[0,-.102,.2],[0,-.102,.394],.445,ice,'metal',52)
 const face=mount(gauge,new T.CircleGeometry(.412,64),new T.MeshBasicMaterial({map:dial}),0,-.102,.396,false)
 ring(gauge,[0,-.102,.403],.43,.026,steel,[0,0,0])
 ring(gauge,[0,-.102,.418],.407,.011,ink,[0,0,0])
 for(let j=0;j<4;j++){
  const angle=pi/4+pi*j/2,x=.485*cos(angle),y=-.102+.485*sin(angle)
  tube(gauge,[x,y,.255],[x,y,.295],.031,steel,'metal',12)
  box(gauge,[x,y,.296],[.043,.009,.005],black,[0,0,angle])
 }
 box(needle,[.169,0,0],[.395,.034,.017],red)
 ball(needle,[0,0,.022],.049,black)
 const tap=handle(b,gauge,[0,-.817,.44],.176)
 for(const x of [-1.64,-1.379])pipe(unit,[[x,1.88,-1.45],[x,3.8,-1.48],[x,4.694,-1.3],[-.752,5.091,-.196]],.037,brass)
 return {root:unit,step({t},clock){
  probe.position.y=4.488-2.321*t
  stem.scale.y=Math.max(.005,4.77-probe.position.y-.816);stem.position.y=4.77
  needle.rotation.z=pi*(-.77-1.46*t)
  tap.rotation.z=t*tau;display((10*t).toFixed(1));fluid(clock)
 }}
}

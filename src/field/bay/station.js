import * as T from 'three'
import {part,V,white,ice,ink,blue,marine,black,orange,steel,cyan,red,yellow,brass,pebble,pi,tau,cos,sin,wrap,surface} from './kit.js'

function deckMap(g,w,h){
 g.fillStyle='#8197a9';g.fillRect(0,0,w,h)
 for(let i=0;i<26000;i++){
  const x=(173*i)%w,y=(57*i+Math.floor(i/71))%h
  g.fillStyle=i%2?'#f6f8fb18':'#192b4419';g.fillRect(x,y,1+(i%5),1)
 }
 g.strokeStyle='#283f59';g.lineWidth=2;g.strokeRect(0,0,w,h)
 g.strokeStyle='#e0f4ff';g.lineWidth=1;g.strokeRect(1.4,1.4,w-2.8,h-2.8)
 for(const x of [9,w-9])for(const y of [9,h-9]){
  g.fillStyle='#405565';g.beginPath();g.arc(x,y,2.6,0,tau);g.fill()
  g.fillStyle='#dce7ec';g.fillRect(x-1,y,2,1)
 }
}
function solar(g,w,h){
 g.fillStyle='#132747';g.fillRect(0,0,w,h)
 for(let u=0;u<8;u++)for(let v=0;v<5;v++){
  const a=w/8,b=h/5,x=u*a,y=b*v
  const grad=g.createLinearGradient(x,y,x+a,y+b)
  grad.addColorStop(0,'#305587');grad.addColorStop(1,'#0e2147')
  g.fillStyle=grad;g.fillRect(x+1,y+1,a-2,b-2)
  g.fillStyle='#9fc6e279';g.fillRect(x+1,y+b*.5,a-2,1);g.fillRect(x+1,y+b*.22,a-2,1)
  for(let i=1;i<15;i++){g.fillStyle='#84b1d644';g.fillRect(x+a*i/15,y+1,.7,b-2)}
 }
}
export function runway(g,b,span,x,z,y=1.015){
 const {box}=b
 box(g,[x,y,z],[span,.015,.21],ink)
 for(let j=-span/2+.18;j<span/2-.03;j+=.28)box(g,[x+j,y+.01,z],[.119,.014,.255],yellow,[0,-.56,0])
}
function dock(g,b,a,c,depth=1.08){
 const {box,softbox,post,tube,ball}=b
 softbox(g,[0,.51,0],[a,.9,c],0x394f62)
 softbox(g,[0,.75,0],[a+.045,.34,c+.047],white)
 const floor=b.paint(white,.16,.52,{map:wrap(surface(256,256,deckMap),a/1.6,c/1.6)})
 box(g,[0,.91,0],[a,.18,c],0xffffff,null,floor)
 for(const side of [-1,1]){
  const z=side*c*.5
  box(g,[0,.38,z],[a-.09,.08,.09],orange)
  for(let i=-a/2+.62;i<=a/2;i+=1.82){
   post(g,i,z,-.32,.7,.196,black,'dull')
   box(g,[i,.58,z+side*.113],[.21,.68,.191],ink)
   for(const y of [.47,.75])tube(g,[i,y,z],[i,y,z+side*.213],.036,steel)
  }
  for(let i=-a/2+1.44;i<a*.5;i+=5.5){
   for(const d of [-.27,.27])post(g,i+d,z-side*.328,1,1.233,.072,black)
   box(g,[i,1.207,z-side*.328],[.86,.119,.21],yellow)
  }
 }
}
export function guard(g,b,a,d,n,height=.91){
 const {tube,ball}=b
 const pos=(t,y)=>[a[0]+(d[0]-a[0])*t,1+y,a[1]+(d[1]-a[1])*t]
 for(let i=0;i<=n;i++){
  tube(g,pos(i/n,0),pos(i/n,height),.035,steel)
  tube(g,pos(i/n,0),pos(i/n,.125),.072,marine)
 }
 for(const y of [height*.47,height])tube(g,pos(0,y),pos(1,y),y===height?.045:.023,y===height?yellow:steel,'satin')
}
export function site(scene,b){
 const shell=part(scene),roof=part(shell),facade=part(shell)
 const {box,softbox,tube,post,ring,ball,pipe,print,shade}=b
 const metal='metal',lamp='light',glass='glass'
 const pier=part(shell,0,0,-.85)
 dock(pier,b,29.6,11.4)
 for(const s of [-1,1]){
  const island=part(shell,s*20.7,0,-.45)
  dock(island,b,11.6,9.5)
  for(const x of [-14.84,14.84])box(shell,[x,.95,-.46],[.62,.11,8.81],steel)
  guard(island,b,[-5.5,-4.49],[5.5,-4.49],8)
  guard(island,b,[5.52*s,-4.49],[5.52*s,4.09],6)
  guard(island,b,[-5.5,4.03],[-3.6,4.03],2)
  guard(island,b,[3.6,4.03],[5.5,4.03],2)
  for(let j=0;j<7;j++)box(shell,[14.83*s,1.025,-3+j*.84],[.54,.05,.14],yellow)
 }
 for(const x of [-12,-6,0,6,12]){
  shade(shell,[x,1.007,-4.5],6,2)
  box(shell,[x,1.008,3.27],[4.57,.018,.083],white)
 }
 for(const s of [-1,1]){
  guard(shell,b,[s*14.26,4.3],[s*10.75,4.3],3)
  guard(shell,b,[s*14.32,-6.09],[s*14.32,-2.86],3)
  // Service bollards and orange life rings
  ring(shell,[s*12.93,1.53,4.39],.324,.078,0xff520d,[0,0,0],'satin')
  for(const j of [-1,1])for(const k of [-1,1]){
   box(shell,[s*12.93+j*.229,1.53+k*.229,4.428],[.087,.154,.095],white,[0,0,-k*j*.77])
  }
  for(let j=0;j<5;j++)box(shell,[s*13.97,1.01,1.17+j*.4],[.65,.016,.22],white)
 }
 runway(shell,b,19.8,0,4.52)
 // The sea-facing wall is glazed and all braces retract with the wall.
 const wallZ=-4.76
 box(shell,[0,1.65,wallZ],[27.5,1.28,.25],white)
 box(shell,[0,2.24,wallZ+.16],[27.5,.18,.165],marine)
 box(shell,[0,4.08,wallZ],[27.45,3.94,.068],0x429fd9,null,glass)
 for(const z of [wallZ,2.36]){
  const owner=z>0?facade:shell
  for(const x of [-13.6,-6.49,-.7,5.89,13.6]){
   box(owner,[x,3.56,z],[.31,5.12,.27],white)
   box(owner,[x,3.56,z+.14],[.165,5.12,.06],ink)
   box(owner,[x,1.49,z],[.53,.96,.5],blue)
   for(let i=0;i<3;i++)box(owner,[x,1.23+i*.26,z+.255],[.53,.112,.026],yellow)
  }
  for(const y of [2.19,4.05,5.9])box(owner,[0,y,z],[27.33,.13,.17],ink)
  for(let i=-13;i<=13;i++)box(owner,[i,4.12,z],[.058,3.76,.12],steel)
 }
 for(const x of [-13.62,13.62]){
  const side=part(facade,x,0,-1.21)
  box(side,[0,3.88,0],[.07,3.93,7.1],0x5397bf,null,glass)
  box(side,[0,1.5,0],[.21,1,7.1],white)
  for(let i=-3;i<=3;i++)box(side,[0,3.56,i],[.15,5.05,.1],steel)
 }
 box(facade,[0,4.05,2.38],[27.1,3.91,.07],0x286498,null,glass)
 box(facade,[0,1.48,2.38],[27.1,.97,.25],white)
 box(facade,[0,3.45,2.361],[27.09,5,.077],0x0a2747)
 const panes=new T.MeshPhysicalMaterial({color:0x27618c,metalness:.71,roughness:.122,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:1.28})
 for(let i=-13;i<=13;i++){
  for(const y of [2.34,3.24,4.15,5.06])box(facade,[i,y,2.412],[.963,.851,.037],(i+15)%3?0xc5e2eb:0xa8c4d5,null,panes)
  box(facade,[i,3.85,2.43],[.044,4.12,.074],ice)
 }
 softbox(facade,[0,4.01,2.61],[9.9,2.93,.31],marine)
 print(facade,[0,4.43,2.78],8.82,1.03,'星 穹   ·   海 湾 科 考 站','#042b51')
 print(facade,[0,3.46,2.78],7.91,.48,'X I N G Q I O N G    /    B A Y    L A B','#042b51','#67e1ff')
 for(const x of [-6.15,6.15])box(facade,[x,4,2.589],[.067,2.91,.111],0x86ebff,null,lamp)
 // Overhead cable trays, continuous task lighting and the rear truss.
 for(const y of [5.38,5.9,6.32])box(shell,[0,y,-4.55],[27.6,.166,.24],y>6?white:blue)
 for(let j=-13;j<=13;j++){
  tube(shell,[j-.51,5.38,-4.55],[j+.49,5.9,-4.55],.042,ice)
  tube(shell,[j-.51,5.9,-4.55],[j+.49,5.38,-4.55],.042,steel)
 }
 for(const y of [2.53,2.83,3.03]){
  tube(shell,[-13.58,y,-4.36],[13.58,y,-4.36],y===2.83?.083:.058,y===2.53?orange:steel)
  for(let i=-13;i<=13;i+=2)tube(shell,[i-.06,y,-4.36],[i+.06,y,-4.36],.108,ink)
 }
 for(let i=-13;i<=13;i+=2.6){
  box(shell,[i,5.72,-4.35],[2.23,.051,.091],0xdffbff,null,lamp)
  box(shell,[i,1.59,-4.59],[2.4,1.07,.09],ice)
  for(let j=0;j<6;j++)box(shell,[i+.65,1.35+j*.087,-4.52],[.65,.032,.068],steel)
 }
 const cells=b.paint(white,.32,.227,{map:surface(512,256,solar)})
 softbox(roof,[0,6.2,-1.15],[27.97,.49,7.88],white)
 for(let i=0;i<=55;i++)box(roof,[i*.487-13.37,6.466,-1.17],[.053,.066,7.422],0xb6c6d0)
 for(const z of [-4.99,2.7]){
  box(roof,[0,6.3,z],[28.01,.183,.25],blue)
  box(roof,[0,6.028,z],[27.98,.082,.26],ink)
  for(let j=-13;j<=13;j+=2.6)box(roof,[j,6.31,z+.146],[1.64,.04,.031],0x80e5ff,null,lamp)
 }
 for(const z of [-3.38,-1.2,1.023])for(let i=0;i<5;i++){
  const x=4.72*i-9.6
  box(roof,[x,6.673,z],[4.59,.13,1.99],steel,[.095,0,0])
  box(roof,[x,6.745,z],[4.51,.023,1.93],white,[.095,0,0],cells)
 }
 for(const x of [-12.76,12.76]){
  for(const dz of [-2.82,-1.26,.34,1.53]){
   post(roof,x,dz,6.43,6.73,.492,ice)
   post(roof,x,dz,6.73,6.81,.409,ink)
   ring(roof,[x,6.79,dz],.432,.042,ice)
   for(let i=0;i<7;i++)box(roof,[x,6.82,dz-.285+i*.1],[.52,.047,.044],pebble)
  }
 }
 const mast=part(shell,-12.6,0,-5.43),radar=part(mast,0,9.43,0)
 for(const dx of [-.32,.32])for(const dz of [-.32,.32]){
  tube(mast,[dx,.94,dz],[dx*.44,9.2,dz*.44],.058,white)
  for(let j=0;j<8;j++){
   const f=1-.07*j
   tube(mast,[dx*f,1+j,dz*f],[-dx*(f-.07),2+j,dz*(f-.07)],.027,steel)
  }
 }
 post(mast,0,0,8.9,9.54,.19,steel);post(mast,0,0,9.03,9.18,.34,orange)
 b.softbox(radar,[0,0,0],[3.27,.182,.395],white)
 for(const s of [-1,1])box(radar,[s*1.547,0,0],[.094,.19,.391],red)
 post(radar,0,0,.06,.51,.05,steel);ball(radar,[0,.6,0],.115,0xff542b,null,lamp)
 const dish=part(shell,11.4,0,-5.72)
 post(dish,0,0,1,7.9,.184,white)
 const head=part(dish,0,7.91,0)
 const shape=new T.LatheGeometry(Array.from({length:13},(_,i)=>new T.Vector2(.13*i,.004*i*i)),42)
 const dishMat=b.paint(0xf1f6ff,.24,.38,{side:T.DoubleSide});head.add(new T.Mesh(shape,dishMat))
 head.rotation.x=.67;head.rotation.z=-.56
 for(let i=0;i<3;i++)tube(head,[1.13*cos(i*tau/3),.31,1.13*sin(i*tau/3)],[0,1.77,0],.031,steel)
 post(head,0,0,1.51,1.96,.16,orange)
 return {shell,move(time,reveal){
   radar.rotation.y=.89*time
   roof.position.z=-8.1*reveal;roof.position.y=.65*sin(reveal*pi)+.24*reveal
   facade.position.y=-6.44*reveal;facade.visible=reveal<.976
  }}
}

import {T,C,PI,TAU,fmt,cos,sin,clamp,collection,platePaint} from './kit.js'
import {beaker,fill,bulbGlass,slide,seed} from './labware.js'
import {dial} from './instruments.js'

export function columnHeight(t){const pressure=.5+.5*t;return {pressure,height:760*pressure}}
export function barometer(l){
 const metal=l.brushed(0xd2dbe4),navy=l.enamel(0x123b60),brass=l.brushed(0xe3a253),silver=l.mat(0x9eb0bc,.91,.119)
 const x=-1.585,zero=-1.419,span=3.71,atmosphere=1.969,scale=span/760
 l.platform(-2.114,6.756,3.16)
 const bath=beaker(l,[x,-2.097,0],1.025,1.173,{scale:false,lip:false})
 l.cylinder([x,-1.999,0],[x,zero,0],.969,silver,l.root,80);l.hoop([x,zero-.021,0],.937,.032,silver,l.root,'y')
 const skin=bulbGlass(l,l.root,[[.203,-1.815],[.192,-1.804],[.192,2.537],[.185,2.64],[.144,2.721],[.087,2.766],[.01,2.779]])
 skin.position.x=x
 l.cylinder([x,-1.813,0],[x,-1.805,0],.197,l.glass(0x355978,.378),l.root,40,true)
 const column=l.cylinder([x,zero,0],[x,zero+span,0],.155,silver,l.root,48)
 const crown=l.ball([x,zero+span,0],[.154,.062,.154],silver,l.root,42)
 const ladder=l.group([x+.514,zero,-.105]);l.box([0,.13+span/2,0],[.446,span+.57,.086],metal,ladder,.033)
 const map=l.keep(platePaint((a,w,h)=>{
  a.fillStyle='#f2f8fc';a.fillRect(0,0,w,h);a.font='600 47px Arial';a.textBaseline='middle';a.textAlign='right'
  for(let j=0;j<=800;j+=10){
   const y=h*(1-(j*scale+.117)/(span+.515)),bright=j===760||j===380
   a.fillStyle=bright?'#b33719':'#213a4e';a.fillRect(0,y-1.7,bright||j%100===0?82:j%50===0?56:34,bright?6:4)
   if(bright||j%100===0&&Math.abs(380-j)>20)a.fillText(j,208,y,113)
  }
  a.fillStyle='#294159';a.fillText('mm',195,59)
 },224,2136))
 l.mesh(new T.PlaneGeometry(.413,span+.515),new T.MeshBasicMaterial({map,toneMapped:false}),[0,span/2+.14,.047],ladder)
 l.cylinder([x+.514,-2.078,-1.103],[x+.514,2.54,-1.103],.068,metal)
 for(const y of [-.704,2.493]){
  l.cylinder([x+.514,y,-1.103],[x+.514,y,-.236],.068,metal)
  l.box([x+.295,y,-.277],[.763,.144,.345],navy,l.root,.043)
  l.hoop([x,y,0],.222,.034,brass,l.root,'y')
 }
 const level=l.group([x,zero,0]);l.hoop([0,0,0],.227,.031,l.light(C.coral),level,'y')
 l.cylinder([.203,0,0],[.374,0,0],.018,l.light(C.red),level,8)
 const tip=l.marker([-.295,0,0],.071,C.blue,level)
 const d=dial(l,[atmosphere,.438,.363],1.136,'atm',.5,1,5)
 l.cylinder([atmosphere,-1.93,-.125],[atmosphere,.41,-.125],.107,metal)
 l.cylinder([atmosphere,-2.076,0],[atmosphere,-1.916,0],.869,navy,l.root,62)
 const adjust=l.group([atmosphere,-1.318,.095]);l.cylinder([0,0,-.242],[0,0,.322],.18,brass,adjust)
 l.cylinder([0,0,.304],[0,0,.44],.324,navy,adjust,48);l.cylinder([0,0,.439],[0,0,.476],.283,l.enamel(C.blue),adjust,48)
 l.box([0,.187,.488],[.035,.15,.018],l.light(C.white),adjust,.009)
 const force=[-.654,.518].map(z=>l.arrow([x-.704,-.33,z],[x-.704,zero+.101,z],.022,l.light(C.gold)))
 const reading=l.callout([-.226,0,0],'',C.coral,level,[-1.197,.284]);l.callout([0,.674,.837],'槽内液面 · 0 mm',C.blue,bath.g,[-1.076,-.65])
 const empty=l.callout([x,2.485,.017],'近似真空',C.steel,l.root,[-1.19,.448],'detail')
 const pressure=l.callout([.78,.254,.117],'',C.gold,d.body,[.971,.948])
 for(const part of [skin,column,tip,level])l.drag(part,'上下拖动液面，改变外界气压',(delta,v)=>v+delta.y/(span*.5))
 slide(l,adjust,'左右拖动蓝色旋钮调整气压',2.423);l.handle(adjust,(_,v)=>v<.5?1:0,'对照标准气压和半个标准气压')
 return {pose:[.219,.147,1],center:[0,.141,0],size:[8.426,6.334],update(t){
  const value=columnHeight(t),H=value.height*scale
  column.position.y=zero+H/2;column.scale.y=H;crown.position.y=level.position.y=zero+H
  adjust.rotation.z=PI*(.766-1.532*t);d.set(value.pressure)
  for(const [j,z] of [-.654,.518].entries())force[j].between([x-.668,zero+.15+value.pressure*1.18,z],[x-.668,zero+.088,z])
  reading.text=fmt(value.height,1)+' mm';pressure.text=fmt(value.pressure,2)+' atm';empty.anchor.position.y=(zero+H+2.667)/2
  return `外压 ${pressure.text} · 汞柱高度差 ${reading.text}`
 }}
}
// Constant net volume 0.01 mm³. Convert directly into nm using
// 1 cm² = 100 mm² and 1 mm = 10^6 nm. The drawn film has a constant volume
// after a fixed vertical magnification. Its rim is normalised by area.
export function filmMeasure(t){const area=50+200*t;return {area,thickness:100/area,radius:Math.sqrt(area/Math.PI)}}
const rawShape=a=>1+.072*sin(3*a)+.047*sin(5*a+.68)+.019*cos(11*a)
const N=192
const shapeFactor=Math.sqrt(Math.PI/(.5*sin(TAU/N)*Array.from({length:N},(_,j)=>rawShape(TAU*j/N)*rawShape(TAU*(j+1)/N)).reduce((a,b)=>a+b)))
export const boundary=a=>rawShape(a)*shapeFactor
export function oilFilm(l){
 const x=-1.734,base=-1.146,R=2.319,sea=.93,g=l.group([x,base+sea,0]),metal=l.brushed(),navy=l.enamel(0x0a4575)
 const tank=beaker(l,[x,base,0],R,1.124,{scale:false,lip:false,shadow:true});fill(l,tank,0x229bcc,.44,(sea-.087)/(1.124-.087))
 l.hoop([x,base+.051,0],R-.031,.064,metal,l.root,'y')
 const outline=new T.Shape(),pts=[]
 for(let j=0;j<N;j++){
  const a=TAU*j/N,b=boundary(a),u=b*cos(a),v=b*sin(a);pts.push([u,.043,v]);if(j)outline.lineTo(u,-v);else outline.moveTo(u,-v)
 }
 outline.closePath();pts.push(pts[0])
 const film=l.group([0,.018,0],g)
 const face=l.mesh(new T.ShapeGeometry(outline),l.mat(0xf0bd47,.22,.205,{transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide}),[0,.025,0],film);face.rotation.x=-PI/2;face.renderOrder=4
 const rim=l.tube(pts,.012,l.enamel(0xd68a17),film);rim.renderOrder=5
 const dot=l.marker([boundary(0),.062,0],.091,C.coral,film)
 const specks=collection(l,new T.IcosahedronGeometry(1,0),l.mat(0xf5f7e7,.12,.61),588,g)
 const seeds=Array.from({length:588},(_,j)=>{const a=seed(j,44)*TAU;return [a,Math.sqrt(seed(j,1)),.013+.027*seed(j,3),boundary(a)]})
 const meter=l.group([2.596,-.128,.022])
 // A separate, vertically magnified cylindrical section. Its area changes with
 // the square of the radius. A reference line marks one nanometre of thickness.
 l.disk([0,-1.117,0],[2.535,1.83],.781,meter)
 l.cylinder([0,-1.108,0],[0,-.899,0],1.469,navy,meter,88)
 l.cylinder([0,-.899,0],[0,-.8,0],1.42,metal,meter,88)
 l.cylinder([0,-.8,0],[0,.002,0],1.367,l.glass(0x0d9bd5,.461),meter,88)
 l.hoop([0,.02,0],1.348,.033,l.glass(0x65ceef,.636),meter,'y')
 const slice=l.cylinder([0,0,0],[0,1,0],1,l.mat(0xeda72e,.27,.26,{transparent:true,opacity:.846}),meter,88)
 const contour=l.hoop([0,.6,0],1,.018,l.light(0xffed85),meter,'y')
 const side=l.group([1.584,0,-.116],meter)
 l.box([0,.813,0],[.096,1.964,.123],metal,side,.034)
 for(let j=0;j<=10;j++)l.box([-.069,j*.154,0],[j%5?.104:.253,.017,.036],l.light(j%5?C.steel:C.deep),side)
 const indicator=l.marker([-.19,.77,0],.067,C.coral,side)
 const label=l.callout([0,0,0],'',C.coral,indicator,[.448,.82])
 const area=l.callout([-.481,.062,-.481],'',C.yellow,g,[-.662,.816])
 l.callout([0,-.813,1.215],'等体积放大图',C.steel,meter,[.32,-.446],'detail')
 l.callout([-.917,.021,1.895],'粉末标出边界',C.sky,g,[-.207,-.415],'detail')
 l.drag(film,'向外拖动油膜扩大面积',(delta,start,now,origin)=>{
  const dist=v=>Math.hypot(v.x-x,v.z)
  return (filmMeasure(start).area*(dist(now)/Math.max(.105,dist(origin)))**2-50)/200
 },[0,1,0])
 l.drag(indicator,'上下拖动放大图调整厚度',(d,t)=> (100/Math.max(.2,filmMeasure(t).thickness+d.y/.77)-50)/200)
 l.handle(slice,.25,'查看厚度为 1 nm 的估算值')
 return {pose:[.24,.656,1],size:[10.29,5.922],center:[0,-.07,0],update(t){
  const {area:S,thickness:d,radius}=filmMeasure(t),r=radius*.214,b=radius*.141
  film.scale.set(r,1,r);slice.scale.set(b,d*.77,b);slice.position.y=.385*d
  indicator.position.y=contour.position.y=d*.77;contour.scale.set(b,b,1)
  specks.clear()
  for(const [a,v,w,edge]of seeds){
   const m=r*edge+.056,h=Math.sqrt(m*m+v*v*(2.228**2-m*m))
   specks.add([h*cos(a),.013,h*sin(a)],[w,w*.63,w])
  }
  specks.flush();area.text=fmt(S,0)+' cm²';label.text=fmt(d,3)+' nm'
  return `面积 ${area.text} · 估算膜厚 ${label.text} · 净体积 0.01 mm³`
 }}
}

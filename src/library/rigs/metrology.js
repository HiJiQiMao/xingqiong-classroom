import {T,C,TAU,PI,sin,cos,platePaint,point,clamp} from './kit.js'
import {scaleReading} from './scales.js'

// The front graticules are texture mapped onto the actual metal surfaces. Each moving scale
// travels in object space, so a student can rotate the instrument and examine the edges.
const darkInk='#17293e',azure='#005bd8'
function instrumentShop(l){
 const {mat,group,mesh,cylinder:rod,brushed,enamel,box,hoop,light,keep}=l
 const hairline=keep(platePaint((g,w,h)=>{
  let state=56152;const sample=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  g.fillStyle='#e5ecf5';g.fillRect(0,0,w,h)
  for(let y=0;y<h;y++){const lum=205+sample()*50;g.fillStyle=`rgba(${lum},${lum},${lum},.84)`;g.fillRect(0,y,w,1)}
  for(let j=0;j<7250;j++){g.fillStyle=sample()>.5?'#fafcff28':'#546b8314';g.fillRect(sample()*w,sample()*h,8+sample()*91,.8)}
 },512,512));hairline.wrapS=hairline.wrapT=T.RepeatWrapping
 const satin=keep(new T.MeshStandardMaterial({color:0xe2eaf4,metalness:.67,roughness:.292,map:hairline})),steel=brushed(),iron=brushed(0x526378),black=mat(0x152238,.22,.398),blue=enamel(0x095ce5),brass=mat(0xe69e49,.74,.21),chalk=enamel(0xf1f6fe)
 function cast(outline,thick,material,parent,r=.023,z=0){
  const shape=new T.Shape(outline.map(p=>new T.Vector2(...p)))
  const geo=new T.ExtrudeGeometry(shape,{depth:thick-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:4,curveSegments:24})
  return mesh(geo,material,[0,0,z-thick/2+r],parent)
 }
 function plate(p,w,h,painter,parent,back=false){
  const width=Math.round(Math.min(4096,w*430)),height=Math.round(h*430)
  const map=keep(platePaint((ctx,W,H)=>{ctx.scale(W/w,H/h);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=darkInk;ctx.strokeStyle=darkInk;painter(ctx)},width,height))
  const panel=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}),p,parent);if(back)panel.rotation.y=PI;return panel
 }
 function screw(p,r=.093,parent,material=steel){const [x,y,z]=p
  rod([x,y,z-.009],[x,y,z+.014],r*1.19,iron,parent);rod([x,y,z],[x,y,z+.033],r,material,parent,48)
  rod([x,y,z+.031],[x,y,z+.037],r*.5,black,parent,6)
 }
 function wheel(p,r,height,parent,material=steel,axis='y',n=32){
  const spindle=group(p,parent);if(axis==='x')spindle.rotation.z=-PI/2;if(axis==='z')spindle.rotation.x=PI/2
  rod([0,-height/2,0],[0,height/2,0],r,material,spindle,80)
  for(let i=0;i<n;i++){
   const a=i*TAU/n,X=r*.997*cos(a),Z=r*.997*sin(a)
   rod([X,-height*.414,Z],[X,height*.414,Z],r*1.873/n,material,spindle,7)
  }
  for(const j of [-1,1])hoop([0,j*height*.44,0],r*.998,.012,iron,spindle,'y')
  return spindle
 }
 function ringPart(p,R,r,length,parent){
  const body=group(p,parent),shape=new T.Shape();shape.absarc(0,0,R,0,TAU,false)
  const hole=new T.Path();hole.absarc(0,0,r,0,TAU,true);shape.holes.push(hole)
  const rim=Math.min(R*.04,.041)
  mesh(new T.ExtrudeGeometry(shape,{depth:length-2*rim,bevelEnabled:true,bevelSize:rim,bevelThickness:rim,bevelSegments:6,curveSegments:56}),brass,[0,0,-length/2+rim],body)
  for(let i=0;i<5;i++)hoop([0,0,length*.501],r+.059+.028*i,.0045,brushed(0xeeb558),body)
  return body
 }
 return {satin,steel,iron,black,blue,brass,chalk,cast,plate,screw,wheel,ringPart}
}
function print(c,text,x,y,size,col=darkInk,bold=600){c.fillStyle=col;c.font=`${bold} ${size}px Arial, sans-serif`;c.fillText(text,x,y)}
export function vernier(l){
 const {box,group,cylinder:rod,hoop,disk,callout,light,drag,handle}=l
 const {satin,steel,iron,black,blue,brass,cast,plate,screw,wheel,ringPart}=instrumentShop(l)
 const unit=.226,zero=-3.491,slide=group([zero,0,0]),fixed=group([zero,0,0]),white=l.mat(0xe3ebf5,.47,.382)
 const beam=box([.268,.988,0],[8.196,.919,.333],satin,undefined,.046)
 box([.427,1.364,.165],[7.848,.036,.021],iron,undefined,.006)
 box([.427,1.042,.168],[7.858,.037,.019],steel,undefined,.005)
 box([.427,.818,.172],[7.832,.536,.022],white,undefined,.011)
 for(const sign of [-1,1]){
  const unit=sign===1?slide:fixed
  const shoulder=sign>0?.49:1.405
  cast([[.027*sign,shoulder],[.659*sign,shoulder],[.749*sign,-.911],[.351*sign,-2.144],[.032*sign,-2.307],[.026*sign,-.526],[.11*sign,-.336],[.11*sign,.376],[.024*sign,.481]],.462,satin,unit)
  cast([[.011*sign,-.53],[.156*sign,-.53],[.156*sign,-2.201],[.011*sign,-2.306]],.487,steel,unit,.009)
  cast([[-.018*sign,1.274],[.672*sign,1.277],[.651*sign,1.73],[.176*sign,2.394],[-.019*sign,2.456]],.293,steel,unit,.017)
  box([.009*sign,2.047,0],[.099,.839,.191],iron,unit,.014)
  if(sign<0)screw([sign*.403,.032,.242],.106,unit)
 }
 // Recess the crossing section of the moving jaw behind the beam to expose the main graduations.
 box([1.38,.925,-.205],[2.778,1.426,.219],iron,slide,.085)
 box([1.328,1.521,0],[2.728,.269,.541],satin,slide,.043)
 rod([1.733,1.625,0],[1.733,1.939,0],.091,iron,slide)
 wheel([1.733,1.944,0],.202,.254,slide,steel)
 box([2.709,.901,.014],[.18,1.413,.598],steel,slide,.04)
 box([1.349,.155,.046],[2.885,.811,.564],blue,slide,.068)
 box([1.289,.273,.342],[2.544,.512,.042],white,slide,.027)
 for(const x of [.064,2.588])screw([x,-.113,.332],.067,slide)
 box([1.839,-.324,.016],[1.279,.298,.345],iron,slide,.073)
 wheel([1.846,-.522,.055],.249,.745,slide,steel,'x',42)
 plate([.412,.823,.186],7.862,.522,c=>{
  for(let n=0;n<=33;n++){
   const x=.22+unit*n,h=n%5?.135:.269;c.fillStyle=darkInk;c.fillRect(x-.007,.531-h,.014,h)
   if(n%5===0)print(c,n,x,.14,.162)
  }
  print(c,'mm',7.682,.145,.121)
 })
 // The fixed zero and moving zero are recessed equally from their jaw faces.
 const start=.192
 plate([1.295,.276,.365],2.55,.513,c=>{
  for(let n=0;n<=10;n++){
   const x=start-.02+unit*n*.9;c.fillStyle=darkInk;c.fillRect(x-.007,0,.014,n%5?.171:.247)
   print(c,n,x,.344,.127)
  }
 },slide)
 l.label([1.321,-.106,.336],'0.1 mm',.866,.205,slide,'#ffffff')
 l.label([2.967,1.208,.17],'S T A I N L E S S',1.53,.179,undefined,'#2c415b')
 box([4.35,.911,0],[.125,.617,.373],steel,undefined,.026);screw([4.031,1.202,.158],.059)
 box([3.299,1.177,-.087],[4.17,.104,.133],steel,slide,.013)
 const sample=ringPart([0,-.926,0],1,.712,.918);disk([-1.861,-2.382,0],[3.44,.998],.67)
 const guide=box([0,.592,.383],[.023,.523,.006],light(C.blue))
 callout([1.735,1.935,0],'锁紧螺钉',C.steel,slide,[.936,.573],'detail')
 const alignment=callout([0,.456,.398],'',C.blue,undefined,[1.201,-1.488])
 callout([0,-.841,.482],'黄铜环',C.gold,sample,[.746,-.799],'detail')
 callout([-3.718,-1.113,0],'外量爪',C.steel,undefined,[-.857,-.733])
 drag(slide,'左右拖动蓝色尺框微调', (d,t)=>t+d.x/1.34)
 handle(sample,(_,t)=>t>.95?0:t+1/9,'换一个直径')
 handle(beam,hit=>clamp((hit.point.x-zero-start-12*unit)/(9*unit)),'选择测量位置')
 return {pose:[0,.119,1],size:[10.37,6.02],detail:[.59,.563,3.394,1.557],update(t,p,show){
  const {value,tick,caption}=scaleReading(80,t),gap=value*unit,r=gap/2
  slide.position.x=zero+gap
  sample.position.x=zero+r;sample.scale.set(r/1.04,r/1.04,1)
  guide.position.x=zero+start+unit*(12+tick);guide.visible=show
  alignment.anchor.position.x=guide.position.x;alignment.text=`第 ${tick} 格对齐`
  return caption
 }}
}
// Wrap a flat engraved strip around a cylinder or a frustum. The horizontal coordinate remains
// axial distance. V is the angle around the spindle, zero at the front datum line.
function wrap(l,parent,x,length,R0,R1,material,divisions=200){
 const vertices=[],uv=[],idx=[]
 for(let j=0;j<=divisions;j++){
  const a=(j/divisions-.5)*TAU
  for(let i=0;i<2;i++){
   const r=i?R1:R0;vertices.push(x+i*length,-sin(a)*r,cos(a)*r);uv.push(i,1-j/divisions)
  }
  const i=j*2;if(j<divisions)idx.push(i,i+2,i+1,i+2,i+3,i+1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return l.mesh(g,material,[0,0,0],parent)
}
function markings(l,width,height,draw){
 const map=l.keep(platePaint((c,w,h)=>{c.fillStyle=darkInk;c.strokeStyle=darkInk;c.textBaseline='middle';c.textAlign='center';draw(c,w,h)},width,height))
 return new T.MeshBasicMaterial({map,toneMapped:false,transparent:true,depthWrite:false})
}
export function micrometer(l){
 const {box,group,cylinder:rod,hoop,disk,callout,light,drag,handle,label,brushed,mat,ball}=l
 const {satin,steel,iron,black,blue,brass,cast,plate,screw,wheel,ringPart}=instrumentShop(l)
 const Y=.902,origin=.313,unit=.457,anvil=-3.287,axis=group([0,Y,0]),moving=group([0,0,0],axis)
 const arc=(r,a,b,n=42)=>Array.from({length:n+1},(_,i)=>{const theta=a+(b-a)*i/n;return [-2.188+cos(theta)*r,-.276+sin(theta)*r]})
 const bow=[[-4.336,1.061],[-4.336,-.276],...arc(2.148,PI,TAU).slice(1),[-.04,1.124],[-.802,1.124],[-.802,-.276],...arc(1.386,TAU,PI).slice(1),[-3.574,1.061]]
 cast(bow,.696,blue,undefined,.082)
 for(const side of [-1,1]){
  l.tube(arc(1.855,1.027*PI,1.974*PI).map(([x,y])=>[x,y,.364*side]),.029,brushed(0x2d83d8))
  const grip=group([-2.18,-1.998,side*.381]);if(side<0)grip.rotation.y=PI
  box([0,0,0],[1.829,.543,.134],black,grip,.083);screw([-.731,0,.075],.068,grip);screw([.731,0,.075],.068,grip)
  label([0,.079,.074],'0 – 5 mm',.853,.188,grip);label([0,-.111,.074],'0.01 mm',.767,.176,grip,'#63b5ff')
 }
 const along=(x1,x2,r,m,p=axis)=>rod([x1,0,0],[x2,0,0],r,m,p,72)
 along(-4.46,-3.501,.34,blue);along(-3.583,anvil,.247,steel);along(anvil-.059,anvil,.249,iron)
 along(-.949,.168,.441,blue);along(-.091,.206,.449,iron);along(-.042,.031,.452,steel)
 along(-1.049,-.936,.338,brass)
 const lock=group([-.997,0,0],axis);lock.rotation.x=.539
 box([0,.477,.042],[.135,.758,.178],iron,lock,.061);box([0,.819,.039],[.193,.23,.26],black,lock,.075)
 const spindle=along(anvil+.457*3.5,-.843,.242,steel),tip=along(anvil+1.596,anvil+1.659,.243,iron)
 // The sleeve continues inside the opaque thimble. Its right-hand engraving is hidden by depth testing.
 along(.109,2.493,.368,satin)
 const fixed=markings(l,1536,1536,(g,w,h)=>{
  const d=w/2.265,y=h/2
  g.fillRect(0,y-5,w,10)
  for(let k=0;k<=7;k++){
   const x=(.035+unit*k/2)*d
   g.fillRect(x-(k%2?10:5),k%2?y:y-118,10,k%2?106:118)
   if(k%2===0)print(g,k/2,x,y-198,94)
  }
 });wrap(l,axis,origin-.035,2.265,.371,.371,fixed)
 wrap(l,moving,0,.296,.411,.617,satin)
 along(.296,1.982,.617,satin,moving);along(.669,.82,.627,blue,moving)
 for(const x of [.072,.569,.827,1.94])hoop([x,0,0],x<.2?.461:.619,.011,steel,moving,'x')
 const spinMarks=markings(l,512,3072,(g,w,h)=>{
  for(let n=-25;n<=25;n++){
   const y=h*(.5+n/50);g.fillRect(0,y-4,n%5?244:508,8)

  }
 })
 wrap(l,moving,0,.296,.416,.621,spinMarks);wrap(l,moving,.296,.358,.623,.623,markings(l,440,3072,(g,w,h)=>{
  for(let n=-25;n<=25;n+=5)print(g,(n+50)%50,w/2,h*(.5+n/50),123)
 }))
 wheel([1.364,0,0],.625,1.041,moving,satin,'x',76);along(1.962,2.115,.501,iron,moving);along(2.111,2.274,.289,steel,moving)
 wheel([2.526,0,0],.35,.594,moving,black,'x',40);along(2.81,2.906,.263,steel,moving)
 const sample=group([0,0,0],axis);ball([0,0,0],1,brass,sample,72);disk([-1.696,-2.548,0],[3.489,.982],.687)
 const pointer=box([0,0,.655],[.268,.019,.014],light(C.blue),axis)
 const index=callout([0,.063,.671],'',C.blue,axis,[.734,1.032]);callout([-2.461,-.863,.224],'黄铜球',C.gold,axis,[-.379,-.567],'detail')
 callout([.406,.066,.385],'固定套筒',C.steel,axis,[-.315,1.106])
 callout([1.912,-.186,.32],'微分筒',C.steel,axis,[.651,-1.116],'detail')
 drag(moving,'上下拖动微分筒旋转',(d,t)=>t+d.y/2.993);handle(sample,(_,t)=>t>.974?0:t+1/49,'换一个直径')
 return {pose:[0,0,.969],size:[10.93,5.537],center:[.302,-.208,0],detail:[1.584,Y,3.354,1.625],update(t,p,show){
  const {turn,value,tick,caption}=scaleReading(81,t),gap=value*unit,position=origin+gap
  moving.position.x=position;moving.rotation.x=-turn
  const end=anvil+gap;spindle.position.x=(end-.843)/2;spindle.scale.y=-.843-end;tip.position.x=end+.0315
  sample.position.x=anvil+gap/2;sample.scale.setScalar(gap/2)
  pointer.position.x=position+.141;pointer.visible=show
  index.anchor.position.x=position+.293;index.text=`第 ${tick} 格`
  return caption
 }}
}
export function pointerMeter(l){
 const {box,group,cylinder:rod,hoop,disk,callout,light,drag,handle,label,brushed,mat,ball,cone}=l
 const {satin,steel,iron,black,blue,brass,cast,plate,screw,wheel,ringPart}=instrumentShop(l)
 const plum=l.enamel(0xc93132),body=group(),red=light(0xe63929),panel=mat(0xf5f9ff,.096,.446)
 box([0,-.068,-.135],[6.722,4.918,2.457],black,body,.338)
 box([0,.083,.669],[6.866,4.718,1.24],satin,body,.247)
 box([0,.078,1.205],[6.721,4.545,.309],blue,body,.128)
 box([0,.528,1.355],[6.326,3.291,.221],iron,body,.106)
 box([0,.528,1.438],[6.092,3.093,.118],panel,body,.057)
 const centerY=-.824,rad=2.527,faceZ=1.503
 const faces=[2.5,10,50].map(range=>plate([0,.528,faceZ],6.032,3.075,g=>{
  const cx=3.016,cy=1.5375+.528-centerY
  for(const [r,linewidth,color] of [[rad,.012,darkInk],[rad-.356,.011,'#6e8199']]){
   g.beginPath();g.arc(cx,cy,r,-.8*PI,-.2*PI);g.lineWidth=linewidth;g.strokeStyle=color;g.stroke()
  }
  for(let j=0;j<=100;j++){
   const a=.6*PI*(j/100-.5),start=j%10===0?.309:j%5===0?.226:.143
   g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle=j===100?'#b52c28':darkInk;const w=j%10===0?.023:.011;g.fillRect(-w/2,-rad,w,start)
   if(j%10===0){print(g,j,0,-rad-.159,.188,g.fillStyle,580);print(g,j*range/100,0,-rad+.527,.141,azure)}g.restore()
  }
  print(g,'V',cx,cy-1.126,.613,darkInk,550);print(g,`DC     0 – ${range} V`,cx,cy-.645,.174,azure);print(g,'100 DIV',.718,2.773,.144,'#54647a');print(g,'1.0',5.41,2.773,.157,'#54647a')
  g.fillStyle=darkInk;g.fillRect(cx-.194,cy-.431,.388,.018);for(const x of [-.178,-.033,.113])g.fillRect(cx+x,cy-.373,.083,.017)
 },body))
 const arm=group([0,centerY,1.558]),needle=cone([0,-.079,0],[0,rad+.021,0],.036,red,arm)
 box([0,rad-.291,0],[.02,.602,.017],red,arm)
 rod([0,centerY,1.523],[0,centerY,1.611],.166,iron);hoop([0,centerY,1.601],.152,.014,steel);screw([0,centerY,1.607],.086)
 const lens=box([0,.528,1.69],[6.125,3.118,.101],l.glass(0xc9efff,.046),body,.049)
 const rotor=group([0,-1.641,1.414],body)
 rod([0,0,-.152],[0,0,.056],.426,steel,rotor,56);wheel([0,0,.138],.343,.226,rotor,black,'z',40)
 box([0,.161,.264],[.039,.207,.023],light(C.white),rotor,.009)
 for(const i of [-1,1]){
  const X=i*2.181,Y=-1.641,col=i===1?plum:black
  rod([X,Y,1.337],[X,Y,1.556],.267,steel);rod([X,Y,1.544],[X,Y,1.878],.229,col)
  hoop([X,Y,1.769],.231,.014,col);hoop([X,Y,1.874],.13,.023,brass);rod([X,Y,1.874],[X,Y,1.884],.108,black)
  label([i*1.591,Y,1.371],i>0?'+':'−',.315,.358)
  for(const side of [-1,1])screw([3.218*i,side*1.774,1.364],.071)
  for(const z of [.864,-.816]){rod([X,-2.511,z],[X,-2.699,z],.231,black);disk([X,-2.71,z],[.645,.448],.77)}
 }
 disk([0,-2.708,0],[4.791,2.178],.83)
 label([-.897,-1.64,1.364],'MIN',.48,.157);label([.894,-1.64,1.364],'MAX',.51,.157)
 const marker=callout([0,rad,0],'',C.red,arm,[.604,.66])
 callout([0,-1.651,1.61],'调节输入',C.blue,body,[1.029,-.746],'detail')
 const tickFromPoint=p=>clamp(.5+Math.atan2(p.x,p.y-centerY)/(.6*PI))
 for(const face of faces){handle(face,hit=>tickFromPoint(hit.point),'点击刻度选择示数');drag(face,'沿表盘拖动指针',(d,t,pos)=>tickFromPoint(pos))}
 drag(rotor,'上下拖动旋钮',(d,t)=>t+d.y/2.281)
 return {pose:[0,.129,1],size:[9.243,6.778],detail:[0,.539,6.292,3.204],update(t,p,show,range=10){
  faces.forEach((f,i)=>f.visible=range===[2.5,10,50][i])
  const {tick,caption}=scaleReading(84,t,range);arm.rotation.z=(.5-tick/100)*PI*.6;rotor.rotation.z=(.5-tick/100)*PI*1.486;marker.text=tick+' 格'
  return caption
 }}
}

// The working line of the rule is shared by the metal stops and printed film.
// For the wire exercise, one turn advances axially by the wire diameter.
function winding(l,body,zero,axis,radius){
 const turns=20,radial=12,steps=turns*40,geo=new T.BufferGeometry(),verts=new Float32Array((steps+1)*radial*3),p=new T.BufferAttribute(verts,3)
 const indices=[]
 for(let i=0;i<steps;i++)for(let j=0;j<radial;j++){
  const a=i*radial+j,b=i*radial+(j+1)%radial
  indices.push(a,a+radial,b,b,a+radial,b+radial)
 }
 geo.setAttribute('position',p);geo.setIndex(indices)
 const wire=l.mesh(geo,l.mat(0xe38b49,.754,.218,{side:T.DoubleSide}),[zero,axis,0],body)
 let last
 return {wire,adjust(w){
  if(last===w)return
  last=w;const d=w/turns,r=.497*d
  for(let j=0;j<=steps;j++){
   const k=j/steps,angle=TAU*(k*turns-.25),a=sin(angle),b=cos(angle)
   for(let n=0;n<radial;n++){
    const phi=TAU*n/radial,R=radius+r*(1+cos(phi))
    p.setXYZ(j*radial+n,k*w+r*sin(phi),R*a,R*b)
   }
  }
  p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 }}
}
export function steelRule(l,{index:i}){
 const {group,box,cylinder:rod,brushed,callout,disk,drag,handle}=l
 const {iron,steel,satin,black,blue,brass,plate,screw}=instrumentShop(l)
 const coil=i===83,divisions=coil?16:100,unit=7.36/divisions,base=-3.68,first=base+(coil?0:20*unit)
 const root=group(),guide=group(),stop=group(),origin=group([first,0,0]),axis=.685,R=.375
 const rail=box([0,-.654,.383],[8.148,1.333,.165],satin,root,.059)
 const mark=plate([0,-.654,.47],8,1.302,c=>{
  const major=coil?1:10
  for(let n=0;n<=divisions;n++){
   const x=.32+n*unit,m=n%major===0
   c.fillStyle=m?'#0b2348':darkInk;const sw=m?.018:.01
   c.fillRect(x-sw/2,0,sw,m?.423:n%5===0?.353:.242)
   if(m)print(c,String(n/major),x,.587,.223)
  }
  c.fillStyle='#51748a';c.fillRect(.32,.837,7.36,.011)
  print(c,coil?'mm':'cm',4,1.072,.227,azure)
 },root)
 for(const side of [-1,1]){
  const x=3.888*side
  screw([x,-1.062,.47],.081,root)
  box([x,-1.351,.093],[.284,.19,.892],iron,root,.06)
 }
 box([0,-.386,-.342],[8.116,.543,.184],iron,root,.039)
 box([0,-.101,-.266],[8.11,.052,.754],steel,root,.015)
 const rodBody=coil?null:box([0,.309,.12],[1,.486,.427],brass,root)
 const sample=coil?winding(l,root,first,axis,R):null
 if(coil){
  rod([-3.887,axis,0],[3.91,axis,0],R,satin,root,72)
  for(const s of [-1,1]){
   rod([s*3.797,axis,0],[s*3.942,axis,0],R*1.08,s>0?iron:blue,root,64)
   rod([s*3.951,axis,0],[s*4.093,axis,0],R*.621,black,root,64)
  }
 }
 for(const [sign,part] of [[-1,origin],[1,stop]]){
  const col=sign<0?iron:blue
  box([.087*sign,.343,.532],[.18,.796,.141],col,part,.029)
  box([.057*sign,.027,.517],[.119,.124,.224],steel,part,.021)
  box([0,-.167,.559],[.014,.403,.029],l.light(sign<0?C.deep:C.red),part)
  if(!coil)box([.086*sign,.379,.042],[.172,.665,.779],col,part,.049)
  rod([.093*sign,.538,.571],[.093*sign,.538,.628],.073,brass,part)
  screw([.093*sign,.538,.627],.041,part)
 }
 const a=callout([0,.68,.57],coil?'起点 0 mm':'左端 2.00 cm',C.sky,origin,[-.951,.734]),b=callout([0,.68,.57],'',C.yellow,stop,[.858,.771])
 const caption=callout([0,0,0],coil?'20 匝紧密排列':'',C.mint,guide,[.299,.561])
 const markLine=l.line(2,C.yellow,undefined,true,.85)
 function value(x){return ((x-base)/unit-(coil?4:30))/(coil?12:60)}
 for(const part of [rail,mark]){handle(part,hit=>value(hit.point.x),'点刻度选择右端');drag(part,'沿尺面移动右端',(_,t,p)=>value(p.x))}
 for(const part of [stop,coil?sample.wire:rodBody])drag(part,coil?'左右拉动蓝色挡块改变总宽度':'左右拖动黄铜条改变长度',(d,t)=>t+d.x/(unit*(coil?12:60)))
 handle(stop,(_,t)=>t>=1?0:t+(coil?1/12:1/6),'向右移动一大格')
 disk([0,-1.469,.24],[4.764,1.211],.68)
 return {pose:[.134,.131,1],size:[9.289,4.563],center:[0,0,0],detail:[0,-.09,8.56,3.196],update(t,p,show){
  const data=scaleReading(i,t),end=base+unit*(coil?data.total:10*data.right),width=end-first
  stop.position.x=end
  if(coil)sample.adjust(width)
  else{rodBody.scale.x=width;rodBody.position.x=first+width*.5;caption.text=`长度 ${data.reading}`}
  b.text=coil?`总宽 ${data.total.toFixed(1)} mm`:`右端 ${data.right.toFixed(2)} cm`
  guide.position.set((first+end)/2,coil?1.344:.992,.081);caption.visible=coil||width>2.7
  a.visible=true;markLine.visible=show
  const pos=markLine.geometry.attributes.position
  pos.setXYZ(0,first,.012,.621);pos.setXYZ(1,end,.012,.621);pos.needsUpdate=true;markLine.computeLineDistances();markLine.geometry.computeBoundingSphere()
  return data.caption
 }}
}

// Readable at oblique angles. Changing mass reuses four small, seven-segment
// digits and the same sample geometry, with no per-frame material allocation.
function display(l,p,parent){
 const g=l.group(p,parent),on=l.light(0x78ffde),off=l.light(0x054454),symbols=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
 const parts=[['a',0,.227],['b',.122,.113],['c',.122,-.113],['d',0,-.227],['e',-.122,-.113],['f',-.122,.113],['g',0,0]]
 const cells=Array.from({length:4},(_,k)=>parts.map(([key,x,y])=>{
  const long=x===0,cell=l.box([x+(k-1.5)*.371+(k>1?.071:0),y,0],long?[.207,.036,.013]:[.033,.184,.013],off,g,.006)
  return {cell,key}
 }))
 l.ball([.028,-.224,0],.028,on,g,12)
 l.label([1.051,-.153,.002],'g',.22,.29,g,'#b9ffed')
 return value=>{
  const s=value.toFixed(2).replace('.','').padStart(4)
  for(let j=0;j<4;j++)for(const {cell,key}of cells[j])cell.material=s[j]!==' '&&symbols[Number(s[j])].includes(key)?on:off
 }
}
export function precisionScale(l){
 const {group,brushed,box,cylinder:rod,callout,disk,handle,drag,enamel}=l,{steel,iron,satin,blue,black}=instrumentShop(l)
 const tray=group(),scale=group(),controls=group(),h=-.366
 for(const x of [-2.314,2.314])for(const z of [-1.279,1.279]){
  rod([x,-2.019,z],[x,-1.779,z],.224,black);rod([x,-1.793,z],[x,-1.591,z],.181,steel);disk([x,-2.02,z],[.763,.719],.667)
 }
 box([0,-1.591,0],[5.513,.361,3.51],iron,scale,.173)
 box([0,-1.271,0],[5.571,.882,3.567],enamel(0xe6edf6),scale,.215)
 box([0,-1.246,1.783],[5.292,.828,.187],blue,scale,.089)
 box([-.504,-1.239,1.879],[2.69,.723,.097],brushed(C.deep),scale,.045)
 box([-.504,-1.239,1.924],[2.496,.641,.045],l.mat(0x002d40,.16,.23),scale,.02)
 const write=display(l,[-.604,-1.239,1.961],scale)
 for(let j=0;j<3;j++){
  const x=1.261+j*.522
  rod([x,-1.236,1.845],[x,-1.236,1.917],.205,iron,controls)
  const button=rod([x,-1.236,1.918],[x,-1.236,1.965],.17,j===2?enamel(0xe58b13):steel,controls)
  l.label([x,-1.236,1.972],['−','+','0'][j],.211,.219,controls,'#03142e');handle(button,(_,t)=>j===2?0:t+(j?.05:-.05),['减小体积','增加体积','清空托盘'][j])
 }
 for(const [y,Y,r,metal]of [[-.852,-.776,1.514,iron],[-.783,-.552,1.18,steel],[-.56,h,1.625,satin]])rod([0,y,-.11],[0,Y,-.11],r,metal,tray,96)
 for(const r of [1.517,1.561])l.hoop([0,h,-.11],r,.012,steel,tray,'y')
 const slug=box([0,0,-.11],[1.927,1.927,1.927],satin,undefined,.039)
 const sample=callout([0,0,0],'',C.sky,undefined,[.918,.533]),tag=callout([-.183,-1.348,1.936],'',C.mint,undefined,[-1.367,-.357])
 const slide=(d,t,_,__,memo)=>Math.max(0,Math.cbrt(t)+d.dot(memo.up)/1.927)**3
 for(const p of [slug,tray]){drag(p,'竖向拖动铝块改变体积',slide,'screen');handle(p,(_,t)=>t>=1?0:t+.25,'加 5 立方厘米')}
 disk([0,-2.021,0],[3.569,2.468],.851)
 return {size:[8.018,5.398],pose:[.374,.311,1],center:[0,-.238,0],update(t){
  const v=20*t,m=2.7*v,k=Math.cbrt(t)
  slug.visible=v>0;slug.scale.setScalar(k);slug.position.y=h+.9635*k;sample.anchor.position.set(.759*k,h+1.927*k,-.11)
  sample.text=v?`铝块 ${+v.toFixed(1)} cm³`:'空盘';tag.text=`${m.toFixed(2)} g`;write(m)
  return `体积 ${+v.toFixed(1)} cm³ · 质量 ${m.toFixed(2)} g · ${v?'密度 2.7 g/cm³':'空盘调零'}`
 }}
}

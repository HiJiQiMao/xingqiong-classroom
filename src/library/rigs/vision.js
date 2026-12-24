import {T,C,PI,cos,sin,fmt,span,put,clamp} from './kit.js'

// Paraxial bench. The corrective lens, the optical centre of the eye and the
// central retinal point use one coordinate system, shared with the cutaway.
export function eyePaths(t){
 const glass=-1.56,eye=-.629,retina=.85,f=1.087,gap=eye-glass,d=1/f-1/(retina-eye)
 const power=t*d/(1-gap*d),gain=1+gap*power,slope=gain/f-power,focus=eye+gain/slope
 const endpoint=h=>{
  const k=h*slope,b=k*focus,q=Math.sqrt((1+k*k)*retina*retina-b*b)
  const x=(k*b+q)/(1+k*k)
  return [x,b-k*x]
 }
 return {glass,eye,retina,power,gain,focus,endpoint}
}
function sclera(l,parent,radius,inner,angle,m){
 // Rotate a spherical sector around the optical axis. Only the back half
 // remains so that looking from the front exposes the lens and the fundus.
 const outline=[]
 for(let j=0;j<=72;j++)outline.push(new T.Vector2(radius*sin(angle*j/72),radius*cos(angle*j/72)))
 for(let j=72;j>=0;j--)outline.push(new T.Vector2(inner*sin(angle*j/72),inner*cos(angle*j/72)))
 const shell=l.mesh(new T.LatheGeometry(outline,64,PI/2,PI),m,[0,0,0],parent)
 shell.rotation.z=-PI/2;shell.material.side=T.DoubleSide
 const rim=[]
 for(let j=0;j<=120;j++){
  const a=(j/60-1)*angle;rim.push([.5*(radius+inner)*cos(a),.5*(radius+inner)*sin(a),0])
 }
 l.tube(rim,(radius-inner)/2,m,parent,true)
}
function anatomy(l,root){
 const retina=l.mat(0xf49e51,.052,.44),blood=l.mat(0x983617,.034,.42),sheath=l.enamel(0xf7e5cc),nerve=l.mat(0xf9b45e,.083,.34)
 const iris=l.mat(0x056379,.056,.32),red=l.mat(0xa22d1f,.13,.48),vein=l.mat(0x7c4466,.17,.35)
 sclera(l,root,1.017,.929,PI-.72,sheath)
 sclera(l,root,.929,.879,PI-.768,blood)
 sclera(l,root,.879,.85,PI-.88,retina)
 // Visible vascular trees lie just inside the posterior wall, behind all rays.
 const at=(a,q,r=.846)=>[r*cos(a)*cos(q),r*sin(a),-r*cos(a)*sin(q)]
 for(const s of [-1,1])for(let k=0;k<3;k++){
  const x0=.27*k+.097,pts=[],col=k===1?vein:red
  for(let j=0;j<=18;j++){
   const q=j/18,a=s*q*(1.346-.238*k)-.21*(1-q),b=.13+q*x0+.06*sin(q*8+k)
   pts.push(at(a,b))
   if(j>4&&j%4===2){const g=(k+j/2)%2===0?1:-1
    l.tube([at(a,b),at(a+.054*s,b+g*.093),at(a+.14*s,b+g*.153),at(a+.21*s,b+g*.17)],.00368,col,root)
   }
  }
  l.tube(pts,k===0?.009:.006,col,root)
 }
 l.cylinder([.803,-.307,-.138],[1.343,-.549,-.32],.124,sheath,root)
 for(let j=-3;j<=3;j++)l.tube([[.887,-.337+j*.021,-.047],[1.041,-.4+j*.02,-.077],[1.319,-.559+j*.022,-.192]],.011,nerve,root)
 const vitreous=l.glass(0xd2f3fa,.116);l.ball([-.025,0,0],[.87,.838,.824],vitreous,root,64).renderOrder=3
 l.ball([-.911,0,0],[.241,.555,.555],l.glass(0x8bdaf4,.177),root,48).renderOrder=4
 const cornea=[]
 for(let j=0;j<=54;j++){const a=(j/27-1)*.955;cornea.push([-.286-.863*cos(a),.83*sin(a),0])}
 l.tube(cornea,.017,l.glass(0x4dadd1,.796),root,true).renderOrder=3
 const lens=l.ball([-.629,0,0],[.17,.416,.416],l.glass(0x40c8ef,.487),root,64);lens.renderOrder=5
 l.ball([-.636,0,0],[.111,.346,.346],l.glass(0xe1f8ff,.338),root,48).renderOrder=4
 const arc=[[.218,-.009],[.224,-.031],[.323,-.025],[.611,.132],[.615,.162],[.302,.022],[.218,-.009]]
 const ring=l.mesh(new T.LatheGeometry(arc.map(([r,y])=>new T.Vector2(r,y)),64,PI/2,PI),iris,[-.902,0,0],root)
 ring.rotation.z=-PI/2;ring.material.side=T.DoubleSide
 for(const s of [-1,1])l.tube(arc.map(([r,y])=>[-.902+y,r*s,0]),.009,iris,root)
 l.hoop([-.922,0,0],.223,.021,l.enamel(0x16233a),root,'x',PI).rotateZ(-PI/2)
 l.hoop([-.683,0,0],.594,.089,blood,root,'x',PI).rotateZ(-PI/2)
 for(let j=0;j<=11;j++){
  const a=-j*PI/11,c=cos(a),s=sin(a)
  for(const q of [-.065,.065])l.cylinder([-.71,.579*c,.579*s],[-.63+q,.375*c,.375*s],.0045,sheath,root,8)
  const muscle=l.ball([-.625,.559*c,.559*s],[.094,.058,.063],blood,root,12);muscle.rotation.x=a
 }
}
function correction(l,root){
 const profile=[]
 for(let j=0;j<=32;j++){const q=j/32;profile.push(new T.Vector2(.521*q,-.016-.107*q*q))}
 for(let j=32;j>=0;j--){const q=j/32;profile.push(new T.Vector2(.521*q,.016+.107*q*q))}
 const geom=new T.LatheGeometry(profile,76),lens=l.mesh(geom,l.glass(0x32a6ee,.438),[-1.56,0,0],root)
 lens.rotation.z=-PI/2;lens.renderOrder=4
 const rail=l.group([-1.56,0,0],root),metal=l.brushed(),blue=l.enamel(0x135682)
 l.hoop([0,0,0],.537,.036,blue,rail,'x');l.box([0,-.558,0],[.147,.128,.142],metal,rail,.024)
 l.cylinder([0,-1.023,0],[0,-.544,0],.042,metal,rail)
 l.cylinder([0,-1.13,0],[0,-1.026,0],.312,blue,rail,64)
 l.disk([0,-1.131,0],[.526,.609],.8,rail)
 for(const p of [lens,rail]){l.drag(p,'左右拖动矫正镜调节补偿程度',(d,v)=>v+d.x/1.94,'screen');l.handle(p,(_,t)=>t>=1?0:1,'在未矫正和恰好矫正间切换')}
 return t=>{lens.visible=t>0;lens.scale.y=.193+.807*t}
}
export function eye(l){
 const scale=2.1,origin=[1.053,.13,0],root=l.group(origin),metal=l.brushed(),navy=l.enamel(0x183b5a)
 root.scale.setScalar(scale);anatomy(l,root)
 const adjust=correction(l,root)
 l.cylinder([0,-1.062,0],[0,-.962,0],.389,metal,root,64)
 l.cylinder([0,-1.13,0],[0,-1.056,0],.649,navy,root,76);l.disk([0,-1.132,0],[1.047,.94],.86,root)
 const ports=l.group([-2.257,0,0],root)
 l.box([0,0,0],[.163,.541,.349],navy,ports,.031);l.cylinder([0,-1.05,0],[0,-.2,0],.026,metal,ports)
 l.cylinder([0,-1.132,0],[0,-1.036,0],.184,navy,ports,48);l.disk([0,-1.131,0],[.32,.366],.95,ports)
 l.line([[-2.146,0,0],[.904,0,0]],0x516876,root,true,.53)
 const rays=[-.126,0,.126].map((h,j)=>{
  l.cylinder([.081,h,0],[.126,h,0],.038,l.brushed(0xe69933),ports,24)
  const ray=l.group([0,0,0],root),color=j===1?0x0b8eb3:0xff622a
  const paths=[0,1,2].map(()=>[l.cylinder([0,0,0],[1,0,0],.01,l.light(color),ray,10),l.cylinder([0,0,0],[1,0,0],.018,l.light(color,.153),ray,10)])
  const stop=l.marker([.85,0,0],.017,color,root)
  return state=>{
   const [u,v]=state.endpoint(h),points=[[-2.132,h,0],[state.glass,h,0],[state.eye,h*state.gain,0],[u,v,0]]
   put(stop,points[3]);paths.forEach(([core,glow],i)=>{span(core,points[i],points[i+1],.008);span(glow,points[i],points[i+1],.024)})
  }
 })
 const focus=l.marker([.487,0,0],.043,C.mint,root)
 const caption=l.callout([0,0,0],'',C.mint,focus,[1.393,.691])
 const note=l.callout([-1.56,.504,0],'矫正镜',C.blue,root,[-.522,.732])
 l.callout([-.629,.28,.058],'眼内晶状体',C.sky,root,[0,1.391],'detail');l.callout([.792,-.265,0],'视网膜',C.coral,root,[1.15,-.51])
 l.drag(focus,'拖动焦点改变矫正程度',(d,t)=>{
  const {eye,focus,glass,retina}=eyePaths(t),target=clamp(focus+d.x/scale,eye+1.087,retina),g=eye-glass
  const k=1/1.087-1/(target-eye);return k/(1-g*k)/eyePaths(1).power
 })
 return {size:[10.156,5.967],pose:[-.189,.116,1],update(t){
  const state=eyePaths(t);adjust(t);rays.forEach(fn=>fn(state));focus.position.x=state.focus
  note.text=t>0?'凹透镜':'空镜架';caption.text=t>=1?'焦点落在视网膜上':'焦点在视网膜前'
  return `${t===0?'未矫正':t>=1?'恰好矫正':'矫正 '+fmt(100*t,0)+'%'} · ${caption.text}`
 }}
}

// One design unit is one metre in the plan. Changing one dimension does not stretch
// frame thickness, bolts, fruit or the door. The footprint alone remains 12 m².
import {T,C,TAU,collection,cos,sin,hypot,fmt,put,span,clamp,max,min} from './kit.js'

export function plotSize(t){
 const width=2+Math.round(60*clamp(t))/10,depth=12/width
 return {width,depth,area:width*depth,columns:max(3,Math.round(width*1.42)),rows:max(2,Math.round(depth*1.84))}
}

export function greenhouse(l){
 const {box,group,mat,light,brushed,glass,disk,marker,callout,cylinder,mesh}=l
 const house=group([0,-1.06,0]);house.scale.setScalar(.878)
 const aluminum=brushed(0xc1d3dd),ivory=mat(0x829db5,.43,.28),tinted=glass(0x4dacbe,.17),slate=mat(0x294a5c,.29,.37),copper=mat(0xb26332,.47,.38)
 const foundation=box([0,-.163,0],[1,.294,1],slate,house),base=box([0,-.019,0],[1,.074,1],mat(0xe7d5af,.05,.72),house)
 const shadow=disk([0,-.341,0],[3,3],.77,house),shade=disk([0,-.312,0],[3,3],.63,house)
 const cube=l.geo('green:hull',()=>new T.BoxGeometry()),bud=l.geo('green:bud',()=>new T.SphereGeometry(1,10,8))
 const frame=collection(l,cube,ivory,120,house),trays=collection(l,cube,mat(C.white,.067,.52),224,house),leaves=collection(l,bud,mat(C.white,.04,.41),400,house),fruit=collection(l,bud,mat(C.white,.14,.21),110,house)
 const height=1.95,rise=.764,ridge=height+rise,soil=0x5d3c2a
 const rectangle=(p,s,m=ivory,r=.007,parent=house)=>box(p,s,m,parent,r)
 // Fixed-size wooden and glazed sliding door on the near wall.
 const door=group([0,0,0],house)
 rectangle([0,.856,0],[.805,1.664,.036],glass(0x95deec,.32),.007,door)
 for(const side of [-1,1]){
  rectangle([side*.411,.884,.012],[.056,1.824,.066],slate,.007,door)
  rectangle([0,.875+.832*side,.012],[.818,.061,.068],slate,.006,door)
  rectangle([0,.875+.793*side,.056],[.741,.019,.018],aluminum,.004,door)
 }
 rectangle([0,.716,.011],[.823,.051,.055],slate,.006,door)
 rectangle([-.283,.933,.078],[.043,.254,.057],copper,.014,door)
 rectangle([0,.13,.044],[.816,.156,.042],aluminum,.004,door)
 const walls=[-1,1].map(sign=>{
  const end=box([0,height/2,0],[1,height,.013],tinted,house)
  const side=box([0,height/2,0],[.014,height,1],tinted,house)
  const roof=box([0,(height+ridge)/2,0],[1,.014,1],glass(0x348bca,.26),house)
  const gable=mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,rise,0],3)),tinted,[0,height,0],house)
  gable.geometry.computeVertexNormals()
  const jaw=marker([0,0,0],.136,C.yellow,house)
  const arm=box([0,0,0],[.066,.106,1],aluminum,house)
  const rail=box([0,0,0],[1,.064,.06],aluminum,house)
  const pull=({x},t)=>t+sign*x/(.878*3)
  l.drag(side,'左右拖侧墙或橙色手柄改变宽度',pull,[0,1,0]);l.drag(roof,'拖动屋顶调宽',pull,[0,1,0]);l.drag(jaw,'拖动橙色手柄调宽',pull,[0,1,0])
  l.handle(jaw,(_,t)=>t+sign/6,'调整一米')
  return {sign,end,side,roof,gable,jaw,arm,rail}
 })
 const widthRule=cylinder([0,0,0],[1,0,0],.017,light(C.blue),house)
 const depthRule=cylinder([0,0,0],[1,0,0],.017,light(0x069b80),house)
 const ticks=Array.from({length:4},(_,k)=>cylinder([0,0,0],[1,0,0],.022,light(k<2?C.blue:0x069b80),house))
 const wide=callout([0,0,0],'',C.blue,house,[0,-.37]),deep=callout([0,0,0],'',C.mint,house,[.64,-.25]),area=callout([0,ridge,0],'占地 12 m²',C.sky,house,[-1.04,.58])
 const ridgeRail=box([0,ridge,0],[.079,.078,1],aluminum,house)
 let last
 function rebuild({width:w,depth:d,columns,rows}){
  const x=w/2,z=d/2,nx=Math.ceil(w/1.15),nz=Math.ceil(d/.945),slope=Math.atan2(rise,x)
  const parts=[frame,trays,leaves,fruit];parts.forEach(b=>b.clear())
  foundation.scale.set(w+.114,.294,d+.114);base.scale.set(w+.047,.074,d+.047)
  for(const [a,k]of [[shadow,1.72],[shade,1.29]])a.scale.set((x+.46)*k,(z+.46)*k,1)
  ridgeRail.scale.z=d+.11;door.position.z=z+.047
  for(const f of walls){
   const {sign:q,end,side,roof,gable,jaw,arm,rail}=f
   end.position.z=gable.position.z=q*z;end.scale.x=gable.scale.x=w;side.position.x=q*x;side.scale.z=d
   roof.position.x=x*.5*q;roof.scale.x=hypot(x,rise);roof.scale.z=d;roof.rotation.z=-q*slope
   put(jaw,[q*x,.073,z+.358]);put(rail,[0,.096,q*z]);rail.scale.x=w+.07
   put(arm,[q*x,.087,0]);arm.scale.z=d+.07
   for(let k=0;k<=nz;k++){
    const u=-z+k*d/nz
    frame.add([q*x,height/2,u],[.052,height,.044]);frame.add([q*x/2,height+rise/2,u],[hypot(x,rise)+.09,.056,.057],null,[0,0,-q*slope])
   }
   frame.add([q*x,height,0],[.078,.083,d+.086]);frame.add([0,height,q*z],[w+.068,.067,.063])
   for(let k=1;k<nx;k++){
    const u=-x+w*k/nx,top=ridge-rise*Math.abs(u)/x
    if(q===-1||Math.abs(u)>.48)frame.add([u,top/2,q*z],[.042,top,.041])
    else frame.add([u,(height+top)/2,q*z],[.042,top-height,.041])
    if(q===1)frame.add([u,top,0],[.034,.042,d+.015])
   }
   // Two long planters with a fixed access path in the centre. The rows are
   // replanted at even spacing as the plan changes shape.
   const gap=.26,bw=x-gap-.105,bx=q*(gap+bw/2),bd=d-.21
   trays.add([bx,.168,0],[bw,.24,bd],soil);trays.add([bx,.116,0],[bw+.058,.19,bd+.058],0xa26136)
   for(const sign of [-1,1]){
    trays.add([bx+sign*bw/2,.197,0],[.036,.256,bd+.028],0xcf8353)
    trays.add([bx,.197,sign*bd/2],[bw,.256,.039],0xcc7951)
   }
   for(let j=0;j<Math.ceil(columns/2);j++)for(let k=0;k<rows;k++){
    const u=q*(gap+(j+.5)*bw/Math.ceil(columns/2)),v=-bd/2+(k+.5)*bd/rows,h=.53+.17*sin(j*31+k*54+q)
    trays.add([u,.28+h*.5,v],[.022,h,.022],0x397243)
    for(let n=0;n<7;n++){
     const a=TAU*n/7+k*.59+j*.11,rad=min(.144,bw/columns*.82),s=.41+.49*n/7
     leaves.add([u+cos(a)*rad*s,.325+h*n/7,v+sin(a)*rad*s],[rad,.04+.016*s,rad*.51], [0x268536,0x70ab2a,0x0e603b,0x035239][(n+k+j)%4],[.16,-a,.51])
    }
    for(const n of [-1,1])fruit.add([u+.058*q,.245+h*.76,v+n*.071],[.056,.061,.056],(j+k)%3===0?0xffac23:0xf63f19)
   }
  }
  for(let j=0;j<Math.ceil(d/.316);j++)trays.add([0,.023,-z+(j+.5)*d/Math.ceil(d/.316)],[.44,.05,d/Math.ceil(d/.316)-.018],0xf9ead4)
  for(const batch of parts)batch.flush()
  const Z=z+.36,X=x+.42
  span(widthRule,[-x,.04,Z],[x,.04,Z],.018);span(depthRule,[X,.04,z],[X,.04,-z],.018)
  for(const [j,q] of [-1,1].entries()){
   span(ticks[j],[q*x,.04,z+.11],[q*x,.04,Z+.16],.016)
   span(ticks[j+2],[x+.08,.04,q*z],[X+.15,.04,q*z],.018)
  }
  wide.text=`宽 ${fmt(w)} m`;deep.text=`长${Number(d.toFixed(2))===d?' ':'约 '}${fmt(d)} m`
  put(wide.anchor,[0,.04,Z]);put(deep.anchor,[X,.04,0]);put(area.anchor,[0,ridge,-.24*d])
 }
 return {pose:[.52,.49,1],size:[8.95,5.845],center:[.04,-.155,0],update(t){
  const state=plotSize(t)
  if(last!==state.width){rebuild(state);last=state.width}
  return `${wide.text} · ${deep.text} · 占地面积 12 m²`
 }}
}

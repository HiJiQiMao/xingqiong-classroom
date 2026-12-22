// A planar dissection carried out with rigid pieces. The four right triangles
// keep their edge lengths at every stage. The tray has (a+b)² removable tiles.
import {T,C,PI,cos,sin,clamp,hypot,put,span,collection} from './kit.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const spacing=.508
const ease=x=>clamp(x)**2*(3-2*clamp(x))
export function proofPieces(t,q=0){
 const a=2+Math.round(4*clamp(t)),b=4,s=a+b,free=a*a+b*b
 const from=[[0,a],[s,0],[a,s],[a,a]],to=[[0,0],[s,0],[s,s],[0,s]]
 const pieces=from.map(([u,v],i)=>{
  const phase=ease((q-[.145,0,.084,0][i])/.839),ang=PI*i/2
  const x=u+(to[i][0]-u)*phase,z=v+(to[i][1]-v)*phase,lift=i===1?0:[.92,0,.95,1.74][i]*sin(phase*PI)
  return {x,z,lift,ang,corners:[[x,z],[x+cos(ang)*a,z+sin(ang)*a],[x-sin(ang)*b,z+cos(ang)*b]]}
 })
 return {a,b,s,free,pieces}
}
function triangle(l,parent,color){
 const pivot=l.group([0,0,0],parent),body=l.group([0,0,0],pivot)
 const path=new T.Shape();path.moveTo(.006,.006);path.lineTo(.986,.006);path.lineTo(.006,.986);path.closePath()
 const geo=l.geo('proof:triangle',()=>new T.ExtrudeGeometry(path,{depth:.126,bevelEnabled:true,bevelSize:.005,bevelThickness:.014,bevelSegments:3}))
 const tile=l.mesh(geo,l.mat(color,.18,.345),[0,.143,0],body);tile.rotation.x=PI/2
 const border=l.line([[.021,.161,.021],[.955,.161,.021],[.021,.161,.955],[.021,.161,.021]],0xb4e1ff,body)
 const square=l.line([[.21,.164,.014],[.21,.164,.21],[.014,.164,.21]],0xdbf2ff,pivot)
 const stud=l.ball([0,.174,0],.036,l.brushed(C.pearl),pivot,12)
 return {pivot,body,stud,square,border}
}
export function pythagoras(l){
 const {box,group,callout,marker,brushed,cylinder,mat,light}=l
 const variant={labels:['重排三角形','还原两方砖'],value:0,stepValue:step=>step>=2?1:0}
 const main=group([-1.34,-.24,0]),board=group([0,0,0],main)
 const base=box([0,-.24,0],[1,.28,1],brushed(0x4c6787),main)
 const tray=box([0,-.145,0],[1,.172,1],mat(0x1e4061,.34,.42),main)
 const shadow=l.disk([0,-.41,0],[4,4],.74,main)
 const frame=collection(l,l.geo('proof:edge',()=>new T.BoxGeometry()),brushed(0xb0ccdc),4,main)
 const blocks=collection(l,l.geo('proof:cube',()=>new RoundedBoxGeometry(.505,.098,.505,2,.014)),mat(C.white,.13,.32),100,board)
 const tris=[0x294890,0x1e5ab4,0x315ead,0x163a8a].map(col=>triangle(l,board,col))
 // Independent triangle shows the lengths used to cut all four pieces. Its
 // movable vertex controls a. The right angle remains fixed at the upper left.
 const sample=group([1.78,-.15,-.68]),piece=triangle(l,sample,0x1a6fc6),grip=marker([0,.161,0],.132,C.gold,sample)
 const part=group([0,-.213,0],sample)
 const bed=box([0,-.016,0],[1,.19,1],mat(0xf4f8fc,.06,.33),part)
 const sampleShade=l.disk([0,-.137,0],[2,2],.38,part)
 const rules=[0,1,2].map(i=>cylinder([0,0,0],[1,0,0],.018,light([0x046aff,0x00866b,0xff970d][i]),sample))
 const marks=collection(l,l.geo('proof:divisions',()=>new T.BoxGeometry()),light(0x41637c),20,sample)
 const blue=callout([0,0,0],'',C.blue,board,[-.6,.47]),green=callout([0,0,0],'4² = 16',C.green,board,[.63,-.48])
 const golden=callout([0,0,0],'',C.yellow,board,[0,.1])
 const sum=callout([0,.15,0],'',C.pearl,main,[-.61,.48])
 const wide=callout([0,0,0],'',C.blue,sample,[.24,.55]),high=callout([0,0,0],'b = 4',C.green,sample,[-.3,-.35]),diagonal=callout([0,0,0],'斜边 c',C.yellow,sample,[.55,-.32])
 const pull=({x},t)=>t+x/(4*spacing)
 l.drag(grip,'拖动橙点改变直角边长度',pull,[0,1,0]);l.drag(piece.pivot,'左右拖动样板',pull,[0,1,0]);l.drag(blocks.object,'左右拖动调整边长',pull,[0,1,0])
 l.handle(grip,(_,t)=>t>=1?0:t+.25,'将直角边加长一格')
 const colors=[0x4898ee,0x26b488,0xffac26].map(c=>new T.Color(c)),tint=new T.Color()
 function placePiece(shape,a,b,point){
  put(shape.pivot,[point.x*spacing,.026+point.lift,point.z*spacing]);shape.pivot.rotation.y=-point.ang;shape.body.scale.set(a*spacing,1,b*spacing)
  put(shape.stud,[a*spacing*.27,.165,b*spacing*.27])
 }
 let last,prior
 return {pose:[-.235,1.074,1],center:[.27,-.05,0],size:[10.56,6.91],variant,update(t){
  const q=variant.value,{a,b,s,free,pieces}=proofPieces(t,q),size=s*spacing,d=size/2,X=a*spacing,Z=b*spacing
  if(last!==a){
   base.scale.set(size+.382,.28,size+.382);tray.scale.set(size+.244,.172,size+.244)
   shadow.scale.set(size*.84,size*.84,1);board.position.set(-d,0,-d);frame.clear()
   for(const j of [-1,1]){
    frame.add([0,-.04,j*(d+.062)],[size+.218,.138,.068]);frame.add([j*(d+.062),-.04,0],[.068,.138,size+.218])
   }
   frame.flush();placePiece(piece,a,b,{ang:0,x:0,z:0,lift:0});put(grip,[X,.18,0]);bed.scale.set(X+.44,.252,Z+.44)
   put(bed,[X/2,.09,Z/2]);put(sampleShade,[X/2,-.1,Z/2]);sampleShade.scale.set(X*.89+.3,Z*.99,1)
   span(rules[0],[0,.18,0],[X,.18,0],.021);span(rules[1],[0,.18,0],[0,.18,Z],.021);span(rules[2],[0,.18,Z],[X,.18,0],.027)
   marks.clear()
   for(let j=0;j<=a;j++)marks.add([j*spacing,.19,-.076],[.014,.018,.114])
   for(let j=0;j<=b;j++)marks.add([-.076,.19,j*spacing],[.114,.018,.014])
   marks.flush()
   for(const [p,x,y] of [[blue,X/2,X/2],[green,X+Z/2,X+Z/2],[golden,d,d],[sum,0,-d],[wide,X/2,0],[high,0,Z/2],[diagonal,X/2,Z/2]])put(p.anchor,[x,.163,y])
   blue.text=`${a}² = ${a*a}`;wide.text=`a = ${a}`;diagonal.text=`斜边 c ${Number.isInteger(hypot(a,b))?'=':'≈'} ${+hypot(a,b).toFixed(2)}`
   golden.text=`c² = ${free}`;sum.text=`外框 ${s} × ${s}`
  }
  if(last!==a||prior!==q){
   blocks.clear()
   const blend=ease(q)
   for(let j=0;j<s;j++)for(let k=0;k<s;k++){
    const hue=j<a&&k<a?0:j>=a&&k>=a?1:2
    blocks.add([(j+.5)*spacing,-.028,(k+.5)*spacing],[1,1,1],tint.copy(colors[hue]).lerp(colors[2],blend))
   }
   blocks.flush();tris.forEach((tri,j)=>placePiece(tri,a,b,pieces[j]))
   blue.visible=green.visible=q<.022;golden.visible=q>.975;last=a;prior=q
  }
  return q<.02?`两块方砖 ${a}² + 4² = ${free} 平方格`:q>.98?`中央正方形 ${s}² − 4 × ${2*a} = ${free} 平方格`:'重排四块全等三角形 · 外框大小和三角形面积不变'
 }}
}

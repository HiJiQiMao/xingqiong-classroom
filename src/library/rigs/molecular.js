import {T,TAU,PI,D,C,clamp,fmt,sin,cos,sqrt,point,vec,put,span} from './kit.js'
import {particles} from './instruments.js'
export const tetrahedral=[[1,1,1],[-1,1,-1],[1,-1,-1],[-1,-1,1]].map(a=>a.map(x=>x/sqrt(3)))
export const waterBonds=[-1,1].map(s=>[s*sin(52.25*D),-cos(52.25*D),0])
const colors={C:0x314767,H:0xe0f0ff,O:0xe53139,Cl:0x2aca81},sizes={C:.627,H:.371,O:.646,Cl:.63}
const add=(a,b,k=1)=>a.map((u,i)=>u+k*b[i]),scale=(a,k)=>a.map(x=>k*x)
function atom(l,unit,symbol,p,r=1){const mat=l.mat(colors[symbol],.18,.22);return l.ball(p,sizes[symbol]*r,mat,unit,52)}
function bond(l,unit,a,b,x,y,r=.093){const m=scale(add(a,b),.5);return [l.cylinder(a,m,r,l.mat(colors[x],.31,.25),unit),l.cylinder(m,b,r,l.mat(colors[y],.31,.25),unit)]}
function angleArc(l,parent,a,b,r,title){
 const A=vec(a).normalize(),B=vec(b).normalize(),theta=A.angleTo(B),axis=A.clone().cross(B).normalize(),fn=f=>A.clone().applyAxisAngle(axis,theta*f).multiplyScalar(r)
 l.tube(Array.from({length:45},(_,j)=>fn(j/44)),.018,l.light(C.yellow),parent)
 for(const t of [0,1])l.ball(fn(t),.042,l.light(C.yellow),parent)
 return l.callout(fn(.5),title,C.yellow,parent,[.56,-.71])
}
export function molecule(l,{index:i}){
 const water=i===72,chloro=i===59,eth=i===77,unit=l.group(),tips=[],nodes=[],outline=l.group([0,0,0],unit),center=[0,0,0]
 l.disk([0,-2.37,0],[3.68,2.3],.65)
 if(eth){
  for(const s of [-1,1]){
   const p=[1.143*s,0,0];atom(l,unit,'C',p)
   for(const v of [-1,1]){const q=add(p,[s*.49,v*.872,0],1.741);atom(l,unit,'H',q);bond(l,unit,p,q,'C','H');if(s===1&&v===1)l.callout(q,'氢 H',C.pearl,unit,[.68,.36],'detail')}
   l.cylinder([-1.143,.151*s,0],[1.143,.151*s,0],.099,l.mat(0x6f9ecb,.41,.25),unit)
  }
  const sheet=l.mesh(new T.PlaneGeometry(5.47,4.18),l.glass(C.mint,.094),[0,0,0],unit)
  l.line([[-2.735,-2.09,0],[-2.735,2.09,0],[2.735,2.09,0],[2.735,-2.09,0],[-2.735,-2.09,0]],C.mint,unit,true,.66)
  l.callout([0,.151,0],'碳碳双键',C.yellow,unit,[.66,.94]);l.callout([-2.5,-1.87,0],'共同平面',C.mint,unit,[-.69,-.42]);l.handle(sheet,(_,t)=>Math.abs(t-.25)<.01?0:.25,'正面与侧面')
 }else if(water){
  unit.position.y=-.01;atom(l,unit,'O',center);l.callout([0,.12,.48],'氧 O',0xffa999,unit,[-1.32,.22],'detail')
  for(const [j,d]of waterBonds.entries()){const p=scale(d,2.097);atom(l,unit,'H',p);bond(l,unit,center,p,'O','H',.106);if(j)l.callout(p,'氢 H',C.pearl,unit,[.87,-.24])}
  angleArc(l,unit,...waterBonds,1.264,'104.5°')
  for(const s of [-1,1]){
   const dir=point(0,.616,.787*s).normalize(),blob=l.ball(dir.clone().multiplyScalar(1.09),[.492,.821,.496],l.glass(C.violet,.3),unit,48)
   blob.quaternion.setFromUnitVectors(point(0,1,0),dir)
   const end=dir.clone().multiplyScalar(1.28);for(const v of [-1,1])l.marker(end.clone().add(point(.153*v,0,.015)),.078,0xe0c4ff,unit)
   l.callout(end,'孤电子对',0xdbc6ff,unit,[s*1.16,.78],s<0?'detail':'')
  }
 }else{
  atom(l,unit,'C',center);l.callout([0,0,0],'中心碳 C',C.sky,unit,[-.87,-.57],'detail')
  const pts=tetrahedral.map(d=>scale(d,2.245))
  for(let j=0;j<4;j++){
   const p=pts[j],node=atom(l,unit,'H',p),wire=bond(l,unit,center,p,'C','H');nodes.push({node,wire,p})
   if(j===0){const tag=l.callout(p,chloro?'待比较的位置':'氢 H',C.pearl,unit,[.73,.55]);tips.push(tag);if(chloro)l.handle(node,(_,t)=>t>=.5?0:1,'对比氢与氯')}
   if(!chloro)for(let k=0;k<j;k++)l.line([p,pts[k]],C.sky,outline,true,.71)
  }
  if(!chloro){const face=l.mesh(new T.TetrahedronGeometry(2.245,0),l.light(C.sky,.045),center,outline);angleArc(l,unit,pts[2],pts[3],1.338,'109.5°');l.callout(pts[1],'正四面体顶点',C.sky,unit,[-.95,.62],'detail')}
 }
 return {size:[8.25,6.44],pose:eth?[0,0,1]:water?[.22,.21,1]:[.24,.17,1],update(t,p,show){const u=t*TAU,rot=fmt(t*360,1)+'°';outline.visible=show
  if(eth){unit.rotation.x=u;return `C₂H₄ · 旋转 ${rot} · ${Math.abs(cos(u))<.025?'侧视，六个原子中心投影共线':'六个原子中心共面'}`}
  if(water){unit.rotation.y=u;return `H₂O · 旋转 ${rot} · 折线形 · 键角约 104.5°`}
  if(chloro){const change=t>=.5,{node,wire,p}=nodes[0],sym=change?'Cl':'H',end=scale(p,change?1.312:1);node.material=l.mat(colors[sym],.18,.22);node.scale.setScalar(sizes[sym]);put(node,end);span(wire[0],center,scale(end,.5),.093);span(wire[1],scale(end,.5),end,.093);wire[1].material=l.mat(colors[sym],.31,.25);put(tips[0].anchor,end);tips[0].text=change?'氯 Cl':'氢 H';tips[0].color=change?C.mint:C.pearl
   return change?'CH₃Cl · 3 根 C—H 键和 1 根 C—Cl 键':'CH₄ · 4 根 C—H 键 · 点按右上角的氢原子比较'
  }
  unit.rotation.y=u;return `CH₄ · 旋转 ${rot} · 正四面体 · 键角约 109.5°`
 }}
}

export function rearrange(l){
 const origin=[-2.08,.07,0],start=[origin,...tetrahedral.map(v=>add(origin,v,1.697)),[1.29,1.21,0],[2.86,1.21,0],[1.29,-1.17,0],[2.86,-1.17,0]]
 const end=[origin,...[1.52,-1.02].flatMap(y=>waterBonds.map(v=>add([2.019,y,0],v,1.262))),[-3.47,.07,0],[-.69,.07,0],[2.019,1.52,0],[2.019,-1.02,0]]
 const keys=['C','H','H','H','H','O','O','O','O'],atoms=keys.map((k,j)=>atom(l,l.root,k,start[j],.819)),from=l.group(),to=l.group()
 for(const [group,points,edges]of [[from,start,[[0,1],[0,2],[0,3],[0,4],[5,6],[7,8]]],[to,end,[[0,5],[0,6],[7,1],[7,2],[8,3],[8,4]]]]){
  for(const [a,b]of edges)for(const offset of keys[a]==='H'||keys[b]==='H'?[0]:[-.119,.119])bond(l,group,add(points[a],[0,offset,0]),add(points[b],[0,offset,0]),keys[a],keys[b],.07)
 }
 const tag=l.callout([-2.08,.59,.21],'',C.sky,undefined,[-.35,1.29]),tag2=l.callout([2.02,.26,0],'',C.pearl,undefined,[1.23,.02]);l.disk([0,-2.19,0],[4.8,2.21])
 return {size:[9.54,6.28],pose:[.19,.15,1],update(t){const u=clamp((t-.14)/.72);from.visible=u===0;to.visible=u===1
  atoms.forEach((node,j)=>{const a=vec(start[j]),b=vec(end[j]),s=sin(PI*u),h=[0,.92,-.53,1.06,-.61,1.18,-.19,0,-.4][j];node.position.lerpVectors(a,b,u).add(point(0,h*s,(j%2?1:-1)*s*(.73+j*.11)))})
  tag.text=from.visible?'甲烷 CH₄':to.visible?'二氧化碳 CO₂':'原子去向示意';tag2.text=from.visible?'2 个 O₂':to.visible?'2 个 H₂O':''
  return `碳 1 · 氢 4 · 氧 4 · ${from.visible?'反应物':to.visible?'生成物':'仅跟踪原子去向，省略反应机理'}`
 }}
}

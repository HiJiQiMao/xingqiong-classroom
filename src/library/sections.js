// A unit cube centred on the origin. Intersections are computed on its twelve
// finite edges. Vertices on a cutting plane are shared by up to three edges.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const norm=a=>Math.hypot(...a)
const scale=(a,n)=>a.map(x=>x*n)
const unit=a=>scale(a,1/norm(a))
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const eps=1e-9
export const cubeCorners=Array.from({length:8},(_,k)=>[1,2,4].map(bit=>k&bit?.5:-.5))
export const cubeEdges=cubeCorners.flatMap((_,i)=>[1,2,4].filter(bit=>!(i&bit)).map(bit=>[i,i|bit]))
export const directions=[[0,1,0],[1,0,1],[1,1,1],[1,.7,.5]]
export const cubeStops=[['平切',0,.5],['对角切',1,.5],['切去一角',2,.23],['斜切五面',3,.39],['穿过中心',2,.5]]
export const coneStops=[['四分之一高',0,.25],['一半高',0,.5],['四分之三高',0,.75],['靠近底面',0,.9]]
const trimmed=t=>Math.min(.98,Math.max(.02,Number.isFinite(t)?t:.5))
export const hasSection=id=>id==='math-1'||id==='math-10'
export function cleanSlice(id,input){
  if(!hasSection(id)||!input||!Number.isFinite(input.t))return
  const tilt=id==='math-1'&&Number.isInteger(input.tilt)&&directions[input.tilt]?input.tilt:0
  return {tilt,t:trimmed(input.t)}
}
export function cubeSection(tilt=2,fraction=.5){
  const t=trimmed(fraction),normal=unit(directions[tilt]||directions[0])
  const u=unit(Math.abs(normal[1])>.93?cross(normal,[0,0,1]):cross([0,1,0],normal)),v=cross(normal,u)
  const position=(t-.5)*normal.reduce((s,q)=>s+Math.abs(q),0)
  const distances=cubeCorners.map(c=>dot(c,normal)-position),points=[]
  function add(p){if(points.every(q=>norm(sub(p,q))>eps))points.push(p)}
  for(const [i,j] of cubeEdges){
    const a=distances[i],b=distances[j]
    if(Math.abs(a)<eps)add(cubeCorners[i])
    if(Math.abs(b)<eps)add(cubeCorners[j])
    if(a*b<0&&Math.abs(a)>eps&&Math.abs(b)>eps)add(cubeCorners[i].map((n,k)=>n+(cubeCorners[j][k]-n)*a/(a-b)))
  }
  const center=[0,1,2].map(k=>points.reduce((sum,p)=>sum+p[k],0)/points.length)
  const proj=p=>[dot(sub(p,center),u),dot(sub(p,center),v)]
  const angle=p=>{const [x,y]=proj(p);return Math.atan2(y,x)}
  points.sort((a,b)=>angle(a)-angle(b))
  const flat=points.map(proj),sides=points.length
  let area=0,perimeter=0
  for(const [i,[x,y]] of flat.entries()){
    const [a,b]=flat[(i+1)%sides];area+=x*b-y*a;perimeter+=Math.hypot(x-a,y-b)
  }
  const lengths=points.map((p,i)=>norm(sub(p,points[(i+1)%sides])))
  const regular=Math.max(...lengths)-Math.min(...lengths)<eps
  const shape=sides===3?(regular?'等边三角形':'三角形'):sides===4?(regular&&tilt===0?'正方形':tilt===1?(regular?'正方形':'长方形'):'四边形'):sides===5?'五边形':tilt===2&&regular?'正六边形':'六边形'
  return {kind:'cube',points,flat,center,normal,position,distances,shape,sides,lengths,area:Math.abs(area)*.5,perimeter,t,tilt}
}
// The lamp is rolled from a sector of radius 8 cm. The two cones are similar
// about their shared apex, so the section's radius is linear and area quadratic.
export function coneSection(value=.5,fraction=.5){
  const t=trimmed(fraction),degrees=Math.round(90+Math.min(1,Math.max(0,value))*180)
  const base=8*degrees/360,height=Math.sqrt(64-base*base),radius=base*t
  return {kind:'cone',degrees,t,base,height,radius,shape:'圆',area:Math.PI*radius*radius,perimeter:2*Math.PI*radius,normal:[0,1,0]}
}
export const cutFor=(id,value,slice)=>id==='math-10'?coneSection(value,slice.t):cubeSection(slice.tilt,slice.t)
export function cutReading(cut){
  return cut.kind==='cone'?`半径 ${+cut.radius.toFixed(3)} cm · 面积约 ${+cut.area.toFixed(3)} cm² · 占底面积 ${+(100*cut.t**2).toFixed(2)}%`:
    `${cut.shape} · ${cut.sides} 条边 · 周长 ≈ ${+cut.perimeter.toFixed(3)} · 面积 ≈ ${+cut.area.toFixed(3)}`
}
export const sectionQuestion=id=>id==='math-10'?
 {prompt:'平行底面切圆锥，截面在从顶点到底面的一半高度处。它的面积是底面积的多少？',options:['四分之一','二分之一','四分之三'],correct:0,explain:'截面半径是底面半径的一半。面积随半径的平方变化，变为原来的四分之一。',demo:{from:.92,to:.5}}:
 {prompt:'垂直于正方体的一条体对角线，经过正方体中心切一刀。截面是什么形状？',options:['正六边形','正方形','等边三角形'],correct:0,explain:'这个平面经过六条棱的中点。六条边等长，每个内角都是 120°。',demo:{from:.14,to:.5}}

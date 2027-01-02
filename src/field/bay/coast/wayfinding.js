import * as T from 'three'
import {sin,cos,pi,part,surface,mount} from '../kit.js'
import {centers} from './plan.js'

// Hang the enamel panels on the inward side of the balcony. A single atlas
// keeps six touchable signs in one draw. Stagger the back pair to clear the meridian and its supports.
export const rimWidth=2.292,rimHeight=.501
// The artwork is inset from the visible metal border. Pick the border as well,
// allowing a few screen pixels for oblique touch without stretching the artwork.
// Both points are projected through the same offset camera as the live view.
export function plaqueHit(casting,faces){
 const {origin:o,direction:d}=casting.ray,cam=casting.camera
 const viewport=cam?.view
 const width=viewport?.width,height=viewport?.height
 const pad=width&&height?Math.min(7,Math.max(3,2700/Math.min(width,height))):0
 let best=null
 for(const {s,z,radius,y,id} of faces){
  const reach=s*d.x+z*d.z
  if(reach<=1e-6)continue
  const distance=(radius-s*o.x-z*o.z)/reach
  if(distance<casting.near||distance>casting.far)continue
  const x=o.x+distance*d.x,w=o.z+distance*d.z
  const u=s*w-z*x,v=o.y+distance*d.y-y
  const du=u-Math.max(-rimWidth/2,Math.min(rimWidth/2,u))
  const dv=v-Math.max(-rimHeight/2,Math.min(rimHeight/2,v))
  let margin=0
  if(du||dv){
   if(!pad||Math.abs(du)>.56||Math.abs(dv)>.56)continue
   const p=new T.Vector3(x,y+v,w).project(cam)
   const q=new T.Vector3(x+z*du,y+v-dv,w-s*du).project(cam)
   if(q.z<-1||q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1)continue
   margin=Math.hypot((p.x-q.x)*width,(p.y-q.y)*height)*.5
   if(margin>pad)continue
  }
  if(!best||margin<best.margin||margin===best.margin&&distance<best.distance)best={id,distance,margin}
 }
 return best
}
export function gallerySigns(g,b){
 const count=centers.length,row=112
 const labels=surface(512,row*count,(ctx,w)=>{
  ctx.fillStyle='#10293b';ctx.fillRect(0,0,w,row*count)
  ctx.textBaseline='middle'
  for(const [i,c]of centers.entries()){
   const mid=(i+.5)*row
   ctx.fillStyle='#'+c.accent.toString(16).padStart(6,'0')
   ctx.font='600 55px "Segoe UI",sans-serif';ctx.fillText(String(i+1).padStart(2,'0'),23,mid-2)
   ctx.fillRect(115,mid-29,3,58)
   ctx.fillStyle='#fff'
   ctx.font='700 69px "Microsoft YaHei",sans-serif';ctx.fillText(c.short,148,mid+2,292)
   ctx.strokeStyle='#c2dbe2';ctx.lineWidth=5;ctx.lineJoin='round'
   ctx.beginPath();ctx.moveTo(457,mid+14);ctx.lineTo(484,mid-13)
   ctx.lineTo(459,mid-13);ctx.moveTo(484,mid-13);ctx.lineTo(484,mid+12);ctx.stroke()
  }
 })
 const faces=[],vertices=[],uv=[],triangles=[],r=6.598,y=7.816
 for(const [i,c]of centers.entries()){
  const allowance=c.id==='sky'?.209:c.id==='ocean'?.171:0
  const angle=Math.atan2(c.at[0],c.at[2])-allowance,s=sin(angle),z=cos(angle)
  const frame=part(g,s*r,y,z*r)
  frame.rotation.y=angle+pi
  b.box(frame,[0,0,0],[rimWidth,rimHeight,.086],0x203848,null,'metal')
  b.box(frame,[-1.075,0,.046],[.042,.401,.016],c.accent,null,'light')
  for(const k of [-1,1]){
   // Clamp saddles meet the circular top rail at radius 6.88 m.
   const x=k*.779,rail=Math.sqrt(6.88**2-x*x)-r
   b.box(frame,[x,.193,-rail],[.072,.387,.055],0x3f5560,null,'metal')
   b.box(frame,[x,.126,-(rail+.043)*.5],[.072,.089,rail-.043],0x495c63,null,'metal')
   b.box(frame,[x,.352,-rail],[.118,.114,.115],0xb1bdbf,null,'metal')
   for(const j of [-1,1])b.tube(frame,[k*1.112,j*.201,.042],[k*1.112,j*.201,.057],.014,0xc9cfcc,'metal',6)
   b.box(frame,[0,k*.239,.044],[2.245,.014,.016],0x93a8ad,null,'metal')
  }
  const radius=r-.048
  faces.push({s,z,radius,y,id:c.id})
  for(const [u,v]of [[0,0],[1,0],[1,1],[0,1]]){
   const x=(u-.5)*2.026+.014
   vertices.push(s*radius-z*x,y+(v-.5)*.428,z*radius+s*x)
   uv.push(u,1-(i+1-v+(v-.5)*.033)/count)
  }
  const a=4*i
  triangles.push(a,a+1,a+2,a,a+2,a+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(triangles)
 const panel=mount(g,geo,new T.MeshBasicMaterial({map:labels,toneMapped:false}),0,0,0,false)
 panel.name='Gallery wayfinding'
 return {panel,center:face=>centers[Math.floor(face/2)]?.id,frame:ray=>plaqueHit(ray,faces)}
}

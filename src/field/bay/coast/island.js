import * as T from 'three'
import {part,mount,cos,sin,tau,pi} from '../kit.js'
import {rand} from '../../state.js'
import {islandHeight,centers,clamp} from './plan.js'

import {seabirds} from './wildlife.js'
import {coastalRock,shoreGarden} from './ecotone.js'

function cobble(k){
 const shape=new T.DodecahedronGeometry(1,k===1?1:0)
 const attr=shape.attributes.position,colors=[]
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
  const r=1+.13*cos(x*4+k)*sin(z*6-y*2)+.071*sin(y*8.2+z)
  attr.setXYZ(i,x*r+.18*y,Math.min(.8+.14*x,y*r),z*r)
  const ao=clamp(.71+y*.33,.35,1)
  colors.push(ao,ao*.98,ao*.92)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.computeVertexNormals()
 return shape
}
function islandBed(g,b,map,turf,env){
 const mesh=new T.PlaneGeometry(72,52,112,84)
 mesh.rotateX(-pi/2)
 const pos=mesh.attributes.position,colors=[],col=new T.Color()
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  const y=islandHeight(x,z)
  pos.setY(i,y)
  const e=rand(i),grass=clamp((y-1.2)*.45+.3*sin(z*2.54+x*.7)+e*.32)
  col.setRGB(1-grass*.37,.928-grass*.251,.852-grass*.61).multiplyScalar(.69+.24*e)
  colors.push(...col.toArray())
 }
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh.computeVertexNormals()
 const stone=coastalRock(map,turf,env,false)
 mount(g,mesh,coastalRock(map,turf,env,true))
 const pieces=[cobble(0),cobble(1),cobble(2)]
 const shade=[0xffffff,0xadaea9,0xc6c9c0,0xd7d5ca,0xb6bec0,0xf4efe1]
 for(let i=0;i<545;i++){
  const a=tau*rand(i+4211),e=rand(i+10.23),s=i<102?1:0
  const d=s?.89+.15*rand(i*3.12):.69+.46*rand(i+.16)
  const x=32.5*d*sin(a),z=22*d*cos(a)
  const y=islandHeight(x,z)
  if(x<-22.2&&z>-5.47&&z<15||x>29&&Math.abs(z)<11||z>10&&Math.abs(x)<3.12)continue
  const r=s?1.02+1.95*e:.14+1.43*e
  const sg=r*(.59+.54*rand(i+.7))
  const surface=Math.min(y-.36*r,y<0?-.38:2.2+clamp(-z*.16,0,4))
  const c=shade[i%shade.length]
  b.piece(g,pieces[s?1:i%3],[x,surface,z],[r*1.24,sg,r],c,[rand(i*2.43)*.46,a,-.52+.61*rand(i+252)],stone)
 }
 // Scattered low reefs stop the water's edge reading as a perfect ellipse.
 for(let i=0;i<37;i++){
  const a=tau*rand(40.2+i)
  const x=36.34*sin(a),z=25.03*cos(a)
  if(Math.abs(x)<4||Math.abs(x)>28&&Math.abs(z)<15)continue
  const r=.32+1.21*rand(51+i*3)
  b.piece(g,pieces[0],[x,-.51*r,z],[r*1.32,r,r*.79],shade[i%6],[.15,a,-.2],stone)
 }
 return mesh
}
// Needles are alpha-tested instead of alpha-blended, so overlapping conifers
// write real depth even when the observer circles the island.
function crown(){
 const positions=[],colors=[],uv=[]
 for(let i=0;i<3;i++){
  const a=i*pi/3
  const u=.46*cos(a),v=.46*sin(a),k=1-.1*(i%2)
  const points=[[-u,0,v],[u,0,-v],[u,k,-v],[-u,k,v]]
  for(const j of [0,1,2,0,2,3]){
   positions.push(...points[j]);uv.push(...[[0,0],[1,0],[1,1],[0,1]][j])
   colors.push(.97,.99,.935)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 return geo
}
function forest(group,b,detail,spruce){
 const foliage=new T.MeshLambertMaterial({map:spruce,alphaTest:.49,side:T.DoubleSide,emissive:0x858993,emissiveMap:spruce})
 const trees=crown()

 const palette=[0xc0b49a,0xcbc5a9,0x9eafaf,0xc4c39d,0xb7c0bf,0x949f96,0xe8d4af]
 // Each course has a protected line of sight from the public gallery.
 const ok=(x,z)=>{
  if(z>2.4&&Math.abs(x)<6||Math.hypot(x,z)<11.25||x<-24&&z>-6||x>26&&z>-4)return false
  return centers.every(({at:[cx,,cz],size:[w,l]})=>{
   const s=clamp((cx*x+cz*z)/(cx*cx+cz*cz))
   if(Math.hypot(x-cx*s,z-cz*s)<2.12)return false
   if(Math.abs(cx-x)<w*.57&&Math.abs(cz-z)<l*.75)return false
   return true
  })
 }
 let count=0
 for(let i=0;i<1800&&count<185;i++){
  const x=60*rand(i+34.8)-30,z=40*rand(i+40.91)-22
  const y=islandHeight(x,z)
  if(y<1.25||Math.abs(x-18.9)<4.51&&Math.abs(z+10.28)<4.3||!ok(x,z)||z>3&&rand(27+i)>.29||x<-22.3&&z<0&&z>-13.4)continue
  const h=(z<-4?4.58:z<2?2.7:1.15)+(z<-7?7.49:z<4?3.4:2.69)*rand(29.6+i)
  const r=h*(.128+.066*rand(i+130))
  const green=palette[i%7]
  b.post(group,x,z,y-.94,y+h*.739,.014*h,0x493b29,'dull',5,.27)
  b.piece(group,trees,[x,y-.237,z],[r*3.347,h*1.03,r*3.347],green,[0,i*.81,0],foliage)
  if(z<-7)b.piece(detail,trees,[x+.743,y-.21,z+.641],[r*2.367,h*.695,r*2.367],green,[0,i*.57,0],foliage)
  count++
 }
 return dusk=>{foliage.emissiveIntensity=.91-.83*dusk}
}
export async function shoreIsland(scene,b,stone,spruce,turf,scrub,env,checkpoint){
 const land=part(scene),detail=part(land)
 const mesh=islandBed(land,b,stone,turf,env)
 await checkpoint()
 const trees=forest(land,b,detail,spruce)
 const garden=shoreGarden(land,detail,b,mesh,scrub,env)
 await checkpoint()
 const birds=seabirds(scene)
 return {land,detail,move(time,level){detail.visible=level>0;birds(time);trees(env.dusk.value);garden(env.dusk.value)}}
}

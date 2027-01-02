import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const pi=Math.PI,tau=2*pi
export const {sin,cos}=Math
export const V=(...a)=>new T.Vector3(...a)
export const pebble=0x8796a2,white=0xe6eef3,ice=0xd1e2ef,ink=0x142e46,blue=0x0656b5,marine=0x052e65,orange=0xff7d18,brass=0xeab36a,red=0xe64326,yellow=0xffbf22,black=0x101d29,steel=0x9caec1,cyan=0x17cdc2
export const part=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
export function mount(parent,geo,mat,x=0,y=0,z=0,shadow=true){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z)
 m.castShadow=shadow&&!mat.transparent&&!mat.isMeshBasicMaterial
 m.receiveShadow=!mat.isMeshBasicMaterial
 parent.add(m);return m
}
export function surface(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h;const g=canvas.getContext('2d')
 paint(g,w,h)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4;return tex
}
export function wrap(tex,x,y){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(x,y);return tex}
export const outline=(color,opacity=.21)=>new T.MeshPhysicalMaterial({color,transparent:true,opacity,roughness:.125,metalness:.12,clearcoat:1,depthWrite:false,side:T.DoubleSide})
export const up=V(0,1,0)
const matrix=new T.Object3D()
export function kit(){
 // Batch stationary parts by geometry and paint finish. Transforms are local
 // to the moving carriage, hatch, gauge, vessel or arm which owns each batch.
 const mats={},pending=new Map(),geo=new Map()
 const paint=(color,metalness,roughness,extra)=>new T.MeshStandardMaterial({color,metalness,roughness,...extra})
 mats.satin=paint(0xffffff,.16,.38)
 mats.metal=paint(0xffffff,.77,.26)
 mats.dull=paint(0xffffff,.045,.71)
 mats.light=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})
 mats.glass=outline(0x77d7ff,.18)
 const soft=surface(128,128,g=>{
  const s=g.createRadialGradient(64,64,1,64,64,64)
  s.addColorStop(0,'#000b');s.addColorStop(.47,'#0007');s.addColorStop(.78,'#0002');s.addColorStop(1,'#0000')
  g.fillStyle=s;g.fillRect(0,0,128,128)
 })
 mats.shade=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,opacity:.65,color:0x061c28,polygonOffset:true,polygonOffsetFactor:-.5})
 const axis=(a,b)=>new T.Quaternion().setFromUnitVectors(up,b.clone().sub(a).normalize())
 const tint=new T.Color()
 const make=(name,fn)=>{if(!geo.has(name))geo.set(name,fn());return geo.get(name)}
 function piece(group,geometry,pos,scale,color,rot,finish='satin'){
  const material=typeof finish==='string'?mats[finish]:finish
  const key=geometry.uuid+material.uuid
  if(!pending.has(group))pending.set(group,new Map())
  const batch=pending.get(group)
  if(!batch.has(key))batch.set(key,{geometry,material,transforms:[],colors:[]})
  const set=batch.get(key)
  matrix.position.set(...pos);matrix.scale.set(...scale)
  if(rot?.isQuaternion)matrix.quaternion.copy(rot)
  else matrix.rotation.set(...(rot||[0,0,0]))
  matrix.updateMatrix()
  set.transforms.push(matrix.matrix.clone());set.colors.push(color)
 }
 const box=(g,p,s,c,r,m)=>piece(g,make('cube',()=>new T.BoxGeometry()),p,s,c,r,m)
 const softbox=(g,p,s,c,r,m)=>piece(g,make('panel',()=>new RoundedBoxGeometry(1,1,1,1,.045)),p,s,c,r,m)
 const ball=(g,p,s,c,r,m)=>piece(g,make('orb',()=>new T.SphereGeometry(1,18,12)),p,typeof s==='number'?[s,s,s]:s,c,r,m)
 function tube(g,a,b,r,c,m='metal',n=16,top=1){
  const start=V(...a),end=V(...b)
  const h=start.distanceTo(end)
  if(h<1e-6)return
  piece(g,make('rod'+n+'-'+top,()=>new T.CylinderGeometry(top,1,1,n)),start.clone().lerp(end,.5).toArray(),[r,h,r],c,axis(start,end),m)
 }
 function post(g,x,z,b,t,r,c,m,n,top){tube(g,[x,b,z],[x,t,z],r,c,m,n,top)}
 function ring(g,p,r,d,c,rot=[pi/2,0,0],m='metal',n=48){
  const k=+(d/r).toFixed(3)
  piece(g,make('hoop'+n+'-'+k,()=>new T.TorusGeometry(1,k,8,n)),p,[r,r,r],c,rot||[pi/2,0,0],m)
 }
 function pipe(g,points,r,c,m='metal'){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  const shape=new T.TubeGeometry(curve,points.length*5,r,8)
  return mount(g,shape,paint(c,m==='metal'?.79:.12,.36))
 }
 function plate(g,p,size,tex,rot,emission=false){
  const mat=emission?new T.MeshBasicMaterial({map:tex,toneMapped:false}):paint(0xffffff,.09,.51,{map:tex})
  const obj=mount(g,new T.PlaneGeometry(...size),mat,...p,false)
  if(rot)obj.rotation.set(...rot)
  return obj
 }
 function print(g,p,w,h,str,bg='#052b54',fg='#f2fbff',rot=null){
  const width=Math.min(1536,Math.max(256,Math.round(w/h*112)))
  const tex=surface(width,128,(ctx,v)=>{
   ctx.fillStyle=bg;ctx.fillRect(0,0,v,128);ctx.fillStyle=fg
   ctx.font='700 79px "Segoe UI","Microsoft YaHei",sans-serif'
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,v/2,65,v-20)
  })
  return plate(g,p,[w,h],tex,rot,true)
 }
 function shade(g,p,w,d){piece(g,make('floor',()=>new T.PlaneGeometry(1,1)),p,[w,d,1],0xffffff,[-pi/2,0,0],'shade')}
 function seal(){
  let count=0
  for(const [parent,batches] of pending){
   for(const {geometry,material,transforms,colors} of batches.values()){
    const o=new T.InstancedMesh(geometry,material,transforms.length)
    for(const [i,m] of transforms.entries()){
     o.setMatrixAt(i,m);o.setColorAt(i,tint.setHex(colors[i]))
    }
    // Small fasteners are below a shadow texel. Only load the shadow
    // sampling shader for surfaces large enough to show contact shadows.
    const lit=!material.transparent&&!material.isMeshBasicMaterial
    const large=lit&&transforms.some(m=>{
     const a=m.elements
     const x=a[0]*a[0]+a[1]*a[1]+a[2]*a[2],y=a[4]*a[4]+a[5]*a[5]+a[6]*a[6],z=a[8]*a[8]+a[9]*a[9]+a[10]*a[10]
     return x*y+x*z+y*z>.52
    })
    o.castShadow=large&&geometry.type!=='IcosahedronGeometry'
    o.receiveShadow=o.castShadow
    o.matrixAutoUpdate=false
    o.computeBoundingSphere()
    parent.add(o);count+=transforms.length
   }
  }
  pending.clear();geo.clear()
  for(const m of Object.values(mats))if(m.transparent)m.forceSinglePass=true
  return count
 }
 return {box,softbox,post,tube,ring,ball,pipe,plate,print,paint,shade,piece,seal,mats}
}
export function freeWorld(scene){
 const geometry=new Set(),materials=new Set(),maps=new Set()
 scene.traverse(c=>{
  if(c.isInstancedMesh)c.dispose()
  if(c.isLight&&c.shadow)c.shadow.dispose()
  if(c.geometry)geometry.add(c.geometry)
  if(c.material)for(const m of [c.material].flat())materials.add(m)
 })
 for(const m of materials){
  for(const key of ['map','bumpMap','roughnessMap','normalMap','alphaMap','emissiveMap'])if(m[key])maps.add(m[key])
  m.dispose()
 }
 geometry.forEach(g=>g.dispose());maps.forEach(t=>t.dispose())
 scene.environment=null;scene.clear()
}

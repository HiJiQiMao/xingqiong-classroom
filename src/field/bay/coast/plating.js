import * as T from 'three'

// Each Blender assembly is one moving frame. Retain its pivot, AO and the
// original PBR response of every fastener while batching opaque surfaces.
// Optical ports, light sources and the underwater instrument stay independent.
const brush=/titanium|bearings|Phosphor|Roof ribs|tubing|Zinc/
const seaPaint=/Hull white|Ocean navy|Anti-fouling|Zinc|Deck topcoat/
const separate=/optical glass|Corrector plate|bridge glass|Anti-fouling|lamps|Beacon|Navigation|lights/
const doubleSided=/Hull white|Ocean navy|Anti-fouling/
export function twoSides(object,images,m){
 return m.userData.plated?m.side===T.DoubleSide:object===images.optics||object===images.scout||object===images.wind||(object===images.ship||object===images.launch)&&doubleSided.test(m.name)
}
function values(m){
 const gold=/Deep sea yellow|Golden leading edges/.test(m.name)
 return [Math.round(255*(gold?.241:m.metalness)),Math.round(255*(gold?.32:m.roughness)),brush.test(m.name)?255:0,seaPaint.test(m.name)?255:0]
}
export function surfaceAttribute(geometry,m){
 if(geometry.hasAttribute('plating'))return
 const data=new Uint8Array(geometry.attributes.position.count*4),shine=values(m)
 new Uint32Array(data.buffer).fill(new Uint32Array(Uint8Array.from(shine).buffer)[0])
 geometry.setAttribute('plating',new T.BufferAttribute(data,4,true))
}
// These GLBs contain packed float32 positions and normals, normalized uint16
// colors and scalar uint16 indices. Preserve the generic path for other layouts.
function classroomPack(geometry,material,offset,indexOffset,positions,normals,colors,plates,indices,coat){
  const {position,normal,color}=geometry.attributes, index=geometry.index;
  if(position.isInterleavedBufferAttribute||normal.isInterleavedBufferAttribute||color.isInterleavedBufferAttribute||
    !(position.array instanceof Float32Array)||!(normal.array instanceof Float32Array)||
    !(color.array instanceof Uint16Array)||!color.normalized||color.itemSize!==4||
    position.itemSize!==3||normal.itemSize!==3||position.normalized||normal.normalized||
    !(index.array instanceof Uint16Array)||index.normalized||index.itemSize!==1||
    position.count!==normal.count||position.count!==color.count)return false;
  positions.set(position.array,offset*3); normals.set(normal.array,offset*3);
  const {r,g,b}=material.color, raw=color.array, end=raw.length;
  for(let i=0,j=offset*4;i<end;i+=4,j+=4){
    colors[j]=raw[i]/65535*r;colors[j+1]=raw[i+1]/65535*g;
    colors[j+2]=raw[i+2]/65535*b;colors[j+3]=1;
  }
  const packed=new Uint32Array(Uint8Array.from(coat).buffer)[0];
  new Uint32Array(plates.buffer,plates.byteOffset,plates.length/4).fill(packed,offset,offset+position.count);
  for(let i=0;i<index.count;i++)indices[indexOffset+i]=index.array[i]+offset;
  return true;
}

function merged(list,side){
 let count=0,size=0
 for(const {geometry:g}of list){count+=g.attributes.position.count;size+=g.index.count}
 const attr=new T.BufferGeometry()
 const pos=new Float32Array(count*3),norm=new Float32Array(count*3),rgb=new Float32Array(count*4)
 const coat=new Uint8Array(count*4),idx=new (count>65535?Uint32Array:Uint16Array)(size)
 let start=0,face=0
 for(const {geometry:g,material:m}of list){
  const {position:p,normal:n,color:c}=g.attributes,shine=values(m)
  if(classroomPack(g,m,start,face,pos,norm,rgb,coat,idx,shine)){
   face+=g.index.count;start+=p.count;continue
  }
  for(let i=0;i<p.count;i++){
   const j=3*(i+start)
   pos[j]=p.getX(i);pos[j+1]=p.getY(i);pos[j+2]=p.getZ(i)
   norm[j]=n.getX(i);norm[j+1]=n.getY(i);norm[j+2]=n.getZ(i)
   const k=4*(i+start)
   rgb[k]=c.getX(i)*m.color.r;rgb[k+1]=c.getY(i)*m.color.g;rgb[k+2]=c.getZ(i)*m.color.b;rgb[k+3]=1
   coat.set(shine,k)
  }
  for(let i=0;i<g.index.count;i++)idx[face++]=start+g.index.getX(i)
  start+=p.count
 }
 for(const [key,data] of [['position',pos],['normal',norm],['color',rgb]])attr.setAttribute(key,new T.BufferAttribute(data,key==='color'?4:3))
 attr.setAttribute('plating',new T.BufferAttribute(coat,4,true))
 attr.setIndex(new T.BufferAttribute(idx,1))
 attr.computeBoundingSphere()
 const material=new T.MeshStandardMaterial({vertexColors:true,side})
 material.userData.plated=true
 const result=new T.Mesh(attr,material)
 result.receiveShadow=result.castShadow=true
 return result
}
export function batchPlating(object,images){
 const buckets=new Map(),identity=new T.Matrix4()
 object.traverse(m=>{
  const g=m.geometry,a=m.material
  if(!m.isMesh||m.isSkinnedMesh||m.children.length||!g.index||!g.attributes.color||!g.attributes.normal)return
  if(!a.isMeshStandardMaterial||a.transparent||a.emissive.getHex()!==0||separate.test(a.name)||a.map)return
  if(['SampleLine','Keelwork','WaterSampler'].includes(m.parent.name)||m.name==='SampleLine')return
  m.updateMatrix()
  if(!m.matrix.equals(identity))return
  const side=twoSides(object,images,a)?T.DoubleSide:T.FrontSide
  const k=m.parent.id*4+side
  if(!buckets.has(k))buckets.set(k,{list:[],side,parent:m.parent})
  buckets.get(k).list.push(m)
 })
 for(const {list,side,parent} of buckets.values()){
  if(list.length<2)continue
  const geometry=merged(list,side)
  for(const m of list){m.removeFromParent();m.geometry.dispose()}
  parent.add(geometry)
 }
}

import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const PI=Math.PI,TAU=2*PI,D=PI/180
export const {sin,cos,abs,min,max,sqrt,hypot}=Math
export const clamp=(v,a=0,b=1)=>min(b,max(a,v))
export const fmt=(v,d=2)=>String(+v.toFixed(d)).replace('-','−')
export const point=(...p)=>new T.Vector3(...p)
export const vec=p=>p.isVector3?p:point(...p)
export const C={chrome:0xd2dbe3,pearl:0xe7f3ff,steel:0x657b96,deep:0x142541,dark:0x081326,blue:0x086cf1,sky:0x24abff,green:0x36c99b,mint:0x10ccab,yellow:0xff9718,gold:0xf99b32,coral:0xff6554,red:0xc82e3b,violet:0xa08bf7,white:0xffffff}
const up=point(0,1,0)
export function span(m,a,b,r=1){const A=vec(a),B=vec(b),dir=B.clone().sub(A),len=dir.length();m.position.lerpVectors(A,B,.5);m.visible=len>1e-6&&r>0;if(m.visible){m.scale.set(r,len,r);m.quaternion.setFromUnitVectors(up,dir.normalize())}return m}
export function put(m,p){m.position.copy(vec(p));return m}
export function linePoints(obj,fn){const at=obj.geometry.attributes.position,n=at.count;for(let j=0;j<n;j++){const a=fn(j/(n-1),j);if(a.isVector3)at.setXYZ(j,a.x,a.y,a.z);else at.setXYZ(j,...a)}at.needsUpdate=true;obj.geometry.computeBoundingSphere();if(obj.material.isLineDashedMaterial)obj.computeLineDistances();return obj}
export function platePaint(draw,w=512,h=512){
 const el=document.createElement('canvas');el.width=w;el.height=h;const g=el.getContext('2d');draw(g,w,h)
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
export function kit(root){
 const mats=new Map(),geos=new Map(),tags=[],extra=new Set(),handles=[],grips=[]
 const keep=x=>(extra.add(x),x)
 function mat(color=C.chrome,metalness=.26,roughness=.3,other={}){
  if(color?.isMaterial)return color
  const id=[color,metalness,roughness,JSON.stringify(other)].join(',');if(!mats.has(id))mats.set(id,new T.MeshStandardMaterial({color,metalness,roughness,...other}))
  return mats.get(id)
 }
 function light(color,alpha=1){if(color?.isMaterial)return color;const id='light'+color+':'+alpha;if(!mats.has(id))mats.set(id,new T.MeshBasicMaterial({color,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,toneMapped:false,side:T.DoubleSide}));return mats.get(id)}
 function glass(color=C.sky,alpha=.27){
  const k='glass'+color+'@'+alpha
  if(!mats.has(k))mats.set(k,new T.MeshPhysicalMaterial({color,metalness:.12,roughness:.1,transparent:true,opacity:alpha,depthWrite:false,side:T.DoubleSide,ior:1.49,clearcoat:1,clearcoatRoughness:.06,specularIntensity:1.4,envMapIntensity:1.3}))
  return mats.get(k)
 }
 const brushed=(col=C.chrome)=>mat(col,.84,.205),enamel=(col=C.blue)=>mat(col,.31,.16)
 function geo(key,factory){if(!geos.has(key))geos.set(key,factory());return geos.get(key)}
 function group(p=[0,0,0],parent=root){const m=new T.Group();parent.add(m);return put(m,p)}
 function mesh(g,m,p=[0,0,0],parent=root){const obj=new T.Mesh(g,mat(m));parent.add(obj);put(obj,p);return obj}
 function box(p,size,m,parent=root,r=0){if(r){const key=`round${size.join(':')}:${r}`;return mesh(geo(key,()=>new RoundedBoxGeometry(...size,3,r)),m,p,parent)}const obj=mesh(geo('box',()=>new T.BoxGeometry()),m,p,parent);obj.scale.set(...size);return obj}
 function ball(p,r,m,parent=root,detail=32){const obj=mesh(geo('sphere'+detail,()=>new T.SphereGeometry(1,detail,Math.max(12,Math.floor(detail*.68)))),m,p,parent);if(Array.isArray(r))obj.scale.set(...r);else obj.scale.setScalar(r);return obj}
 function cylinder(a,b,r,m,parent=root,sides=28,open=false){return span(mesh(geo('rod'+sides+open,()=>new T.CylinderGeometry(1,1,1,sides,1,open)),m,[0,0,0],parent),a,b,r)}
 function cone(a,b,r,m,parent=root){return span(mesh(geo('cone',()=>new T.ConeGeometry(1,1,36)),m,[0,0,0],parent),a,b,r)}
 function hoop(center,r,bore,m,parent=root,axis='z',sweep=TAU){const obj=mesh(geo(`hoop${r}:${bore}:${sweep}`,()=>new T.TorusGeometry(r,bore,12,112,sweep)),m,center,parent);if(axis==='y')obj.rotation.x=Math.PI/2;if(axis==='x')obj.rotation.y=Math.PI/2;return obj}
 function tube(ps,r,m,parent=root,smooth=false){const pts=ps.map(vec),curve=new T.CatmullRomCurve3(pts);const obj=mesh(new T.TubeGeometry(curve,Math.max(32,ps.length*2),r,smooth?14:8,false),m,[0,0,0],parent);return obj}
 function line(ps,col=C.sky,parent=root,dash=false,opacity=1){const material=dash?new T.LineDashedMaterial({color:col,opacity,transparent:opacity<1,dashSize:.095,gapSize:.07}):new T.LineBasicMaterial({color:col,opacity,transparent:opacity<1});material.toneMapped=false
 const g=typeof ps==='number'?new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(ps*3),3)):new T.BufferGeometry().setFromPoints(ps.map(vec));const obj=new T.Line(g,material);parent.add(obj);if(dash)obj.computeLineDistances();return obj}
 function arrow(a,b,r,m,parent=root){const obj=group([0,0,0],parent),stem=cylinder([0,0,0],[0,1,0],1,m,obj),tip=cone([0,0,0],[0,1,0],1,m,obj);obj.between=(start,end)=>{const A=vec(start),B=vec(end),length=A.distanceTo(B);obj.visible=length>1e-4;if(!obj.visible)return;const stemTip=B.clone().lerp(A,min(.46,r*6/length));span(stem,A,stemTip,r);span(tip,stemTip,B,min(r*2.65,length/4))};obj.between(a,b);return obj}
 function callout(p,text,color=C.sky,parent=root,offset=[.55,.45],category=''){
  const anchor=group(p,parent),entry={anchor,text,color,offset,category,visible:true};tags.push(entry);return entry
 }
 function labelPlane(text,w,h,color='#edf6ff',bg=null,size=67){const map=keep(platePaint((g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.fillStyle=color;g.font=`650 ${size}px -apple-system,"PingFang SC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2,W*.95)},Math.round(128*w/h),128));return new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false})}
 function label(p,value,w,h,parent=root,col='#fff',bg=null){return mesh(new T.PlaneGeometry(w,h),labelPlane(value,w,h,col,bg,88),p,parent)}
 function disk(p,r,alpha=.45,parent=root){const key='shadow'+alpha;if(!mats.has(key)){
  const map=keep(platePaint((g,w,h)=>{const gradient=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gradient.addColorStop(0,'#273e6bb8');gradient.addColorStop(.39,'#526e9661');gradient.addColorStop(.68,'#526e961f');gradient.addColorStop(1,'#7791be00');g.fillStyle=gradient;g.fillRect(0,0,w,h)},128,128))
  mats.set(key,new T.MeshBasicMaterial({map,transparent:true,opacity:alpha,depthWrite:false,side:T.DoubleSide,toneMapped:false}))}
  const obj=mesh(geo('shadowPlane',()=>new T.PlaneGeometry(2,2)),mats.get(key),p,parent);obj.scale.set(r[0]||r,r[1]||r,1);obj.rotation.x=-PI/2;return obj
 }
 function platform(y=-1.9,w=8.45,d=3.3,parent=root){
  const unit=group([0,y,0],parent);box([0,-.185,0],[w,.34,d],brushed(0x617188),unit,.13);box([0,-.23,0],[w+.02,.042,d+.02],brushed(0xdfe6f2),unit,.02);box([0,-.016,0],[w-.1,.05,d-.1],mat(0x9bb0c5,.56,.32),unit,.025)
  for(let s of [-1,1])for(let z of [-1,1]){const x=s*(w/2-.31),Z=z*(d/2-.31);cylinder([x,-.04,Z],[x,.025,Z],.075,brushed(),unit,18);box([x,.028,Z],[.1,.012,.019],C.deep,unit)}
  for(const s of [-1,1])for(const z of [-1,1]){
   const x=s*(w/2-.37),Z=z*(d/2-.31)
   cylinder([x,-.438,Z],[x,-.33,Z],.172,brushed(0x233143),unit);disk([x,-.441,Z],[.52,.42],.82,unit)
   box([x,.027,Z],[.018,.012,.097],C.deep,unit)
  }
  box([0,-.116,d*.5],[w*.78,.03,.015],brushed(0x2d425b),unit,.007)
  box([-.34*w,-.116,d*.5+.009],[w*.096,.026,.015],light(0x399aff),unit,.006)
  disk([0,-.44,0],[w*.69,d*1.13],.9,unit);return unit
 }
 function marker(p,r,col,parent=root){const obj=group(p,parent);ball([0,0,0],r,light(col),obj);ball([0,0,0],r*1.38,light(col,.17),obj);ball([0,0,0],r*1.96,light(col,.07),obj);return obj}
 function drag(object,name,fn,normal=[0,0,1]){grips.push({object,name,fn,normal})}
 function handle(object,value,name){handles.push({object,value,name})}
 const shells=new Map()
 function shell(object,opacity=.17){
  object.traverse(node=>{if(node.isMesh)shells.set(node,opacity)})
  return object
 }
 const release=new Set()
 const onRelease=callback=>release.add(callback)
 let disposed=false
 function dispose(){
  if(disposed)return
  disposed=true
  root.traverse(node=>{
   if(node.geometry)extra.add(node.geometry)
   if(node.isInstancedMesh)extra.add(node)
   for(const material of [node.material].flat())if(material)extra.add(material)
  })
  const trash=new Set([...extra,...mats.values(),...geos.values()])
  function texture(value){
   if(value?.isTexture&&!value.userData?.shared&&!value.isRenderTargetTexture)trash.add(value)
  }
  for(const material of trash){
   if(!material?.isMaterial)continue
   for(const value of Object.values(material))texture(value)
   if(material.uniforms)for(const {value} of Object.values(material.uniforms)){
    if(Array.isArray(value))value.forEach(texture);else texture(value)
   }
  }
  for(const callback of release)callback()
  for(const item of trash)if(!item?.isTexture||!item.userData?.shared)item?.dispose?.()
  release.clear();shells.clear();extra.clear();mats.clear();geos.clear()
  tags.length=0;handles.length=0;grips.length=0;root.clear()
 }
 return {root,onRelease,shell,shells,mat,light,glass,brushed,enamel,geo,keep,group,mesh,box,ball,cylinder,cone,hoop,tube,line,arrow,callout,label,labelPlane,platform,disk,marker,handle,drag,dispose,tags,handles,grips}
}

// Assemble each family in one draw call. A single transform pool is reused when
// the model changes dimensions. Hidden slots are never drawn.
export function collection(l,geometry,material,count,parent=l.root){
 const batch=l.keep(new T.InstancedMesh(geometry,material,count)),item=new T.Object3D(),tone=new T.Color()
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;batch.count=0;parent.add(batch)
 function add(pos,scale,color,angles){
  item.position.set(...pos);item.scale.set(...scale);item.rotation.set(...(angles||[0,0,0]));item.updateMatrix()
  if(batch.count===count)throw Error('模型实例超出容量')
  if(color!=null)batch.setColorAt(batch.count,tone.set(color))
  batch.setMatrixAt(batch.count++,item.matrix)
 }
 return {object:batch,add,clear(){batch.count=0},flush(){batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true}}
}

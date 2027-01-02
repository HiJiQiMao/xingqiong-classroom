import {growth} from './prism.js'
import * as T from 'three'
import {acquireStudio} from '../library/renderer-lease.js'
import {submersible} from './ocean/sub.js'
import {waterLighting,mist,aeration} from './ocean/light.js'
import {bound,rand} from './state.js'

function sun(scene,color,value,x,y,z){
 const key=new T.DirectionalLight(color,value)
 key.position.set(x,y,z);scene.add(key);return key
}

function submarine(scene){
 const time={value:0},craft=submersible(waterLighting(time)),drift=mist(scene)
 const bubbles=aeration(craft.root),camera=new T.PerspectiveCamera(34,1,.08,110)
 scene.environmentIntensity=.79
 sun(scene,0xfff9ec,2.16,-2.4,5.4,4.3);sun(scene,0x82e5ff,2.06,3.7,5,-4.5);sun(scene,0xaddbff,.63,4,-2,2)
 scene.add(new T.HemisphereLight(0xe4f9ff,0x60869c,.61),craft.root)
 let yaw=-.59,pitch=.2,zoom=1,lastLoad=0,release=-30,adjusted=false
 return {camera,
  get adjusted(){return adjusted},
  reset(mode){
   adjusted=false
   ;[yaw,pitch,zoom]=mode===1?[-.05,.013,1.12]:mode===2?[0,.02,.78]:[-.59,.196,1.04]
  },
  zoom(by){adjusted=true;zoom=bound(zoom*by,.55,2.3)},
  turn(dx,dy){adjusted=true;yaw+=dx*.007;pitch=bound(pitch+dy*.006,-1.26,1.26)},
  update(s){
   const {w,h,mode,state,clock}=s
   const k=Math.min(w*.765/6,h*.56/3.05)*zoom
   camera.aspect=w/h;camera.position.z=h/(2*k*Math.tan(camera.fov*Math.PI/360))
   camera.updateProjectionMatrix()
   const obj=craft.root
   obj.position.y=state.dy*Math.min(.64,.105*h/k)
   obj.rotation.set(pitch,yaw,0)
   time.value=clock
   craft.update(clock,state,mode===1?'inside':'outside')
   if(lastLoad>state.fraction)release=clock
   lastLoad=state.fraction;bubbles(clock-release,s.px)
   drift(clock,camera,s.px)
   obj.updateMatrixWorld();camera.updateMatrixWorld()
   const project=(x,y,z)=>{
    const p=new T.Vector3(x,y,z).applyMatrix4(obj.matrixWorld).project(camera)
    return [(p.x+1)*w/2,(1-p.y)*h/2]
   }
   s.sub={project,k}
  }
 }
}

function rockMesh(seed,top,material){
 // Accretion rings around a drip axis. A narrow taper grows down from the
 // roof, while a blunter mound grows up from the splash point on the floor.
 const n=94,bands=74,values=[],colors=[],uv=[],index=[],tint=new T.Color()
 for(let j=0;j<=bands;j++){
  const v=j/bands,q=1-v
  const base=top?.89*q**2.04+.208*q**.41:Math.pow(1-v*v,.30)*(.8-.38*v+.13*Math.cos(4*v))
  for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2
   const flute=.052*Math.sin(a*7+seed+4*v)+.025*Math.cos(a*13+2*v+seed)+.016*Math.cos(a*34+seed+v*8)
   const ring=.029*Math.sin(v*53+seed+1.25*Math.sin(3*a+v*4))+.022*Math.sin(v*127+Math.cos(a))
   const r=base*(1+flute+ring+.017*rand(1+j*n+i+seed))
   const y=v+base*.015*Math.cos(26*a+v*7)+q**5*(.056*Math.sin(a*2+seed)+.045*Math.cos(a*5))
   uv.push(.5+.464*Math.cos(a)+.016*Math.sin(v*9+a),top?1-v:v)
   values.push(r*Math.cos(a)+.034*Math.sin(v*7)*q,y,r*Math.sin(a))
   tint.setHex(top?0xf2e9dc:0xe7e2de).multiplyScalar(.78+flute*1.1+.05*Math.sin(v*89+seed+flute*10)+.145*rand(i+seed+j*n))
   if(v>.93)tint.lerp(new T.Color(0xf8dbaf),(v-.93)*3)
   colors.push(tint.r,tint.g,tint.b)
   if(j<bands){
    const left=j*n+i,right=j*n+(i+1)%n
    index.push(left,left+n,right,right,left+n,right+n)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(values,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
 return new T.Mesh(geo,material)
}
function cave(scene,images){
 const map=new T.Texture(images.calcite);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.36,roughness:.41,metalness:.051,vertexColors:true,side:T.DoubleSide})
 const levels=[0,1].map(j=>{
  const center=rockMesh(3+j,!j,mat),all=new T.Group()
  all.add(center)
  for(let i=0;i<12;i++){
   const a=i*2.39996,v=.43+.54*rand(i+20)
   const spire=new T.Mesh(center.geometry,mat)
   spire.position.set(v*Math.cos(a)*1.25,.025,v*Math.sin(a)*1.21)
   spire.scale.set(.14+v*.18,.12+rand(i*11+4)*.50,.26)
   spire.rotation.z=.13*Math.sin(i*55)
   all.add(spire)
  }
  scene.add(all);return all
 })
 scene.environmentIntensity=.24
 sun(scene,0xffe1ba,2.25,-5,2,2.25);sun(scene,0x87d8e9,1.53,4,2,-2);sun(scene,0xd09d6c,.62,0,-1,1)
 return s=>{
  const {box,state:{roof,high,low,floor},t,w,h}=s
  for(let j=0;j<2;j++){
   const obj=levels[j],y=j?floor:roof,target=j?low:high,dist=target-y
   obj.visible=t>.0001
   const [cx,cy]=box.xy(.5,y)
   const r=box.height*(j?.139:.115)*Math.pow(t,.56)
   // Bury the wider base in the ceiling / floor and keep the measured tips exact.
   const inset=(j?-1:1)*box.height*(j?.036:.072)*Math.min(1,5*t)
   obj.position.set(cx-w/2,h/2-cy+inset,0)
   obj.scale.set(r,-box.height*dist-inset,r)
  }
 }
}
export function exhibit(id,images,onLost){
 const lease=acquireStudio('field'),{renderer,environment}=lease,scene=new T.Scene(),canvas=renderer.domElement
 scene.environment=environment
 let item,closed=false
 function lost(e){e.preventDefault();onLost()}
 canvas.addEventListener('webglcontextlost',lost)
 function dispose(){
  if(closed)return
  closed=true;canvas.removeEventListener('webglcontextlost',lost)
  const geom=new Set(),mat=new Set()
  scene.traverse(o=>{
   if(o.isInstancedMesh)o.dispose()
   if(o.geometry)geom.add(o.geometry)
   if(o.material)for(const m of [o.material].flat())mat.add(m)
  })
  for(const g of geom)g.dispose()
  const maps=new Set()
  for(const m of mat){if(m.map)maps.add(m.map);m.dispose()}
  for(const map of maps)map.dispose()
  scene.environment=null;scene.clear();lease.release()
 }
 try{
  if(id==='physics-31')item=submarine(scene)
  else{
   const camera=new T.OrthographicCamera(-1,1,1,-1,.1,12000)
   camera.position.z=5000
   item={camera,update:id==='chem-31'?growth(scene):cave(scene,images)}
  }
 }catch(error){dispose();throw error}
 return {canvas,dispose,get adjusted(){return !!item.adjusted},
  reset(mode){item.reset?.(mode)},turn(x,y){item.turn?.(x,y)},zoom(f){item.zoom?.(f)},
  resize(w,h,ratio){
   renderer.setDrawingBufferSize(w,h,ratio)
   if(item.camera.isOrthographicCamera){
    Object.assign(item.camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});item.camera.updateProjectionMatrix()
   }
  },
  draw(s){item.update(s);renderer.render(scene,item.camera)}
 }
}

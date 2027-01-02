import * as T from 'three'
import {V,pi,tau,sin,cos,part} from '../kit.js'
import {rand} from '../../state.js'
import {clamp} from './plan.js'

// Each gull uses two articulated wings plus a body. All seven share the
// same three GPU buffers. Local flight is along +Z, bank follows the turn.
function plumage(){
 const vertices=[],colors=[],faces=[]
 const row=(x,y,z,tint)=>{vertices.push(x,y,z);colors.push(...new T.Color(tint).toArray())}
 const bone=(coords,tint,span=.022)=>{
  const base=vertices.length/3
  for(const [x,y,z,depth]of coords){
   row(x,y,z,tint);row(x,y+span,z+depth*.55,tint);row(x,y,z+depth,tint)
  }
  for(let i=1;i<coords.length;i++){
   const k=base+3*(i-1)
   faces.push(k,k+3,k+1,k+3,k+4,k+1,k+1,k+4,k+2,k+4,k+5,k+2)
  }
 }
 bone([[0,0,-.205,.324],[.197,.041,-.189,.308],[.384,.089,-.175,.278],[.523,.103,-.143,.183],[.669,.071,-.194,.152]],0xededdd)
 bone([[.651,.077,-.197,.157],[.803,.034,-.264,.128],[.933,.012,-.368,.056],[.986,-.008,-.413,.003]],0x384653,.009)
 for(let j=0;j<6;j++){
  const x=.48+j*.057,y=.094-j*.009
  bone([[x,y,-.159-.02*j,.094],[x+.043,y-.008,-.21-.024*j,.11],[x+.135,y-.021,-.332-.025*j,.023]],j<3?0x9eaeb1:0x414d53,.004)
 }
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 wing.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 wing.setIndex(faces);wing.computeVertexNormals()
 return wing
}
function body(){
 const pos=[],colors=[],index=[]
 const ring=9
 let h=0
 for(const [z,y,w,r,tint]of [[-.47,.027,.151,.012,0xd6d6cb],[-.261,.005,.047,.034,0xb5c3c8],[-.081,0,.097,.073,0xdce5e7],[.064,.008,.091,.087,0xf5f4ef],[.171,.041,.055,.057,0xf4f4eb],[.219,.058,.059,.058,0xfffff2],[.267,.057,.041,.031,0xedeceb],[.269,.053,.023,.022,0xe2a24d],[.348,.043,.003,.008,0xbd7728]]){
  const color=new T.Color(tint)
  for(let j=0;j<ring;j++){
   const a=j*tau/ring
   pos.push(w*cos(a),y+r*sin(a),z)
   colors.push(...color.toArray())
   if(h){
    const k=(h-1)*ring+j,next=(h-1)*ring+(j+1)%ring
    index.push(k,next,k+ring,k+ring,next,next+ring)
   }
  }
  h++
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(index);geo.computeVertexNormals()
 return geo
}
export function seabirds(scene){
 const group=part(scene)
 group.userData.moving=true
 const feathers=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const wings=new T.InstancedMesh(plumage(),feathers,14),gulls=new T.InstancedMesh(body(),feathers,7)
 group.add(wings,gulls)
 const bound=new T.Sphere(V(0,17,-19),47)
 for(const o of [wings,gulls]){
  o.matrixAutoUpdate=false
  o.boundingSphere=bound
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 const wing=new T.Object3D(),bird=new T.Object3D(),matrix=new T.Matrix4()
 const sizes=Array.from({length:7},(_,i)=>.527+rand(i)*.329)
 let last=-1
 return time=>{
  if(last===time)return
  last=time
  for(let i=0;i<7;i++){
   const a=.139*time+i*.168+.064*(i%2)+.76
   const r=23+i*1.807
   bird.position.set(sin(a)*r,15.7+1.54*sin(a*3.5+i*.511)+i*.371,cos(a)*r-19)
   bird.rotation.set(-.132*cos(a*3.5+i*.511),a+pi*.5,.127+.142*sin(a+i),'YXZ')
   bird.scale.setScalar(sizes[i])
   bird.updateMatrix()
   gulls.setMatrixAt(i,bird.matrix)
   const flap=.057+.519*sin(7.8*time+i*1.612)*clamp(sin(.872*time+i*.78))
   for(let k=0;k<2;k++){
    const left=k===0
    // Mirror the planform about X without reversing its flight direction.
    wing.rotation.set(0,0,left?-flap:flap)
    wing.scale.x=left?-1:1
    wing.updateMatrix()
    wings.setMatrixAt(i*2+k,matrix.multiplyMatrices(bird.matrix,wing.matrix))
   }
  }
  wings.instanceMatrix.needsUpdate=gulls.instanceMatrix.needsUpdate=true
 }
}

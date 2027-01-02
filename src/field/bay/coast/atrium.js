import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sampleRelay} from './relay.js'
import {meridianGallery} from './gallery.js'
import {pi,tau,cos,sin,part,mount,surface} from '../kit.js'
import {windowMaterial} from './fjord.js'
import {terrazzo} from './terrazzo.js'
import {airlock,portal} from './plan.js'

const alloy=0xc4c9c8,ceramic=0xe3e0d4,steel=0x405061,beam=0x53626b,ink=0x142938
export function lampFinish(){
 return new T.MeshStandardMaterial({color:0xffe9bb,emissive:0xffd399,emissiveIntensity:.93,roughness:.45})
}
function skyDome(g,b,glass,bulb){
 const rise=3.24,r=10.15,y=10.75,rows=6
 const mesh=new T.SphereGeometry(1,52,13,0,tau,0,pi/2)
 const window=mount(g,mesh,glass,0,y,0,false)
 window.scale.set(r,rise,r)
 window.renderOrder=3
 const nodes=[]
 for(let i=0;i<rows;i++){
  const p=i*pi/(2*rows),n=36
  const ar=r*cos(p),py=y+sin(p)*rise
  const line=[]
  for(let j=0;j<n;j++){
   const th=(j+.5*(i%2))*tau/n
   line.push([ar*sin(th),py,ar*cos(th)])
  }
  nodes.push(line)
  for(let j=0;j<n;j++){
   b.tube(g,line[j],line[(j+1)%n],i===0?.069:.034,alloy,'metal',6)
   if(i){
    b.tube(g,line[j],nodes[i-1][j],.037,alloy,'metal',6)
    b.tube(g,line[j],nodes[i-1][(j+n+(i%2?1:-1))%n],.037,alloy,'metal',6)
   }
   if(i===rows-1&&j%2===0)b.tube(g,line[j],[0,y+rise,0],.035,steel,'satin',6)
  }
 }
 b.post(g,0,0,y+rise-.083,y+rise+.115,.6,ceramic,'metal',32)
 b.ring(g,[0,y+rise-.245,0],1.78,.041,0xf8faf1,null,bulb)
 for(const angle of [0,pi/3,pi*2/3]){
  const points=[]
  for(let i=0;i<=24;i++){
   const a=i*pi/24
   points.push([(r-.17)*cos(a)*sin(angle),y+(rise-.13)*sin(a),(r-.17)*cos(a)*cos(angle)])
  }
  for(let i=1;i<points.length;i++)b.tube(g,points[i-1],points[i],.069,steel,'metal',8)
 }
}
// The two faces and the two rims of each fixed gallery share one finish.
// Keep the normals on each edge separate for crisp grazing highlights.
function decks(g,material,levels){
 const parts=[],n=88
 material.side=T.DoubleSide
 for(const [radius,inner,y,height]of levels){
  for(const r of [radius,inner])parts.push(new T.CylinderGeometry(r,r,height,n,1,true).translate(0,y,0))
  for(const sign of [-1,1])parts.push(new T.RingGeometry(inner,radius,n).rotateX(-sign*pi*.5).translate(0,y+sign*height*.5,0))
 }
 mount(g,mergeGeometries(parts),material,0,0,0)
}
function guardRings(g,b,colour,finish,rings){
 const material=typeof finish==='string'?b.mats[finish]:finish
 const parts=rings.map(([y,r,d,n])=>{
  const gap=r>10&&y<6.68?.225:0
  return new T.TorusGeometry(r,r*Number((d/r).toFixed(3)),8,n,tau-2*gap).rotateZ(pi*.5+gap).rotateX(pi*.5).translate(0,y,0)
 })
 const geo=mergeGeometries(parts)
 // Use the existing instanced-metal program, including the live dusk emissive.
 b.piece(g,geo,[0,0,0],[1,1,1],colour,null,material)
}
// One machined bay is repeated around the true centre of the rotunda.
// Each bank shares vertices, pre-baked recess shading and the same material.
function galleryFrame(g,interior,atlas){
 const bay=atlas.getObjectByName('AtriumBay'),portal=atlas.getObjectByName('AtriumPortal')
 if(!bay||!portal)return
 bay.removeFromParent()
 bay.position.set(0,0,0);bay.updateMatrixWorld(true)
 const local=new T.Matrix4()
 bay.traverse(m=>{
  if(!m.isMesh)return
  const arc=new T.InstancedMesh(m.geometry,m.material,16)
  for(let j=0;j<16;j++)arc.setMatrixAt(j,local.makeRotationY((j+.5)*tau/16).multiply(m.matrixWorld))
  arc.castShadow=false;arc.receiveShadow=true
  arc.name='Gallery bay / '+m.material.name
  arc.position.y=3.49;arc.computeBoundingSphere()
  interior.add(arc)
 })
 g.add(portal);portal.position.set(0,3.49,0)
}
function lobbyFloor(g,b,bulb){
 b.post(g,0,0,2.68,3.48,10.51,steel,'dull',72)
 guardRings(g,b,beam,'metal',[3.3,5.62,8.47].map(r=>[3.49,r,.025,84]))
 guardRings(g,b,ceramic,bulb,[3.24,8.57].map(r=>[3.496,r,.03,84]))
 decks(g,b.paint(ceramic,.39,.29),[[10.32,6.76,6.92,.46],[10.47,9.58,10.41,.65]])
 decks(g,b.paint(steel,.72,.213),[[10.57,10.28,10.21,.14]])
 guardRings(g,b,alloy,'metal',[
  ...[3.59,6.58,7.18,10.02,10.75].map(y=>[y,10.17,.067,88]),
  ...[7.27,8,8.17].map(y=>[y,6.88,y===8.17?.045:.022,84])
 ])
 for(const y of [6.625,10.091])b.ring(g,[0,y,0],10.267,.027,0xfff3db,null,bulb,92)
 for(let i=0;i<42;i++){
  const a=i*tau/42
  b.post(g,6.88*sin(a),6.88*cos(a),7.11,8.21,.023,beam,'metal',6)
 }
}
export function rotunda(scene,b,env,images,bulb){
 const g=part(scene),glass=windowMaterial(env,true)
 lobbyFloor(g,b,bulb)
 const releaseFinish=terrazzo(g,b,env)
 skyDome(g,b,glass,bulb)
 const pane=new T.PlaneGeometry(1,1)
 const n=64,r=10.035,span=2*r*Math.tan(pi/n)
 for(let i=0;i<n;i++){
  const a=(i+.5)*tau/n,edge=i*tau/n,x=r*sin(a),z=r*cos(a)
  const bottom=i<2||i>=n-2
  const ca=cos(a),sa=sin(a)
  for(let j=0;j<=1;j++){
   if(!j&&bottom)continue
   const y=j?8.64:5.12
   b.piece(g,pane,[x,y,z],[span,3.11,1],0xffffff,[0,a,0],glass)
   b.box(g,[x,y-.855,z],[span+.09,.055,.107],beam,[0,a,0],'metal')
   b.box(g,[x,y+1.07,z],[span+.09,.059,.107],beam,[0,a,0],'metal')
   b.box(g,[r*sin(edge),y,r*cos(edge)],[.088,3.22,.126],beam,[0,edge,0],'metal')
  }
  if(i%4===2){
   b.post(g,9.74*sa,9.74*ca,3.49,10.31,.128,alloy,'satin',10)

  }
  if(i%2===0){
   b.box(g,[9.78*sa,10.033,9.78*ca],[1.48,.055,.12],ceramic,[0,a,0],bulb)
  }
 }
 const interior=part(g),doors=[]
 galleryFrame(g,interior,images.atlas)
 for(const k of [-1,1]){
  const leaf=part(g,portal.rest*k,portal.y,portal.z)
  leaf.userData.moving=true
  b.piece(leaf,pane,[0,0,0],[portal.panel,portal.glass,1],0xffffff,null,glass)
  for(const s of [-1,1]){
   b.box(leaf,[s*portal.stile,0,0],[portal.rail,3.13,.143],steel)
   b.box(leaf,[0,s*portal.cap,0],[2.018,.099,.15],alloy)
  }
  b.box(leaf,[0,-.329,0],[2,.033,.075],0xbceeff,null,bulb)
  b.box(leaf,[-k*.842,-.26,.094],[.05,.82,.075],ceramic)

  doors.push([k,leaf])
 }
 const name=surface(1536,150,(ctx,w,h)=>{
  ctx.fillStyle='#132936';ctx.fillRect(0,0,w,h)
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.strokeStyle='#fcd695';ctx.lineWidth=6
  ctx.beginPath();ctx.ellipse(98,75,50,32,-.57,0,tau);ctx.stroke()
  ctx.fillStyle='#faf4df';ctx.beginPath();ctx.arc(98,75,16,0,tau);ctx.fill()
  ctx.fillStyle='#ffda8b';ctx.beginPath();ctx.arc(138,45,10,0,tau);ctx.fill()
  ctx.fillStyle='#fff7e7';ctx.font='650 90px "Microsoft YaHei"';ctx.fillText('星 穹 国 际 科 考 站',627,76)
  ctx.font='600 46px "Segoe UI"';ctx.fillStyle='#f6d3a3';ctx.fillText('O R B I T',1297,51)
  ctx.font='500 34px "Segoe UI"';ctx.fillStyle='#d8e1dd';ctx.fillText('FIELD STATION',1297,106)
  ctx.fillStyle='#849093';ctx.fillRect(1098,32,3,86)
 })
 b.plate(g,[0,6.935,11.595],[4.682,.454],name,null,true)
 const gallery=meridianGallery(interior,b,images)
 const relay=sampleRelay(interior,b,images.relay,bulb)
 const offset=new T.Vector3()
 return {interior,carriers:relay.bodies,pick:gallery.pick,dispose(){releaseFinish();gallery.dispose()},move(t,cam,spin,study,dusk,shuttleZ){
  const {x,y,z}=offset.copy(cam.position)
  const doorsOpen=Math.max(airlock(shuttleZ),airlock(z)*Math.max(0,Math.min(1,(8-y)*.47,3.72-Math.abs(x))))
  for(const [k,leaf] of doors)leaf.position.x=k*(portal.rest+portal.stroke*doorsOpen)
  gallery.move(t,spin,study,dusk)
  relay.move(t)
 }}
}

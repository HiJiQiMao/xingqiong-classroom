// Suspended transport in the glass mezzanine. Track levels and the
// telescoping travel are measured on the Blender carrier in metres.
import * as T from 'three'
import {part,pi,tau,sin,cos} from '../kit.js'
import {relayRadius,relayTrack,relayDeck} from './tidewatch.js'

export function sampleRelay(interior,b,model,bulb){
 const r=relayRadius,height=relayDeck.rail
 const blue=0x133044,metal=0x8899a0,cream=0xf2e9da,safety=0xff8026
 const fixed=part(interior)
 const pads=[0,1].map(()=>new T.MeshBasicMaterial({color:0x4cd5c6,toneMapped:false}))
 for(const s of [-1,1]){
  // Rolled guides and upper power bus. On the outside of each rail,
  // hanger shoes clear the end stops even at full lift.
  b.ring(fixed,[0,height+.091,0],r+.268*s,.046,metal,null,'metal',100)
  b.ring(fixed,[0,height+.208,0],r+.298*s,.068,blue,null,'satin',100)
 }
 for(let i=0;i<36;i++){
  const a=i*tau/36
  b.box(fixed,[r*sin(a),10.018,r*cos(a)],[.129,.093,1.482],metal,[0,a,0],'metal')
  b.box(fixed,[(r+.744)*sin(a),10.113,(r+.744)*cos(a)],[.172,.323,.146],blue,[0,a,0])
 }
 // Six docking saddles. Indicators turn green as a cassette seats.
 for(let i=0;i<6;i++){
  const a=(i+.5)*pi/3
  const frame=part(fixed,r*sin(a),relayDeck.floor,r*cos(a))
  frame.rotation.y=a
  b.box(frame,[0,.116,0],[2.2,.24,1.096],blue)
  b.box(frame,[0,.25,0],[2.125,.057,1.045],metal,null,'metal')
  // The tallest guide must clear the flat underside as it arrives.
  const top=relayDeck.guide
  for(const s of [-1,1]){
   b.box(frame,[0,.124,s*.552],[1.666,.106,.017],0xffffff,null,pads[i%2])
   b.box(frame,[s*1.09,(top-.056)/2,0],[.136,top-.056,.927],cream)
   b.box(frame,[s*1.09,top-.036,0],[.173,.072,.973],safety)
   b.box(frame,[s*1.085,.425,0],[.191,.264,.688],blue)
   b.box(frame,[s*1.087,.425,0],[.199,.082,.516],0xffffff,null,pads[i%2])
   b.box(frame,[s*1.085,.425,-.472],[.134,.141,.029],0xffffff,null,pads[i%2])
  }
 }
 const drum=part(interior,0,height,0)
 drum.userData.moving=true
 const cradle=part(drum)
 const lampAmber=new T.Color(0xff963d),lampGreen=new T.Color(0x55ff99)
 // Clone the loaded mesh transforms as three instances per material.
 // Raising every cradle together takes only one group translation.
 model.updateMatrixWorld(true)
 const shift=new T.Matrix4()
 const bodies=[]
 const slide=model.getObjectByName('Cradle')
 model.traverse(o=>{
  if(!o.isMesh)return
  let lift=false
  for(let p=o;p&&p!==model;p=p.parent)if(p===slide)lift=true
  const pack=new T.InstancedMesh(o.geometry,o.material,3)
  pack.castShadow=pack.receiveShadow=false
  for(let j=0;j<3;j++){
   const a=j*tau/3
   shift.makeRotationY(a).setPosition(r*sin(a),0,r*cos(a)).multiply(o.matrixWorld)
   pack.setMatrixAt(j,shift)
  }
  pack.computeBoundingSphere()
  pack.name='Sample carrier · '+o.material.name
  ;(lift?cradle:drum).add(pack)
  bodies.push(pack)
 })
 return {bodies,move(t){
  const state=relayTrack(t)
  drum.rotation.y=state.angle
  cradle.position.y=-state.drop
  for(let i=0;i<2;i++){
   pads[i].color.copy(lampAmber).lerp(lampGreen,state.station===i?state.contact:0)
  }
 }}
}

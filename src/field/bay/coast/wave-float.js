import * as T from 'three'
import {part,surface,mount} from '../kit.js'
import {seaHeight} from './fjord.js'
import {mooring,sampleWave,cycle,waveNumber} from './swell.js'

// A seabed-fixed staff stands across the wavefront, not downstream. Both
// markers sample the same phase. The staff does not roll with the hull.
function staff(group){
 const ruler=part(group,mooring.x+2.068*mooring.dz,0,mooring.z-2.068*mooring.dx)
 ruler.rotation.y=Math.atan2(mooring.dx,mooring.dz)
 const skin=new T.MeshStandardMaterial({color:0x657d88,roughness:.39,metalness:.53})
 const board=surface(248,1024,(c,w,h)=>{
  c.fillStyle='#ecf2ed';c.fillRect(0,0,w,h)
  c.fillStyle='#122e42';c.fillRect(0,0,w,103)
  c.font='bold 47px Arial';c.fillStyle='white';c.textAlign='center';c.fillText('XQ  ·  m',w/2,68)
  // Texture maps +0.9 to the top, -0.7 to the lower end.
  c.textBaseline='middle';c.font='bold 55px Arial'
  for(let n=-7;n<=7;n++){
   const y=(.9-n/10)*640
   c.fillStyle=n===0?'#ed541c':n<0?'#177597':'#172d3d'
   c.fillRect(0,y-4,n===0?w:69,8)
   for(let i=1;i<5;i++)c.fillRect(0,y-3+12.8*i,32,4)
   if(n%2===0){
    if(!n){c.fillStyle='#ed541c';c.fillRect(91,y-31,124,62);c.fillStyle='white'}
    c.fillText(n===0?'0':(n>0?'+':'')+(n/10).toFixed(1),155,y)
   }
  }
 })
 board.anisotropy=4
 mount(ruler,new T.CylinderGeometry(.047,.067,2.8,12),skin,0,-.52,-.074)
 mount(ruler,new T.BoxGeometry(.396,1.614,.06),skin,0,.1,0)
 const amber=new T.MeshStandardMaterial({color:0xf29531,roughness:.36,metalness:.21})
 mount(ruler,new T.BoxGeometry(.413,.041,.133),amber,0,.916,0)
 mount(ruler,new T.CylinderGeometry(.041,.058,.114,10),skin,0,.991,0)
 mount(ruler,new T.SphereGeometry(.049,12,8),amber,0,1.049,0)
 const m=new T.MeshStandardMaterial({map:board,roughness:.51,metalness:.008,emissiveMap:board,emissive:0xffffff,emissiveIntensity:.13})
 mount(ruler,new T.PlaneGeometry(.378,1.6),m,0,.1,.031,false)
 return ruler
}
export function waveFloat(parent,buoy,env){
 const group=part(parent,mooring.x,0,mooring.z)
 group.userData.moving=true
 const gauge=staff(parent)
 gauge.userData.moving=true
 group.add(buoy);buoy.rotation.y=Math.atan2(mooring.dx,mooring.dz)
 const vertical=new T.Vector3(0,1,0),normal=new T.Vector3()
 const cups=buoy.getObjectByName('WindCups'),flag=buoy.getObjectByName('Weathercock')
 return (time,s,watch)=>{
  const {x,z}=mooring
  const active=!!s?.active
  gauge.visible=active&&s.scale
  if(active){
   const r=sampleWave(s)
   group.position.y=r.height
   normal.set(r.nx,1,r.nz)
   env.swell.value.set(1,s.phase*cycle,s.amplitude,waveNumber(s.period))
  }else{
   const {sea}=watch
   group.position.y=seaHeight(x,z,time,sea)
   normal.set(seaHeight(x-.5,z,time,sea)-seaHeight(x+.5,z,time,sea),1,
    seaHeight(x,z-.5,time,sea)-seaHeight(x,z+.5,time,sea))
   env.swell.value.set(0,0,0,0)
  }
  group.quaternion.setFromUnitVectors(vertical,normal.normalize())
  cups.rotation.y=-watch.cups
  flag.rotation.y=.987+watch.windYaw+Math.sin(time*1.08)*.082+.047*Math.sin(time*1.951)
 }
}

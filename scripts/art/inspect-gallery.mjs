// Build the inspection path from the same camera definitions used offline.
// Run after coast-landing.py and coast-atlas.py. Leave existing .blend files
// in place, and keep the working directory independent of Blender's own cwd.
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {galleryStops,monitorAt,approachPose} from '../../src/field/bay/coast/stroll.js'
import {site,dialState,benchPose} from '../../src/field/bay/coast/gnomon.js'
import {stationCamera} from '../../src/field/bay/coast/camera.js'
import {airlock,portal} from '../../src/field/bay/coast/plan.js'
const root=fileURLToPath(new URL('../..',import.meta.url)),dir=path.join(root,'test-results/shore')
const desks=galleryStops.filter(id=>id!=='hall').map(id=>({id,...monitorAt(id)}))
const passage=Array.from({length:451},(_,j)=>{
 const {eye}=approachPose(j/450,0,0,1,16/9,true)
 return [...eye,airlock(eye[2])]
})
const itineraries=[]
for(const aspect of [16/9,390/844,360/780,844/390]){
 for(const delta of [-1,1]){
  const cam=stationCamera(false)
  cam.navigate('hall',0,true)
  cam.frame(.02,aspect)
  for(let i=0;i<galleryStops.length;i++){
   const from=cam.panel
   cam.screen(delta)
   const route={from,to:cam.panel,aspect,samples:[]}
   for(let j=0;j<=60;j++){
    const {pose,veil}=cam.frame(1/60,aspect)
    if(veil<.999)route.samples.push(pose.eye)
   }
   itineraries.push(route)
  }
 }
}
// Check every latitude and a dense sample during the approach in both
// aspect classes. The centre of the eye stays inside the circular opening
// as soon as it reaches the underside of the ceiling.
for(const [width,height,bias,vertical]of [[1280,720,156,0],[390,844,0,240]]){
 const route={from:'clock',to:'globe',aspect:width/height,samples:[]}
 for(let lat=-89;lat<=89;lat++){
  const cam=stationCamera(false)
  const frame=dt=>cam.frame(dt,width/height,{height,bias,vertical,station:lat})
  cam.navigate('hall',0,true)
  const coarse=lat===-89||lat===89||lat%15===0
  for(let i=0;i<(coarse?32:1);i++){
   const {pose}=frame(coarse?1/60:1.6)
   const [x,y,z]=pose.eye
   if(y>6.32&&y<7.5&&Math.hypot(x,z)>6.56)throw Error('Eye contacts mezzanine')
   if(y>9.9&&Math.hypot(x,z)>9.29)throw Error('Eye contacts ceiling')
   route.samples.push(pose.eye)
  }
 }
 itineraries.push(route)
}
const instrument=[]
for(let i=0;i<16;i++){
 const tilt=.332+(1.5707-.332)*i/15
 for(let j=0;j<64;j++){
  const {eye}=benchPose({...dialState(),yaw:j*Math.PI/32,tilt},1280,720,153,0)
  if(eye[1]>6.62)throw new Error('Instrument camera reaches mezzanine')
  instrument.push(eye)
 }
}
mkdirSync(dir,{recursive:true})
writeFileSync(path.join(dir,'atlas-inspection.json'),JSON.stringify({desks,passage,itineraries,site,instrument,portal}))
const cli=process.argv[2]||'blender'
const py=fileURLToPath(new URL('./inspect-gallery.py',import.meta.url))
const result=spawnSync(cli,['-b','--factory-startup','--python-exit-code','1','-P',py,'--',dir],{stdio:'inherit',windowsHide:true})
if(result.error)throw result.error
process.exitCode=result.status??1

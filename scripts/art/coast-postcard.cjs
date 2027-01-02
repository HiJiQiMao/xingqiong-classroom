// Rebuild the optional cover from the classroom's own moving objects.
// Run after npm run standalone. Needs Playwright, Chrome and esbuild only.
// No recordings, network, external fonts, runtime video decoder or editor.
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const {buildSync}=require('esbuild')
const root=path.resolve(__dirname,'../..')
const fps=18,width=864,height=468,length=88
const sub=(v,size)=>{const b=Buffer.alloc(size);b.writeUIntLE(v,0,size);return b}
function chunk(id,data){
 return Buffer.concat([Buffer.from(id),sub(data.length,4),data,Buffer.alloc(data.length%2)])
}
function mux(files){
 const blocks=[Buffer.from('WEBP'),chunk('VP8X',Buffer.concat([sub(2,4),sub(width-1,3),sub(height-1,3)])),chunk('ANIM',Buffer.alloc(6))]
 for(const [i,frame]of files.entries()){
  if(frame.toString('ascii',0,4)!=='RIFF')throw Error('Expected canvas WebP')
  const vp8=frame.indexOf('VP8 ')
  if(vp8<12)throw Error('Expected opaque WebP')
  const ms=Math.round((i+1)*1000/fps)-Math.round(i*1000/fps)
  blocks.push(chunk('ANMF',Buffer.concat([Buffer.alloc(6),sub(width-1,3),sub(height-1,3),sub(ms,3),sub(2,1),frame.subarray(vp8)])))
 }
 return chunk('RIFF',Buffer.concat(blocks))
}
const render=`
import {buildBay} from './src/field/bay/world.js'
import {buildCoast} from './src/field/bay/coast/world.js'
import {decodeModel} from './src/field/bay/coast/submersible.js'
import {createWatch,advanceWatch} from './src/field/bay/coast/tidewatch.js'
import {cabinets} from './src/field/bay/coast/gallery.js'
import {newWave} from './src/field/bay/coast/swell.js'
import {createSampler} from './src/field/bay/coast/bottles.js'
import {observation} from './src/field/bay/coast/solar.js'
import {dialState} from './src/field/bay/coast/gnomon.js'
import {newTrack,boardTrack,trackPose} from './src/field/bay/coast/tracking.js'
window.preparePostcard=async(width,height,fps)=>{
 const load=async src=>{if(!src)throw Error('Missing coast art');const img=new Image();img.src=src;await img.decode();return img}
 const cover=k=>load(window.media[k+'.webp'])
 const images={}
 const models=['sub','ship','optics','dock','reef','landing','atlas','buoy','launch','rover','scout','wind','engine','process','relay']
 const imagesList=['fjord','granite','lab','spruce','sward','scrub','engineering','botany']
 await Promise.all([
  ...models.map(async k=>images[k==='sub'?'vehicle':k]=await decodeModel(k)),
  ...imagesList.map(async k=>images[k]=await cover('coast-'+k)),
  ...Object.entries({planet:'earth.jpg',night:'2k_earth_nightmap.jpg',clouds:'2k_earth_clouds.jpg'}).map(async([k,n])=>images[k]=await load(window.textures[n]))
 ])
 images.plates=await Promise.all(cabinets.map(c=>cover('bay-scene-'+c[3])))
 const bay=buildBay(()=>{throw Error('WebGL lost')},images)
 const coast=buildCoast(bay.studio,images)
 bay.resize(width,height,1);bay.viewport(width,height,1)
 const watch=createWatch()
 const view=newTrack()
 const study={...observation(),dial:dialState()}
 const props={rig:{lift:.86,grip:0,yaw:0,motor:false,angle:0},gear:{position:0,target:null,wet:false,rack:createSampler()},
  scope:{active:false,viewer:false,altitude:32,azimuth:13,cover:0},wave:newWave(false),study,level:2,w:width,h:height,watch}
 window.runFrame=i=>{
  if(i)advanceWatch(watch,1/fps)
  let pose
  if(i<44){
   const u=i/44
   pose={eye:[-3.4+u*8,14.87-u*3.21,92-u*14],look:[0,4.321,6.72],fov:35.46}
  }else{
   const id=i<67?'power':'launch'
   boardTrack(view,id)
   view.elapsed=(i<67?(i-44):(i-67))/fps
   if(i>=67){view.yaw=-.16;view.pitch=.116}
   pose=trackPose(view,watch,width/height)
  }
  coast.draw({...props,pose,dt:1/fps,time:watch.t})
  return bay.canvas.toDataURL('image/webp',.809).split(',')[1]
 }
 window.shutdown=()=>{coast.dispose();bay.dispose()}
}`
async function main(){
 const out=buildSync({stdin:{contents:render,loader:'js',resolveDir:root},bundle:true,format:'iife',write:false,minify:false})
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
 const dir=path.resolve(root,'test-results/shore')
 fs.mkdirSync(dir,{recursive:true})
 try{
  const p=await browser.newPage({offline:true,viewport:{width,height}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,700))})
  const html=fs.readFileSync(path.join(root,'dist/星穹课堂 3.0.html'),'utf8')
  const light=html.match(/<script[^>]+id="orbit-light"[^>]*>([^<]+)<\/script>/)
  if(!light)throw Error('Build classroom light first')
  await p.evaluate(data=>{const s=document.createElement('script');s.type='text/plain';s.id='orbit-light';s.textContent=data;document.body.append(s)},light[1])
  for(const file of ['textures','media'])await p.addScriptTag({path:path.join(root,'dist/runtime',file+'.js')})
  await p.addScriptTag({content:out.outputFiles[0].text})
  await p.evaluate(async a=>window.preparePostcard(...a),[width,height,fps])
  const images=[]
  for(let i=0;i<length;i++){
   const frame=Buffer.from(await p.evaluate(i=>window.runFrame(i),i),'base64')
   if(errors.length)throw Error(errors[0])
   if([0,24,51,74].includes(i))fs.writeFileSync(path.join(dir,'preview-'+i+'.webp'),frame)
   images.push(frame)
  }
  const bytes=mux(images)
  const dims=await p.evaluate(async src=>{const img=new Image();img.src='data:image/webp;base64,'+src;await img.decode();return [img.naturalWidth,img.naturalHeight]},bytes.toString('base64'))
  if(dims[0]!==width||dims[1]!==height)throw Error('Incorrect postcard width or height')
  fs.writeFileSync(path.join(root,'public/covers/coast-window.webp'),bytes)
  console.log('Live cover',bytes.length,'bytes',images.length,'frames',dims)
  await p.evaluate(()=>window.shutdown())
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.stack?.slice(0,1100)||e);process.exitCode=1})

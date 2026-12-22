// Render reproducible lesson stills at any integer density, directly from the subject scripts.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const groups={}
function load(key){
  if(!groups[key])vm.runInNewContext(fs.readFileSync(`public/subjects/${key}.js`,'utf8'),{window:{OrbitSubject(name,rows,draw){groups[name]={rows,draw}}}})
  return groups[key]
}
function still(name,key,index,t,view={},ratio=1,phase=0){
  const {createCanvas}=require('@napi-rs/canvas'),canvas=createCanvas(900*ratio,520*ratio),ctx=canvas.getContext('2d')
  ctx.scale(ratio,ratio);ctx.save();const state=load(key).draw(ctx,index,t,phase,view);ctx.restore()
  const dir=process.env.ORBIT_PREVIEW_DIR||require('node:os').tmpdir(),out=path.join(dir,`team-b-${name}.png`)
  fs.writeFileSync(out,canvas.toBuffer('image/png'));console.log(out,state);return canvas
}
module.exports={load,still}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module){
  const ratio=Number(process.env.DENSITY||1)
  still('bond','chem',58,.02,{frame:true,pair:[2,4],pitch:-.31},ratio)
  still('cuts','chem',55,.69,{cuts:true,gap:.43},ratio)
  still('bench','math',5,.4,{},ratio)
  still('paper','math',10,.65,{},ratio)
  still('river','math',2,.38,{},ratio)
  still('pilot','english',17,.5,{},ratio)
}

async function planet(){
  const {createCanvas,loadImage}=require('@napi-rs/canvas'),window={}
  vm.runInNewContext(fs.readFileSync('docs/team-b-earth.js','utf8'),{window,Math})
  const images=await Promise.all(['earth','2k_earth_nightmap','2k_earth_clouds'].map(name=>loadImage('public/textures6/'+name+'.webp')))
  return window.OrbitEarth.sampler(...images,createCanvas)
}
module.exports.planet=planet
if(!process.env.NODE_TEST_CONTEXT&&require.main===module){
  const ratio=Number(process.env.DENSITY||1)
  still('strata','geoPlus',8,.93,{layers:.27},ratio)
  still('soil','geoPlus',10,.67,{layers:.5},ratio)
  planet().then(globe=>{still('solstice','geoPlus',2,.25,{globe,yaw:-.61},ratio);still('time','geoPlus',9,.75,{globe,yaw:.89},ratio)})
}

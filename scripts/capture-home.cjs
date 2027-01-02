// Optional art build. Photograph the actual resting poses of the desktop
// models for slow startup and for computers without WebGL 2. Run standalone
// first, then rebuild it after generating the five transparent images.
const {chromium}=require('playwright')
const path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs')
async function render(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1920,height:1080},deviceScaleFactor:2})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,options){
      if(type==='webgl2')return original.call(this,type,{...options,preserveDrawingBuffer:true})
      return original.apply(this,arguments)
    }
  })
  await page.goto(pathToFileURL(path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 3.0.html')).href)
  await page.locator('.v11-view canvas').waitFor()
  await page.locator('.sq-standby').waitFor({state:'detached'})
  await page.locator('.v11-view').evaluate(el=>{el.style.cssText='width:935px!important;height:580px!important;top:0!important;left:0!important'})
  const dir=process.env.POSTER_DIR||'public/covers'
  fs.mkdirSync(dir,{recursive:true})
  for(let i=0;i<5;i++){
    await page.locator(`[data-slide="${i}"]`).evaluate(el=>el.click())
    const {id,data}=await page.evaluate(async()=>{
      const id=document.querySelector('.v11-hero').dataset.sky,frame=()=>new Promise(r=>requestAnimationFrame(r))
      const files={earth:['earth.jpg','2k_moon.jpg','2k_earth_nightmap.jpg','2k_earth_clouds.jpg'],planets:['2k_saturn.jpg']}
      await Promise.all((files[id]||[]).map(key=>{const img=new Image();img.src=window.textures[key];return img.decode()}))
      await frame();await frame();await frame()
      const canvas=document.querySelector('.v11-view canvas')
      if(canvas.width!==1870)throw Error('查看窗口比例异常')
      return {id,data:canvas.toDataURL('image/webp',.97).split(',')[1]}
    })
    if(errors.length)throw Error(errors.join('\n'))
    const buffer=Buffer.from(data,'base64')
    if(buffer.length<20000)throw Error('模型图像为空 '+id)
    fs.writeFileSync(path.join(dir,`${id}-standby.webp`),buffer)
    console.log(id,buffer.length)
  }
 }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1})

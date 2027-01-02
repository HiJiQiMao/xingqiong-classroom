// Produce wayfinding miniatures from the same WebGL models teachers use.
// Run after standalone. Rebuild once to embed all ten in the offline file.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const output='test-results/shore/renders'
const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 · 三维探索版.html')
;(async()=>{
 fs.mkdirSync(output,{recursive:true})
 const b=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await b.newPage({viewport:{width:1440,height:810},offline:true,locale:'zh-CN',reducedMotion:'reduce'})
  page.setDefaultTimeout(23000)
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message.slice(0,140)))
  await page.addInitScript(()=>location.protocol==='file:'&&localStorage.setItem('xq-bay-render-classroom-v1',JSON.stringify({mode:'ultra'})))
  const click=s=>page.locator(s+':visible').first().click()
  const act=k=>click('[data-coast="'+k+'"]')
  const pt=k=>click('[data-point="'+k+'"]')
  const lab=k=>click('[data-lab="'+k+'"]')
  const center=async id=>{await act('centers');await click('.co-doors [data-point="'+id+'"]')}
  const desk=async id=>{await center(id);await click('[data-workshop="'+id+'"]');await page.waitForSelector('.co-telemetry')}
  const shot=async(id,x,y,size)=>{
   if(process.argv.length>2&&!process.argv.slice(2).includes(id))return
   await page.waitForTimeout(300)
   const temporary=await page.addStyleTag({content:'#xq-bay .co-live{visibility:hidden!important}'})
   const base=output+'/'+id
   try{
    await page.screenshot({path:base+'.png',clip:{x:x-size/2,y:y-size/2,width:size,height:size}})
    execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-i',base+'.png','-vf','scale=244:244:flags=lanczos','-quality','90','-compression_level','6','public/covers/coast-stop-'+id+'.webp'])
   }finally{await temporary.evaluate(s=>s.remove())}
   console.log('render',id)
  }
  await page.goto(pathToFileURL(file).href)
  await click('.bay-entrance');await act('explore');await page.waitForSelector('.co-shore[data-render="3d"]')
  await desk('power')
  await shot('power',523,434,734)
  await desk('earth');await shot('earth',546,438,736)
  await desk('life');await shot('life',519,373,704)
  await desk('chem')
  await page.locator('[data-track=cool]').evaluate(e=>{e.value=100;e.dispatchEvent(new Event('input',{bubbles:true}))})
  await lab('lens');await shot('chem',545,467,626)
  await lab('stage');await shot('polar',546,405,640)
  await center('ocean');await pt('sub');await shot('sub',544,434,742)
  await center('sky');await pt('optic');await shot('optic',542,413,720)
  await pt('vessel');await pt('buoy');await shot('buoy',526,436,738)
  await pt('vessel');await pt('sampler');await act('dive');await page.waitForSelector('.co-wet-view');await shot('sampler',542,444,686)
  await pt('hall');await act('solar');await click('[data-sol=bench]');await page.waitForSelector('.co-gnomon');await shot('shadow',538,434,712)
  if(issues.length)throw Error(JSON.stringify(issues.slice(0,3)))
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,440));process.exitCode=1})

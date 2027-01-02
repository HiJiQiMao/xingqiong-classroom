// High-resolution, real animation regression. Run after building the offline HTML.
// Unlike the touch suite this uses the browser's normal motion preference.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),assert=require('node:assert/strict')
const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 3.0.html')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({offline:true,locale:'zh-CN',viewport:{width:1920,height:1080},reducedMotion:'no-preference'})
  page.setDefaultTimeout(15000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,160)))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,120))})
  await page.addInitScript(()=>{
   window.paints=0
   const proto=WebGL2RenderingContext.prototype,clear=proto.clear
   proto.clear=function(...args){
    if(this.canvas.dataset.engine==='field-bay')window.paints++
    return clear.apply(this,args)
   }
  })
  const ready=()=>page.waitForSelector('#xq-bay[data-status=ready]')
  const act=k=>page.locator('#xq-bay [data-bay-act="'+k+'"]:visible').first().click()
  const select=async mode=>{await act('quality');await page.click('#bay-quality [data-quality="'+mode+'"]')}
  const mode=()=>page.locator('#xq-bay').getAttribute('data-quality')
  const size=()=>page.locator('.bay-screen canvas').evaluate(c=>[c.width,c.height,c.style.transform])
  await page.goto(pathToFileURL(file).href+'#bay/geo-22')
  await ready()
  await page.waitForFunction(()=>document.querySelector('.bay-rate')?.textContent.includes('帧/秒'))
  await act('quality')
  if(process.env.BAY_PREVIEW)await page.screenshot({path:process.env.BAY_PREVIEW,type:'jpeg',quality:92})
  await page.keyboard.press('Escape')
  await act('motion')
  await select('compat')
  await page.waitForTimeout(500)
  const [w,h]=await size()
  assert.ok(w*h<=1500000&&w*h>1490000)
  const idle=await page.evaluate(()=>window.paints)
  await page.waitForTimeout(390)
  assert.equal(await page.evaluate(()=>window.paints),idle,'暂停后仍在绘制')
  await page.mouse.move(300,350)
  await page.mouse.down()
  await page.mouse.move(530,405,{steps:15})
  await page.waitForFunction(()=>document.querySelector('.bay-screen canvas').style.transform.startsWith('scale('))
  await page.mouse.up()
  await page.waitForFunction(()=>!document.querySelector('.bay-screen canvas').style.transform)
  assert.deepEqual(await size(),[w,h,''])
  assert.ok(await page.evaluate(()=>window.paints)>idle)
  for(const [width,height] of [[3840,2160],[1920,1080]]){
   await page.setViewportSize({width,height})
   await page.waitForTimeout(440)
   const dims=await page.locator('.bay-screen canvas').evaluate(c=>{
    const gl=c.getContext('webgl2')
    return [c.width,c.height,...gl.getParameter(gl.VIEWPORT).slice(2)]
   })
   // GL rounds the viewport, while the canvas allocation is floored.
   assert.ok(Math.abs(dims[2]-w)<=1&&Math.abs(dims[3]-h)<=1,'显示器变化后视口错位 '+dims)
   assert.ok(dims[0]*dims[1]<=1500000)
  }
  await page.reload();await ready()
  assert.equal(await mode(),'compat')
  await select('ultra')
  await page.waitForFunction(()=>document.querySelector('.bay-screen canvas').width===1920)
  assert.deepEqual(await size(),[1920,1080,''])
  await act('quality');await act('calibrate')
  assert.equal(await mode(),'auto')
  await page.waitForFunction(()=>document.querySelector('.bay-rate')?.textContent.includes('帧/秒'))
  await page.waitForTimeout(1200)
  await act('exit')
  await page.waitForSelector('#xq-bay',{state:'detached'})
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('xq-bay-render-classroom-v1')))
  assert.equal(saved.mode,'auto');assert.equal(saved.levels.room10.area,1920*1080)
  assert.deepEqual(errors,[])
  console.log('ok paused-drag, idle, resume, reload, recalibration, network',w,h,saved)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,620));process.exitCode=1})

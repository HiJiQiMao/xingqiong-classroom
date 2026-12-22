// Against the actual offline player. Coordinates use the same 900 × 520 logical scene
// as the art. Run once normally, and once with --touch for a portrait viewport.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const touch=process.argv.includes('--touch'),shots=process.env.SHOTS,folder=process.argv.includes('--folder')
const root=path.resolve(process.env.SITE_TEST||'dist'),url=pathToFileURL(path.join(root,folder?'index.html':'星穹课堂 1.0.html')).href
const catalog=JSON.parse(fs.readFileSync(path.join(root,'runtime/catalog.json')))
const cases=[
 ['chem-20',771,223,/铜.*在氢后/],['chem-20',129,223,/镁.*在氢前/],['chem-52',165,220,/HNO₃/],['chem-57',735,228,/酯基/],['chem-42',450,215,/过氧化物/],
 ['chem-7',655,107,/高处也熄灭/],['chem-1',461,128,/20%/],['chem-36',450,427,/浑浊/],['chem-36',781,427,/澄清/],['chem-33',450,365,/pH 7.*中性/],['chem-48',725,442,/Cl.*7 个电子/],
 ['chem-70',676,352,/富氧区/],['chem-91',669,241,/盐桥接通/],['chem-91',217,241,/不能持续供电/],['chem-97',738,296,/累计放热.*供氧有限/]
]
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--disable-webgl']})
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},isMobile:touch,hasTouch:touch,offline:true,reducedMotion:'reduce',locale:'zh-CN'})
 const faults=[],lesson=page.locator('#lesson12'),canvas=lesson.locator('.l12-canvas'),readout=lesson.locator('.l12-readout')
 page.setDefaultTimeout(6500)
 page.on('pageerror',e=>faults.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())||(!folder&&r.url().startsWith('file:')&&r.url().split('#')[0]!==url))faults.push(r.url().slice(0,140))})
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const save=async id=>{if(shots)await page.screenshot({path:path.join(shots,`${touch?'phone':'desk'}-${id}.jpg`),quality:94,animations:'disabled'})}
 const locate=async(x,y)=>{await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox(),k=Math.min(b.width/900,b.height/520);return[b.x+b.width/2+(x-450)*k,b.y+b.height/2+(y-260)*k]}
 try{
  await page.goto(url);await page.locator('.o12-showcase').waitFor();await page.evaluate(()=>document.querySelector('[data-d10-page="courses"]').click())
  let last=''
  for(const [id,x,y,match] of cases){
   if(id!==last){
    if(last)await lesson.locator('[data-act=close]').first().click()
    await page.locator('[data-o12-search]').fill(catalog.find(c=>c.id===id).title);await page.locator(`[data-study="${id}"]`).first().click();await canvas.waitFor({state:'visible'})
    assert.equal(await canvas.getAttribute('role'),'slider',id);last=id
   }
   const xy=await locate(x,y)
   if(touch)await page.touchscreen.tap(...xy);else await page.mouse.click(...xy)
   await save(id+'-'+x);const value=await readout.textContent();assert.match(value,match,id+' '+value);assert.equal(await canvas.getAttribute('aria-valuetext'),value,id)
   if(id==='chem-20'&&x===771){
    const prompt=lesson.locator('.l12-prompt');assert.match(await prompt.locator('h3').innerText(),/铜换成铁/)
    await prompt.locator('summary').click();assert.match(await prompt.locator('details p').innerText(),/氢之后/)
    const picture=await canvas.evaluate(c=>c.toDataURL());await canvas.press('ArrowLeft');assert.match(await readout.innerText(),/铁.*在氢前/);assert.equal(await lesson.locator('.l12-parts [aria-pressed=true]').count(),1)
    assert.equal(await prompt.locator('details').getAttribute('open'),null);assert.match(await prompt.locator('h3').innerText(),/铁比锌/)
    const next=await canvas.evaluate(c=>c.toDataURL()!==''&&c.toDataURL().length);assert.ok(next>10000&&picture.length>10000&&next!==picture.length,'the selected specimen must change')
    await canvas.press('Home');assert.match(await readout.innerText(),/镁/);await canvas.press('End');assert.match(await readout.innerText(),/铜/)
   }
   if(id==='chem-57'){
    const button=lesson.locator('[data-act=loupe]'),glass=lesson.locator('.l12-magnifier'),lens=glass.locator('canvas')
    await button.click();assert.equal(await glass.isVisible(),true);assert.equal(await canvas.evaluate(c=>c.inert),true)
    const before=await lens.evaluate(c=>c.toDataURL().length)
    if(touch)await page.touchscreen.tap(...await locate(195,212));else await page.mouse.move(...await locate(195,212))
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    assert.notEqual(before,await lens.evaluate(c=>c.toDataURL().length));assert.equal(await readout.textContent(),value)
    await save(id+'-lens');await glass.press('ArrowRight');await glass.press('Escape');assert.equal(await canvas.evaluate(c=>c.inert),false);assert.equal(await glass.isVisible(),false);assert.equal(await lesson.isVisible(),true)
    await button.click();await button.click();assert.equal(await glass.isVisible(),false)
   }
   if(id==='chem-36'&&x===450){
    await lesson.locator('[data-act=compare]').click();await lesson.locator('.l12-before img').evaluate(im=>im.decode());const frozen=await lesson.locator('.l12-before figcaption').innerText();assert.match(frozen,/浑浊/)
    if(!touch){await page.mouse.move(...await locate(171,427));await page.mouse.down();await page.mouse.move(...await locate(781,427),{steps:7});await page.mouse.up();assert.match(await readout.innerText(),/澄清/)}
    else await page.touchscreen.tap(...await locate(781,427))
    assert.equal(await lesson.locator('.l12-before figcaption').innerText(),frozen);assert.match(await readout.innerText(),/澄清/);await save(id+'-compare');await lesson.locator('[data-act=compare]').click()
   }
  }
  await lesson.locator('[data-act=close]').first().click();assert.deepEqual(faults,[])
  console.log(JSON.stringify({touch,folder,checks:cases.length,keyboard:true,lens:true,compare:true,faults}))
 }catch(e){await save('failure');console.error(faults);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
